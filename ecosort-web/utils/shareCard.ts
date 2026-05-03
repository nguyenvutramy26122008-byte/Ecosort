import html2canvas from 'html2canvas';

export async function generateCardImageBlob(element: HTMLElement): Promise<Blob> {
  const canvas = await html2canvas(element, {
    backgroundColor: null,
    scale: 2,
    useCORS: true,
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Khong the tao anh chia se.'));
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
  const blob = await generateCardImageBlob(options.element);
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
