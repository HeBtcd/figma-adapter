export function zipStore(files) {
  if (!Array.isArray(files)) throw new Error("zipStore: files array required");
  if (files.length > 0xffff) throw new Error(`zipStore: too many entries (${files.length} > 65535)`);
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  const seenNames = new Set();
  let offset = 0;

  for (const f of files) {
    if (!f || typeof f.name !== "string" || !f.name) {
      throw new Error("zipStore: every entry must have a non-empty string name");
    }
    if (seenNames.has(f.name)) {
      throw new Error(`zipStore: duplicate entry name ${JSON.stringify(f.name)}`);
    }
    seenNames.add(f.name);
    const data = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data);
    if (data.length > 0xffffffff) {
      throw new Error(`zipStore: entry ${f.name} exceeds 4GB ZIP32 limit`);
    }
    const name = enc.encode(f.name);
    if (name.length > 0xffff) {
      throw new Error(`zipStore: entry name ${f.name} exceeds 65535 bytes`);
    }
    const crc = crc32(data);
    const localLen = 30 + name.length;
    if (offset + localLen + data.length > 0xffffffff) {
      throw new Error("zipStore: archive exceeds 4GB ZIP32 limit");
    }

    const local = new Uint8Array(localLen);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x21, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true);
    local.set(name, 30);
    parts.push(local, data);

    const cd = new Uint8Array(46 + name.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x21, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);

    offset += local.length + data.length;
  }

  const cdSize = central.reduce((a, c) => a + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  return new Blob([...parts, ...central, eocd], { type: "application/zip" });
}

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(u8) {
  let c = 0xffffffff;
  for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
