"""Hermes Agent entry point for the Blueline desktop plugin."""

from .quota_backend import handle_quota_rpc


def register(ctx):
    """Register Blueline's read-only subscription and API quota RPC."""
    if hasattr(ctx, "register_rpc"):
        ctx.register_rpc("quota", handle_quota_rpc)
