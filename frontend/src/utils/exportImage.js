export function exportPitchAsPng(svgElement, filename = 'lineup-studio-board.png') {
  if (!svgElement) return;

  const width = 1050;
  const height = 680;
  const scale = 2;

  const clone = svgElement.cloneNode(true);
  clone.setAttribute('xmlns', 'http://w3.org');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const svgMarkup = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([svgMarkup], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const objectUrl = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    URL.revokeObjectURL(objectUrl);

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  img.onerror = () => {
    URL.revokeObjectURL(objectUrl);
  };

  img.src = objectUrl;
}
