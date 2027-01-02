import * as THREE from 'three';
import { FIELD_GLSL, P, fieldLayout, mix, type Era, type FieldStyle, type GroundStyle, type Site } from '@ah/kit';
import { noiseTexture, openGround, type GroundMap } from './groundmap';

/*
 * The ground is coloured at its vertices, but what has sharp edges is drawn at every dot of the
 * screen instead, so that no edge follows the steps of the grid: the patchwork of fields, and the
 * plots of the town (a picture laid over the ground, see groundmap.ts). Each vertex says how much of
 * either shows there: `land` = (fields, plots, open ground of the town).
 *
 * Two eras are held at once, and `uBlend` fades from one to the other.
 */

const TONES = 16;

export interface GroundMaterial {
  material: THREE.MeshStandardMaterial;
  /** Take up a new era: what was showing becomes the one faded out of. */
  setEra(era: Era, site: Site): void;
  /** 0 = the era before, 1 = the new one. */
  blend(k: number): void;
  /** Take up the pictures of the plots after they have changed. */
  setMap(map: GroundMap): void;
}

const EDGE: Record<NonNullable<FieldStyle['edge']>, { color: number; width: number }> = {
  balk: { color: 0x91a05c, width: 1.1 },
  hedge: { color: 0x54713b, width: 2.2 },
  ditch: { color: 0x5f6b45, width: 1.6 },
  wall: { color: 0xb3ac9a, width: 1 },
  none: { color: 0, width: 0 },
};

export function defaultTones(era: Era): number[] {
  return era.env.fieldTones ?? [era.env.fields, P.meadow, P.grassDry, P.crop, 0x93885f, P.grass, era.env.fields, P.meadow];
}

