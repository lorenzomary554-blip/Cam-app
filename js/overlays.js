/**
 * Composition Overlays & Framing Hints ("Framed"-inspired interactive SVG guides).
 */

const PHI = 1.618033988749895;
const INV_PHI = 1 / PHI; // ~0.618034
const INV_PHI_SQ = 1 - INV_PHI; // ~0.381966

export const SPIRAL_ORIENTATIONS = [
  { id: 'top-right', label: 'Top Right' },
  { id: 'bottom-right', label: 'Bottom Right' },
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'top-left', label: 'Top Left' },
];

export const OVERLAY_GUIDES = [
  {
    id: 'thirds',
    name: 'Rule of Thirds',
    shortName: 'Thirds',
    hint: 'Align your subject’s eyes or horizon along the gridlines, and place key focal points on the 4 glowing intersections.',
  },
  {
    id: 'phi',
    name: 'Golden Ratio',
    shortName: 'Golden',
    hint: 'Tighter 1 : 0.618 : 1 proportions create naturally balanced, cinematic tension around the central focal points.',
  },
  {
    id: 'spiral',
    name: 'Fibonacci Spiral',
    shortName: 'Spiral',
    hint: 'Place your main focal point inside the tightest curl of the spiral and let leading lines flow outward.',
  },
  {
    id: 'symmetry',
    name: 'Dynamic Symmetry',
    shortName: 'Symmetry',
    hint: 'Match diagonal motion, stairs, or architecture to the corner-to-corner armature lines and perpendicular intersections.',
  },
  {
    id: 'portrait',
    name: 'Portrait & Horizon',
    shortName: 'Portrait',
    hint: 'Keep eyes on the upper eye-line marker, leave comfortable headroom inside the frame box, and lock the horizon level green.',
  },
];

/**
 * Generates mathematically continuous Golden Spiral quarter-circle arcs and
 * golden subdivision guide lines, adapted cleanly to any frame dimensions (w x h)
 * and any of the 4 spiral eye quadrants.
 */
function buildFibonacciSpiralSVG(w, h, orientation) {
  // Base canonical golden rectangle in portrait orientation (1000 x 1618.034)
  // Spiral starts bottom-left -> sweeps clockwise into top-right golden eye.
  const cw = 1000;
  const ch = 1000 * PHI;

  let rx = 0;
  let ry = 0;
  let rw = cw;
  let rh = ch;

  const arcSegments = [];
  const subLines = [];

  // 9 recursive golden square subdivisions
  // Cycle: bottom -> left -> top -> right
  let startX = 0;
  let startY = ch;

  for (let i = 0; i < 9; i++) {
    const step = i % 4;
    let s;
    let endX;
    let endY;

    if (step === 0) {
      // Cut square from bottom
      s = rw;
      const splitY = ry + rh - s;
      subLines.push([rx, splitY, rx + rw, splitY]);
      endX = rx;
      endY = splitY;
      rh -= s;
    } else if (step === 1) {
      // Cut square from left
      s = rh;
      const splitX = rx + s;
      subLines.push([splitX, ry, splitX, ry + rh]);
      endX = splitX;
      endY = ry;
      rx += s;
      rw -= s;
    } else if (step === 2) {
      // Cut square from top
      s = rw;
      const splitY = ry + s;
      subLines.push([rx, splitY, rx + rw, splitY]);
      endX = rx + rw;
      endY = splitY;
      ry += s;
      rh -= s;
    } else {
      // Cut square from right
      s = rh;
      const splitX = rx + rw - s;
      subLines.push([splitX, ry, splitX, ry + rh]);
      endX = splitX;
      endY = ry + rh;
      rw -= s;
    }

    arcSegments.push({ x0: startX, y0: startY, r: s, x1: endX, y1: endY });
    startX = endX;
    startY = endY;
  }

  // Exact Golden Eye convergence point in canonical (cw x ch)
  const eyeCanonical = { x: startX, y: startY };

  const isLandscape = w > h;
  const flipX = orientation === 'top-left' || orientation === 'bottom-left';
  const flipY = orientation === 'bottom-left' || orientation === 'bottom-right';

  const mapPoint = (cx, cy) => {
    // Normalize canonical to [0..1]
    let nx = cx / cw;
    let ny = cy / ch;
    if (isLandscape) {
      // Transpose canonical portrait spiral into landscape
      const tmp = nx;
      nx = ny;
      ny = tmp;
    }
    if (flipX) nx = 1 - nx;
    if (flipY) ny = 1 - ny;
    return [nx * w, ny * h];
  };

  // Determine sweep flag:
  // Canonical clockwise is sweep=1. Each axis mirror or transpose flips handedness.
  let parity = 0;
  if (isLandscape) parity ^= 1;
  if (flipX) parity ^= 1;
  if (flipY) parity ^= 1;
  const sweepFlag = parity === 0 ? 1 : 0;

  const scaleX = isLandscape ? w / ch : w / cw;
  const scaleY = isLandscape ? h / cw : h / ch;

  const pathParts = arcSegments.map((seg, idx) => {
    const [p0x, p0y] = mapPoint(seg.x0, seg.y0);
    const [p1x, p1y] = mapPoint(seg.x1, seg.y1);
    const rX = seg.r * scaleX;
    const rY = seg.r * scaleY;
    const prefix = idx === 0 ? `M ${p0x.toFixed(2)} ${p0y.toFixed(2)}` : '';
    return `${prefix} A ${rX.toFixed(2)} ${rY.toFixed(2)} 0 0 ${sweepFlag} ${p1x.toFixed(2)} ${p1y.toFixed(2)}`;
  });

  const lineMarkup = subLines
    .slice(0, 6)
    .map(([x0, y0, x1, y1]) => {
      const [ax, ay] = mapPoint(x0, y0);
      const [bx, by] = mapPoint(x1, y1);
      return `<line x1="${ax.toFixed(2)}" y1="${ay.toFixed(2)}" x2="${bx.toFixed(2)}" y2="${by.toFixed(2)}" class="fg-guide-subtle" vector-effect="non-scaling-stroke" />`;
    })
    .join('');

  const [eyeX, eyeY] = mapPoint(eyeCanonical.x, eyeCanonical.y);

  return `
    ${lineMarkup}
    <path d="${pathParts.join(' ')}" fill="none" class="fg-guide-line" vector-effect="non-scaling-stroke" />
    <circle cx="${eyeX.toFixed(2)}" cy="${eyeY.toFixed(2)}" r="10" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
    <circle cx="${eyeX.toFixed(2)}" cy="${eyeY.toFixed(2)}" r="3.5" class="fg-guide-accent-dot" />
  `;
}

