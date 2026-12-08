import type { ThemeSceneType } from './themes';

export const SCENE_KEYFRAMES_CSS = `
@keyframes cses-sway {
  0%, 100% { transform: rotate(-3deg) translateY(0px); }
  50% { transform: rotate(3deg) translateY(4px); }
}
@keyframes cses-petal {
  0% { transform: translateY(-8%) translateX(0px) rotate(0deg); opacity: 0; }
  12% { opacity: 0.78; }
  85% { opacity: 0.65; }
  100% { transform: translateY(108vh) translateX(48px) rotate(240deg); opacity: 0; }
}
@keyframes cses-rain {
  0% { transform: translateY(-25%); opacity: 0; }
  20% { opacity: 0.55; }
  80% { opacity: 0.55; }
  100% { transform: translateY(120%); opacity: 0; }
}
@keyframes cses-twinkle {
  0%, 100% { opacity: 0.25; transform: scale(0.9); }
  50% { opacity: 0.9; transform: scale(1.15); }
}
@keyframes cses-streak {
  0% { transform: translateX(110%); opacity: 0; }
  20% { opacity: 0.55; }
  80% { opacity: 0.45; }
  100% { transform: translateX(-110%); opacity: 0; }
}
@keyframes cses-scan {
  0% { transform: translateY(-10%); opacity: 0; }
  15% { opacity: 0.45; }
  85% { opacity: 0.45; }
  100% { transform: translateY(110%); opacity: 0; }
}
.cses-scene-root[data-animate="false"] * {
  animation: none !important;
}
`;

function cornerWebSvg(flip = false): string {
  const transform = flip ? 'translate(320,320) scale(-1,-1)' : '';
  return `<g transform="${transform}" stroke="rgba(255,255,255,0.16)" stroke-width="1" fill="none">
    <line x1="0" y1="0" x2="310" y2="35" />
    <line x1="0" y1="0" x2="290" y2="115" />
    <line x1="0" y1="0" x2="245" y2="195" />
    <line x1="0" y1="0" x2="175" y2="260" />
    <line x1="0" y1="0" x2="95" y2="300" />
    <line x1="0" y1="0" x2="25" y2="315" />
    <path d="M58,7 Q48,32 38,44 Q24,54 5,58" />
    <path d="M115,13 Q96,60 76,84 Q48,104 10,114" />
    <path d="M175,20 Q148,90 118,128 Q75,158 15,174" />
    <path d="M235,27 Q200,122 158,172 Q102,214 20,234" />
    <path d="M295,33 Q252,154 198,216 Q130,268 24,294" />
  </g>`;
}

function spiderSvg(x: number, y: number, scale: number, threadLen: number, delay: string): string {
  return `<g transform="translate(${x},${y})">
    <line x1="0" y1="${-threadLen}" x2="0" y2="0" stroke="rgba(255,255,255,0.22)" stroke-width="1" />
    <g style="transform-origin:0 0;animation:cses-sway 4.5s ease-in-out ${delay} infinite">
      <g transform="scale(${scale})" fill="#e11d48" stroke="#fb7185" stroke-width="1.1">
        <ellipse cx="0" cy="4" rx="5.5" ry="7" />
        <circle cx="0" cy="-4.5" r="3.6" />
        <path d="M-3,-5 L-13,-12 L-17,-6 M-4,-2 L-15,-4 L-19,3 M-4,1 L-15,5 L-17,12 M-3,4 L-11,12 L-13,18" fill="none" stroke-linecap="round"/>
        <path d="M3,-5 L13,-12 L17,-6 M4,-2 L15,-4 L19,3 M4,1 L15,5 L17,12 M3,4 L11,12 L13,18" fill="none" stroke-linecap="round"/>
      </g>
    </g>
  </g>`;
}

