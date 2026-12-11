// shortcut: fixed list. Load it from the API once the Hazard types page is built
export const hazards = [
  "flood",
  "landslide",
  "cyclone",
  "tsunami",
  "drought",
  "lightning",
  "fire",
  "other",
];

export const capitalize = (value) =>
  value.charAt(0).toUpperCase() + value.slice(1);
