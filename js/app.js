import { CameraController } from './camera.js';
import {
  OVERLAY_GUIDES,
  SPIRAL_ORIENTATIONS,
  renderOverlaySVG,
} from './overlays.js';
import { HorizonLevelSensor } from './sensors.js';
import { POSE_IDEAS } from './poses.js';
import { GalleryManager } from './gallery.js';

const OPACITY_STEPS = [
  { value: 0.65, label: '65%' },
  { value: 0.9, label: '90%' },
  { value: 0.35, label: '35%' },
  { value: 0, label: 'Off' },
];

const state = {
  guideId: 'thirds',
  spiralOrientIdx: 0,
  opacityIdx: 0,
  hintCollapsed: false,
  poseId: null,
  proOpen: false,
};

const els = {
  stage: document.getElementById('viewfinder-stage'),
  viewport: document.getElementById('frame-viewport'),
  video: document.getElementById('camera-video'),
  overlaySvg: document.getElementById('overlay-svg'),
  poseOverlay: document.getElementById('pose-overlay'),
  horizonLevel: document.getElementById('horizon-level'),
  horizonBar: document.getElementById('horizon-bar'),
  horizonDot: document.getElementById('horizon-center-dot'),
  horizonBadge: document.getElementById('horizon-badge'),
  enableLevelBtn: document.getElementById('enable-level-btn'),
  focusReticle: document.getElementById('focus-reticle'),
  shutterFlash: document.getElementById('shutter-flash'),
  cameraError: document.getElementById('camera-error'),
  cameraErrorMsg: document.getElementById('camera-error-msg'),
  retryCameraBtn: document.getElementById('retry-camera-btn'),
  resIndicator: document.getElementById('res-indicator'),
  aspectButtons: document.querySelectorAll('.aspect-btn'),
  opacityBtn: document.getElementById('opacity-btn'),
  opacityLabel: document.getElementById('opacity-label'),
  torchBtn: document.getElementById('torch-btn'),
  flipCamBtn: document.getElementById('flip-cam-btn'),
  hintBadge: document.getElementById('hint-badge'),
  hintContent: document.getElementById('hint-content'),
  hintCollapsedLabel: document.getElementById('hint-collapsed-label'),
  hintTitle: document.getElementById('hint-title'),
  hintText: document.getElementById('hint-text'),
  proToggleBtn: document.getElementById('pro-toggle-btn'),
  proPanel: document.getElementById('pro-panel'),
  proResetBtn: document.getElementById('pro-reset-btn'),
  proZoomRow: document.getElementById('pro-zoom-row'),
  proZoomSlider: document.getElementById('pro-zoom-slider'),
  proZoomVal: document.getElementById('pro-zoom-val'),
  proEvRow: document.getElementById('pro-ev-row'),
  proEvSlider: document.getElementById('pro-ev-slider'),
  proEvVal: document.getElementById('pro-ev-val'),
  proFocusRow: document.getElementById('pro-focus-row'),
  proFocusSlider: document.getElementById('pro-focus-slider'),
  proFocusVal: document.getElementById('pro-focus-val'),
  spiralRotateBtn: document.getElementById('spiral-rotate-btn'),
  spiralOrientLabel: document.getElementById('spiral-orient-label'),
  activePoseChip: document.getElementById('active-pose-chip'),
  activePoseLabel: document.getElementById('active-pose-label'),
  guidePills: document.getElementById('guide-pills'),
  shutterBtn: document.getElementById('shutter-btn'),
  poseDrawerBtn: document.getElementById('pose-drawer-btn'),
  poseDrawer: document.getElementById('pose-drawer'),
  poseGrid: document.getElementById('pose-grid'),
  clearPoseBtn: document.getElementById('clear-pose-btn'),
  closePoseBtn: document.getElementById('close-pose-btn'),
  galleryThumbBtn: document.getElementById('gallery-thumb-btn'),
  galleryThumbImg: document.getElementById('gallery-thumb-img'),
  galleryThumbEmpty: document.getElementById('gallery-thumb-empty'),
  galleryCountBadge: document.getElementById('gallery-count-badge'),
  galleryModal: document.getElementById('gallery-modal'),
  galleryCloseBtn: document.getElementById('gallery-close-btn'),
  galleryDeleteBtn: document.getElementById('gallery-delete-btn'),
  galleryMetaRes: document.getElementById('gallery-meta-res'),
  galleryMetaSub: document.getElementById('gallery-meta-sub'),
  galleryPreviewImg: document.getElementById('gallery-preview-img'),
  galleryStrip: document.getElementById('gallery-strip'),
  galleryShareBtn: document.getElementById('gallery-share-btn'),
  galleryDownloadLink: document.getElementById('gallery-download-link'),
  captureCanvas: document.getElementById('capture-canvas'),
};

