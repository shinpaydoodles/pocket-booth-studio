// Group invitations store a numeric theme ID. Keep these entries in order.
export const themes = [
  ["Evergreen", "#185343", "#e45146", "#ffda84", "tree"],
  ["Cranberry", "#9d2539", "#83bf92", "#ffdfac", "bow"],
  ["Snowfall", "#345381", "#85cce8", "#f7e5af", "flake"],
  ["Gingerbread", "#875037", "#e48658", "#ffe6c5", "cookie"],
  ["Sugarplum", "#664177", "#f48fa8", "#fdd682", "gift"],
  ["Peppermint", "#fbe9d9", "#b73547", "#47836b", "cane"],
];

export const illustrated = [
  [
    "Playtime",
    "Honey bear",
    "teddy",
    "#ffdf99",
    "#9a5329",
    "#df8541",
    "scallops",
  ],
  ["Playtime", "Dino days", "dino", "#c9eed2", "#246957", "#ff934e", "peaks"],
  ["Playtime", "Blast off", "rocket", "#232e62", "#ffdb84", "#8fbafa", "stars"],
  ["Playtime", "Kitten", "cat", "#fbc3d9", "#694b70", "#eb719c", "dots"],
  ["Playtime", "Rainbow", "rainbow", "#9adbe8", "#265c84", "#fffcec", "clouds"],
  ["Playtime", "All aboard", "train", "#fff2c8", "#274770", "#e34c3c", "rail"],
  ["Nature", "Rose garden", "rose", "#ffe8de", "#84324a", "#68865b", "vine"],
  ["Nature", "Daisy field", "daisy", "#79ae88", "#173c37", "#ffe683", "dots"],
  ["Nature", "Lemonade", "lemon", "#fffbdc", "#22634f", "#69b59d", "checks"],
  ["Nature", "Pine ridge", "alpine", "#c6e4df", "#24524e", "#649487", "peaks"],
  ["Nature", "Sailing", "sail", "#235d84", "#f8e8bd", "#88cfdd", "waves"],
  ["Nature", "Butterfly", "butterfly", "#efe4ff", "#694587", "#ba89d3", "vine"],
  ["Party", "Birthday", "cake", "#794989", "#fff3d7", "#ffab98", "flags"],
  [
    "Party",
    "Balloons",
    "balloons",
    "#ffefcb",
    "#a2364b",
    "#38a0a4",
    "confetti",
  ],
  ["Party", "Disco", "disco", "#271d45", "#ffd1ec", "#b59bfd", "stars"],
  ["Party", "Graduation", "grad", "#ffebbc", "#1f3056", "#d59721", "ribbon"],
  [
    "Party",
    "Fireworks",
    "fireworks",
    "#172e47",
    "#fadba1",
    "#ea7782",
    "confetti",
  ],
  ["Party", "Wedding", "rings", "#fffcf2", "#8c5726", "#cfa351", "lace"],
  ["Timeless", "Deco", "fan", "#192d2e", "#f5d38a", "#b5965c", "deco"],
  [
    "Timeless",
    "Porcelain",
    "porcelain",
    "#f9fbff",
    "#1a4490",
    "#7293c1",
    "tile",
  ],
  [
    "Timeless",
    "Air mail",
    "letter",
    "#fff3dc",
    "#294877",
    "#c54038",
    "airmail",
  ],
  ["Timeless", "Photo album", "lens", "#e7d9c1", "#47382d", "#a68460", "album"],
  ["Timeless", "Olive leaf", "olive", "#fbf4e5", "#415e49", "#81956d", "vine"],
  [
    "Timeless",
    "Compass",
    "compass",
    "#222944",
    "#fce8c4",
    "#c2935a",
    "pinstripe",
  ],
].map(([collection, name, motif, paper, ink, accent, trim]) => ({
  collection,
  name,
  motif,
  paper,
  ink,
  accent,
  trim,
}));

export const groupFrames = [
  ...themes.map(([name, paper, accent, gold, motif]) => ({
    collection: "Christmas",
    name,
    paper,
    accent,
    gold,
    motif,
  })),
  ...illustrated,
];

export function defaultGreeting(frame) {
  return frame.collection === "Christmas" ? "Merry Christmas!" : "Together";
}
