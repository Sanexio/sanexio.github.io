// Fixed anatomical control stations in atlas metres. Measurements constrain
// regional masses, and are never used as independent deformation stations.
const torsoY = [.78, .91, 1.06, 1.23, 1.34, 1.46];
const sampleLevels = [.05, .09, .125, .16, .195, .23, .265, .30, .335, .37,
  .405, .44, .475, .51, .55, .60, .665, .73, .81, .89];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const mix = (a, b, t) => a + (b - a) * t;
const blend = (low, high, value) => {
  const t = clamp((value - low) / (high - low), 0, 1);
  return t * t * (3 - 2 * t);
};

function curve(stations, values, y) {
  let i = 0;
  while (i < stations.length - 2 && y > stations[i + 1]) i++;
  return mix(values[i], values[i + 1], blend(stations[i], stations[i + 1], y));
}

// Projected coordinate descent on a regularized least-squares objective.
// The neutral prior absorbs pose, sleeve and hair artefacts in frontal data.
export function fitAvatarMasses(widths, chin) {
  const rows = sampleLevels.flatMap((level, i) => {
    const target = widths?.[i];
    if (!Number.isFinite(target) || level < .195 || level > .89) return [];
    const y = 1.72 * (1 - level);
    const weights = Array.from({length: 7}, (_, j) => {
      if (j < 4) return curve(torsoY, torsoY.map((_, k) => Number(k === j + 1)), y);
      if (j === 4) return .45 * blend(.78, 1.12, y) * (1 - blend(1.23, 1.38, y));
      if (j === 5) return .57 * blend(.26, .57, y) * (1 - blend(.68, .87, y));
      return .55 * blend(.08, .24, y) * (1 - blend(.28, .52, y));
    });
    return [{target: clamp(target, .7, 1.8) - 1, weights}];
  });
  const result = Array(7).fill(0);
  for (let pass = 0; pass < 18; pass++) {
    for (let j = 0; j < result.length; j++) {
      let numerator = 0, denominator = 2.4;
      for (const {target, weights} of rows) {
        const residual = target - weights.reduce((sum, w, k) => sum + w * result[k], 0);
        numerator += weights[j] * (residual + weights[j] * result[j]);
        denominator += weights[j] ** 2;
      }
      result[j] = clamp(numerator / denominator, -.18, .32);
    }
  }
  return {width: result, head: Number.isFinite(chin) ? clamp(chin, .11, .23) : null};
}

// Joint centres in atlas metres, averaged across sides. Sources: humerus
// (64/65), radius/ulna (148/149, 188/189), femur (37/38) and tibia (178/179)
// in skelett.glb and weiblich-skelett-ergaenzt.glb, plus the stock hand and foot.
const landmarks = {
  female: {
    arm: [[.149, 1.367, .026], [.238, 1.111, .049], [.269, .950, .160], [.291, .836, .276]],
    leg: [[.095, .817, .035], [.143, .428, .050], [.181, .083, .033], [.181, .035, .126]],
    armBoundary: [[.81, .226], [.96, .215], [1.12, .162], [1.22, .143], [1.39, .142]],
  },
  male: {
    arm: [[.169, 1.377, -.029], [.228, 1.107, -.028], [.259, .858, .018], [.276, .709, .060]],
    leg: [[.093, .855, -.013], [.090, .431, -.020], [.100, .075, -.035], [.107, .031, .092]],
    armBoundary: [[.69, .210], [.88, .212], [1.03, .176], [1.12, .162], [1.39, .155]],
  },
};

export function avatarBodyLandmarks(female) {
  return female ? landmarks.female : landmarks.male;
}

// Keep garment cuts on the same anatomical boundary as skinning. The
// shader evaluates the boundary on the unmorphed atlas coordinates.
function shaderBoundary(stations) {
  const number = value => value.toFixed(5);
  let result = number(stations[0][1]);
  for (let i = 1; i < stations.length; i++) {
    const [y, x] = stations[i], [previousY] = stations[i - 1];
    result = `mix(${result}, ${number(x)}, smoothstep(${number(previousY)}, ${number(y)}, y))`;
  }
  return result;
}

export const avatarArmBoundaryShader = `
  uniform bool femaleClothing;
  float armBoundary(float y) {
    return femaleClothing ? ${shaderBoundary(landmarks.female.armBoundary)} :
      ${shaderBoundary(landmarks.male.armBoundary)};
  }
`;

function segment(start, end, lengthScale, radiusScale, target) {
  const d = end.map((value, i) => value - start[i]);
  const squareLength = d.reduce((sum, value) => sum + value * value, 0);
  return (x, y, z) => {
    const vx = x - start[0], vy = y - start[1], vz = z - start[2];
    const t = (vx * d[0] + vy * d[1] + vz * d[2]) / squareLength;
    const axial = t * (lengthScale - radiusScale);
    return [
      target[0] + vx * radiusScale + d[0] * axial,
      target[1] + vy * radiusScale + d[1] * axial,
      target[2] + vz * radiusScale + d[2] * axial,
    ];
  };
}

