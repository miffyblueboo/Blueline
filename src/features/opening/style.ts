import { radius } from '../../shared/radius'

export const openingCSS = `
  .bl-opening {
    position: relative;
    width: min(880px, 100%);
    container: bl-opening / inline-size;
    pointer-events: none;
    color: var(--theme-foreground);
  }
  .bl-opening-board {
    position: relative;
    isolation: isolate;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.58fr);
    align-items: center;
    gap: clamp(16px, 4cqi, 45px);
    overflow: hidden;
    padding: 20px 26px;
    height: clamp(154px, 38vh, 360px);
  }
  .bl-opening-grid {
    position: absolute;
    inset: 0;
    z-index: -1;
  }
  .bl-opening-grid::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(90deg, var(--bl-opening-grid-color) 1px, transparent 1px),
      linear-gradient(var(--bl-opening-grid-color) 1px, transparent 1px);
    background-size: 22px 22px;
    -webkit-mask-image: radial-gradient(ellipse at 45% 50%, #000 35%, transparent 57%);
    mask-image: radial-gradient(ellipse at 45% 50%, #000 35%, transparent 57%);
  }
  .bl-opening-notations {
    position: absolute;
    inset: 5px 16px auto 16px;
    display: flex;
    align-items: flex-start;
    gap: 16px;
  }
  .bl-opening-arcs {
    display: block;
    flex: 0 0 auto;
    width: min(136px, 32%);
    height: auto;
    overflow: visible;
    color: var(--bl-opening-pencil);
  }
  .bl-opening-equations {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    color: var(--bl-opening-notation);
    font: 10px var(--dt-font-mono, monospace);
  }
  .bl-opening-trace { width: 100%; max-height: 116px; overflow: visible; display: block; }
  .bl-opening-time {
    display: flex;
    justify-content: space-between;
    gap: 5px;
    color: var(--bl-opening-notation);
    font: 9px var(--dt-font-mono, monospace);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .bl-opening-wordmark { margin-top: clamp(12px, 3vh, 28px); }
  .bl-opening-underline {
    display: block;
    width: min(208px, 80%);
    height: 2px;
    background: var(--theme-primary);
    margin-top: 9px;
    transform-origin: left center;
  }
  .bl-opening-credit {
    margin-top: 7px;
    font: 10px var(--dt-font-mono, monospace);
    color: var(--bl-opening-notation);
  }
  .bl-opening-star {
    position: absolute;
    top: 16%;
    left: 49%;
    color: var(--theme-primary);
    opacity: .68;
    font-size: 17px;
  }
  .bl-opening-portrait {
    margin: 0;
    position: relative;
    align-self: center;
    overflow: hidden;
    height: clamp(154px, 31vh, 298px);
    border: 1px solid var(--dt-border);
    border-radius: ${radius.card}px;
    background: var(--bl-opening-paper);
  }
  .bl-opening-portrait img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center bottom;
    mask-image: linear-gradient(#000 0 48%, transparent 52% 100%);
    mask-size: 100% 220%;
    mask-position: 0 0%;
  }
  .bl-opening-figure {
    position: absolute;
    z-index: 1;
    top: 6px;
    left: 8px;
    font: 9px var(--dt-font-mono, monospace);
    color: #151515;
  }
  .bl-opening-skip {
    position: absolute;
    z-index: 2;
    inset: 0;
    pointer-events: auto;
    cursor: pointer;
    border: 0;
    background: transparent;
  }
  @container bl-opening (max-width: 719px) {
    .bl-opening-board { grid-template-columns: minmax(0, 1fr); padding: 16px 22px; height: clamp(147px, 29vh, 240px); }
    .bl-opening-portrait { display: none; }
  }
  @media (max-height: 545px) {
    .bl-opening-board { grid-template-columns: minmax(0, 1fr); height: 144px; padding: 10px 16px; }
    .bl-opening-portrait, .bl-opening-equations { display: none; }
    .bl-opening-trace { max-height: 54px; }
    .bl-opening-wordmark { margin-top: 7px; }
  }
  @container bl-opening (max-width: 335px) {
    .bl-opening-time span:nth-child(even) { display: none; }
    .bl-opening-equations { display: none; }
  }
  .bl-opening-anchor { position: absolute; inset: 0 0 auto; height: 0; pointer-events: none; }
  .bl-opening-draft {
    --bl-draft-board-height: clamp(78px, 21vh - 44px, 184px);
    --bl-draft-chat-height: calc(100dvh - var(--composer-measured-height, 9rem) - var(--titlebar-height, 2rem));
    position: fixed;
    left: anchor(center);
    /* The dock is the fixed containing block. Measure up from its composer
       anchor using the viewport's chat height, rather than halving a dock offset. */
    bottom: calc(anchor(top) + max(8px, (var(--bl-draft-chat-height) - var(--bl-draft-board-height)) / 2));
    transform: translateX(-50%);
    width: min(680px, anchor-size(width));
    pointer-events: none;
  }
  @container chat-stage (min-height: 34rem) {
    .bl-opening-draft { bottom: calc(anchor(top) + 12px); }
  }
  .bl-opening-draft .bl-opening-board {
    grid-template-columns: minmax(0, 1fr);
    height: var(--bl-draft-board-height);
    padding: 8px 18px;
  }
  .bl-opening-draft .bl-opening-trace { max-height: clamp(38px, 13vh - 34px, 100px); }
  .bl-opening-draft .bl-opening-wordmark { margin-top: 4px; }
  @media (max-height: 600px) {
    .bl-opening-draft .bl-opening-equations { display: none; }
  }
`
