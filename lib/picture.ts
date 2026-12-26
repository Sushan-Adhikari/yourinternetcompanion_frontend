/** Reads a picture from the person's device and makes it small enough to keep. This also drops the place and camera details in the file. */
export async function shrink(file: File, most: number): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif|avif|bmp)$/.test(file.type)) throw new Error('Choose a JPG, PNG or WebP picture.');
  let image: ImageBitmap;
  try { image = await createImageBitmap(file); } catch { throw new Error('This picture could not be opened.'); }
  for (let size = most; ; size *= 0.75) {
    const scale = Math.min(1, size / Math.max(image.width, image.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(image.width * scale)); c.height = Math.max(1, Math.round(image.height * scale));
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(image, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', 0.8);
    if (url.length < 250_000 || size < 200) return url;
  }
}
