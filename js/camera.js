/**
 * CameraController manages WebRTC getUserMedia streams, aspect ratios,
 * torch control, hardware capabilities (zoom, exposureCompensation, focusDistance),
 * and high-resolution native-sensor canvas capture.
 */

export const ASPECT_RATIOS = {
  '4:3': { label: '4:3', ratioPortrait: 3 / 4, ratioLandscape: 4 / 3 },
  '16:9': { label: '16:9', ratioPortrait: 9 / 16, ratioLandscape: 16 / 9 },
  '1:1': { label: '1:1', ratioPortrait: 1, ratioLandscape: 1 },
};

export class CameraController {
  constructor(videoEl) {
    this.videoEl = videoEl;
    this.stream = null;
    this.track = null;
    this.capabilities = {};
    this.settings = {};
    this.facingMode = 'environment';
    this.aspectKey = '4:3';
    this.torchOn = false;
  }

  /**
   * Starts or restarts the camera stream targeting the rear camera first.
   */
  async start(aspectKey = this.aspectKey) {
    this.aspectKey = aspectKey;
    this.stop();

    const isPortraitViewport = window.innerHeight >= window.innerWidth;
    // Prefer 4K / Full HD depending on requested framing ratio
    const baseVideoConstraints =
      aspectKey === '16:9'
        ? {
            width: { ideal: isPortraitViewport ? 2160 : 3840 },
            height: { ideal: isPortraitViewport ? 3840 : 2160 },
            aspectRatio: { ideal: isPortraitViewport ? 9 / 16 : 16 / 9 },
          }
        : {
            width: { ideal: isPortraitViewport ? 2880 : 3840 },
            height: { ideal: isPortraitViewport ? 3840 : 2880 },
            aspectRatio: { ideal: isPortraitViewport ? 3 / 4 : 4 / 3 },
          };

    const attempts = [
      {
        audio: false,
        video: {
          ...baseVideoConstraints,
          facingMode: { exact: this.facingMode },
        },
      },
      {
        audio: false,
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1440 },
          facingMode: this.facingMode,
        },
      },
      {
        audio: false,
        video: {
          facingMode: this.facingMode,
        },
      },
      {
        audio: false,
        video: true,
      },
    ];

    let lastError = null;
    for (const constraints of attempts) {
      try {
        this.stream = await navigator.mediaDevices.getUserMedia(constraints);
        break;
      } catch (err) {
        lastError = err;
        // If permission was explicitly denied, do not keep retrying
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          throw err;
        }
      }
    }

    if (!this.stream) {
      throw lastError || new Error('Unable to access camera.');
    }

    this.videoEl.srcObject = this.stream;
    await new Promise((resolve) => {
      if (this.videoEl.readyState >= 1) {
        resolve();
      } else {
        this.videoEl.onloadedmetadata = () => resolve();
      }
    });

    await this.videoEl.play().catch(() => {});

    this.track = this.stream.getVideoTracks()[0] || null;
    this.refreshCapabilities();
    this.torchOn = false;

    return {
      videoWidth: this.videoEl.videoWidth,
      videoHeight: this.videoEl.videoHeight,
      capabilities: this.capabilities,
      settings: this.settings,
    };
  }

  stop() {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
    }
    this.stream = null;
    this.track = null;
    this.torchOn = false;
  }

  refreshCapabilities() {
    if (!this.track) {
      this.capabilities = {};
      this.settings = {};
      return;
    }
    this.capabilities = typeof this.track.getCapabilities === 'function' ? this.track.getCapabilities() : {};
    this.settings = typeof this.track.getSettings === 'function' ? this.track.getSettings() : {};
  }

  /**
   * Switches aspect ratio; re-requests stream when toggling between 4:3 and 16:9
   * so native sensor height/width is maximized, while 1:1 crops cleanly from 4:3.
   */
  async setAspectRatio(newAspectKey) {
    const prevKey = this.aspectKey;
    this.aspectKey = newAspectKey;

    const needsSensorSwitch =
      (prevKey === '16:9' && newAspectKey !== '16:9') ||
      (prevKey !== '16:9' && newAspectKey === '16:9');

    if (needsSensorSwitch && this.track) {
      const wasTorchOn = this.torchOn;
      await this.start(newAspectKey);
      if (wasTorchOn && this.isTorchSupported()) {
        await this.setTorch(true);
      }
    }
  }

  async toggleFacingMode() {
    this.facingMode = this.facingMode === 'environment' ? 'user' : 'environment';
    return this.start(this.aspectKey);
  }

  isTorchSupported() {
    return Boolean(this.capabilities && this.capabilities.torch);
  }

  async setTorch(enabled) {
    if (!this.track || !this.isTorchSupported()) {
      return false;
    }
    try {
      await this.track.applyConstraints({
        advanced: [{ torch: Boolean(enabled) }],
      });
      this.torchOn = Boolean(enabled);
      this.refreshCapabilities();
      return this.torchOn;
    } catch {
      return false;
    }
  }

  /**
   * Returns descriptors for supported Pro Controls so the UI can hide unsupported ones.
   */
  getProControlsState() {
    const caps = this.capabilities || {};
    const sets = this.settings || {};

    const hasRange = (prop) =>
      caps[prop] &&
      typeof caps[prop].min === 'number' &&
      typeof caps[prop].max === 'number' &&
      caps[prop].max > caps[prop].min;

    return {
      zoom: hasRange('zoom')
        ? {
            min: caps.zoom.min,
            max: caps.zoom.max,
            step: caps.zoom.step || 0.1,
            value: typeof sets.zoom === 'number' ? sets.zoom : caps.zoom.min,
          }
        : null,
      exposureCompensation: hasRange('exposureCompensation')
        ? {
            min: caps.exposureCompensation.min,
            max: caps.exposureCompensation.max,
            step: caps.exposureCompensation.step || 0.1,
            value: typeof sets.exposureCompensation === 'number' ? sets.exposureCompensation : 0,
          }
        : null,
      focusDistance: hasRange('focusDistance')
        ? {
            min: caps.focusDistance.min,
            max: caps.focusDistance.max,
            step: caps.focusDistance.step || 0.01,
            value: typeof sets.focusDistance === 'number' ? sets.focusDistance : caps.focusDistance.min,
            focusModes: Array.isArray(caps.focusMode) ? caps.focusMode : [],
            currentMode: sets.focusMode || 'continuous',
          }
        : null,
    };
  }

  async applyProConstraint(key, value) {
    if (!this.track) return false;
    try {
      const advancedItem = {};
      if (key === 'focusDistance') {
        const modes = this.capabilities?.focusMode || [];
        if (modes.includes('manual')) {
          advancedItem.focusMode = 'manual';
        }
        advancedItem.focusDistance = Number(value);
      } else {
        advancedItem[key] = Number(value);
      }
      await this.track.applyConstraints({ advanced: [advancedItem] });
      this.refreshCapabilities();
      return true;
    } catch {
      return false;
    }
  }

  async resetAutoFocusAndExposure() {
    if (!this.track) return;
    const advancedItem = {};
    const modes = this.capabilities?.focusMode || [];
    if (modes.includes('continuous')) {
      advancedItem.focusMode = 'continuous';
    }
    if (this.capabilities?.exposureCompensation) {
      const { min, max } = this.capabilities.exposureCompensation;
      if (0 >= min && 0 <= max) {
        advancedItem.exposureCompensation = 0;
      }
    }
    if (Object.keys(advancedItem).length > 0) {
      try {
        await this.track.applyConstraints({ advanced: [advancedItem] });
        this.refreshCapabilities();
      } catch {
        // Ignore if device rejects resetting both together
      }
    }
  }

  /**
   * Computes the target aspect ratio matching the stream's orientation.
   */
  getTargetNumericRatio() {
    const vw = this.videoEl.videoWidth || 1080;
    const vh = this.videoEl.videoHeight || 1440;
    const isPortraitStream = vh >= vw;
    const spec = ASPECT_RATIOS[this.aspectKey] || ASPECT_RATIOS['4:3'];
    return isPortraitStream ? spec.ratioPortrait : spec.ratioLandscape;
  }

  /**
   * Computes the exact centered crop rectangle inside the raw video frame
   * matching the selected aspect ratio at maximum native resolution.
   */
  getSourceCropRect() {
    const vw = this.videoEl.videoWidth;
    const vh = this.videoEl.videoHeight;
    if (!vw || !vh) return null;

    const targetRatio = this.getTargetNumericRatio();
    const streamRatio = vw / vh;

    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;

    if (Math.abs(streamRatio - targetRatio) > 0.005) {
      if (streamRatio > targetRatio) {
        // Stream is wider than target -> crop left/right
        sw = Math.round(vh * targetRatio);
        sx = Math.round((vw - sw) / 2);
      } else {
        // Stream is taller than target -> crop top/bottom
        sh = Math.round(vw / targetRatio);
        sy = Math.round((vh - sh) / 2);
      }
    }

    return { sx, sy, sw, sh };
  }

  /**
   * Captures a clean, high-resolution JPEG Blob from the native video stream
   * without any SVG overlays or HUD elements.
   */
  async capturePhoto(canvasEl) {
    const crop = this.getSourceCropRect();
    if (!crop) {
      throw new Error('Camera stream is not ready.');
    }

    const { sx, sy, sw, sh } = crop;
    canvasEl.width = sw;
    canvasEl.height = sh;

    const ctx = canvasEl.getContext('2d', { alpha: false });
    ctx.save();
    // Mirror horizontally only when using front selfie camera
    if (this.facingMode === 'user') {
      ctx.translate(sw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(this.videoEl, sx, sy, sw, sh, 0, 0, sw, sh);
    ctx.restore();

    const blob = await new Promise((resolve, reject) => {
      canvasEl.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Failed to encode photo.'));
        },
        'image/jpeg',
        0.95
      );
    });

    return {
      blob,
      width: sw,
      height: sh,
      aspectKey: this.aspectKey,
    };
  }
}
