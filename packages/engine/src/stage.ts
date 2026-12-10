import * as THREE from 'three';
import { getMaterials, setNightGlow } from '@ah/kit';

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** Half-size in metres of the area that receives sun shadows. */
  shadowExtent?: number;
  shadowMapSize?: number;
  shadows?: boolean;
  maxPixelRatio?: number;
}

export interface Stage3D {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  sky: THREE.Mesh;
  resize(): void;
  setShadowCentre(x: number, z: number): void;
  setNight(amount: number, lampLevel?: number): void;
  dispose(): void;
}

const SKY_TOP = new THREE.Color(0x6fa3d8);
const SKY_HORIZON = new THREE.Color(0xdfe9ee);
const SKY_GROUND = new THREE.Color(0xcfd6c4);

/** The same sky after dark, and the colour the horizon passes through at dusk. */
const NIGHT_TOP = new THREE.Color(0x060a18);
const NIGHT_HORIZON = new THREE.Color(0x1a2640);
const NIGHT_GROUND = new THREE.Color(0x0e131b);
const DUSK = new THREE.Color(0xf0a878);
const SUN_COLOR = new THREE.Color(0xfff1dc);
const MOON_COLOR = new THREE.Color(0xa8bcff);
const HEMI_SKY = [new THREE.Color(0xdcebff), new THREE.Color(0x6178b8)];
const HEMI_GROUND = [new THREE.Color(0x9a9278), new THREE.Color(0x1a2030)];

