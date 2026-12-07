"""Read-only multi-source subscription & API quota collector for Blueline.

Uses only Hermes public plugin APIs (``agent.account_usage``,
``agent.secret_scope``, ``hermes_cli.config``) plus optional read-only local
Magpie loopback/cache reads and official vendor API-key balance endpoints.
Never reads subscription OAuth tokens, never impersonates vendor clients,
never reads third-party credential stores, and never returns secrets to the
desktop renderer.
"""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, wait as wait_futures
from contextvars import copy_context
from datetime import datetime
import json
from pathlib import Path
import re
import threading
import time
from typing import Any, Optional
import urllib.parse
import urllib.request

from agent.account_usage import fetch_account_usage
from agent.secret_scope import get_secret
from hermes_cli.config import load_config
from hermes_constants import hermes_home_key

_CACHE_TTL_S = 20.0
_HTTP_TIMEOUT_S = 2.2
_LOCAL_TIMEOUT_S = 1.2
_MAGPIE_ENTRY_STALE_GAP_S = 86_400.0
_OVERALL_DEADLINE_S = 2.5

_lock = threading.Lock()
_cache: dict[str, tuple[float, dict[str, Any]]] = {}
_magpie_last_live: Optional[list[dict[str, Any]]] = None
_ISO_FRAC_RE = re.compile(r"\.(\d+)(?=[+-]\d{2}:?\d{2}|Z|$)")
_CODEX_PLANS = {"pro": "Codex Pro", "prolite": "Codex Pro", "plus": "Codex Plus"}
_STATUS_RANK = {"ok": 1, "limited": 1, "balance": 2, "configured": 3, "error": 4}


