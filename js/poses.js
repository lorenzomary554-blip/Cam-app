/**
 * Pose & Shot Idea wireframe silhouettes for the Pose Drawer and viewfinder overlay.
 */

export const POSE_IDEAS = [
  {
    id: 'walking-thirds',
    title: 'Thirds Walking Shot',
    tag: 'Street · Motion',
    tip: 'Place the walker on the left third walking into open negative space on the right.',
    thumbnailSvg: `
      <svg viewBox="0 0 80 100" class="w-full h-full">
        <line x1="27" y1="6" x2="27" y2="94" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="53" y1="6" x2="53" y2="94" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <circle cx="30" cy="24" r="6.5" fill="none" stroke="#F59E0B" stroke-width="1.8"/>
        <path d="M30 31 L29 53 M29 36 L20 48 M29 36 L39 45 M29 53 L21 79 M29 53 L39 77" fill="none" stroke="#F59E0B" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M48 50 L62 50 M58 46 L62 50 L58 54" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `,
    overlaySvg: `
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" class="w-full h-full">
        <!-- Walking silhouette on left third -->
        <circle cx="105" cy="112" r="21" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/>
        <path d="M104 134 L102 214 M103 152 L72 195 M103 152 L138 184 M102 214 L74 304 M102 214 L138 298" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 4"/>
        <path d="M168 200 L236 200 M222 188 L236 200 L222 212" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>
      </svg>
    `,
  },
  {
    id: 'low-angle-hero',
    title: 'Low-Angle Hero',
    tag: 'Dynamic · Power',
    tip: 'Drop the camera to waist or knee height, tilt slightly upward, and center the subject’s torso.',
    thumbnailSvg: `
      <svg viewBox="0 0 80 100" class="w-full h-full">
        <line x1="10" y1="88" x2="32" y2="52" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <line x1="70" y1="88" x2="48" y2="52" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <circle cx="40" cy="22" r="6" fill="none" stroke="#F59E0B" stroke-width="1.8"/>
        <path d="M27 36 Q40 29 53 36 L50 60 L30 60 Z M32 60 L22 90 M48 60 L58 90" fill="none" stroke="#F59E0B" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>
    `,
    overlaySvg: `
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" class="w-full h-full">
        <!-- Converging perspective lines -->
        <line x1="20" y1="380" x2="112" y2="185" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 6" opacity="0.55"/>
        <line x1="280" y1="380" x2="188" y2="185" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 6" opacity="0.55"/>
        <!-- Hero figure -->
        <circle cx="150" cy="96" r="20" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/>
        <path d="M104 146 Q150 124 196 146 L184 238 L116 238 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-dasharray="6 4"/>
        <path d="M122 238 L86 356 M178 238 L214 356" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 4"/>
      </svg>
    `,
  },
  {
    id: 'symmetrical-arch',
    title: 'Symmetrical Architecture',
    tag: 'Minimal · Centered',
    tip: 'Center your subject beneath an arch or corridor vanishing point and align vertical columns.',
    thumbnailSvg: `
      <svg viewBox="0 0 80 100" class="w-full h-full">
        <path d="M18 90 L18 36 A22 22 0 0 1 62 36 L62 90" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
        <line x1="40" y1="8" x2="40" y2="92" stroke="rgba(255,255,255,0.22)" stroke-width="1" stroke-dasharray="2 2"/>
        <circle cx="40" cy="54" r="5" fill="none" stroke="#F59E0B" stroke-width="1.8"/>
        <path d="M32 76 L34 62 Q40 59 46 62 L48 76" fill="none" stroke="#F59E0B" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    `,
    overlaySvg: `
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" class="w-full h-full">
        <!-- Archway & pillars -->
        <path d="M56 365 L56 145 A94 94 0 0 1 244 145 L244 365" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.75"/>
        <line x1="150" y1="30" x2="150" y2="370" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.5"/>
        <!-- Centered small scale figure -->
        <circle cx="150" cy="236" r="14" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>
        <path d="M128 320 L132 262 Q150 252 168 262 L172 320" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 4"/>
      </svg>
    `,
  },
  {
    id: 'offcenter-portrait',
    title: 'Off-Center Portrait',
    tag: 'Editorial · Bust',
    tip: 'Position the face on the upper-right power point looking left across open breathing room.',
    thumbnailSvg: `
      <svg viewBox="0 0 80 100" class="w-full h-full">
        <line x1="53" y1="6" x2="53" y2="94" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
        <line x1="8" y1="34" x2="72" y2="34" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
        <ellipse cx="52" cy="36" rx="9.5" ry="12" fill="none" stroke="#F59E0B" stroke-width="1.8"/>
        <path d="M35 84 Q38 56 52 54 Q66 56 69 84" fill="none" stroke="#F59E0B" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
    `,
    overlaySvg: `
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" class="w-full h-full">
        <!-- Head & shoulders aligned to right power point -->
        <ellipse cx="194" cy="144" rx="36" ry="46" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/>
        <line x1="158" y1="136" x2="226" y2="136" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.65"/>
        <path d="M118 336 Q132 222 194 214 Q256 222 272 336" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 4"/>
        <!-- Gaze direction cue -->
        <path d="M138 136 L78 136 M90 128 L78 136 L90 144" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
      </svg>
    `,
  },
];
