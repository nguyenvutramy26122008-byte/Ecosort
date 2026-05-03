import html2canvas from 'html2canvas';

export async function generateCardImageBlob(element: HTMLElement): Promise<Blob> {
  const canvas = await html2canvas(element, {
    backgroundColor: null,
    scale: 2,
    useCORS: true,
    allowTaint: false,
    logging: false,
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Không thể tạo ảnh chia sẻ.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

export async function shareGeneratedCard(options: {
  element: HTMLElement;
  fileName: string;
  title: string;
  text: string;
}): Promise<void> {
  let blob: Blob;
  try {
    blob = await generateCardImageBlob(options.element);
  } catch {
    // Fallback: retry with allowTaint for cross-origin images
    const canvas = await html2canvas(options.element, {
      backgroundColor: null,
      scale: 2,
      useCORS: false,
      allowTaint: true,
      logging: false,
    });
    blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (!b) {
          reject(new Error('Không thể tạo ảnh chia sẻ.'));
          return;
        }
        resolve(b);
      }, 'image/png');
    });
  }

  const file = new File([blob], options.fileName, { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    navigator.share &&
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      title: options.title,
      text: options.text,
      files: [file],
    });
    return;
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = options.fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
