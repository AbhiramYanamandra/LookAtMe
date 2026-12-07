/**
 * The real sky over Sydney, looking straight up. Pure maths; the drawing is in
 * components/landing/SkyCanvas.jsx.
 */

// Brightest stars [name, RA hours, Dec degrees, magnitude], J2000.
// shortcut: about 90 hand-typed stars from the mockup; load a catalogue if the sky needs to be fuller.
export const STARS = [
  ['Sirius',6.752,-16.716,-1.46],['Canopus',6.399,-52.696,-.74],['Rigil Kent',14.660,-60.834,-.27],['Arcturus',14.261,19.182,-.05],
  ['Vega',18.616,38.784,.03],['Capella',5.278,45.998,.08],['Rigel',5.242,-8.202,.13],['Procyon',7.655,5.225,.34],
  ['Achernar',1.629,-57.237,.46],['Betelgeuse',5.919,7.407,.5],['Hadar',14.064,-60.373,.61],['Altair',19.846,8.868,.76],
  ['Acrux',12.443,-63.099,.76],['Aldebaran',4.599,16.509,.86],['Antares',16.490,-26.432,.96],['Spica',13.420,-11.161,.97],
  ['Pollux',7.755,28.026,1.14],['Fomalhaut',22.961,-29.622,1.16],['Deneb',20.690,45.280,1.25],['Mimosa',12.795,-59.689,1.25],
  ['Regulus',10.140,11.967,1.35],['Adhara',6.977,-28.972,1.5],['Castor',7.577,31.888,1.58],['Gacrux',12.519,-57.113,1.63],
  ['Shaula',17.560,-37.104,1.62],['Bellatrix',5.419,6.350,1.64],['Elnath',5.438,28.608,1.65],['Miaplacidus',9.220,-69.717,1.68],
  ['Alnilam',5.604,-1.202,1.69],['Alnair',22.137,-46.961,1.74],['Alnitak',5.679,-1.943,1.77],['Alioth',12.900,55.960,1.77],
  ['Dubhe',11.062,61.751,1.79],['Mirfak',3.405,49.861,1.79],['Wezen',7.140,-26.393,1.83],['Sargas',17.622,-42.998,1.86],
  ['Kaus Australis',18.403,-34.385,1.85],['Avior',8.375,-59.510,1.86],['Alkaid',13.792,49.313,1.86],['Menkalinan',5.992,44.947,1.9],
  ['Atria',16.811,-69.028,1.91],['Alhena',6.629,16.399,1.92],['Peacock',20.427,-56.735,1.94],['Delta Velorum',8.745,-54.709,1.96],
  ['Mirzam',6.378,-17.956,1.98],['Alphard',9.460,-8.659,1.98],['Polaris',2.530,89.264,1.98],['Hamal',2.120,23.462,2.0],
  ['Nunki',18.921,-26.297,2.05],['Diphda',.727,-17.987,2.04],['Mintaka',5.533,-.299,2.23],['Saiph',5.796,-9.670,2.06],
  ['Alpheratz',.140,29.091,2.06],['Menkent',14.111,-36.370,2.06],['Mirach',1.162,35.621,2.05],['Kochab',14.845,74.156,2.08],
  ['Rasalhague',17.582,12.560,2.08],['Algol',3.136,40.956,2.1],['Denebola',11.818,14.572,2.13],['Naos',8.060,-40.003,2.21],
  ['Suhail',9.133,-43.433,2.21],['Aspidiske',9.285,-59.275,2.21],['Gamma Centauri',12.692,-48.960,2.17],['Dschubba',16.006,-22.622,2.29],
  ['Larawag',16.836,-34.293,2.29],['Alpha Lupi',14.699,-47.388,2.30],['Epsilon Centauri',13.665,-53.466,2.30],['Eta Centauri',14.592,-42.158,2.31],
  ['Merak',11.031,56.382,2.37],['Enif',21.736,9.875,2.39],['Ankaa',.438,-42.306,2.40],['Phecda',11.897,53.695,2.44],
  ['Sabik',17.173,-15.725,2.43],['Scheat',23.063,28.083,2.42],['Alderamin',21.310,62.586,2.45],['Aludra',7.402,-29.303,2.45],
  ['Markab',23.079,15.205,2.48],['Imai',12.252,-58.749,2.79],['Ginan',12.356,-60.401,3.59],['Beta TrA',15.919,-63.430,2.83],['Gamma TrA',15.315,-68.680,2.87]
];

