import html2canvas from 'html2canvas';

/**
 * Temporarily moves a potentially hidden element into a visible (but offscreen)
 * position so html2canvas can measure and capture it, then restores it.
 */
async function captureElement(element: HTMLElement): Promise<HTMLCanvasElement> {
  const container = element.parentElement;
  const needsReveal = container && (container.offsetWidth === 0 || container.offsetHeight === 0);

  if (needsReveal && container) {
    // Temporarily make container visible but offscreen
    const prev = {
      position: container.style.position,
      width: container.style.width,
      height: container.style.height,
      overflow: container.style.overflow,
      left: container.style.left,
      top: container.style.top,
      zIndex: container.style.zIndex,
    };
    Object.assign(container.style, {
      position: 'fixed',
      width: 'auto',
      height: 'auto',
      overflow: 'visible',
      left: '-9999px',
      top: '0',
      zIndex: '-1',
    });

    try {
      return await html2canvas(element, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
      });
    } finally {
      Object.assign(container.style, prev);
    }
  }

  return html2canvas(element, {
    backgroundColor: null,
    scale: 2,
    useCORS: true,
    allowTaint: false,
    logging: false,
  });
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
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

export async function generateCardImageBlob(element: HTMLElement): Promise<Blob> {
  const canvas = await captureElement(element);
  return canvasToBlob(canvas);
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
    blob = await canvasToBlob(canvas);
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

  // Fallback: download file
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = options.fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
