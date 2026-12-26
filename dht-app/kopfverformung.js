// Die Werte steuern die Avataroberfläche in den Koordinaten des Bestandsnetzes.
// Sie sind keine anthropometrischen Referenzwerte.
function moveHead(target, source, morph, hairScale = 1) {
  const {headWidth = 0, headHeight = 0, jawWidth = 0, noseProjection = 0} = morph ?? {};
  for (let i = 0; i < source.length; i += 3) {
    const x = source[i], y = source[i + 1], z = source[i + 2];
    const ramp = Math.max(0, Math.min(1, (y - 1.49) / .12));
    const weight = ramp * ramp * (3 - 2 * ramp);
    const jaw = Math.max(0, 1 - Math.abs(y - 1.535) / .045);
    const nose = Math.exp(-((x / .025) ** 2 + ((y - 1.597) / .026) ** 2 + ((z - .105) / .038) ** 2));
    target[i] = x * (1 + weight * headWidth + jaw * jawWidth);
    target[i + 1] = y + (y - 1.49) * weight * headHeight + weight * (hairScale - 1) * (y - 1.57);
    target[i + 2] = z + nose * noseProjection;
  }
}

export function headAppearance(figure) {
  const states = new WeakMap();
  return (groups, variant) => {
    if (!figure.visible) return;
    for (const group of groups) group?.traverse(mesh => {
      if (!mesh.isMesh || !mesh.userData.avatarHeadSurface) return;
      const geometry = mesh.geometry;
      const position = geometry.attributes.position;
      let state = states.get(geometry);
      if (!state) {
        state = {base: position.array.slice(), normal: geometry.attributes.normal?.clone()};
        states.set(geometry, state);
      }
      if (state.variant === variant.id) return;
      moveHead(position.array, state.base, variant.morph);
      state.variant = variant.id;
      position.needsUpdate = true;
      if (variant.id === 'atlas' && state.normal) {
        geometry.attributes.normal.copy(state.normal);
        geometry.attributes.normal.needsUpdate = true;
      } else {
        geometry.computeVertexNormals();
      }
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
    });
  };
}

export function positionedHair(mesh, variant) {
  const input = mesh.positions;
  const result = new Float32Array(input.length);
  const profile = {short: 1, side: 1.025, crop: .97, receding: .94};
  moveHead(result, input, variant.morph, profile[variant.hair] ?? 1);
  return result;
}
positionedHair.available = true;

const hairBases = new WeakMap();

export function styleAvatarHair(mesh, {curl, density}) {
  const geometry = mesh.geometry;
  const points = geometry.attributes.position;
  if (!hairBases.has(geometry)) hairBases.set(geometry, points.array.slice());
  const base = hairBases.get(geometry);
  mesh.visible = density > 0;
  for (let i = 0; i < base.length; i += 3) {
    const x = base[i], y = base[i + 1], z = base[i + 2];
    const edge = Math.max(0, Math.min(1, (y - 1.49) / .17));
    const crown = density * (.01 + curl * (.010 + .008 * Math.sin(x * 145 + z * 95)));
    points.array[i] = x * (.96 + .08 * density);
    points.array[i + 1] = y + edge * crown - (1 - density) * .026;
    points.array[i + 2] = z * (.96 + .08 * density);
  }
  points.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}
