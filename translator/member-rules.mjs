import WIRE from "./wire.json" with { type: "json" };

export const NON_VIEW = new Set(["guid", "type", "parentIndex", "internalOnly"]);

const wireMembers = (wireType) => [
  ...(WIRE.wireType[wireType]?.members ?? []),
  ...(WIRE.wireType[wireType]?.declaredNotInSchema ?? []),
];
const LEGACY_PAINT_MEMBERS = ["prototypeBackgrounds"];

export const ALIAS = {
  stackJustify: "stackPrimaryAlignItems",
  stackAlign: "stackCounterAlignItems",
  stackCounterAlign: "stackCounterAlignItems",
  stackPadding: "stackHorizontalPadding",
};

export const PAINT_MEMBERS = [...wireMembers("Paint[]"), ...LEGACY_PAINT_MEMBERS];
export const GEOMETRY_MEMBERS = wireMembers("Path[]");
export const IMAGE_REF_MEMBERS = WIRE.paintImageRefs.members;

export const PROJ_CODEC = {};
for (const m of PAINT_MEMBERS) PROJ_CODEC[m] = "paints";
for (const m of GEOMETRY_MEMBERS) PROJ_CODEC[m] = "geometry";
for (const m of wireMembers("PluginData[]")) PROJ_CODEC[m] = "pluginData";
PROJ_CODEC.effects = "effects";
PROJ_CODEC.booleanOperation = "booleanOperation";
PROJ_CODEC.lineHeight = "numberUnits";
PROJ_CODEC.letterSpacing = "numberUnits";