class _NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    """Never follow redirects on credentialed balance requests."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


_NO_REDIRECT_OPENER = urllib.request.build_opener(_NoRedirectHandler())


def _safe_float(value: Any) -> Optional[float]:
    try:
        num = float(value)
        return None if num != num or num in (float("inf"), float("-inf")) else num
    except (TypeError, ValueError):
        return None


def _clamp_pct(value: Any) -> Optional[float]:
    num = _safe_float(value)
    return None if num is None else round(max(0.0, min(100.0, num)), 1)


def _quota_status(used: Optional[float], balance: Optional[str] = None) -> str:
    if used is not None:
        return "limited" if used >= 100.0 else "ok"
    return "balance" if balance else "configured"


def _windows_summary(windows: list[dict[str, Any]]) -> str:
    return " · ".join(f"{w['label']} {int(round(w['usedPercent']))}%" for w in windows[:2])


def _http_get_json(url: str, headers: Optional[dict[str, str]] = None, timeout: float = _HTTP_TIMEOUT_S) -> Optional[dict[str, Any]]:
    req = urllib.request.Request(url, headers={"Accept": "application/json", **(headers or {})}, method="GET")
    try:
        parsed = urllib.parse.urlparse(url)
        if parsed.scheme == "http" and parsed.hostname in ("127.0.0.1", "localhost", "::1"):
            opener = urllib.request.urlopen
        elif parsed.scheme == "https":
            opener = _NO_REDIRECT_OPENER.open
        else:
            return None
        with opener(req, timeout=timeout) as resp:
            data = json.loads(resp.read(512_000).decode("utf-8", "replace"))
        return data if isinstance(data, dict) else None
    except Exception:
        return None


def _mask_user(value: Any) -> Optional[str]:
    text = str(value or "").strip()
    if not text:
        return None
    if "@" in text:
        local, _ = text.split("@", 1)
        return (local if len(local) <= 3 else local[:3]) + "***"
    return text[:12]


def _host_of(url: Any) -> Optional[str]:
    text = str(url or "").strip()
    if not text:
        return None
    try:
        parsed = urllib.parse.urlparse(text)
        host = parsed.hostname
        if not host:
            return None
        if ":" in host:
            host = f"[{host}]"
        return f"{host}:{parsed.port}" if parsed.port is not None else host
    except Exception:
        return None


def _fetch_hermes_builtin_usage(slug: str, name: str, short_label: str, active_provider: str) -> Optional[dict[str, Any]]:
    snap = fetch_account_usage(slug, read_only=True)
    if not snap or not getattr(snap, "available", False):
        return None
    windows: list[dict[str, Any]] = []
    for w in getattr(snap, "windows", ()) or ():
        pct = _clamp_pct(getattr(w, "used_percent", None))
        if pct is None:
            continue
        reset_at = getattr(w, "reset_at", None)
        windows.append({"label": str(getattr(w, "label", "") or ""), "usedPercent": pct, "resetsAt": reset_at.isoformat() if reset_at else None})
    primary = windows[0] if windows else None
    used = primary["usedPercent"] if primary else None
    details = list(getattr(snap, "details", ()) or ())
    return {
        "id": f"hermes:{slug}", "provider": slug, "name": name, "shortLabel": short_label,
        "source": "hermes", "active": active_provider == slug, "plan": getattr(snap, "plan", None),
        "usedPercent": used, "remainingPercent": round(max(0.0, 100.0 - used), 1) if used is not None else None,
        "windows": windows, "resetsAt": primary["resetsAt"] if primary else None,
        "status": _quota_status(used), "detail": _windows_summary(windows) if len(windows) > 1 else (details[0] if details else None),
    }


def _parse_deepseek_balance(data: dict[str, Any]) -> Optional[str]:
    infos = data.get("balance_infos")
    if not isinstance(infos, list):
        return None
    for info in infos:
        if isinstance(info, dict):
            total = _safe_float(info.get("total_balance"))
            if total is not None:
                return f"¥{total:.2f}" if str(info.get("currency") or "CNY").upper() == "CNY" else f"${total:.2f}"
    return None


def _parse_cny_data_field(*keys: str):
    def _parse(data: dict[str, Any]) -> Optional[str]:
        inner = data.get("data")
        if not isinstance(inner, dict):
            return None
        for key in keys:
            val = _safe_float(inner.get(key))
            if val is not None:
                return f"¥{val:.2f}"
        return None
    return _parse


_BALANCE_VENDORS = {
    "deepseek": ("DeepSeek", "DeepSeek", "https://api.deepseek.com/user/balance", _parse_deepseek_balance),
    "moonshot": ("Moonshot", "Kimi", "https://api.moonshot.cn/v1/users/me/balance", _parse_cny_data_field("available_balance")),
    "siliconflow": ("SiliconFlow", "Silicon", "https://api.siliconflow.cn/v1/user/info", _parse_cny_data_field("totalBalance", "balance")),
}


def _fetch_vendor_balance(slug: str, api_key: str, active: bool) -> dict[str, Any]:
    name, short_label, url, parser = _BALANCE_VENDORS[slug]
    data = _http_get_json(url, headers={"Authorization": f"Bearer {api_key}"}, timeout=_HTTP_TIMEOUT_S)
    balance = parser(data) if data else None
    return {
        "id": f"hermes:{slug}", "provider": slug, "name": name, "shortLabel": short_label,
        "source": "apikey", "active": active, "plan": "API Key", "balance": balance,
        "status": _quota_status(None, balance), "detail": "余额账户" if balance else "API Key",
    }


def _discover_magpie_addr() -> Optional[str]:
    gw_path = Path.home() / ".config" / "magpie" / "gateway.json"
    try:
        if gw_path.is_file():
            addr = str(json.loads(gw_path.read_text(encoding="utf-8")).get("addr") or "").strip()
            if addr.startswith(("127.0.0.1:", "localhost:")):
                return addr
    except Exception:
        pass
    return None


def _parse_iso_timestamp(value: Any) -> Optional[float]:
    text = str(value or "").strip()
    if not text:
        return None
    try:
        normalized = _ISO_FRAC_RE.sub(lambda m: "." + m.group(1)[:6].ljust(6, "0"), text)
        if normalized.endswith(("Z", "z")):
            normalized = normalized[:-1] + "+00:00"
        return datetime.fromisoformat(normalized).timestamp()
    except Exception:
        return None


def _extract_magpie_cache_items(cached: Any) -> list[dict[str, Any]]:
    if isinstance(cached, dict) and isinstance(cached.get("data"), list):
        return [item for item in cached["data"] if isinstance(item, dict)]
    if isinstance(cached, list):
        return [item for item in cached if isinstance(item, dict)]
    if not isinstance(cached, dict):
        return []
    entries: list[tuple[Optional[float], dict[str, Any]]] = []
    for key, raw_entry in cached.items():
        if not isinstance(raw_entry, dict) or not isinstance(raw_entry.get("quota"), dict):
            continue
        item = dict(raw_entry["quota"])
        if not item.get("provider") and isinstance(key, str) and "/" in key:
            item["provider"] = key.split("/", 1)[0].strip()
        ts = _parse_iso_timestamp(raw_entry.get("at")) or _parse_iso_timestamp(item.get("readAt"))
        entries.append((ts, item))
    if not entries:
        return []
    newest_ts = max((ts for ts, _ in entries if ts is not None), default=None)
    if newest_ts is None:
        return [item for _, item in entries]
    fresh = [item for ts, item in entries if ts is not None and (newest_ts - ts) <= _MAGPIE_ENTRY_STALE_GAP_S]
    return fresh or [item for _, item in entries]


def _read_magpie_cache_file() -> Optional[list[dict[str, Any]]]:
    cache_path = Path.home() / ".config" / "magpie" / "quotas.json"
    try:
        if not cache_path.is_file():
            return None
        return _extract_magpie_cache_items(json.loads(cache_path.read_text(encoding="utf-8"))) or None
    except Exception:
        return None


def _fetch_magpie_accounts(active_provider: str, active_base_url: str) -> list[dict[str, Any]]:
    global _magpie_last_live
    addr = _discover_magpie_addr()
    raw_items: Optional[list[dict[str, Any]]] = None
    if addr:
        resp = _http_get_json(f"http://{addr}/v1/magpie/quotas", timeout=_LOCAL_TIMEOUT_S)
        if resp and isinstance(resp.get("data"), list):
            live_items = [item for item in resp["data"] if isinstance(item, dict)]
            if live_items:
                raw_items = live_items
                with _lock:
                    _magpie_last_live = [dict(item) for item in live_items]
    if raw_items is None:
        raw_items = _read_magpie_cache_file()
    if raw_items is None:
        with _lock:
            if _magpie_last_live:
                raw_items = [dict(item) for item in _magpie_last_live]
    if not raw_items:
        return []

    routed_to_magpie = bool(addr and addr in active_base_url)
    accounts: list[dict[str, Any]] = []
    seen_labels: dict[str, int] = {}
    for idx, item in enumerate(raw_items):
        if not isinstance(item, dict):
            continue
        provider = str(item.get("provider") or "").strip().lower()
        name = str(item.get("name") or provider or "Magpie").strip()
        plan = str(item.get("plan") or "").strip() or None
        user = _mask_user(item.get("user"))
        balance = str(item.get("balance") or "").strip() or None
        windows: list[dict[str, Any]] = []
        for w in item.get("windows") if isinstance(item.get("windows"), list) else []:
            if not isinstance(w, dict) or w.get("text") is True:
                continue
            used = _clamp_pct(w.get("used"))
            if used is None:
                rem_raw = _clamp_pct(w.get("remaining"))
                if rem_raw is not None:
                    used = round(100.0 - rem_raw, 1)
            if used is not None:
                windows.append({"label": str(w.get("name") or "").strip(), "usedPercent": used, "resetsAt": w.get("resetsAt") or None})
        if str(item.get("error") or "").strip() and not windows and not balance:
            continue

        primary = windows[0] if windows else None
        used_pct = primary["usedPercent"] if primary else None
        if provider == "codex":
            display_name = base_short = _CODEX_PLANS.get((plan or "").lower(), f"Codex {plan.title()}" if plan else "Codex")
        elif provider == "grok":
            display_name, base_short, plan = "xAI Grok", "Grok", plan or "SuperGrok"
        else:
            display_name = f"{name} · {plan}" if plan else name
            base_short = name.split()[0] if name else provider
        count = seen_labels.get(base_short, 0) + 1
        seen_labels[base_short] = count
        detail_parts = []
        if len(windows) > 1:
            detail_parts.append(_windows_summary(windows))
        elif primary and primary.get("label"):
            detail_parts.append(primary["label"])
        if user:
            detail_parts.append(user)

        accounts.append({
            "id": f"magpie:{provider}:{user or idx}", "provider": provider, "name": display_name,
            "shortLabel": base_short if count == 1 else f"{base_short} #{count}", "source": "magpie",
            "active": (provider == "grok" and active_provider in ("xai-oauth", "grok") and count == 1) or (routed_to_magpie and idx == 0),
            "plan": plan or ("余额" if balance else "Magpie"), "accountLabel": user,
            "usedPercent": used_pct, "remainingPercent": round(max(0.0, 100.0 - used_pct), 1) if used_pct is not None else None,
            "windows": windows, "resetsAt": primary["resetsAt"] if primary else None, "balance": balance,
            "status": _quota_status(used_pct, balance),
            "detail": " · ".join(detail_parts) if detail_parts else ("Magpie 余额" if balance else "Magpie 路由"),
        })
    return accounts


def _collect_configured_api_keys(cfg: dict[str, Any], active_provider: str, active_base_url: str, magpie_addr: Optional[str]) -> tuple[list[dict[str, Any]], list[tuple[str, str, bool]]]:
    results: list[dict[str, Any]] = []
    balance_jobs: list[tuple[str, str, bool]] = []
    key_providers = (
        ("deepseek", "DeepSeek", "DeepSeek", "DEEPSEEK_API_KEY"),
        ("moonshot", "Moonshot", "Kimi", "MOONSHOT_API_KEY"),
        ("siliconflow", "SiliconFlow", "Silicon", "SILICONFLOW_API_KEY"),
        ("openai-api", "OpenAI API", "OpenAI", "OPENAI_API_KEY"),
        ("anthropic", "Anthropic API", "Claude", "ANTHROPIC_API_KEY"),
        ("xai", "xAI API", "xAI", "XAI_API_KEY"),
        ("gemini", "Gemini API", "Gemini", "GEMINI_API_KEY"),
    )
    for slug, name, short_label, env_var in key_providers:
        val = str(get_secret(env_var) or "").strip()
        if not val:
            continue
        if slug in _BALANCE_VENDORS:
            balance_jobs.append((slug, val, active_provider == slug))
        else:
            results.append({
                "id": f"hermes:{slug}", "provider": slug, "name": name, "shortLabel": short_label,
                "source": "apikey", "active": active_provider == slug, "plan": "API Key",
                "status": "configured", "detail": "已配置密钥 · 按量计费",
            })
    for idx, item in enumerate(cfg.get("custom_providers") if isinstance(cfg.get("custom_providers"), list) else []):
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or f"Custom {idx + 1}").strip()
        base_url = str(item.get("base_url") or "").strip()
        if magpie_addr and magpie_addr in base_url:
            continue
        results.append({
            "id": f"custom:{name.lower()}:{idx}", "provider": name.lower(), "name": name, "shortLabel": name[:10],
            "source": "apikey", "active": bool(base_url and base_url == active_base_url),
            "plan": "自定义渠道", "status": "configured", "detail": _host_of(base_url) or "已配置自定义接口",
        })
    return results, balance_jobs


def collect_quota_snapshot(*, force_refresh: bool = False) -> dict[str, Any]:
    cache_key = hermes_home_key()
    now = time.time()
    if not force_refresh:
        with _lock:
            hit = _cache.get(cache_key)
            if hit and (now - hit[0]) < _CACHE_TTL_S:
                return hit[1]

    cfg = load_config() or {}
    model_cfg = cfg.get("model") if isinstance(cfg.get("model"), dict) else {}
    active_provider = str(model_cfg.get("provider") or "").strip().lower()
    active_base_url = str(model_cfg.get("base_url") or "").strip()
    magpie_addr = _discover_magpie_addr()
    accounts, balance_jobs = _collect_configured_api_keys(cfg, active_provider, active_base_url, magpie_addr)

    pool = ThreadPoolExecutor(max_workers=8)
    try:
        futs = [
            pool.submit(copy_context().run, _fetch_hermes_builtin_usage, slug, name, short, active_provider)
            for slug, name, short in (
                ("xai-oauth", "xAI Grok", "Grok"),
                ("openai-codex", "OpenAI Codex", "Codex"),
                ("anthropic", "Claude", "Claude"),
                ("openrouter", "OpenRouter", "OpenRouter"),
            )
        ]
        futs.append(pool.submit(copy_context().run, _fetch_magpie_accounts, active_provider, active_base_url))
        futs.extend(pool.submit(_fetch_vendor_balance, slug, key, active) for slug, key, active in balance_jobs)
        wait_futures(futs, timeout=_OVERALL_DEADLINE_S)
        for fut in futs:
            if not fut.done() or fut.cancelled():
                continue
            try:
                res = fut.result(timeout=0)
                if isinstance(res, list):
                    accounts.extend(res)
                elif res:
                    accounts.append(res)
            except Exception:
                pass
    finally:
        pool.shutdown(wait=False, cancel_futures=True)

    live_providers = {a["provider"] for a in accounts if a.get("status") in ("ok", "balance", "limited")}
    has_magpie = any(a.get("source") == "magpie" for a in accounts)
    seen_ids: set[str] = set()
    deduped: list[dict[str, Any]] = []
    for acc in accounts:
        if acc["id"] in seen_ids:
            continue
        if acc.get("source") == "apikey" and acc.get("status") == "configured" and acc["provider"] in live_providers:
            continue
        if has_magpie and str(acc.get("id", "")).startswith("custom:") and "magpie" in str(acc.get("name", "")).lower():
            continue
        if acc.get("source") == "magpie" and acc.get("provider") == "grok" and "xai-oauth" in live_providers:
            continue
        seen_ids.add(acc["id"])
        deduped.append(acc)

    deduped.sort(key=lambda a: (0 if a.get("active") else 1, _STATUS_RANK.get(a.get("status", "configured"), 5), a.get("name", "")))
    snapshot = {
        "ok": True,
        "fetchedAt": int(now * 1000),
        "activeId": next((a["id"] for a in deduped if a.get("active")), deduped[0]["id"] if deduped else None),
        "accounts": deduped,
    }
    with _lock:
        _cache[cache_key] = (now, snapshot)
    return snapshot


def handle_quota_rpc(params: dict[str, Any], *, session_id: Optional[str] = None) -> dict[str, Any]:
    del session_id
    return collect_quota_snapshot(force_refresh=bool(isinstance(params, dict) and params.get("refresh")))
