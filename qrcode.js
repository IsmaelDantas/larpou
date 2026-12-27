// Zero-dependency ISO/IEC 18004 QR Code Generator (Byte mode UTF-8, ECC Level M, Versions 1-10)
// Supports URLs up to 213 UTF-8 bytes with pure white quiet zone for reliable scanning in dark & light mode.

const utf8Encoder = new TextEncoder();

// GF(256) tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

export function rsComputeRemainder(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ res[0];
    res.copyWithin(0, 1);
    res[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        res[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return res;
}

// Verify syndrome === 0 for a full codeword (data || ec)
export function rsVerifyCodeword(codeword, ecCount) {
  for (let i = 0; i < ecCount; i++) {
    const alpha = GF_EXP[i];
    let val = 0;
    for (let j = 0; j < codeword.length; j++) {
      val = gfMul(val, alpha) ^ codeword[j];
    }
    if (val !== 0) return false;
  }
  return true;
}

// ECC Level M table for Versions 1..10
// [ecCodewordsPerBlock, group1Blocks, group1DataCW, group2Blocks, group2DataCW]
const ECC_M_TABLE = [
  null,
  [10, 1, 16, 0, 0],   // V1 (total data 16, max byte 14)
  [16, 1, 28, 0, 0],   // V2 (total data 28, max byte 26)
  [26, 1, 44, 0, 0],   // V3 (total data 44, max byte 42)
  [18, 2, 32, 0, 0],   // V4 (total data 64, max byte 62)
  [24, 2, 43, 0, 0],   // V5 (total data 86, max byte 84)
  [16, 4, 27, 0, 0],   // V6 (total data 108, max byte 106)
  [18, 4, 31, 0, 0],   // V7 (total data 124, max byte 122)
  [22, 2, 38, 2, 39],  // V8 (total data 154, max byte 152)
  [22, 3, 36, 2, 37],  // V9 (total data 182, max byte 180)
  [26, 4, 43, 1, 44]   // V10 (total data 216, max byte 213)
];

const ALIGNMENT_CENTERS = [
  null,
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50]
];

function chooseVersion(byteLen) {
  for (let v = 1; v <= 10; v++) {
    const [, b1, d1, b2, d2] = ECC_M_TABLE[v];
    const totalDataBytes = b1 * d1 + b2 * d2;
    const countBits = v <= 9 ? 8 : 16;
    const totalBitsNeeded = 4 + countBits + byteLen * 8;
    if (Math.ceil(totalBitsNeeded / 8) <= totalDataBytes) return v;
  }
  throw new Error('QR text too long (max 213 UTF-8 bytes)');
}

function buildCodewords(bytes, version) {
  const [ecPerBlock, b1, d1, b2, d2] = ECC_M_TABLE[version];
  const totalData = b1 * d1 + b2 * d2;
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  // Mode 0100 = Byte
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = totalData * 8;
  const term = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(totalData);
  for (let i = 0; i < bits.length / 8; i++) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i * 8 + j];
    data[i] = val;
  }
  let padIdx = 0;
  for (let i = bits.length / 8; i < totalData; i++) {
    data[i] = padIdx % 2 === 0 ? 0xec : 0x11;
    padIdx += 1;
  }

  // Split into blocks & compute RS EC
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let i = 0; i < b1; i++) {
    const blk = data.subarray(offset, offset + d1);
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeRemainder(blk, ecPerBlock));
    offset += d1;
  }
  for (let i = 0; i < b2; i++) {
    const blk = data.subarray(offset, offset + d2);
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeRemainder(blk, ecPerBlock));
    offset += d2;
  }

  // Interleave data codewords, then EC codewords
  const out = [];
  const maxDataLen = Math.max(d1, d2);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) out.push(blk[i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const blk of ecBlocks) out.push(blk[i]);
  }
  return { codewords: Uint8Array.from(out), dataBlocks, ecBlocks, ecPerBlock };
}

function bchFormatInfo(mask) {
  // ECC Level M = 00
  const data = (0b00 << 3) | mask;
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= poly << (i - 10);
  }
  return ((data << 10) | rem) ^ 0b101010000010010;
}

function bchVersionInfo(version) {
  let rem = version << 12;
  const poly = 0b1111100100101;
  for (let i = 17; i >= 12; i--) {
    if ((rem >> i) & 1) rem ^= poly << (i - 12);
  }
  return (version << 12) | rem;
}

function createEmptyMatrix(size) {
  const modules = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));
  return { modules, reserved };
}

function setFuncModule(mat, r, c, val) {
  if (r < 0 || c < 0 || r >= mat.modules.length || c >= mat.modules.length) return;
  mat.modules[r][c] = val ? 1 : 0;
  mat.reserved[r][c] = 1;
}

function drawFinder(mat, top, left) {
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = top + r;
      const cc = left + c;
      if (rr < 0 || cc < 0 || rr >= mat.modules.length || cc >= mat.modules.length) continue;
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
      const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
      const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      setFuncModule(mat, rr, cc, inOuter && (isBorder || isInner));
    }
  }
}

function drawAlignment(mat, centerR, centerC) {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const dist = Math.max(Math.abs(r), Math.abs(c));
      setFuncModule(mat, centerR + r, centerC + c, dist !== 1);
    }
  }
}

