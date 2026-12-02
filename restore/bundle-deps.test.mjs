import test from 'node:test';
import assert from 'node:assert/strict';
import { orderBundleBuildGraph, resolveTransitiveRootMasters } from './bundle-deps.mjs';

test('orderBundleBuildGraph builds root variant owners before dependencies that instantiate them', () => {
  const rootIconSet = {
    id: '140:418',
    type: 'COMPONENT_SET',
    name: 'Icon/Close',
    children: [
      { id: '140:400', type: 'COMPONENT', name: 'Shape=Close' },
    ],
  };

  const depPopup = {
    id: '391:700',
    type: 'COMPONENT_SET',
    name: 'Header/Actions',
    children: [
      {
        id: '391:701',
        type: 'COMPONENT',
        name: 'State=Default',
        children: [
          { id: '391:776', type: 'INSTANCE', componentId: '140:400' },
        ],
      },
    ],
  };

  const targetRoot = {
    id: '500:1',
    type: 'COMPONENT',
    name: 'Dialog/Header',
    children: [
      { id: '500:2', type: 'INSTANCE', componentId: '391:701' },
    ],
  };

  const { orderedNodes } = orderBundleBuildGraph([targetRoot], [targetRoot, rootIconSet], [depPopup]);
  const ids = orderedNodes.map((n) => n.spec.id);
  assert.deepEqual(ids, ['140:418', '391:700', '500:1']);
  assert.deepEqual(orderedNodes.map((n) => n.isRoot), [true, false, true]);
});

test('orderBundleBuildGraph handles multi-hop root->dep->root->dep chains and symbolOverrides', () => {
  const leafDep = {
    id: 'd:leaf',
    type: 'COMPONENT',
    children: [],
  };
  const midRoot = {
    id: 'r:mid',
    type: 'COMPONENT_SET',
    children: [
      {
        id: 'r:mid-v1',
        type: 'COMPONENT',
        children: [{ id: 'i:1', type: 'INSTANCE', componentId: 'd:leaf' }],
      },
    ],
  };
  const midDep = {
    id: 'd:mid',
    type: 'COMPONENT',
    children: [
      {
        id: 'i:2',
        type: 'INSTANCE',
        componentId: 'r:mid-v1',
        symbolData: {
          symbolOverrides: [
            { overriddenSymbolID: { sessionID: 9, localID: 1 } },
          ],
        },
      },
    ],
  };
  const swapRoot = {
    id: '9:1',
    type: 'COMPONENT',
    children: [],
  };
  const topRoot = {
    id: 'r:top',
    type: 'COMPONENT',
    children: [{ id: 'i:3', type: 'INSTANCE', componentId: 'd:mid' }],
  };

  const { orderedNodes } = orderBundleBuildGraph([topRoot], [topRoot, midRoot, swapRoot], [midDep, leafDep]);
  const pos = (id) => orderedNodes.findIndex((x) => x.spec.id === id);
  assert.ok(pos('d:leaf') < pos('r:mid'));
  assert.ok(pos('r:mid') < pos('d:mid'));
  assert.ok(pos('9:1') < pos('d:mid'));
  assert.ok(pos('d:mid') < pos('r:top'));
  assert.equal(orderedNodes.length, 5);
});

test('orderBundleBuildGraph is cycle-safe and resolveTransitiveRootMasters stays compatible', () => {
  const rootA = {
    id: 'r:a',
    type: 'COMPONENT',
    children: [{ id: 'i:b', type: 'INSTANCE', componentId: 'd:b' }],
  };
  const depB = {
    id: 'd:b',
    type: 'COMPONENT',
    children: [{ id: 'i:a', type: 'INSTANCE', componentId: 'r:a' }],
  };

  const { orderedNodes } = orderBundleBuildGraph([rootA], [rootA], [depB]);
  assert.equal(orderedNodes.length, 2);
  assert.equal(orderedNodes[orderedNodes.length - 1].spec.id, 'r:a');

  const legacy = resolveTransitiveRootMasters([rootA], [rootA], new Set());
  assert.deepEqual(legacy.map((r) => r.id), ['r:a']);
});