export const LINES = [
  ['Acrux','Gacrux'],['Mimosa','Imai'],['Rigil Kent','Hadar'],
  ['Betelgeuse','Bellatrix'],['Bellatrix','Mintaka'],['Mintaka','Alnilam'],['Alnilam','Alnitak'],['Alnitak','Saiph'],['Saiph','Rigel'],['Rigel','Mintaka'],['Betelgeuse','Alnitak'],
  ['Dschubba','Antares'],['Antares','Larawag'],['Larawag','Sargas'],['Sargas','Shaula'],
  ['Atria','Beta TrA'],['Beta TrA','Gamma TrA'],['Gamma TrA','Atria']
];

export const LABELS = { Acrux: 'Crux', Alnilam: 'Orion', Antares: 'Scorpius', Canopus: 'Carina' };

const SYDNEY = { lat: -33.8688, lon: 151.2093 };
const D2R = Math.PI / 180;

/** Altitude (degrees) and azimuth (radians) of every star at time `t` (ms). */
export function skyAt(t) {
  const d = t / 86400000 + 2440587.5 - 2451545.0;
  const lst = (((280.46061837 + 360.98564736629 * d + SYDNEY.lon) % 360) + 360) % 360;
  const sl = Math.sin(SYDNEY.lat * D2R);
  const cl = Math.cos(SYDNEY.lat * D2R);
  const out = {};
  for (const [name, ra, dec, mag] of STARS) {
    const H = (lst - ra * 15) * D2R;
    const sd = Math.sin(dec * D2R);
    const cd = Math.cos(dec * D2R);
    out[name] = {
      alt: Math.asin(sd * sl + cd * cl * Math.cos(H)) / D2R,
      az: Math.atan2(-Math.sin(H) * cd, sd * cl - cd * sl * Math.cos(H)),
      mag,
    };
  }
  return out;
}

/**
 * Screen positions of the stars above the horizon: zenith at the centre,
 * horizon at the corners, north up and east left.
 */
export function placeSky(width, height, t) {
  const radius = Math.hypot(width, height) / 2;
  const points = {};
  for (const [name, star] of Object.entries(skyAt(t))) {
    if (star.alt <= 0) continue;
    const r = ((90 - star.alt) / 90) * radius;
    points[name] = {
      x: width / 2 - r * Math.sin(star.az),
      y: height / 2 - r * Math.cos(star.az),
      size: Math.max(0.8, 2.8 - 0.6 * star.mag),
      alpha: Math.min(1, Math.max(0.35, 1.1 - 0.25 * star.mag)),
      alt: star.alt,
    };
  }
  return points;
}

const GLINT_S = 5;

/** One star's glint: it waits, then swells and fades over 5s. */
export function glint(t, seed, every) {
  const u = ((t + seed * 7) % every) / GLINT_S;
  return u < 1 ? Math.sin(u * Math.PI) ** 2 : 0;
}

/** Twinkle at time t (seconds). Stars low in the sky glint more often. */
export function twinkle(t, alt, x, y) {
  const low = 1 - alt / 90;
  const seed = (x * 0.37 + y * 0.73) % 6.283;
  return glint(t, seed, 28 - low * 8 + (seed % 4));
}

const clock = new Intl.DateTimeFormat("en-AU", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Australia/Sydney",
});

/** The line under the hero. `hours` is how far the visitor has wound the sky. */
export function skyCaption(now, hours, hardware) {
  const hhmm = clock.format(new Date(now + hours * 3600e3));
  if (Math.abs(hours) > 0.02) {
    const sign = hours > 0 ? "+" : "−";
    return `Sky over Sydney at ${hhmm}, ${sign}${Math.abs(hours).toFixed(1)} h`;
  }
  const hint = hardware ? "Drag to turn the chart." : "Drag to wind time, hold for a long exposure.";
  return `Sky over Sydney, ${hhmm}. ${hint}`;
}