const camera = new CameraController(els.video);
const gallery = new GalleryManager();

const horizonSensor = new HorizonLevelSensor(({ angle, displayAngle, isLevel }) => {
  const clampedAngle = Math.max(-45, Math.min(45, angle));
  els.horizonBar.style.transform = `rotate(${(-clampedAngle).toFixed(2)}deg)`;
  els.horizonBadge.textContent = `${displayAngle > 0 ? '+' : ''}${displayAngle.toFixed(1)}°`;

  if (isLevel) {
    els.horizonBar.classList.remove('bg-white/85');
    els.horizonBar.classList.add('bg-emerald-400', 'shadow-[0_0_10px_rgba(16,185,129,0.75)]');
    els.horizonDot.classList.remove('bg-white/60');
    els.horizonDot.classList.add('bg-emerald-400');
    els.horizonBadge.classList.remove('text-white/90', 'border-white/15');
    els.horizonBadge.classList.add('text-emerald-300', 'border-emerald-400/50', 'bg-emerald-950/70');
  } else {
    els.horizonBar.classList.add('bg-white/85');
    els.horizonBar.classList.remove('bg-emerald-400', 'shadow-[0_0_10px_rgba(16,185,129,0.75)]');
    els.horizonDot.classList.add('bg-white/60');
    els.horizonDot.classList.remove('bg-emerald-400');
    els.horizonBadge.classList.add('text-white/90', 'border-white/15');
    els.horizonBadge.classList.remove('text-emerald-300', 'border-emerald-400/50', 'bg-emerald-950/70');
  }
});

/* ---------------- Viewfinder Sizing & Overlay Rendering ---------------- */

function updateViewportDimensions() {
  const stageW = els.stage.clientWidth || window.innerWidth;
  const stageH = els.stage.clientHeight || window.innerHeight;
  const targetRatio = camera.getTargetNumericRatio();

  let frameW = stageW;
  let frameH = stageW / targetRatio;

  if (frameH > stageH) {
    frameH = stageH;
    frameW = stageH * targetRatio;
  }

  els.viewport.style.width = `${Math.round(frameW)}px`;
  els.viewport.style.height = `${Math.round(frameH)}px`;

  renderCurrentOverlay(frameW, frameH);
}

function renderCurrentOverlay(frameW = els.viewport.clientWidth, frameH = els.viewport.clientHeight) {
  const orientation = SPIRAL_ORIENTATIONS[state.spiralOrientIdx].id;
  renderOverlaySVG(els.overlaySvg, state.guideId, frameW || 360, frameH || 480, {
    spiralOrientation: orientation,
  });
}

/* ---------------- Guide Pills, Hint Badge & Level ---------------- */

function buildGuidePills() {
  els.guidePills.innerHTML = OVERLAY_GUIDES.map((guide) => {
    const active = guide.id === state.guideId;
    return `
      <button
        type="button"
        data-guide="${guide.id}"
        class="guide-pill shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border ${
          active
            ? 'bg-amber-500 text-black border-amber-400 font-semibold shadow-[0_0_14px_rgba(245,158,11,0.3)]'
            : 'backdrop-blur-md bg-black/55 text-white/75 border-white/10 hover:text-white'
        }"
      >
        ${guide.shortName}
      </button>
    `;
  }).join('');

  els.guidePills.querySelectorAll('.guide-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectGuide(btn.dataset.guide);
    });
  });
}

function selectGuide(guideId) {
  state.guideId = guideId;
  buildGuidePills();
  renderCurrentOverlay();
  updateHintBadge();

  // Spiral rotate button visibility
  if (guideId === 'spiral') {
    els.spiralRotateBtn.classList.remove('hidden');
    els.spiralOrientLabel.textContent = SPIRAL_ORIENTATIONS[state.spiralOrientIdx].label;
  } else {
    els.spiralRotateBtn.classList.add('hidden');
  }

  // Horizon level visibility in Portrait & Horizon mode
  if (guideId === 'portrait') {
    els.horizonLevel.classList.remove('hidden');
    if (horizonSensor.needsExplicitPermission()) {
      els.enableLevelBtn.classList.remove('hidden');
    } else {
      horizonSensor.start();
    }
  } else {
    els.horizonLevel.classList.add('hidden');
    horizonSensor.stop();
  }
}

