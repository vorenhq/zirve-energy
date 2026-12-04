// Kutu geometrisini prosedürel olarak üretip public/can.glb'ye yazar.
// Lisansı belirsiz harici model kullanılmaz; ölçüler prototipteki kutuyla aynı
// (yükseklik 1, yarıçap 0.1934, kapak y=0.4779). Üç malzeme/primitive sırayla:
// metal (gövde), label (etiket bandı), top (üst kapak).
//
// Etiket UV'si: u = 0 dikiş, u = 0.462 kutunun ön yüzü (+z), böylece
// src/gl/label.ts içindeki tuval düzeni (cx = W * 0.462) ön yüze denk gelir.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SEG = 96;
const FRONT_U = 0.462;
const THETA0 = -FRONT_U * Math.PI * 2;

// [r, y] profilleri (aşağıdan yukarı)
const metalBottom = [
  [0.0, -0.455], [0.06, -0.458], [0.1, -0.468], [0.13, -0.487], [0.146, -0.5],
  [0.156, -0.499], [0.168, -0.492], [0.182, -0.474], [0.19, -0.455], [0.1934, -0.44],
];
const label = [
  [0.1934, -0.44], [0.1934, -0.2], [0.1934, 0.1], [0.1934, 0.4],
  [0.1905, 0.418], [0.184, 0.436], [0.174, 0.452], [0.163, 0.465], [0.157, 0.472],
];
const metalTop = [
  [0.157, 0.472], [0.149, 0.481], [0.146, 0.49], [0.147, 0.497], [0.143, 0.5],
  [0.138, 0.498], [0.1365, 0.49], [0.1365, 0.4779],
];
const LID_R = 0.1365;
const LID_Y = 0.4779;

function lathe(profile, uvMode) {
  // profil normalleri (2D): teğete dik, dışa doğru
  const n = profile.length;
  const len = [0];
  for (let i = 1; i < n; i++) {
    const [r0, y0] = profile[i - 1], [r1, y1] = profile[i];
    len.push(len[i - 1] + Math.hypot(r1 - r0, y1 - y0));
  }
  const total = len[n - 1];
  const nrm = profile.map((_, i) => {
    const a = profile[Math.max(0, i - 1)], b = profile[Math.min(n - 1, i + 1)];
    const tr = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tr, ty) || 1;
    return [ty / l, -tr / l]; // (dr, dy)
  });
  const pos = [], nor = [], uv = [], idx = [];
  for (let s = 0; s <= SEG; s++) {
    const u = s / SEG;
    const th = THETA0 + u * Math.PI * 2;
    const sn = Math.sin(th), cs = Math.cos(th);
    for (let i = 0; i < n; i++) {
      const [r, y] = profile[i];
      const [nr, ny] = nrm[i];
      pos.push(r * sn, y, r * cs);
      nor.push(nr * sn, ny, nr * cs);
      uv.push(u, uvMode === 'label' ? len[i] / total : len[i] / total);
    }
  }
  for (let s = 0; s < SEG; s++) {
    for (let i = 0; i < n - 1; i++) {
      const a = s * n + i, b = (s + 1) * n + i;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return { pos, nor, uv, idx };
}

function merge(a, b) {
  const off = a.pos.length / 3;
  return {
    pos: a.pos.concat(b.pos), nor: a.nor.concat(b.nor), uv: a.uv.concat(b.uv),
    idx: a.idx.concat(b.idx.map((i) => i + off)),
  };
}

function lid() {
  const pos = [0, LID_Y, 0], nor = [0, 1, 0], uv = [0.5, 0.5], idx = [];
  for (let s = 0; s <= SEG; s++) {
    const th = (s / SEG) * Math.PI * 2;
    const x = Math.sin(th) * LID_R, z = Math.cos(th) * LID_R;
    pos.push(x, LID_Y, z);
    nor.push(0, 1, 0);
    // üstten bakış: +x sağ, -z yukarı (tuvalin üstü)
    uv.push(0.5 + x / (2 * LID_R), 0.5 + z / (2 * LID_R));
    if (s > 0) idx.push(0, s, s + 1);
  }
  return { pos, nor, uv, idx };
}

// Sarma yönü: üçgenler dışa bakmalı. lathe'de (a,b,a+1) sırası +θ yönünde dışa bakar.
const metal = merge(lathe(metalBottom), lathe(metalTop));
const prims = [
  { name: 'metal', g: metal },
  { name: 'label', g: lathe(label, 'label') },
  { name: 'top', g: lid() },
];

// --- GLB yazımı ---
const bufs = [];
let byteOffset = 0;
const bufferViews = [], accessors = [];
function addView(typed, target) {
  const bytes = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
  const pad = (4 - (bytes.length % 4)) % 4;
  bufferViews.push({ buffer: 0, byteOffset, byteLength: bytes.length, target });
  bufs.push(bytes, Buffer.alloc(pad));
  byteOffset += bytes.length + pad;
  return bufferViews.length - 1;
}
function addAccessor(arr, type, comps, isIndex) {
  const typed = isIndex ? new Uint16Array(arr) : new Float32Array(arr);
  const view = addView(typed, isIndex ? 34963 : 34962);
  const acc = {
    bufferView: view, componentType: isIndex ? 5123 : 5126,
    count: arr.length / comps, type,
  };
  if (type === 'VEC3' && !isIndex) {
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < arr.length; i += 3)
      for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], arr[i + k]); max[k] = Math.max(max[k], arr[i + k]); }
    acc.min = min; acc.max = max;
  }
  accessors.push(acc);
  return accessors.length - 1;
}

const materials = prims.map((p) => ({ name: p.name, pbrMetallicRoughness: { metallicFactor: 1, roughnessFactor: 0.3 } }));
const primitives = prims.map((p, i) => {
  if (p.g.pos.length / 3 > 65535) throw new Error('Uint16 index sınırı aşıldı');
  return {
    attributes: {
      POSITION: addAccessor(p.g.pos, 'VEC3', 3),
      NORMAL: addAccessor(p.g.nor, 'VEC3', 3),
      TEXCOORD_0: addAccessor(p.g.uv, 'VEC2', 2),
    },
    indices: addAccessor(p.g.idx, 'SCALAR', 1, true),
    material: i,
  };
});

const bin = Buffer.concat(bufs);
const gltf = {
  asset: { version: '2.0', generator: 'zirve-energy/build-can-glb' },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: 'can', mesh: 0 }],
  meshes: [{ name: 'can', primitives }],
  materials,
  accessors,
  bufferViews,
  buffers: [{ byteLength: bin.length }],
};
let json = Buffer.from(JSON.stringify(gltf));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + 8 + json.length + 8 + bin.length, 8);
const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
const glb = Buffer.concat([header, ch(json.length, 0x4e4f534a), json, ch(bin.length, 0x004e4942), bin]);

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/can.glb');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, glb);
console.log(`can.glb yazıldı: ${(glb.length / 1024).toFixed(1)} KB, ${prims.map((p) => `${p.name}=${p.g.pos.length / 3}v`).join(' ')}`);
