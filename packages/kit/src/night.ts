import * as THREE from 'three';

/**
 * Night. Every model carries, per vertex, how it behaves after dark (`glow`, see `Builder.add`):
 * 0 for ordinary surfaces, GLOW_SELF for things that are themselves lights (a lamp's lantern, a
 * neon sign), GLOW_PANE for a window with a light on behind it, GLOW_WALL for a wall of glass, of
 * which some bays are lit. The shared materials read it and add light by the amount below, so a
 * whole town goes from day to night without rebuilding anything.
 */
export const GLOW_SELF = 1;
export const GLOW_PANE = 0.5;
export const GLOW_WALL = 0.25;

const uniforms = {
  /** 0 = day, 1 = night. */
  uNight: { value: 0 },
  /** How bright artificial light is in this age: firelight, gas, electricity. */
  uLampLevel: { value: 1 },
  /** Its colour. */
  uLampColor: { value: new THREE.Color(1, 0.82, 0.52) },
};

const FIRE = new THREE.Color(1, 0.55, 0.22);
const ELECTRIC = new THREE.Color(1, 0.76, 0.42);

/**
 * How much artificial light a year has, 0..1: rushlights and hearths, then oil and gas, then
 * electricity. Roughly right for all the regions built so far.
 */
export function lampLevel(year: number): number {
  if (year < 1780) return 0.4;
  if (year < 1880) return 0.4 + 0.25 * ((year - 1780) / 100);
  if (year < 1930) return 0.65 + 0.35 * ((year - 1880) / 50);
  return 1;
}

let pool: THREE.MeshBasicMaterial | null = null;

/** The material of the pools of light that lamps throw on the ground (see `Builder.light`). */
export function getPoolMaterial(): THREE.MeshBasicMaterial {
  if (!pool) {
    pool = new THREE.MeshBasicMaterial({
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -8,
    });
    pool.visible = false;
  }
  return pool;
}

/**
 * Set how far into the night the shared materials are (0 = day, 1 = night) and how bright the
 * lamps of the age burn. Call it just before a scene is drawn: the engine's rig does.
 */
export function setNightGlow(amount: number, level = 1) {
  uniforms.uNight.value = amount;
  uniforms.uLampLevel.value = level;
  uniforms.uLampColor.value.copy(FIRE).lerp(ELECTRIC, Math.min(1, Math.max(0, (level - 0.4) / 0.6)));
  const p = getPoolMaterial();
  p.visible = amount > 0.02;
  p.color.setScalar(amount * (0.35 + 0.65 * level));
}

/** Teach one of the shared building materials to glow at night. */
export function addGlow(material: THREE.Material, key: string) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;\nvarying vec3 vGlowPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;\nvGlowPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;\nvarying vec3 vGlowPos;\nuniform float uNight;\nuniform float uLampLevel;\nuniform vec3 uLampColor;')
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
        if (uNight > 0.001 && vGlow > 0.1) {
          vec3 glowLight;
          if (vGlow > 0.9) {
            // a light in its own right keeps its own colour
            glowLight = diffuseColor.rgb * 2.2;
          } else if (vGlow > 0.4) {
            glowLight = uLampColor * 1.05 * uLampLevel;
          } else {
            // a wall of glass: one bay in three or so has its lights on
            vec3 bay = floor((vGlowPos + vec3(0.37, 0.21, 0.37)) / vec3(3.2, 3.4, 3.2));
            float on = step(0.62, fract(sin(dot(bay, vec3(12.9898, 78.233, 37.719))) * 43758.5453));
            glowLight = uLampColor * 0.55 * uLampLevel * on;
          }
          totalEmissiveRadiance += glowLight * uNight;
        }`,
      );
  };
  material.customProgramCacheKey = () => key;
}
