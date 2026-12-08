import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ---------- materials ---------- */
const M = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0, ...o });
const G = (color, i = 2.2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, roughness: 0.25 });
const METAL = (color = 0xc9d2e0) => M(color, { metalness: 1, roughness: 0.22 });
const GLASS = (color = 0x9fc4ff) => new THREE.MeshPhysicalMaterial({ color, transmission: 0.9, roughness: 0.05, thickness: 0.5, ior: 1.45 });

/* ---------- helpers ---------- */
function put(g, mesh, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}
function rrectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
// rounded slab in XY plane, thickness along Z (centered)
function slab(w, h, d, r, mat) {
  const rr = Math.max(0.01, Math.min(r, w / 2 - 0.01, h / 2 - 0.01));
  const geo = new THREE.ExtrudeGeometry(rrectShape(w, h, rr), {
    depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 10
  });
  geo.translate(0, 0, -d / 2);
  return new THREE.Mesh(geo, mat);
}
// flat rounded plate lying in XZ plane (for keyboards, bases, lids)
function flat(w, d, t, r, mat) {
  const m = slab(w, d, t, r, mat);
  m.rotation.x = -Math.PI / 2;
  return m;
}
function bar(g, a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const dir = new THREE.Vector3().subVectors(B, A);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 18), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  g.add(m);
  return m;
}
function screen(w, h, c1, c2) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const x = cv.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 512, 512);
  gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
  x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(0, 0, 512, 90);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
    map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.7, roughness: 0.2, side: THREE.DoubleSide
  }));
}
const cyl = (r, h, seg, mat) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const tor = (r, t, mat, arc = Math.PI * 2) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 16, 64, arc), mat);

