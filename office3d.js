import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch (e) { return false; }
}

const ROOM = { w: 48, d: 48, wallH: 7.2 };
const STATUS_COLORS = { new: '#0B3D33', doing: '#C9741F', review: '#5B3F8C', done: '#1F6B4A' };
const STATUS_LABELS = { new: 'جديدة', doing: 'قيد التنفيذ', review: 'بانتظار المراجعة', done: 'مكتملة' };

const SKIN = [0xF0C39A, 0xD9A273, 0xC78A5C, 0xE8B98F, 0x8D5A3B];
// توزيع مقصود: أغلب الناس شعرهم غامق/بني، والبلوندي قليل — كل شخص بياخد لونه من معرّفه (ثابت دايمًا)
const HAIR = [0x241C15, 0x161210, 0x2C2018, 0x3A2A1C, 0x4A3524, 0x241C15, 0x161210, 0x5B5B5B, 0x8C6239, 0x8C6239, 0xB79A6B, 0xD9C7A3];
const SKIN_W = [0xE8B98F, 0xD9A273, 0xF0C39A, 0xC78A5C, 0xE8B98F, 0xD9A273, 0xC78A5C, 0x8D5A3B];
// محطات ثابتة: فردَي الأمن على البوابة + موظف الاستقبال ورا الكونتر
// ألوان كل وش مستخرجة من صور المرجع نفسه (شعر / جلد / بدلة)
const FACE_COLORS = [
  [0x300D06, 0xFDE2C2, 0x707C93],
  [0x7D4435, 0xE8C0A9, 0x566E88],
  [0x213444, 0xFBD5B8, 0x2096E4],
  [0x33211C, 0xE3AA82, 0x162549],
  [0x684233, 0xFCBC93, 0x050000],
  [0x320A02, 0xFED2A6, 0x17376A],
  [0x30221E, 0xFCD0B0, 0x6A80AA],
  [0x3C281E, 0xFCD2BA, 0x6C6C6D],
  [0x5C2E1A, 0xFDC091, 0x454446],
  [0x311E19, 0xF4D1BE, 0x323757],
  [0xAC825A, 0xF6C185, 0x2B6BA8],
  [0x59352C, 0xFCBF96, 0x2E426C],
  [0x6E310D, 0xAA6E57, 0x817B7B],
  [0x44190D, 0xE6C2A8, 0xA96C55],
  [0x6D0000, 0xCC7E5B, 0xB2AFA6],
  [0x100B09, 0xFBC191, 0x464342],
  [0x44210F, 0xD09670, 0xC1CCE6],
  [0x3E2129, 0xDA7B77, 0x74829B],
  [0x322117, 0x835944, 0x434348],
  [0x460500, 0xFCB994, 0xCD7F55],
  [0x582E20, 0xBF6D56, 0x466899],
  [0x42557C, 0xFACFAB, 0x5E7BA8],
  [0x3C281E, 0xFBBF9C, 0x616970],
  [0x6A481F, 0xFBD4B7, 0x100C83],
  [0x3C281E, 0xFBC09B, 0x908883],
  [0x80472D, 0xE29A7D, 0xB92D37],
  [0x844231, 0xE2C0AF, 0x7B93DD],
  [0x3C281E, 0xCF9683, 0x959798],
  [0x3C281E, 0xE5B799, 0x454546],
  [0x3C281E, 0xFBD1B8, 0x848283],
  [0xA4451C, 0xBE9394, 0xCCA9AE],
  [0x3C281E, 0xE9AD94, 0x6B727C],
  [0xAA461B, 0xC29697, 0xC29496],
];
const MALE_FACES = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];
const FEMALE_FACES = [22,23,24,25,26,27,28,29,30,31,32];

const PALETTE = [
  { hair: 0x6B4423, suit: 0xF2F0EA, tie: 0x8FA3B8, glasses: 1, beard: 0 },
  { hair: 0x2A2018, suit: 0x8FA3B8, tie: 0x3A4A5C, glasses: 1, beard: 0 },
  { hair: 0x8A5A34, suit: 0xE9B9BC, tie: 0xFFFFFF, glasses: 0, beard: 0 },
  { hair: 0x5B3A22, suit: 0xA9C4D6, tie: 0xFFFFFF, glasses: 0, beard: 0 },
  { hair: 0x231B14, suit: 0x2B3A55, tie: 0xB03A3A, glasses: 0, beard: 0 },
  { hair: 0x5A3A24, suit: 0x4A4E57, tie: 0xFFFFFF, glasses: 0, beard: 0 },
  { hair: 0x6B4224, suit: 0x2E4A3A, tie: 0xE8E2D2, glasses: 0, beard: 0 },
  { hair: 0x7A3B2A, suit: 0x8E4A55, tie: 0xFFFFFF, glasses: 0, beard: 0 },
  { hair: 0x4A2E1C, suit: 0x7E8288, tie: 0xFFFFFF, glasses: 1, beard: 1 },
  { hair: 0x241A12, suit: 0x27324A, tie: 0xB03A3A, glasses: 0, beard: 0 },
  { hair: 0x8B5A33, suit: 0xF4F2EC, tie: 0x1F2B44, glasses: 0, beard: 0 },
  { hair: 0x8A4A2A, suit: 0xE8DCC8, tie: 0x24355C, glasses: 0, beard: 0 }
];

const STATION = {
  'mem-g1': { x: -2.9, z: 18.5, ry: Math.PI },
  'mem-g2': { x: 2.9, z: 18.5, ry: Math.PI },
  'mem-reception': { x: 19.0, z: 1.6, ry: 0 },
  'mem-buffet': { x: 19.0, z: 15.55, ry: Math.PI, pace: { from: 17.85, to: 20.15 } },
  'buf-1': { x: 19.0, z: 15.55, ry: Math.PI, pace: { from: 17.85, to: 20.15 } },
  'cli-1': { x: 17.23, z: 11.96, ry: 4.21, seat: true },
  'cli-2': { x: 22.23, z: 11.96, ry: 4.21, seat: true }
};
/* عملاء البوفيه: قاعدين على الطربيزات وبيرشفوا من الكوباية (مش من فريق العمل) */
const BUFFET_CLIENTS = [
];
const TIES = [0x1F2E4A, 0xC2651F, 0x6B2230, 0x14565C, 0x24408E, 0x7A2E2E, 0x2B4A3A, 0x8A6A1E];
/* الشخصيات الثابتة للمكتب — مبنية على الصور المرجعية (وش/شعر/بشرة/كرافتة)، والبدلة بلون القسم.
   tie: null يعني قميص بدون كرافتة. style: short | long | medium | bangs | ponytail | bun */
const CAST_M = [
  { hair: 0x4A3524, skin: 0xD9A273, glasses: 1, beard: 1, tie: 0x24408E },
  { hair: 0x3A2418, skin: 0xC78A5C, glasses: 1, beard: 1, tie: null },
  { hair: 0x2A1B12, skin: 0xE8B98F, tie: 0xB01E28 },
  { hair: 0x4A3524, skin: 0xD9A273, tie: 0x8E1B22 },
  { hair: 0x6B4A2A, skin: 0xF0C39A, tie: 0xB01E28 },
  { hair: 0x2A1B12, skin: 0x8D5A3B, tie: 0x1F2E4A },
  { hair: 0x3A2418, skin: 0xE8B98F, glasses: 1, tie: 0xC2651F },
  { hair: 0x241C15, skin: 0xD9A273, beard: 1, tie: 0x6B2230 },
  { hair: 0x5B5B5B, skin: 0xC78A5C, tie: 0x14565C, hgt: 0.012 },
  { hair: 0x3A2418, skin: 0xE8B98F, tie: null, hgt: -0.008 }
];
const CAST_F = [
  { hair: 0x6B4A2A, skin: 0xD9A273, glasses: 1, style: 'long', tie: 0x4C7FB0 },
  { hair: 0x3A2418, skin: 0xE8B98F, style: 'long', tie: null },
  { hair: 0x8B5A2B, skin: 0xF0C39A, style: 'long', tie: null },
  { hair: 0x2A1B12, skin: 0xC78A5C, style: 'medium', tie: null },
  { hair: 0xA0522D, skin: 0xE8B98F, style: 'ponytail', tie: null },
  { hair: 0x241C15, skin: 0xD9A273, style: 'ponytail', tie: 0xC2651F },
  { hair: 0x6B4A2A, skin: 0xE8B98F, style: 'long', tie: null },
  { hair: 0x3A2418, skin: 0xF0C39A, style: 'bangs', tie: null },
  { hair: 0x4A3524, skin: 0xD9A273, style: 'long', tie: 0x1A1A1A },
  { hair: 0x6B4A2A, skin: 0xC78A5C, style: 'long', tie: 0x1F2E4A },
  { hair: 0xA0522D, skin: 0xE8B98F, style: 'long', tie: null },
  { hair: 0x2A1B12, skin: 0xD9A273, style: 'bun', tie: 0x1A1A1A }
];

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// صندوق بحواف مشطوفة (bevel) بدل الصندوق الحاد
function bevelBox(w, h, d, r = 0.012, seg = 2) {
  r = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002);
  if (!(r > 0.002)) return new THREE.BoxGeometry(w, h, d);
  const shape = new THREE.Shape();
  const x = -w / 2 + r, y = -h / 2 + r, ww = w - 2 * r, hh = h - 2 * r;
  shape.moveTo(x, -h / 2);
  shape.lineTo(x + ww, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, y);
  shape.lineTo(w / 2, y + hh);
  shape.quadraticCurveTo(w / 2, h / 2, x + ww, h / 2);
  shape.lineTo(x, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, y + hh);
  shape.lineTo(-w / 2, y);
  shape.quadraticCurveTo(-w / 2, -h / 2, x, -h / 2);
  const depth = Math.max(0.002, d - 2 * r);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.98,
    bevelSegments: seg, curveSegments: seg + 2
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

