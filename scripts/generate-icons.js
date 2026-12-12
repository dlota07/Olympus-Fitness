import fs from 'fs';
import zlib from 'zlib';

function createPng(width, height, drawFn) {
  // RGBA buffer: 4 bytes per pixel
  const rawData = Buffer.alloc((width * 4 + 1) * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 4 + 1);
    rawData[rowOffset] = 0; // Filter type: 0 (None)

    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = drawFn(x, y, width, height);
      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = a;
    }
  }

  const compressed = zlib.deflateSync(rawData);

  // PNG Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR Chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8); // bit depth
  ihdr.writeUInt8(6, 9); // color type 6: RGBA
  ihdr.writeUInt8(0, 10); // compression method
  ihdr.writeUInt8(0, 11); // filter method
  ihdr.writeUInt8(0, 12); // interlace method
  const ihdrChunk = createChunk('IHDR', ihdr);

  // IDAT Chunk
  const idatChunk = createChunk('IDAT', compressed);

  // IEND Chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ -1) >>> 0;
}

function createChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);

  const typeBuf = Buffer.from(type, 'ascii');
  const payload = Buffer.concat([typeBuf, data]);

  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(payload), 0);

  return Buffer.concat([len, payload, crcBuf]);
}

// Icon Drawing Function: Black rounded badge with crisp white dumbbell graphic
function drawIcon(x, y, w, h) {
  const nx = x / w;
  const ny = y / h;

  // Background: Rounded black square
  const cornerR = 0.2;
  const dx = Math.max(Math.abs(nx - 0.5) - (0.5 - cornerR), 0);
  const dy = Math.max(Math.abs(ny - 0.5) - (0.5 - cornerR), 0);
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist > cornerR) {
    return [0, 0, 0, 0]; // Transparent outside rounded corner
  }

  // Inside border ring
  const centerDist = Math.sqrt((nx - 0.5) ** 2 + (ny - 0.5) ** 2);
  if (centerDist > 0.42 && centerDist < 0.44) {
    return [255, 255, 255, 220]; // White border ring
  }

  // Dumbbell Bar (Horizontal)
  if (ny >= 0.47 && ny <= 0.53 && nx >= 0.35 && nx <= 0.65) {
    return [255, 255, 255, 255];
  }

  // Left Weight Plates
  if (nx >= 0.22 && nx <= 0.26 && ny >= 0.38 && ny <= 0.62) {
    return [255, 255, 255, 255];
  }
  if (nx >= 0.28 && nx <= 0.33 && ny >= 0.32 && ny <= 0.68) {
    return [255, 255, 255, 255];
  }

  // Right Weight Plates
  if (nx >= 0.67 && nx <= 0.72 && ny >= 0.32 && ny <= 0.68) {
    return [255, 255, 255, 255];
  }
  if (nx >= 0.74 && nx <= 0.78 && ny >= 0.38 && ny <= 0.62) {
    return [255, 255, 255, 255];
  }

  // Peak triangle (Olympus)
  if (ny >= 0.22 && ny <= 0.28) {
    const halfWidth = (ny - 0.22) * 0.9;
    if (Math.abs(nx - 0.5) <= halfWidth) {
      return [255, 255, 255, 255];
    }
  }

  // Pure dark graphite/black background
  return [15, 23, 42, 255];
}

// Generate files
const sizes = [
  { file: 'public/pwa-192x192.png', size: 192 },
  { file: 'public/pwa-512x512.png', size: 512 },
  { file: 'public/pwa-maskable-512x512.png', size: 512 },
  { file: 'public/apple-touch-icon.png', size: 180 },
  { file: 'public/favicon.ico', size: 64 },
];

if (!fs.existsSync('public')) {
  fs.mkdirSync('public', { recursive: true });
}

sizes.forEach(({ file, size }) => {
  const buf = createPng(size, size, drawIcon);
  fs.writeFileSync(file, buf);
  console.log(`Generated ${file} (${size}x${size})`);
});
