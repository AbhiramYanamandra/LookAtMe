/**
 * Where the owner has lived, for the map in Background. Map positions are in
 * the 1000 x 683 space of public/images/map/land.svg.
 */
export const CITIES = [
  { name: "India", x: 200, y: 125, note: "India, 2001–2006. I was too young to remember much." },
  { name: "Singapore", x: 407, y: 280, note: "Singapore, 2006–2016, 2017 and 2020–2022." },
  { name: "Sydney", x: 802, y: 574, note: "Sydney, 2016, 2018–2019 and 2022–2026." },
];

/** [first year, city lived in from then], oldest first. */
export const MOVES = [
  [2001, "India"],
  [2006, "Singapore"],
  [2016, "Sydney"],
  [2017, "Singapore"],
  [2018, "Sydney"],
  [2020, "Singapore"],
  [2022, "Sydney"],
];

export const LAST_YEAR = 2026;

/** One flight per move after the first: its year and its curve. */
export const ARCS = [
  [2006, "M200 125 Q267 251 407 280"],
  [2016, "M407 280 Q574 467 802 574"],
  [2017, "M802 574 Q676 331 407 280"],
  [2018, "M407 280 Q533 523 802 574"],
  [2020, "M802 574 Q640 379 407 280"],
  [2022, "M407 280 Q604 427 802 574"],
];

export function cityIn(year) {
  const [, name] = MOVES.findLast(([from]) => year >= from) ?? MOVES[0];
  return CITIES.find((city) => city.name === name);
}