export class Office3D {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.opts = opts;
    this.state = null;
    this.members = new Map();
    this.deptGroups = new Map();
    this.pickables = [];
    this.selected = null;
    this.quality = 'high';
    this.fly = null;
    this.time = 0;
    this.fps = 0;
    this._frames = 0;
    this._fpsT0 = performance.now();
    this._downgraded = false;
    this.cam = { target: new THREE.Vector3(2, 0.9, -3), radius: 24, theta: 0.5, phi: 0.95 };

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xF4EADA);
    this.scene.fog = new THREE.Fog(0xF4EADA, 82, 150);

    this.camera = new THREE.PerspectiveCamera(46, 1, 0.4, 240);

    this.buildMaterials();
    const _screenTex = this.screenTexture();
    this.mat.screenFace.map = _screenTex;
    this.mat.screenFace.emissiveMap = _screenTex;
    this.mat.screenFace.needsUpdate = true;
    this.buildPeopleAssets();
    this.addLights();
    this.buildRoom();
    this.buildBoard();
    this.bindInput();
    this.resize();
    this.applyCamera();
    this.loop = this.loop.bind(this);
    // الدخول من الباب أول مرة في الجلسة
    try {
      if (!sessionStorage.getItem('rayanEntered')) {
        sessionStorage.setItem('rayanEntered', '1');
        const dv = this.doorView();
        this.cam.target.copy(dv.target); this.cam.radius = dv.radius;
        this.cam.theta = dv.theta; this.cam.phi = dv.phi;
        this.applyCamera();
        setTimeout(() => this.flyTo(this.homeView(), 1700), 600);
      }
    } catch (e) { /* تجاهل */ }
    this._raf = requestAnimationFrame(this.loop);
  }

  /* ---------------- materials ---------------- */
  screenTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#F5F8F6'; g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#0B3D33'; g.fillRect(0, 0, 512, 44);
    g.fillStyle = '#FBF6EC'; g.font = 'bold 22px Cairo, Tahoma, sans-serif';
    g.textAlign = 'right'; g.fillText('لوحة المهام', 492, 31);
    const cols = ['#0B3D33', '#C9741F', '#5B3F8C', '#1F6B4A'];
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 122;
      g.fillStyle = '#E9E4D6'; g.fillRect(x, 66, 110, 230);
      g.fillStyle = cols[i]; g.fillRect(x, 66, 110, 12);
      g.fillStyle = '#CFC8B6'; g.fillRect(x + 10, 92, 60, 7);
      for (let k = 0; k < 5; k++) {
        g.fillStyle = '#FFFFFF'; g.fillRect(x + 8, 110 + k * 34, 94, 24);
        g.fillStyle = cols[i]; g.globalAlpha = 0.35; g.fillRect(x + 14, 118 + k * 34, 46, 5); g.globalAlpha = 1;
        g.fillStyle = '#D9D3C4'; g.fillRect(x + 14, 127 + k * 34, 70, 4);
      }
    }
    g.restore();

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  buildMaterials() {
    const M = THREE.MeshStandardMaterial;
    this.mat = {
      wood: new M({ color: 0xB08E64, roughness: 0.58, metalness: 0.04 }),
      woodLight: new M({ color: 0xE2D6C1, roughness: 0.62 }),
      woodDark: new M({ color: 0x7A5F42, roughness: 0.7 }),
      metal: new M({ color: 0xA7AFB4, roughness: 0.32, metalness: 0.78 }),
      darkMetal: new M({ color: 0x333B44, roughness: 0.42, metalness: 0.55 }),
      fabric: new M({ color: 0x0B3D33, roughness: 0.96 }),
      fabricDark: new M({ color: 0x565B61, roughness: 0.95 }),
      screen: new M({ color: 0x0A1219, roughness: 0.22, metalness: 0.25, emissive: 0x123D57, emissiveIntensity: 0.85 }),
      screenFace: new M({ color: 0xFFFFFF, roughness: 0.18, metalness: 0.05, emissive: 0xFFFFFF, emissiveIntensity: 0.42 }),
      paper: new M({ map: (() => {
        try {
          const c = document.createElement('canvas'); c.width = 512; c.height = 512;
          const g = c.getContext('2d');
          g.fillStyle = '#FDFBF3'; g.fillRect(0, 0, 512, 512);
          g.strokeStyle = '#E4DCC8'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 500);
          g.textAlign = 'center'; g.fillStyle = '#0B3D33';
          g.font = 'bold 116px Tahoma, sans-serif';
          g.fillText('شركة الريان', 256, 240);
          g.fillStyle = '#A9811A'; g.fillRect(116, 284, 280, 10);
          g.fillStyle = '#8A7A55'; g.font = '46px Tahoma, sans-serif';
          g.fillText('للخدمات التعليمية', 256, 360);
          const t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          return t;
        } catch (e) { window.__paperErr = String(e && e.message || e); return null; }
      })(), color: 0xFFFFFF, roughness: 0.92 }),
      glass: new M({ color: 0xDCEFE6, transparent: true, opacity: 0.18, roughness: 0.06, metalness: 0.15, side: THREE.DoubleSide, depthWrite: false }),
      wall: new M({ color: 0xFAF7F0, roughness: 0.96 }),
      wallOuter: new M({ color: 0xBDB19C, roughness: 0.96 }),
      wallWarm: new M({ color: 0x9E937D, roughness: 0.95 }),
      accent: new M({ color: 0xA9811A, roughness: 0.45, metalness: 0.4 }),
      green: new M({ color: 0x0B3D33, roughness: 0.7 }),
      leaf: new M({ color: 0x2F8F63, roughness: 0.85 }),
      leafDark: new M({ color: 0x1E6B4A, roughness: 0.85 }),
      pot: new M({ color: 0x9B1B30, roughness: 0.8 }),
      soil: new M({ color: 0x3B2A1C, roughness: 1 }),
      white: new M({ color: 0xFFFDF6, roughness: 0.6 }),
      cardboard: new M({ color: 0xB98A5A, roughness: 0.95 }),
      cardboardDark: new M({ color: 0x96683C, roughness: 0.95 }),
      sheet: new M({ color: 0xFAF6EA, roughness: 0.9 }),
      rug: new M({ color: 0xB2A894, roughness: 1 }),
      deskMat: new M({ color: 0x39403B, roughness: 0.92 })
    };
  }

  /* ---------------- people geometries / materials ---------------- */
  buildPeopleAssets() {
    const M = THREE.MeshStandardMaterial;
    this.pmat = {
      fabric: new M({ color: 0xFFFFFF, roughness: 0.88 }),
      skin: new M({ color: 0xFFFFFF, roughness: 0.62 }),
      hair: new M({ color: 0xFFFFFF, roughness: 0.95 }),
      hard: new M({ color: 0xFFFFFF, roughness: 0.45, metalness: 0.15 })
    };
    this.geoPelvis = new THREE.BoxGeometry(0.3, 0.17, 0.27);
    this.geoThigh = new THREE.BoxGeometry(0.145, 0.15, 0.42);
    this.geoShin = new THREE.BoxGeometry(0.125, 0.4, 0.13);
    this.geoShoe = new THREE.BoxGeometry(0.12, 0.085, 0.25);
    this.geoTorso = new THREE.CapsuleGeometry(0.142, 0.28, 8, 18);
    this.geoDeltoid = new THREE.SphereGeometry(0.064, 12, 10);
    this.geoCollar = new THREE.TorusGeometry(0.055, 0.011, 8, 16);
    this.geoBadge = new THREE.BoxGeometry(0.06, 0.075, 0.012);
    this.geoNeck = new THREE.CylinderGeometry(0.046, 0.052, 0.1, 12);
    this.geoHead = new THREE.SphereGeometry(0.133, 22, 16);
    // راس بوجوه: نافذة الوش القدّامية (u 0.646..0.854 ، v 0.3115..0.7285) بتتمدد على التكستشر كله
    // رقعة وش كروية: نص-كرة 80° عرض x 81° طول متوسّطة على مقدمة الراس (-z)،
    // الـUV بتاعها 0..1 على الرقعة نفسها فالتكستشر بيتحط مظبوط في النص بدون حساب
    this.geoHeadFace = new THREE.SphereGeometry(
      0.1352, 34, 28,
      Math.PI * 1.5 - 0.83, 1.66,   // عرض 95° (من الأذن للأذن)
      0.50, 1.74                    // من فوق خط الشعر للدقن
    );
    this.geoHair = new THREE.SphereGeometry(0.1372, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.46);
    this.geoEye = new THREE.SphereGeometry(0.0138, 10, 8);
    this.geoNose = new THREE.BoxGeometry(0.028, 0.032, 0.03);
    this.geoBrow = new THREE.BoxGeometry(0.034, 0.008, 0.014);
    this.geoUpperArm = new THREE.CapsuleGeometry(0.046, 0.31, 6, 12);
    this.geoForearm = new THREE.CapsuleGeometry(0.038, 0.4, 6, 12);
    this.geoHand = bevelBox(0.078, 0.048, 0.118, 0.018, 2);
    // ملامح كوميكس + تفاصيل البدلة
    this.geoHairLong = new THREE.CapsuleGeometry(0.105, 0.17, 6, 12);
    this.geoHairSide = new THREE.CapsuleGeometry(0.032, 0.14, 5, 8);
    this.geoSclera = new THREE.SphereGeometry(0.0245, 12, 10);
    this.geoPupil = new THREE.SphereGeometry(0.0125, 10, 8);
    this.geoMouth = new THREE.TorusGeometry(0.041, 0.0078, 6, 14, Math.PI * 0.78);
    this.geoShirtV = new THREE.BoxGeometry(0.074, 0.074, 0.02);
    this.geoTie = new THREE.BoxGeometry(0.04, 0.235, 0.016);
    this.geoLapel = new THREE.BoxGeometry(0.058, 0.2, 0.022);
    // نظارة + لحية + شعر مربوط
    this.geoGlass = new THREE.TorusGeometry(0.0262, 0.0042, 6, 16);
    this.geoTemple = new THREE.BoxGeometry(0.006, 0.006, 0.06);
    this.geoGlassBridge = new THREE.BoxGeometry(0.032, 0.008, 0.009);
    this.geoBeard = new THREE.BoxGeometry(0.152, 0.072, 0.062);
    this.geoStache = new THREE.BoxGeometry(0.07, 0.014, 0.014);
    this.geoTail = new THREE.CapsuleGeometry(0.045, 0.15, 5, 10);
    this.geoBun = new THREE.SphereGeometry(0.058, 12, 10);
    this.geoFace = new THREE.SphereGeometry(0.1352, 24, 20, Math.PI * 1.5 - 0.63, 1.26, 0.70, 1.36);
    this.geoCap = new THREE.SphereGeometry(0.1375, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.46);
    this.geoCapVisor = new THREE.BoxGeometry(0.166, 0.016, 0.076);
  }

  /* ---------------- lights ---------------- */
  addLights() {
    this.scene.add(new THREE.HemisphereLight(0xFFF8EC, 0xD9C7A6, 0.62));
    this.scene.add(new THREE.AmbientLight(0xFFFFFF, 0.16));

    const key = new THREE.DirectionalLight(0xFFF4DF, 2.35);
    key.position.set(17, 26, 15);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    const c = key.shadow.camera;
    c.left = -26; c.right = 26; c.top = 24; c.bottom = -24; c.near = 2; c.far = 90;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    key.shadow.radius = 3;
    this.scene.add(key);
    this.keyLight = key;

    const fill = new THREE.DirectionalLight(0xE3F0F8, 0.55);
    fill.position.set(-18, 15, -12);
    this.scene.add(fill);

    const warm = new THREE.DirectionalLight(0xFFE9C4, 0.35);
    warm.position.set(-6, 10, 20);
    this.scene.add(warm);
  }

  /* ---------------- helpers ---------------- */
  instanced(geo, mat, list, { cast = true, receive = true, parent = null } = {}) {
    if (!list.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
    list.forEach((it, i) => {
      e.set(it.rx || 0, it.ry || 0, it.rz || 0);
      q.setFromEuler(e);
      p.set(it.x || 0, it.y || 0, it.z || 0);
      s.set(it.sx == null ? 1 : it.sx, it.sy == null ? 1 : it.sy, it.sz == null ? 1 : it.sz);
      m.compose(p, q, s);
      im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = cast;
    im.receiveShadow = receive;
    (parent || this.scene).add(im);
    return im;
  }

  floorTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#7C838A'; g.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      const off = row % 2 ? 128 : 0;
      for (let col = -1; col < 3; col++) {
        const x = off + col * 256;
        const shade = 126 + ((row * 31 + col * 47) % 16);
        g.fillStyle = `rgb(${shade - 4},${shade + 1},${shade + 7})`;
        g.fillRect(x + 2, y + 2, 252, 124);
        g.strokeStyle = 'rgba(188,196,204,.55)';
        g.lineWidth = 2;
        g.strokeRect(x + 2, y + 2, 252, 124);
        for (let i = 0; i < 7; i++) {
          g.strokeStyle = `rgba(196,204,212,${0.04 + (i % 3) * 0.03})`;
          g.lineWidth = 1;
          g.beginPath();
          const gy = y + 14 + i * 16;
          g.moveTo(x + 6, gy);
          g.bezierCurveTo(x + 90, gy + 3, x + 160, gy - 3, x + 250, gy + 1);
          g.stroke();
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(7, 5.5);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  /* ---------------- room ---------------- */
  buildRoom() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.d),
      new THREE.MeshStandardMaterial({ map: this.floorTexture(), roughness: 0.48, metalness: 0.02 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.floor = floor;

    const back = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.wallH), this.mat.wallOuter);
    back.position.set(0, ROOM.wallH / 2, -ROOM.d / 2);
    back.receiveShadow = true;
    this.scene.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.d, ROOM.wallH), this.mat.wallOuter);
    left.rotation.y = Math.PI / 2;
    left.position.set(-ROOM.w / 2, ROOM.wallH / 2, 0);
    left.receiveShadow = true;
    this.scene.add(left);
    const right = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.d, ROOM.wallH), this.mat.wallOuter);
    right.rotation.y = -Math.PI / 2;
    right.position.set(ROOM.w / 2, ROOM.wallH / 2, 0);
    right.receiveShadow = true;
    this.scene.add(right);

    // wainscot + baseboards
    this.instanced(new THREE.BoxGeometry(ROOM.w, 1.15, 0.1), this.mat.wallWarm, [{ x: 0, y: 0.58, z: -ROOM.d / 2 + 0.06 }], { cast: false });
    this.instanced(new THREE.BoxGeometry(0.1, 1.15, ROOM.d), this.mat.wallWarm, [
      { x: -ROOM.w / 2 + 0.06, y: 0.58, z: 0 }, { x: ROOM.w / 2 - 0.06, y: 0.58, z: 0 }
    ], { cast: false });
    this.instanced(new THREE.BoxGeometry(ROOM.w, 0.16, 0.18), this.mat.green, [{ x: 0, y: 1.24, z: -ROOM.d / 2 + 0.09 }], { cast: false });
    this.instanced(new THREE.BoxGeometry(0.18, 0.16, ROOM.d), this.mat.green, [
      { x: -ROOM.w / 2 + 0.09, y: 1.24, z: 0 }, { x: ROOM.w / 2 - 0.09, y: 1.24, z: 0 }
    ], { cast: false });

    // entrance: frame + glass double door
    const doorFrame = new THREE.Group();
    const frameMat = this.mat.green;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.34, 0.36), frameMat);
    lintel.position.set(0, 4.3, ROOM.d / 2 - 0.2); lintel.castShadow = true; doorFrame.add(lintel);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.3, 0.36), frameMat);
      post.position.set(s * 2.3, 2.15, ROOM.d / 2 - 0.2); post.castShadow = true; doorFrame.add(post);
    }
    for (const s of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.05, 4.0, 0.06), this.mat.glass);
      leaf.position.set(s * 1.05, 2.0, ROOM.d / 2 - 0.2); doorFrame.add(leaf);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), this.mat.metal);
      handle.position.set(s * 0.16, 2.0, ROOM.d / 2 - 0.26); doorFrame.add(handle);
    }
    this.scene.add(doorFrame);

    this.buildReception();
    this.buildLounge();
    this.buildCoffeeCorner();
    this.buildWallDecor();
    this.buildSideWallArt();
    this.buildWallShelves();
    this.buildPlants();
    this.buildVault();
    this.buildMeetingRoom();
    this.buildNook();
    this.buildCeilingLights();
    this.buildDust();
  }

  buildReception() {
    const g = new THREE.Group();
    const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.08, 1.1), this.mat.green);
    counter.position.y = 0.54; counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
    const top = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.1, 1.35), this.mat.woodLight);
    top.position.y = 1.13; top.castShadow = true; top.receiveShadow = true; g.add(top);
    const kick = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.12, 0.9), this.mat.darkMetal);
    kick.position.set(0, 0.06, -0.05); g.add(kick);
    // brass trim line on the counter face
    const trim = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.05, 1.14), this.mat.accent);
    trim.position.y = 0.95; g.add(trim);
    // desk items
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.05), this.mat.darkMetal);
    mon.position.set(-1.3, 1.44, -0.15); mon.rotation.y = 0.25; mon.castShadow = true; g.add(mon);
    const monFace = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.43), this.mat.screenFace);
    monFace.position.set(-1.3, 1.44, -0.12); monFace.rotation.y = 0.25; g.add(monFace);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), this.mat.metal);
    stand.position.set(-1.3, 1.29, -0.15); g.add(stand);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.34), this.mat.paper);
    paper.position.set(0.6, 1.19, 0.1); paper.rotation.y = -0.2; paper.castShadow = true; g.add(paper);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.11, 12), this.mat.white);
    cup.position.set(1.5, 1.24, 0.05); cup.castShadow = true; g.add(cup);
    const signTex = this.textTexture('الاستقبال', { w: 640, h: 200, bg: '#FBF6EC', color: '#0B3D33', size: 104, weight: 900, family: '"Noto Kufi Arabic", Cairo, sans-serif' });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.81), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, 2.72, -2.52); g.add(sign);
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.95, 0.08), this.mat.woodDark);
    board.position.set(0, 2.72, -2.59); g.add(board);
    g.position.set(19, 0, 0);
    this.scene.add(g);
    this.reception = g;
  }

  buildLounge() {
    // waiting area beside reception: sofa, low table, rug
    const sofa = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.34, 0.95), this.mat.fabric);
    seat.position.y = 0.42; seat.castShadow = true; sofa.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.62, 0.22), this.mat.fabric);
    back.position.set(0, 0.78, 0.36); back.castShadow = true; sofa.add(back);
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.95), this.mat.fabric);
      arm.position.set(sx * 1.2, 0.6, 0); arm.castShadow = true; sofa.add(arm);
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.8), this.mat.woodLight);
      cushion.position.set(sx * 0.55, 0.66, -0.02); cushion.castShadow = true; sofa.add(cushion);
    }
    sofa.position.set(-19.5, 0, 15.5);
    sofa.rotation.y = Math.PI;
    this.scene.add(sofa);

    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xC9B18A, roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(-19.5, 0.014, 13.9); rug.receiveShadow = true;
    this.scene.add(rug);

    const table = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.8), this.mat.woodLight);
    table.position.set(-19.5, 0.44, 14.1); table.castShadow = true; this.scene.add(table);
    this.instanced(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8), this.mat.darkMetal, [
      { x: -8.0, y: 0.21, z: 8.8 }, { x: -6.8, y: 0.21, z: 8.8 },
      { x: -8.0, y: 0.21, z: 9.4 }, { x: -6.8, y: 0.21, z: 9.4 }
    ]);
    this.instanced(new THREE.BoxGeometry(0.3, 0.02, 0.22), this.mat.paper, [
      { x: -7.5, y: 0.5, z: 9.05, ry: 0.3 }, { x: -7.1, y: 0.5, z: 9.2, ry: -0.2 }
    ], { cast: false });
  }

  buildCoffeeCorner() {
    const g = new THREE.Group();
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.92, 0.7), this.mat.woodDark);
    cab.position.y = 0.46; cab.castShadow = true; cab.receiveShadow = true; g.add(cab);
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 0.8), this.mat.woodLight);
    top.position.y = 0.94; top.castShadow = true; g.add(top);
    const machine = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.5), this.mat.darkMetal);
    machine.position.set(-0.9, 1.34, 0); machine.castShadow = true; g.add(machine);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.34), this.mat.metal);
    head.position.set(-0.9, 1.66, 0.08); g.add(head);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.3), this.mat.glass);
    tank.position.set(-0.9, 1.44, 0.28); g.add(tank);
    this.instanced(new THREE.CylinderGeometry(0.05, 0.042, 0.1, 10), this.mat.white, [
      { x: 12.1, y: 1.03, z: 5.4 }, { x: 12.4, y: 1.03, z: 5.5 }, { x: 12.7, y: 1.03, z: 5.35 }
    ]);
    this.instanced(new THREE.BoxGeometry(0.26, 0.02, 0.2), this.mat.paper, [
      { x: 13.4, y: 0.99, z: 5.45, ry: 0.4 }
    ], { cast: false });
    g.position.set(15.8, 0, 14.6);
    g.rotation.y = -Math.PI / 2;
    this.scene.add(g);
  }

  buildWallDecor() {
    // framed pictures on the back wall + a wall clock
    const frames = [];
    const canvases = [];
    const z = -ROOM.d / 2 + 0.1;
    const xs = [-13, -9.6, 12.4, 15.2];
    for (const x of xs) {
      frames.push({ x, y: 4.5, z });
      canvases.push({ x, y: 4.5, z: z + 0.06 });
    }
    this.instanced(new THREE.BoxGeometry(2.4, 1.7, 0.1), this.mat.woodDark, frames);
    this.instanced(new THREE.PlaneGeometry(2.1, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xF6EFDD, roughness: 0.9 }), canvases, { cast: false });
    // abstract shapes inside the frames
    const shapes = [];
    xs.forEach((x, i) => {
      shapes.push({ x: x - 0.4, y: 4.7, z: z + 0.08, sx: 0.7 + i * 0.1, sy: 0.9, sz: 1 });
      shapes.push({ x: x + 0.45, y: 4.25, z: z + 0.08, sx: 0.5, sy: 0.55, sz: 1 });
    });
    this.instanced(new THREE.CircleGeometry(0.45, 20),
      new THREE.MeshStandardMaterial({ color: 0x0B3D33, roughness: 0.85 }), shapes.filter((_, i) => i % 2 === 0), { cast: false });
    this.instanced(new THREE.CircleGeometry(0.38, 20),
      new THREE.MeshStandardMaterial({ color: 0xA9811A, roughness: 0.85 }), shapes.filter((_, i) => i % 2 === 1), { cast: false });

    // clock above the board
    const clock = new THREE.Group();
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 24), this.mat.white);
    face.rotation.x = Math.PI / 2; clock.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.048, 16, 64), this.mat.accent);
    clock.add(rim);
    const handHour = new THREE.Group();
    const hh = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.26, 0.018), this.mat.darkMetal);
    hh.position.set(0, 0.13, 0.05); handHour.add(hh); clock.add(handHour);
    const handMin = new THREE.Group();
    const mm = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.4, 0.016), this.mat.darkMetal);
    mm.position.set(0, 0.2, 0.06); handMin.add(mm); clock.add(handMin);
    const handSec = new THREE.Group();
    const ss = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.42, 0.014),
      new THREE.MeshStandardMaterial({ color: 0x8C2F39, roughness: 0.6 }));
    ss.position.set(0, 0.21, 0.07); handSec.add(ss); clock.add(handSec);
    // علامات الساعة
    const ticks = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ticks.push({ x: Math.sin(a) * 0.4, y: Math.cos(a) * 0.4, z: 0.045, rz: -a, sx: i % 3 === 0 ? 1.4 : 0.9, sy: i % 3 === 0 ? 1.4 : 0.9 });
    }
    const tickMesh = this.instanced(new THREE.BoxGeometry(0.028, 0.075, 0.012), this.mat.darkMetal, ticks, { cast: false });
    tickMesh.position.set(8.6, 5.6, -ROOM.d / 2 + 0.12);
    this.clockHands = { hour: handHour, min: handMin, sec: handSec };
    clock.position.set(8.6, 5.6, -ROOM.d / 2 + 0.12);
    this.scene.add(clock);
  }

  buildSideWallArt() {
    // لوحات على الحيطة الشمال واليمين
    const frames = [], canvases = [];
    const spots = [
      { x: -ROOM.w / 2 + 0.12, z: -3.4, ry: Math.PI / 2 },
      { x: -ROOM.w / 2 + 0.12, z: 3.6, ry: Math.PI / 2 },
      { x: ROOM.w / 2 - 0.12, z: -1.2, ry: -Math.PI / 2 },
      { x: ROOM.w / 2 - 0.12, z: 2.6, ry: -Math.PI / 2 }
    ];
    for (const sp of spots) {
      frames.push({ x: sp.x, y: 4.3, z: sp.z, ry: sp.ry });
      canvases.push({ x: sp.x + (sp.ry > 0 ? 0.06 : -0.06), y: 4.3, z: sp.z, ry: sp.ry });
    }
    this.instanced(new THREE.BoxGeometry(1.7, 1.2, 0.09), this.mat.woodDark, frames);
    this.instanced(new THREE.PlaneGeometry(1.45, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xF6EFDD, roughness: 0.9 }), canvases, { cast: false });
    const shapes = spots.map((sp, i) => ({
      x: sp.x + (sp.ry > 0 ? 0.1 : -0.1), y: 4.3, z: sp.z, ry: sp.ry,
      sx: 0.8, sy: 0.8, sz: 1, color: [0x0B3D33, 0xA9811A, 0x5B3F8C, 0x1F6B4A][i % 4]
    }));
    for (const sh of shapes) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.36, 18),
        new THREE.MeshStandardMaterial({ color: sh.color, roughness: 0.85 }));
      m.position.set(sh.x, sh.y, sh.z); m.rotation.y = sh.ry;
      this.scene.add(m);
    }
  }

  buildWallShelves() {
    const z0 = -ROOM.d / 2 + 0.16;
    const boards = [], books = [];
    const cols = [0x0B3D33, 0xA9811A, 0x8C2F39, 0x1F6B4A, 0x5B3F8C, 0xC9741F, 0xE8DFC8, 0x33495B];
    const units = [{ x: -5.6, w: 2.6 }, { x: 4.4, w: 2.6 }];
    for (const u of units) {
      for (let lvl = 0; lvl < 2; lvl++) {
        const y = 3.05 + lvl * 0.62;
        boards.push({ x: u.x, y, z: z0 + 0.02 });
        // كتب على الرف
        let bx = u.x - u.w / 2 + 0.12;
        while (bx < u.x + u.w / 2 - 0.16) {
          const bw = 0.055 + Math.random() * 0.05;
          const bh = 0.3 + Math.random() * 0.1;
          books.push({
            x: bx, y: y + 0.03 + bh / 2, z: z0 + 0.16, ry: 0, rz: Math.random() < 0.12 ? 0.12 : 0,
            sx: bw / 0.06, sy: bh / 0.34, sz: 1,
            color: cols[Math.floor(Math.random() * cols.length)]
          });
          bx += bw + 0.008;
        }
      }
      // جوانب الرف
      for (const sx of [-1, 1]) boards.push({ x: u.x + sx * (u.w / 2), y: 3.34, z: z0 + 0.16, sx: 0.06, sy: 4.4, sz: 1 });
    }
    this.instanced(new THREE.BoxGeometry(2.6, 0.05, 0.34), this.mat.wood, boards.filter(b => !b.sx));
    this.instanced(new THREE.BoxGeometry(0.05, 1.35, 0.34), this.mat.wood, boards.filter(b => b.sx));
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.34, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.85 }), books.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const col = new THREE.Color();
    books.forEach((b, i) => {
      e.set(0, b.ry || 0, b.rz || 0); q.setFromEuler(e);
      v.set(b.x, b.y, b.z); sc.set(b.sx, b.sy, b.sz);
      m.compose(v, q, sc); im.setMatrixAt(i, m);
      im.setColorAt(i, col.set(b.color));
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = true; im.receiveShadow = true;
    this.scene.add(im);
  }

  buildPlants() {
    const spots = [[-1.4, 16.8], [3.8, 16.6], [-22.4, -11], [-22.4, 6.5], [15.2, 11.2], [14.6, -1.5]];
    const pots = [], soils = [], trunks = [], leaves = [];
    for (const [x, z] of spots) {
      pots.push({ x, y: 0.34, z });
      soils.push({ x, y: 0.62, z });
      trunks.push({ x, y: 0.95, z });
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + x;
        const r = 0.18 + (i % 3) * 0.12;
        const tilt = 0.5 + (i % 4) * 0.16;
        leaves.push({
          x: x + Math.cos(a) * r, y: 1.2 + (i % 4) * 0.22, z: z + Math.sin(a) * r,
          rx: Math.cos(a) * tilt, rz: -Math.sin(a) * tilt,
          sx: 0.75, sy: 0.3, sz: 1.5
        });
      }
    }
    this.instanced(new THREE.CylinderGeometry(0.34, 0.26, 0.66, 14), this.mat.pot, pots);
    this.instanced(new THREE.CylinderGeometry(0.31, 0.31, 0.04, 14), this.mat.soil, soils, { cast: false });
    this.instanced(new THREE.CylinderGeometry(0.055, 0.07, 0.7, 8), this.mat.woodDark, trunks);
    this.instanced(new THREE.SphereGeometry(0.34, 10, 8), this.mat.leaf, leaves);
    const leaves2 = leaves.map((l, i) => ({ ...l, y: l.y + 0.16, sx: 0.6, sy: 0.26, sz: 1.15 }));
    this.instanced(new THREE.SphereGeometry(0.34, 10, 8), this.mat.leafDark, leaves2);
  }

  buildVault() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.7, 1.2), this.mat.green);
    body.position.y = 0.85; body.castShadow = true; body.receiveShadow = true; g.add(body);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.26, 0.08), this.mat.accent);
    door.position.set(0, 0.95, 0.62); door.castShadow = true; g.add(door);
    const dial = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 10, 22), this.mat.metal);
    dial.position.set(0, 0.95, 0.69); g.add(dial);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), this.mat.metal);
    handle.rotation.z = Math.PI / 2; handle.position.set(0, 0.52, 0.69); g.add(handle);
    const label = this.labelSprite('الحسابات', '#A9811A');
    label.position.set(0, 2.5, 0);
    label.scale.set(2.4, 0.63, 1);
    g.add(label);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.0, 1.6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.y = 1; hit.userData.vault = true;
    g.add(hit);
    this.pickables.push(hit);
    g.position.set(19.6, 0, 8.2);
    this.scene.add(g);
    this.vaultPos = g.position.clone();
  }

  buildMeetingRoom() {
    const room = new THREE.Group();
    const x0 = 14.5, x1 = 23, z0 = -16.5, z1 = -9;
    const w = x1 - x0, d = z1 - z0;
    const cx = x0 + w / 2, cz = z0 + d / 2;

    const panel1 = new THREE.Mesh(new THREE.PlaneGeometry(d, 3.6), this.mat.glass);
    panel1.rotation.y = Math.PI / 2; panel1.position.set(x0, 1.8, cz); room.add(panel1);
    const panel2 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.56, 3.6), this.mat.glass);
    panel2.position.set(x0 + w * 0.27, 1.8, z1); room.add(panel2);
    const panel3 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.44, 3.6), this.mat.glass);
    panel3.position.set(x0 + w * 0.77, 1.8, z1); room.add(panel3);

    const posts = [[x0, z1], [x0, z0], [x1, z1], [x1, z0], [x0 + w * 0.54, z1]];
    this.instanced(new THREE.BoxGeometry(0.14, 3.7, 0.14), this.mat.darkMetal,
      posts.map(([px, pz]) => ({ x: px, y: 1.85, z: pz })));
    this.instanced(new THREE.BoxGeometry(w, 0.12, 0.12), this.mat.darkMetal, [
      { x: cx, y: 3.66, z: z1 }, { x: x0, y: 3.66, z: cz }
    ]);

    const mrug = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.6),
      new THREE.MeshStandardMaterial({ color: 0xB8C9BE, roughness: 1 }));
    mrug.rotation.x = -Math.PI / 2; mrug.position.set(cx, 0.013, cz + 0.4); mrug.receiveShadow = true;
    room.add(mrug);
    const table = new THREE.Mesh(new THREE.BoxGeometry(6, 0.12, 2.3), this.mat.woodLight);
    table.position.set(cx, 0.76, cz + 0.4); table.castShadow = true; table.receiveShadow = true; room.add(table);
    this.instanced(new THREE.CylinderGeometry(0.11, 0.11, 0.74, 10), this.mat.darkMetal, [
      { x: cx - 2.4, y: 0.37, z: cz - 0.4 }, { x: cx + 2.4, y: 0.37, z: cz - 0.4 },
      { x: cx - 2.4, y: 0.37, z: cz + 1.2 }, { x: cx + 2.4, y: 0.37, z: cz + 1.2 }
    ]);
    // papers + cups on the table
    this.instanced(new THREE.BoxGeometry(0.3, 0.01, 0.22), this.mat.paper, [
      { x: cx - 1.6, y: 0.83, z: cz + 0.3, ry: 0.2 }, { x: cx + 0.6, y: 0.83, z: cz + 0.6, ry: -0.3 },
      { x: cx + 1.9, y: 0.83, z: cz + 0.2, ry: 0.1 }
    ], { cast: false });
    this.instanced(new THREE.CylinderGeometry(0.055, 0.048, 0.1, 10), this.mat.white, [
      { x: cx - 0.6, y: 0.87, z: cz + 0.9 }, { x: cx + 1.2, y: 0.87, z: cz + 1.1 }
    ]);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9),
      new THREE.MeshBasicMaterial({ map: this.textTexture('اجتماع الفريق', { w: 680, h: 380, bg: '#0B3D33', color: '#ffffff', size: 84, weight: 700, family: 'Cairo, sans-serif' }) }));
    screen.position.set(cx, 2.5, z0 + 0.15);
    room.add(screen);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.05, 0.1), this.mat.darkMetal);
    bezel.position.set(cx, 2.5, z0 + 0.08); room.add(bezel);

    this.addMeetingPlant(x1 - 0.9, z0 + 1.0);
    this.addMeetingPlant(x0 + 0.9, z1 - 0.9);
    const label = this.labelSprite('غرفة الاجتماعات', '#5B3F8C');
    label.position.set(cx, 4.5, cz);
    room.add(label);
    this.scene.add(room);
    this.meeting = { x0, x1, z0, z1, center: new THREE.Vector3(cx, 0, cz) };
    this.meetingSeats = [];
    for (let i = 0; i < 3; i++) {
      for (const side of [-1, 1]) {
        this.meetingSeats.push({ x: cx - 2 + i * 2, z: cz + 0.4 + side * 1.75, ry: side > 0 ? 0 : Math.PI });
      }
    }
  }

  addMeetingPlant(x, z) {
    this.instanced(new THREE.CylinderGeometry(0.26, 0.2, 0.5, 12), this.mat.pot, [{ x, y: 0.25, z }]);
    this.instanced(new THREE.CylinderGeometry(0.045, 0.06, 0.5, 8), this.mat.woodDark, [{ x, y: 0.72, z }]);
    const leaves = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + x;
      leaves.push({ x: x + Math.cos(a) * 0.16, y: 0.92 + (i % 3) * 0.18, z: z + Math.sin(a) * 0.16, rx: Math.cos(a) * 0.55, rz: -Math.sin(a) * 0.55, sx: 0.7, sy: 0.26, sz: 1.3 });
    }
    this.instanced(new THREE.SphereGeometry(0.28, 10, 8), this.mat.leaf, leaves);
  }

  buildNook() {
    // ركن جلوس صغير في المساحة الفاضية جانب قاعة الاجتماعات
    const g = new THREE.Group();
    g.position.set(19.6, 0, 4.6);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.2),
      new THREE.MeshStandardMaterial({ color: 0xC9B79A, roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.y = 0.014; rug.receiveShadow = true; g.add(rug);
    const rug2 = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xDCCDB2, roughness: 1 }));
    rug2.rotation.x = -Math.PI / 2; rug2.position.y = 0.02; rug2.receiveShadow = true; g.add(rug2);

    const armchair = (x, z, ry) => {
      const c = new THREE.Group();
      c.position.set(x, 0, z); c.rotation.y = ry;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.42, 0.92), this.mat.fabric);
      seat.position.y = 0.24; seat.castShadow = true; seat.receiveShadow = true; c.add(seat);
      const cush = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.8), this.mat.fabricDark);
      cush.position.y = 0.5; cush.castShadow = true; c.add(cush);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.62, 0.16), this.mat.fabric);
      back.position.set(0, 0.66, -0.4); back.rotation.x = -0.1; back.castShadow = true; c.add(back);
      for (const sx of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.86), this.mat.fabricDark);
        arm.position.set(sx * 0.52, 0.56, 0); arm.castShadow = true; c.add(arm);
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.16, 8), this.mat.woodDark);
        leg.position.set(sx * 0.4, 0.08, sz * 0.34); leg.castShadow = true; c.add(leg);
      }
      g.add(c);
    };
    armchair(-1.5, 0.2, 0.35);
    armchair(1.5, 0.2, -0.35);

    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 26), this.mat.woodLight);
    table.position.set(0, 0.42, 0.2); table.castShadow = true; table.receiveShadow = true; g.add(table);
    const tleg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.4, 12), this.mat.darkMetal);
    tleg.position.set(0, 0.2, 0.2); tleg.castShadow = true; g.add(tleg);
    for (let i = 0; i < 2; i++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.09, 10), this.mat.white);
      cup.position.set(-0.2 + i * 0.32, 0.5, 0.05 + i * 0.18); cup.castShadow = true; g.add(cup);
    }
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.22), this.mat.sheet);
    mag.position.set(0.1, 0.47, 0.35); mag.rotation.y = 0.3; g.add(mag);

    const plant = new THREE.Group();
    plant.position.set(2.3, 0, -1.3);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 14), this.mat.pot);
    pot.position.y = 0.21; pot.castShadow = true; plant.add(pot);
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 6), i % 2 ? this.mat.leaf : this.mat.leafDark);
      leaf.position.set(Math.cos(i) * 0.1, 0.62 + (i % 3) * 0.12, Math.sin(i) * 0.1);
      leaf.rotation.z = Math.cos(i) * 0.3; leaf.rotation.x = Math.sin(i) * 0.3;
      leaf.castShadow = true; plant.add(leaf);
    }
    g.add(plant);
    this.scene.add(g);
  }

  buildCeilingLights() {
    const list = [];
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) list.push({ x: i * 16, y: ROOM.wallH - 0.35, z: j * 11, rx: Math.PI / 2 });
    }
    this.instanced(new THREE.PlaneGeometry(4.6, 4.6),
      new THREE.MeshStandardMaterial({ color: 0xFFFDF2, emissive: 0xFFF6DF, emissiveIntensity: 0.55, roughness: 0.6 }),
      list, { cast: false, receive: false });
  }

  /* ---------------- textures / sprites ---------------- */
  textTexture(text, { w = 512, h = 160, bg = 'rgba(255,255,255,.94)', color = '#1f2a3a', size = 64, weight = 700, family = 'Cairo, sans-serif', radius = 26, border = '#e8dcc2' } = {}) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    if (bg) {
      g.fillStyle = bg;
      const r = radius;
      g.beginPath();
      g.moveTo(r, 0); g.lineTo(w - r, 0); g.quadraticCurveTo(w, 0, w, r);
      g.lineTo(w, h - r); g.quadraticCurveTo(w, h, w - r, h);
      g.lineTo(r, h); g.quadraticCurveTo(0, h, 0, h - r);
      g.lineTo(0, r); g.quadraticCurveTo(0, 0, r, 0);
      g.closePath(); g.fill();
      if (border) { g.strokeStyle = border; g.lineWidth = 6; g.stroke(); }
    }
    g.fillStyle = color;
    g.direction = 'rtl';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const maxW = w - 60;
    let fs = size;
    for (; fs > 14; fs -= 3) {
      g.font = weight + ' ' + fs + 'px ' + family;
      if (g.measureText(text).width <= maxW) break;
    }
    g.fillText(text, w / 2, h / 2 + 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  labelSprite(text, color = '#0e7490') {
    const tex = this.textTexture(text, {
      w: 768, h: 200, bg: 'rgba(255,255,255,.97)', color, size: 96, weight: 800, family: '"Noto Kufi Arabic", Cairo, sans-serif'
    });
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(3.1, 0.81, 1);
    sp.renderOrder = 5;
    return sp;
  }

  shortRole(member) {
    const u = member.uniform || '';
    if (member.id === 'mem-owner') return 'المدير العام';
    if (member.id === 'mem-reception') return 'سكرتارية';
    if (u === 'guard') return 'الأمن';
    if (u === 'cleaner') return 'النظافة';
    if (u === 'buffet') return 'البوفيه';
    if (member.kind === 'client') return 'عميل';
    if (member.id === 'mem-vault') return 'محاسب';
    const map = {
      'dept-1': 'الإدارة', 'dept-2': 'التشغيل', 'dept-3': 'الإنتاج والطباعة',
      'dept-4': 'التسويق والمبيعات', 'dept-5': 'خدمة العملاء', 'dept-6': 'الطباعة',
      'dept-7': 'المخزن', 'dept-8': 'محاسب', 'dept-9': 'الموارد البشرية', 'dept-10': 'الجودة'
    };
    return map[member.deptId] || 'فريق العمل';
  }

  fitFont(g, text, weight, base, maxW) {
    let px = base;
    for (;;) {
      g.font = weight + ' ' + px + 'px "Noto Kufi Arabic", Cairo, sans-serif';
      if (g.measureText(text).width <= maxW || px <= 34) return px;
      px -= 4;
    }
  }

  nameRoleSprite(name, role, color = '#0e7490') {
    const W = 900, H = 240;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.clearRect(0, 0, W, H);
    const r = 34;
    g.fillStyle = 'rgba(255,255,255,.97)';
    g.beginPath();
    g.moveTo(r, 0); g.lineTo(W - r, 0); g.quadraticCurveTo(W, 0, W, r);
    g.lineTo(W, H - r); g.quadraticCurveTo(W, H, W - r, H);
    g.lineTo(r, H); g.quadraticCurveTo(0, H, 0, H - r);
    g.lineTo(0, r); g.quadraticCurveTo(0, 0, r, 0);
    g.closePath(); g.fill();
    g.strokeStyle = color; g.lineWidth = 6; g.stroke();
    g.direction = 'rtl'; g.textAlign = 'center';
    g.fillStyle = '#12232b';
    this.fitFont(g, name, '800', 112, W - 90);
    g.fillText(name, W / 2, 110);
    g.fillStyle = color;
    this.fitFont(g, role, '700', 72, W - 110);
    g.fillText(role, W / 2, 200);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(2.0, 0.667, 1);
    sp.renderOrder = 999;
    return sp;
  }

  buildBoard() {
    const c = document.createElement('canvas');
    c.width = 1400; c.height = 700;
    this.boardCanvas = c;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.boardTexture = tex;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(12.4, 6.2, 0.16), this.mat.woodDark);
    frame.position.set(-0.5, 4.6, -ROOM.d / 2 + 0.12);
    frame.castShadow = true;
    this.scene.add(frame);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 5.6),
      new THREE.MeshBasicMaterial({ map: tex }));
    board.position.set(-0.5, 4.6, -ROOM.d / 2 + 0.21);
    this.scene.add(board);
    this.boardMesh = board;
  }

  drawBoard() {
    const g = this.boardCanvas.getContext('2d');
    const W = this.boardCanvas.width, H = this.boardCanvas.height;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#fffdf5'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#0a5a70';
    g.font = '900 54px "Noto Kufi Arabic", Cairo, sans-serif';
    g.direction = 'rtl'; g.textAlign = 'right';
    g.fillText('لوحة المهام', W - 40, 70);
    const tasks = (this.state && this.state.tasks) || [];
    const cols = ['new', 'doing', 'review', 'done'];
    const cw = (W - 80) / 4;
    cols.forEach((st, i) => {
      const x = W - 40 - cw * (i + 1);
      const list = tasks.filter(t => t.status === st);
      g.fillStyle = STATUS_COLORS[st];
      g.fillRect(x + 8, 100, cw - 16, 58);
      g.fillStyle = '#fff';
      g.font = '800 30px Cairo, sans-serif';
      g.textAlign = 'right';
      g.fillText(STATUS_LABELS[st] + ' · ' + list.length, x + cw - 22, 139);
      list.slice(0, 6).forEach((t, j) => {
        const y = 180 + j * 78;
        g.fillStyle = '#ffffff';
        g.strokeStyle = '#e8dcc2';
        g.lineWidth = 3;
        g.beginPath(); g.roundRect(x + 8, y, cw - 16, 66, 14); g.fill(); g.stroke();
        g.fillStyle = '#1f2a3a';
        g.font = '700 26px Cairo, sans-serif';
        g.textAlign = 'right';
        const title = (t.title || '').length > 30 ? t.title.slice(0, 30) + '…' : t.title;
        g.fillText(title, x + cw - 22, y + 30);
        g.fillStyle = '#5b6878';
        g.font = '600 22px Cairo, sans-serif';
        const who = this.memberName(t.ownerId);
        g.fillText(who + (t.due ? ' · ' + t.due : ''), x + cw - 22, y + 56);
      });
      if (list.length > 6) {
        g.fillStyle = '#9aa5b1'; g.font = '600 22px Cairo, sans-serif';
        g.fillText('+' + (list.length - 6) + ' مهام تانية', x + cw - 22, 180 + 6 * 78 + 20);
      }
    });
    this.boardTexture.needsUpdate = true;
  }

  memberName(id) {
    const m = (this.state?.members || []).find(x => x.id === id);
    return m ? m.name : 'غير مسند';
  }

  /* ---------------- شاشات تلفزيون الغرف (تكستشر واحد مشترك) ---------------- */
  tvAtlas(depts) {
    const cols = 4, rows = 2, TW = 256, TH = 256;
    const cv = document.createElement('canvas');
    cv.width = cols * TW; cv.height = rows * TH;
    const g = cv.getContext('2d');
    g.fillStyle = '#0b1f1a'; g.fillRect(0, 0, cv.width, cv.height);
    const members = this.state?.members || [];
    const tasks = this.state?.tasks || [];
    depts.forEach((dept, i) => {
      const cx = (i % cols) * TW, cy = Math.floor(i / cols) * TH;
      const col = dept.color || '#0e7490';
      g.fillStyle = '#0d2b24'; g.fillRect(cx, cy, TW, TH);
      g.fillStyle = col; g.fillRect(cx, cy, TW, 46);
      g.fillStyle = '#ffffff'; g.textAlign = 'right'; g.direction = 'rtl';
      g.font = '800 23px Cairo, Tahoma, sans-serif';
      const nm = (dept.name || '').length > 15 ? dept.name.slice(0, 15) + '…' : (dept.name || '');
      g.fillText(nm, cx + TW - 12, cy + 31);
      const mine = tasks.filter(t => t.deptId === dept.id);
      const open = mine.filter(t => t.status !== 'done').length;
      const done = mine.filter(t => t.status === 'done').length;
      const team = members.filter(m => m.deptId === dept.id).length;
      const pct = mine.length ? Math.round(done / mine.length * 100) : 0;
      g.fillStyle = '#eaf5ef'; g.font = '900 44px Cairo, Tahoma, sans-serif';
      g.fillText(String(open), cx + TW - 14, cy + 104);
      g.fillStyle = '#9fc4b5'; g.font = '600 17px Cairo, Tahoma, sans-serif';
      g.fillText('مهام مفتوحة', cx + TW - 14, cy + 128);
      g.fillStyle = '#eaf5ef'; g.font = '900 34px Cairo, Tahoma, sans-serif';
      g.textAlign = 'left';
      g.fillText(pct + '%', cx + 14, cy + 104);
      g.fillStyle = '#9fc4b5'; g.font = '600 17px Cairo, Tahoma, sans-serif';
      g.fillText('إنجاز', cx + 14, cy + 128);
      // progress bar
      g.fillStyle = '#1c3b31'; g.fillRect(cx + 14, cy + 140, TW - 28, 10);
      g.fillStyle = col; g.fillRect(cx + 14 + (TW - 28) * (1 - pct / 100), cy + 140, (TW - 28) * pct / 100, 10);
      g.textAlign = 'right';
      g.fillStyle = '#cfe3da'; g.font = '600 19px Cairo, Tahoma, sans-serif';
      g.fillText('الفريق: ' + team + ' أعضاء', cx + TW - 14, cy + 178);
      g.fillText('مهام منجزة: ' + done, cx + TW - 14, cy + 205);
      g.fillStyle = '#7ea595'; g.font = '600 15px Cairo, Tahoma, sans-serif';
      g.fillText('الريان للخدمات التعليمية', cx + TW - 14, cy + 238);
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 2;
    return { tex, cols, rows };
  }

  tvScreenMesh(atlas, i, w = 2.7, h = 1.52) {
    const geo = new THREE.PlaneGeometry(w, h);
    const u0 = (i % atlas.cols) / atlas.cols;
    const v0 = 1 - (Math.floor(i / atlas.cols) + 1) / atlas.rows;
    const du = 1 / atlas.cols, dv = 1 / atlas.rows;
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * du, v0 + uv.getY(k) * dv);
    uv.needsUpdate = true;
    if (!this.tvMat) this.tvMat = new THREE.MeshBasicMaterial({ map: atlas.tex, toneMapped: false });
    return new THREE.Mesh(geo, this.tvMat);
  }

  buildRoomTV(grp, dept, i, atlas) {
    const side = dept.type === 'store';   // غرفة الحسابات: الشاشة على الحيطة الجانبية
    const px = side ? 4.8 : 0;
    const pz = side ? -1.0 : -3.88;
    const frame = new THREE.Mesh(
      side ? new THREE.BoxGeometry(0.1, 1.76, 2.94) : new THREE.BoxGeometry(2.94, 1.76, 0.1),
      this.mat.darkMetal);
    frame.position.set(px + (side ? 0.05 : 0), 2.35, pz + (side ? 0 : -0.05));
    frame.castShadow = true;
    grp.add(frame);
    const scr = this.tvScreenMesh(atlas, i);
    scr.position.set(px + (side ? -0.005 : 0), 2.35, pz + (side ? 0 : 0.005));
    scr.rotation.y = side ? -Math.PI / 2 : 0;
    grp.add(scr);
  }

  /* ---------------- ركن جلوس داخل كل غرفة (instanced) ---------------- */
  roomNook(nk, slot) {
    const ox = slot.x + 3.5, oz = slot.z + 2.3, ry = -Math.PI / 2;
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const put = (arr, dx, y, dz, sx, sy, sz, rx) => {
      arr.push({ x: ox + dx * cs + dz * sn, y, z: oz - dx * sn + dz * cs, ry, sx, sy, sz, rx: rx || 0 });
    };
    put(nk.seat, 0, 0.34, 0, 1.75, 0.34, 0.72);
    put(nk.back, 0, 0.66, -0.32, 1.75, 0.62, 0.16);
    put(nk.arm, 0.87, 0.5, 0, 0.16, 0.5, 0.72);
    put(nk.arm, -0.87, 0.5, 0, 0.16, 0.5, 0.72);
    put(nk.top, 0, 0.42, 1.15, 1, 1, 1);
    put(nk.leg, 0, 0.21, 1.15, 1, 1, 1);
    put(nk.rug, 0, 0.014, 0.55, 2.5, 2.1, 1, -Math.PI / 2);
    nk.rug[nk.rug.length - 1].ry = 0;   // الأرضية المسطحة: دوران Y مش مطلوب
  }

  /* ---------------- غرفة الحسابات: خزنة مدمجة + أمين خزنة ---------------- */
  buildVaultRoom(grp) {
    // خزنة حديد مدمجة في الحيطة الشمال (جوه الحيطة نفسها)
    const safe = new THREE.Group();
    safe.position.set(-4.78, 0, -0.7);
    safe.rotation.y = Math.PI / 2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.3, 0.42), this.mat.darkMetal);
    body.position.set(0, 1.15, 0.1); body.castShadow = true; body.receiveShadow = true; safe.add(body);
    const door = new THREE.Mesh(bevelBox(1.78, 1.96, 0.12, 0.03), this.mat.metal);
    door.position.set(0, 1.15, 0.32); door.castShadow = true; safe.add(door);
    const dial = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.042, 10, 22), this.mat.accent);
    dial.position.set(0.42, 1.38, 0.39); safe.add(dial);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10), this.mat.darkMetal);
    knob.rotation.x = Math.PI / 2; knob.position.set(0.42, 1.38, 0.41); safe.add(knob);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8), this.mat.accent);
    handle.position.set(-0.32, 1.2, 0.4); safe.add(handle);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.05), this.mat.darkMetal);
    pad.position.set(-0.62, 1.5, 0.39); safe.add(pad);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x2FBF7F, emissive: 0x1F8F5F, emissiveIntensity: 1.6, roughness: 0.4 }));
    led.position.set(-0.62, 1.72, 0.4); safe.add(led);
    // فتحة/عتلة أرضية + إضاءة فوق الحسابات
    const lampBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xFFF3D6, emissive: 0xFFE7B0, emissiveIntensity: 1.1, roughness: 0.6 }));
    lampBar.position.set(0, 2.42, 0.3); safe.add(lampBar);
    const vlab = this.labelSprite('الحسابات', '#A9811A');
    vlab.position.set(0, 2.78, 0.26);
    vlab.scale.set(1.9, 0.5, 1);
    safe.add(vlab);
    grp.add(safe);

    // مكتب أمين الحسابات + كرسي + كمبيوتر + درج فلوس + دفتر إيرادات
    const desk = new THREE.Group();
    desk.position.set(-3.25, 0, 1.9);
    const top = new THREE.Mesh(bevelBox(0.78, 0.07, 2.05, 0.02), this.mat.woodLight);
    top.position.y = 0.76; top.castShadow = true; top.receiveShadow = true; desk.add(top);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 1.9), this.mat.wood);
    panel.position.set(-0.34, 0.4, 0); panel.castShadow = true; desk.add(panel);
    const modesty = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.5, 0.05), this.mat.wood);
    modesty.position.set(0, 0.5, -0.98); desk.add(modesty);
    const drawerBox = new THREE.Mesh(bevelBox(0.5, 0.2, 0.46, 0.015), this.mat.darkMetal);
    drawerBox.position.set(-0.05, 0.87, 0.62); drawerBox.castShadow = true; desk.add(drawerBox);
    const drawerFace = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.04), this.mat.metal);
    drawerFace.position.set(-0.05, 0.87, 0.86); desk.add(drawerFace);
    const ledger = new THREE.Mesh(bevelBox(0.34, 0.05, 0.46, 0.012), this.mat.sheet);
    ledger.position.set(0.06, 0.82, 0.1); ledger.rotation.y = 0.12; ledger.castShadow = true; desk.add(ledger);
    const ledgerTop = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.4), this.mat.green);
    ledgerTop.position.set(0.06, 0.85, 0.1); ledgerTop.rotation.y = 0.12; desk.add(ledgerTop);
    const mon = new THREE.Mesh(bevelBox(0.62, 0.4, 0.05, 0.012), this.mat.darkMetal);
    mon.position.set(-0.2, 1.18, -0.5); mon.rotation.y = -Math.PI / 2; mon.castShadow = true; desk.add(mon);
    const monFace = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.34), this.mat.screenFace);
    monFace.position.set(-0.23, 1.18, -0.5); monFace.rotation.y = -Math.PI / 2; desk.add(monFace);
    const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.16, 10), this.mat.metal);
    monStand.position.set(-0.2, 0.87, -0.5); desk.add(monStand);
    const keyb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.16), this.mat.darkMetal);
    keyb.position.set(0.02, 0.8, -0.5); desk.add(keyb);
    grp.add(desk);

    // كرسي أمين الحسابات
    const ch = new THREE.Group();
    ch.position.set(-2.35, 0, 1.9); ch.rotation.y = -Math.PI / 2;
    const cs = new THREE.Mesh(bevelBox(0.52, 0.08, 0.5, 0.028), this.mat.fabricDark);
    cs.position.y = 0.47; cs.castShadow = true; ch.add(cs);
    const cb = new THREE.Mesh(bevelBox(0.46, 0.5, 0.07, 0.026), this.mat.fabricDark);
    cb.position.set(0, 0.8, 0.26); cb.castShadow = true; ch.add(cb);
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8), this.mat.metal);
    cp.position.y = 0.24; ch.add(cp);
    grp.add(ch);

  }

  /* ---------------- departments: workstations ---------------- */
  deptSlots(n) {
    // شبكة غرف منفصلة: 3 أعمدة × 3 صفوف، بينها ممرات واضحة
    const xs = [-16, -3.5, 9];
    const zs = [-19, -9.5, 0, 9.5];
    const out = [];
    for (let zi = 0; zi < zs.length && out.length < n; zi++) {
      for (let xi = 0; xi < xs.length && out.length < n; xi++) out.push({ x: xs[xi], z: zs[zi] });
    }
    return out;
  }

  buildDepartments() {
    for (const g of this.deptGroups.values()) this.scene.remove(g);
    this.deptGroups.clear();
    this.pickables = this.pickables.filter(p => !p.userData.deptId);
    for (const im of (this.deptInstanced || [])) this.scene.remove(im);
    this.deptInstanced = [];

    const depts = this.state?.departments || [];
    const members = this.state?.members || [];
    const slots = this.deptSlots(depts.length);

    const T = { top: [], leg: [], modesty: [], pedestal: [], drawer: [], tray: [], mat: [], monBody: [], monFace: [], monStand: [], keyb: [], mouse: [], paper: [], cup: [], lampShade: [] };
    const C = { seat: [], back: [], post: [], arm: [], caster: [] };
    const seats = [];
    const seatsByDept = new Map();

    const addStation = (wx, wz, ry = 0) => {
      const cos = Math.cos(ry), sin = Math.sin(ry);
      const rot = (dx, dz) => ({ x: wx + dx * cos - dz * sin, z: wz + dx * sin + dz * cos });
      const put = (arr, dx, y, dz, extra = {}) => {
        const p = rot(dx, dz);
        arr.push({ x: p.x, y, z: p.z, ry, ...extra });
      };
      put(T.top, 0, 0.75, 0);
      put(T.leg, -1.02, 0.36, 0); put(T.leg, 1.02, 0.36, 0);
      put(T.pedestal, 0.72, 0.3, -0.06);
      put(T.tray, 0, 0.6, -0.02);
      put(T.mat, 0, 0.757, -0.18);
      put(T.drawer, 0.72, 0.42, 0.37); put(T.drawer, 0.72, 0.22, 0.37);
      put(T.modesty, 0, 0.5, 0.42);
      put(T.monStand, 0, 0.79, -0.26);
      put(T.monBody, 0, 1.12, -0.28, { rx: -0.06 });
      put(T.monFace, 0, 1.12, -0.245, { rx: -0.06 });
      put(T.keyb, 0, 0.775, 0.2);
      put(T.mouse, 0.45, 0.775, 0.22);
      put(T.paper, -0.55, 0.775, 0.16, { ry: ry + 0.25 });
      put(T.cup, 0.78, 0.82, -0.1);
      // chair (in front of the desk, facing -z of the station)
      const chairRot = ry + Math.PI;
      const ccos = Math.cos(chairRot), csin = Math.sin(chairRot);
      const cput = (arr, dx, y, dz, extra = {}) => {
        const p = rot(dx, dz);
        arr.push({ x: p.x, y, z: p.z, ry: chairRot, ...extra });
      };
      cput(C.seat, 0, 0.47, 1.15);
      cput(C.back, 0, 0.78, 1.42, { rx: -0.1 });
      cput(C.post, 0, 0.24, 1.15);
      for (let k = 0; k < 5; k++) {
        const a = chairRot + (k / 5) * Math.PI * 2;
        cput(C.arm, 0, 0.06, 1.15, { ry: a });
        cput(C.caster, Math.cos(a) * 0.3, 0.05, 1.15 + Math.sin(a) * 0.3);
      }
      seats.push({ x: rot(0, 1.15).x, z: rot(0, 1.15).z, ry: chairRot, wx, wz });
    };

    const rWalls = [], rFloors = [], rFrames = [], rBands = [];
    const rExt = [], rExtTop = [], rHose = [], rHoseHub = [], rCam = [], rCamLens = [];
    const nk = { seat: [], back: [], arm: [], top: [], leg: [], rug: [] };
    const tvAtlas = this.tvAtlas(depts);
    const RW = 10, RD = 8, RWH = 3.4, DOORW = 2.2;
    depts.forEach((dept, i) => {
      const slot = slots[i];
      const grp = new THREE.Group();
      grp.position.set(slot.x, 0, slot.z);

      // ---- هيكل الغرفة: أرضية + 4 حيطان + باب ----
      const sx = slot.x, sz = slot.z;
      rFloors.push({ x: sx, y: 0.006, z: sz, rx: -Math.PI / 2, color: new THREE.Color(0x7C838A) });
      rWalls.push({ x: sx, y: RWH / 2, z: sz - RD / 2, sx: RW, sy: RWH, sz: 0.2 });
      rWalls.push({ x: sx - RW / 2, y: RWH / 2, z: sz, sx: 0.2, sy: RWH, sz: RD });
      rWalls.push({ x: sx + RW / 2, y: RWH / 2, z: sz, sx: 0.2, sy: RWH, sz: RD });
      const segW = (RW - DOORW) / 2;
      for (const sgn of [-1, 1]) {
        rWalls.push({ x: sx + sgn * (DOORW / 2 + segW / 2), y: RWH / 2, z: sz + RD / 2, sx: segW, sy: RWH, sz: 0.2 });
        rBands.push({ x: sx + sgn * (DOORW / 2 + segW / 2), y: 1.15, z: sz + RD / 2 + 0.11, sx: segW, sy: 0.22, sz: 0.03, color: dept.color || '#0e7490' });
      }
      for (const sgn of [-1, 1]) rFrames.push({ x: sx + sgn * (DOORW / 2 + 0.06), y: 1.6, z: sz + RD / 2, sx: 0.16, sy: 3.2, sz: 0.28, color: dept.color || '#0e7490' });
      rFrames.push({ x: sx, y: 3.28, z: sz + RD / 2, sx: DOORW + 0.3, sy: 0.24, sz: 0.28, color: dept.color || '#0e7490' });

      // ---- قواطع داخلية: حائط فاصل يفصل منطقة المكاتب عن منطقة المدخل ----
      {
        const pz = 1.7, gapC = 0.9, gapW = 1.6;
        const lowH = 1.02, glsH = 1.15, pth = 0.16;
        if (!this.mat.frost) {
          const f = this.mat.glass.clone();
          f.color = new THREE.Color(0xCFE3DA);
          f.opacity = 0.42;
          f.roughness = 0.4;
          this.mat.frost = f;
        }
        const frost = this.mat.frost;
        const segs = [
          [-RW / 2 + 0.12, gapC - gapW / 2],
          [gapC + gapW / 2, RW / 2 - 0.12]
        ];
        for (const [x0, x1] of segs) {
          const len = x1 - x0, cx = (x0 + x1) / 2;
          const low = new THREE.Mesh(new THREE.BoxGeometry(len, lowH, pth), this.mat.woodLight);
          low.position.set(cx, lowH / 2, pz);
          low.castShadow = true; low.receiveShadow = true;
          grp.add(low);
          const glass = new THREE.Mesh(new THREE.BoxGeometry(len - 0.04, glsH, pth * 0.5), frost);
          glass.position.set(cx, lowH + glsH / 2, pz);
          grp.add(glass);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, pth + 0.06), this.mat.woodDark);
          cap.position.set(cx, lowH + glsH, pz);
          grp.add(cap);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, pth + 0.04), this.mat.green);
          trim.position.set(cx, lowH, pz);
          grp.add(trim);
        }
        for (const px of [gapC - gapW / 2, gapC + gapW / 2]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, lowH + glsH + 0.1, pth + 0.08), this.mat.woodDark);
          post.position.set(px, (lowH + glsH) / 2, pz);
          post.castShadow = true;
          grp.add(post);
        }
      }

      // rug / zone marker
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 5.6),
        new THREE.MeshStandardMaterial({ color: dept.color || '#0e7490', transparent: true, opacity: 0.12, roughness: 1 }));
      rug.rotation.x = -Math.PI / 2;
      rug.position.y = 0.012;
      rug.userData.deptId = dept.id;
      rug.receiveShadow = true;
      grp.add(rug);
      this.pickables.push(rug);

      // تجهيزات السلامة والأمن: طفاية حريق + بكرة خرطوم + كاميرا مراقبة
      rExt.push({ x: sx - RW / 2 + 0.22, y: 1.05, z: sz + RD / 2 - 1.6 });
      rExtTop.push({ x: sx - RW / 2 + 0.22, y: 1.35, z: sz + RD / 2 - 1.6 });
      rHose.push({ x: sx + RW / 2 - 0.22, y: 1.62, z: sz + RD / 2 - 1.7, rz: Math.PI / 2 });
      rHoseHub.push({ x: sx + RW / 2 - 0.3, y: 1.62, z: sz + RD / 2 - 1.7, rz: Math.PI / 2 });
      rCam.push({ x: sx + RW / 2 - 0.5, y: 2.95, z: sz + RD / 2 - 0.5, ry: Math.PI / 4 });
      rCamLens.push({ x: sx + RW / 2 - 0.62, y: 2.9, z: sz + RD / 2 - 0.62, ry: Math.PI / 4 });

      grp.userData.deptName = dept.name;
      const label = this.labelSprite(dept.name, dept.color || '#0e7490');
      label.position.set(0, 3.8, 4.2);
      label.scale.set(2.35, 0.61, 1);
      grp.add(label);
      grp.userData.label = label;

      grp.userData.deptId = dept.id;
      grp.userData.center = new THREE.Vector3(slot.x, 0.5, slot.z);
      this.scene.add(grp);
      this.deptGroups.set(dept.id, grp);

      if (dept.type === 'print') this.buildPrintZone(grp);
      else if (dept.type === 'store') this.buildStoreZone(grp);

      // شاشة تلفزيون + ركن جلوس + (لو خزنة) خزنة مدمجة ومكتب أمين الحسابات
      this.buildRoomTV(grp, dept, i, tvAtlas);
      this.roomNook(nk, slot);
      if (dept.type === 'store') this.buildVaultRoom(grp);

      // workstations: 3 in the front row, a second row only when the team needs it
      const seatStart = seats.length;
      const count = members.filter(m => m.deptId === dept.id && !m.station).length;
      const perRow = 3;
      const rows = dept.type === 'store' ? 1 : Math.max(1, Math.ceil(Math.max(count, 1) / perRow));
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < perRow; k++) {
          const dx = (k - 1) * 1.9;
          const dz = r === 0 ? -1.55 : 1.35;
          addStation(slot.x + dx, slot.z + dz, 0);
        }
      }
      if (dept.type === 'store') {
        // كرسي أمين الحسابات ورا مكتب الحسابات (مكان مخصص مش من صفوف المكاتب)
        seats.push({ x: slot.x - 2.35, z: slot.z + 1.9, ry: -Math.PI / 2, wx: slot.x, wz: slot.z });
      }
      seatsByDept.set(dept.id, seats.slice(seatStart));
    });

    // ---- كل حيطان/أبواب الغرف كـ instanced ----
    const unit = new THREE.BoxGeometry(1, 1, 1);
    const mkInst = (geo, mat, list, colored) => {
      if (!list.length) return null;
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      list.forEach((it, i) => {
        e.set(it.rx || 0, it.ry || 0, it.rz || 0);
        q.setFromEuler(e);
        m.compose(new THREE.Vector3(it.x, it.y, it.z), q, new THREE.Vector3(it.sx || 1, it.sy || 1, it.sz || 1));
        im.setMatrixAt(i, m);
        if (colored) im.setColorAt(i, new THREE.Color(it.color || '#cccccc'));
      });
      im.castShadow = true; im.receiveShadow = true;
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      this.scene.add(im);
      this.deptInstanced.push(im);
      return im;
    };
    mkInst(unit, this.mat.wall, rWalls, false);
    const matFire = new THREE.MeshStandardMaterial({ color: 0xC0392B, roughness: 0.5, metalness: 0.2 });
    const matDark = new THREE.MeshStandardMaterial({ color: 0x2B2B2B, roughness: 0.6, metalness: 0.3 });
    const matSteel = new THREE.MeshStandardMaterial({ color: 0x9AA3AA, roughness: 0.45, metalness: 0.6 });
    const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 14);
    mkInst(unitCyl, matFire, rExt.map(o => ({ ...o, sx: 0.1, sy: 0.52, sz: 0.1 })), true);
    mkInst(unitCyl, matDark, rExtTop.map(o => ({ ...o, sx: 0.055, sy: 0.12, sz: 0.055 })), true);
    mkInst(unitCyl, matFire, rHose.map(o => ({ ...o, sx: 0.33, sy: 0.13, sz: 0.33 })), true);
    mkInst(unitCyl, matDark, rHoseHub.map(o => ({ ...o, sx: 0.09, sy: 0.16, sz: 0.09 })), true);
    mkInst(unit, matDark, rCam.map(o => ({ ...o, sx: 0.16, sy: 0.11, sz: 0.26 })), true);
    mkInst(unitCyl, matSteel, rCamLens.map(o => ({ ...o, sx: 0.055, sy: 0.05, sz: 0.055, rx: Math.PI / 2 })), true);
    mkInst(unit, this.mat.white, rBands, true);
    mkInst(unit, this.mat.metal, rFrames, true);
    mkInst(new THREE.PlaneGeometry(RW - 0.3, RD - 0.3),
      new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 }), rFloors, true);
    mkInst(unit, this.mat.fabricDark, nk.seat);
    mkInst(unit, this.mat.fabricDark, nk.back);
    mkInst(unit, this.mat.fabricDark, nk.arm);
    mkInst(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 18), this.mat.wood, nk.top);
    mkInst(new THREE.CylinderGeometry(0.055, 0.07, 0.44, 10), this.mat.metal, nk.leg);
    mkInst(new THREE.PlaneGeometry(1, 1), this.mat.rug, nk.rug);

    const add = (geo, mat, list, opts) => {
      const im = this.instanced(geo, mat, list, opts);
      if (im) this.deptInstanced.push(im);
      return im;
    };
    for (const ms of (this.meetingSeats || [])) {
      const cr = ms.ry;
      C.seat.push({ x: ms.x, y: 0.47, z: ms.z, ry: cr });
      C.back.push({ x: ms.x + Math.sin(cr) * 0.27, y: 0.78, z: ms.z + Math.cos(cr) * 0.27, ry: cr, rx: -0.1 });
      C.post.push({ x: ms.x, y: 0.24, z: ms.z, ry: cr });
      for (let k = 0; k < 5; k++) {
        const a = cr + (k / 5) * Math.PI * 2;
        C.arm.push({ x: ms.x, y: 0.06, z: ms.z, ry: a });
        C.caster.push({ x: ms.x + Math.cos(a) * 0.3, y: 0.05, z: ms.z + Math.sin(a) * 0.3 });
      }
    }
    add(bevelBox(2.25, 0.07, 1.05, 0.022), this.mat.woodLight, T.top);
    add(new THREE.BoxGeometry(0.06, 0.72, 0.95), this.mat.darkMetal, T.leg);
    add(new THREE.BoxGeometry(2.0, 0.42, 0.04), this.mat.wood, T.modesty);
    add(bevelBox(0.44, 0.62, 0.86, 0.016), this.mat.wood, T.pedestal);
    add(new THREE.BoxGeometry(0.36, 0.16, 0.03), this.mat.woodLight, T.drawer, { cast: false });
    add(new THREE.BoxGeometry(1.7, 0.06, 0.16), this.mat.darkMetal, T.tray, { cast: false });
    add(new THREE.BoxGeometry(1.15, 0.008, 0.62), this.mat.deskMat, T.mat, { cast: false });
    add(bevelBox(0.9, 0.54, 0.05, 0.014), this.mat.darkMetal, T.monBody);
    add(new THREE.PlaneGeometry(0.82, 0.47), this.mat.screenFace, T.monFace, { cast: false });
    add(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 10), this.mat.metal, T.monStand);
    add(new THREE.BoxGeometry(0.6, 0.025, 0.18), this.mat.darkMetal, T.keyb, { cast: false });
    add(new THREE.SphereGeometry(0.045, 8, 6), this.mat.darkMetal, T.mouse.map(m => ({ ...m, sy: 0.7 })), { cast: false });
    add(new THREE.BoxGeometry(0.3, 0.006, 0.22), this.mat.paper, T.paper, { cast: false });
    add(new THREE.CylinderGeometry(0.055, 0.048, 0.1, 10), this.mat.white, T.cup);
    add(bevelBox(0.52, 0.08, 0.5, 0.028), this.mat.fabricDark, C.seat);
    add(bevelBox(0.44, 0.46, 0.07, 0.026), this.mat.fabricDark, C.back);
    add(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8), this.mat.metal, C.post);
    add(new THREE.BoxGeometry(0.34, 0.035, 0.06), this.mat.metal, C.arm, { cast: false });
    add(new THREE.SphereGeometry(0.05, 6, 5), this.mat.darkMetal, C.caster, { cast: false });
    this.seats = seats;
    this.seatsByDept = seatsByDept;
  }


  /* ---------------- printing department props ---------------- */
  copier(grp, x, z, ry) {
    const sub = new THREE.Group();
    sub.position.set(x, 0, z); sub.rotation.y = ry;
    const body = new THREE.Mesh(bevelBox(1.62, 1.06, 1.0, 0.035), this.mat.white);
    body.position.set(0, 0.55, 0); body.castShadow = true; body.receiveShadow = true; sub.add(body);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.9), this.mat.darkMetal);
    plinth.position.set(0, 0.05, 0); plinth.castShadow = true; sub.add(plinth);
    // paper drawers
    for (const y of [0.74, 0.48]) {
      const dr = new THREE.Mesh(bevelBox(1.4, 0.19, 0.06, 0.012), this.mat.metal);
      dr.position.set(0, y, 0.49); dr.castShadow = true; sub.add(dr);
      const hd = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.035), this.mat.darkMetal);
      hd.position.set(0, y, 0.53); sub.add(hd);
    }
    // scanner lid + glass
    const lid = new THREE.Mesh(bevelBox(1.52, 0.14, 0.9, 0.03), this.mat.darkMetal);
    lid.position.set(0, 1.09, -0.02); lid.castShadow = true; sub.add(lid);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.68), this.mat.screen);
    glass.rotation.x = -Math.PI / 2; glass.position.set(0, 1.17, -0.02); sub.add(glass);
    // output tray + printed sheet
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.05, 0.5), this.mat.metal);
    tray.position.set(0, 1.0, 0.3); tray.castShadow = true; sub.add(tray);
    const out = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.36), this.mat.sheet);
    out.position.set(0, 1.05, 0.3); sub.add(out);
    // control panel + led
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.24), this.mat.screenFace);
    panel.position.set(0.5, 1.2, 0.26); panel.rotation.x = -0.35; sub.add(panel);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x2FBF7F, emissive: 0x1F8F5F, emissiveIntensity: 1.4, roughness: 0.4 }));
    led.position.set(-0.6, 1.18, 0.34); sub.add(led);
    grp.add(sub);
  }

  buildPrintZone(grp) {
    // ماكينات تصوير كبيرة في مقدمة القسم، وواجهتها ناحية المكتب
    this.copier(grp, -1.95, 2.05, 0);
    this.copier(grp, -0.05, 2.05, 0);

    // طاولة تجهيز وترتيب على الجنب
    const table = new THREE.Group();
    table.position.set(2.4, 0, 1.0); table.rotation.y = Math.PI / 2;
    const ttop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.85), this.mat.woodLight);
    ttop.position.y = 0.9; ttop.castShadow = true; ttop.receiveShadow = true; table.add(ttop);
    for (const sx of [-1.05, 1.05]) for (const sz of [-0.33, 0.33]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.06), this.mat.darkMetal);
      leg.position.set(sx, 0.44, sz); leg.castShadow = true; table.add(leg);
    }
    // رزم ورق + كومات مطبوع على الطاولة
    for (let i = 0; i < 3; i++) {
      const ream = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.24), this.mat.paper);
      ream.position.set(-0.75, 0.99 + i * 0.11, 0.1); ream.rotation.y = i % 2 ? -0.06 : 0.08;
      ream.castShadow = true; table.add(ream);
    }
    for (let i = 0; i < 4; i++) {
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.3), this.mat.sheet);
      sheet.position.set(0.35, 0.99 + i * 0.1, -0.05); sheet.rotation.y = i % 2 ? 0.07 : -0.05;
      sheet.castShadow = true; table.add(sheet);
    }
    // ماكينة قص/ترتيب صغيرة
    const cut = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.32), this.mat.green);
    cut.position.set(0.85, 1.04, 0.12); cut.castShadow = true; table.add(cut);
    grp.add(table);

    // رف رزم ورق في آخر القسم
    this.shelfRack(grp, -2.55, -2.3, 0, { h: 1.8, w: 1.5, levels: 3, fill: 'ream' });
    // كومات ورق مطبوع جنب الرف
    this.instanced(new THREE.BoxGeometry(0.44, 0.16, 0.32), this.mat.sheet, [
      { x: -1.35, y: 0.08, z: -2.35, ry: 0.1 }, { x: -1.35, y: 0.24, z: -2.35, ry: -0.06 },
      { x: -1.35, y: 0.4, z: -2.35, ry: 0.12 }
    ], { cast: false, parent: grp });
  }

  /* ---------------- storage department props ---------------- */
  shelfRack(grp, x, z, ry, { h = 2.1, w = 1.9, levels = 4, fill = 'box' } = {}) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = ry;
    const d = 0.6;
    for (const sx of [-w / 2, w / 2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, d), this.mat.darkMetal);
      post.position.set(sx, h / 2, 0); post.castShadow = true; g.add(post);
    }
    for (let i = 0; i < levels; i++) {
      const y = 0.12 + i * ((h - 0.2) / (levels - 1));
      const board = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), this.mat.metal);
      board.position.set(0, y, 0); board.castShadow = true; board.receiveShadow = true; g.add(board);
    }
    grp.add(g);
    const boxes = [], reams = [];
    const cos = Math.cos(ry), sin = Math.sin(ry);
    for (let i = 0; i < levels; i++) {
      const y = 0.15 + i * ((h - 0.2) / (levels - 1));
      const n = 3;
      for (let j = 0; j < n; j++) {
        const px = -w / 2 + 0.34 + j * ((w - 0.6) / (n - 1));
        const wx = x + px * cos, wz = z + px * sin;
        if (fill === 'box') {
          const bh = 0.3 + (i % 2) * 0.06;
          boxes.push({ x: wx, y: y + bh / 2 + 0.03, z: wz, ry, sx: 0.95, sy: bh / 0.34, sz: 0.95 });
        } else {
          for (let k = 0; k < 3; k++) reams.push({ x: wx, y: y + 0.06 + k * 0.12, z: wz, ry, sx: 0.9, sy: 0.9, sz: 0.9 });
        }
      }
    }
    if (boxes.length) this.instanced(new THREE.BoxGeometry(0.5, 0.34, 0.44), this.mat.cardboard, boxes, { parent: grp });
    if (reams.length) this.instanced(new THREE.BoxGeometry(0.4, 0.12, 0.3), this.mat.paper, reams, { cast: false, parent: grp });
  }

  buildStoreZone(grp) {
    // رفوف تخزين على آخر القسم
    this.shelfRack(grp, -2.1, -2.45, 0, { h: 2.2, w: 1.9, levels: 4, fill: 'box' });
    this.shelfRack(grp, 0.05, -2.45, 0, { h: 2.2, w: 1.9, levels: 4, fill: 'box' });
    this.shelfRack(grp, 2.2, -2.45, 0, { h: 2.2, w: 1.9, levels: 4, fill: 'box' });

    // كراتين على الأرض
    this.instanced(new THREE.BoxGeometry(0.62, 0.42, 0.5), this.mat.cardboard, [
      { x: -4.15, y: 0.21, z: -2.5, ry: 0.08 }, { x: -4.15, y: 0.63, z: -2.5, ry: -0.1 },
      { x: -3.5, y: 0.21, z: -2.8, ry: 0.2 }, { x: -4.15, y: 0.21, z: -1.9, ry: -0.15 }
    ], { parent: grp });
    this.instanced(new THREE.BoxGeometry(0.4, 0.13, 0.3), this.mat.paper, [
      { x: 3.9, y: 0.07, z: -0.35, ry: 0.1 }, { x: 3.9, y: 0.2, z: -0.35, ry: -0.08 },
      { x: 3.9, y: 0.33, z: -0.35, ry: 0.05 }, { x: 3.95, y: 0.07, z: 0.25, ry: -0.1 }
    ], { cast: false, parent: grp });

    // ترولي نقل
    const trolley = new THREE.Group();
    trolley.position.set(1.0, 0, 1.9); trolley.rotation.y = -0.35;
    const plat = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.07, 0.66), this.mat.metal);
    plat.position.y = 0.2; plat.castShadow = true; trolley.add(plat);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.0, 0.05), this.mat.metal);
      post.position.set(s * 0.48, 0.7, -0.3); post.castShadow = true; trolley.add(post);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.05), this.mat.darkMetal);
    bar.position.set(0, 1.18, -0.3); trolley.add(bar);
    const load = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.55), this.mat.cardboard);
    load.position.set(0, 0.38, 0); load.castShadow = true; trolley.add(load);
    const load2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.45), this.mat.sheet);
    load2.position.set(0, 0.62, 0.02); load2.castShadow = true; trolley.add(load2);
    const wheelGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10);
    for (const wx of [-0.42, 0.42]) for (const wz of [-0.22, 0.22]) {
      const w = new THREE.Mesh(wheelGeo, this.mat.darkMetal);
      w.position.set(wx, 0.08, wz); w.rotation.z = Math.PI / 2; w.castShadow = true;
      trolley.add(w);
    }
    grp.add(trolley);
  }

  buildDust() {
    const n = 140, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * ROOM.w * 0.9;
      pos[i * 3 + 1] = 0.8 + Math.random() * 5.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * ROOM.d * 0.9;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xFFF6E0, size: 0.06, transparent: true, opacity: 0.45, depthWrite: false, sizeAttenuation: true });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
  }

  /* ---------------- وش كوميك أصلي مرسوم بالكانفس ---------------- */
  comicFace(seed, o = {}) {
    const S = 256;
    const c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d');
    let sd = (seed >>> 0) || 7;
    const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const hex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');
    const skin = o.skin != null ? o.skin : 0xE8B98F;
    const hair = o.hair != null ? o.hair : 0x2A1B12;
    const female = !!o.female;

    g.fillStyle = hex(skin); g.fillRect(0, 0, S, S);
    const rg = g.createRadialGradient(S * 0.5, S * 0.42, S * 0.05, S * 0.5, S * 0.52, S * 0.62);
    rg.addColorStop(0, 'rgba(255,255,255,0.20)');
    rg.addColorStop(0.55, 'rgba(255,255,255,0.03)');
    rg.addColorStop(1, 'rgba(110,64,38,0.18)');
    g.fillStyle = rg; g.fillRect(0, 0, S, S);

    for (const sx of [0.29, 0.71]) {
      const cg = g.createRadialGradient(S * sx, S * 0.60, 1, S * sx, S * 0.60, S * 0.115);
      cg.addColorStop(0, 'rgba(224,118,108,0.22)');
      cg.addColorStop(1, 'rgba(224,118,108,0)');
      g.fillStyle = cg; g.beginPath(); g.arc(S * sx, S * 0.60, S * 0.115, 0, 7); g.fill();
    }

    // الوش بيرسم على الكانفس كله؛ هندسة الراس بتحوّل الـUV لنافذة الوش القدّامية
    g.save();

    const eyeY = 0.415 + (rnd() - 0.5) * 0.012;
    const eyeDX = 0.147 + (rnd() - 0.5) * 0.012;
    const eyeW = 0.086 + rnd() * 0.014, eyeH = (female ? 0.060 : 0.050) + rnd() * 0.010;
    const irisCols = ['#4A2E1C', '#3A2415', '#5C3A22', '#2F4A3A'];
    for (const sx of [-1, 1]) {
      const cx = S * (0.5 + sx * eyeDX), cy = S * eyeY, w = S * eyeW, h = S * eyeH;
      g.save(); g.beginPath(); g.ellipse(cx, cy, w, h, 0, 0, 7); g.fillStyle = '#FDFBF7'; g.fill(); g.clip();
      const irisR = h * 0.80;
      g.beginPath(); g.arc(cx, cy + h * 0.08, irisR, 0, 7);
      g.fillStyle = irisCols[Math.floor(rnd() * irisCols.length)]; g.fill();
      g.beginPath(); g.arc(cx, cy + h * 0.08, irisR * 0.5, 0, 7); g.fillStyle = '#15100C'; g.fill();
      g.beginPath(); g.arc(cx - irisR * 0.33, cy - irisR * 0.22, irisR * 0.24, 0, 7); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill();
      g.restore();
      g.strokeStyle = '#241A12'; g.lineWidth = S * 0.011; g.lineCap = 'round';
      g.beginPath(); g.ellipse(cx, cy, w, h, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
      if (female) {
        g.lineWidth = S * 0.0075;
        for (let k = 0; k < 3; k++) {
          const a = Math.PI * 1.70 + k * 0.17;
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * w * 0.96, cy + Math.sin(a) * h * 0.96);
          g.lineTo(cx + Math.cos(a) * w * 1.26, cy + Math.sin(a) * h * 1.55);
          g.stroke();
        }
      }
      const by = cy - h * 2.05, bw2 = w * 1.02;
      g.strokeStyle = hex(hair); g.lineWidth = S * (female ? 0.0125 : 0.0145);
      g.beginPath();
      g.moveTo(cx - bw2, by + S * 0.012);
      g.quadraticCurveTo(cx, by - S * 0.018, cx + bw2, by + S * 0.004);
      g.stroke();
    }

    g.strokeStyle = 'rgba(150,95,60,0.5)'; g.lineWidth = S * 0.009; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(S * 0.5 - S * 0.012, S * 0.525);
    g.quadraticCurveTo(S * 0.5 + S * 0.028, S * 0.558, S * 0.5 - S * 0.004, S * 0.568);
    g.stroke();

    const lipY = 0.663 + (rnd() - 0.5) * 0.008;
    const lipW = S * (female ? 0.086 : 0.076);
    g.fillStyle = female ? '#C2454B' : '#A85A4E';
    g.beginPath();
    g.moveTo(S * 0.5 - lipW, S * lipY);
    g.quadraticCurveTo(S * 0.5 - lipW * 0.35, S * lipY - S * 0.028, S * 0.5, S * lipY - S * 0.006);
    g.quadraticCurveTo(S * 0.5 + lipW * 0.35, S * lipY - S * 0.028, S * 0.5 + lipW, S * lipY);
    g.quadraticCurveTo(S * 0.5, S * lipY + S * 0.052, S * 0.5 - lipW, S * lipY);
    g.fill();
    g.strokeStyle = 'rgba(90,40,35,0.5)'; g.lineWidth = S * 0.006;
    g.beginPath(); g.moveTo(S * 0.5 - lipW * 0.9, S * lipY); g.quadraticCurveTo(S * 0.5, S * lipY + S * 0.012, S * 0.5 + lipW * 0.9, S * lipY); g.stroke();

    if (o.glasses) {
      g.strokeStyle = '#2E2A26'; g.lineWidth = S * 0.011;
      for (const sx of [-1, 1]) {
        g.beginPath();
        g.roundRect(S * (0.5 + sx * eyeDX) - S * 0.098, S * eyeY - S * 0.062, S * 0.196, S * 0.124, S * 0.034);
        g.stroke();
      }
      g.beginPath(); g.moveTo(S * (0.5 - eyeDX + 0.098), S * eyeY - S * 0.014); g.lineTo(S * (0.5 + eyeDX - 0.098), S * eyeY - S * 0.014); g.stroke();
    }

    if (o.beard) {
      g.save(); g.globalAlpha = 0.45; g.fillStyle = hex(hair);
      g.beginPath();
      g.moveTo(S * 0.31, S * 0.56);
      g.quadraticCurveTo(S * 0.33, S * 0.80, S * 0.5, S * 0.812);
      g.quadraticCurveTo(S * 0.67, S * 0.80, S * 0.69, S * 0.56);
      g.quadraticCurveTo(S * 0.62, S * 0.70, S * 0.5, S * 0.70);
      g.quadraticCurveTo(S * 0.38, S * 0.70, S * 0.31, S * 0.56);
      g.fill();
      g.beginPath(); g.roundRect(S * 0.445, S * lipY - S * 0.050, S * 0.11, S * 0.026, S * 0.012); g.fill();
      g.restore();
    }

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  /* ---------------- people (seated at their desks) ---------------- */
  buildPeople() {
    for (const rec of this.members.values()) this.scene.remove(rec.group);
    this.members.clear();
    this.pickables = this.pickables.filter(p => !p.userData.memberId);
    for (const im of (this.peopleInstanced || [])) this.scene.remove(im);
    this.peopleInstanced = [];
    for (const fm of (this.faceMeshes || [])) this.scene.remove(fm.mesh);
    this.faceMeshes = [];
    this.spritesMode = true;
    this.peopleBuckets = new Map();
    this.people = [];

    const members = (this.state?.members || []).concat(BUFFET_CLIENTS);
    const counters = new Map();

    members.forEach((member) => {
      const seats = (this.seatsByDept && this.seatsByDept.get(member.deptId)) || [];
      const k = counters.get(member.deptId) || 0;
      counters.set(member.deptId, k + 1);
      const seat = seats[k];
      const base = (this.deptGroups.get(member.deptId) || {}).position || new THREE.Vector3();
      const station = STATION[member.id];
      const x = station ? station.x : (seat ? seat.x : base.x + ((k % 3) - 1) * 1.7);
      const z = station ? station.z : (seat ? seat.z : base.z + 2.6);
      const ry = station ? station.ry : (seat ? seat.ry - Math.PI : Math.PI);

      const grp = new THREE.Group();
      grp.position.set(x, 0, z);
      grp.rotation.y = ry;
      const avail = member.availability === 'busy' ? 0xE07A1F : member.availability === 'out' ? 0x9AA5B1 : 0x1B7F5A;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.54, 30),
        new THREE.MeshBasicMaterial({ color: avail, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.018; grp.add(ring);
      const dgrp = this.deptGroups.get(member.deptId);
      let roleName = this.shortRole(member);
      if (member.name.indexOf(roleName) !== -1) {
        const longRole = member.role || '';
        roleName = longRole.length > 26 ? longRole.slice(0, 25) + '…' : (longRole || roleName);
      }
      const label = this.nameRoleSprite(member.name, roleName, member.color || '#0B3D33');
      label.position.set(0, 2.18, 0); label.scale.set(1.9, 0.633, 1);
      grp.add(label);
      grp.userData.label = label;
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.9, 8),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.position.y = 0.95; hit.userData.memberId = member.id; grp.add(hit);
      this.pickables.push(hit);
      grp.userData.memberId = member.id;
      grp.userData.ring = ring;
      this.scene.add(grp);
      this.members.set(member.id, { group: grp, member });

      const h = Math.abs(hash(member.id));
      const female = member.gender === 'f';
      const pal = PALETTE[this.people.length % PALETTE.length];
      const cast = Object.assign({}, female ? CAST_F[h % CAST_F.length] : CAST_M[h % CAST_M.length],
        { glasses: pal.glasses, beard: pal.beard, hair: pal.hair });
      const hgt = (female ? 0.955 : 0.975) + (cast.hgt || 0) + ((h >> 9) % 5) * 0.016;   // فرق طول باين
      const buildW = (female ? 0.9 : 0.96) + ((h >> 11) % 5) * 0.045;  // فرق بنية
      this.people.push({
        member, h, female, hgt, buildW, cast, group: grp,
        stand: !!(member.station && !(station && station.seat)), uniform: member.uniform || null,
        pace: (station && station.pace) || null,
        seated: !!(station && station.seat),
        home: { x, z },
        roomC: (station && station.seat) ? { x: 19.0, z: 12.6 } : { x: base.x, z: base.z },
        wander: { x: ((h % 9) / 9) * 1.9 - 0.95, z: ((h % 7) / 7) * 1.5 - 0.75 },
        walkYaw: ry, walking: false, lodFar: false,
        phase: (h % 1000) / 1000 * Math.PI * 2,
        selected: false,
        yaw: ry,
        talkYaw: 0,
        talkOn: false,
        pos: { x, z, ry },
        matrix: new THREE.Matrix4().compose(
          new THREE.Vector3(x, 0, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
          new THREE.Vector3(hgt, hgt, hgt)),
        hidden: false
      });

      // وش كوميك (تكستشر) على رقعة كروية ملزوقة على الراس
      const P = this.people[this.people.length - 1];
      if (member.kind === 'client') {
        const cupG = new THREE.Group();
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.1, 12), this.mat.white);
        cup.position.y = 0.03; cupG.add(cup);
        const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.012, 12),
          new THREE.MeshStandardMaterial({ color: 0x7A4A1E, roughness: 0.6 }));
        tea.position.y = 0.078; cupG.add(tea);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8),
          new THREE.MeshStandardMaterial({ color: P.cast.skin, roughness: 0.85 }));
        hand.position.set(0, -0.035, 0.015); cupG.add(hand);
        cupG.position.set(0.02, 0.95, -0.23);
        grp.add(cupG);
        P.cup = cupG;
      }
      if (P.uniform === 'guard') { P.faceIdx = 21; }
      else if (P.member.id === 'mem-reception') { P.faceIdx = 30; }   // woman_suit_standing = الاستقبال
      else {
        this._faceUsed = this._faceUsed || { m: 0, f: 0 };
        P.faceIdx = female ? FEMALE_FACES[this._faceUsed.f++ % FEMALE_FACES.length]
                           : MALE_FACES[this._faceUsed.m++ % MALE_FACES.length];
      }
      P.faceColors = FACE_COLORS[P.faceIdx];
      const faceTex = this.faceTexFor(P.faceIdx);
      faceTex.anisotropy = 4;
      const faceMesh = new THREE.Mesh(this.geoHeadFace,
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.66, metalness: 0,
          transparent: true, depthWrite: false, alphaTest: 0.02 }));
      faceMesh.matrixAutoUpdate = false;
      faceMesh.frustumCulled = true;
      faceMesh.userData.memberId = member.id;
      this.scene.add(faceMesh);
      this.faceMeshes.push({
        mesh: faceMesh,
        pi: this.people.length - 1,
        yOff: member.station ? 0.4 : 0,
        local: new THREE.Matrix4().compose(
          new THREE.Vector3(0, 1.262 + (member.station ? 0.4 : 0), 0), new THREE.Quaternion(), new THREE.Vector3(1, 1.02, 1))
      });
    });

    if (this.spritesMode) {
      // المجسمات بتتبني بعد اللوب، فبنشيلها بعد ما البناء يخلص
      const self2 = this;
      setTimeout(() => {
        for (const im of self2.peopleInstanced) self2.scene.remove(im);
        self2.peopleInstanced = [];
        for (const fm of (self2.faceMeshes || [])) self2.scene.remove(fm.mesh);
        self2.faceMeshes = [];
        self2.peopleBuckets = new Map();
        self2.buildSprites();
      }, 40);
    }

    // كل واحد بيلف لزميله الأقرب لما يتكلم معاه
    for (const a of this.people) {
      let best = null, bd = Infinity;
      for (const b of this.people) {
        if (b === a) continue;
        const d = (a.pos.x - b.pos.x) ** 2 + (a.pos.z - b.pos.z) ** 2;
        if (d >= bd) continue;
        const ang = Math.atan2(-(b.pos.x - a.pos.x), -(b.pos.z - a.pos.z));
        let diff = ang - a.pos.ry;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) > 1.5) continue;   // اللي ورا ضهره مش بنلف له
        bd = d; best = diff;
      }
      a.talkYaw = best === null ? 0 : Math.max(-0.5, Math.min(0.5, best));
    }

    // ---- حركة مستمرة باينة من فوق: دايرة في كل قسم + ناس بتتنقل بين الأقسام ----
    const rowsMap = new Map();
    for (const [id, g] of this.deptGroups) {
      const key = g.position.z.toFixed(1);
      if (!rowsMap.has(key)) rowsMap.set(key, []);
      rowsMap.get(key).push({ id, x: g.position.x, z: g.position.z });
    }
    const mkLoop = (a, b) => {
      const pts = [
        { x: a.x, z: a.z - 0.4 }, { x: a.x, z: a.z + 2.6 }, { x: a.x, z: a.z + 5.4 },
        { x: b.x, z: b.z + 5.4 }, { x: b.x, z: b.z + 2.6 }, { x: b.x, z: b.z - 0.4 },
        { x: b.x, z: b.z + 2.6 }, { x: b.x, z: b.z + 5.4 },
        { x: a.x, z: a.z + 5.4 }, { x: a.x, z: a.z + 2.6 }
      ];
      let total = 0; const seg = [];
      for (let i = 0; i < pts.length; i++) {
        const p1 = pts[i], p2 = pts[(i + 1) % pts.length];
        const len = Math.hypot(p2.x - p1.x, p2.z - p1.z);
        seg.push({ p1, p2, len, start: total }); total += len;
      }
      return { seg, total };
    };
    this.sampleLoop = (loop, s) => {
      let d = ((s % loop.total) + loop.total) % loop.total;
      for (const sg of loop.seg) {
        if (d <= sg.start + sg.len) {
          const k = sg.len ? (d - sg.start) / sg.len : 0;
          return { x: sg.p1.x + (sg.p2.x - sg.p1.x) * k, z: sg.p1.z + (sg.p2.z - sg.p1.z) * k,
                   dx: sg.p2.x - sg.p1.x, dz: sg.p2.z - sg.p1.z };
        }
      }
      const sg = loop.seg[loop.seg.length - 1];
      return { x: sg.p2.x, z: sg.p2.z, dx: 0, dz: 1 };
    };
    // واحد في كل قسم بيلف دايرة جوّه الغرفة
    const byDept = new Map();
    for (const p of this.people) {
      if (!byDept.has(p.member.deptId)) byDept.set(p.member.deptId, []);
      byDept.get(p.member.deptId).push(p);
    }
    for (const list of byDept.values()) {
      const mover = list[list.length - 1];
      mover.mode = 'circle';
    }
    // واحد من أول وآخر قسم في كل صف بيتنقّل بينهم عن طريق الأبواب والممر
    let travelers = 0;
    for (const rooms of rowsMap.values()) {
      if (rooms.length < 2) continue;
      const loop = mkLoop(rooms[0], rooms[rooms.length - 1]);
      for (const roomId of [rooms[0].id, rooms[rooms.length - 1].id]) {
        const who = this.people.find(p => p.member.deptId === roomId && !p.mode && !p.stand);
        if (who) { who.mode = 'travel'; who.loop = loop; who.tPhase = travelers * 26; travelers++; }
      }
    }

    // ---- تركيب أجزاء الجسم كـ instanced meshes (أداء أفضل + تفاصيل أكتر) ----
    const dirEuler = (dx, dy, dz) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
      const e = new THREE.Euler().setFromQuaternion(q);
      return [e.x, e.y, e.z];
    };
    const put = (key, kind, geo, color, pi, pos, rot, scl, anim, dynamic) => {
      let b = this.peopleBuckets.get(key);
      if (!b) {
        const mat = kind === 'skin' ? this.pmat.skin : kind === 'hair' ? this.pmat.hair
          : kind === 'hard' ? this.pmat.hard : this.pmat.fabric;
        b = { geo, mat, items: [], dynamic: !!dynamic };
        this.peopleBuckets.set(key, b);
      }
      const local = new THREE.Matrix4().compose(
        new THREE.Vector3(pos[0], pos[1], pos[2]),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))),
        new THREE.Vector3(...(scl || [1, 1, 1])));
      b.items.push({ pi, local, color: new THREE.Color(color), anim: anim || null });
    };

    // أنيميشن: تنفّس بسيط + لف الراس + صوابع بتكتب
    const pivotY = 1.1;
    const mPivot = new THREE.Matrix4().makeTranslation(0, pivotY, 0);
    const mPivotInv = new THREE.Matrix4().makeTranslation(0, -pivotY, 0);
    const bob = (out, base, t, ph) => {
      out.makeTranslation(0, 0.009 * Math.sin(t * 1.45 + ph), 0);
      out.multiply(base);
    };
    const headAnim = (out, base, t, ph) => {
      const yaw = 0.05 * Math.sin(t * 0.34 + ph);
      const rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.02 * Math.sin(t * 0.27 + ph * 1.7), yaw, 0));
      out.multiplyMatrices(mPivot, rot);
      out.multiply(mPivotInv);
      out.multiply(base);
    };
    const handAnim = (side) => (out, base, t, ph) => {
      const s = side < 0 ? 0 : 1.7;
      out.makeTranslation(0.004 * Math.sin(t * 2.1 + ph + s), 0.009 * Math.sin(t * 2.7 + ph + s), -0.012 * Math.sin(t * 2.7 + ph + s));
      out.multiply(base);
    };

    this.people.forEach((p, pi) => {
      const h = p.h;
      const pal = PALETTE[pi % PALETTE.length];
      const cast = p.cast || {};
      const skin = (p.faceColors && p.faceColors.skin) || (cast.skin != null ? cast.skin : SKIN_W[h % SKIN_W.length]);
      const hairCol = (p.faceColors && p.faceColors.hair) || pal.hair;
      const hairStyle = cast.style || (p.female ? 'long' : 'short');
      // بدلة رسمية: لون البدلة حسب القسم، والمدير بدرجة أفتح + كرافتة وشارة ذهبية
      const SUITS = [0x1E3A33, 0x2B3A4A, 0x4A3A2C, 0x38304C, 0x2C4740, 0x47282C, 0x453F2C, 0x2F4A5E, 0x4E3242, 0x3A4A32];
      const deptIdx = Math.max(0, (this.state?.departments || []).findIndex(d => d.id === p.member.deptId));
      const baseSuit = new THREE.Color(SUITS[deptIdx % SUITS.length]);
      const isManager = !p.member.managerId;
      // تنويع درجات البدلة جوّه القسم: غامق / أفتح / رمادي مزرق… والمدير أفتح وأوضح من فريقه
      const VARY = [[-0.05, 1, 0], [0.02, 1, 0], [0.10, 0.9, 0], [0.18, 0.78, 0.012], [-0.01, 0.36, 0.03], [0.13, 0.48, -0.018], [-0.07, 1.12, 0.015]];
      const vy = VARY[(h >> 5) % VARY.length];
      const hsl = {}; baseSuit.getHSL(hsl);
      let jl = clamp(hsl.l + vy[0], 0.07, 0.62), js = clamp(hsl.s * vy[1], 0.05, 0.9), jh = (hsl.h + vy[2] + 1) % 1;
      if (isManager) { jl = clamp(hsl.l + 0.2, 0.12, 0.62); js = clamp(hsl.s * 0.9, 0.05, 0.9); }
      const shirt = new THREE.Color().setHSL(jh, js, jl);
      const lapelCol = shirt.clone().multiplyScalar(0.78);
      const trousers = shirt.clone().multiplyScalar(0.5);
      const tieCol = pal.tie != null ? pal.tie : TIES[(h >> 7) % TIES.length];
      const hasTie = pal.tie != null || isManager;
      const sleeveCol = shirt;
      const female = p.female, bw = p.buildW || 1;

      // قاعدة الجسم (قاعد على مكتب أو واقف)
      const stand = !!p.stand, Y = stand ? 0.4 : 0, guard = p.uniform === 'guard';
      const jacketCol = guard ? 0xBFD3E6 : ((p.faceColors && p.faceColors.suit) || pal.suit);
      const pantCol = guard ? 0x1B2A45 : trousers;
      put('pelvis', 'fabric', this.geoPelvis, pantCol, pi, [0, 0.52 + Y, -0.05]);
      for (const side of [-1, 1]) {
        if (stand) {
          put('thigh', 'fabric', this.geoThigh, pantCol, pi, [side * 0.088, 0.72, 0], [-Math.PI / 2, 0, 0]);
          put('shin', 'fabric', this.geoShin, pantCol, pi, [side * 0.088, 0.31, 0]);
          put('shoe', 'hard', this.geoShoe, 0x121212, pi, [side * 0.088, 0.045, -0.05]);
        } else {
          put('thigh', 'fabric', this.geoThigh, pantCol, pi, [side * 0.088, 0.49, -0.26]);
          put('shin', 'fabric', this.geoShin, pantCol, pi, [side * 0.088, 0.28, -0.44]);
          put('shoe', 'hard', this.geoShoe, 0x1A1A1A, pi, [side * 0.088, 0.045, -0.5]);
        }
      }
      put('torso', 'fabric', this.geoTorso, jacketCol, pi, [0, 0.85 + Y, -0.02], [-0.05, 0, 0], [bw, 1, bw * 0.94], bob, true);
      for (const side of [-1, 1]) {
        put('deltoid', 'fabric', this.geoDeltoid, jacketCol, pi, [side * 0.148 * bw, 1.02 + Y, -0.02], null, [bw, 1, bw], bob, true);
      }
      if (!guard) {
        put('collar', 'hard', this.geoCollar, 0xF7F4EC, pi, [0, 1.105 + Y, -0.025], [-Math.PI / 2, 0, 0], null, bob, true);
        put('shirtV', 'hard', this.geoShirtV, 0xF7F4EC, pi, [0, 1.062 + Y, -0.148], [0, 0, Math.PI / 4], female ? [0.78, 0.8, 1] : [0.72, 0.72, 1], bob, true);
        if (hasTie) put('tie', 'fabric', this.geoTie, tieCol, pi, [0, 0.875 + Y, -0.172], null, female ? [0.8, 1, 1] : null, bob, true);
        if (isManager) put('pocket', 'hard', this.geoBadge, tieCol, pi, [0.105, 0.985 + Y, -0.148], [0, 0, 0.2], [1.3, 0.9, 1], bob, true);
        for (const side of [-1, 1]) {
          put('lapel', 'fabric', this.geoLapel, lapelCol, pi, [side * 0.062, 0.925 + Y, -0.145], [0, 0, side * 0.3], null, bob, true);
        }
        if (isManager) put('badge', 'hard', this.geoBadge, 0xC9A227, pi, [0.1, 0.955 + Y, -0.15], null, null, bob, true);
      }
      put('neck', 'skin', this.geoNeck, skin, pi, [0, 1.12 + Y, -0.03]);
      // كورة الراس (جلد) — كل شخصية ليها راس مليانة من كل الاتجاهات، الوش رقعة عليها
      put('head', 'skin', this.geoHead, skin, pi, [0, 1.262 + Y, 0]);

      // الراس (الوش بقى تكستشر كوميك) + شعر / كاب الأمن
      // الراس بقت ميش منفصل (this.faceMeshes) عشان الوش يبقى على الكرة نفسها
      if (guard) {
        put('cap', 'hard', this.geoCap, 0x141414, pi, [0, 1.266 + Y, -0.006], [0.04, 0, 0], [1, 1.0, 1], headAnim, true);
        put('capVisor', 'hard', this.geoCapVisor, 0x0E0E0E, pi, [0, 1.318 + Y, -0.132], [0.30, 0, 0], [1, 1, 0.9], headAnim, true);
      } else if (female) {
        const longHair = hairStyle === 'long' || hairStyle === 'bangs' || hairStyle === 'medium';
        put('hair', 'hair', this.geoHair, hairCol, pi, [0, 1.292 + Y, -0.006], [-0.12, 0, 0], [1.0, 1.0, 1.0], headAnim, true);
        if (longHair) put('hairLong', 'hair', this.geoHairLong, hairCol, pi, [0, 1.155 + Y, 0.03], null, [1.2, 1.42, 0.95], headAnim, true);
        if (hairStyle === 'ponytail') {
          put('hairTail', 'hair', this.geoTail, hairCol, pi, [0, 1.205 + Y, 0.115], [0.34, 0, 0], [1, 1, 1], headAnim, true);
        } else if (hairStyle === 'bun') {
          put('hairBun', 'hair', this.geoBun, hairCol, pi, [0, 1.318 + Y, 0.098], null, [1, 0.9, 0.95], headAnim, true);
        }
        for (const side of [-1, 1]) {
          put('hairSide', 'hair', this.geoHairSide, hairCol, pi, [side * 0.118, 1.225 + Y, -0.012], [0, 0, side * 0.16], [1.25, longHair ? 1.45 : 1.05, 1.0], headAnim, true);
          put('earring', 'hard', this.geoSclera, 0xC9A227, pi, [side * 0.129, 1.243 + Y, -0.028], null, [0.26, 0.42, 0.26], headAnim, true);
        }
        if (hairStyle === 'bangs') put('hairFringe', 'hair', this.geoBrow, hairCol, pi, [0, 1.331 + Y, -0.148], [0, 0, 0], [4.6, 1.7, 1.5], headAnim, true);
      } else {
        put('hair', 'hair', this.geoHair, hairCol, pi, [0, 1.292 + Y, -0.006], [-0.12, 0, 0], [1.0, 1.0, 1.0], headAnim, true);
      }

      // الدراعات: واقف = مسدولة، قاعد = مستندة على المكتب
      for (const side of [-1, 1]) {
        const shoulder = [side * 0.155 * bw, 1.02 + Y, -0.02];
        const elbow = stand ? [side * 0.178 * bw, 0.75 + Y, -0.06] : [side * 0.2 * bw, 0.74, -0.3];
        const wrist = stand ? [side * 0.168 * bw, 0.5 + Y, -0.1] : [side * 0.17 * bw, 0.762, -0.7];
        const up = [elbow[0] - shoulder[0], elbow[1] - shoulder[1], elbow[2] - shoulder[2]];
        put('upperArm', 'fabric', this.geoUpperArm, jacketCol, pi,
          [(shoulder[0] + elbow[0]) / 2, (shoulder[1] + elbow[1]) / 2, (shoulder[2] + elbow[2]) / 2],
          dirEuler(up[0], up[1], up[2]), null, bob, true);
        const fore = [wrist[0] - elbow[0], wrist[1] - elbow[1], wrist[2] - elbow[2]];
        put('forearm', 'fabric', this.geoForearm, jacketCol, pi,
          [(elbow[0] + wrist[0]) / 2, (elbow[1] + wrist[1]) / 2, (elbow[2] + wrist[2]) / 2],
          dirEuler(fore[0], fore[1], fore[2]), null, handAnim(side), true);
        put('hand', 'skin', this.geoHand, skin, pi, [wrist[0], wrist[1] - 0.004, wrist[2] - 0.046], [-0.12, side * 0.08, 0], null, handAnim(side), true);
      }
    });

    // بناء الـ InstancedMesh
    for (const [key, b] of this.peopleBuckets) {
      const im = new THREE.InstancedMesh(b.geo, b.mat, b.items.length);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const col = new THREE.Color();
      b.items.forEach((it, i) => {
        im.setMatrixAt(i, it.local);
        im.setColorAt(i, col.copy(it.color));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = true;
      im.receiveShadow = true;
      this.scene.add(im);
      this.peopleInstanced.push(im);
      b.mesh = im;
    }
    // مشي بالكيبورد
    if (this._keys && this._keys.size) {
      const sp = 4.4 * dt;
      const f = (this._keys.has('w') || this._keys.has('arrowup') ? 1 : 0) - (this._keys.has('s') || this._keys.has('arrowdown') ? 1 : 0);
      const r = (this._keys.has('d') || this._keys.has('arrowright') ? 1 : 0) - (this._keys.has('a') || this._keys.has('arrowleft') ? 1 : 0);
      if (f || r) {
        const st = Math.sin(this.cam.theta), ct = Math.cos(this.cam.theta);
        this.walk(-f * st * sp + r * ct * sp, -f * ct * sp - r * st * sp);
        this.applyCamera();
      }
    }
    this.updatePeople(this.time);
    if (this.selected && this.members.has(this.selected)) this.highlight(this.selected);
  }

  updatePeople(t, force) {
    if (!this.peopleBuckets) return;
    // حياة: كل واحد بيلف ناحية زميله شوية كل دورة، ويرجع لشغله
    let moved = false;
    const cam = this.camera ? this.camera.position : null;
    const movers = (typeof window !== 'undefined' && window.innerWidth < 760) ? 8 : 999;
    this.people.forEach((p, pi) => {
      if (p.seated) {
        p.walking = false;
      } else if (p.mode === 'circle' && p.roomC) {
        // دايرة مستمرة حوالين الغرفة (باينة من فوق)
        const a = t * 0.34 + p.phase;
        const nx = p.roomC.x + Math.cos(a) * 2.3;
        const nz = p.roomC.z + 1.25 + Math.sin(a) * 0.95;
        const vx = nx - p.pos.x, vz = nz - p.pos.z;
        if (Math.hypot(vx, vz) > 0.0005) p.walkYaw = Math.atan2(-vx, -vz);
        p.pos.x = nx; p.pos.z = nz;
        p.walking = true; moved = true;
      } else if (p.mode === 'travel' && p.loop && this.sampleLoop) {
        // تنقّل بين قسمين في نفس الصف: بيخرج من باب قسمه ويدخل قسم تاني ويرجع
        const q = this.sampleLoop(p.loop, t * 0.85 + (p.tPhase || 0));
        const vx = q.x - p.pos.x, vz = q.z - p.pos.z;
        if (Math.hypot(vx, vz) > 0.0005) p.walkYaw = Math.atan2(-vx, -vz);
        p.pos.x = q.x; p.pos.z = q.z;
        p.walking = true; moved = true;
      } else if (p.pace && p.home) {
        // العامل بيمشي ورا الكاونتر جوه وبره
        const a = (Math.sin(t * 0.42 + p.phase) + 1) / 2;
        p.pos.x = p.pace.from + (p.pace.to - p.pace.from) * a;
        p.pos.z = p.home.z;
        p.walkYaw = p.pos.ry; p.walking = true; moved = true;
      } else if (pi < movers && p.home) {
        const wt = (t * 1.0 + p.phase * 7) % 26;
        let tx = p.home.x, tz = p.home.z;
        if (wt > 6 && wt < 15) { tx = p.home.x + p.wander.x; tz = p.home.z + p.wander.z; }
        tx = Math.min(Math.max(tx, p.roomC.x - 3.6), p.roomC.x + 3.6);
        tz = Math.min(Math.max(tz, p.roomC.z - 2.4), p.roomC.z + 2.4);
        const ddx = tx - p.pos.x, ddz = tz - p.pos.z;
        const dd = Math.hypot(ddx, ddz);
        if (dd > 0.04) {
          const sp = Math.min(dd, 0.045);
          p.pos.x += (ddx / dd) * sp;
          p.pos.z += (ddz / dd) * sp;
          p.walkYaw = Math.atan2(-ddx, -ddz);
          p.walking = true;
          moved = true;
        } else p.walking = false;
      }
      // LOD: بعيد = منخفي المسمّى والدايرة (توفير draw calls)
      if (cam) {
        const dist = Math.hypot(cam.x - p.pos.x, cam.z - p.pos.z);
        const far = dist > 34;
        if (far !== p.lodFar) { p.lodFar = far; if (p.group) p.group.visible = !far; }
      }
      if (p.model) {
        p.model.position.set(p.pos.x, 0, p.pos.z);
        p.model.rotation.y = p.yaw;
        if (p.sway) {
          p.model.rotation.z = Math.sin(t * 0.7 + (p.phase || 0)) * 0.022;
          p.model.position.y = (Math.sin(t * 1.5 + (p.phase || 0)) + 1) * 0.008;
        }
      }
      if (p.cup) {
        // الكوباية بترتفع للبق وترجع
        const s2 = Math.max(0, Math.sin(t * 0.8 + p.phase * 1.7));
        p.cup.position.y = 0.95 + s2 * 0.27;
        p.cup.position.z = -0.23 + s2 * 0.05;
        p.cup.rotation.x = -s2 * 0.85;
      }
      const cyc = 27, at = (t + p.phase * 4.3) % cyc;
      const talking = at > 20 && at < 25.5;
      if (talking !== p.talkOn) { p.talkOn = talking; moved = true; }
      const want = p.walking ? p.walkYaw : p.pos.ry + (talking ? p.talkYaw : 0);
      if (Math.abs(want - p.yaw) > 0.003) {
        p.yaw += (want - p.yaw) * 0.07;
        moved = true;
      } else if (p.yaw !== want) { p.yaw = want; moved = true; }
      if (moved) {
        const hs = p.hidden ? 0.0001 : 1;
        const sc = (p.selected ? 1.06 : 1) * (p.hgt || 1) * hs;
        p.matrix.compose(
          new THREE.Vector3(p.pos.x, 0, p.pos.z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.yaw, 0)),
          new THREE.Vector3(sc, sc, sc));
        if (p.group) { p.group.position.set(p.pos.x, 0, p.pos.z); p.group.rotation.y = p.yaw; }
      }
    });
    force = force || moved;
    const local = new THREE.Matrix4(), world = new THREE.Matrix4();
    for (const b of this.peopleBuckets.values()) {
      if (!b.dynamic && !force) continue;
      b.items.forEach((it, i) => {
        const p = this.people[it.pi];
        if (it.anim) it.anim(local, it.local, t, p.phase);
        else local.copy(it.local);
        world.multiplyMatrices(p.matrix, local);
        b.mesh.setMatrixAt(i, world);
      });
      b.mesh.instanceMatrix.needsUpdate = true;
    }
    if (this.faceMeshes && this.faceMeshes.length) {
      const fq = new THREE.Quaternion(), fe = new THREE.Euler(), fp = new THREE.Vector3(), fs = new THREE.Vector3(1, 1.05, 1);
      for (const f of this.faceMeshes) {
        const p = this.people[f.pi];
        const ph = p.phase;
        fe.set(0.02 * Math.sin(t * 0.27 + ph * 1.7), 0.05 * Math.sin(t * 0.34 + ph) + (this.faceYaw || 0), 0);
        fq.setFromEuler(fe);
        fp.set(0, 1.262 + (f.yOff || 0), -0.045);
        f.local.compose(fp, fq, fs);
        f.mesh.matrix.multiplyMatrices(p.matrix, f.local);
        f.mesh.matrixWorldNeedsUpdate = true;
      }
    }
    if (this.spritesMode && this.spriteMeshes && this.spriteMeshes.length) {
      const cam = this.camera;
      const dt = Math.min(0.12, Math.max(0.001, t - (this._lastT || t)));
      this._lastT = t;
      for (const sp of this.spriteMeshes) {
        const m = sp.mesh;
        let walking = false;
        if (sp.path && sp.path.length) {
          const tgt = sp.path[sp.seg];
          const dx = tgt.x - m.position.x, dz = tgt.z - m.position.z;
          const d = Math.hypot(dx, dz);
          if (sp.waitT > 0) {
            sp.waitT -= dt;
          } else if (d > 0.14) {
            const st = Math.min(d, (sp.speed || 0.95) * dt);
            m.position.x += (dx / d) * st;
            m.position.z += (dz / d) * st;
            walking = true;
          } else {
            sp.waitT = tgt.wait || 0;
            sp.sit = !!tgt.sit;
            sp.seg = (sp.seg + 1) % sp.path.length;
          }
        }
        const sitting = sp.sit && sp.waitT > 0;
        const targetSy = sitting ? 0.78 : 1;
        m.scale.y += (targetSy - m.scale.y) * Math.min(1, dt * 7);
        m.position.y = (walking ? 0.045 * Math.abs(Math.sin(t * 7.2 + sp.phase)) : 0.006 * Math.sin(t * 1.5 + sp.phase));
        if (walking) {
          const tgt2 = sp.path[sp.seg];
          const wy = Math.atan2(-(tgt2.x - m.position.x), -(tgt2.z - m.position.z));
          let df = wy - sp.yaw;
          while (df > Math.PI) df -= Math.PI * 2;
          while (df < -Math.PI) df += Math.PI * 2;
          sp.yaw += df * Math.min(1, dt * 4);
        }
        m.rotation.y = sp.yaw;
        m.rotation.z = walking ? 0.016 * Math.sin(t * 7.2 + sp.phase) : 0;
        if (sp.cup) {
          const cyc = 7.0, ph2 = (t + sp.phase) % cyc;
          const up = ph2 < 3.2 ? Math.sin(ph2 / 3.2 * Math.PI) : 0;
          const fx = -Math.sin(sp.yaw), fz = -Math.cos(sp.yaw);
          const mouthY = sp.H * 0.78 * 0.78;
          sp.cup.position.set(m.position.x + fx * 0.22, 0.95 + up * (mouthY - 0.95), m.position.z + fz * 0.22);
          sp.cup.visible = up > 0.02;
        }
        if (sp.prop) {
          sp.prop.position.set(m.position.x + 0.36, 0, m.position.z + 0.12);
          sp.prop.rotation.y = m.rotation.y;
        }
        if (sp.wheelProp) {
          sp.wheelProp.position.set(m.position.x, 0, m.position.z + 0.05);
          sp.wheelProp.rotation.y = m.rotation.y;
        }
      }
    }
  }

  faceTexFor(i) {
    if (!this._faceTex) this._faceTex = [];
    const k = i % 12;
    if (!this._faceTex[k]) {
      const t = new THREE.TextureLoader().load('img/p' + String(k + 1).padStart(2, '0') + '.png');
      t.anisotropy = 4;
      if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
      this._faceTex[k] = t;
    }
    return this._faceTex[k];
  }

  async buildSprites() {
    if (this.spriteMeshes) for (const sp of this.spriteMeshes) this.scene.remove(sp.mesh);
    this.spriteMeshes = [];
    this._dc = new Map();
    this.buildBuffet();
    let SH = this._spriteShapes;
    if (!SH) {
      try {
        const r = await fetch('img/shapes.json?v=3', { cache: 'no-store' });
        SH = await r.json();
      } catch (e) { SH = {}; }
      this._spriteShapes = SH;
    }
    const capMat = new THREE.MeshStandardMaterial({ color: 0xEDE6DA, roughness: 0.82, metalness: 0, alphaTest: 0.5 });
    if (!this._atlasTex) {
      this._atlasTex = new THREE.TextureLoader().load('img/atlas.png?v=3', (t) => {
        t.anisotropy = 4;
        if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
        capMat.map = t;
        capMat.color.set(0xffffff);
        capMat.needsUpdate = true;
      });
    } else if (this._atlasTex.image && this._atlasTex.image.width) {
      capMat.map = this._atlasTex;
      capMat.color.set(0xffffff);
    } else {
      this._atlasTex.addEventListener && this._atlasTex.addEventListener('update', () => {});
    }
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xCFC3B2, roughness: 0.95, metalness: 0 });
    const D = 0.13;   // سماكة المجسم ١٣ سم

    const mk = (name, H, opts) => {
      const data = SH[name];
      let mesh = null;
      if (data && data.outer && data.outer.length > 2) {
        const sc = H;
        const shape = new THREE.Shape(data.outer.map(q => new THREE.Vector2(q[0] * sc, q[1] * sc)));
        for (const h of (data.holes || [])) {
          if (h.length > 2) shape.holes.push(new THREE.Path(h.map(q => new THREE.Vector2(q[0] * sc, q[1] * sc))));
        }
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: D, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.016,
          bevelSegments: 2, curveSegments: 3, steps: 1
        });
        const Wm = data.W * sc, x0 = data.x0 * sc;
        const at = data.atlas || [0, 0, 1, 1];
        const pos = geo.attributes.position, uv = geo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const uu = (pos.getX(i) - x0) / Wm, vv = pos.getY(i) / H;
          uv.setXY(i, at[0] + uu * at[2], 1 - (at[1] + (1 - vv) * at[3]));
        }
        uv.needsUpdate = true;
        geo.translate(-(x0 + Wm / 2), 0, -D / 2);
        geo.computeVertexNormals();
        mesh = new THREE.Mesh(geo, [capMat, sideMat]);
        mesh.castShadow = true;
        mesh.receiveShadow = false;
        mesh.userData.H = H;
      } else {
        mesh = new THREE.Mesh(new THREE.PlaneGeometry(H * 0.42, H),
          new THREE.MeshStandardMaterial({ color: 0xC9BFB0, side: THREE.DoubleSide }));
        mesh.position.y = H / 2;
      }
      const rec = Object.assign({
        mesh, H, phase: Math.random() * 6.28, seg: 0, waitT: 0,
        speed: 0.95, path: null, sit: false, prop: null, wheelProp: null, yaw: 0, cup: null
      }, opts || {});
      this.scene.add(mesh);
      this.spriteMeshes.push(rec);
      return rec;
    };

    const MEN = ['staff_man_briefcase_fullbody', 'staff_man_briefcase_standing', 'staff_man_climbing_arrow',
      'staff_man_desk_laptop_laugh', 'staff_man_flipchart_trophy', 'staff_man_glasses_desk_laptop',
      'staff_man_glasses_flipchart', 'staff_man_glasses_phone', 'staff_man_headset_callcenter',
      'staff_man_jumping', 'staff_man_laptop_sitting_cheer', 'staff_man_magnifier_job', 'staff_man_megaphone',
      'staff_man_network_gesture', 'staff_man_phone_thumbsup', 'staff_man_piechart_platform',
      'staff_man_presenting_suit', 'staff_man_running_briefcase'];
    const WOMEN = ['woman_black_suit_crossed', 'woman_blazer_standing', 'woman_glasses_suit', 'woman_holding_sign',
      'woman_laptop_blue_shirt', 'woman_ponytail_suit', 'woman_suit_glasses', 'woman_suit_side',
      'woman_suit_standing', 'woman_suit_striped', 'woman_suit_walking'];
    let mi = 0, wi = 0;

    const members = this.state?.members || [];
    const GATE = { 'mem-g1': [-3.4, 20.6], 'mem-g2': [3.4, 20.6] };
    const slotUse = new Map();
    const doorSlot = (deptId) => {
      const g = this.deptGroups.get(deptId);
      if (!g || !g.userData.center) return null;
      const c = g.userData.center;
      const S = [[-1.9, 5.0], [1.9, 5.0], [-3.5, 6.3], [3.5, 6.3], [0, 6.8]];
      const k = slotUse.get(deptId) || 0;
      slotUse.set(deptId, k + 1);
      const sl = S[k % S.length];
      return { x: c.x + sl[0], z: c.z + sl[1] };
    };

    members.forEach((mem, i) => {
      const p = this.people[i];
      if (!p) return;
      if (GATE[mem.id]) {
        const g = GATE[mem.id];
        const BUST = 0.95, LEG = 0.85;
        const r = mk('role_security_guard_waving', BUST);
        if (r.mesh.geometry && r.mesh.geometry.translate) r.mesh.geometry.translate(0, LEG, 0);
        const navy = new THREE.MeshStandardMaterial({ color: 0x2A3A5C, roughness: 0.85 });
        const shoeM = new THREE.MeshStandardMaterial({ color: 0x15181E, roughness: 0.7 });
        for (const sx of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.066, LEG, 10), navy);
          leg.position.set(sx * 0.085, LEG / 2, 0);
          leg.castShadow = true; r.mesh.add(leg);
          const sh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 0.27), shoeM);
          sh.position.set(sx * 0.085, 0.035, 0.05);
          sh.castShadow = true; r.mesh.add(sh);
        }
        const hips = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.18, 0.2), navy);
        hips.position.set(0, LEG - 0.03, 0);
        hips.castShadow = true; r.mesh.add(hips);
        r.mesh.position.set(g[0], 0, g[1]);
        r.yaw = mem.id === 'mem-g1' ? 0.25 : -0.25;
        r.mesh.rotation.y = r.yaw;
        return;
      }
      if (mem.id === 'mem-reception') {
        const wantTex = /[?&]tex=1/.test(location.search);
        const av = this.buildHumanoid(wantTex ? {
          skin: 0xE9B892, hair: 0xA85A45, top: 0x8E8B99, bottom: 0x4C5A72, shoe: 0x2A2A2E,
          tex: { head: 'img/tex/rec_head.png?v=2', torso: 'img/tex/rec_torso.png?v=2', legs: 'img/tex/rec_legs.png?v=2', shoes: 'img/tex/rec_shoes.png?v=2' }
        } : { skin: 0xE9B892, hair: 0xA85A45, top: 0x8E8B99, bottom: 0x4C5A72, shoe: 0x2A2A2E });
        av.position.set(17.6, 0, 3.4);
        av.rotation.y = -0.9;
        this.scene.add(av);
        this.humanoidTest = av;
        this.spriteMeshes.push({
          mesh: av, H: 1.75, phase: 0, seg: 0, waitT: 1e9, speed: 0, path: null,
          sit: false, prop: null, wheelProp: null, yaw: -0.9, cup: null, humanoid: true
        });
        return;
      }
      const female = !!p.female || mem.gender === 'f';
      const name = female ? WOMEN[wi++ % WOMEN.length] : MEN[mi++ % MEN.length];
      const sl = doorSlot(mem.deptId) || { x: p.pos.x, z: p.pos.z };
      const r = mk(name, 1.78 * (p.hgt || 1));
      r.speed = 0.55 + (i % 3) * 0.06;
      const dx = (i % 2 ? 1 : -1) * 1.1;
      r.path = [
        { x: sl.x, z: sl.z, wait: 3 + (i % 4) },
        { x: sl.x + dx, z: sl.z + 0.7, wait: 2 }
      ];
      r.mesh.position.set(sl.x, 0, sl.z);
      r.yaw = Math.atan2(-(dx), -(0.7));
      r.mesh.rotation.y = r.yaw;
    });

    // عامل نظافة بيمشي في الممر الرئيسي ومعه ممسحة
    const cl = mk('role_cleaner_mop', 1.76);
    cl.speed = 0.6;
    cl.path = [
      { x: 3, z: 13.5, wait: 2.5 }, { x: -9, z: 13.5, wait: 2 },
      { x: -9, z: 3.5, wait: 2 }, { x: 2, z: 3.5, wait: 2.5 }
    ];
    cl.mesh.position.set(3, 0, 13.5);
    cl.prop = this.makeMop();

    // عامل البوفيه ورا الكاونتر
    const bw = mk('role_waiter_tray_vest', 1.76);
    bw.speed = 0.45;
    bw.path = [{ x: 21.25, z: 13.85, wait: 3 }, { x: 21.25, z: 14.5, wait: 3 }];
    bw.mesh.position.set(21.25, 0, 13.85);

    // زوار داخلين وخارجين من البوابة
    for (let k = 0; k < 2; k++) {
      const v = mk(MEN[(k + 6) % MEN.length], 1.78);
      v.speed = 0.62 + k * 0.1;
      v.path = [
        { x: -1.6 + k * 3.2, z: 19.4, wait: 1.5 },
        { x: 6, z: 13.5, wait: 1.2 },
        { x: 15.6, z: 4.9, wait: 3.5 },
        { x: 7, z: 14, wait: 1.2 }
      ];
      v.mesh.position.set(-1.6 + k * 3.2, 0, 19.4);
    }

    // كرسي متحرك
    const wc = mk('role_wheelchair_man', 1.62);
    wc.speed = 0.42;
    wc.path = [
      { x: 2.4, z: 19.0, wait: 2.5 },
      { x: 5, z: 11, wait: 1.5 },
      { x: 11.5, z: 2.2, wait: 5 }
    ];
    wc.mesh.position.set(2.4, 0, 19.0);
    wc.wheelProp = this.makeWheelchair();

    // عملاء قاعدين على الكنب (ماعدا المخزن والإنتاج والطباعة)
    [].forEach((id, k) => {
      const g = this.deptGroups.get(id);
      if (!g || !g.userData.center) return;
      const c = g.userData.center;
      const nm = k % 2 ? WOMEN[(k + 3) % WOMEN.length] : MEN[(k + 9) % MEN.length];
      const sp = mk(nm, 1.76);
      sp.mesh.position.set(c.x + 2.4, 0, c.z + 2.3);
      sp.sit = true; sp.waitT = 1e9; sp.speed = 0;
      sp.mesh.scale.set(1, 0.78, 1);
      sp.yaw = Math.PI;
      sp.mesh.rotation.y = sp.yaw;
    });

    // عملاء على ترابيزات البوفيه + كوباية بتطلع للبؤ وترجع
    [[16.5, 11.4], [21.3, 11.4]].forEach(([tx, tz], k) => {
      const c = mk(k % 2 ? WOMEN[(k + 5) % WOMEN.length] : MEN[(k + 2) % MEN.length], 1.76);
      c.mesh.position.set(tx - 0.95, 0, tz + 0.15);
      c.sit = true; c.waitT = 1e9; c.speed = 0;
      c.mesh.scale.set(1, 0.78, 1);
      c.yaw = Math.PI * 0.85;
      c.mesh.rotation.y = c.yaw;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.1, 10), this.mat.white);
      cup.castShadow = true;
      this.scene.add(cup);
      c.cup = cup;
    });
  }

  /* ---------------- مجسم إنسان 3D حقيقي (Geometry مش صور) ---------------- */
  buildHumanoid(cfg = {}) {
    const C = Object.assign({
      skin: 0xE9B892, hair: 0xA85A45, top: 0x8E8B99, bottom: 0x4C5A72,
      shoe: 0x2A2A2E, shirt: 0xF4F2EC
    }, cfg || {});
    const g = new THREE.Group();
    const M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.85 : r });
    const skinM = M(C.skin, 0.7), hairM = M(C.hair, 0.75), topM = M(C.top, 0.88);
    const botM = M(C.bottom, 0.9), shoeM = M(C.shoe, 0.5), shirtM = M(C.shirt, 0.8);
    const darkM = M(0x241F1D, 0.45), whiteM = M(0xFFFFFF, 0.4), mouthM = M(0x9A4A46, 0.6);
    const T = cfg.tex || null;
    const texMat = (mat, url) => {
      const t = new THREE.TextureLoader().load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.offset.x = 0.25;
      mat.map = t; mat.color.set(0xffffff); mat.needsUpdate = true; return mat;
    };
    const headMat = T ? texMat(M(0xffffff, 0.8), T.head) : skinM;
    const bodyMat = T ? texMat(M(0xffffff, 0.85), T.torso) : topM;
    const legMat = T ? texMat(M(0xffffff, 0.9), T.legs) : botM;
    const footMat = T ? texMat(M(0xffffff, 0.7), T.shoes) : shoeM;
    const add = (geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx || 0, ry || 0, rz || 0);
      if (sx != null) m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
      m.castShadow = true;
      g.add(m); return m;
    };
    // رجلين: فخذ + سمانة + جزمة
    for (const sx of [-1, 1]) {
      add(new THREE.CapsuleGeometry(0.062, 0.32, 6, 14), legMat, sx * 0.09, 0.30, 0);
      add(new THREE.CapsuleGeometry(0.079, 0.33, 6, 14), legMat, sx * 0.098, 0.70, 0);
      add(new THREE.BoxGeometry(0.12, 0.07, 0.26), footMat, sx * 0.098, 0.035, 0.045);
    }
    // حوض + جسم
    add(new THREE.BoxGeometry(0.27, 0.16, 0.19), legMat, 0, 0.945, 0);
    add(new THREE.CapsuleGeometry(0.143, 0.33, 10, 18), bodyMat, 0, 1.215, 0, 0, 0, 0, 1.0, 1.0, 0.86);
    // قميص + ياقة + جاكيت
    if (!T) {
    // قميص على شكل V تحت الرقبة + ياقة + جاكيت
    add(new THREE.BoxGeometry(0.105, 0.28, 0.02), shirtM, 0, 1.235, 0.130);
    for (const sx of [-1, 1]) {
      add(new THREE.BoxGeometry(0.062, 0.30, 0.026), topM, sx * 0.060, 1.245, 0.140, 0, 0, sx * 0.30);
    }
    }
    // رقبة + راس
    add(new THREE.CylinderGeometry(0.044, 0.05, 0.09, 12), skinM, 0, 1.452, 0);
    add(new THREE.SphereGeometry(0.115, 32, 24), headMat, 0, 1.598, 0, 0, 0, 0, 1, 1.08, 0.98);
    if (!T) {
    // شعر: قبة فوق الراس (من غير ما تغطي الوش) + كتلة ورا
    add(new THREE.SphereGeometry(0.125, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM, 0, 1.600, -0.004, -0.20, 0, 0, 1.03, 1.02, 1.05);
    add(new THREE.CapsuleGeometry(0.072, 0.16, 8, 18), hairM, 0, 1.500, -0.082, 0, 0, 0, 1.10, 1.0, 0.60);
    // وش: عيون + حواجب + فم + مناخير
    const noseM = M(0xDEA583, 0.7);
    for (const sx of [-1, 1]) {
      add(new THREE.SphereGeometry(0.0155, 14, 12), whiteM, sx * 0.040, 1.606, 0.099, 0, 0, 0, 1, 1, 0.65);
      add(new THREE.SphereGeometry(0.0092, 12, 10), darkM, sx * 0.040, 1.606, 0.109);
      add(new THREE.BoxGeometry(0.032, 0.007, 0.010), darkM, sx * 0.041, 1.630, 0.100, 0, 0, sx * -0.10);
    }
    add(new THREE.BoxGeometry(0.042, 0.010, 0.010), mouthM, 0, 1.552, 0.103);
    add(new THREE.ConeGeometry(0.012, 0.030, 12), noseM, 0, 1.580, 0.110, Math.PI * 0.5, 0, 0);
    }
    // دراعات: كتف + عضد + ساعد + كف
    for (const sx of [-1, 1]) {
      add(new THREE.SphereGeometry(0.05, 14, 12), bodyMat, sx * 0.145, 1.372, 0);
      add(new THREE.CapsuleGeometry(0.047, 0.20, 8, 14), bodyMat, sx * 0.163, 1.245, 0, 0, 0, sx * 0.07);
      add(new THREE.CapsuleGeometry(0.041, 0.18, 8, 14), bodyMat, sx * 0.172, 1.045, 0.006, 0, 0, sx * 0.035);
      add(new THREE.SphereGeometry(0.047, 12, 10), skinM, sx * 0.178, 0.928, 0.012, 0, 0, 0, 1, 1.15, 1);
    }
    g.userData.humanoid = true;
    g.userData.height = 1.74;
    return g;
  }

  makeMop() {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.5, 8), this.mat.wood);
    stick.position.set(0, 0.75, 0);
    stick.rotation.z = 0.16;
    g.add(stick);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.2), this.mat.fabricDark);
    head.position.set(0.12, 0.06, 0);
    g.add(head);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.26, 14), this.mat.accent);
    bucket.position.set(-0.42, 0.13, 0.1);
    g.add(bucket);
    this.scene.add(g);
    return g;
  }

  makeWheelchair() {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.52), this.mat.darkMetal);
    seat.position.set(0, 0.48, 0);
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.07), this.mat.darkMetal);
    back.position.set(0, 0.74, 0.26);
    g.add(back);
    for (const sx of [-0.33, 0.33]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 18), this.mat.metal);
      w.position.set(sx, 0.28, 0.02);
      w.rotation.y = Math.PI / 2;
      g.add(w);
    }
    for (const sx of [-0.2, 0.2]) {
      const fw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12), this.mat.metal);
      fw.position.set(sx, 0.12, -0.34);
      fw.rotation.y = Math.PI / 2;
      g.add(fw);
    }
    this.scene.add(g);
    return g;
  }

  buildBuffet() {
    if (this._buffet) return;
    const g = new THREE.Group();
    const cx = 19.0, cz = 14.2;
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 0.85), this.mat.green);
    counter.position.set(cx, 0.5, cz);
    g.add(counter);
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.09, 1.02), this.mat.woodLight);
    top.position.set(cx, 1.045, cz);
    g.add(top);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.44, 0.05, 0.9), this.mat.accent);
    trim.position.set(cx, 0.12, cz);
    g.add(trim);
    const mach = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.52, 0.42), this.mat.darkMetal);
    mach.position.set(cx - 1.0, 1.35, cz);
    g.add(mach);
    // أطباق أكل على الكاونتر: طبق رئيسي + طبق جانب
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xF6F2EA, roughness: 0.5 });
    const fMeat = new THREE.MeshStandardMaterial({ color: 0x8B4A2B, roughness: 0.85 });
    const fRice = new THREE.MeshStandardMaterial({ color: 0xE3B04B, roughness: 0.85 });
    const fVeg  = new THREE.MeshStandardMaterial({ color: 0x4E7C3A, roughness: 0.85 });
    const mkPlate = (px, pz, r, foods) => {
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.82, 0.035, 22), plateMat);
      pl.position.set(px, 1.108, pz); pl.castShadow = true; g.add(pl);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.95, 0.017, 6, 24), plateMat);
      ring.rotation.x = Math.PI / 2; ring.position.set(px, 1.125, pz); g.add(ring);
      foods.forEach((f) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(f[2], 10, 8), f[4]);
        m.scale.set(1, f[3], 1); m.position.set(px + f[0], 1.14, pz + f[1]);
        m.castShadow = true; g.add(m);
      });
    };
    mkPlate(cx - 0.72, cz, 0.27, [[0, 0, 0.13, 0.62, fMeat], [-0.1, 0.09, 0.09, 0.5, fRice], [0.11, 0.08, 0.08, 0.45, fVeg]]);
    mkPlate(cx + 0.62, cz, 0.2, [[0, 0, 0.1, 0.55, fVeg], [0.07, -0.06, 0.07, 0.4, fRice]]);

    // محطة مشروبات منفصلة جانب الكاونتر (أكواب + ترمس + ماكينة)
    const dTbl = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.75, 0.75), this.mat.woodLight);
    dTbl.position.set(22.5, 0.375, 14.15); dTbl.castShadow = true; g.add(dTbl);
    const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.85), this.mat.white);
    dTop.position.set(22.5, 0.78, 14.15); g.add(dTop);
    const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.46, 14), this.mat.darkMetal);
    thermos.position.set(22.27, 1.04, 14.0); thermos.castShadow = true; g.add(thermos);
    const tLid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.08, 14), this.mat.accent);
    tLid.position.set(22.27, 1.31, 14.0); g.add(tLid);
    const coffeeM = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.32), this.mat.darkMetal);
    coffeeM.position.set(22.81, 1.03, 14.1); coffeeM.castShadow = true; g.add(coffeeM);
    for (let i = 0; i < 4; i++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.1, 10), this.mat.white);
      cup.position.set(22.47 + (i % 2) * 0.17, 0.86, 14.36 + Math.floor(i / 2) * 0.14);
      g.add(cup);
    }

    // لافتة البوفيه فوق الكاونتر
    const blab = this.labelSprite('البوفيه', '#0B3D33');
    blab.position.set(cx, 2.45, cz - 0.3);
    blab.scale.set(2.2, 0.58, 1);
    g.add(blab);
    [[16.4, 11.5], [21.4, 11.5]].forEach(([tx, tz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 8), this.mat.darkMetal);
      leg.position.set(tx, 0.36, tz);
      g.add(leg);
      const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 20), this.mat.woodLight);
      tt.position.set(tx, 0.75, tz);
      g.add(tt);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1 + 0.5;
        const px = tx + Math.cos(a) * 0.95, pz = tz + Math.sin(a) * 0.95;
        const ch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.36), this.mat.fabric);
        ch.position.set(px, 0.42, pz);
        g.add(ch);
        const chb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.4, 0.06), this.mat.fabric);
        chb.position.set(px + Math.cos(a) * 0.17, 0.62, pz + Math.sin(a) * 0.17);
        chb.rotation.y = -a;
        g.add(chb);
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.42, 6), this.mat.darkMetal);
        lg.position.set(px, 0.21, pz);
        g.add(lg);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 10), this.mat.white);
        cup.position.set(tx + Math.cos(a) * 0.3, 0.82, tz + Math.sin(a) * 0.3);
        g.add(cup);
      }
    });
    this.scene.add(g);
    this._buffet = g;
  }

  /* ---------------- شخصية الاستقبال: موديل GLB حقيقي ---------------- */
  safeRecolor(baseCanvas, hex, male) {
    try {
      const out = window.recolorClothingTexture(baseCanvas, hex, { rule: male ? 'darks' : 'neutrals' });
      if (out && out.width) {
        const t = out.getContext('2d').getImageData(0, 0, out.width, out.height);
        if (t && t.data && t.data.length) return out;
      }
    } catch (e) { window.__recolorErr = String((e && e.message) || e); }
    const W = baseCanvas.width, H = baseCanvas.height;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.drawImage(baseCanvas, 0, 0);
    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    const c = new THREE.Color(hex);
    const loV = male ? 0.02 : 0.10, hiV = male ? 0.40 : 0.82, maxS = male ? 0.45 : 0.24;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const sat = mx > 0 ? (mx - mn) / mx : 0;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (sat > maxS || lum < loV || lum > hiV) continue;
      const k = male ? 1.15 : Math.min(1.5, lum * 1.85);
      d[i] = Math.min(255, c.r * 255 * k);
      d[i + 1] = Math.min(255, c.g * 255 * k);
      d[i + 2] = Math.min(255, c.b * 255 * k);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }

  makeTemplate(gltf, targetH) {
    const root = gltf.scene;
    root.updateMatrixWorld(true);
    let srcMesh = null, srcMat = null;
    root.traverse((o) => {
      if (!srcMesh && o.isMesh && o.material && o.material.map) { srcMesh = o; srcMat = o.material; }
    });
    if (!srcMesh) return null;
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3(); box.getSize(size);
    const scl = targetH / (size.y || 1);
    // ننزّل الـbasecolor لـ512 مرة واحدة قبل الريكولور
    const SZ = 512;
    const small = document.createElement('canvas'); small.width = SZ; small.height = SZ;
    const g = small.getContext('2d', { willReadFrequently: true });
    g.drawImage(srcMat.map.image, 0, 0, SZ, SZ);
    return { geometry: srcMesh.geometry, material: srcMat, scl: scl, yOff: -box.min.y, base: small, flipY: !!srcMat.map.flipY };
  }

  spawnTeamModels() {
    const tpl = this.templates || [];
    if (!tpl.length) { window.__heroErr = 'no templates'; return; }
    const items = (this.manifest && (this.manifest.items || this.manifest)) || [];
    let made = 0, heavyUsed = 0;
    const colors = [];
    this.people.forEach((p, idx) => {
      const isClient = p.member.kind === 'client';
      if (p.member.uniform === 'guard') return;   // الأمن ليهم موديل راجل
      const item = isClient ? { hex: '#5b6b7a' } : (items[idx % (items.length || 1)] || {});
      const male = false;
      heavyUsed++;
      // كل الفريق ستات من موديل Tripo الواقعي (تغيير لون اللبس) — ماعدا الأمن
      const t = (p.member.isOwner && tpl[1]) ? tpl[1] : tpl[0];
      const ROLE_HEX = { 'mem-reception': '#243B55', 'mem-cleaner': '#4E6B57', 'mem-buffet': '#8A6A3A' };
      const hex = ROLE_HEX[p.member.id] || item.hex || '#4a4a4a';
      const canvas = this.safeRecolor(t.base, hex, male);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = t.flipY;
      tex.anisotropy = 4;
      const mat = t.material.clone();
      mat.map = tex;
      const mesh = new THREE.Mesh(t.geometry, mat);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.frustumCulled = false;
      mesh.position.y = t.yOff;
      const holder = new THREE.Group();
      holder.scale.setScalar(t.scl);
      holder.position.set(p.pos.x, 0, p.pos.z);
      holder.rotation.y = p.yaw;
      holder.add(mesh);
      this.scene.add(holder);
      p.model = holder;
      p.hidden = true;
      const FIX = {
        // الاستقبال: جوه الكاونتر ووشها للزوار
        'mem-reception': { x: 19.0, z: -1.0, yaw: Math.PI },
        // الأمن: قدام البوابة الرئيسية من بره
        'mem-g1': { x: 0, z: 22.6, yaw: Math.PI },
        // عامل البوفيه: ركن البوفيه
        'mem-buffet': { x: 22.7, z: 16.5, yaw: Math.PI },
        // النظافة: مسار متحرك بين الأقسام
        'mem-cleaner': { x: -18, z: -4.75, yaw: Math.PI / 2, pace: { from: -18, to: 9 } },
        // السكرتارية: جوه غرفة الإدارة
        'mem-1a': { x: -16.4, z: -20.4, yaw: 0 }
      }[p.member && p.member.id];
      if (FIX) {
        p.pos.x = FIX.x; p.pos.z = FIX.z; p.yaw = FIX.yaw;
        p.home = { x: FIX.x, z: FIX.z, y: 0 };
        p.wander = { x: 0, z: 0 };
        p.mode = FIX.pace ? 'pace' : 'station';
        if (FIX.pace) { p.pace = FIX.pace; p.phase = 0; } else { p.pace = null; }
        holder.position.set(p.pos.x, 0, p.pos.z);
        holder.rotation.y = p.yaw;
      }
      p.matrix.compose(new THREE.Vector3(p.pos.x, 0, p.pos.z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.yaw, 0)),
        new THREE.Vector3(0.0001, 0.0001, 0.0001));
      made++;
      colors.push(hex);
    });
    this.updatePeople(this.time, true);
    window.__teamOk = made;
    window.__teamColors = colors.slice(0, 6);
  }

  buildReceptionSign() {
    const lab = this.labelSprite('الاستقبال', '#0B3D33');
    lab.position.set(19.0, 2.95, -2.95);
    lab.scale.set(1.5, 0.42, 1);
    this.scene.add(lab);
  }

  loadGuards() {
    const loader = new GLTFLoader();
    this.guardMixers = this.guardMixers || [];
    window.__guards = 0;
    const guards = this.people.filter((p) => p.member && p.member.uniform === 'guard');
    const buf = this.people.find((p) => p.member && (p.member.id === 'buf-1' || p.member.id === 'mem-buffet'));
    const walker = this.people.find((p) => p.member && p.member.id === 'mem-2');
    const jobs = [];
    guards.slice(0, 1).forEach((p) => jobs.push({ url: 'models/soldier.glb?v=2', person: p, h: 1.80, anim: true }));
    guards.slice(1).forEach((p) => { p.hidden = true; });

    window.__jobIds = jobs.map((j) => (j.person.member && j.person.member.id) || '?');
    jobs.forEach((job, ji) => {
      loader.load(job.url, (gltf) => {
        try {
          const p = job.person;
          const root = gltf.scene;
          root.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3(); box.getSize(size);
          const scl = job.h / (size.y || 1);
          root.scale.setScalar(scl);
          root.updateMatrixWorld(true);
          const b2 = new THREE.Box3().setFromObject(root);
          root.position.y = -b2.min.y;
          root.traverse((o) => {
            if (!o.isMesh) return;
            o.castShadow = false;
            o.frustumCulled = false;
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach((m) => {
              if (!m) return;
              if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
              if (job.hex && m.map && typeof window.recolorClothingTexture === 'function') {
                const cv = document.createElement('canvas');
                const S = 512; cv.width = S; cv.height = S;
                cv.getContext('2d').drawImage(m.map.image, 0, 0, S, S);
                const tinted = this.safeRecolor(cv, job.hex, true);
                const t2 = new THREE.CanvasTexture(tinted);
                t2.colorSpace = THREE.SRGBColorSpace;
                t2.flipY = !!m.map.flipY;
                m.map = t2;
                m.needsUpdate = true;
              }
            });
          });
          const holder = new THREE.Group();
          holder.position.set(p.pos.x, 0, p.pos.z);
          holder.rotation.y = p.yaw;
          holder.add(root);
          this.scene.add(holder);
          p.model = holder;
          p.hidden = true;
          p.matrix.compose(new THREE.Vector3(p.pos.x, 0, p.pos.z),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.yaw, 0)),
            new THREE.Vector3(0.0001, 0.0001, 0.0001));
          if (job.pace) {
            if (!p.home) p.home = { x: p.pos.x, z: p.pos.z, y: p.pos.y };
            p.pace = { from: -1.3, to: 2.9 };
            p.phase = 0.6;
          }
          if (job.person && job.person.member && job.person.member.id === 'mem-2') {
            // مرسال بيمشي في الممر الرئيسي
            p.home = { x: -16, z: 4.75, y: 0 };
            p.pos.x = -16; p.pos.z = 4.75;
            p.mode = 'pace';
            p.pace = { from: -19, to: 10 };
            p.phase = 0;
            p.yaw = Math.PI / 2;
            holder.position.set(p.pos.x, 0, p.pos.z);
          }
          if (job.anim && gltf.animations && gltf.animations.length) {
            const mixer = new THREE.AnimationMixer(root);
            mixer.clipAction(gltf.animations[0]).play();
            p.mixer = mixer;
            this.guardMixers.push(mixer);
          } else if (!job.pace) {
            p.sway = true;
          }
          window.__guards++;
        } catch (e) {
          window.__guardErr = 'cb: ' + String((e && e.message) || e);
        }
      }, undefined, (e) => { window.__guardErr = 'load ' + job.url + ': ' + String((e && e.message) || e); });
    });
  }

  loadTeamModels() {
    if (this.templates || this._teamLoading) return;
    this._teamLoading = true;
    const loader = new GLTFLoader();
    try { loader.setMeshoptDecoder(MeshoptDecoder); } catch (e) { window.__heroErr = 'meshopt: ' + e; }
    const load = (u) => new Promise((res, rej) => loader.load(u, res, undefined, rej));
    const man = fetch('models/manifest.json?v=2').then((r) => r.json()).catch(() => null);
    Promise.all([load('models/char_woman.glb?v=3'), load('models/char_orig_02.glb?v=3'), man]).then((r) => {
      this.manifest = r[2];
      this.templates = [this.makeTemplate(r[0], 1.65), this.makeTemplate(r[1], 1.65)].filter(Boolean);
      this.spawnTeamModels();
      this.loadGuards();
      window.__heroOk = { templates: this.templates.length };
    }).catch((e) => { window.__heroErr = String((e && e.message) || e); });
  }

  highlight(id) {
    for (const p of this.people) {
      p.selected = p.member.id === id;
      const sc = p.selected ? 1.06 : 1;
      p.matrix.compose(
        new THREE.Vector3(p.pos.x, 0, p.pos.z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p.yaw, 0)),
        new THREE.Vector3(sc, sc, sc));
    }
    for (const [mid, rec] of this.members) {
      const on = mid === id;
      const ring = rec.group.userData.ring;
      if (ring) ring.material.opacity = on ? 1 : 0.8;
      const lb = rec.group.userData.label;
      if (lb) lb.material.opacity = on ? 1 : 0.96;
    }
    this.updatePeople(this.time, true);
  }

  /* ---------------- public API ---------------- */
  setState(state) {
    const first = !this.state;
    this.state = state;
    this.buildDepartments();
    this.buildPeople();
    this.drawBoard();
    this.loadTeamModels();
    // ?cam=overview|reception|gate|top — كاميرا ثابتة للقطات
    try {
      const q = new URLSearchParams(location.search).get('cam');
      const P = {
        overview: [-3, 1.0, -4, 34, 0.55, 0.95],
        reception: [17.5, 1.2, 2.5, 7, 0.95, 1.15],
        gate: [0, 1.1, 18.0, 9, 0.3, 1.1],
        paper: [19.35, 1.19, 0.12, 1.15, 0.08, 1.32],
        top: [0, 0, 0, 44, 0.0, 0.18]
      }[q || ''];
      if (P) {
        const applyP = () => {
          this.cam.target.set(P[0], P[1], P[2]);
          this.cam.radius = P[3]; this.cam.theta = P[4]; this.cam.phi = P[5];
          this.applyCamera();
        };
        applyP();
        setTimeout(applyP, 2500);
        setTimeout(applyP, 6000);
        setTimeout(applyP, 12000);
      }
    } catch (e) {}
    if (first) this.focus('home');
  }

  setQuality(q) {
    this.quality = q;
    this.renderer.setPixelRatio(q === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    const size = q === 'low' ? 1024 : 2048;
    if (this.keyLight) {
      this.keyLight.shadow.mapSize.set(size, size);
      if (this.keyLight.shadow.map) { this.keyLight.shadow.map.dispose(); this.keyLight.shadow.map = null; }
    }
    if (this.dust) this.dust.visible = q !== 'low';
    this.resize();
  }

  homeView() {
    if (this.camera.aspect >= 1) {
      return { target: new THREE.Vector3(0, 0.6, 0), radius: 44, theta: 0.42, phi: 0.76 };
    }
    // موبايل: نقرّب على نص المكتب بدل ما المكتب كله يبقى شريط صغير
    return { target: new THREE.Vector3(0.6, 0.7, 0.4), radius: 33, theta: 0.42, phi: 0.8 };
    const pts = [...this.deptGroups.values()].map(g => g.position);
    const xs = pts.map(p => p.x), zs = pts.map(p => p.z);
    const cx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0;
    const cz = zs.length ? (Math.min(...zs) + Math.max(...zs)) / 2 : 0;
    const halfW = (xs.length ? (Math.max(...xs) - Math.min(...xs)) / 2 : 6) + 6.2;
    const halfD = (zs.length ? (Math.max(...zs) - Math.min(...zs)) / 2 : 6) + 4.4;
    const vfov = (this.camera.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.camera.aspect);
    const needW = halfW / Math.tan(hfov / 2);
    const needD = halfD / Math.tan(vfov / 2);
    return {
      target: new THREE.Vector3(cx - 0.8, 1.0, cz + 1.2),
      radius: clamp(Math.max(needW, needD * 0.92) * 1.14, 16, 70),
      theta: 0.08, phi: 0.58
    };
  }

  focus(kind, id) {
    if (kind === 'home') { this.flyTo(this.homeView()); return; }
    if (kind === 'door') { this.flyTo(this.doorView(), 1100); return; }
    if (kind === 'dept') {
      const g = this.deptGroups.get(id);
      if (!g) return;
      const oc = g.userData.center;
      const c = oc.clone();
      // جوّه الغرفة، من ناحية الباب، على مستوى النظر
      this.flyTo({ target: new THREE.Vector3(oc.x, 1.15, oc.z - 0.6), radius: this.camera.aspect < 1 ? 5.4 : 4.4, theta: 0, phi: 1.30 }, 900);
      return;
      // الكاميرا بتستهدف وسط شغل القسم (الموظفين) مش وسط السجادة الفاضية
      let px = 0, pz = 0, n = 0;
      for (const rec of this.members.values()) {
        if (rec.member && rec.member.deptId === id) { px += rec.group.position.x; pz += rec.group.position.z; n++; }
      }
      if (n) { c.x = oc.x * 0.35 + (px / n) * 0.65; c.z = oc.z * 0.35 + (pz / n) * 0.65; }
      const dist = Math.hypot(oc.x, oc.z);
      // الكاميرا بتقف بين نص المكتب والقسم، فبتشوف القسم ومحتواه من قدّام
      const theta = dist > 0.8 ? Math.atan2(-oc.x, -oc.z) : 0.35;
      const portrait = this.camera.aspect < 1 ? 1.34 : 1;
      const radius = clamp(8.6 + dist * 0.2, 9, 11.5) * portrait;
      const back = dist > 0.8 ? 0.7 : 0;
      this.flyTo({
        target: new THREE.Vector3(c.x - Math.sin(theta) * back, 1.35, c.z - Math.cos(theta) * back),
        radius, theta, phi: 1.34
      }, 950);
      return;
    }
    if (kind === 'member') {
      const rec = this.members.get(id);
      if (rec) {
        this.selected = id;
        this.highlight(id);
        const p = rec.group.position.clone();
        this.flyTo({ target: new THREE.Vector3(p.x, 1.1, p.z), radius: 6.5, theta: 0.3, phi: 0.98 });
      }
      return;
    }
    if (kind === 'meeting') { this.flyTo({ target: this.meeting.center.clone(), radius: 13, theta: 0.55, phi: 0.9 }); return; }
    if (kind === 'reception') { this.flyTo({ target: new THREE.Vector3(19, 1, 0), radius: 8, theta: 0.9, phi: 1.1 }); return; }
    if (kind === 'vault') {
      const p = this.vaultPos || new THREE.Vector3(9.8, 1, 8);
      this.flyTo({ target: new THREE.Vector3(p.x, 1.2, p.z), radius: 8, theta: 0.1, phi: 0.95 });
      return;
    }
    if (kind === 'board') { this.flyTo({ target: new THREE.Vector3(-0.5, 3.4, -ROOM.d / 2 + 1), radius: 13, theta: 0.12, phi: 0.78 }); }
  }

  // دخول من الباب بمستوى النظر
  doorView() {
    return { target: new THREE.Vector3(0, 1.55, 11.5), radius: 8.5, theta: 0, phi: 1.52 };
  }

  // مشي على أرضية المكتب (بنحرّك نقطة النظر نفسها)
  walk(dx, dz) {
    const t = this.cam.target;
    t.x = clamp(t.x + dx, -ROOM.w / 2 + 1.6, ROOM.w / 2 - 1.6);
    t.z = clamp(t.z + dz, -ROOM.d / 2 + 1.6, ROOM.d / 2 - 1.6);
  }

  flyTo(to, dur = 700) {
    this.fly = {
      from: { target: this.cam.target.clone(), radius: this.cam.radius, theta: this.cam.theta, phi: this.cam.phi },
      to: { target: to.target, radius: to.radius, theta: to.theta, phi: to.phi },
      t0: performance.now(), dur
    };
  }

  applyCamera() {
    const { target, radius, theta, phi } = this.cam;
    const x = target.x + radius * Math.sin(phi) * Math.sin(theta);
    const y = target.y + radius * Math.cos(phi);
    const z = target.z + radius * Math.sin(phi) * Math.cos(theta);
    this.camera.position.set(x, Math.max(y, 1.2), z);
    this.camera.lookAt(target);
  }

  /* ---------------- input ---------------- */
  bindInput() {
    const el = this.canvas;
    const keys = new Set();
    const onKey = (e, down) => {
      const k = (e.key || '').toLowerCase();
      if (!['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (down) keys.add(k); else keys.delete(k);
      e.preventDefault();
    };
    window.addEventListener('keydown', e => onKey(e, true));
    window.addEventListener('keyup', e => onKey(e, false));
    this._keys = keys;
    let dragging = false, moved = 0, lastX = 0, lastY = 0;
    const pointers = new Map();
    let pinchDist = 0;

    const onDown = (e) => {
      if (this.tour) this.stopTour();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { el.setPointerCapture?.(e.pointerId); } catch (_) { /* synthetic or stale pointer */ }
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const onMove = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist) {
          this.cam.radius = clamp(this.cam.radius * (pinchDist / Math.max(d, 1)), 6, 62);
          this.fly = null;
          this.applyCamera();
        }
        pinchDist = d;
        moved += 10;
        return;
      }
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      this.cam.theta -= dx * 0.005;
      this.cam.phi = clamp(this.cam.phi - dy * 0.004, 0.22, 1.56);
      this.fly = null;
      this.applyCamera();
    };
    const onUp = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchDist = 0;
      if (dragging && moved < 8) this.pick(e.clientX, e.clientY);
      dragging = false;
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    const onWheel = (e) => {
      e.preventDefault();
      this.cam.radius = clamp(this.cam.radius + Math.sign(e.deltaY) * 2.4, 6, 62);
      this.fly = null;
      this.applyCamera();
    };
    el.addEventListener('wheel', onWheel, { passive: false });

    this._disposeInput = () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
    };
  }

  pick(cx, cy) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const hits = ray.intersectObjects(this.pickables, false);
    if (!hits.length) return;
    const obj = hits[0].object;
    const memberId = obj.userData.memberId || (obj.parent && obj.parent.userData.memberId);
    const deptId = obj.userData.deptId;
    // defer so the panel does not open underneath the same click that opened it
    if (obj.userData.vault && this.opts.onSelectVault) { setTimeout(() => this.opts.onSelectVault(), 0); return; }
    if (memberId && this.opts.onSelectMember) setTimeout(() => this.opts.onSelectMember(memberId), 0);
    else if (deptId && this.opts.onSelectDept) setTimeout(() => this.opts.onSelectDept(deptId), 0);
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const wasPortrait = this._portrait;
    this._portrait = this.camera.aspect < 1;
    this.camera.fov = this._portrait ? 72 : 46;
    this.camera.updateProjectionMatrix();
    if (wasPortrait !== undefined && wasPortrait !== this._portrait && this.state) this.flyTo(this.homeView(), 400);
  }

  buildTourPath() {
    const rooms = [...this.deptGroups.values()].map(g => ({ x: g.position.x, z: g.position.z }));
    rooms.sort((a, b) => (a.z - b.z) || (a.x - b.x));
    const pts = [new THREE.Vector3(0, 11, 15.5), new THREE.Vector3(-6, 6.5, 12.5)];
    for (const r of rooms) {
      pts.push(new THREE.Vector3(r.x, 2.7, r.z + 6.0));
      pts.push(new THREE.Vector3(r.x, 1.9, r.z + 2.6));
      pts.push(new THREE.Vector3(r.x, 1.62, r.z - 0.5));
      pts.push(new THREE.Vector3(r.x, 1.9, r.z + 2.6));
      pts.push(new THREE.Vector3(r.x, 2.7, r.z + 6.0));
    }
    pts.push(new THREE.Vector3(0, 9, 15));
    this.tourCurve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.2);
    this.tourLen = this.tourCurve.getLength();
  }

  /* ---- جولة سينمائية: مشي هادي، دخول من الباب، بانوراما جوه كل غرفة، من غير اختراق حيطة ---- */
  buildTourShots() {
    const shots = [];
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const add = (p, l, d) => shots.push({ p: V(p[0], p[1], p[2]), l: V(l[0], l[1], l[2]), d: d });
    const EYE = 1.62, HIGH = 5.7;
    const depts = (this.state?.departments || []).filter(d => this.deptGroups.has(d.id));
    // الحسابات آخر محطة
    depts.sort((a, b) => (a.type === 'store' ? 1 : 0) - (b.type === 'store' ? 1 : 0));

    // ١) الاستقبال: نظرة واسعة ثم بانوراما هادية
    add([19.8, 2.2, 8.5], [19, 1.35, 1.2], 3200);
    add([18.6, EYE, 4.6], [19, 1.3, 0.4], 3000);
    add([18.6, EYE, 4.6], [14.8, 1.45, 1.4], 3000);
    add([18.6, EYE, 4.6], [22.6, 1.45, 1.4], 4200);
    add([18.6, EYE, 4.6], [19, 1.3, 0.8], 2200);

    let prevXZ = [18.6, 4.6];      // آخر مكان واقف فيه الكاميرا
    depts.forEach((dept, i) => {
      const g = this.deptGroups.get(dept.id);
      const c = g.userData.center;
      const sx = c.x, sz = c.z;
      const doorZ = sz + 4;
      const outZ = doorZ + 1.15;
      const inZ = doorZ - 2.4;
      // ٢) يطلع لفوق من مكانه، يطير فوق الحيطة، وينزل قدّام باب الغرفة
      add([prevXZ[0], HIGH, prevXZ[1]], [prevXZ[0], 1.5, prevXZ[1] - 2], 1600);
      add([sx, HIGH, outZ], [sx, 1.5, doorZ], 2200);
      add([sx, EYE, outZ], [sx, 1.5, sz], 1700);
      // ٣) دخول من الباب الفعلي
      add([sx, EYE, inZ], [sx, 1.45, sz - 1.8], 2100);
      // ٤) بانوراما ١٨٠° من اليمين للشمال على مهله
      add([sx, EYE, inZ], [sx + 3.4, 1.5, sz + 0.6], 2400);
      add([sx, EYE, inZ], [sx, 1.5, sz - 2.6], 3000);
      add([sx, EYE, inZ], [sx - 3.4, 1.5, sz + 0.6], 3000);
      add([sx, EYE, inZ], [sx, 1.5, sz - 1.8], 1600);
      // ٥) خروج من الباب
      add([sx, EYE, outZ], [sx, 1.55, doorZ + 2.2], 1700);
      prevXZ = [sx, outZ];
    });

    // ٦) رجوع لنقطة البداية
    add([prevXZ[0], HIGH, prevXZ[1]], [prevXZ[0], 1.5, prevXZ[1] - 3], 1600);
    add([0, HIGH, 13], [0, 1.4, -1], 3400);
    add([2, 9.2, 15], [2, 0.9, -3], 4200);
    return shots;
  }

  startTour() {
    this.fly = null;
    const shots = this.buildTourShots();
    if (!shots.length) return false;
    this.tour = {
      shots, i: 0, t0: (typeof performance !== 'undefined' ? performance.now() : 0), pause: false, pausedAt: 0,
      from: { p: this.camera.position.clone(), l: this.cam.target.clone() }
    };
    this.syncTourBtn('on');
    this.opts?.onTourChange?.('on');
    return true;
  }

  stopTour() {
    if (!this.tour) return false;
    this.tour = null;
    this.syncTourBtn('off');
    this.opts?.onTourChange?.('off');
    this.cam.target.set(0, 1.1, 0);
    this.flyTo(this.homeView(), 900);
    return true;
  }

  syncTourBtn(state) {
    if (typeof document === 'undefined') return;
    const b = document.getElementById('btnTour');
    if (!b) return;
    b.classList.toggle('on', state !== 'off');
    b.textContent = state === 'paused' ? 'كمّل التجول' : state === 'on' ? 'إيقاف التجول' : 'تجول';
  }

  toggleTour() {
    if (!this.tour) return this.startTour();
    const now = (typeof performance !== 'undefined' ? performance.now() : 0);
    if (!this.tour.pause) { this.tour.pausedAt = now; }
    else if (this.tour.pausedAt) { this.tour.t0 += now - this.tour.pausedAt; this.tour.pausedAt = 0; }
    this.tour.pause = !this.tour.pause;
    const st = this.tour.pause ? 'paused' : 'on';
    this.syncTourBtn(st);
    this.opts?.onTourChange?.(st);
    return st;
  }

  updateTour(now) {
    const T = this.tour;
    if (!T || T.pause) return;
    const t = now - T.t0;
    const nxt = T.shots[T.i];
    if (!nxt) { this.stopTour(); return; }
    const cur = T.i === 0 ? T.from : T.shots[T.i - 1];
    const k = Math.min(1, t / nxt.d);
    const e = k * k * (3 - 2 * k);            // ease in/out
    const px = cur.p.x + (nxt.p.x - cur.p.x) * e;
    const py = cur.p.y + (nxt.p.y - cur.p.y) * e;
    const pz = cur.p.z + (nxt.p.z - cur.p.z) * e;
    const lx = cur.l.x + (nxt.l.x - cur.l.x) * e;
    const ly = cur.l.y + (nxt.l.y - cur.l.y) * e;
    const lz = cur.l.z + (nxt.l.z - cur.l.z) * e;
    this.camera.position.set(px, py, pz);
    this.camera.lookAt(lx, ly, lz);
    if (k >= 1) { T.i++; T.t0 += nxt.d; }
  }

  loop() {
    this._raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min((now - (this._last || now)) / 1000, 0.05);
    this._last = now;
    this.time += dt;
    if (this.guardMixers) for (let gi = 0; gi < this.guardMixers.length; gi++) this.guardMixers[gi].update(dt);

    this._frames++;
    if (now - this._fpsT0 > 1000) {
      this.fps = Math.round((this._frames * 1000) / (now - this._fpsT0));
      this._frames = 0;
      this._fpsT0 = now;
      window.__officeFps = this.fps;
      this._slow = this.fps > 0 && this.fps < 24 ? (this._slow || 0) + 1 : 0;
      if (!this._downgraded && this.quality !== 'low' && this.time > 6 && this._slow >= 2) {
        this._downgraded = true;
        this.renderer.setPixelRatio(1);
        this.renderer.shadowMap.enabled = false;
        this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
      }
    }

    if (this.tour) {
      this.updateTour(now);
    } else if (this.fly) {
      const t = clamp((now - this.fly.t0) / this.fly.dur, 0, 1);
      const e = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      const f = this.fly.from, to = this.fly.to;
      this.cam.target.lerpVectors(f.target, to.target, e);
      this.cam.radius = f.radius + (to.radius - f.radius) * e;
      this.cam.theta = f.theta + (to.theta - f.theta) * e;
      this.cam.phi = f.phi + (to.phi - f.phi) * e;
      this.applyCamera();
      if (t >= 1) this.fly = null;
    }

    // اللافتات بحجم ثابت على الشاشة، وبتختفي لما الكاميرا تبقى قريبة منها
    const cp = this.camera.position;
    const lv = this._lv || (this._lv = new THREE.Vector3());
    // على الشاشات الضيقة (موبايل) بنصغّر اللافتات شوية عشان ماتزحمش الشاشة
    const asp = this.camera.aspect || 1.8;
    const lf = Math.max(0.62, Math.min(1, asp / 1.9));
    for (const g of this.deptGroups.values()) {
      const lb = g.userData.label;
      if (!lb) continue;
      lb.getWorldPosition(lv);
      const d = Math.max(6, cp.distanceTo(lv));
      lb.scale.set(d * 0.062 * lf, d * 0.0161 * lf, 1);
      lb.material.opacity = clamp((d - 5.5) / 3.5, 0, 1);
      lb.visible = d > 5.5;
    }
    for (const rec of this.members.values()) {
      const lb = rec.group.userData.label;
      if (!lb) continue;
      lb.getWorldPosition(lv);
      const d = Math.max(2.6, cp.distanceTo(lv));
      lb.scale.set(d * 0.145 * lf, d * 0.0387 * lf, 1);
      lb.material.opacity = clamp((d - 3.4) / 2, 0, 1) * clamp((44 - d) / 8, 0, 1);
      lb.visible = d > 3.4 && d < 44;
    }

    this.updatePeople(this.time);
    if (this.clockHands) {
      const d = new Date();
      const sec = d.getSeconds(), mn = d.getMinutes(), hr = d.getHours() % 12;
      this.clockHands.sec.rotation.z = -(sec / 60) * Math.PI * 2;
      this.clockHands.min.rotation.z = -((mn + sec / 60) / 60) * Math.PI * 2;
      this.clockHands.hour.rotation.z = -((hr + mn / 60) / 12) * Math.PI * 2;
    }
    this.mat.screenFace.emissiveIntensity = 0.62 + 0.09 * Math.sin(this.time * 1.3);
    if (this.quality !== 'low') {
      const t = this.time;
      if (this.dust) {
        this.dust.rotation.y = t * 0.012;
        this.dust.position.y = Math.sin(t * 0.25) * 0.18;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    this._disposeInput?.();
    this.renderer.dispose();
  }
}

function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
