// The same atlas-coordinate deformation is applied to skin, eyes and hair.
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const smooth = (low, high, value) => {
  const t = clamp((value - low) / (high - low), 0, 1);
  return t * t * (3 - 2 * t);
};
const bell = (value, center, width) => Math.exp(-(((value - center) / width) ** 2));

export function avatarHeadField(profile, female, child, body, crown = 1.705) {
  const landmark = profile.headFit;
  const chin = female ? 1.496 : 1.491;
  const neck = 1.43;
  const anchor = body(0, neck, 0);
  const fat = profile.fat - .34;
  const expression = profile.expression - (female ? .25 : .75);
  const age = 5 + profile.age * 80;
  const youth = 1 - smooth(6, 20, age);
  const old = .18 * smooth(30, 48, age) + .36 * smooth(48, 65, age)
    + .30 * smooth(65, 77, age) + .16 * smooth(77, 85, age);
  const ratio = landmark?.ratio;
  const neckLift = .029 * Math.max(0, fat) + .024 * child;
  const belowChin = chin + anchor[1] - neck - neckLift + .010;
  const upright = profile.feature !== 'wheelchair';
  const scaleY = Number.isFinite(ratio) && upright
    ? clamp(ratio * belowChin / ((1 - ratio) * (crown - chin)), .62, 1.42)
    : 1 + .20 * child;
  const faceWidth = clamp(landmark?.width ?? 0, -.10, .12);
  const jawWidth = clamp(landmark?.jaw ?? 0, -.12, .14);
  const fit = profile.faceFit;
  const control = (key, limit) => {
    const value = fit?.[key];
    return Number.isFinite(value) ? clamp(value, -limit, limit) : 0;
  };
  const width = control('width', .16);
  const jawAngle = control('jaw', .15);
  const eyeSpacing = control('eyeSpacing', .22);
  const noseWidth = control('noseWidth', .32);
  const mouthWidth = control('mouthWidth', .30);
  const lowerFace = control('lowerFace', .015);
  const lid = control('lid', .50);
  const brow = control('brow', .006);
  const cheekVolume = control('cheek', .016);
  const older = fit ? smooth(47, 76, age + control('ageCue', 15)) : 0;
  const neckWidth = 1 + .40 * fat + .06 * expression - .09 * child;
  return (x, y, z) => {
    if (y < 1.36) return body(x, y, z);
    const base = y < neck ? body(x, y, z) : [x, y + anchor[1] - neck, z + anchor[2]];
    const attachment = smooth(1.36, 1.493, y);
    const front = smooth(.036, .107, z);
    const jaw = bell(y, 1.513, .032) * front;
    const cheek = bell(y, 1.561, .031) * front;
    const nose = bell(x, 0, .020) * bell(y, 1.572, .042) * smooth(.105, .159, z);
    const eyes = bell(y, 1.600, .021) * front;
    const eyelid = bell(Math.abs(x), .036, .028) * bell(y, 1.602, .018)
      * smooth(.084, .113, z);
    const jowl = bell(y, 1.519, .026) * bell(Math.abs(x), .062, .040);
    const neckSoftness = bell(y, 1.466, .034) * front;
    const skull = smooth(1.487, 1.570, y);
    base[0] *= 1 + (neckWidth - 1) * attachment * (1 - skull)
      + skull * (faceWidth + .12 * (profile.face - .5) + .26 * child + .18 * fat)
      + jaw * (jawWidth + .25 * fat + .18 * expression + .05 * child)
      + cheek * (.34 * fat + .09 * child + .035 * old)
      + old * (.075 * jowl + .045 * neckSoftness)
      + eyes * (.08 * child - .05 * expression);
    const lowerJaw = bell(y, chin + .015, .034) * front;
    base[0] += x * youth * (-.13 * lowerJaw + .065 * cheek);
    base[1] += youth * (.017 * lowerJaw + .003 * cheek)
      + (y - 1.599) * .32 * youth * eyelid;
    base[2] += youth * (.010 * cheek - .015 * nose);
    base[1] += (y - chin) * (scaleY - 1) * attachment - neckLift * attachment
      + nose * (.006 * child - .005 * expression - .004 * old)
      - (.005 * cheek + .007 * jowl) * old - eyelid * (y - 1.602) * (.17 + .26 * old);
    base[2] += attachment * (nose * (.012 * expression - .017 * child + .007 * old)
      + cheek * (.021 * fat + .006 * child + .004 * old)
      + neckSoftness * .009 * old + jaw * .012 * fat);
    if (fit && y >= 1.465 && y < 1.675 && z > .032) {
      const ax = Math.abs(x);
      const nasal = noseWidth ? bell(y, 1.564, .017) * smooth(.099, .129, z)
        * (1 - smooth(.025, .053, ax)) : 0;
      const mouth = (mouthWidth || lowerFace) ? bell(y, 1.532, .018)
        * smooth(.085, .111, z) * (1 - smooth(.044, .071, ax)) : 0;
      const orbit = eyeSpacing ? bell(y, 1.599, .021) * bell(ax, .038, .034) * front : 0;
      const nasolabial = older ? bell(ax, .024 + .48 * Math.max(0, 1.561-y), .015)
        * bell(y, 1.545, .025) * front : 0;
      base[0] += x * (width * front * bell(y, 1.568, .077)
        + jawAngle * jaw + noseWidth * nasal + mouthWidth * mouth + eyeSpacing * orbit);
      base[1] += lowerFace * front * bell(y, 1.565, .040)
        + brow * front * bell(y, 1.618, .010)
        - lid * eyelid * (y - 1.599) - older * (.008 * jowl + .003 * cheek);
      base[2] += cheek * cheekVolume - older * (.012 * cheek + .006 * nasolabial)
        + older * (.007 * jowl + .006 * neckSoftness)
        - older * .004 * bell(y, 1.595, .019) * bell(ax, .061, .031) * front;
    }
    return base;
  };
}