function updateHintBadge() {
  const activePose = POSE_IDEAS.find((p) => p.id === state.poseId);
  const guide = OVERLAY_GUIDES.find((g) => g.id === state.guideId) || OVERLAY_GUIDES[0];

  if (activePose) {
    els.hintTitle.textContent = activePose.title;
    els.hintText.textContent = activePose.tip;
  } else {
    els.hintTitle.textContent = guide.name;
    els.hintText.textContent = guide.hint;
  }
}

/* ---------------- Pose / Shot Idea Drawer ---------------- */

function buildPoseGrid() {
  els.poseGrid.innerHTML = POSE_IDEAS.map((pose) => {
    const active = pose.id === state.poseId;
    return `
      <button
        type="button"
        data-pose="${pose.id}"
        class="pose-card rounded-2xl p-2.5 text-left border transition flex flex-col gap-2 active:scale-[0.98] ${
          active
            ? 'bg-amber-500/15 border-amber-500/60'
            : 'bg-white/5 border-white/10 hover:bg-white/10'
        }"
      >
        <div class="w-full h-24 rounded-xl bg-black/70 border border-white/5 p-2 flex items-center justify-center">
          ${pose.thumbnailSvg}
        </div>
        <div>
          <div class="text-xs font-semibold text-white">${pose.title}</div>
          <div class="text-[10px] text-amber-400/85 font-medium">${pose.tag}</div>
        </div>
      </button>
    `;
  }).join('');

  els.poseGrid.querySelectorAll('.pose-card').forEach((card) => {
    card.addEventListener('click', () => {
      selectPose(card.dataset.pose);
      closePoseDrawer();
    });
  });
}

function selectPose(poseId) {
  state.poseId = poseId;
  const pose = POSE_IDEAS.find((p) => p.id === poseId);

  if (pose) {
    els.poseOverlay.innerHTML = pose.overlaySvg;
    els.poseOverlay.classList.remove('opacity-0');
    els.poseOverlay.classList.add('opacity-100');
    els.activePoseLabel.textContent = pose.title;
    els.activePoseChip.classList.remove('hidden');
    els.poseDrawerBtn.classList.add('border-amber-500/60');
  } else {
    els.poseOverlay.innerHTML = '';
    els.poseOverlay.classList.add('opacity-0');
    els.poseOverlay.classList.remove('opacity-100');
    els.activePoseChip.classList.add('hidden');
    els.poseDrawerBtn.classList.remove('border-amber-500/60');
  }

  buildPoseGrid();
  updateHintBadge();
}

function openPoseDrawer() {
  buildPoseGrid();
  els.poseDrawer.classList.remove('hidden');
}

function closePoseDrawer() {
  els.poseDrawer.classList.add('hidden');
}

/* ---------------- Pro Controls & Hardware Capabilities ---------------- */

