// Indexed-colour PNG and animated PNG, written with Node's own zlib (T298).
import { deflateSync } from "node:zlib";

/** One picture as palette indices, row by row. */
export interface Indexed { width: number; height: number; data: Uint8Array }

const crcTable = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((body.reduce((crc, byte) => crcTable[(crc ^ byte) & 255]! ^ (crc >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}
const words = (...values: number[]) => {
  const out = Buffer.alloc(values.length * 4);
  values.forEach((value, i) => out.writeUInt32BE(value, i * 4));
  return out;
};

function pixels(image: Indexed, scale: number): Buffer {
  const width = image.width * scale, height = image.height * scale;
  const rows = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) rows[y * (width + 1) + 1 + x] = image.data[Math.floor(y / scale) * image.width + Math.floor(x / scale)]!;
  }
  return deflateSync(rows, { level: 9 });
}

/** `palette` holds "rrggbb" colours. One frame gives a plain PNG; more give an APNG that loops. */
export function png(frames: { image: Indexed; ms: number }[], palette: string[], scale: number): Buffer {
  const { width, height } = frames[0]!.image;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width * scale, 0);
  header.writeUInt32BE(height * scale, 4);
  header.set([8, 3, 0, 0, 0], 8);
  const parts = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("PLTE", Buffer.from(palette.join(""), "hex"))];
  if (frames.length === 1) parts.push(chunk("IDAT", pixels(frames[0]!.image, scale)));
  else {
    parts.push(chunk("acTL", words(frames.length, 0)));
    let sequence = 0;
    frames.forEach(({ image, ms }, i) => {
      const control = Buffer.alloc(26);
      control.writeUInt32BE(sequence++, 0);
      control.writeUInt32BE(width * scale, 4);
      control.writeUInt32BE(height * scale, 8);
      control.writeUInt16BE(ms, 20);
      control.writeUInt16BE(1000, 22);
      parts.push(chunk("fcTL", control));
      parts.push(i === 0 ? chunk("IDAT", pixels(image, scale)) : chunk("fdAT", Buffer.concat([words(sequence++), pixels(image, scale)])));
    });
  }
  parts.push(chunk("IEND", Buffer.alloc(0)));
  return Buffer.concat(parts);
}