/* ---------- 18 product models (each unique) ---------- */
const BUILDERS = {
  headphones(g) {
    const dark = M(0x1a1e28, { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 });
    const leather = M(0x0d0f14, { roughness: 0.8 });
    put(g, tor(0.62, 0.04, dark, Math.PI), 0, 0.2, 0);
    for (const s of [-1, 1]) {
      put(g, cyl(0.2, 0.14, 56, dark), s * 0.62, -0.05, 0, 0, 0, Math.PI / 2);
      put(g, tor(0.16, 0.05, leather), s * 0.5, -0.05, 0, 0, Math.PI / 2, 0);
      put(g, tor(0.19, 0.008, G(0x4d9fff, 3)), s * 0.7, -0.05, 0, 0, Math.PI / 2, 0);
      put(g, box(0.06, 0.3, 0.06, dark), s * 0.62, 0.1, 0);
    }
    put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 12), G(0x4d9fff, 2)), 0.7, -0.4, 0.05, 0, 0, Math.PI / 2 + 0.3);
  },
  earbuds(g) {
    const white = M(0xf3f5f9, { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
    const inner = M(0xd9dfe9, { roughness: 0.3 });
    put(g, slab(1.5, 1.0, 0.6, 0.16, white), 0, -0.2, 0);
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.3, -0.3);
    pivot.rotation.x = -1.25;
    put(pivot, flat(1.5, 0.6, 0.05, 0.04, white), 0, 0, 0.3);
    put(pivot, box(1.3, 0.01, 0.5, inner), 0, 0.01, 0.3);
    g.add(pivot);
    for (const s of [-0.32, 0.32]) {
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), white);
      bud.scale.set(1, 1.2, 0.9);
      put(g, bud, s, 0.22, 0.05);
      put(g, new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), M(0x222a38)), s, 0.12, 0.12);
    }
    put(g, new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), G(0x4d9fff, 3)), 0, -0.5, 0.31);
  },
  keyboard(g) {
    const body = M(0x12151d, { roughness: 0.5, metalness: 0.2 });
    put(g, flat(2.5, 0.95, 0.12, 0.05, body), 0, 0, 0);
    const keyMats = [M(0x242b3b, { roughness: 0.45 }), M(0x2c3550, { roughness: 0.45 })];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) {
      put(g, box(0.14, 0.07, 0.13, keyMats[(r + c) % 2]), -1.08 + c * 0.165, 0.1, -0.33 + r * 0.165);
    }
    put(g, box(2.4, 0.02, 0.04, G(0x4d9fff, 3)), 0, 0.02, 0.5);
    put(g, box(2.4, 0.02, 0.03, G(0xff4d5d, 2)), 0, 0.02, -0.5);
  },
  mouse(g) {
    const body = M(0x15181f, { roughness: 0.35, clearcoat: 0.6 });
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), body);
    s.scale.set(0.42, 0.24, 0.6);
    put(g, s, 0, 0, 0);
    put(g, box(0.01, 0.01, 0.34, M(0x000000)), 0, 0.2, -0.2);
    put(g, cyl(0.04, 0.1, 20, G(0xff2d4d, 2.5)), 0, 0.22, 0.02, 0, 0, Math.PI / 2);
    put(g, box(0.02, 0.02, 0.3, G(0x4d9fff, 2)), 0.36, -0.02, 0);
  },
  controller(g) {
    const white = M(0xf2f4f8, { roughness: 0.3, clearcoat: 0.8 });
    const black = M(0x1a1d24, { roughness: 0.4 });
    put(g, slab(1.9, 0.85, 0.28, 0.32, white), 0, 0.05, 0);
    put(g, slab(0.55, 0.9, 0.28, 0.25, white), -0.55, -0.3, 0, 0, 0, 0.2);
    put(g, slab(0.55, 0.9, 0.28, 0.25, white), 0.55, -0.3, 0, 0, 0, -0.2);
    put(g, slab(0.9, 0.35, 0.3, 0.14, black), 0, 0.12, 0.005);
    put(g, box(0.36, 0.1, 0.06, black), -0.55, 0.2, 0.16);
    put(g, box(0.1, 0.36, 0.06, black), -0.55, 0.2, 0.16);
    const faceCols = [0x4d9fff, 0xff4d5d, 0x22c55e, 0xff7ac6];
    [[0.55, 0.28], [0.67, 0.12], [0.43, 0.12], [0.55, -0.04]].forEach(([x, y], i) =>
      put(g, cyl(0.065, 0.05, 24, G(faceCols[i], 1.2)), x, y, 0.16, Math.PI / 2, 0, 0));
    put(g, cyl(0.11, 0.08, 32, black), -0.22, -0.1, 0.16, Math.PI / 2, 0, 0);
    put(g, cyl(0.11, 0.08, 32, black), 0.25, -0.1, 0.16, Math.PI / 2, 0, 0);
    put(g, box(0.7, 0.04, 0.02, G(0x4d9fff, 3)), 0, 0.38, 0.16);
  },
  watch(g) {
    const metal = METAL(0x9aa3b5);
    const strapM = M(0x1b2238, { roughness: 0.6 });
    put(g, slab(0.62, 0.74, 0.2, 0.2, metal), 0, 0, 0);
    put(g, screen(0.52, 0.62, '#060a16', '#1a3cff'), 0, 0, 0.118);
    put(g, cyl(0.06, 0.09, 24, metal), 0.34, 0.1, 0, 0, 0, Math.PI / 2);
    put(g, slab(0.46, 1.25, 0.05, 0.12, strapM), 0, 0.95, -0.05);
    put(g, slab(0.46, 1.25, 0.05, 0.12, strapM), 0, -0.95, -0.05);
  },
  phone(g) {
    const body = METAL(0x2a2f3a);
    put(g, slab(0.8, 1.6, 0.1, 0.12, body), 0, 0, 0);
    put(g, screen(0.72, 1.5, '#0a0f1f', '#1f4bff'), 0, 0, 0.07);
    put(g, slab(0.36, 0.36, 0.04, 0.08, M(0x0d0f14, { roughness: 0.2, clearcoat: 1 })), -0.2, 0.5, -0.06);
    put(g, cyl(0.06, 0.02, 20, GLASS(0x5d8cff)), -0.2, 0.58, -0.08, Math.PI / 2, 0, 0);
  },
  camera(g) {
    const body = M(0x15181f, { roughness: 0.35, clearcoat: 0.5 });
    const dark = M(0x0a0c10, { roughness: 0.6 });
    put(g, slab(1.7, 1.05, 0.55, 0.12, body), 0, 0, 0);
    put(g, slab(0.7, 0.32, 0.4, 0.1, body), -0.1, 0.66, 0);
    put(g, cyl(0.5, 0.7, 64, dark), 0, 0, 0.5, Math.PI / 2, 0, 0);
    put(g, tor(0.5, 0.03, METAL(0x8a93a5)), 0, 0, 0.86);
    put(g, cyl(0.36, 0.02, 48, GLASS(0x3aa0ff)), 0, 0, 0.87, Math.PI / 2, 0, 0);
    put(g, cyl(0.2, 0.1, 40, METAL(0x9aa3b5)), 0.5, 0.6, 0);
    put(g, cyl(0.1, 0.06, 32, dark), -0.6, 0.58, 0.05);
    put(g, slab(0.35, 1.0, 0.7, 0.1, M(0x1d2330, { roughness: 0.9 })), -0.9, 0, 0.05);
  },
  speaker(g) {
    const fabric = M(0x171b26, { roughness: 0.95 });
    put(g, cyl(0.5, 1.9, 64, fabric), 0, 0, 0, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
      put(g, tor(0.44, 0.035, G(s > 0 ? 0x3aa0ff : 0x7a4dff, 2.5)), s * 0.96, 0, 0, 0, Math.PI / 2, 0);
      put(g, new THREE.Mesh(new THREE.CircleGeometry(0.44, 48), M(0x0c0f16, { roughness: 0.8 })), s * 0.955, 0, 0, 0, s * Math.PI / 2, 0);
    }
    put(g, box(0.9, 0.02, 0.22, M(0x0b0d12)), 0, 0.51, 0);
    for (let i = 0; i < 3; i++) put(g, new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), G(0xffffff, 3)), -0.2 + i * 0.2, 0.53, 0);
  },
  laptop(g) {
    const alu = METAL(0xb9bfcc);
    const keys = M(0x14171f, { roughness: 0.5 });
    put(g, flat(2.2, 1.5, 0.08, 0.05, alu), 0, 0, 0);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
      put(g, box(0.14, 0.03, 0.12, keys), -0.9 + c * 0.165, 0.07, -0.4 + r * 0.17);
    }
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.05, -0.72);
    pivot.rotation.x = -0.2;
    put(pivot, slab(2.2, 1.45, 0.05, 0.04, alu), 0, 0.725, 0);
    put(pivot, screen(2.1, 1.35, '#0b1020', '#2b59ff'), 0, 0.725, 0.03);
    g.add(pivot);
  },
  sneakers(g) {
    const upperM = M(0x1b2336, { roughness: 0.9 });
    const soleM = M(0xf2f5fa, { roughness: 0.4 });
    const soleShape = new THREE.Shape();
    soleShape.moveTo(-1.02, 0); soleShape.lineTo(1.12, 0.02);
    soleShape.quadraticCurveTo(1.18, 0.12, 1.0, 0.2); soleShape.lineTo(-0.95, 0.2);
    soleShape.quadraticCurveTo(-1.08, 0.12, -1.02, 0);
    const sole = new THREE.ExtrudeGeometry(soleShape, { depth: 0.7, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 12 });
    sole.center();
    put(g, new THREE.Mesh(sole, soleM), 0, 0.1, 0);
    const up = new THREE.Shape();
    up.moveTo(-0.98, 0.2); up.lineTo(0.95, 0.2); up.quadraticCurveTo(1.0, 0.32, 0.8, 0.36);
    up.lineTo(0.05, 0.48); up.quadraticCurveTo(-0.55, 0.8, -0.9, 0.6); up.quadraticCurveTo(-1.0, 0.4, -0.98, 0.2);
    const upG = new THREE.ExtrudeGeometry(up, { depth: 0.6, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 16 });
    upG.center();
    put(g, new THREE.Mesh(upG, upperM), 0, 0.2, 0);
    for (let i = 0; i < 4; i++) put(g, box(0.5, 0.03, 0.05, M(0xf2f5fa)), -0.2 + i * 0.13, 0.5 + i * 0.02, 0, 0, 0, -0.5);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
      put(g, box(0.5, 0.06, 0.02, G(0x2a5cff, 0.6)), 0.1 + i * 0.22, 0.4 - i * 0.07, s * 0.33, 0, 0, -0.35);
  },
  backpack(g) {
    const fabric = M(0x1a2236, { roughness: 0.85 });
    const rub = M(0x0f1320, { roughness: 0.6 });
    put(g, slab(1.2, 1.7, 0.5, 0.22, fabric), 0, 0, 0);
    put(g, slab(0.95, 0.72, 0.14, 0.14, rub), 0, -0.25, 0.31);
    put(g, box(0.03, 0.6, 0.02, G(0x4d9fff, 2.5)), 0, 0.1, 0.27);
    put(g, tor(0.16, 0.03, rub, Math.PI), 0, 0.85, 0.12);
    for (const s of [-1, 1]) {
      put(g, slab(0.22, 1.1, 0.1, 0.08, rub), s * 0.36, -0.2, -0.3);
      put(g, slab(0.2, 0.7, 0.3, 0.06, rub), s * 0.7, -0.2, 0);
    }
  },
  perfume(g) {
    put(g, slab(0.95, 1.15, 0.55, 0.12, GLASS(0x2a63ff)), 0, 0, 0);
    put(g, cyl(0.22, 0.1, 40, METAL(0xdfe4ee)), 0, 0.62, 0);
    put(g, cyl(0.31, 0.05, 48, METAL(0x7d8699)), 0, 0.7, 0);
    put(g, cyl(0.3, 0.42, 48, METAL(0xc0c8d8)), 0, 0.91, 0);
  },
  lamp(g) {
    const base = METAL(0x2a2f3b);
    const arm = METAL(0x9aa3b5);
    put(g, cyl(0.44, 0.14, 64, base), 0, -0.7, 0);
    bar(g, [0, -0.63, 0], [0.2, 0.6, 0], 0.05, arm);
    bar(g, [0.2, 0.6, 0], [1.1, 1.25, 0], 0.05, arm);
    put(g, new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), arm), 0.2, 0.6, 0);
    put(g, new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), arm), 0, -0.63, 0);
    put(g, tor(0.36, 0.05, G(0xfff1d6, 3)), 1.1, 1.25, 0, Math.PI / 2, 0, 0);
    put(g, new THREE.Mesh(new THREE.CircleGeometry(0.36, 48), G(0xfff1d6, 0.8)), 1.1, 1.25, 0, -Math.PI / 2, 0, 0);
  },
  tablet(g) {
    const alu = METAL(0x8e97a8);
    const grp = new THREE.Group();
    put(grp, slab(1.6, 1.1, 0.07, 0.1, alu), 0, 0, 0);
    put(grp, screen(1.46, 0.96, '#0a1030', '#7a1cff'), 0, 0, 0.05);
    grp.rotation.x = -0.25;
    g.add(grp);
  },
  vr(g) {
    const dark = M(0x15181f, { roughness: 0.6 });
    const face = M(0x2a3142, { roughness: 0.9 });
    put(g, slab(1.7, 0.95, 0.6, 0.28, dark), 0, 0, 0);
    put(g, slab(1.5, 0.8, 0.02, 0.2, M(0x0c0f16, { roughness: 0.1, clearcoat: 1 })), 0, 0, 0.31);
    for (const s of [-1, 1]) {
      put(g, cyl(0.24, 0.05, 48, G(0x3aa0ff, 0.7)), s * 0.36, 0, 0.33, Math.PI / 2, 0, 0);
      put(g, tor(0.26, 0.02, G(0x4d9fff, 2)), s * 0.36, 0, 0.345);
    }
    const cushion = tor(0.85, 0.12, face);
    cushion.scale.set(1, 0.9, 0.5);
    put(g, cushion, 0, 0, -0.1);
    put(g, tor(0.95, 0.035, face), 0, 0, 0, Math.PI / 2, 0, 0);
  },
  monitor(g) {
    const bezel = M(0x0d0f15, { roughness: 0.4 });
    put(g, slab(2.4, 1.4, 0.1, 0.06, bezel), 0, 0.4, 0);
    put(g, screen(2.28, 1.28, '#06101e', '#1c5cff'), 0, 0.4, 0.066);
    put(g, box(0.14, 0.7, 0.08, METAL(0x3a4150)), 0, -0.45, -0.05);
    put(g, flat(1.0, 0.5, 0.05, 0.2, METAL(0x3a4150)), 0, -0.87, 0);
  },
  chair(g) {
    const leather = M(0x111318, { roughness: 0.55, clearcoat: 0.3 });
    const metal = METAL(0x3a4150);
    put(g, flat(1.1, 1.1, 0.2, 0.2, leather), 0, -0.2, 0);
    const back = slab(1.0, 1.5, 0.22, 0.3, leather);
    back.position.set(0, 0.7, -0.45); back.rotation.x = -0.2;
    g.add(back);
    const head = slab(0.6, 0.35, 0.22, 0.15, leather);
    head.position.set(0, 1.5, -0.6); head.rotation.x = -0.2;
    g.add(head);
    put(g, box(0.04, 1.3, 0.02, G(0xff2d4d, 1.6)), 0, 0.7, -0.33);
    for (const s of [-1, 1]) {
      put(g, box(0.12, 0.08, 0.5, leather), s * 0.62, 0.05, 0);
      put(g, cyl(0.04, 0.5, 16, metal), s * 0.62, -0.3, 0);
    }
    put(g, cyl(0.06, 0.5, 16, metal), 0, -0.6, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      bar(g, [0, -0.6, 0], [Math.cos(a) * 0.6, -0.85, Math.sin(a) * 0.6], 0.05, metal);
      put(g, new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), M(0x0a0a0c, { roughness: 0.7 })), Math.cos(a) * 0.6, -0.93, Math.sin(a) * 0.6);
    }
  },
};