function makeSky(): THREE.Mesh {
  const geo = new THREE.SphereGeometry(4000, 24, 12);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: SKY_TOP.clone() },
      horizon: { value: SKY_HORIZON.clone() },
      ground: { value: SKY_GROUND.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * p;
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 horizon; uniform vec3 ground;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 c = h > 0.0 ? mix(horizon, top, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(horizon, ground, clamp(-h * 6.0, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  return mesh;
}

export interface Rig {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  sky: THREE.Mesh;
  setShadowCentre(x: number, z: number): void;
  /**
   * Day (0) to night (1): the sky darkens through dusk, the sun gives way to a moon and stars, and
   * lamps and windows light up, as brightly as `lampLevel` (0..1) says the age can manage.
   */
  setNight(amount: number, lampLevel?: number): void;
}

/** Stars over the upper half of the sky, and a moon where the sun was. */
function makeNightSky(sunDir: THREE.Vector3): { group: THREE.Group; stars: THREE.PointsMaterial; moon: THREE.MeshBasicMaterial } {
  const group = new THREE.Group();
  const pos: number[] = [];
  // the same stars every time
  let seed = 20261;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 620; i++) {
    const y = 0.04 + 0.96 * rnd();
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    pos.push(Math.cos(a) * r * 3900, y * 3900, Math.sin(a) * r * 3900);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const stars = new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const points = new THREE.Points(g, stars);
  points.frustumCulled = false;
  points.renderOrder = -999;
  group.add(points);
  const moon = new THREE.MeshBasicMaterial({ color: 0xf3f0e2, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(85, 28), moon);
  disc.position.copy(sunDir).multiplyScalar(3800);
  disc.lookAt(0, 0, 0);
  disc.renderOrder = -998;
  group.add(disc);
  group.visible = false;
  return { group, stars, moon };
}

/** A WebGL renderer set up the way every view in the project expects. */
export function createRenderer(
  canvas: HTMLCanvasElement,
  opts: { shadows?: boolean; maxPixelRatio?: number; preserveDrawingBuffer?: boolean } = {},
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: opts.preserveDrawingBuffer ?? false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxPixelRatio ?? 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = opts.shadows !== false;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  return renderer;
}

/** A scene with the standard sky, sun and soft fill light, and a camera to look at it with. */
export function createRig(
  renderer: THREE.WebGLRenderer,
  opts: { shadowExtent?: number; shadowMapSize?: number; shadows?: boolean; fog?: boolean } = {},
): Rig {
  const scene = new THREE.Scene();
  scene.background = SKY_HORIZON.clone();
  if (opts.fog !== false) scene.fog = new THREE.Fog(0xdfe9ee, 260, 1500);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 5000);

  const sky = makeSky();
  scene.add(sky);

  // image-based light from the sky itself, so glass picks up a believable reflection
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(makeSky());
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  scene.environmentIntensity = 0.45;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xdcebff, 0x9a9278, 0.75);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
  sun.position.set(-120, 190, 150);
  sun.castShadow = opts.shadows !== false;
  const e = opts.shadowExtent ?? 220;
  sun.shadow.camera.left = -e;
  sun.shadow.camera.right = e;
  sun.shadow.camera.top = e;
  sun.shadow.camera.bottom = -e;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 700;
  const size = opts.shadowMapSize ?? 4096;
  sun.shadow.mapSize.set(size, size);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.12 * (e / 220) * (4096 / size);
  sun.shadow.radius = 2.5;
  scene.add(sun);
  scene.add(sun.target);

  const sunOffset = sun.position.clone();

  const nightSky = makeNightSky(sunOffset.clone().normalize());
  scene.add(nightSky.group);
  const skyU = (sky.material as THREE.ShaderMaterial).uniforms;
  const fog = scene.fog as THREE.Fog | null;
  const horizon = new THREE.Color();
  let night = 0;
  let lamps = 1;
  const applyNight = () => {
    const n = night;
    // dusk colours the horizon on the way through
    const dusk = 4 * n * (1 - n);
    (skyU.top.value as THREE.Color).copy(SKY_TOP).lerp(NIGHT_TOP, n);
    horizon.copy(SKY_HORIZON).lerp(NIGHT_HORIZON, n).lerp(DUSK, dusk * 0.45);
    (skyU.horizon.value as THREE.Color).copy(horizon);
    (skyU.ground.value as THREE.Color).copy(SKY_GROUND).lerp(NIGHT_GROUND, n);
    (scene.background as THREE.Color).copy(horizon);
    fog?.color.copy(horizon);
    hemi.color.copy(HEMI_SKY[0]).lerp(HEMI_SKY[1], n);
    hemi.groundColor.copy(HEMI_GROUND[0]).lerp(HEMI_GROUND[1], n);
    hemi.intensity = 0.75 + (0.38 - 0.75) * n;
    sun.color.copy(SUN_COLOR).lerp(MOON_COLOR, n);
    sun.intensity = 2.6 + (0.6 - 2.6) * n;
    scene.environmentIntensity = 0.45 + (0.07 - 0.45) * n;
    nightSky.group.visible = n > 0.02;
    nightSky.stars.opacity = n * n;
    nightSky.moon.opacity = n * n;
  };
  // the buildings' own lights are shared by every scene, so each sets them as it is drawn
  scene.onBeforeRender = () => setNightGlow(night, lamps);

  // make sure the shared building materials exist before the first compile
  getMaterials();

  return {
    scene,
    camera,
    sun,
    hemi,
    sky,
    setShadowCentre(x, z) {
      sun.target.position.set(x, 0, z);
      sun.position.set(x + sunOffset.x, sunOffset.y, z + sunOffset.z);
      sun.target.updateMatrixWorld();
    },
    setNight(amount, lampLevel = 1) {
      const n = Math.min(1, Math.max(0, amount));
      lamps = lampLevel;
      if (n === night) return;
      night = n;
      applyNight();
    },
  };
}

/** Renderer, sky, sun and soft fill light shared by the town, the lineage street and the gallery. */
export function createStage(opts: StageOptions): Stage3D {
  const renderer = createRenderer(opts.canvas, opts);
  const rig = createRig(renderer, opts);
  const resize = () => {
    const w = opts.canvas.clientWidth || window.innerWidth;
    const h = opts.canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    rig.camera.aspect = w / h;
    rig.camera.updateProjectionMatrix();
  };
  resize();
  return {
    renderer,
    ...rig,
    resize,
    dispose() {
      renderer.dispose();
      // give the graphics memory back at once: the canvas is not used again
      renderer.forceContextLoss();
    },
  };
}