/**
 * Renders the requested composition guide SVG markup into the container element.
 */
export function renderOverlaySVG(svgEl, guideId, frameWidth, frameHeight, options = {}) {
  const w = Math.max(100, Math.round(frameWidth));
  const h = Math.max(100, Math.round(frameHeight));
  const { spiralOrientation = 'top-right' } = options;

  svgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);

  let content = '';

  if (guideId === 'thirds') {
    const x1 = w / 3;
    const x2 = (2 * w) / 3;
    const y1 = h / 3;
    const y2 = (2 * h) / 3;
    const points = [
      [x1, y1],
      [x2, y1],
      [x1, y2],
      [x2, y2],
    ];
    content = `
      <line x1="${x1}" y1="0" x2="${x1}" y2="${h}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="${x2}" y1="0" x2="${x2}" y2="${h}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="${y1}" x2="${w}" y2="${y1}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="${y2}" x2="${w}" y2="${y2}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      ${points
        .map(
          ([px, py]) => `
        <circle cx="${px}" cy="${py}" r="9" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
        <circle cx="${px}" cy="${py}" r="2.5" class="fg-guide-accent-dot" />
      `
        )
        .join('')}
    `;
  } else if (guideId === 'phi') {
    const x1 = w * INV_PHI_SQ;
    const x2 = w * INV_PHI;
    const y1 = h * INV_PHI_SQ;
    const y2 = h * INV_PHI;
    const points = [
      [x1, y1],
      [x2, y1],
      [x1, y2],
      [x2, y2],
    ];
    content = `
      <line x1="${x1}" y1="0" x2="${x1}" y2="${h}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="${x2}" y1="0" x2="${x2}" y2="${h}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="${y1}" x2="${w}" y2="${y1}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="${y2}" x2="${w}" y2="${y2}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      ${points
        .map(
          ([px, py]) => `
        <circle cx="${px}" cy="${py}" r="8" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
        <circle cx="${px}" cy="${py}" r="2.2" class="fg-guide-accent-dot" />
      `
        )
        .join('')}
    `;
  } else if (guideId === 'spiral') {
    content = buildFibonacciSpiralSVG(w, h, spiralOrientation);
  } else if (guideId === 'symmetry') {
    // Jay Hambidge Dynamic Symmetry Armature:
    // Main corner-to-corner diagonals + perpendicular reciprocals from corners
    const diagSq = w * w + h * h;
    // Projection of corner (0, h) onto diagonal (0,0)->(w,h): t = h^2 / (w^2 + h^2)
    // Wait: let's compute all 4 perpendicular feet cleanly from the 4 corners onto the 2 diagonals!
    // Diagonal A: (0,0) -> (w,h). Unit vec u = (w, h)/L.
    // Foot from (w, 0) onto A: dot((w,0), (w,h))/L^2 = w^2 / (w^2+h^2)
    const tW = (w * w) / diagSq;
    const f1x = tW * w;
    const f1y = tW * h;
    // Foot from (0, h) onto A: dot((0,h), (w,h))/L^2 = h^2 / (w^2+h^2)
    const tH = (h * h) / diagSq;
    const f2x = tH * w;
    const f2y = tH * h;

    // Diagonal B: (w, 0) -> (0, h)
    // Foot from (0, 0) onto B: t = w^2 / (w^2+h^2) -> (w - f1x, f1y)
    // Foot from (w, h) onto B: t = h^2 / (w^2+h^2) -> (w - f2x, f2y)
    const cx = w / 2;
    const cy = h / 2;

    content = `
      <!-- Main corner-to-corner diagonals -->
      <line x1="0" y1="0" x2="${w}" y2="${h}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="${w}" y1="0" x2="0" y2="${h}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <!-- Reciprocal perpendiculars -->
      <line x1="${w}" y1="0" x2="${f1x.toFixed(2)}" y2="${f1y.toFixed(2)}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="${h}" x2="${f2x.toFixed(2)}" y2="${f2y.toFixed(2)}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="0" x2="${(w - f1x).toFixed(2)}" y2="${f1y.toFixed(2)}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <line x1="${w}" y1="${h}" x2="${(w - f2x).toFixed(2)}" y2="${f2y.toFixed(2)}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <!-- Subtle center crosshairs -->
      <line x1="${cx}" y1="0" x2="${cx}" y2="${h}" class="fg-guide-subtle" vector-effect="non-scaling-stroke" />
      <line x1="0" y1="${cy}" x2="${w}" y2="${cy}" class="fg-guide-subtle" vector-effect="non-scaling-stroke" />
      <!-- Key dynamic intersections -->
      <circle cx="${f1x.toFixed(2)}" cy="${f1y.toFixed(2)}" r="6" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
      <circle cx="${f2x.toFixed(2)}" cy="${f2y.toFixed(2)}" r="6" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
      <circle cx="${(w - f1x).toFixed(2)}" cy="${f1y.toFixed(2)}" r="6" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
      <circle cx="${(w - f2x).toFixed(2)}" cy="${f2y.toFixed(2)}" r="6" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
    `;
  } else if (guideId === 'portrait') {
    const cx = w / 2;
    // Headroom box in upper middle
    const boxW = w * 0.44;
    const boxH = h * 0.34;
    const boxX = (w - boxW) / 2;
    const boxY = h * 0.11;
    const eyeY = h * 0.31;
    const shoulderY = h * 0.52;

    content = `
      <!-- Center vertical alignment -->
      <line x1="${cx}" y1="${h * 0.06}" x2="${cx}" y2="${h * 0.94}" class="fg-guide-subtle" stroke-dasharray="4 6" vector-effect="non-scaling-stroke" />
      <!-- Headroom frame box -->
      <rect x="${boxX.toFixed(1)}" y="${boxY.toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH.toFixed(1)}" rx="${(boxW * 0.22).toFixed(1)}" fill="none" class="fg-guide-line" stroke-dasharray="6 5" vector-effect="non-scaling-stroke" />
      <!-- Headroom ceiling tick -->
      <line x1="${(cx - w * 0.14).toFixed(1)}" y1="${boxY.toFixed(1)}" x2="${(cx + w * 0.14).toFixed(1)}" y2="${boxY.toFixed(1)}" class="fg-guide-accent-stroke" vector-effect="non-scaling-stroke" />
      <!-- Eye-line marker -->
      <line x1="${(w * 0.12).toFixed(1)}" y1="${eyeY.toFixed(1)}" x2="${(w * 0.88).toFixed(1)}" y2="${eyeY.toFixed(1)}" class="fg-guide-line" vector-effect="non-scaling-stroke" />
      <circle cx="${(cx - boxW * 0.2).toFixed(1)}" cy="${eyeY.toFixed(1)}" r="5" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
      <circle cx="${(cx + boxW * 0.2).toFixed(1)}" cy="${eyeY.toFixed(1)}" r="5" fill="none" class="fg-guide-accent-ring" vector-effect="non-scaling-stroke" />
      <!-- Shoulder / Bust line -->
      <path d="M ${(w * 0.18).toFixed(1)} ${(h * 0.64).toFixed(1)} Q ${(w * 0.32).toFixed(1)} ${shoulderY.toFixed(1)} ${cx.toFixed(1)} ${shoulderY.toFixed(1)} Q ${(w * 0.68).toFixed(1)} ${shoulderY.toFixed(1)} ${(w * 0.82).toFixed(1)} ${(h * 0.64).toFixed(1)}" fill="none" class="fg-guide-subtle" stroke-dasharray="5 6" vector-effect="non-scaling-stroke" />
      <!-- Subtle label badges -->
      <text x="${(w * 0.13).toFixed(1)}" y="${(eyeY - 8).toFixed(1)}" class="fg-guide-label">EYE LINE</text>
      <text x="${(cx + 8).toFixed(1)}" y="${(boxY - 6).toFixed(1)}" class="fg-guide-label">HEADROOM</text>
    `;
  }

  svgEl.innerHTML = content;
}