export const MODEL_TYPES = Object.keys(BUILDERS);

/* Builds a centred, normalised model (max dimension ~2.6) */
export function buildProductModel(type) {
  const inner = new THREE.Group();
  (BUILDERS[type] || BUILDERS.controller)(inner);
  const outer = new THREE.Group();
  outer.add(inner);
  const box3 = new THREE.Box3().setFromObject(outer);
  const center = box3.getCenter(new THREE.Vector3());
  inner.position.sub(center);
  const size = box3.getSize(new THREE.Vector3());
  outer.scale.setScalar(2.6 / Math.max(size.x, size.y, size.z));
  return outer;
}

export function makeEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return env;
}

export function addStudioLights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222633, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rimB = new THREE.PointLight(0x3a8cff, 18, 12); rimB.position.set(-3, 1.5, -2); scene.add(rimB);
  const rimR = new THREE.PointLight(0xff3d5a, 10, 12); rimR.position.set(3, -1, -2.5); scene.add(rimR);
  const rimP = new THREE.PointLight(0xa35cff, 6, 10); rimP.position.set(0, 3, -3); scene.add(rimP);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.35 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.32;
  ground.receiveShadow = true;
  scene.add(ground);
}

export function disposeScene(scene) {
  scene.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach(m => {
      if (!m) return;
      if (m.map) m.map.dispose();
      if (m.emissiveMap) m.emissiveMap.dispose();
      m.dispose();
    });
  });
}

