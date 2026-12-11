import { radius } from '../../shared/radius'
import { tokens } from '../../shared/tokens'

export const metricsCSS = `
.bl-metrics-slot,.bl-metrics-context-card{--bl-gb-shell:light-dark(#EAE6DC,#202432);--bl-gb-hi:light-dark(#F8F5EE,#2B3042);--bl-gb-lo:light-dark(#CFC9BA,#131620);--bl-gb-bezel:light-dark(#565B69,#141721);--bl-gb-bezel-in:light-dark(#3C404C,#0B0D14);--bl-gb-lcd:light-dark(#DCE3D3,#14222B);--bl-gb-lcd-ink:light-dark(#1B2920,#B7F0D4);--bl-gb-lcd-muted:light-dark(#526356,#6AA38C);--bl-gb-primary:light-dark(${tokens.paper.primary},${tokens.ink.primary});--bl-gb-primary-soft:color-mix(in srgb,var(--bl-gb-primary) 13%,transparent);--bl-gb-red:light-dark(#C83E4D,#F06D7A);--bl-gb-muted:light-dark(${tokens.paper.mutedForeground},${tokens.ink.mutedForeground});--bl-gb-thumb:light-dark(#FFFFFF,#1C1E26)}
.bl-metrics-slot{display:inline-flex;align-items:center;height:2.25rem;min-width:0;max-width:100%;flex:0 1 auto}
.bl-metrics-button{display:inline-flex;align-items:center;gap:6px;height:1.875rem;max-width:100%;padding:0 8px 0 7px;border-radius:${radius.inline}px ${radius.control}px ${radius.inline}px ${radius.inline}px;border:1.25px solid light-dark(#1E1D1B,#CFCBC1);background:light-dark(#FFFFFF,#1C1D21);box-shadow:1.5px 1.5px 0 light-dark(#1E1D1B,rgba(236,233,226,.26));color:var(--theme-foreground);cursor:pointer;white-space:nowrap;transition:border-color 120ms ease,box-shadow 120ms ease,transform 80ms ease}
.bl-metrics-button:hover,.bl-metrics-button:focus-visible,.bl-metrics-button[aria-expanded='true']{border-color:var(--bl-gb-primary);box-shadow:1.5px 1.5px 0 var(--bl-gb-primary)}
.bl-metrics-button:active{transform:translate(1px,1px);box-shadow:none}
.bl-metrics-cart-ico{flex:0 0 auto;color:var(--theme-foreground)}
.bl-metrics-model{min-width:0;max-width:11.5rem;overflow:hidden;text-overflow:ellipsis;font-size:12px;font-weight:600;line-height:1.2}
.bl-metrics-effort{flex:0 0 auto;padding:1px 5px;border-radius:${radius.tubeMouth}px;font:700 10px/1.2 var(--dt-font-mono,monospace);letter-spacing:.02em;background:var(--bl-gb-primary-soft);color:var(--bl-gb-primary);border:1px solid var(--bl-gb-primary)}
.bl-metrics-caret{flex:0 0 auto;opacity:.65;transition:transform 140ms ease}
.bl-metrics-button[aria-expanded='true'] .bl-metrics-caret{transform:rotate(180deg);opacity:1;color:var(--bl-gb-primary)}
.bl-metrics-context-card{font-size:12px;color:var(--theme-foreground)}
.bl-gb-shell{padding:12px 13px 11px;border-radius:${radius.card}px ${radius.card}px ${radius.composer}px ${radius.card}px;background:linear-gradient(180deg,var(--bl-gb-hi) 0%,var(--bl-gb-shell) 100%);border:1.5px solid var(--bl-gb-lo);box-shadow:0 12px 28px rgba(0,0,0,.16),inset 0 1.5px 0 rgba(255,255,255,.45),inset 0 -2px 0 rgba(0,0,0,.08)}
.bl-gb-top-stripe{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;font:700 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.09em;color:var(--bl-gb-muted)}
.bl-gb-lines{flex:1;height:5px;border-radius:${radius.tubeMouth}px;background:linear-gradient(180deg,var(--bl-gb-red) 0 2px,transparent 2px 3px,var(--bl-gb-primary) 3px 5px);opacity:.82}
.bl-gb-led-wrap{display:inline-flex;align-items:center;gap:5px}
.bl-gb-led{width:6px;height:6px;border-radius:${radius.round};background:var(--bl-gb-red);box-shadow:0 0 5px var(--bl-gb-red)}
.bl-gb-grid{display:grid;grid-template-columns:162px minmax(0,1fr);gap:11px;align-items:stretch}
.bl-gb-bay{display:flex;flex-direction:column;gap:6px;min-height:268px;padding:7px;border-radius:${radius.control}px;background:light-dark(rgba(0,0,0,.05),rgba(0,0,0,.28));box-shadow:inset 0 2px 4px rgba(0,0,0,.14),0 1px 0 rgba(255,255,255,.28)}
.bl-gb-bay-head{display:flex;align-items:center;justify-content:space-between;font:700 9px/1 var(--dt-font-mono,monospace);letter-spacing:.06em;color:var(--bl-gb-muted)}
.bl-gb-carts{display:grid;gap:6px;flex:1;align-content:start;max-height:204px;overflow-y:auto}
.bl-gb-bay-empty{padding:22px 6px;text-align:center;font:10.5px/1.4 var(--dt-font-mono,monospace);color:var(--bl-gb-muted);opacity:.78}
.bl-gb-cart{position:relative;border-radius:${radius.inline}px ${radius.control}px ${radius.inline}px ${radius.inline}px;border:1.3px solid var(--bl-gb-lo);background:linear-gradient(180deg,var(--bl-gb-hi),var(--bl-gb-shell));box-shadow:0 2px 0 var(--bl-gb-lo),inset 0 1px 0 rgba(255,255,255,.45);transition:border-color 120ms ease,transform 90ms ease}
.bl-gb-cart::before{content:"";position:absolute;top:3px;left:7px;right:15px;height:3.5px;pointer-events:none;background:repeating-linear-gradient(180deg,var(--bl-gb-lo) 0 1px,transparent 1px 2.3px);opacity:.78}
.bl-gb-cart-active{border-color:var(--bl-gb-primary);box-shadow:0 2px 0 var(--bl-gb-primary),0 0 0 1.5px var(--bl-gb-primary-soft)}
.bl-gb-cart-btn{width:100%;padding:9px 6px 6px;border:0;background:transparent;color:var(--theme-foreground);text-align:left;cursor:pointer;display:block}
.bl-gb-cart-btn:disabled{opacity:.6;cursor:default}
.bl-gb-cart-btn:focus-visible{outline:2px solid var(--dt-ring);outline-offset:-1px;border-radius:inherit}
.bl-gb-cart-sticker{padding:6px 7px;border-radius:${radius.inline}px;background:var(--bl-gb-hi);border:1px solid var(--bl-gb-lo);display:grid;gap:4px}
.bl-gb-cart-active .bl-gb-cart-sticker{background:var(--bl-gb-primary);color:light-dark(#FFFFFF,#101219);border-color:var(--bl-gb-primary)}
.bl-gb-cart-top{display:flex;align-items:center;justify-content:space-between;gap:4px;padding-right:14px}
.bl-gb-cart-name{font-size:12px;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-gb-cart-sub{font:600 11px/1.25 var(--dt-font-mono,monospace);color:var(--theme-foreground);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-gb-cart-active .bl-gb-cart-sub{color:light-dark(#FFFFFF,#101219)}
.bl-gb-cart-lvl{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:1px}
.bl-gb-dots{display:inline-flex;gap:2.5px}
.bl-gb-dots i{display:block;width:4.5px;height:4.5px;border-radius:${radius.tubeMouth}px;background:currentColor;opacity:.28}
.bl-gb-dots i.bl-gb-dot-on{opacity:1}
.bl-gb-cart-badge{padding:1.5px 6px;border-radius:${radius.pill}px;font:700 10.5px/1.2 var(--dt-font-mono,monospace);letter-spacing:.02em;background:var(--bl-gb-primary-soft);color:var(--bl-gb-primary);border:1px solid color-mix(in srgb,var(--bl-gb-primary) 42%,transparent)}
.bl-gb-cart-active .bl-gb-cart-badge{background:light-dark(rgba(255,255,255,.94),rgba(16,18,25,.9));color:light-dark(${tokens.paper.primary},${tokens.ink.primary});border-color:transparent}
.bl-gb-cart-del{position:absolute;top:11px;right:9px;width:14px;height:14px;padding:0;border:0;border-radius:${radius.round};background:transparent;color:var(--bl-gb-muted);font-size:11px;font-weight:700;line-height:1;cursor:pointer;opacity:0;transition:opacity 110ms ease,color 110ms ease}
.bl-gb-cart-active .bl-gb-cart-del{color:light-dark(rgba(255,255,255,.8),rgba(16,18,25,.8))}
.bl-gb-cart:hover .bl-gb-cart-del,.bl-gb-cart-del:focus-visible{opacity:.95}
.bl-gb-cart-del:hover{color:var(--bl-gb-red)}
.bl-gb-add-btn{width:100%;padding:5px 6px;border-radius:${radius.inline}px;border:1.2px dashed var(--bl-gb-primary);background:transparent;color:var(--bl-gb-primary);font:700 10.5px/1.2 var(--dt-font-mono,monospace);cursor:pointer;transition:background 120ms ease}
.bl-gb-add-btn:hover:not(:disabled){background:var(--bl-gb-primary-soft)}
.bl-gb-add-btn:disabled{opacity:.45;cursor:default}
.bl-gb-save-row{display:flex;gap:4px}
.bl-gb-save-row input{flex:1;min-width:0;padding:4px 6px;border-radius:${radius.inline}px;border:1.3px solid var(--bl-gb-primary);background:var(--bl-gb-hi);color:var(--theme-foreground);font:11px/1.2 var(--dt-font-mono,monospace);outline:none}
.bl-gb-save-row button{padding:4px 7px;border-radius:${radius.inline}px;border:0;background:var(--bl-gb-primary);color:light-dark(#FFFFFF,#101219);font:700 10.5px/1 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-right{display:grid;gap:10px;align-content:start;min-width:0}
.bl-gb-bezel{padding:7px 8px 8px;border-radius:${radius.control}px ${radius.control}px ${radius.bubble}px ${radius.control}px;background:var(--bl-gb-bezel);box-shadow:inset 0 2px 4px rgba(0,0,0,.35),0 1px 0 rgba(255,255,255,.32);display:grid;gap:5px}
.bl-gb-bezel-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font:700 8.5px/1 var(--dt-font-mono,monospace);color:rgba(255,255,255,.76);letter-spacing:.07em}
.bl-gb-lcd{height:178px;padding:6px 7px;border-radius:${radius.inline}px;background-color:var(--bl-gb-lcd);background-image:linear-gradient(rgba(0,0,0,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.04) 1px,transparent 1px);background-size:3px 3px;border:1.4px solid var(--bl-gb-bezel-in);box-shadow:inset 0 2px 5px rgba(0,0,0,.22);color:var(--bl-gb-lcd-ink);display:flex;flex-direction:column;gap:5px;overflow:hidden}
.bl-gb-lcd-tabs{display:flex;gap:4px;flex-wrap:wrap;flex:0 0 auto;min-height:20px}
.bl-gb-lcd-tab{padding:2px 6px;border-radius:${radius.tubeMouth}px;border:1px solid var(--bl-gb-lcd-muted);background:transparent;color:var(--bl-gb-lcd-muted);font:700 9.5px/1.2 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-lcd-tab-on{background:var(--bl-gb-lcd-ink);color:var(--bl-gb-lcd);border-color:var(--bl-gb-lcd-ink)}
.bl-gb-lcd-list{flex:1 1 auto;min-height:0;display:grid;align-content:start;gap:1px;overflow-y:auto}
.bl-gb-lcd-row{width:100%;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3.5px 5px;border-radius:${radius.tubeMouth}px;border:0;background:transparent;color:var(--bl-gb-lcd-ink);font:600 10.5px/1.3 var(--dt-font-mono,monospace);cursor:pointer;text-align:left}
.bl-gb-lcd-row:hover:not(:disabled){background:rgba(0,0,0,.08)}
.bl-gb-lcd-row-on{background:var(--bl-gb-lcd-ink);color:var(--bl-gb-lcd)}
.bl-gb-lcd-name{display:inline-flex;align-items:center;gap:4px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-gb-lcd-name>span{overflow:hidden;text-overflow:ellipsis}
.bl-gb-lcd-row small{flex:0 0 auto;font-size:9px;opacity:.75}
.bl-gb-lcd-row-hidden{opacity:.48}
.bl-gb-lcd-edit-row{display:flex;align-items:center;gap:2px}
.bl-gb-lcd-edit-row>.bl-gb-lcd-row{flex:1 1 auto;min-width:0}
.bl-gb-lcd-check{display:inline-block;width:19px;font:700 10px/1 var(--dt-font-mono,monospace);flex:0 0 auto}
.bl-gb-lcd-tag{font-size:8.5px;padding:0 3px;border-radius:${radius.tubeMouth}px;border:1px solid currentColor;opacity:.82;flex:0 0 auto}
.bl-gb-lcd-del{border:0;background:transparent;color:var(--bl-gb-red);font:700 11px/1 var(--dt-font-mono,monospace);padding:2px 4px;cursor:pointer;flex:0 0 auto}
.bl-gb-lcd-empty{padding:10px 4px;text-align:center;font:10.5px/1.4 var(--dt-font-mono,monospace);color:var(--bl-gb-lcd-muted)}
.bl-gb-lcd-empty button{margin-top:6px;padding:2px 8px;border-radius:${radius.tubeMouth}px;border:1px solid var(--bl-gb-lcd-ink);background:transparent;color:var(--bl-gb-lcd-ink);font:700 9.5px/1.3 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-lcd-bar{flex:0 0 auto;display:flex;align-items:center;gap:4px;padding-top:4px;border-top:1px dashed var(--bl-gb-lcd-muted)}
.bl-gb-lcd-act{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:2.5px 4px;border-radius:${radius.tubeMouth}px;border:1px solid transparent;background:transparent;color:var(--bl-gb-lcd-ink);font:700 9.5px/1.2 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-lcd-act:hover:not(:disabled){border-color:var(--bl-gb-lcd-muted);background:rgba(0,0,0,.06)}
.bl-gb-lcd-act:disabled{opacity:.45;cursor:default}
.bl-gb-lcd-act-on{background:var(--bl-gb-lcd-ink);color:var(--bl-gb-lcd);border-color:var(--bl-gb-lcd-ink)}
.bl-gb-lcd-spin{animation:bl-gb-spin 700ms linear infinite}
.bl-gb-lcd-mode-head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding-bottom:4px;border-bottom:1px dashed var(--bl-gb-lcd-muted);font:700 9.5px/1.2 var(--dt-font-mono,monospace);flex:0 0 auto}
.bl-gb-lcd-mode-acts{display:inline-flex;align-items:center;gap:4px}
.bl-gb-lcd-mini{padding:2px 6px;border-radius:${radius.tubeMouth}px;border:1px solid var(--bl-gb-lcd-muted);background:transparent;color:var(--bl-gb-lcd-ink);font:700 9px/1.2 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-lcd-mini-on{background:var(--bl-gb-lcd-ink);color:var(--bl-gb-lcd);border-color:var(--bl-gb-lcd-ink)}
.bl-gb-lcd-form{display:flex;flex-direction:column;gap:5px;flex:1 1 auto;min-height:0;justify-content:space-between;padding-top:1px}
.bl-gb-lcd-label{font:700 8.5px/1.2 var(--dt-font-mono,monospace);color:var(--bl-gb-lcd-muted);margin-bottom:2px}
.bl-gb-lcd-input{width:100%;padding:4px 6px;border-radius:${radius.tubeMouth}px;border:1.2px solid var(--bl-gb-lcd-ink);background:light-dark(rgba(255,255,255,.4),rgba(0,0,0,.25));color:var(--bl-gb-lcd-ink);font:600 10.5px/1.2 var(--dt-font-mono,monospace);outline:none}
.bl-gb-lcd-form-foot{display:flex;align-items:center;justify-content:flex-end;gap:5px}
.bl-gb-blink{animation:bl-gb-blink 1.1s steps(1) infinite}
.bl-gb-confirm{display:grid;gap:6px;padding:4px 2px;font:10.5px/1.4 var(--dt-font-mono,monospace)}
.bl-gb-confirm p{margin:0}
.bl-gb-confirm-actions{display:flex;gap:6px;justify-content:flex-end}
.bl-gb-confirm-yes,.bl-gb-confirm-no{padding:3px 8px;border-radius:${radius.tubeMouth}px;border:1px solid var(--bl-gb-lcd-ink);font:700 10px/1.2 var(--dt-font-mono,monospace);cursor:pointer}
.bl-gb-confirm-yes{background:var(--bl-gb-lcd-ink);color:var(--bl-gb-lcd)}
.bl-gb-confirm-no{background:transparent;color:var(--bl-gb-lcd-ink)}
.bl-gb-slider-deck{padding:9px 10px 8px;border-radius:${radius.control}px;background:var(--bl-gb-hi);border:1.2px solid var(--bl-gb-lo);box-shadow:inset 0 1px 0 rgba(255,255,255,.45);display:grid;gap:6px;user-select:none}
.bl-gb-slider-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font:700 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.06em;color:var(--bl-gb-muted)}
.bl-gb-slider-readout{display:inline-flex;align-items:center;gap:5px}
.bl-gb-slider-readout strong{font:700 12px/1 var(--dt-font-mono,monospace);color:var(--bl-gb-primary)}
.bl-gb-next{padding:1px 5px;border-radius:${radius.pill}px;background:var(--bl-gb-primary-soft);color:var(--bl-gb-primary);font:700 9px/1.3 var(--dt-font-mono,monospace)}
.bl-gb-track-zone{width:100%;padding:9px 9px 2px;touch-action:none;outline:none;cursor:default;border-radius:${radius.inline}px}
.bl-gb-interactive{cursor:grab}
.bl-gb-dragging{cursor:grabbing}
.bl-gb-track-zone:focus-visible{box-shadow:0 0 0 2px var(--dt-ring)}
.bl-gb-rail{position:relative;height:6px;border-radius:${radius.pill}px;background:light-dark(#DCD7CA,#141722);box-shadow:inset 0 1.5px 2.5px rgba(0,0,0,.18),0 1px 0 rgba(255,255,255,.35)}
.bl-gb-rail-fill{position:absolute;inset:0 auto 0 0;border-radius:inherit;background:linear-gradient(90deg,color-mix(in srgb,var(--bl-gb-primary) 78%,#ffffff),var(--bl-gb-primary));transition:width 100ms ease}
.bl-gb-dragging .bl-gb-rail-fill{transition:none}
.bl-gb-stop{position:absolute;top:50%;width:5px;height:5px;border-radius:${radius.round};background:var(--bl-gb-thumb);border:1.2px solid color-mix(in srgb,var(--bl-gb-muted) 50%,transparent);transform:translate(-50%,-50%);pointer-events:none}
.bl-gb-stop-on{border-color:var(--bl-gb-primary);background:var(--bl-gb-primary)}
.bl-gb-thumb{position:absolute;top:50%;width:18px;height:18px;border-radius:${radius.round};background:var(--bl-gb-thumb);color:var(--bl-gb-primary);border:1.7px solid var(--bl-gb-primary);box-shadow:0 2px 5px rgba(0,0,0,.18),0 0 0 2.5px var(--bl-gb-primary-soft);display:grid;place-items:center;transform:translate(-50%,-50%);pointer-events:none;transition:left 100ms ease,transform 90ms ease,box-shadow 120ms ease}
.bl-gb-dragging .bl-gb-thumb{transition:transform 80ms ease;transform:translate(-50%,-50%) scale(1.12);box-shadow:0 3px 8px color-mix(in srgb,var(--bl-gb-primary) 32%,transparent),0 0 0 4px var(--bl-gb-primary-soft)}
.bl-gb-interactive:hover .bl-gb-thumb{box-shadow:0 2px 6px color-mix(in srgb,var(--bl-gb-primary) 26%,transparent),0 0 0 3px var(--bl-gb-primary-soft)}
.bl-gb-scale{display:flex;justify-content:space-between;margin:9px -7px 0;font:600 9.5px/1 var(--dt-font-mono,monospace);color:var(--bl-gb-muted)}
.bl-gb-scale span{width:26px;text-align:center;cursor:pointer;padding:2px 0;transition:color 110ms ease}
.bl-gb-scale span:hover{color:var(--theme-foreground)}
.bl-gb-scale-active{color:var(--bl-gb-primary);font-weight:700}
.bl-gb-footer{display:flex;align-items:center;justify-content:space-between;margin-top:8px;font:700 8.5px/1 var(--dt-font-mono,monospace);letter-spacing:.07em;color:var(--bl-gb-muted)}
.bl-gb-speaker{display:inline-flex;gap:3.5px;transform:rotate(-24deg);margin-right:4px}
.bl-gb-speaker i{display:block;width:2.5px;height:12px;border-radius:${radius.tubeMouth}px;background:var(--bl-gb-lo);box-shadow:inset 0 1px 1.5px rgba(0,0,0,.3)}
@media (prefers-reduced-motion:reduce){.bl-gb-blink,.bl-gb-lcd-spin{animation:none}}
@keyframes bl-gb-blink{0%,49%{opacity:1}50%,100%{opacity:.22}}
@keyframes bl-gb-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes bl-metrics-open{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes bl-metrics-close{from{opacity:1;transform:none}to{opacity:0;transform:translateY(6px)}}
`