function syncProControlsUI() {
  const pro = camera.getProControlsState();
  let supportedCount = 0;

  // Zoom
  if (pro.zoom) {
    supportedCount++;
    els.proZoomRow.classList.remove('hidden');
    els.proZoomSlider.min = pro.zoom.min;
    els.proZoomSlider.max = pro.zoom.max;
    els.proZoomSlider.step = pro.zoom.step;
    els.proZoomSlider.value = pro.zoom.value;
    els.proZoomVal.textContent = `${Number(pro.zoom.value).toFixed(1)}x`;
  } else {
    els.proZoomRow.classList.add('hidden');
  }

  // Exposure Compensation
  if (pro.exposureCompensation) {
    supportedCount++;
    els.proEvRow.classList.remove('hidden');
    els.proEvSlider.min = pro.exposureCompensation.min;
    els.proEvSlider.max = pro.exposureCompensation.max;
    els.proEvSlider.step = pro.exposureCompensation.step;
    els.proEvSlider.value = pro.exposureCompensation.value;
    const ev = Number(pro.exposureCompensation.value);
    els.proEvVal.textContent = `${ev > 0 ? '+' : ''}${ev.toFixed(1)}`;
  } else {
    els.proEvRow.classList.add('hidden');
  }

  // Focus Distance
  if (pro.focusDistance) {
    supportedCount++;
    els.proFocusRow.classList.remove('hidden');
    els.proFocusSlider.min = pro.focusDistance.min;
    els.proFocusSlider.max = pro.focusDistance.max;
    els.proFocusSlider.step = pro.focusDistance.step;
    els.proFocusSlider.value = pro.focusDistance.value;
    els.proFocusVal.textContent =
      pro.focusDistance.currentMode === 'manual'
        ? `${Number(pro.focusDistance.value).toFixed(2)}`
        : 'AF';
  } else {
    els.proFocusRow.classList.add('hidden');
  }

  // Hide PRO toggle completely if the device exposes no manual controls
  if (supportedCount > 0) {
    els.proToggleBtn.classList.remove('hidden');
  } else {
    els.proToggleBtn.classList.add('hidden');
    els.proPanel.classList.add('hidden');
    state.proOpen = false;
  }

  // Torch support
  if (camera.isTorchSupported()) {
    els.torchBtn.classList.remove('hidden');
    updateTorchButtonUI();
  } else {
    els.torchBtn.classList.add('hidden');
  }
}

function updateTorchButtonUI() {
  if (camera.torchOn) {
    els.torchBtn.classList.add('bg-amber-500', 'text-black', 'border-amber-400');
    els.torchBtn.classList.remove('bg-black/55', 'text-white/80', 'border-white/10');
  } else {
    els.torchBtn.classList.remove('bg-amber-500', 'text-black', 'border-amber-400');
    els.torchBtn.classList.add('bg-black/55', 'text-white/80', 'border-white/10');
  }
}

/* ---------------- Camera Lifecycle ---------------- */

async function initCamera() {
  els.cameraError.classList.add('hidden');
  try {
    const info = await camera.start(camera.aspectKey);
    els.resIndicator.textContent = `${info.videoWidth}×${info.videoHeight}`;
    updateViewportDimensions();
    syncProControlsUI();
  } catch (err) {
    els.cameraError.classList.remove('hidden');
    if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
      els.cameraErrorMsg.textContent =
        'Camera permission was denied. Tap the lock/camera icon in Chrome’s address bar to allow camera access, then tap Enable Camera.';
    } else if (!window.isSecureContext) {
      els.cameraErrorMsg.textContent =
        'Camera access requires HTTPS (or localhost). Serve FrameGuide over HTTPS to use the live camera viewfinder.';
    } else {
      els.cameraErrorMsg.textContent = `Could not start camera: ${err?.message || 'No compatible camera found.'}`;
    }
  }
}

/* ---------------- Capture & Gallery Modal ---------------- */

async function handleShutterPress() {
  if (navigator.vibrate) {
    navigator.vibrate(30);
  }

  // Trigger crisp flash animation
  els.shutterFlash.classList.remove('shutter-flash-active');
  void els.shutterFlash.offsetWidth;
  els.shutterFlash.classList.add('shutter-flash-active');

  try {
    const result = await camera.capturePhoto(els.captureCanvas);
    const guide = OVERLAY_GUIDES.find((g) => g.id === state.guideId);
    const photo = gallery.addPhoto({
      ...result,
      guideName: guide ? guide.name : 'Clean',
    });
    updateThumbnailUI(photo);
  } catch (err) {
    console.error('Capture failed:', err);
  }
}

function updateThumbnailUI(latest) {
  if (latest) {
    els.galleryThumbImg.src = latest.url;
    els.galleryThumbImg.classList.remove('hidden');
    els.galleryThumbEmpty.classList.add('hidden');
    els.galleryThumbBtn.disabled = false;
    els.galleryCountBadge.textContent = String(gallery.photos.length);
    els.galleryCountBadge.classList.remove('hidden');
  } else {
    els.galleryThumbImg.src = '';
    els.galleryThumbImg.classList.add('hidden');
    els.galleryThumbEmpty.classList.remove('hidden');
    els.galleryThumbBtn.disabled = true;
    els.galleryCountBadge.classList.add('hidden');
  }
}