/* ---------- real GLB models (drop files into models/) ---------- */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const GLB_PATHS = {
  headphones: 'models/headphones.glb',
  earbuds: 'models/earbuds.glb',
  keyboard: 'models/keyboard.glb',
  mouse: 'models/mouse.glb',
  controller: 'models/controller.glb',
  watch: 'models/watch.glb',
  phone: 'models/phone.glb',
  camera: 'models/camera.glb',
  speaker: 'models/speaker.glb',
  laptop: 'models/laptop.glb',
  sneakers: 'models/sneakers.glb',
  backpack: 'models/backpack.glb',
  perfume: 'models/perfume.glb',
  lamp: 'models/lamp.glb',
  tablet: 'models/tablet.glb',
  vr: 'models/vr.glb',
  monitor: 'models/monitor.glb',
  chair: 'models/chair.glb',
};

function normalizeObject(obj) {
  obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const outer = new THREE.Group();
  outer.add(obj);
  const box3 = new THREE.Box3().setFromObject(outer);
  const center = box3.getCenter(new THREE.Vector3());
  obj.position.sub(center);
  const size = box3.getSize(new THREE.Vector3());
  outer.scale.setScalar(2.6 / Math.max(size.x, size.y, size.z));
  return outer;
}

/* Loads the product's GLB if present; otherwise returns the procedural fallback
   and marks it so the viewer can show that it is a placeholder. */
export async function loadProductModel(type) {
  const path = GLB_PATHS[type];
  if (path) {
    try {
      const gltf = await new GLTFLoader().loadAsync(path);
      const model = normalizeObject(gltf.scene);
      model.userData.source = 'glb';
      return model;
    } catch (e) {
      console.warn('[NOVA] GLB not found, using placeholder model:', path);
    }
  }
  const model = buildProductModel(type);
  model.userData.source = 'procedural';
  return model;
}