function limbField(joints, lengthScale, radii, translation, terminalLength = radii[2]) {
  const target = joints[0].map((value, i) => value + translation[i]);
  const maps = radii.map((radius, i) => {
    const length = i === 2 ? terminalLength : lengthScale;
    const map = segment(joints[i], joints[i + 1], length, radius, [...target]);
    for (let k = 0; k < 3; k++) target[k] += length * (joints[i + 1][k] - joints[i][k]);
    return map;
  });
  return (x, y, z) => {
    // Smooth only in a narrow neighbourhood of each joint. The terminal
    // transform is uniform and takes over before the finger/toe vertices.
    const point = [x, y, z];
    for (let i = 1; i < 3; i++) {
      const joint = joints[i];
      const proximal = joints[i - 1];
      const towards = joint.map((value, k) => value - proximal[k]);
      const axial = towards.reduce((sum, value, k) => sum + value * (point[k] - joint[k]), 0)
        / Math.hypot(...towards);
      const blendWidth = i === 1 ? .035 : .014;
      if (axial < blendWidth) {
        const previous = maps[i - 1](x, y, z);
        const t = blend(-blendWidth, blendWidth, axial);
        return t === 0 ? previous : previous.map((value, k) => mix(value, maps[i](x, y, z)[k], t));
      }
    }
    return maps[2](x, y, z);
  };
}

