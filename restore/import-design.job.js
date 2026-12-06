globalThis.__rtJob = async function (figma) {
  await figma.loadAllPagesAsync();

  const payload = globalThis.__rtPayload ?? {};
  const plan = payload.plan ?? payload;
  if (!plan || plan.schema !== 'component-design-restore-plan/1') {
    throw new Error('missing component-design-restore-plan/1 payload');
  }

  const refuseSet = new Set(Array.isArray(plan.refuseFileKeys) ? plan.refuseFileKeys : []);
  if (figma.fileKey && refuseSet.has(figma.fileKey)) {
    throw new Error(`refusing to restore components into protected/source fileKey ${figma.fileKey}`);
  }
  if (plan.targetFileKey !== 'new' && figma.fileKey && figma.fileKey !== plan.targetFileKey) {
    throw new Error(`fileKey mismatch: payload ${plan.targetFileKey} vs open file ${figma.fileKey}`);
  }

  const ns = plan.ownership.namespace;
  const marker = plan.ownership.marker;
  const notes = [];
  const problems = [];
  const stats = {
    restoredSources: 0,
    restoredRoots: 0,
    restoredDependencies: 0,
    restoredImages: 0,
    restoredVectors: 0,
    restoredTexts: 0,
    restoredInstances: 0,
    restoredComponentSets: 0,
    restoredComponents: 0,
    restoredComponentProperties: 0,
    missingMasters: 0,
  };

  const mark = (node) => {
    if (typeof node.setSharedPluginData === 'function') {
      try {
        node.setSharedPluginData(ns, marker, node.id);
      } catch (err) {
        notes.push(`setSharedPluginData refused on ${node.id}: ${String((err && err.message) || err)}`);
      }
    }
    return node;
  };
  const markValue = (node) => {
    if (typeof node.getSharedPluginData !== 'function') return '';
    try {
      return node.getSharedPluginData(ns, marker);
    } catch (err) {
      notes.push(`getSharedPluginData refused on ${node.id}: ${String((err && err.message) || err)}`);
      return '';
    }
  };

  let targetPage = figma.root.children.find((p) => p.type === 'PAGE' && p.name === plan.pageName) ?? null;
  let usedFallbackPage = false;
  if (!targetPage) {
    try {
      targetPage = figma.createPage();
      targetPage.name = plan.pageName;
    } catch (error) {
      if (plan.allowCurrentPageFallback !== true) {
        throw new Error(`createPage refused (${String((error && error.message) || error)}); pass allowCurrentPageFallback=true to reuse currentPage`);
      }
      usedFallbackPage = true;
      targetPage = figma.currentPage;
      notes.push(`createPage refused (${String((error && error.message) || error)}); reused page "${targetPage.name}"`);
    }
  }
  if (typeof figma.setCurrentPageAsync === 'function') {
    await figma.setCurrentPageAsync(targetPage);
  } else {
    figma.currentPage = targetPage;
  }

  const marked = targetPage.findAll((n) => markValue(n) !== '');
  const markedIds = new Set(marked.map((n) => n.id));
  const hasMarkedAncestor = (node) => {
    let p = node.parent;
    while (p) {
      if (markedIds.has(p.id)) return true;
      p = p.parent;
    }
    return false;
  };
  const rootsToSweep = marked.filter((node) => !hasMarkedAncestor(node));
  for (const node of rootsToSweep) node.remove();
  if (rootsToSweep.length > 0) notes.push(`removed ${rootsToSweep.length} previously restored root(s)`);

  let fallbackX = 0;
  if (usedFallbackPage) {
    let maxRight = 0;
    for (const child of targetPage.children) {
      const right = Number(child.x || 0) + Number(child.width || 0);
      if (Number.isFinite(right) && right > maxRight) maxRight = right;
    }
    if (maxRight > 0) fallbackX = Math.round(maxRight + 400);
  }

  if (typeof globalThis.__figmaCodecBuild !== 'function') {
    throw new Error('missing globalThis.__figmaCodecBuild runtime (load node-builder.browser.js first)');
  }
  const fontCfg = plan.font && typeof plan.font === 'object' ? plan.font : {};
  const layoutCfg = plan.layout && typeof plan.layout === 'object' ? plan.layout : {};
  const {
    ensureFont,
    registerImages,
    buildDependencies,
    buildNode,
    installComponentProperties,
  } = globalThis.__figmaCodecBuild(figma, {
    mark,
    notes,
    problems,
    stats,
    fallbackFonts: Array.isArray(fontCfg.fallbackFonts) ? fontCfg.fallbackFonts : undefined,
  });

  const uiRegularFont = await ensureFont(fontCfg.regular ?? { family: 'Inter', style: 'Regular' });
  const uiBoldFont = await ensureFont(fontCfg.bold ?? { family: 'Inter', style: 'Bold' });
  const padding = Number.isFinite(Number(layoutCfg.padding)) ? Number(layoutCfg.padding) : 32;
  const itemSpacing = Number.isFinite(Number(layoutCfg.itemSpacing)) ? Number(layoutCfg.itemSpacing) : 24;
  const canvasBg = layoutCfg.backgroundColor ?? { r: 0.96, g: 0.96, b: 0.97 };
  const surfaceBg = layoutCfg.surfaceColor ?? { r: 1, g: 1, b: 1 };
  const inkColor = layoutCfg.inkColor ?? { r: 0.1, g: 0.12, b: 0.15 };
  const linkColor = layoutCfg.linkColor ?? { r: 0.15, g: 0.39, b: 0.92 };
  const solid = (rgb, opacity = 1) => [{ type: 'SOLID', color: rgb, opacity }];

  const makeFrame = (parent, name, opts = {}) => {
    const f = mark(figma.createFrame());
    f.name = name;
    if (opts.layoutMode && opts.layoutMode !== 'NONE') {
      f.layoutMode = opts.layoutMode;
      f.primaryAxisSizingMode = opts.primaryAxisSizingMode || 'AUTO';
      f.counterAxisSizingMode = opts.counterAxisSizingMode || 'AUTO';
      f.primaryAxisAlignItems = opts.primaryAxisAlignItems || 'MIN';
      f.counterAxisAlignItems = opts.counterAxisAlignItems || 'MIN';
      f.itemSpacing = opts.itemSpacing ?? 0;
      f.paddingLeft = opts.padding ?? 0;
      f.paddingRight = opts.padding ?? 0;
      f.paddingTop = opts.padding ?? 0;
      f.paddingBottom = opts.padding ?? 0;
    }
    f.fills = opts.fills ?? [];
    f.strokes = [];
    if (typeof opts.cornerRadius === 'number') f.cornerRadius = opts.cornerRadius;
    f.clipsContent = opts.clipsContent === true;
    parent.appendChild(f);
    if (opts.width && opts.height) f.resize(opts.width, opts.height);
    return f;
  };

  const hyperlinkNodes = [];
  const makeText = (parent, chars, opts = {}) => {
    const t = mark(figma.createText());
    t.name = opts.name || 'Text';
    t.fontName = opts.bold ? uiBoldFont : uiRegularFont;
    t.fontSize = opts.fontSize ?? 13;
    t.characters = String(chars ?? '');
    t.fills = solid(opts.color ?? inkColor);
    parent.appendChild(t);
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
    if (opts.hyperlink) {
      if (t.characters.length > 0) {
        t.setRangeHyperlink(0, t.characters.length, { type: 'URL', value: opts.hyperlink });
        hyperlinkNodes.push({ node: t, expectedUrl: opts.hyperlink });
      }
    }
    return t;
  };

  const root = makeFrame(targetPage, 'ImportedDesign', {
    layoutMode: 'VERTICAL',
    padding,
    itemSpacing,
    fills: solid(canvasBg),
  });
  root.x = fallbackX;
  root.y = 0;

  if (typeof layoutCfg.title === 'string' && layoutCfg.title.trim()) {
    makeText(root, layoutCfg.title.trim(), { bold: true, fontSize: 18, name: 'Title' });
  }

  const sectionsRow = makeFrame(root, 'Sources', {
    layoutMode: 'HORIZONTAL',
    itemSpacing,
    counterAxisAlignItems: 'MIN',
  });

  const exportPreview = async (node, maxDim) => {
    const scale = Math.min(1, maxDim / Math.max(node.width || 1, node.height || 1, 1));
    const bytes = await node.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: scale } });
    return {
      nodeId: node.id,
      width: Math.round(node.width),
      height: Math.round(node.height),
      scale,
      byteLength: bytes.length,
      pngB64: figma.base64Encode(bytes),
    };
  };

  const perSourcePreviews = {};
  const perRootPreviews = [];

  for (const src of plan.sources) {
    stats.restoredSources += 1;
    const ctx = registerImages(src.imagesB64);

    const sectionFrame = makeFrame(sectionsRow, `Source/${src.fileKey}`, {
      layoutMode: 'VERTICAL',
      padding: Math.round(padding * 0.75),
      itemSpacing: Math.round(itemSpacing * 0.75),
      fills: solid(surfaceBg),
    });

    if (layoutCfg.showSourceHeader === true) {
      makeText(sectionFrame, src.name, { bold: true, fontSize: 16, name: 'SourceName' });
      if (src.url) {
        makeText(sectionFrame, src.url, { fontSize: 11, color: linkColor, hyperlink: src.url, name: 'SourceLink' });
      }
    }

    if (src.dependencies.length > 0) {
      const depRow = makeFrame(sectionFrame, '_Dependencies', {
        layoutMode: 'HORIZONTAL',
        itemSpacing: 16,
        counterAxisAlignItems: 'MIN',
      });
      await buildDependencies(src.dependencies, depRow, ctx);
    }

    const grid = makeFrame(sectionFrame, 'Roots', {
      layoutMode: 'VERTICAL',
      itemSpacing: 16,
    });
    const cols = plan.columns || 2;
    for (let i = 0; i < src.roots.length; i += cols) {
      const slice = src.roots.slice(i, i + cols);
      const row = makeFrame(grid, `Row/${Math.floor(i / cols)}`, {
        layoutMode: 'HORIZONTAL',
        itemSpacing: 16,
        counterAxisAlignItems: 'MIN',
      });

      for (const rootSpec of slice) {
        stats.restoredRoots += 1;
        const meta = src.indexMetaByNodeId?.[rootSpec.id] ?? {};
        const cell = makeFrame(row, `Root/${rootSpec.id}`, {
          layoutMode: 'VERTICAL',
          itemSpacing: 8,
        });

        const rawW = Math.max(1, Math.round(Number(rootSpec.size?.x ?? 100)));
        const rawH = Math.max(1, Math.round(Number(rootSpec.size?.y ?? 100)));
        const stage = makeFrame(cell, 'Stage', {
          layoutMode: 'NONE',
          width: rawW,
          height: rawH,
          clipsContent: false,
        });

        const builtRoot = await buildNode(rootSpec, stage, ctx, false);
        builtRoot.x = 0;
        builtRoot.y = 0;
        await installComponentProperties(builtRoot, rootSpec, ctx, meta.propDefs);
        const finalW = Math.max(1, Math.round(builtRoot.width || rawW));
        const finalH = Math.max(1, Math.round(builtRoot.height || rawH));
        if (Math.abs(stage.width - finalW) > 1 || Math.abs(stage.height - finalH) > 1) {
          stage.resize(finalW, finalH);
        }

        if (layoutCfg.showSourceHeader === true && meta.deepLink) {
          makeText(cell, meta.name || rootSpec.name || rootSpec.id, {
            fontSize: 11,
            color: linkColor,
            hyperlink: meta.deepLink,
            name: 'RootLink',
          });
        }

        const rootPng = await exportPreview(builtRoot, 1200);
        perRootPreviews.push({
          fileKey: src.fileKey,
          sourceNodeId: rootSpec.id,
          restoredNodeId: builtRoot.id,
          restoredType: builtRoot.type,
          name: meta.name || rootSpec.name,
          preview: rootPng,
        });
      }
    }

    perSourcePreviews[src.fileKey] = await exportPreview(sectionFrame, 2400);
  }

  let verifiedHyperlinks = 0;
  for (const item of hyperlinkNodes) {
    let hl = null;
    try {
      hl = item.node.getRangeHyperlink(0, 1);
    } catch (err) {
      problems.push(`hyperlink read failed (${item.expectedUrl}): ${String((err && err.message) || err)}`);
    }
    if (hl && hl.type === 'URL' && hl.value === item.expectedUrl) verifiedHyperlinks += 1;
    else problems.push(`hyperlink mismatch: ${item.expectedUrl}`);
  }

  if (stats.restoredRoots !== plan.summary.roots) {
    problems.push(`restoredRoots mismatch: ${stats.restoredRoots} vs ${plan.summary.roots}`);
  }
  if (!(root.width > 0 && root.height > 0)) {
    problems.push(`root bounds invalid: ${root.width}x${root.height}`);
  }

  const overview = await exportPreview(root, 2400);

  return {
    schema: 'component-design-restore-result/1',
    ok: problems.length === 0,
    targetFileKey: figma.fileKey || plan.targetFileKey,
    pageName: targetPage.name,
    pageId: targetPage.id,
    rootId: root.id,
    usedFallbackPage,
    readback: {
      ...stats,
      verifiedHyperlinks,
      bounds: { width: Math.round(root.width), height: Math.round(root.height) },
    },
    previews: {
      overview,
      perSource: perSourcePreviews,
      perRoot: perRootPreviews,
    },
    problems,
    notes,
  };
};
