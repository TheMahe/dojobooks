// Minimal PNG/JPEG dimension parsing for cover scripts (no deps).

export type ImageSize = { width: number; height: number };

export function pngSize(buf: Uint8Array): ImageSize | null {
  if (buf.length < 24) return null;
  const sig = [0x89, 0x50, 0x4e, 0x47];
  if (!sig.every((b, i) => buf[i] === b)) return null;
  const dv = new DataView(buf.buffer, buf.byteOffset);
  return { width: dv.getUint32(16), height: dv.getUint32(20) };
}

export function jpegSize(buf: Uint8Array): ImageSize | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = buf[i + 1];
    // SOF0–SOF15 (minus DHT/JPG/DAC) carry the frame dimensions.
    const isSOF =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;
    if (isSOF) {
      const dv = new DataView(buf.buffer, buf.byteOffset);
      return { height: dv.getUint16(i + 5), width: dv.getUint16(i + 7) };
    }
    const len = (buf[i + 2] << 8) | buf[i + 3];
    i += 2 + len;
  }
  return null;
}

export function imageSize(buf: Uint8Array): ImageSize | null {
  return pngSize(buf) ?? jpegSize(buf);
}
