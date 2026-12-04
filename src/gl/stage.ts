// Sabit WebGL tuvali: kutular, kaideler, ışıklar ve hafif bloom.
// Kaydırma durumu (SceneState) dışarıdan gelir; bu modül yalnızca çizer.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FLAVORS } from '../data/content';
import { drawLabel, drawLid } from './textures';
import { lerp, clamp, smooth, yieldToMain } from '../lib/util';
import type { SceneState } from '../scroll/scenes';

/**
 * Kalite basamakları (yüksekten düşüğe). Kalite yöneticisi (main.ts) FPS düştükçe
 * bir alt basamağa iner; geri çıkmaz (salınım olmasın).
 */
export const QUALITY_STEPS = [
  { dpr: 1.5, bloom: true },
  { dpr: 1.25, bloom: true },
  { dpr: 1, bloom: true },
  { dpr: 1, bloom: false },
] as const;

/** HDR parlaklık eşiği: etiketler ve krom yüzeyler altında, halkalar (×4) ve en sert speküler noktalar üstünde. */
const BLOOM_THRESHOLD = 2.2;

interface Can {
  grp: THREE.Group;
  lm: THREE.MeshPhysicalMaterial;
  dim: number;
}

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private tint = new THREE.PointLight(0x8c7bff, 6, 8);
  private glowM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  private glowT = new THREE.Color('#8c7bff');
  private glowCur = new THREE.Color('#8c7bff');
  private metal = new THREE.MeshPhysicalMaterial({ color: 0xd6d8dc, metalness: 1, roughness: 0.22 });
  private topM = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7, roughness: 0.28 });
  private podTop: THREE.Group;
  private podBot: THREE.Group;
  private cans: Can[] = [];
  private mobile = false;
  private useBloom = true;
  quality = 0;
  reduce = false;

  constructor(canvas: HTMLCanvasElement) {
    const R = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' }));
    R.setClearColor(0x000000, 0);
    R.toneMapping = THREE.NeutralToneMapping;
    R.toneMappingExposure = 1;
    R.outputColorSpace = THREE.SRGBColorSpace;

    this.cam.position.set(0, 0, 4.4);

    const kl = new THREE.SpotLight(0xffffff, 70, 12, 0.6, 0.6);
    kl.position.set(0, 4, 2);
    const rim = new THREE.DirectionalLight(0xffffff, 1.4);
    rim.position.set(-3, 1, -2);
    const fill = new THREE.DirectionalLight(0xffffff, 1.3);
    fill.position.set(2.5, 0.5, 4);
    this.tint.position.set(0, -1.4, 1.2);
    this.scene.add(kl, rim, fill, this.tint);

    this.podTop = this.pod(true);
    this.podBot = this.pod(false);

    // MSAA'lı HDR hedef + bloom (yalnızca eşik üstü: halkalar ve parlak noktalar)
    // (kenar yumuşatma bu hedefin MSAA'sıyla yapılır; varsayılan çerçeve arabelleği AA'sız)
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(R, rt);
    this.composer.addPass(new RenderPass(this.scene, this.cam));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.35, 0.35, BLOOM_THRESHOLD);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  /** Metal kaide: koyu gövde, krom disk ve iki ışıklı halka. */
  private pod(flip: boolean) {
    const dark = new THREE.MeshPhysicalMaterial({ color: 0x2a2a2e, metalness: 1, roughness: 0.35 });
    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe8e8ea, metalness: 1, roughness: 0.12 });
    const g = new THREE.Group();
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, y: number, ring = false) => {
      const mesh = new THREE.Mesh(geo, m);
      if (ring) mesh.rotation.x = Math.PI / 2;
      mesh.position.y = flip ? -y : y;
      g.add(mesh);
    };
    add(new THREE.CylinderGeometry(0.5, 0.54, 0.07, 64), dark, 0);
    add(new THREE.TorusGeometry(0.46, 0.012, 12, 96), this.glowM, 0.04, true);
    add(new THREE.CylinderGeometry(0.34, 0.38, 0.05, 64), chrome, 0.06);
    add(new THREE.TorusGeometry(0.26, 0.008, 12, 80), this.glowM, 0.09, true);
    add(new THREE.CylinderGeometry(0.2, 0.24, 0.04, 48), dark, 0.11);
    add(new THREE.CylinderGeometry(0.56, 0.5, 0.22, 64), dark, -0.14);
    this.scene.add(g);
    return g;
  }

  /** can.glb'yi yükler ve 5 kutuyu kurar. onProgress 0..1 */
  async load(onProgress: (p: number) => void) {
    // ortam yansıması (metal için); kendi görevinde üretilir
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.6;
    pmrem.dispose();
    await yieldToMain();
    const gltf = await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}can.glb`, (e) => {
      if (e.total) onProgress(e.loaded / e.total);
    });
    onProgress(1);
    const geo: Record<string, THREE.BufferGeometry> = {};
    gltf.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const m = o as THREE.Mesh;
        geo[(m.material as THREE.Material).name] = m.geometry;
      }
    });
    if (!geo.metal || !geo.label || !geo.top) throw new Error('can.glb malzeme grupları eksik');

    const lid = new THREE.CanvasTexture(drawLid(this.mobile ? 256 : 512));
    lid.colorSpace = THREE.SRGBColorSpace;
    this.topM.map = lid;
    this.renderer.initTexture(lid);

    const k = this.mobile ? 0.5 : 0.75;
    const aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    for (const f of FLAVORS) {
      // her etiketten sonra ana iş parçacığını serbest bırak (uzun görev / TBT olmasın)
      await yieldToMain();
      const t = new THREE.CanvasTexture(drawLabel(f, k));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = aniso;
      // GPU'ya yüklemeyi ilk karede toplu yapmak yerine burada tek tek yap
      this.renderer.initTexture(t);
      // emissiveMap: etiket ışıktan bağımsız canlı kalsın (soluk görünmesin)
      const lm = new THREE.MeshPhysicalMaterial({
        map: t, metalness: 0.25, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.15,
        emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.32,
      });
      const grp = new THREE.Group();
      const body = new THREE.Group();
      body.add(new THREE.Mesh(geo.metal, this.metal), new THREE.Mesh(geo.label, lm), new THREE.Mesh(geo.top, this.topM));
      body.scale.set(0.86, 1.12, 0.86);
      grp.add(body);
      this.scene.add(grp);
      this.cans.push({ grp, lm, dim: 1 });
    }
    // ilk karede gecikme olmasın diye shader'ları önceden derle
    await this.renderer.compileAsync(this.scene, this.cam);
  }

  setGlow(hex: string) {
    this.glowT.set(hex).lerp(new THREE.Color(0xffffff), 0.35);
  }

  /** Kalite basamağını uygular; en düşük basamaktaysa false döner. */
  setQuality(step: number): boolean {
    if (step >= QUALITY_STEPS.length) return false;
    this.quality = step;
    const q = QUALITY_STEPS[step];
    this.useBloom = q.bloom;
    this.bloom.enabled = q.bloom;
    // piksel oranı en fazla 2 (PROMPT), varsayılan basamakta 1.5
    const dpr = Math.min(devicePixelRatio, 2, q.dpr);
    this.renderer.setPixelRatio(dpr);
    const samples = dpr > 1.25 ? 2 : 4;
    for (const t of [this.composer.renderTarget1, this.composer.renderTarget2]) {
      if (t.samples !== samples) { t.samples = samples; t.dispose(); }
    }
    this.resize();
    return true;
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.mobile = w < 760;
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(w, h);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.cam.position.z = w / h < 0.75 ? 6.4 : w / h < 1.2 ? 5.2 : 4.4;
  }

  /**
   * Bir kare çizer.
   * @param s kaydırma sahne durumu
   * @param sel seçili tat, selF yumuşatılmış karusel konumu
   */
  render(s: SceneState, sel: number, selF: number, dt: number, t: number) {
    const { hero, focus, feat, turn, words, out } = s;
    const mobile = this.mobile, reduce = this.reduce;
    const fp = clamp((s.p - 0.3) / 0.46) * 4;

    // kaideler
    const podY = mobile ? 1.0 : 0.92;
    this.podTop.position.set(0, lerp(podY, podY + 1.2, 1 - hero), 0);
    this.podBot.position.set(0, lerp(-0.8, -2.2, 1 - hero), 0);
    this.podBot.scale.setScalar(0.82);
    this.podTop.scale.setScalar(0.9);
    this.podTop.visible = this.podBot.visible = hero > 0.01;
    const k = Math.min(1, dt * 4);
    this.glowCur.lerp(this.glowT, k);
    this.tint.color.copy(this.glowCur);
    // iyileştirme: yakın plandaki kutu aşırı aydınlanıp tonlamada solmasın
    this.tint.intensity = lerp(6, 2.5, focus);
    this.renderer.toneMappingExposure = lerp(1, 0.8, focus);
    // halkalar HDR'de bloom eşiğinin üstünde → yalnızca onlar ve parlak noktalar parlar
    this.glowM.color.copy(this.glowCur).multiplyScalar(this.useBloom ? 4 : 1);
    this.podTop.rotation.y = this.podBot.rotation.y = reduce ? 0 : t * 0.15;

    // kutular
    const n = FLAVORS.length;
    const idle = reduce ? 0 : Math.sin(t * 0.7) * 0.04;
    this.cans.forEach((c, i) => {
      let d = (((i - selF) % n) + n) % n;
      if (d > n / 2) d -= n;
      const ad = Math.abs(d);
      const sp = mobile ? 0.62 : 0.72;
      let x = d * sp * (1 + ad * 0.08);
      let y = 0.02 - ad * 0.06 + (i % 2 ? 0.04 : -0.03);
      let z = -ad * 0.55;
      let rz = -d * 0.16 + (ad < 0.5 ? -0.12 : 0);
      let ry = d * -0.5 + idle;
      let sc = 1 - ad * 0.05;
      // telefonda karuselde yalnızca 3 kutu
      if (mobile) sc *= 1 - smooth((ad - 1.15) / 0.5);

      if (i === sel) {
        // odak: büyür, sağa eğilir
        const fx = mobile ? 0 : 0.35, fy = mobile ? 0.15 : -0.05;
        x = lerp(x, fx, focus); y = lerp(y, fy, focus); z = lerp(z, 1.55, focus);
        rz = lerp(rz, -0.5, focus); ry = lerp(ry, 0.15, focus);
        // özellikler: arka yüz görünür
        x = lerp(x, mobile ? 0 : 0.3, feat); y = lerp(y, mobile ? 0.3 : -0.02, feat); z = lerp(z, 1.25, feat);
        rz = lerp(rz, -0.22, feat); ry = lerp(ry, -2.07 + (fp - 1.5) * 0.08, turn);
        // slogan: önde dönerek süzülür
        x = lerp(x, 0, words); y = lerp(y, 0, words); z = lerp(z, 0.55, words);
        rz = lerp(rz, 0.18, words);
        ry = lerp(ry, reduce ? -0.3 : (t * 0.4) % (Math.PI * 2), words);
        y += out * 1.8;
        sc = lerp(sc, 1, focus);
        c.dim += (1 - c.dim) * 0.1;
      } else {
        x += Math.sign(d || 1) * focus * 2.4;
        z -= focus * 1.5;
        sc *= 1 - focus * 0.4;
        c.dim += ((ad < 0.5 ? 1 : 0.78) - c.dim) * 0.1;
      }
      c.grp.visible = !(i !== sel && focus > 0.98) && sc > 0.01;
      y += reduce ? 0 : Math.sin(t * 1.1 + i) * 0.02;
      c.grp.position.set(x, y, z);
      c.grp.rotation.set(0.12, ry, rz);
      c.grp.scale.setScalar(sc);
      c.lm.color.setScalar(c.dim);
    });
    this.metal.color.setScalar(0.84);

    this.bloom.strength = 0.35 * Math.max(hero, 0.4);
    this.composer.render(dt);
  }
}