function renderGalleryModal() {
  const photo = gallery.getCurrent();
  if (!photo) {
    els.galleryModal.classList.add('hidden');
    return;
  }

  els.galleryPreviewImg.src = photo.url;
  els.galleryMetaRes.textContent = `${photo.width} × ${photo.height} px`;
  els.galleryMetaSub.textContent = `${photo.aspectKey} · ${photo.guideName}`;
  els.galleryDownloadLink.href = photo.url;
  els.galleryDownloadLink.download = photo.filename;

  if (navigator.share && navigator.canShare) {
    els.galleryShareBtn.classList.remove('hidden');
  } else {
    els.galleryShareBtn.classList.add('hidden');
  }

  // Session photo strip
  els.galleryStrip.innerHTML = gallery.photos
    .map(
      (item, idx) => `
      <button
        type="button"
        data-idx="${idx}"
        class="strip-thumb shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition ${
          idx === gallery.currentIndex ? 'border-amber-500' : 'border-transparent opacity-60'
        }"
      >
        <img src="${item.url}" alt="Shot ${idx + 1}" class="w-full h-full object-cover" />
      </button>
    `
    )
    .join('');

  els.galleryStrip.querySelectorAll('.strip-thumb').forEach((btn) => {
    btn.addEventListener('click', () => {
      gallery.setIndex(Number(btn.dataset.idx));
      renderGalleryModal();
    });
  });
}

/* ---------------- Event Listeners ---------------- */

