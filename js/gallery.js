/**
 * GalleryManager handles session photo storage, Object URLs, download links,
 * and native Web Share on Android Chrome.
 */

export class GalleryManager {
  constructor() {
    this.photos = [];
    this.currentIndex = -1;
  }

  addPhoto({ blob, width, height, aspectKey, guideName }) {
    const url = URL.createObjectURL(blob);
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(
      now.getHours()
    )}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url,
      blob,
      width,
      height,
      aspectKey,
      guideName,
      filename: `FrameGuide_${timestamp}.jpg`,
      createdAt: now,
    };

    this.photos.unshift(entry);
    this.currentIndex = 0;
    return entry;
  }

  getLatest() {
    return this.photos[0] || null;
  }

  getCurrent() {
    if (this.currentIndex < 0 || this.currentIndex >= this.photos.length) return null;
    return this.photos[this.currentIndex];
  }

  setIndex(index) {
    if (index >= 0 && index < this.photos.length) {
      this.currentIndex = index;
    }
    return this.getCurrent();
  }

  deleteCurrent() {
    const current = this.getCurrent();
    if (!current) return null;
    URL.revokeObjectURL(current.url);
    this.photos.splice(this.currentIndex, 1);
    if (this.photos.length === 0) {
      this.currentIndex = -1;
    } else if (this.currentIndex >= this.photos.length) {
      this.currentIndex = this.photos.length - 1;
    }
    return this.getCurrent();
  }

  async sharePhoto(photo) {
    if (!photo || !navigator.share) return false;
    try {
      const file = new File([photo.blob], photo.filename, { type: 'image/jpeg' });
      if (navigator.canShare && !navigator.canShare({ files: [file] })) {
        return false;
      }
      await navigator.share({
        files: [file],
        title: 'FrameGuide Photo',
      });
      return true;
    } catch {
      return false;
    }
  }
}
