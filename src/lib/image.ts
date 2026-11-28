/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Scale (width, height) down so it fits inside (maxWidth, maxHeight) while keeping
 * the aspect ratio. Never scales up.
 */
export const fitWithin = (
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } => {
  const scale = Math.min(1, maxWidth / width, maxHeight / height);
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
};

/**
 * Compress an image file or base64 string to a manageable size (e.g. max 600px width/height)
 * to prevent localStorage or network payload size issues.
 */
export const compressImage = (
  fileOrBase64: File | string,
  maxWidth = 600,
  maxHeight = 450,
  quality = 0.7
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions while maintaining aspect ratio
      const { width, height } = fitWithin(img.width, img.height, maxWidth, maxHeight);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get 2D context from canvas'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      // Export as small JPEG
      const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedBase64);
    };

    img.onerror = (err) => {
      reject(err);
    };

    if (fileOrBase64 instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          img.src = e.target.result as string;
        } else {
          reject(new Error('FileReader returned empty result'));
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(fileOrBase64);
    } else {
      img.src = fileOrBase64;
    }
  });
};
