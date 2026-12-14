/**
 * HorizonLevelSensor uses DeviceOrientationEvent to drive the live digital horizon level.
 * Applies exponential smoothing and handles Android Chrome + iOS permission flow gracefully.
 */

export class HorizonLevelSensor {
  constructor(onUpdate) {
    this.onUpdate = onUpdate;
    this.active = false;
    this.supported = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
    this.smoothedAngle = 0;
    this.hasReading = false;
    this._handler = this._handleOrientation.bind(this);
  }

  needsExplicitPermission() {
    return (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    );
  }

  async requestPermissionIfNeeded() {
    if (!this.needsExplicitPermission()) return true;
    try {
      const res = await DeviceOrientationEvent.requestPermission();
      return res === 'granted';
    } catch {
      return false;
    }
  }

  start() {
    if (!this.supported || this.active) return;
    window.addEventListener('deviceorientation', this._handler, true);
    this.active = true;
  }

  stop() {
    if (!this.active) return;
    window.removeEventListener('deviceorientation', this._handler, true);
    this.active = false;
  }

  _handleOrientation(event) {
    // gamma: left-to-right tilt (-90..90) when phone is held upright in portrait
    // beta: front-to-back pitch (-180..180)
    const { beta, gamma } = event;
    if (gamma === null && beta === null) return;

    const screenAngle = window.screen?.orientation?.angle ?? window.orientation ?? 0;
    let rawRoll = 0;

    if (screenAngle === 90) {
      rawRoll = -(beta ?? 0);
    } else if (screenAngle === -90 || screenAngle === 270) {
      rawRoll = beta ?? 0;
    } else if (screenAngle === 180) {
      rawRoll = -(gamma ?? 0);
    } else {
      // Portrait upright: when holding phone vertically to take a photo (beta ~ 70-110°),
      // gamma still reports side tilt cleanly, or atan2(gamma, beta) when tilted slightly.
      // Clamp extreme values near ±90 so the horizon level bar stays stable.
      rawRoll = gamma ?? 0;
    }

    // Clamp to [-45, 45] for clean UI bar representation while keeping true degree readout
    const clampedForSmoothing = Math.max(-89, Math.min(89, rawRoll));

    if (!this.hasReading) {
      this.smoothedAngle = clampedForSmoothing;
      this.hasReading = true;
    } else {
      const alpha = 0.22;
      this.smoothedAngle = this.smoothedAngle * (1 - alpha) + clampedForSmoothing * alpha;
    }

    const rounded = Math.round(this.smoothedAngle * 10) / 10;
    const isLevel = Math.abs(this.smoothedAngle) <= 1.0;

    this.onUpdate({
      angle: this.smoothedAngle,
      displayAngle: rounded,
      isLevel,
      hasReading: true,
    });
  }
}