function bindEvents() {
  // Aspect ratio switcher
  els.aspectButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetAspect = btn.dataset.aspect;
      if (targetAspect === camera.aspectKey) return;

      els.aspectButtons.forEach((b) => {
        const active = b.dataset.aspect === targetAspect;
        b.classList.toggle('bg-amber-500', active);
        b.classList.toggle('text-black', active);
        b.classList.toggle('text-white/75', !active);
      });

      await camera.setAspectRatio(targetAspect);
      if (els.video.videoWidth) {
        els.resIndicator.textContent = `${els.video.videoWidth}×${els.video.videoHeight}`;
      }
      updateViewportDimensions();
      syncProControlsUI();
    });
  });

  // Grid opacity cycle
  els.opacityBtn.addEventListener('click', () => {
    state.opacityIdx = (state.opacityIdx + 1) % OPACITY_STEPS.length;
    const step = OPACITY_STEPS[state.opacityIdx];
    document.documentElement.style.setProperty('--guide-opacity', String(step.value));
    els.opacityLabel.textContent = step.label;
    els.overlaySvg.style.opacity = step.value === 0 ? '0' : '1';
  });

  // Torch toggle
  els.torchBtn.addEventListener('click', async () => {
    await camera.setTorch(!camera.torchOn);
    updateTorchButtonUI();
  });

  // Flip camera
  els.flipCamBtn.addEventListener('click', async () => {
    try {
      const info = await camera.toggleFacingMode();
      els.resIndicator.textContent = `${info.videoWidth}×${info.videoHeight}`;
      els.video.style.transform = camera.facingMode === 'user' ? 'scaleX(-1)' : '';
      updateViewportDimensions();
      syncProControlsUI();
    } catch (err) {
      console.warn('Could not switch camera:', err);
    }
  });

  // Collapsible hint badge
  els.hintBadge.addEventListener('click', () => {
    state.hintCollapsed = !state.hintCollapsed;
    els.hintContent.classList.toggle('hidden', state.hintCollapsed);
    els.hintCollapsedLabel.classList.toggle('hidden', !state.hintCollapsed);
  });

  // Spiral Flip/Rotate button
  els.spiralRotateBtn.addEventListener('click', () => {
    state.spiralOrientIdx = (state.spiralOrientIdx + 1) % SPIRAL_ORIENTATIONS.length;
    els.spiralOrientLabel.textContent = SPIRAL_ORIENTATIONS[state.spiralOrientIdx].label;
    renderCurrentOverlay();
  });

  // iOS explicit orientation permission button
  els.enableLevelBtn.addEventListener('click', async () => {
    const granted = await horizonSensor.requestPermissionIfNeeded();
    if (granted) {
      els.enableLevelBtn.classList.add('hidden');
      horizonSensor.start();
    }
  });

  // Pro controls drawer toggle & sliders
  els.proToggleBtn.addEventListener('click', () => {
    state.proOpen = !state.proOpen;
    els.proPanel.classList.toggle('hidden', !state.proOpen);
    els.proToggleBtn.classList.toggle('border-amber-500', state.proOpen);
    els.proToggleBtn.classList.toggle('text-amber-400', state.proOpen);
  });

  els.proZoomSlider.addEventListener('input', async (e) => {
    const val = Number(e.target.value);
    els.proZoomVal.textContent = `${val.toFixed(1)}x`;
    await camera.applyProConstraint('zoom', val);
  });

  els.proEvSlider.addEventListener('input', async (e) => {
    const val = Number(e.target.value);
    els.proEvVal.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)}`;
    await camera.applyProConstraint('exposureCompensation', val);
  });

  els.proFocusSlider.addEventListener('input', async (e) => {
    const val = Number(e.target.value);
    els.proFocusVal.textContent = val.toFixed(2);
    await camera.applyProConstraint('focusDistance', val);
  });

  els.proResetBtn.addEventListener('click', async () => {
    await camera.resetAutoFocusAndExposure();
    syncProControlsUI();
  });

  // Tap-to-focus visual reticle + pinch-to-zoom on viewfinder
  let pinchStartDist = null;
  let pinchStartZoom = 1;

  els.viewport.addEventListener('click', (e) => {
    const rect = els.viewport.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    els.focusReticle.style.left = `${x}px`;
    els.focusReticle.style.top = `${y}px`;
    els.focusReticle.classList.remove('hidden', 'reticle-animate');
    void els.focusReticle.offsetWidth;
    els.focusReticle.classList.add('reticle-animate');
  });

  els.viewport.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 2) {
        const pro = camera.getProControlsState();
        if (pro.zoom) {
          pinchStartDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          pinchStartZoom = Number(pro.zoom.value);
        }
      }
    },
    { passive: true }
  );

  els.viewport.addEventListener(
    'touchmove',
    async (e) => {
      if (e.touches.length === 2 && pinchStartDist) {
        const pro = camera.getProControlsState();
        if (!pro.zoom) return;
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const scale = dist / pinchStartDist;
        const nextZoom = Math.max(pro.zoom.min, Math.min(pro.zoom.max, pinchStartZoom * scale));
        els.proZoomSlider.value = nextZoom;
        els.proZoomVal.textContent = `${nextZoom.toFixed(1)}x`;
        await camera.applyProConstraint('zoom', nextZoom);
      }
    },
    { passive: true }
  );

  els.viewport.addEventListener('touchend', () => {
    pinchStartDist = null;
  });

  // Pose drawer & active pose chip
  els.poseDrawerBtn.addEventListener('click', openPoseDrawer);
  els.closePoseBtn.addEventListener('click', closePoseDrawer);
  els.clearPoseBtn.addEventListener('click', () => {
    selectPose(null);
    closePoseDrawer();
  });
  els.activePoseChip.addEventListener('click', () => selectPose(null));
  els.poseDrawer.addEventListener('click', (e) => {
    if (e.target === els.poseDrawer) closePoseDrawer();
  });

  // Shutter & Gallery
  els.shutterBtn.addEventListener('click', handleShutterPress);
  els.galleryThumbBtn.addEventListener('click', () => {
    if (gallery.photos.length === 0) return;
    gallery.setIndex(0);
    renderGalleryModal();
    els.galleryModal.classList.remove('hidden');
  });
  els.galleryCloseBtn.addEventListener('click', () => {
    els.galleryModal.classList.add('hidden');
  });
  els.galleryDeleteBtn.addEventListener('click', () => {
    gallery.deleteCurrent();
    updateThumbnailUI(gallery.getLatest());
    renderGalleryModal();
  });
  els.galleryShareBtn.addEventListener('click', () => {
    gallery.sharePhoto(gallery.getCurrent());
  });

  // Retry camera button
  els.retryCameraBtn.addEventListener('click', initCamera);

  // Responsive viewport sizing
  const resizeObserver = new ResizeObserver(() => updateViewportDimensions());
  resizeObserver.observe(els.stage);
  window.addEventListener('orientationchange', () => {
    setTimeout(updateViewportDimensions, 150);
  });
}

/* ---------------- Service Worker Registration ---------------- */

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('ServiceWorker registration failed:', err);
      });
    });
  }
}

/* ---------------- Bootstrap ---------------- */

buildGuidePills();
selectGuide('thirds');
bindEvents();
registerServiceWorker();
initCamera();