export function radialBodyField(profile, female, child) {
  const {arm, leg, armBoundary} = avatarBodyLandmarks(female);
  const fit = Array.from({length: 7}, (_, i) => {
    const value = profile.bodyMasses?.width?.[i];
    return Number.isFinite(value) ? clamp(value, -.18, .32) : 0;
  });
  const fat = profile.fat - .34;
  const older = blend(.72, 1, profile.age);
  const youth = blend(0, .83, child);
  const muscle = (profile.muscle * (1 - .5 * older) - .5) * (1 - youth);
  const build = profile.build - .5;
  const gain = key => {
    const value = profile.bodyGains?.[key];
    return Number.isFinite(value) ? clamp(value, .72, 1.44) - 1 : 0;
  };
  const hip = clamp(1 + .43 * fat + .22 * (profile.hips - .5) + .4 * fit[0] + .23 * gain('hip') - .30 * youth, .69, 1.44);
  const chest = clamp(1 + .46 * fat + .21 * muscle + .14 * build + .42 * fit[2] - .12 * youth, .83, 1.45);
  const shoulder = clamp(1 + .25 * fat + .18 * muscle + .34 * (profile.shoulders - .5) + .32 * fit[3]
    - .07 * older - .11 * youth + .28 * gain('shoulder'), .80, 1.38);
  const pregnancy = profile.bodyShape === 'pregnant' ? 1 : 0;
  const waist = clamp((female ? 1.11 : 1.02) + .94 * fat + .29 * build
    + .56 * fit[1] + .35 * gain('waist') + .08 * youth + .13 * pregnancy, hip * (female ? 1.04 : .94), hip * (female ? 1.29 : 1.20));
  const upperArm = clamp(1 + .58 * fat + .34 * muscle + .36 * fit[4], .84, 1.52);
  const forearm = clamp(1 + .31 * fat + .21 * muscle + .28 * fit[4], .88, 1.30);
  const thigh = clamp(1 + .64 * fat + .22 * muscle + .45 * fit[5], .84, 1.58);
  const calf = clamp(1 + .36 * fat + .18 * muscle + .39 * fit[6], .86, 1.31);
  const abdomen = clamp(1 + fat * (.88 + .37 * profile.fatDistribution) + .63 * pregnancy + .29 * fit[1], .78, 1.95);
  const seat = clamp(1 + .43 * fat + .30 * fit[0], .83, 1.46);

  const torsoY = [.78, .89, 1.075, 1.223, 1.35, 1.43];
  const widths = [mix(thigh, hip, .55), hip, waist, chest, shoulder, 1];
  const front = [thigh, hip, abdomen, chest - .42 * youth, shoulder, 1];
  const back = [thigh, seat - .41 * youth, mix(1, waist, .58), chest, shoulder, 1];
  const legLength = profile.bodyShape === 'shortLimbs' ? .73 : profile.bodyShape === 'tall' ? 1.06 : 1 - .09 * child;
  const pelvisShift = leg[0][1] * (legLength - 1);
  const posture = profile.bodyShape === 'kyphosis' ? .10 : .032 * older;
  const backShift = y => posture * (blend(.91, 1.37, y) - .65 * blend(1.38, 1.57, y));
  const shoulderFit = profile.bodyGains?.shoulderWidth;
  const fitScale = Number.isFinite(shoulderFit) ? clamp(shoulderFit, .73, 1.28) : 1;
  const outerFit = profile.bodyGains?.shoulderRim;
  const rimFit = Number.isFinite(outerFit) ? clamp(outerFit, 0, .05) : 0;
  const shoulderShift = arm[0][0] * (curve(torsoY, widths, arm[0][1]) - 1);
  const clearance = (waist - 1) * (female ? .09 : .118) + (upperArm - 1) * .035 - .025;
  const stockHandLength = Math.hypot(...arm[3].map((value, i) => value - arm[2][i]));
  const stature = 1.71 + pelvisShift - .036 * posture / .10;
  const handScale = clamp((female ? 1.08 : 1.07) * (1 - .24 * child),
    .102 * stature / stockHandLength, .118 * stature / stockHandLength);
  const arms = limbField(arm, 1 - .08 * child, [upperArm, forearm, handScale * (1 - .16 * child)],
    [Math.max(shoulderShift + (fitScale - 1) * .235, clearance) - .005 * (1 - blend(.12, .43, fat)), pelvisShift - posture * .30, -backShift(arm[0][1])], handScale);
  const stance = (female ? .017 : .022) * youth;
  const legs = limbField(leg, legLength, [thigh, calf, 1 - .18 * child],
    [leg[0][0] * (curve(torsoY, widths, leg[0][1]) - 1) + stance, pelvisShift, 0]);
  const boundaryY = armBoundary.map(([y]) => y);
  const boundaryX = armBoundary.map(([, x]) => x);
  const armY = arm.map(([, y]) => y).reverse();
  const armZ = arm.map(([, , z]) => z).reverse();
  const seatPath = profile.feature === 'wheelchair' ? seatedSpine() : null;

  return (x, y, z) => {
    const ax = Math.abs(x), sign = Math.sign(x);
    const boundary = curve(boundaryY, boundaryX, y);
    const armDepth = Math.abs(z - curve(armY, armZ, y));
    const hand = (1 - blend(arm[2][1] - .030, arm[2][1] + .030, y))
      * blend(.155, .205, ax) * blend(arm[3][1] - .060, arm[3][1] - .040, y);
    const armWeight = Math.max(hand, blend(boundary - .012, boundary + .012, ax)
      * (1 - blend(.060, .110, armDepth))
      * (1 - blend(1.363, 1.43, y)));
    const legWeight = (1 - blend(.775, .900, y))
      * mix(1, blend(.012, .075, ax), blend(.69, .81, y));
    const shoulderRim = blend(.16, .27, ax) * blend(1.235, 1.37, y);
    const roundShoulder = female ? 0 : .055 * Math.max(0, fat) * shoulderRim;
    const shoulderBand = blend(1.20, 1.34, y) * (1 - blend(1.37, 1.47, y));
    const torsoWidth = (curve(torsoY, widths, y) - roundShoulder) * mix(1, fitScale, shoulderBand);
    const torsoDepth = mix(curve(torsoY, back, y), curve(torsoY, front, y), blend(-.025, .065, z));
    const chestFlattening = female && z > 0 ? .034 * youth * blend(.022, .095, z)
      * blend(1.09, 1.20, y) * (1 - blend(1.25, 1.32, y)) : 0;
    const hipTransition = blend(.025, .085, ax) * (1 - blend(.107, .145, ax)) * (1 - blend(.82, .89, y));
    const trunk = [ax * torsoWidth + stance * hipTransition, y + pelvisShift - .036 * blend(.95, 1.43, y) * (posture / .10),
      z * torsoDepth - backShift(y) - chestFlattening];
    const point = trunk;
    if (legWeight) {
      const moved = legs(ax, y, z);
      for (let i = 0; i < 3; i++) point[i] = mix(point[i], moved[i], legWeight);
    }
    if (armWeight) {
      const moved = arms(ax, y, z);
      for (let i = 0; i < 3; i++) point[i] = mix(point[i], moved[i], armWeight);
    }
    point[1] -= .07 * Math.max(0, fat) * (female ? 0 : shoulderRim);
    // Preserve the midsagittal seam when the two thigh envelopes expand.
    const shoulderOutside = blend(.163, .245, ax);
    const outerShoulder = 1 + .82 * (fitScale - 1) * shoulderBand * shoulderOutside;
    const fittedRim = rimFit ? rimFit * shoulderBand * blend(1.295, 1.34, y) * blend(.174, .235, ax) : 0;
    point[0] = sign * Math.max(0, point[0] * outerShoulder - fittedRim);
    if (seatPath) {
      const row = clamp(point[1] / .005, 0, seatPath.length - 1);
      const lo = Math.floor(row), hi = Math.min(lo + 1, seatPath.length - 1);
      const [seatY, seatZ, angle] = seatPath[lo].map((v, i) => mix(v, seatPath[hi][i], row - lo));
      const deltaY = seatY + point[2] * Math.sin(angle) - point[1];
      const deltaZ = seatZ + point[2] * (Math.cos(angle) - 1);
      point[1] += deltaY * (1 - armWeight) - .30;
      point[2] += deltaZ * (1 - armWeight);
    }
    return point;
  };
}

// Arc-length preserving neutral axis for the seated leg chain.
function seatedSpine() {
  const pitch = y => Math.PI / 2 * blend(.30, .55, y) * (1 - blend(.59, .90, y));
  const path = Array.from({length: 373});
  let y = (path.length - 1) * .005, z = 0;
  for (let i = path.length - 1; i >= 0; i--) {
    path[i] = [y, z, pitch(i * .005)];
    const angle = pitch((i - .5) * .005);
    y -= .005 * Math.cos(angle);
    z += .005 * Math.sin(angle);
  }
  return path;
}
