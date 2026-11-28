/**
 * Client-side image compression using HTML5 Canvas.
 * Resizes large camera photos and scales them down to maximum dimensions
 * and converts to optimized JPEG / WebP data URL to prevent Supabase 413 Payload Too Large.
 */
export async function compressImageFile(file: File, maxWidth = 800, maxHeight = 800, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const rawDataUrl = e.target?.result as string;
      compressDataUrl(rawDataUrl, maxWidth, maxHeight, quality)
        .then(resolve)
        .catch(() => resolve(rawDataUrl));
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

export async function compressDataUrl(dataUrl: string, maxWidth = 800, maxHeight = 800, quality = 0.82): Promise<string> {
  // If not a data url or already reasonably small (< 80KB), return as is
  if (!dataUrl || !dataUrl.startsWith('data:image/') || dataUrl.length < 100000) {
    return dataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        // Draw with high quality smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      } catch (err) {
        console.warn('Canvas compression failed, falling back to raw data URL:', err);
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