export function groundMaterial(): GroundMaterial {
  const colour = () => new THREE.Color(1, 1, 1);
  const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  blank.needsUpdate = true;
  const u = {
    uBlend: { value: 1 },
    uTones: { value: Array.from({ length: TONES * 2 }, colour) },
    uCount: { value: [1, 1] },
    uLayout: { value: [new THREE.Vector4(150, 2, 2, 0.5), new THREE.Vector4(150, 2, 2, 0.5)] },
    /** Width of the edge, strength of the furrows, width of the headland. */
    uStyle: { value: [new THREE.Vector3(1, 0.5, 4), new THREE.Vector3(1, 0.5, 4)] },
    uEdge: { value: [colour(), colour()] },
    uGrass: { value: [colour(), colour()] },
    uEarth: { value: [colour(), colour()] },
    uOpen: { value: new THREE.Vector2(0, 0) },
    /** A box of land [x0, z0, x1, z1] laid out otherwise, and how. */
    uPart: { value: [new THREE.Vector4(1, 1, 0, 0), new THREE.Vector4(1, 1, 0, 0)] },
    uPartLayout: { value: [new THREE.Vector4(150, 2, 2, 0.5), new THREE.Vector4(150, 2, 2, 0.5)] },
    uPartStyle: { value: [new THREE.Vector3(1, 0.5, 4), new THREE.Vector3(1, 0.5, 4)] },
    uPartEdge: { value: [colour(), colour()] },
    uMapA: { value: blank as THREE.Texture },
    uMapB: { value: blank as THREE.Texture },
    uNoise: { value: noiseTexture() as THREE.Texture },
    uMapAt: { value: new THREE.Vector3(0, 0, 1) },
  };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, flatShading: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 land;\nvarying vec3 vLand;\nvarying vec2 vWorld;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand = land;\nvWorld = position.xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
precision highp int;
varying vec3 vLand;
varying vec2 vWorld;
uniform float uBlend;
uniform vec3 uTones[${TONES * 2}];
uniform int uCount[2];
uniform vec4 uLayout[2];
uniform vec3 uStyle[2];
uniform vec3 uEdge[2];
uniform vec3 uGrass[2];
uniform vec3 uEarth[2];
uniform vec4 uPart[2];
uniform vec4 uPartLayout[2];
uniform vec3 uPartStyle[2];
uniform vec3 uPartEdge[2];
uniform vec2 uOpen;
uniform sampler2D uMapA;
uniform sampler2D uMapB;
uniform sampler2D uNoise;
uniform vec3 uMapAt;
${FIELD_GLSL}
/** The colour of the farmland of one of the two eras, as [x, z] lies in its pattern; px = metres to a dot of the screen. */
vec3 fieldColour(int k, float px, float mottle) {
  vec4 B = uPart[k];
  bool part = vWorld.x > B.x && vWorld.y > B.y && vWorld.x < B.z && vWorld.y < B.w;
  vec4 L = part ? uPartLayout[k] : uLayout[k];
  vec3 S = part ? uPartStyle[k] : uStyle[k];
  vec4 f = fieldAt(vWorld, L);
  float n = float(uCount[k]);
  int i = min(uCount[k] - 1, int(f.x * f.x * n));
  vec3 c = uTones[k * ${TONES} + i];
  // no two fields of a kind are quite the same, nor is one the same all over
  c *= 0.95 + 0.1 * fract(f.x * 57.0) + (mottle - 0.5) * 0.12;
  // the lines of the plough, in lands of a dozen furrows; at the ends of the strip it turned
  float head = smoothstep(S.z - 0.5, S.z + 0.5, f.z);
  float far = 1.0 - smoothstep(0.25, 0.6, px / 2.6);
  float wide = 1.0 - smoothstep(0.3, 0.7, px / 10.4);
  c *= 1.0 + S.y * (0.1 * head * far * sin(f.w * 2.4166) + 0.05 * head * wide * sin(f.w * 0.6042));
  c *= 1.0 - 0.05 * (1.0 - head) * S.y;
  // and what parts one field from the next
  float half_ = S.x * 0.5;
  float soft = max(px * 0.75, 0.12);
  float edge = (1.0 - smoothstep(half_ - soft, half_ + soft, f.y)) * min(1.0, S.x / soft * 0.8);
  return mix(c, part ? uPartEdge[k] : uEdge[k], edge * 0.85);
}`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
{
  vec2 fw = fwidth(vWorld);
  float px = max(fw.x, fw.y);
  vec3 g = diffuseColor.rgb;
  vec2 nz = texture2D(uNoise, vWorld / 190.0).rg;
  float mottle = nz.r * 0.6 + nz.g * 0.4;
  if (vLand.x > 0.002) {
    vec3 f = fieldColour(1, px, mottle);
    if (uBlend < 1.0) f = mix(fieldColour(0, px, mottle), f, uBlend);
    g += f * vLand.x;
  }
  if (vLand.z > 0.002) {
    float fine = texture2D(uNoise, vWorld.yx / 71.0).g;
    float m = smoothstep(0.27, 0.73, nz.r * 0.68 + fine * 0.32);
    vec3 a = mix(uEarth[0], uGrass[0], m);
    vec3 b = mix(uEarth[1], uGrass[1], m);
    g = mix(g, mix(a, b, uBlend), vLand.z * mix(uOpen.x, uOpen.y, uBlend));
  }
  vec2 at = (vWorld - uMapAt.xy) / uMapAt.z;
  if (vLand.y > 0.002 && at.x > 0.0 && at.y > 0.0 && at.x < 1.0 && at.y < 1.0) {
    vec4 p = texture2D(uMapB, at);
    if (uBlend < 1.0) p = mix(texture2D(uMapA, at), p, uBlend);
    g = mix(g, p.rgb, p.a * vLand.y);
  }
  diffuseColor.rgb = g;
}`,
      );
  };
  const put = (c: THREE.Color, h: number) => c.setHex(h, THREE.SRGBColorSpace);
  const shift = <T extends { copy(o: T): unknown }>(a: T[]) => a[0].copy(a[1]);
  return {
    material,
    setEra(era, site) {
      const field: FieldStyle = { ...site.fieldStyle, ...era.env.fieldStyle };
      const ground: GroundStyle = { ...site.groundStyle, ...era.env.groundStyle };
      for (let i = 0; i < TONES; i++) u.uTones.value[i].copy(u.uTones.value[TONES + i]);
      u.uCount.value[0] = u.uCount.value[1];
      shift(u.uLayout.value);
      shift(u.uStyle.value);
      shift(u.uEdge.value);
      shift(u.uPart.value);
      shift(u.uPartLayout.value);
      shift(u.uPartStyle.value);
      shift(u.uPartEdge.value);
      shift(u.uGrass.value);
      shift(u.uEarth.value);
      u.uOpen.value.x = u.uOpen.value.y;
      const tones = defaultTones(era).slice(0, TONES);
      tones.forEach((t, i) => put(u.uTones.value[TONES + i], t));
      u.uCount.value[1] = tones.length;
      const lay = (size: [number, number] | undefined, of: FieldStyle, layout: THREE.Vector4, style: THREE.Vector3, edge: THREE.Color) => {
        const l = fieldLayout(size, of);
        layout.set(l.block, l.across, l.along, l.wander);
        const e = EDGE[of.edge ?? 'balk'];
        // (small plots are not ploughed in lands and have no headland worth the name)
        const small = l.block / Math.max(l.across, l.along) < 24;
        style.set(of.edge === 'none' ? 0 : (of.edgeWidth ?? (small ? e.width * 0.6 : e.width)), (of.furrows ?? 0.5) * (small ? 0.6 : 1), of.headland ?? (small ? 0 : 4));
        put(edge, site.barren ? mix(e.color, era.env.fields, 0.3) : e.color);
      };
      lay(era.env.fieldSize, field, u.uLayout.value[1], u.uStyle.value[1], u.uEdge.value[1]);
      const part = era.env.fieldPart;
      if (part) {
        u.uPart.value[1].set(...part.within);
        lay(part.fieldSize, { ...field, ...part.fieldStyle }, u.uPartLayout.value[1], u.uPartStyle.value[1], u.uPartEdge.value[1]);
      } else u.uPart.value[1].set(1, 1, 0, 0);
      const o = openGround(era, ground, !!site.barren);
      put(u.uGrass.value[1], o.grass);
      put(u.uEarth.value[1], o.earth);
      u.uOpen.value.y = o.amount;
    },
    blend(k) {
      u.uBlend.value = k;
    },
    setMap(map) {
      u.uMapA.value = map.from;
      u.uMapB.value = map.to;
      u.uMapAt.value.set(map.x0, map.z0, map.span);
    },
  };
}
