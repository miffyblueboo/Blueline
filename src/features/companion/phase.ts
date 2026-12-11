import type { SettingsValues } from '../../shared/settings'
import type { Activity } from './activity'

const svgMask = (svg: string) => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'

// Stage 2 (speaking): retro manga G-pen nib sketching a cobalt ink trail at the
// bottom of the latest streaming reply.
const nibMask = svgMask(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 20" fill="none">' +
  '<path d="M4.6 15.8 9.9 5.6 14.8 2.6 17.3 5.1 14.3 10 4.6 15.8Z" stroke="#000" stroke-width="1.55" stroke-linejoin="round"/>' +
  '<path d="M4.8 15.6 10.1 10.3" stroke="#000" stroke-width="1.25" stroke-linecap="round"/>' +
  '<circle cx="11" cy="9.4" r="1.4" fill="#000"/>' +
  '</svg>'
)

const inkTrailMask = svgMask(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 20" fill="none">' +
  '<path d="M3.8 16.7 Q8.5 14.2 12.8 16.3 T22 15.4" stroke="#000" stroke-width="1.7" stroke-linecap="round"/>' +
  '</svg>'
)

// Stage 3 (done): retro shojo manga 4-point sparkles twinkling as the turn finishes.
const starMainMask = svgMask(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 20" fill="none">' +
  '<path d="M10.2 1.8 12 7.7 17.9 9.5 12 11.3 10.2 17.2 8.4 11.3 2.5 9.5 8.4 7.7Z" fill="#000"/>' +
  '</svg>'
)

const starSubMask = svgMask(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 20" fill="none">' +
  '<path d="M19.3 1.8 20.1 4.3 22.6 5.1 20.1 5.9 19.3 8.4 18.5 5.9 16 5.1 18.5 4.3Z" fill="#000"/>' +
  '<circle cx="19.1" cy="14.6" r="1.45" fill="#000"/>' +
  '</svg>'
)

// Targets only the last markdown block inside the latest turn's last assistant
// message without relying on host data-slot attributes. Uses :not(:has(~ ...))
// instead of :last-of-type so trailing status/tool divs never shadow .aui-md.
const latestReplyMd =
  'div:has(> .composer-human-ai-pair-container):not(:has(~ div > .composer-human-ai-pair-container)) ' +
  '.composer-human-ai-pair-container > div:has(.aui-md):not(:has(~ div .aui-md)) ' +
  ':is(.group, .self-start):has(> div.wrap-anywhere > .aui-md):not(:has(~ :is(.group, .self-start) > div.wrap-anywhere > .aui-md)) ' +
  '> div.wrap-anywhere > .aui-md:not(:has(~ .aui-md))'

const sharedPseudo = `
  ${latestReplyMd} {
    position: relative;
    padding-bottom: 24px;
  }
  ${latestReplyMd}::before,
  ${latestReplyMd}::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: 2px;
    pointer-events: none;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
    -webkit-mask-size: contain;
    mask-size: contain;
  }
`

const speakingBase = sharedPseudo + `
  ${latestReplyMd}::before,
  ${latestReplyMd}::after {
    width: 26px;
    height: 20px;
  }
  ${latestReplyMd}::after {
    background: var(--theme-primary);
    -webkit-mask-image: ${inkTrailMask};
    mask-image: ${inkTrailMask};
  }
  ${latestReplyMd}::before {
    background: var(--bl-balloon-ink);
    -webkit-mask-image: ${nibMask};
    mask-image: ${nibMask};
    transform-origin: 5px 16px;
  }
`

const speakingMotion = `
  @media (prefers-reduced-motion: no-preference) {
    ${latestReplyMd}::before {
      animation: bl-nib-sketch 1.2s ease-in-out infinite;
    }
    ${latestReplyMd}::after {
      animation: bl-ink-draw 1.2s ease-in-out infinite;
    }
  }
  @keyframes bl-nib-sketch {
    0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
    28% { transform: translate(4.5px, -1.2px) rotate(-7deg); }
    60% { transform: translate(9.5px, -0.3px) rotate(2deg); }
    80% { transform: translate(4.5px, -2.2px) rotate(-8deg); }
  }
  @keyframes bl-ink-draw {
    0% { clip-path: inset(0 86% 0 0); opacity: 0.35; }
    60% { clip-path: inset(0 6% 0 0); opacity: 1; }
    82% { clip-path: inset(0 0 0 0); opacity: 0.85; }
    100% { clip-path: inset(0 0 0 92%); opacity: 0.2; }
  }
`

const doneBase = sharedPseudo + `
  ${latestReplyMd}::before,
  ${latestReplyMd}::after {
    width: 24px;
    height: 20px;
  }
  ${latestReplyMd}::before {
    background: var(--theme-primary);
    -webkit-mask-image: ${starMainMask};
    mask-image: ${starMainMask};
    transform-origin: 10px 10px;
  }
  ${latestReplyMd}::after {
    background: var(--bl-balloon-ink);
    -webkit-mask-image: ${starSubMask};
    mask-image: ${starSubMask};
    transform-origin: 19px 9px;
  }
`

const doneMotion = `
  @media (prefers-reduced-motion: no-preference) {
    ${latestReplyMd}::before {
      animation: bl-star-main 1.5s ease-out forwards;
    }
    ${latestReplyMd}::after {
      animation: bl-star-sub 1.5s ease-out forwards;
    }
  }
  @keyframes bl-star-main {
    0% { transform: scale(0.35) rotate(-18deg); opacity: 0; }
    22% { transform: scale(1.16) rotate(10deg); opacity: 1; }
    48% { transform: scale(0.86) rotate(2deg); opacity: 0.78; }
    72% { transform: scale(1.08) rotate(14deg); opacity: 1; }
    100% { transform: scale(0.55) rotate(24deg); opacity: 0; }
  }
  @keyframes bl-star-sub {
    0% { transform: scale(0.3) rotate(15deg); opacity: 0; }
    32% { transform: scale(0.75) rotate(-6deg); opacity: 0.6; }
    56% { transform: scale(1.15) rotate(-16deg); opacity: 1; }
    80% { transform: scale(0.82) rotate(-4deg); opacity: 0.7; }
    100% { transform: scale(0.4) rotate(8deg); opacity: 0; }
  }
`

export function phaseCSS(phase: Activity, motion: SettingsValues['motion']): string {
  if (phase === 'speaking') return speakingBase + (motion === 'full' ? speakingMotion : '')
  if (phase === 'done') return doneBase + (motion === 'full' ? doneMotion : '')
  return ''
}
