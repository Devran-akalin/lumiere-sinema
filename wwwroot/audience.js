import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Loads 4 realistic Sketchfab seated human GLB models (2 women + 2 men) with real
// Mixamo motion-captured sitting poses, converts their KHR_materials_pbrSpecularGlossiness
// textures cleanly for Three.js r160, bakes each seated pose once into static normalized
// geometries aligned to the exact cinema chair dimensions, and renders via InstancedMesh.

function addScreenRim(material, tintUniform, strengthUniform) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uScreenTint = tintUniform;
    shader.uniforms.uScreenRim = strengthUniform;
    shader.fragmentShader =
      'uniform vec3 uScreenTint;\nuniform float uScreenRim;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 vDir = normalize(vViewPosition);
      float fresnel = pow(1.0 - clamp(dot(normal, vDir), 0.0, 1.0), 3.2);
      vec3 worldN = inverseTransformDirection(normal, viewMatrix);
      float towardScreen = smoothstep(-0.1, 0.85, -worldN.z) * 0.65 + smoothstep(0.2, 0.9, worldN.y) * 0.35;
      outgoingLight += uScreenTint * uScreenRim * (0.08 + 0.92 * fresnel) * towardScreen;
      #include <opaque_fragment>
    `,
      );
  };
}

// Register KHR_materials_pbrSpecularGlossiness support on GLTFLoader so Sketchfab
// converted GLB models preserve all diffuse skin, hair, and clothing textures in Three.js r160.
function createSketchfabLoader() {
  const loader = new GLTFLoader();
  loader.register((parser) => ({
    name: 'KHR_materials_pbrSpecularGlossiness',
    extendMaterialParams(materialIndex, materialParams) {
      const matDef = parser.json.materials?.[materialIndex];
      const ext = matDef?.extensions?.KHR_materials_pbrSpecularGlossiness;
      if (!ext) return null;
      const pending = [];
      if (ext.diffuseFactor) {
        materialParams.color = new T.Color().fromArray(ext.diffuseFactor);
        if (ext.diffuseFactor[3] !== undefined) materialParams.opacity = ext.diffuseFactor[3];
      }
      materialParams.metalness = 0.0;
      materialParams.roughness = Math.max(0.55, 1 - (ext.glossinessFactor ?? 0.12));
      if (ext.diffuseTexture) {
        pending.push(parser.assignTexture(materialParams, 'map', ext.diffuseTexture, T.SRGBColorSpace));
      }
      return Promise.all(pending);
    },
  }));
  return loader;
}

// Sample the model's real Mixamo sitting animation, bake all skinned meshes once into
// static BufferGeometries, face -Z (toward the cinema screen), and align feet/thighs/calves
// cleanly to the cinema chair coordinates (floor=0, cushion top=0.525, cushion front=-0.625).
function bakeMixamoSeated(gltf, targetHeight, clipTime = 0.25) {
  const root = gltf.scene;
  if (gltf.animations && gltf.animations.length > 0) {
    const mixer = new T.AnimationMixer(root);
    const action = mixer.clipAction(gltf.animations[0]);
    action.play();
    mixer.update(clipTime);
  }
  root.updateMatrixWorld(true);

  // Measure baked vertices in world space first.
  const rawParts = [];
  const box = new T.Box3();
  const v = new T.Vector3();

  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.isSkinnedMesh) obj.skeleton.update();
    const src = obj.geometry;
    const posAttr = src.attributes.position;
    if (!posAttr) return;

    const outPos = new Float32Array(posAttr.count * 3);
    for (let i = 0; i < posAttr.count; i++) {
      v.fromBufferAttribute(posAttr, i);
      if (obj.isSkinnedMesh) obj.applyBoneTransform(i, v);
      v.applyMatrix4(obj.matrixWorld);
      outPos[i * 3] = v.x;
      outPos[i * 3 + 1] = v.y;
      outPos[i * 3 + 2] = v.z;
      box.expandByPoint(v);
    }

    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(outPos, 3));
    for (const uvKey of ['uv', 'uv1', 'uv2', 'uv3']) {
      if (src.attributes[uvKey]) geo.setAttribute(uvKey, src.attributes[uvKey].clone());
    }
    if (src.index) geo.setIndex(src.index.clone());
    rawParts.push({ geo, material: obj.material, name: obj.name || '' });
  });

  if (!rawParts.length || box.isEmpty()) return [];

  const size = new T.Vector3();
  const center = new T.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Detect facing direction from lower-body (feet/shins) vs upper-body (head/back) average Z.
  let footZ = 0,
    footN = 0,
    headZ = 0,
    headN = 0;
  const lowCut = box.min.y + size.y * 0.22;
  const highCut = box.min.y + size.y * 0.78;
  for (const part of rawParts) {
    const arr = part.geo.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const py = arr[i + 1],
        pz = arr[i + 2];
      if (py < lowCut) {
        footZ += pz;
        footN++;
      } else if (py > highCut) {
        headZ += pz;
        headN++;
      }
    }
  }
  // If feet extend toward +Z relative to head, flip 180 deg around Y so the viewer faces -Z (toward screen).
  const needsFlip = footN && headN && footZ / footN > headZ / headN;

  // Scale to realistic seated adult height (~1.42m women, ~1.48m men).
  const scale = targetHeight / Math.max(0.1, size.y);

  // Apply centering X, resting shoes on floor (minY -> 0.01), uniform scale, and facing -Z.
  const alignedBox = new T.Box3();
  for (const part of rawParts) {
    part.geo.translate(-center.x, -box.min.y, -center.z);
    if (needsFlip) part.geo.rotateY(Math.PI);
    part.geo.scale(scale, scale, scale);
    part.geo.computeBoundingBox();
    alignedBox.union(part.geo.boundingBox);
  }

  // Align Z using the back of the upper torso (y in [0.68..1.12]) so EVERY character's back
  // rests snugly against the cinema chair backrest (z = +0.06), regardless of leg posture.
  let torsoBackZ = -99;
  for (const part of rawParts) {
    const arr = part.geo.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const py = arr[i + 1],
        pz = arr[i + 2];
      if (py > 0.68 && py < 1.12 && pz > torsoBackZ) torsoBackZ = pz;
    }
  }
  const shiftZ = torsoBackZ > -90 ? -0.06 - torsoBackZ : -0.12;

  for (const part of rawParts) {
    part.geo.translate(0, 0.07, shiftZ);
    part.geo.computeVertexNormals();
  }

  return rawParts;
}

export function buildAudience({ scene, seats, coords, movie, cutoff }) {
  const n = seats.length;
  const tintUniform = {
    value: new T.Color([0xff9b7a, 0x89d6f4, 0xffb882, 0xee78c8, 0x86ead7][movie.id]),
  };
  const rimUniform = { value: 0.1 };

  // Balanced 50% women / 50% men across the 4 realistic Sketchfab models:
  // 0 = woman1 (pink top, crossed legs), 1 = woman2 (white tee + jeans),
  // 2 = man1 (black hoodie + joggers), 3 = man2 (navy sweater + jeans)
  const meta = seats.map((s, i) => {
    const h1 = Math.sin((i + 1) * 127.1 + s.row * 31.7) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const h2 = Math.sin((i + 1) * 269.5 + s.col * 17.3) * 24634.6345;
    const r2 = h2 - Math.floor(h2);
    const h3 = Math.sin((i + 1) * 419.2) * 19283.1234;
    const r3 = h3 - Math.floor(h3);

    const { x, z } = coords[i];
    const variant = Math.floor(r1 * 4);
    const gazeYaw = Math.atan2(x, z + 12.5) * 0.28 + (r2 - 0.5) * 0.08;

    return {
      variant,
      scale: 0.97 + r2 * 0.06,
      leanX: (r1 - 0.5) * 0.04,
      gazeYaw,
      phase: r3 * Math.PI * 2,
      speed: 0.72 + r2 * 0.42,
    };
  });

  const occupied = new Uint8Array(n);
  const presence = new Float32Array(n);
  const batches = new Array(4).fill(null);
  const obj = new T.Object3D();
  let disposed = false;
  let hasTaken = false;
  let dirty = true;

  function placeHidden(insts, slot) {
    obj.position.set(0, -40, 0);
    obj.scale.set(0.0001, 0.0001, 0.0001);
    obj.rotation.set(0, 0, 0);
    obj.updateMatrix();
    for (const inst of insts) inst.setMatrixAt(slot, obj.matrix);
  }

  function registerModel(gltf, vIdx, targetHeight, clipTime) {
    if (disposed) return;
    const seatIndices = [];
    for (let i = 0; i < n; i++) if (meta[i].variant === vIdx) seatIndices.push(i);
    if (!seatIndices.length) return;

    const parts = bakeMixamoSeated(gltf, targetHeight, clipTime);
    if (!parts.length) return;

    const insts = parts.map(({ geo, material, name }) => {
      const mat = material.clone();
      const isHair = /hair|lash/i.test(name) || /hair|lash/i.test(mat.name || '');
      mat.metalness = 0.0;
      mat.roughness = isHair ? 0.78 : Math.max(0.68, mat.roughness ?? 0.82);
      if (mat.normalMap) mat.normalScale = new T.Vector2(0.45, 0.45);
      if (isHair || mat.transparent) {
        mat.transparent = false;
        mat.alphaTest = 0.35;
        mat.side = T.DoubleSide;
      }
      mat.clippingPlanes = [cutoff];
      addScreenRim(mat, tintUniform, rimUniform);

      const inst = new T.InstancedMesh(geo, mat, seatIndices.length);
      inst.receiveShadow = true;
      inst.frustumCulled = false;
      scene.add(inst);
      return inst;
    });

    for (let k = 0; k < seatIndices.length; k++) placeHidden(insts, k);
    for (const inst of insts) inst.instanceMatrix.needsUpdate = true;
    batches[vIdx] = { insts, seatIndices };
    dirty = true;
  }

  const loader = createSketchfabLoader();
  const specs = [
    { url: '/models/woman1.glb', h: 1.44, t: 0.3 },
    { url: '/models/woman2.glb', h: 1.45, t: 0.15 },
    { url: '/models/man1.glb', h: 1.5, t: 0.25 },
    { url: '/models/man2.glb', h: 1.5, t: 0.2 },
  ];
  specs.forEach((s, idx) =>
    loader.load(
      s.url,
      (gltf) => registerModel(gltf, idx, s.h, s.t),
      undefined,
      (err) => console.warn(s.url + ' load failed:', err),
    ),
  );

  function setTaken(takenSet, isReduced = false) {
    for (let i = 0; i < n; i++) {
      const want = takenSet.has(seats[i].id) ? 1 : 0;
      occupied[i] = want;
      if (!hasTaken || isReduced) presence[i] = want;
    }
    hasTaken = true;
    dirty = true;
  }

  function update(now, dtSec, house, film, pulse, isReduced) {
    if (!hasTaken || disposed) return;
    rimUniform.value = 0.05 + 0.07 * house + film * (0.14 + 0.04 * pulse);
    const tSec = isReduced ? 0 : now * 0.001;
    const rate = isReduced ? 1 : 1 - Math.exp(-8 * dtSec);
    const force = dirty;
    dirty = false;

    for (let v = 0; v < batches.length; v++) {
      const batch = batches[v];
      if (!batch) continue;
      let batchDirty = force;

      for (let k = 0; k < batch.seatIndices.length; k++) {
        const i = batch.seatIndices[k];
        const target = occupied[i];
        if (presence[i] < 0.002 && target === 0) {
          if (force) placeHidden(batch.insts, k);
          continue;
        }

        if (Math.abs(presence[i] - target) > 0.002) {
          presence[i] += (target - presence[i]) * rate;
          batchDirty = true;
        } else {
          presence[i] = target;
        }

        if (presence[i] < 0.003) {
          placeHidden(batch.insts, k);
          batchDirty = true;
          continue;
        }

        if (isReduced && !batchDirty) continue;

        const p = presence[i];
        const eased = 1 - (1 - p) * (1 - p);
        const { x, y, z } = coords[i];
        const m = meta[i];
        const s = m.scale * eased;
        const breath = isReduced ? 0 : Math.sin(tSec * 1.1 * m.speed + m.phase) * 0.003;
        const sway = isReduced ? 0 : Math.sin(tSec * 0.35 * m.speed + m.phase * 1.5) * 0.022;

        obj.position.set(x + m.leanX, y + breath, z);
        obj.rotation.set(0, m.gazeYaw + sway, 0, 'YXZ');
        obj.scale.set(s, s, s);
        obj.updateMatrix();
        for (const inst of batch.insts) inst.setMatrixAt(k, obj.matrix);
        batchDirty = true;
      }

      if (batchDirty) {
        for (const inst of batch.insts) inst.instanceMatrix.needsUpdate = true;
      }
    }
  }

  return {
    setTaken,
    update,
    dispose() {
      disposed = true;
    },
  };
}
