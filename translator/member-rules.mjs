
import { readFileSync } from "node:fs";

export const NON_VIEW = new Set(["guid", "type", "parentIndex", "internalOnly"]);

const WIRE = JSON.parse(readFileSync(new URL("./wire.json", import.meta.url), "utf8"));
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

export const ENC_MEMBERS = new Set([...PAINT_MEMBERS, ...GEOMETRY_MEMBERS]);

export const EMIT_SKIP = new Set([
  "id", "type", "children", "carried", "uncovered",
  "absoluteTransform", "absoluteBoundingBox", "absoluteRenderBounds",
  "styledTextSegments", "characterStyleOverrides", "componentId",
  "gridColumnAnchorIndex", "gridRowAnchorIndex",
  "gridColumnCount", "gridRowCount",
  "layoutSizingHorizontal", "layoutSizingVertical",
  "overrides", "componentProperties",
]);

const gs = (x) => { const v = x?.guid ?? x; return `${v?.sessionID}:${v?.localID}`; };

export const MECHANICAL = new Set([
  "symbolData", "overrideKey", "transform", "size", "phase", "name", "visible",
]);
export const VERBATIM_ONLY = new Set(["exportSettings"]);

export const VIEWS = {
  components: {
    signals: ["type", "key", "componentKey", "symbolDescription", "description"],
    rules: [{
      match: (n) => n.type === "SYMBOL",
      keyOf: (n) => n.id,
      entry: (n) => {
        const e = { key: n.key ?? n.componentKey ?? "", name: n.name };
        const desc = n.symbolDescription ?? n.description;
        if (desc) e.description = desc;
        return e;
      },
    }],
  },
  componentSets: {
    signals: ["componentOrStateGroupKey", "componentOrStateGroupVersion", "isStateGroup", "sharedComponentMasterData",
      "stateGroupPropertyValueOrders", "type", "key", "componentKey", "variantPropSpecs"],
    rules: [
      {
        match: (n) => n.componentOrStateGroupKey !== undefined || n.type === "COMPONENT_SET",
        keyOf: (n) => n.componentOrStateGroupKey ?? n.key ?? n.componentKey,
        entry: (n, k) => ({ key: k, name: n.name, on: n.id }),
        via: "componentOrStateGroupKey|COMPONENT_SET",
      },
      {
        match: (n) => n.isStateGroup === true || n.sharedComponentMasterData !== undefined || n.stateGroupPropertyValueOrders !== undefined,
        keyOf: (n) => n.id,
        entry: (n) => ({ key: n.componentOrStateGroupKey ?? n.key ?? n.componentKey ?? "", name: n.name, on: n.id }),
        via: "isStateGroup|sharedComponentMasterData|stateGroupPropertyValueOrders",
      },
    ],
  },
  styles: {
    signals: ["styleID", "styleType", "styleDescription", "isFillStyle", "isStrokeStyle", "isOverrideOverTextStyle",
      "isSoftDeletedStyle", "sharedStyleMasterData", "sharedStyleReference"],
    rules: [{
      match: (n) => n.sharedStyleMasterData !== undefined || n.sharedStyleReference !== undefined ||
        n.styleID !== undefined || n.isFillStyle === true || n.isStrokeStyle === true || n.isOverrideOverTextStyle === true,
      keyOf: (n) => {
        const k = n.sharedStyleMasterData?.styleKey ?? n.sharedStyleReference?.styleKey ?? n.styleID;
        return String(k && typeof k === "object" ? gs(k) : k ?? n.id);
      },
      entry: (n, k) => ({
        key: k, name: n.name, on: n.id,
        via: n.sharedStyleMasterData ? "sharedStyleMasterData" : n.sharedStyleReference ? "sharedStyleReference"
          : n.styleID !== undefined ? "styleID" : "isStyleFlag",
        ...(n.styleType !== undefined ? { styleType: n.styleType } : {}),
      }),
      via: "sharedStyle*|styleID|isStyleFlag",
    }],
  },
};

export const applyViews = (nodes) => {
  const registries = {};
  for (const [name, view] of Object.entries(VIEWS)) {
    registries[name] = {};
    for (const rule of view.rules)
      for (const n of nodes)
        if (rule.match(n)) {
          const k = rule.keyOf(n);
          if (k !== undefined && k !== null) registries[name][k] ??= rule.entry(n, k);
        }
  }
  return registries;
};