function reserveFormatAndVersion(mat, version) {
  const size = mat.modules.length;
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      mat.reserved[8][i] = 1;
      mat.reserved[i][8] = 1;
    }
  }
  for (let i = 0; i < 8; i++) {
    mat.reserved[8][size - 1 - i] = 1;
    mat.reserved[size - 1 - i][8] = 1;
  }
  // Dark module
  setFuncModule(mat, 4 * version + 9, 8, 1);

  if (version >= 7) {
    const vInfo = bchVersionInfo(version);
    for (let i = 0; i < 18; i++) {
      const bit = (vInfo >> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFuncModule(mat, b, a, bit);
      setFuncModule(mat, a, b, bit);
    }
  }
}

function writeFormatInfo(mat, mask) {
  const size = mat.modules.length;
  const info = bchFormatInfo(mask);

  for (let i = 0; i <= 5; i++) mat.modules[8][i] = (info >> (14 - i)) & 1;
  mat.modules[8][7] = (info >> 8) & 1;
  mat.modules[8][8] = (info >> 7) & 1;
  mat.modules[7][8] = (info >> 6) & 1;
  for (let i = 0; i <= 5; i++) mat.modules[5 - i][8] = (info >> i) & 1;

  for (let i = 0; i <= 6; i++) mat.modules[size - 1 - i][8] = (info >> (14 - i)) & 1;
  for (let i = 0; i <= 7; i++) mat.modules[8][size - 8 + i] = (info >> (7 - i)) & 1;
}

function placeDataBits(mat, codewords) {
  const size = mat.modules.length;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (mat.reserved[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx += 1;
        }
        mat.modules[r][c] = bit;
      }
    }
    upward = !upward;
  }
}

function maskCondition(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function penaltyScore(modules) {
  const n = modules.length;
  let score = 0;

  // Rule 1: runs of 5+
  for (let r = 0; r < n; r++) {
    let runColor = modules[r][0], runLen = 1;
    for (let c = 1; c < n; c++) {
      if (modules[r][c] === runColor) runLen++;
      else { if (runLen >= 5) score += 3 + (runLen - 5); runColor = modules[r][c]; runLen = 1; }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }
  for (let c = 0; c < n; c++) {
    let runColor = modules[0][c], runLen = 1;
    for (let r = 1; r < n; r++) {
      if (modules[r][c] === runColor) runLen++;
      else { if (runLen >= 5) score += 3 + (runLen - 5); runColor = modules[r][c]; runLen = 1; }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) score += 3;
    }
  }

  // Rule 3: finder-like pattern
  const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c <= n - 11; c++) {
      let m1 = true, m2 = true, m3 = true, m4 = true;
      for (let k = 0; k < 11; k++) {
        if (modules[r][c + k] !== p1[k]) m1 = false;
        if (modules[r][c + k] !== p2[k]) m2 = false;
        if (modules[c + k][r] !== p1[k]) m3 = false;
        if (modules[c + k][r] !== p2[k]) m4 = false;
      }
      if (m1 || m2) score += 40;
      if (m3 || m4) score += 40;
    }
  }

  // Rule 4: dark ratio
  let dark = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (modules[r][c]) dark++;
  const pct = (dark * 100) / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;

  return score;
}

export function generateQrMatrix(text) {
  const bytes = utf8Encoder.encode(String(text));
  const version = chooseVersion(bytes.length);
  const size = version * 4 + 17;
  const { codewords } = buildCodewords(bytes, version);

  const base = createEmptyMatrix(size);
  drawFinder(base, 0, 0);
  drawFinder(base, 0, size - 7);
  drawFinder(base, size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFuncModule(base, 6, i, i % 2 === 0);
    setFuncModule(base, i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const centers = ALIGNMENT_CENTERS[version];
  for (const r of centers) {
    for (const c of centers) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      drawAlignment(base, r, c);
    }
  }

  reserveFormatAndVersion(base, version);
  placeDataBits(base, codewords);

  let bestMask = 0;
  let bestScore = Infinity;
  let bestModules = null;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = {
      modules: base.modules.map((row) => new Uint8Array(row)),
      reserved: base.reserved
    };
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!candidate.reserved[r][c] && maskCondition(mask, r, c)) {
          candidate.modules[r][c] ^= 1;
        }
      }
    }
    writeFormatInfo(candidate, mask);
    const s = penaltyScore(candidate.modules);
    if (s < bestScore) {
      bestScore = s;
      bestMask = mask;
      bestModules = candidate.modules;
    }
  }

  return { version, size, mask: bestMask, modules: bestModules };
}

export function renderQrSvg(text, { size = 180, quietZone = 4, label = 'QR Code' } = {}) {
  const qr = generateQrMatrix(text);
  const total = qr.size + quietZone * 2;
  let path = '';
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r][c]) {
        path += `M${c + quietZone},${r + quietZone}h1v1h-1z`;
      }
    }
  }
  const safeLabel = String(label).replace(/[&<>"']/g, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" role="img" aria-label="${safeLabel}" shape-rendering="crispEdges" style="display:block;max-width:100%;height:auto;"><rect width="${total}" height="${total}" fill="#FFFFFF"/><path d="${path}" fill="#111111"/></svg>`;
}

// Exposed helper for automated unit tests
export { buildCodewords as _testBuildCodewords, chooseVersion as _testChooseVersion };
