import { radius } from '../../shared/radius'
import { tokens } from '../../shared/tokens'
import { tubeCSS } from '../vial/tube'
import { figureSize, seatedDiameter } from './placement'

export const companionCSS = tubeCSS + `
.bl-companion-avatar,.bl-companion-pane{--bl-companion-paper:light-dark(#FBFAF7,#E9E5DB);--bl-companion-ink:#151515;--bl-companion-blue:light-dark(${tokens.paper.primary},${tokens.ink.primary});--bl-companion-accent:light-dark(${tokens.paper.primary},#2448C4);color:var(--theme-foreground)}
.bl-companion-avatar{position:fixed;z-index:20;top:var(--bl-companion-top);left:var(--bl-companion-horizontal);-webkit-app-region:no-drag;width:max-content;padding:0;background:none;border:0;border-radius:${radius.card}px;cursor:pointer}
.bl-companion-avatar-top{display:grid;justify-items:center;min-width:52px;transform:translateX(-50%)}
.bl-companion-ring-wrap{position:relative;width:52px;height:52px;display:grid;place-items:center}
.bl-companion-ring{position:absolute;inset:0;width:52px;height:52px;pointer-events:none}
.bl-companion-ring circle{fill:none;stroke:var(--bl-companion-blue);stroke-width:1.5;stroke-dasharray:18 8 4 8;transform-origin:center;opacity:.45}
.bl-companion-avatar-top.bl-companion-is-thinking .bl-companion-ring circle{opacity:.9}
.bl-companion-avatar-top.bl-companion-full.bl-companion-is-thinking .bl-companion-ring circle{animation:bl-companion-ring-spin 4.5s linear infinite}
.bl-companion-avatar-top.bl-companion-is-speaking .bl-companion-ring circle{opacity:.95;stroke-dasharray:none}
.bl-companion-avatar-top.bl-companion-full.bl-companion-is-speaking .bl-companion-ring circle{animation:bl-companion-ring-pulse 1.4s ease-in-out infinite}
.bl-companion-avatar-top.bl-companion-is-done .bl-companion-ring circle{opacity:.9;stroke:#4caf50;stroke-dasharray:none}
.bl-companion-avatar-top.bl-companion-is-sleeping .bl-companion-ring circle{opacity:.2}
.bl-companion-avatar-top:hover .bl-companion-portrait{box-shadow:0 3px 10px color-mix(in srgb,var(--bl-companion-blue) 22%,transparent)}
.bl-companion-avatar-composer{display:flex;flex-direction:row-reverse;align-items:center;gap:6px;transform:translateX(-100%)}
.bl-companion-avatar-composer>.bl-companion-portrait{width:${seatedDiameter}px;height:${seatedDiameter}px}
.bl-companion-avatar-composer>.bl-companion-avatar-caption{margin-top:0}
.bl-companion-avatar-composer.bl-companion-full.bl-companion-swing{animation:bl-companion-swing 600ms ease-in-out}
.bl-companion-avatar:focus-visible{outline:2px solid var(--dt-ring);outline-offset:4px}
.bl-companion-portrait{position:relative;width:44px;height:44px;border:1px solid var(--theme-foreground);border-radius:${radius.round};background:var(--bl-companion-paper)}
.bl-companion-avatar-caption{position:relative;margin-top:-4px;height:18px;max-width:min(180px,50vw);padding-inline:8px;border-radius:${radius.pill}px;background:light-dark(rgba(21,21,21,.72),rgba(236,233,226,.86));color:light-dark(white,#151515);font-size:11px;line-height:18px}
.bl-companion-avatar-caption>span:first-child{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bl-companion-avatar-caption>.bl-companion-dot{position:absolute;right:0;bottom:0}
.bl-companion-dot{display:inline-block;flex:0 0 6px;width:6px;height:6px;border-radius:${radius.round};background:#4caf50}
.bl-companion-dot-active{background:var(--bl-companion-blue)}
.bl-companion-full .bl-companion-dot-active{animation:bl-companion-pulse 1.8s ease-in-out infinite}
.bl-companion-dot-attention{background:var(--dt-destructive)}
.bl-companion-dot-dim{background:#8a8883}
.bl-companion-pane{height:100%;min-height:0;overflow:auto;display:grid;align-content:start;justify-items:center;gap:9px;padding:14px;background:light-dark(#F1EFE9,#101114)}
.bl-companion-hero{width:100%;max-width:360px;display:grid;justify-items:center;gap:4px}
.bl-companion-stage{position:relative;width:100%;max-width:360px;overflow:hidden;isolation:isolate;border-radius:${radius.card}px;border:1px solid light-dark(var(--dt-border),#3D4F7A);--bl-companion-grid:light-dark(color-mix(in srgb,${tokens.paper.pencil} 14%,transparent),rgba(43,84,214,.14));background:linear-gradient(to right,var(--bl-companion-grid) 1px,transparent 1px),linear-gradient(to bottom,var(--bl-companion-grid) 1px,transparent 1px),light-dark(#FBFAF7,#BCC3D2);background-size:16px 16px;box-shadow:light-dark(none,inset 0 0 24px rgba(17,18,20,.32))}
.bl-companion-fig{position:absolute;z-index:2;inset:9px auto auto 10px;color:light-dark(${tokens.paper.mutedForeground},#2C3D6B);font:500 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.08em;pointer-events:none}
.bl-companion-vc{position:absolute;z-index:2;width:10px;height:10px;border-color:color-mix(in srgb,var(--bl-companion-blue) 45%,transparent);border-style:solid;pointer-events:none}
.bl-companion-vc-bl{left:8px;bottom:8px;border-width:0 0 1.5px 1.5px;border-bottom-left-radius:${radius.control}px}
.bl-companion-vc-br{right:8px;bottom:8px;border-width:0 1.5px 1.5px 0;border-bottom-right-radius:${radius.control}px}
.bl-companion-live2d{position:absolute;inset:0;width:100%;height:100%;display:block;filter:light-dark(none,brightness(.95) contrast(1.03))}
.bl-companion-name{margin:2px 0 0;max-width:100%;overflow-wrap:anywhere;font:italic 24px/1.1 "Blueline Serif",Georgia,serif}
.bl-companion-status{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--ui-text-secondary)}
.bl-companion-info{width:100%;max-width:360px;display:grid;gap:8px;font-size:12px}
.bl-companion-card{display:grid;gap:6px;padding:10px 11px;border-radius:${radius.card}px;border:1px solid var(--dt-border);background:light-dark(rgba(255,255,255,.68),rgba(255,255,255,.03))}
.bl-companion-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.bl-companion-card-title{font-size:11.5px;font-weight:600;color:var(--ui-text-secondary)}
.bl-companion-card-idx{font:500 9.5px/1 var(--dt-font-mono,monospace);letter-spacing:.06em;color:color-mix(in srgb,var(--bl-companion-blue) 78%,transparent)}
.bl-companion-card-pct{font:600 13px/1 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;color:var(--bl-companion-blue)}
.bl-companion-card-sub{font:11.5px/1.45 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums;color:var(--ui-text-secondary);overflow-wrap:anywhere}
.bl-companion-ctx-grid{display:grid;grid-template-columns:30px minmax(0,1fr);gap:10px;align-items:stretch}
.bl-companion-progress{display:flex;align-items:stretch;justify-content:center;padding-right:6px;border-right:1px dashed color-mix(in srgb,var(--dt-border) 82%,transparent)}
.bl-companion-progress>svg{height:100%;width:22px}
.bl-companion-ctx-col{min-width:0;display:grid;gap:5px}
.bl-companion-ov-list{display:grid;gap:2px}
.bl-companion-ov-row{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:4px 5px;margin:0 -5px;border:0;border-radius:${radius.control}px;background:transparent;color:var(--theme-foreground);font-size:12px;text-align:left;cursor:pointer;transition:background 140ms ease}
.bl-companion-ov-row:hover:not(:disabled){background:color-mix(in srgb,var(--bl-companion-blue) 7%,transparent)}
.bl-companion-ov-row:disabled{cursor:default;opacity:.76}
.bl-companion-ov-row:focus-visible{outline:2px solid var(--dt-ring);outline-offset:1px}
.bl-companion-ov-left{display:inline-flex;align-items:center;gap:7px;min-width:0}
.bl-companion-ov-icon{flex:0 0 auto;color:var(--ui-text-secondary)}
.bl-companion-ov-stat{display:inline-flex;align-items:center;gap:5px;font:600 11px/1 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums}
.bl-companion-diff-add{color:light-dark(#2c7a42,#73d18d)}
.bl-companion-diff-del{color:light-dark(#c73e3a,#f27470)}
.bl-companion-ov-count{color:var(--ui-text-secondary);font-weight:500}
.bl-companion-ov-drawer{padding:4px 0 2px 2px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 75%,transparent)}
.bl-companion-head-btn{display:inline-flex;align-items:center;gap:4px;padding:1px 4px;margin:-1px -4px;border:0;border-radius:${radius.control}px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.bl-companion-head-btn:hover{background:color-mix(in srgb,var(--bl-companion-blue) 8%,transparent)}
.bl-companion-head-btn:focus-visible{outline:2px solid var(--dt-ring);outline-offset:1px}
.bl-companion-chevron{flex:0 0 auto;color:var(--ui-text-secondary);transition:transform 160ms ease}
.bl-companion-chevron-open{transform:rotate(180deg)}
.bl-companion-ctx-summary{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font:11.5px/1.3 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums}
.bl-companion-ctx-used{font-weight:600;color:var(--theme-foreground)}
.bl-companion-ctx-cap{font-size:11px;color:var(--ui-text-secondary)}
.bl-companion-breakdown{display:grid;gap:3.5px;padding-top:3px;font:11px/1.35 var(--dt-font-mono,monospace);font-variant-numeric:tabular-nums}
.bl-companion-bd-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:7px}
.bl-companion-bd-row-sep{margin-top:3px;padding-top:6px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 82%,transparent)}
.bl-companion-bd-dot{width:8px;height:8px;border-radius:${radius.tubeMouth}px}
.bl-companion-bd-dot-free{background:color-mix(in srgb,var(--dt-border) 95%,transparent)}
.bl-companion-bd-label{color:var(--theme-foreground);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-companion-bd-muted{color:var(--ui-text-secondary)}
.bl-companion-bd-pct{min-width:38px;text-align:right;color:var(--theme-foreground)}
.bl-companion-bd-pct-muted{color:var(--ui-text-secondary)}
.bl-companion-bd-files{display:grid;gap:5px;margin-top:2px;padding-top:5px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 72%,transparent)}
.bl-companion-bd-file-toggle{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;padding:0;border:0;background:transparent;color:var(--ui-text-secondary);font:11px/1.4 var(--dt-font-mono,monospace);cursor:pointer}
.bl-companion-bd-file-toggle:hover{color:var(--bl-companion-blue)}
.bl-companion-bd-file-toggle-left{display:inline-flex;align-items:center;gap:4px}
.bl-companion-bd-subhead{font-size:10px;color:var(--ui-text-secondary)}
.bl-companion-ctx-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding-top:6px;border-top:1px dashed color-mix(in srgb,var(--dt-border) 82%,transparent)}
.bl-companion-compress{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:${radius.pill}px;border:1px solid color-mix(in srgb,var(--bl-companion-blue) 40%,var(--dt-border));background:color-mix(in srgb,var(--bl-companion-blue) 7%,transparent);color:var(--bl-companion-blue);font:600 10.5px/1.35 var(--dt-font-mono,monospace);cursor:pointer;transition:background 140ms ease,border-color 140ms ease,opacity 140ms ease}
.bl-companion-compress:hover:not(:disabled){border-color:var(--bl-companion-blue);background:color-mix(in srgb,var(--bl-companion-blue) 13%,transparent)}
.bl-companion-compress:disabled{opacity:.48;cursor:default}
.bl-companion-compress-urgent{border-color:var(--dt-destructive);color:var(--dt-destructive);background:color-mix(in srgb,var(--dt-destructive) 10%,transparent)}
.bl-companion-compress:focus-visible{outline:2px solid var(--dt-ring);outline-offset:2px}
.bl-companion-compress-note{margin-right:auto;font:10.5px/1.3 var(--dt-font-mono,monospace);color:var(--ui-text-secondary)}
.bl-companion-run-list{display:grid;gap:5px;margin:0;padding:0;list-style:none}
.bl-companion-run-item{display:flex;align-items:center;gap:6px;min-width:0;font:11px/1.4 var(--dt-font-mono,monospace)}
.bl-companion-run-text{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--theme-foreground)}
.bl-companion-run-meta{flex:0 0 auto;font-size:10px;color:var(--ui-text-secondary)}
.bl-companion-kind-output{background:color-mix(in srgb,var(--bl-companion-blue) 12%,transparent);color:var(--bl-companion-blue)}
.bl-companion-spinner{width:12px;height:12px;border-radius:${radius.round};border:1.5px solid color-mix(in srgb,var(--bl-companion-blue) 22%,transparent);border-top-color:var(--bl-companion-blue);animation:bl-companion-ring-spin .75s linear infinite}
.bl-companion-skeleton{display:grid;gap:7px;padding:2px 0}
.bl-companion-shimmer{display:block;border-radius:${radius.pill}px;background:linear-gradient(90deg,color-mix(in srgb,var(--dt-border) 55%,transparent) 0%,color-mix(in srgb,var(--bl-companion-blue) 26%,transparent) 50%,color-mix(in srgb,var(--dt-border) 55%,transparent) 100%);background-size:220% 100%;animation:bl-companion-shimmer 1.3s ease-in-out infinite}
.bl-companion-shimmer-bar{width:100%;height:5px}
.bl-companion-shimmer-line{width:68%;height:11px}
.bl-companion-reduced .bl-companion-spinner,.bl-companion-off .bl-companion-spinner,.bl-companion-reduced .bl-companion-shimmer,.bl-companion-off .bl-companion-shimmer{animation:none}
.bl-companion-chips{display:flex;flex-wrap:wrap;gap:5px}
.bl-companion-chip{display:inline-flex;align-items:center;max-width:100%;padding:2px 8px;border-radius:${radius.pill}px;border:1px solid var(--dt-border);background:light-dark(rgba(234,231,224,.55),rgba(255,255,255,.04));font:11px/1.45 var(--dt-font-mono,monospace);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-companion-chip-accent{border-color:color-mix(in srgb,var(--bl-companion-blue) 42%,var(--dt-border));color:var(--bl-companion-blue)}
.bl-companion-files{display:grid;gap:5px;margin:0;padding:0;list-style:none}
.bl-companion-files li{display:flex;align-items:center;gap:6px;min-width:0;font:11px/1.4 var(--dt-font-mono,monospace)}
.bl-companion-kind{flex:0 0 auto;padding:1px 6px;border-radius:${radius.pill}px;font-size:9.5px;font-weight:600}
.bl-companion-kind-created{background:color-mix(in srgb,#3e8e4f 16%,transparent);color:light-dark(#2c6e3b,#7fd493)}
.bl-companion-kind-edited{background:color-mix(in srgb,var(--bl-companion-blue) 14%,transparent);color:var(--bl-companion-blue)}
.bl-companion-kind-deleted{background:color-mix(in srgb,var(--dt-destructive) 16%,transparent);color:var(--dt-destructive)}
.bl-companion-filename{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bl-companion-camera{position:relative;width:100%;max-width:360px}
.bl-companion-shrink{position:absolute;inset:8px 8px auto auto;z-index:4;display:grid;place-items:center;width:26px;height:26px;padding:0;border:1px solid light-dark(var(--dt-border),#485E96);border-radius:${radius.round};background:light-dark(#FBFAF7,#1C2233);color:light-dark(#151515,#ECE9E2);cursor:pointer;transition:border-color 140ms ease,color 140ms ease,transform 140ms ease}
.bl-companion-shrink:hover{color:var(--theme-primary);border-color:currentColor;transform:scale(1.05)}
@keyframes bl-companion-shimmer{from{background-position:100% 0}to{background-position:-100% 0}}
.bl-companion-shrink:focus-visible{outline:2px solid var(--dt-ring);outline-offset:2px}
.bl-companion-art,.bl-companion-art span{position:absolute;inset:0}
.bl-companion-art{pointer-events:none}
.bl-companion-art img{position:absolute;user-select:none}
.bl-companion-base{inset:0;width:100%;height:100%}
.bl-companion-patch{opacity:0;transition:opacity 80ms linear}
.bl-companion-active-patch{opacity:1}
.bl-companion-portrait .bl-companion-art{overflow:hidden;border-radius:inherit}
.bl-companion-breath,.bl-companion-sway,.bl-companion-panel-action{transform-origin:center bottom}
.bl-companion-click-action{transform-origin:50% 82%}
.bl-companion-full .bl-companion-breath{animation:bl-companion-breathe var(--bl-companion-breath,4s) ease-in-out infinite}
.bl-companion-full .bl-companion-sway{animation:bl-companion-sway 7s ease-in-out infinite}
.bl-companion-full .bl-companion-click-action{animation:var(--bl-companion-click) 1250ms cubic-bezier(.25,.9,.3,1)}
.bl-companion-full .bl-companion-done-action{animation:bl-companion-hop 300ms ease-out}
.bl-companion-full .bl-companion-attention-action{animation:bl-companion-shake 200ms ease-in-out}
.bl-companion-full .bl-companion-stretch{animation:bl-companion-stretch 900ms ease-in-out}
.bl-companion-full .bl-companion-tilt{animation:bl-companion-tilt 1.7s ease-in-out}
.bl-companion-ornament{position:absolute;right:4%;top:4%;width:26%;height:26%;pointer-events:none;color:var(--bl-companion-accent);overflow:visible;z-index:3}
.bl-companion-stage .bl-companion-ornament{right:5%;top:15%;width:20%;height:17%}
.bl-companion-orn-cloud{animation:bl-companion-cloud-bob 2.2s ease-in-out infinite}
.bl-companion-cdot{transform-box:fill-box;transform-origin:center;animation:bl-companion-cdot 1.35s ease-in-out infinite}
.bl-companion-cdot-2{animation-delay:220ms}
.bl-companion-cdot-3{animation-delay:440ms}
.bl-companion-pen-nib{transform-origin:6px 18px;animation:bl-companion-pen-nib 1.2s ease-in-out infinite}
.bl-companion-pen-trail{stroke-dasharray:24;stroke-dashoffset:24;animation:bl-companion-pen-trail 1.2s ease-in-out infinite}
.bl-companion-star-main{transform-box:fill-box;transform-origin:center;animation:bl-companion-star-main 1.45s ease-out both}
.bl-companion-star-sub{transform-box:fill-box;transform-origin:center;animation:bl-companion-star-sub 1.45s ease-out both}
.bl-companion-star-dot{transform-box:fill-box;transform-origin:center;animation:bl-companion-star-sub 1.45s ease-out 180ms both}
.bl-companion-click-fx{position:absolute;left:7%;top:16%;width:16%;height:16%;pointer-events:none;overflow:visible;z-index:3}
.bl-companion-note-a{transform-box:fill-box;transform-origin:center;animation:bl-companion-fx-float 1200ms ease-out both}
.bl-companion-heart-a{transform-box:fill-box;transform-origin:center;animation:bl-companion-fx-heart 1200ms ease-out both}
.bl-companion-fx-curious{transform-origin:center bottom;animation:bl-companion-fx-curious 1200ms cubic-bezier(.22,1.1,.36,1) both}
.bl-companion-fx-cheer{transform-origin:center bottom;animation:bl-companion-fx-burst 1150ms ease-out both}
.bl-companion-sweat{top:24%;animation:bl-companion-sweat 1.5s ease-in infinite}
.bl-companion-z{font:italic 15px Georgia,serif;animation:bl-companion-z 4.8s linear infinite}
.bl-companion-z-small{font-size:10px;animation-delay:-2.4s}
.bl-companion-paused,.bl-companion-paused *{animation-play-state:paused !important;transition:none !important}
.bl-companion-off,.bl-companion-off *{transition:none !important}
@keyframes bl-companion-breathe{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-1px) scaleY(1.006)}}
@keyframes bl-companion-swing{0%,100%{rotate:0deg}12.5%,62.5%{rotate:-1.2deg}37.5%,87.5%{rotate:1.2deg}}
@keyframes bl-companion-sway{0%,100%{transform:rotate(calc(-1 * var(--bl-companion-sway)))}50%{transform:rotate(var(--bl-companion-sway))}}
@keyframes bl-companion-face-click{0%{opacity:0}12%,76%{opacity:1}100%{opacity:0}}
@keyframes bl-companion-eye-gleam{0%,100%{transform:scale(.7)}24%,64%{transform:scale(1.14)}44%{transform:scale(.92)}}
@keyframes bl-companion-click-wink{0%,100%{transform:rotate(0deg) translateY(0)}22%,68%{transform:rotate(2.1deg) translateY(-1.5px)}}
@keyframes bl-companion-click-blush{0%,100%{transform:rotate(0deg) translateY(0)}24%,70%{transform:rotate(-1.6deg) translateY(2px)}}
@keyframes bl-companion-click-surprise{0%,100%{transform:rotate(0deg) translateY(0)}18%{transform:rotate(1.7deg) translateY(-2.4px)}64%{transform:rotate(1.4deg) translateY(-1.6px)}}
@keyframes bl-companion-click-happy{0%,100%{transform:translateY(0)}22%{transform:translateY(-2.6px)}48%{transform:translateY(1.2px)}72%{transform:translateY(-1px)}}
@keyframes bl-companion-cloud-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
@keyframes bl-companion-cdot{0%,70%,100%{opacity:.28;transform:translateY(0) scale(.84)}30%{opacity:1;transform:translateY(-1.6px) scale(1.14)}}
@keyframes bl-companion-pen-nib{0%,100%{transform:translate(0,0) rotate(0deg)}28%{transform:translate(3.5px,-1.2px) rotate(-7deg)}58%{transform:translate(7px,.3px) rotate(3deg)}80%{transform:translate(3px,-1.8px) rotate(-6deg)}}
@keyframes bl-companion-pen-trail{0%{stroke-dashoffset:24;opacity:.35}58%{stroke-dashoffset:2;opacity:1}100%{stroke-dashoffset:-22;opacity:.2}}
@keyframes bl-companion-star-main{0%{transform:scale(.35) rotate(-18deg);opacity:0}24%{transform:scale(1.16) rotate(10deg);opacity:1}52%{transform:scale(.86) rotate(2deg);opacity:.78}76%{transform:scale(1.08) rotate(14deg);opacity:1}100%{transform:scale(.55) rotate(24deg);opacity:0}}
@keyframes bl-companion-star-sub{0%{transform:scale(.3) rotate(15deg);opacity:0}34%{transform:scale(.75) rotate(-6deg);opacity:.65}60%{transform:scale(1.14) rotate(-16deg);opacity:1}82%{transform:scale(.82) rotate(-4deg);opacity:.7}100%{transform:scale(.4) rotate(8deg);opacity:0}}
@keyframes bl-companion-fx-float{0%{opacity:0;transform:translate(3px,6px) scale(.6) rotate(-8deg)}20%{opacity:1;transform:translate(0,0) scale(1.04) rotate(3deg)}76%{opacity:.92;transform:translate(-2px,-7px) scale(1) rotate(-4deg)}100%{opacity:0;transform:translate(-4px,-12px) scale(.86) rotate(-8deg)}}
@keyframes bl-companion-fx-heart{0%{opacity:0;transform:translateY(7px) scale(.55) rotate(-6deg)}22%{opacity:1;transform:translateY(-1px) scale(1.1) rotate(4deg)}74%{opacity:.92;transform:translateY(-8px) scale(.98) rotate(-3deg)}100%{opacity:0;transform:translateY(-14px) scale(.82) rotate(2deg)}}
@keyframes bl-companion-fx-curious{0%{opacity:0;transform:translateY(6px) scale(.5) rotate(-12deg)}22%{opacity:1;transform:translateY(-2px) scale(1.06) rotate(5deg)}74%{opacity:.95;transform:translateY(-4px) scale(1) rotate(2deg)}100%{opacity:0;transform:translateY(-8px) scale(.88) rotate(6deg)}}
@keyframes bl-companion-fx-burst{0%{opacity:0;transform:scale(.45)}20%{opacity:1;transform:scale(1.06)}72%{opacity:.9;transform:scale(1.02)}100%{opacity:0;transform:scale(1.14)}}
@keyframes bl-companion-hop{38%{transform:translateY(-4px)}}
@keyframes bl-companion-shake{20%,60%{transform:rotate(-1.5deg)}40%,80%{transform:rotate(1.5deg)}}
@keyframes bl-companion-stretch{50%{transform:translateY(-3px) scaleY(1.02)}}
@keyframes bl-companion-tilt{15%,85%{transform:rotate(var(--bl-companion-tilt))}}
@keyframes bl-companion-pulse{50%{opacity:.45}}
@keyframes bl-companion-ring-spin{to{transform:rotate(360deg)}}
@keyframes bl-companion-ring-pulse{0%,100%{transform:scale(1);opacity:.95}50%{transform:scale(1.05);opacity:.45}}
@keyframes bl-companion-sweat{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(12%);opacity:0}}
@keyframes bl-companion-z{0%,50%,100%{opacity:0}12%{opacity:1}49%{transform:translate(14%,-32%);opacity:0}50%,100%{transform:translate(14%,-32%)}}
.bl-companion-figure{position:fixed;z-index:20;top:var(--bl-companion-top);left:var(--bl-companion-horizontal);width:${figureSize}px;height:${figureSize}px;padding:0;border:0;background:none;border-radius:${radius.card}px;cursor:pointer;-webkit-app-region:no-drag;--bl-companion-blue:light-dark(${tokens.paper.primary},${tokens.ink.primary});color:var(--theme-foreground)}
.bl-companion-figure:focus-visible{outline:2px solid var(--dt-ring);outline-offset:4px}
.bl-companion-figure-card{position:absolute;left:84px;top:18px;width:134px;height:200px;border-radius:${radius.card}px;background:light-dark(transparent,#E9E5DB);box-shadow:0 0 0 1px light-dark(transparent,rgba(236,233,226,.25));font:500 9.5px var(--dt-font-mono,ui-monospace,monospace);letter-spacing:.1em;color:light-dark(transparent,#6B6861)}
.bl-companion-figure-card>span{position:absolute;left:12px;top:10px}
.bl-companion-figure-art{position:absolute;inset:0}
.bl-companion-figure .bl-companion-figure-caption{position:absolute;left:-38px;top:30px;margin-top:0;display:flex;align-items:center;gap:6px;padding-inline:10px;height:22px;line-height:22px}
.bl-companion-figure .bl-companion-figure-caption>.bl-companion-dot{position:static}
.bl-companion-figure.bl-companion-full .bl-companion-sway{animation-duration:9s}
@media (prefers-reduced-motion:no-preference){.bl-companion-avatar,.bl-companion-figure{animation:bl-companion-enter 260ms cubic-bezier(.2,.7,.2,1) both}}
@keyframes bl-companion-enter{from{opacity:0;scale:.7}}
button.bl-companion-stage{display:block;aspect-ratio:1;padding:0;font:inherit;color:inherit;cursor:pointer}
button.bl-companion-stage:focus-visible{outline:2px solid var(--dt-ring);outline-offset:3px}
.bl-companion-pane .bl-companion-sweat{display:none}
.bl-companion-rename{padding:0 4px;border:0;border-radius:${radius.control}px;background:none;font:inherit;color:inherit;cursor:text}
.bl-companion-rename:hover,.bl-companion-rename:focus-visible{background:var(--theme-accent,var(--ui-bg-tertiary));outline:none}
.bl-companion-name-input{width:9em;padding:0 4px;border:0;border-bottom:1px dashed var(--bl-companion-blue);border-radius:${radius.control}px ${radius.control}px 0 0;background:transparent;font:inherit;color:inherit;text-align:center;outline:none}
`