export function getSceneSvgHtml(scene: ThemeSceneType): string {
  switch (scene) {
    case 'web-crawler':
      return `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;opacity:0.9">
          <g transform="scale(1.15)">${cornerWebSvg(false)}</g>
          <g transform="translate(1200,800) scale(-1.15,-1.15)">${cornerWebSvg(false)}</g>
          <g transform="translate(1200,0) scale(-0.85,0.85)">${cornerWebSvg(false)}</g>
          ${spiderSvg(118, 86, 1.0, 90, '0s')}
          ${spiderSvg(1040, 145, 0.9, 150, '1.2s')}
          ${spiderSvg(360, 560, 0.85, 85, '2.1s')}
          ${spiderSvg(920, 620, 1.1, 110, '0.7s')}
        </svg>
      `;

    case 'anime-sakura': {
      const petals = [
        [12, '0s', '11s'],
        [26, '2.1s', '13s'],
        [41, '4.5s', '10s'],
        [56, '1.3s', '14s'],
        [68, '3.6s', '12s'],
        [81, '0.6s', '11.5s'],
        [92, '5.2s', '13.5s'],
      ]
        .map(
          ([left, delay, dur]) =>
            `<div style="position:absolute;left:${left}%;top:-20px;width:10px;height:14px;border-radius:10px 0 10px 0;background:linear-gradient(135deg,#fbcfe8,#f472b6);box-shadow:0 0 8px rgba(244,114,182,0.45);animation:cses-petal ${dur} linear ${delay} infinite"></div>`,
        )
        .join('');
      return `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%">
          <defs>
            <radialGradient id="cses-moon" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fdf2f8" stop-opacity="0.92"/>
              <stop offset="55%" stop-color="#f9a8d4" stop-opacity="0.35"/>
              <stop offset="100%" stop-color="#f472b6" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="910" cy="185" r="150" fill="url(#cses-moon)" opacity="0.5"/>
          <circle cx="910" cy="185" r="54" fill="#fce7f3" opacity="0.85"/>
          <path d="M0,710 L260,570 L460,635 L730,480 L940,620 L1200,545 L1200,800 L0,800 Z" fill="#231433" opacity="0.72"/>
          <path d="M620,660 L735,485 L850,660 Z" fill="#2f1b44" opacity="0.78"/>
          <path d="M708,526 L735,485 L762,526 L748,518 L735,528 L722,518 Z" fill="#f9a8d4" opacity="0.5"/>
          <g transform="translate(880,585)" fill="#180d24" opacity="0.88">
            <path d="M0,12 Q70,0 140,12 L134,23 Q70,13 6,23 Z"/>
            <rect x="14" y="34" width="112" height="8" rx="2"/>
            <rect x="26" y="20" width="11" height="110"/>
            <rect x="103" y="20" width="11" height="110"/>
            <rect x="65" y="18" width="10" height="20"/>
          </g>
          <path d="M-20,60 Q140,95 275,180 Q355,230 430,220" stroke="#180d24" stroke-width="14" fill="none" stroke-linecap="round" opacity="0.85"/>
          <g fill="#f472b6" opacity="0.48">
            <circle cx="95" cy="82" r="24"/>
            <circle cx="155" cy="108" r="30"/>
            <circle cx="220" cy="145" r="26"/>
            <circle cx="285" cy="175" r="28"/>
            <circle cx="355" cy="208" r="22"/>
            <circle cx="415" cy="215" r="18"/>
          </g>
        </svg>
        <div style="position:absolute;inset:0;overflow:hidden">${petals}</div>
      `;
    }

    case 'anime-train': {
      const streaks = [
        ['74%', '0s', '4.2s', '#fbbf24'],
        ['80%', '1.7s', '3.5s', '#60a5fa'],
        ['86%', '0.9s', '5.1s', '#f472b6'],
      ]
        .map(
          ([top, delay, dur, color]) =>
            `<div style="position:absolute;top:${top};left:0;width:220px;height:2px;background:linear-gradient(90deg,transparent,${color},transparent);opacity:0.45;animation:cses-streak ${dur} linear ${delay} infinite"></div>`,
        )
        .join('');
      return `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%">
          <path d="M980,125 A46,46 0 1,0 1030,192 A36,36 0 1,1 980,125 Z" fill="#fde68a" opacity="0.72"/>
          <g fill="#0c1020" opacity="0.82">
            <rect x="40" y="540" width="90" height="260"/>
            <rect x="150" y="480" width="110" height="320"/>
            <rect x="290" y="560" width="80" height="240"/>
            <rect x="400" y="445" width="130" height="355"/>
            <rect x="570" y="520" width="95" height="280"/>
            <rect x="700" y="460" width="120" height="340"/>
            <rect x="850" y="510" width="110" height="290"/>
            <rect x="990" y="470" width="140" height="330"/>
          </g>
          <g fill="#fbbf24" opacity="0.42">
            <rect x="172" y="510" width="12" height="16"/>
            <rect x="200" y="545" width="12" height="16"/>
            <rect x="425" y="485" width="14" height="18"/>
            <rect x="460" y="520" width="14" height="18"/>
            <rect x="730" y="495" width="14" height="18"/>
            <rect x="1025" y="510" width="14" height="18"/>
          </g>
          <rect x="0" y="0" width="1200" height="800" fill="none" stroke="rgba(12,15,28,0.6)" stroke-width="34"/>
          <line x1="600" y1="0" x2="600" y2="800" stroke="rgba(12,15,28,0.45)" stroke-width="10"/>
        </svg>
        <div style="position:absolute;inset:0;overflow:hidden">${streaks}</div>
      `;
    }

    case 'anime-cyber': {
      const drops = [8, 16, 25, 34, 43, 52, 61, 70, 79, 88, 95]
        .map(
          (left, i) =>
            `<div style="position:absolute;left:${left}%;top:0;width:1.5px;height:68px;background:linear-gradient(180deg,transparent,${i % 2 === 0 ? '#22d3ee' : '#ec4899'});opacity:0.45;animation:cses-rain ${1.4 + (i % 4) * 0.35}s linear ${(i * 0.27).toFixed(2)}s infinite"></div>`,
        )
        .join('');
      return `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%">
          <g fill="#070a14" opacity="0.85">
            <rect x="20" y="420" width="110" height="380"/>
            <rect x="160" y="340" width="130" height="460"/>
            <rect x="330" y="470" width="120" height="330"/>
            <rect x="490" y="310" width="140" height="490"/>
            <rect x="680" y="390" width="120" height="410"/>
            <rect x="840" y="290" width="150" height="510"/>
            <rect x="1020" y="410" width="150" height="390"/>
          </g>
          <g opacity="0.55">
            <rect x="180" y="385" width="8" height="90" rx="4" fill="#ec4899"/>
            <rect x="520" y="345" width="76" height="10" rx="4" fill="#22d3ee"/>
            <rect x="875" y="330" width="10" height="115" rx="4" fill="#22d3ee"/>
            <rect x="910" y="355" width="52" height="12" rx="4" fill="#ec4899"/>
          </g>
        </svg>
        <div style="position:absolute;inset:0;overflow:hidden">${drops}</div>
      `;
    }

    case 'pixel-arcade': {
      const stars = [
        [10, 14, '0s'],
        [22, 28, '1.1s'],
        [37, 11, '0.4s'],
        [54, 22, '1.8s'],
        [69, 15, '0.8s'],
        [83, 26, '1.5s'],
        [91, 12, '2.1s'],
      ]
        .map(
          ([x, y, delay]) =>
            `<div style="position:absolute;left:${x}%;top:${y}%;width:4px;height:4px;background:#67e8f9;box-shadow:0 0 6px #22d3ee;animation:cses-twinkle 2.6s ease-in-out ${delay} infinite"></div>`,
        )
        .join('');
      return `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;opacity:0.75">
          <path d="M0,720 L120,720 L120,660 L220,660 L220,600 L340,600 L340,660 L460,660 L460,720 L620,720 L620,640 L740,640 L740,580 L880,580 L880,660 L1020,660 L1020,710 L1200,710 L1200,800 L0,800 Z" fill="#18133a"/>
        </svg>
        <div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,0.025) 0px,rgba(255,255,255,0.025) 1px,transparent 1px,transparent 4px)"></div>
        ${stars}
      `;
    }

    case 'grid':
      return `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;opacity:0.55">
          <g stroke="#38bdf8" stroke-width="1.2" fill="none">
            <path d="M36,56 L36,36 L56,36"/>
            <path d="M1144,36 L1164,36 L1164,56"/>
            <path d="M36,744 L36,764 L56,764"/>
            <path d="M1144,764 L1164,764 L1164,744"/>
            <circle cx="600" cy="400" r="140" stroke-dasharray="6 8" opacity="0.35"/>
          </g>
        </svg>
        <div style="position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,rgba(56,189,248,0.35),transparent);animation:cses-scan 9s linear infinite"></div>
      `;

    case 'vintage-paper':
      return `
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%">
          <defs>
            <filter id="cses-paper-grain" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" result="noise"/>
              <feColorMatrix type="matrix" values="0 0 0 0 0.48  0 0 0 0 0.34  0 0 0 0 0.18  0 0 0 0.16 0"/>
            </filter>
            <radialGradient id="cses-paper-vig" cx="50%" cy="50%" r="70%">
              <stop offset="55%" stop-color="#f4ecd8" stop-opacity="0"/>
              <stop offset="100%" stop-color="#85582b" stop-opacity="0.28"/>
            </radialGradient>
          </defs>
          <rect width="1200" height="800" filter="url(#cses-paper-grain)"/>
          <rect width="1200" height="800" fill="url(#cses-paper-vig)"/>
          <g stroke="#9a3412" stroke-width="1.3" fill="none" opacity="0.38">
            <path d="M24,96 Q24,24 96,24 M36,68 Q36,36 68,36"/>
            <path d="M1176,96 Q1176,24 1104,24 M1164,68 Q1164,36 1132,36"/>
            <path d="M24,704 Q24,776 96,776 M36,732 Q36,764 68,764"/>
            <path d="M1176,704 Q1176,776 1104,776 M1164,732 Q1164,764 1132,764"/>
          </g>
        </svg>
      `;

    case 'midnight': {
      const stars = [
        [14, 18, '0s'],
        [29, 42, '1.4s'],
        [48, 16, '0.7s'],
        [63, 35, '2.1s'],
        [77, 19, '0.3s'],
        [88, 48, '1.7s'],
      ]
        .map(
          ([x, y, delay]) =>
            `<div style="position:absolute;left:${x}%;top:${y}%;width:3px;height:3px;border-radius:9999px;background:#93c5fd;box-shadow:0 0 8px #60a5fa;animation:cses-twinkle 3.6s ease-in-out ${delay} infinite"></div>`,
        )
        .join('');
      return stars;
    }

    default:
      return '';
  }
}

export function buildSceneBackdropHtml(
  scene: ThemeSceneType,
  animations: boolean,
  customWallpaper?: string | null,
): string {
  const safeWallpaper =
    customWallpaper &&
    (customWallpaper.startsWith('data:image/') || customWallpaper.startsWith('https://'))
      ? customWallpaper
      : null;

  const wallpaperMarkup = safeWallpaper
    ? `<div style="position:absolute;inset:0;background-image:url('${safeWallpaper.replace(/'/g, '%27')}');background-size:cover;background-position:center;opacity:0.92"></div>`
    : '';

  const sceneMarkup = getSceneSvgHtml(scene);
  if (!wallpaperMarkup && !sceneMarkup) return '';

  return `<style>${SCENE_KEYFRAMES_CSS}</style><div class="cses-scene-root" data-animate="${animations ? 'true' : 'false'}" style="position:absolute;inset:0;pointer-events:none;overflow:hidden">${wallpaperMarkup}${sceneMarkup}</div>`;
}
