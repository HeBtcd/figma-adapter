import test from "node:test";
import assert from "node:assert/strict";
import { resolveDesign } from "./translator.bundle.mjs";

const g = (session, local) => ({ sessionID: session, localID: local });
const t = (x, y) => ({ m00: 1, m01: 0, m02: x, m10: 0, m11: 1, m12: y });
const n = (id, type, name, extra = {}) => ({ id, type, name, transform: t(0, 0), size: { x: 100, y: 100 }, ...extra });
const inst = (id, name, symbol, extra = {}) =>
  n(id, "INSTANCE", name, { symbolData: { symbolID: g(...symbol), symbolOverrides: [] }, ...extra });
const page = (...children) => ({ document: n("0:0", "DOCUMENT", "Document", { children: [n("0:1", "CANVAS", "Page 1", { children })] }) });
const at = (doc, id) => {
  const found = [];
  (function w(x) { if (x.id === id) found.push(x); (x.children ?? []).forEach(w); })(doc.document);
  return found[0];
};

test("swap follows the new component", () => {
  const r = resolveDesign(page(
    n("100:10", "FRAME", "Button", {
      isStateGroup: true, children: [
        n("100:11", "SYMBOL", "Size=Icon", { size: { x: 40, y: 40 }, stackMode: "HORIZONTAL",
          stackHorizontalPadding: 12, stackVerticalPadding: 12, stackPaddingRight: 12, stackPaddingBottom: 12,
          children: [n("100:12", "ROUNDED_RECTANGLE", "Image", { cornerRadius: 0, size: { x: 24, y: 24 } })] }),
        n("100:13", "SYMBOL", "Size=Image", { size: { x: 48, y: 48 }, stackMode: "VERTICAL",
          stackHorizontalPadding: 8, stackVerticalPadding: 8, stackPaddingRight: 8, stackPaddingBottom: 8,
          children: [n("100:14", "ROUNDED_RECTANGLE", "Image", { cornerRadius: 6, size: { x: 48, y: 48 } })] }),
      ],
    }),
    n("100:20", "SYMBOL", "Card", {
      size: { x: 200, y: 100 }, children: [
        inst("100:21", "Leading Item", [100, 11], { size: { x: 40, y: 40 }, stackMode: "HORIZONTAL",
          stackHorizontalPadding: 12, stackVerticalPadding: 12, stackPaddingRight: 12, stackPaddingBottom: 12 }),
      ],
    }),
    {
      ...inst("100:30", "Card", [100, 20], { size: { x: 200, y: 100 } }),
      symbolData: { symbolID: g(100, 20), symbolOverrides: [{ guidPath: { guids: [g(100, 21)] }, overriddenSymbolID: g(100, 13), cornerRadius: 3 }] },
    },
  ));
  assert.equal(at(r, "I100:30;100:21").stackHorizontalPadding, 8);
  assert.equal(at(r, "I100:30;100:21").size.x, 48);
  assert.equal(at(r, "I100:30;100:21").cornerRadius, 3);
  assert.equal(at(r, "I100:30;100:21").name, "Leading Item");
  assert.equal(r._resolve?.unresolved, undefined);
});

test("override under a swapped layer is inert", () => {
  const r = resolveDesign(page(
    n("200:1", "SYMBOL", "Switch", { size: { x: 20, y: 20 }, children: [n("200:2", "ROUNDED_RECTANGLE", "Bounds", { size: { x: 20, y: 20 } })] }),
    n("200:3", "SYMBOL", "SwitchOn", { size: { x: 20, y: 20 }, children: [n("200:4", "ROUNDED_RECTANGLE", "Bounds", { size: { x: 20, y: 20 } })] }),
    n("200:10", "FRAME", "Trailing", {
      isStateGroup: true, children: [
        n("200:11", "SYMBOL", "Type=Switch", { size: { x: 40, y: 40 }, children: [inst("200:12", "Switch", [200, 1], { size: { x: 20, y: 20 } })] }),
        n("200:13", "SYMBOL", "Type=Icon", { size: { x: 40, y: 40 }, children: [n("200:14", "ROUNDED_RECTANGLE", "Image", { size: { x: 40, y: 40 } })] }),
      ],
    }),
    n("200:20", "SYMBOL", "Card", {
      size: { x: 200, y: 100 }, children: [inst("200:21", "Trailing Item", [200, 11], { size: { x: 40, y: 40 } })],
    }),
    {
      ...inst("200:30", "Card", [200, 20], { size: { x: 200, y: 100 } }),
      symbolData: {
        symbolID: g(200, 20),
        symbolOverrides: [
          { guidPath: { guids: [g(200, 21)] }, overriddenSymbolID: g(200, 13) },
          { guidPath: { guids: [g(200, 21), g(200, 12)] }, overriddenSymbolID: g(200, 3) },
        ],
      },
    },
  ));
  assert.equal(at(r, "I200:30;200:21").size.x, 40);
  assert.equal(at(r, "I200:30;200:21;200:12"), undefined);
  assert.equal((r._resolve?.unresolved ?? []).some((u) => u.member === "mirrorOverride"), false);
  assert.equal((r._resolve?.superseded ?? []).some((u) =>
    u.guidPath?.join("/") === "200:21/200:12" && u.reason === "override target outside the swapped symbol"), true);
});

