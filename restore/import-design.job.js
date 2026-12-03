// Generic Figma Plugin API restorer for component-design-restore-plan/1 (produced from
// figma-adapter design.json + images/). Plain browser JS only: no imports, no fs, no network.
globalThis.__rtJob = async function (figma) {
  for (let i = 0; i < 60; i++) {
    try { figma.root.children; break; } catch (e) { await new Promise((r) => setTimeout(r, 1000)); }
  }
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
  };

  const mark = (node) => {
    try { node.setSharedPluginData(ns, marker, node.id); } catch {}
    return node;
  };
  const markValue = (node) => {
    try { return node.getSharedPluginData(ns, marker); } catch { return ''; }
  };

  let targetPage = figma.root.children.find((p) => p.type === 'PAGE' && p.name === plan.pageName) ?? null;
  let usedFallbackPage = false;
  if (!targetPage) {
    try {
      targetPage = figma.createPage();
      targetPage.name = plan.pageName;
    } catch (error) {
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

  // Idempotent cleanup: collect all roots BEFORE removing so child.parent is never read on removed nodes.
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

  // Font loader with cache and deterministic fallback
  const loadedFonts = new Map();
  const fallbackFontNoteKeys = new Set();
  const ensureFont = async (fontSpec) => {
    const family = String(fontSpec?.family || 'Inter');
    const style = String(fontSpec?.style || 'Regular');
    const cacheKey = `${family}\u0000${style}`;
    if (loadedFonts.has(cacheKey)) return loadedFonts.get(cacheKey);

    const isBold = /bold|heavy|black|semibold|medium/i.test(style);
    const candidates = [
      { family, style },
      { family: 'Microsoft YaHei', style: isBold ? 'Bold' : 'Regular' },
      { family: 'Inter', style: isBold ? 'Bold' : 'Regular' },
      { family: 'Inter', style: 'Regular' },
    ];
    for (const candidate of candidates) {
      try {
        await figma.loadFontAsync(candidate);
        if ((candidate.family !== family || candidate.style !== style) && !fallbackFontNoteKeys.has(cacheKey)) {
          fallbackFontNoteKeys.add(cacheKey);
          notes.push(`font fallback ${family}/${style} -> ${candidate.family}/${candidate.style}`);
        }
        loadedFonts.set(cacheKey, candidate);
        return candidate;
      } catch {}
    }
    throw new Error(`unable to load font ${family}/${style} or fallback`);
  };

  const uiRegularFont = await ensureFont({ family: 'Microsoft YaHei', style: 'Regular' });
  const uiBoldFont = await ensureFont({ family: 'Microsoft YaHei', style: 'Bold' });

  if (typeof globalThis.__figmaCodecBuild !== 'function') {
    throw new Error('missing globalThis.__figmaCodecBuild runtime (load node-builder.browser.js first)');
  }
  const {
    registerImages,
    buildDependencies,
    buildNode,
    installComponentProperties,
  } = globalThis.__figmaCodecBuild(figma, { mark, ensureFont, notes, stats });

  const COLORS = {
    canvasBg: { r: 0.945, g: 0.961, b: 0.976 },
    bannerBg: { r: 0.067, g: 0.094, b: 0.153 },
    bannerMuted: { r: 0.796, g: 0.835, b: 0.882 },
    surface: { r: 0.973, g: 0.980, b: 0.988 },
    cardBg: { r: 1, g: 1, b: 1 },
    stageBg: { r: 0.118, g: 0.161, b: 0.231 },
    border: { r: 0.886, g: 0.910, b: 0.941 },
    ink: { r: 0.059, g: 0.090, b: 0.165 },
    muted: { r: 0.392, g: 0.455, b: 0.545 },
    commonAccent: { r: 0.145, g: 0.388, b: 0.922 },
    commonTint: { r: 0.859, g: 0.918, b: 0.996 },
    businessAccent: { r: 0.486, g: 0.227, b: 0.929 },
    businessTint: { r: 0.929, g: 0.914, b: 0.996 },
    linkBlue: { r: 0.145, g: 0.388, b: 0.922 },
    white: { r: 1, g: 1, b: 1 },
    shelfBg: { r: 0.925, g: 0.945, b: 0.969 },
  };
  const solid = (rgb, opacity = 1) => [{ type: 'SOLID', color: rgb, opacity }];
  const makeUiFrame = (parent, name, opts = {}) => {
    const f = mark(figma.createFrame());
    f.name = name;
    if (opts.layoutMode && opts.layoutMode !== 'NONE') {
      f.layoutMode = opts.layoutMode;
      f.primaryAxisSizingMode = opts.primaryAxisSizingMode || 'AUTO';
      f.counterAxisSizingMode = opts.counterAxisSizingMode || 'AUTO';
      f.primaryAxisAlignItems = opts.primaryAxisAlignItems || 'MIN';
      f.counterAxisAlignItems = opts.counterAxisAlignItems || 'MIN';
      f.itemSpacing = opts.itemSpacing ?? 0;
      f.paddingLeft = opts.paddingLeft ?? opts.padding ?? 0;
      f.paddingRight = opts.paddingRight ?? opts.padding ?? 0;
      f.paddingTop = opts.paddingTop ?? opts.padding ?? 0;
      f.paddingBottom = opts.paddingBottom ?? opts.padding ?? 0;
    }
    f.fills = opts.fills ?? [];
    if (opts.strokes) {
      f.strokes = opts.strokes;
      f.strokeWeight = opts.strokeWeight ?? 1;
    } else {
      f.strokes = [];
    }
    if (typeof opts.cornerRadius === 'number') f.cornerRadius = opts.cornerRadius;
    f.clipsContent = opts.clipsContent === true;
    parent.appendChild(f);
    if (opts.width && opts.height) f.resize(opts.width, opts.height);
    if (opts.fillWidth) f.layoutSizingHorizontal = 'FILL';
    return f;
  };
  const hyperlinkNodes = [];
  const makeUiText = (parent, chars, opts = {}) => {
    const t = mark(figma.createText());
    t.name = opts.name || 'Text';
    t.fontName = opts.bold ? uiBoldFont : uiRegularFont;
    t.fontSize = opts.fontSize ?? 13;
    t.characters = String(chars ?? '');
    t.fills = solid(opts.color ?? COLORS.ink);
    parent.appendChild(t);
    if (opts.fillWidth) {
      t.layoutSizingHorizontal = 'FILL';
      t.textAutoResize = 'HEIGHT';
    } else {
      t.textAutoResize = 'WIDTH_AND_HEIGHT';
    }
    if (opts.hyperlink) {
      try {
        if (t.characters.length > 0) {
          t.setRangeHyperlink(0, t.characters.length, { type: 'URL', value: opts.hyperlink });
          hyperlinkNodes.push({ node: t, expectedUrl: opts.hyperlink });
        }
      } catch {}
    }
    return t;
  };
  const makeBadge = (parent, label, bg, fg) => {
    const pill = makeUiFrame(parent, `Badge/${label}`, {
      layoutMode: 'HORIZONTAL',
      paddingLeft: 10,
      paddingRight: 10,
      paddingTop: 4,
      paddingBottom: 4,
      cornerRadius: 999,
      fills: solid(bg),
      primaryAxisAlignItems: 'CENTER',
      counterAxisAlignItems: 'CENTER',
    });
    makeUiText(pill, label, { bold: true, fontSize: 11, color: fg, name: 'BadgeText' });
    return pill;
  };

  // Build Root UI Container
  const root = makeUiFrame(targetPage, 'RestoredComponentDirectory', {
    layoutMode: 'VERTICAL',
    padding: 48,
    itemSpacing: 36,
    cornerRadius: 24,
    fills: solid(COLORS.canvasBg),
  });
  root.x = fallbackX;
  root.y = 0;

  const banner = makeUiFrame(root, 'DirectoryBanner', {
    layoutMode: 'VERTICAL',
    paddingLeft: 32,
    paddingRight: 32,
    paddingTop: 26,
    paddingBottom: 26,
    itemSpacing: 10,
    cornerRadius: 16,
    fills: solid(COLORS.bannerBg),
    fillWidth: true,
  });
  makeUiText(banner, 'Restored Component Directory (Live Editable Figma Primitives)', {
    bold: true,
    fontSize: 26,
    color: COLORS.white,
  });
  makeUiText(
    banner,
    `${plan.summary.sources} sources · ${plan.summary.roots} live component roots · ${plan.summary.dependencies} dependency masters · ${plan.summary.images} images`,
    { fontSize: 14, color: COLORS.bannerMuted },
  );

  const sectionsRow = makeUiFrame(root, 'SourceSections', {
    layoutMode: 'HORIZONTAL',
    itemSpacing: 48,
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
    const isCommon = src.scope === 'common';
    const accent = isCommon ? COLORS.commonAccent : COLORS.businessAccent;
    const tint = isCommon ? COLORS.commonTint : COLORS.businessTint;

    const ctx = registerImages(src.imagesB64);

    const sectionFrame = makeUiFrame(sectionsRow, `Source/${src.fileKey}`, {
      layoutMode: 'VERTICAL',
      padding: 28,
      itemSpacing: 24,
      cornerRadius: 20,
      fills: solid(COLORS.surface),
      strokes: solid(COLORS.border),
      strokeWeight: 1,
    });

    const sectionHeader = makeUiFrame(sectionFrame, 'SourceHeader', {
      layoutMode: 'VERTICAL',
      padding: 20,
      itemSpacing: 8,
      cornerRadius: 14,
      fills: solid(COLORS.cardBg),
      strokes: solid(COLORS.border),
      strokeWeight: 1,
      fillWidth: true,
    });
    const titleRow = makeUiFrame(sectionHeader, 'SourceTitleRow', {
      layoutMode: 'HORIZONTAL',
      itemSpacing: 12,
      primaryAxisAlignItems: 'SPACE_BETWEEN',
      counterAxisAlignItems: 'CENTER',
      fillWidth: true,
    });
    makeUiText(titleRow, src.name, { bold: true, fontSize: 20, color: COLORS.ink, fillWidth: true });
    makeBadge(titleRow, src.scope, tint, accent);

    const metaRow = makeUiFrame(sectionHeader, 'SourceMetaRow', {
      layoutMode: 'HORIZONTAL',
      itemSpacing: 16,
      counterAxisAlignItems: 'CENTER',
      fillWidth: true,
    });
    makeUiText(
      metaRow,
      `fileKey: ${src.fileKey} · ${src.roots.length} showcase items · ${src.dependencies.length} dependency masters`,
      { fontSize: 12, color: COLORS.muted, fillWidth: true },
    );
    makeUiText(metaRow, 'Open Source File ->', {
      bold: true,
      fontSize: 12,
      color: COLORS.linkBlue,
      hyperlink: src.url,
    });

    // Restore 0:dependencies FIRST into a dedicated labeled shelf so all instances bind cleanly
    const depShelf = makeUiFrame(sectionFrame, '_Dependencies', {
      layoutMode: 'VERTICAL',
      padding: 16,
      itemSpacing: 12,
      cornerRadius: 12,
      fills: solid(COLORS.shelfBg),
      strokes: solid(COLORS.border),
      strokeWeight: 1,
      fillWidth: true,
    });
    makeUiText(depShelf, `Local Dependency Masters (${src.dependencies.length})`, {
      bold: true,
      fontSize: 12,
      color: COLORS.muted,
    });
    const depRow = makeUiFrame(depShelf, 'DependenciesRow', {
      layoutMode: 'HORIZONTAL',
      itemSpacing: 16,
      counterAxisAlignItems: 'MIN',
    });
    await buildDependencies(src.dependencies, depRow, ctx);

    // Showcase Grid (2 columns per source)
    const grid = makeUiFrame(sectionFrame, 'ShowcaseGrid', {
      layoutMode: 'VERTICAL',
      itemSpacing: 20,
    });
    const cols = plan.columns || 2;
    for (let i = 0; i < src.roots.length; i += cols) {
      const slice = src.roots.slice(i, i + cols);
      const row = makeUiFrame(grid, `ShowcaseRow/${Math.floor(i / cols)}`, {
        layoutMode: 'HORIZONTAL',
        itemSpacing: 20,
        counterAxisAlignItems: 'MIN',
      });

      for (const rootSpec of slice) {
        stats.restoredRoots += 1;
        const meta = src.indexMetaByNodeId?.[rootSpec.id] ?? {};
        const card = makeUiFrame(row, `ShowcaseCard/${rootSpec.id}`, {
          layoutMode: 'VERTICAL',
          padding: 20,
          itemSpacing: 14,
          cornerRadius: 14,
          fills: solid(COLORS.cardBg),
          strokes: solid(COLORS.border),
          strokeWeight: 1,
        });

        const topBar = makeUiFrame(card, 'CardTopBar', {
          layoutMode: 'HORIZONTAL',
          itemSpacing: 10,
          primaryAxisAlignItems: 'SPACE_BETWEEN',
          counterAxisAlignItems: 'CENTER',
          fillWidth: true,
        });
        makeUiText(topBar, meta.name || rootSpec.name || rootSpec.id, {
          bold: true,
          fontSize: 15,
          color: COLORS.ink,
          fillWidth: true,
        });
        const kindLabel = rootSpec.type === 'COMPONENT_SET'
          ? `SET · ${(rootSpec.children ?? []).length}`
          : 'COMP';
        makeBadge(topBar, kindLabel, tint, accent);

        const stagePad = 24;
        const rawW = Math.max(48, Math.round(Number(rootSpec.size?.x ?? 240)));
        const rawH = Math.max(48, Math.round(Number(rootSpec.size?.y ?? 120)));
        const stage = makeUiFrame(card, 'EditableStage', {
          layoutMode: 'NONE',
          cornerRadius: 10,
          fills: solid(COLORS.stageBg),
          width: Math.max(360, rawW + stagePad * 2),
          height: rawH + stagePad * 2,
          clipsContent: false,
        });

        const builtRoot = await buildNode(rootSpec, stage, ctx, false);
        builtRoot.x = stagePad;
        builtRoot.y = stagePad;
        await installComponentProperties(builtRoot, rootSpec, ctx, meta.propDefs);
        // Adjust stage if combineAsVariants changed dimensions slightly
        const finalW = Math.max(360, Math.round((builtRoot.width || rawW) + stagePad * 2));
        const finalH = Math.max(64, Math.round((builtRoot.height || rawH) + stagePad * 2));
        if (Math.abs(stage.width - finalW) > 1 || Math.abs(stage.height - finalH) > 1) {
          stage.resize(finalW, finalH);
        }

        const bottomBar = makeUiFrame(card, 'CardFooter', {
          layoutMode: 'HORIZONTAL',
          itemSpacing: 12,
          primaryAxisAlignItems: 'SPACE_BETWEEN',
          counterAxisAlignItems: 'CENTER',
          fillWidth: true,
        });
        makeUiText(bottomBar, `source ${rootSpec.id} · restored ${builtRoot.id}`, {
          fontSize: 11,
          color: COLORS.muted,
          fillWidth: true,
        });
        if (meta.deepLink) {
          makeUiText(bottomBar, 'Open in Source ->', {
            bold: true,
            fontSize: 11,
            color: COLORS.linkBlue,
            hyperlink: meta.deepLink,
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
    try { hl = item.node.getRangeHyperlink(0, 1); } catch {}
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