test("rescale factor is Figma's record", () => {
  const r = resolveDesign(page(
    n("300:1", "SYMBOL", "Icon", {
      strokeWeight: 2, children: [n("300:2", "ROUNDED_RECTANGLE", "Image", { cornerRadius: 10, strokeWeight: 2, size: { x: 40, y: 40 } })],
    }),
    inst("300:10", "Icon", [300, 1], { strokeWeight: 2, symbolData: { symbolID: g(300, 1), uniformScaleFactor: 0.5 } }),
    inst("300:11", "Icon", [300, 1], { strokeWeight: 4, symbolData: { symbolID: g(300, 1), uniformScaleFactor: 1 } }),
  ));
  assert.equal(at(r, "I300:10;300:2").cornerRadius, 5);
  assert.equal(at(r, "I300:11;300:2").cornerRadius, 10);
  assert.equal(r._resolve?.unresolved, undefined);
});

test("nested instance inside a rescaled one", () => {
  const r = resolveDesign(page(
    n("310:1", "SYMBOL", "Badge", {
      children: [n("310:2", "ROUNDED_RECTANGLE", "Dot", { cornerRadius: 10, size: { x: 40, y: 40 } })],
    }),
    n("310:10", "SYMBOL", "Card", {
      children: [inst("310:11", "Badge", [310, 1], { size: { x: 40, y: 40 }, symbolData: { symbolID: g(310, 1), uniformScaleFactor: 1 } })],
    }),
    inst("310:20", "Card", [310, 10], { symbolData: { symbolID: g(310, 10), uniformScaleFactor: 0.5 } }),
  ));
  assert.equal(at(r, "I310:20;I310:11;310:2").cornerRadius, 5);
  assert.equal(r._resolve?.unresolved, undefined);
});

test("default name follows the component set", () => {
  const r = resolveDesign(page(
    n("400:10", "FRAME", "Old Set", { isStateGroup: true, children: [n("400:11", "SYMBOL", "Type=A", { size: { x: 40, y: 40 } })] }),
    n("400:12", "FRAME", "New Set", { isStateGroup: true, children: [n("400:13", "SYMBOL", "Type=B", { size: { x: 48, y: 48 } })] }),
    n("400:14", "SYMBOL", "Standalone", { size: { x: 32, y: 32 } }),
    n("400:20", "SYMBOL", "Card", {
      size: { x: 200, y: 100 },
      children: [
        inst("400:21", "Old Set", [400, 11], { size: { x: 40, y: 40 } }),
        inst("400:22", "Old Set", [400, 11], { size: { x: 40, y: 40 } }),
      ],
    }),
    {
      ...inst("400:30", "Card", [400, 20], { size: { x: 200, y: 100 } }),
      symbolData: {
        symbolID: g(400, 20),
        symbolOverrides: [
          { guidPath: { guids: [g(400, 21)] }, overriddenSymbolID: g(400, 13) },
          { guidPath: { guids: [g(400, 22)] }, overriddenSymbolID: g(400, 14) },
        ],
      },
    },
  ));
  assert.equal(at(r, "I400:30;400:21").name, "New Set");
  assert.equal(at(r, "I400:30;400:22").name, "Standalone");
  assert.equal(r._resolve?.unresolved, undefined);
});
