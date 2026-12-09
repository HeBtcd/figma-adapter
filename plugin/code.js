(()=>{var oe={width:280,pad:12,btn:24},ue=2+oe.btn+oe.pad+1;globalThis.__rtJob=async function(s,S={}){var Be,ze,He,Fe,$e,Ke;let g={RECTANGLE:"ROUNDED_RECTANGLE",COMPONENT:"SYMBOL",COMPONENT_SET:"COMPONENT_SET",INSTANCE:"INSTANCE",FRAME:"FRAME",GROUP:"GROUP",TEXT:"TEXT",VECTOR:"VECTOR",ELLIPSE:"ELLIPSE",LINE:"LINE",BOOLEAN_OPERATION:"BOOLEAN_OPERATION",SECTION:"SECTION",SLICE:"SLICE",STAR:"STAR",POLYGON:"REGULAR_POLYGON",SLOT:"SLOT",TEXT_PATH:"TEXT_PATH",TRANSFORM_GROUP:"TRANSFORM",TABLE:"TABLE",TABLE_CELL:"TABLE_CELL",CONNECTOR:"CONNECTOR",STICKY:"STICKY",SHAPE_WITH_TEXT:"SHAPE_WITH_TEXT",WIDGET:"WIDGET",CODE_BLOCK:"CODE_BLOCK",MEDIA:"MEDIA",STAMP:"STAMP",HIGHLIGHT:"HIGHLIGHT",WASHI_TAPE:"WASHI_TAPE",SLIDE:"SLIDE",SLIDE_ROW:"SLIDE_ROW",SLIDE_GRID:"SLIDE_GRID",MODULE:"MODULE",CODE_INSTANCE:"CODE_INSTANCE",REPEATER:"REPEATER",CMS_RICH_TEXT:"CMS_RICH_TEXT"},b=new Set(["UNION","INTERSECT","SUBTRACT","EXCLUDE"]),I=new Set(["DROP_SHADOW","INNER_SHADOW","LAYER_BLUR","BACKGROUND_BLUR"]),L=new Set(["SOLID","IMAGE","GRADIENT_LINEAR","GRADIENT_RADIAL","GRADIENT_ANGULAR","GRADIENT_DIAMOND"]),gt=new Set(["id","type","name","parent","children","removed","visible","locked","opacity","blendMode","width","height","x","y","rotation","relativeTransform","absoluteTransform","absoluteBoundingBox","absoluteRenderBounds","fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","strokeMiterLimit","dashPattern","effects","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","constraints","clipsContent","isMask","maskType","layoutPositioning","layoutGrow","layoutAlign","layoutSizingHorizontal","layoutSizingVertical","minWidth","maxWidth","minHeight","maxHeight","overflowDirection","layoutMode","itemSpacing","layoutWrap","counterAxisSpacing","counterAxisAlignContent","primaryAxisAlignItems","counterAxisAlignItems","primaryAxisSizingMode","counterAxisSizingMode","paddingLeft","paddingTop","paddingBottom","paddingRight","itemReverseZIndex","strokesIncludedInLayout","layoutGrids","guides","backgrounds","boundVariables","fillStyleId","strokeStyleId","effectStyleId","textStyleId","reactions","exportSettings","description","arcData","pointCount","innerRadius","componentPropertyDefinitions","componentPropertyReferences","componentProperties","characters","paragraphIndent","paragraphSpacing","textDecoration","fontName","fontSize","letterSpacing","lineHeight","textCase","textAlignHorizontal","textAlignVertical","textAutoResize","textTruncation","maxLines","hyperlink","leadingTrim","listSpacing","vectorPaths","vectorNetwork","fillGeometry","strokeGeometry","booleanOperation","mainComponent","overrides","key","gridColumnCount","gridRowCount","gridColumnGap","gridRowGap","gridColumnAnchorIndex","gridRowAnchorIndex","gridColumnSpan","gridRowSpan","uniformScaleFactor","scaleFactor","overrideStash","detachedSymbolId","detachedInfo","propsAreBubbled","exposedInstances","nestedInstanceResizeEnabled","openTypeFeatures","listOptions","indentationLevel","fontWeight","isAsset","isExposedInstance","variantProperties","handleMirroring"]),pt=["constrainProportions","devStatus","annotations","playbackSettings","overlayPositionType","overlayBackground","overlayBackgroundInteraction"],Z={},q=null,we=null,H=null;try{q=(Be=s.fileKey)!=null?Be:null}catch(r){Z.fileKey=String(r&&r.message||r)}try{we=(ze=s.editorType)!=null?ze:null}catch(r){Z.editorType=String(r&&r.message||r)}try{H=(Fe=(He=s.root)==null?void 0:He.name)!=null?Fe:null}catch(r){Z.rootName=String(r&&r.message||r)}let Oe=q?"plugin":"none",Ne=typeof globalThis.__rtOnProgress=="function"?globalThis.__rtOnProgress:null,Ce=typeof globalThis.__rtOnImage=="function"?globalThis.__rtOnImage:null,Me=typeof globalThis.__rtOnSnapshot=="function"?globalThis.__rtOnSnapshot:null,re=.2,ut=12,Pe=Date.now(),ne=async()=>{typeof setTimeout!="function"||Date.now()-Pe<ut||(await new Promise(f=>setTimeout(f,0)),Pe=Date.now())},_=0,F=0,ve="scan",M=0,Le=0,D=0,_e=0,C=(r="")=>{Ne&&Ne(_,F,{phase:ve,done:M,total:Le,weightDone:D,weightTotal:_e,...r?{label:r}:{}})},se=(r,f=0)=>{ve=r,M=0,Le=f,C()},ht=(r,f,m)=>{Ce?Ce(f,m):r.push({path:f,b64:m})},Q=r=>{var f;return 1+(r.type==="INSTANCE"?0:((f=r.children)!=null?f:[]).reduce((m,x)=>m+Q(x),0))},he=(r,f)=>{var m;return r?{r:r.r,g:r.g,b:r.b,a:(m=f!=null?f:r.a)!=null?m:1}:void 0},yt=(r,f)=>{let[[m,x,R],[z,U,ee]]=r,G=m*U-x*z;if(!Number.isFinite(G)||Math.abs(G)<1e-12)return null;let $=U/G,K=-x/G,V=-z/G,j=m/G,J=-($*R+K*ee),me=-(V*R+j*ee);return[[$*f[0][0]+K*f[1][0],$*f[0][1]+K*f[1][1],$*f[0][2]+K*f[1][2]+J],[V*f[0][0]+j*f[1][0],V*f[0][1]+j*f[1][1],V*f[0][2]+j*f[1][2]+me]]},ae=r=>{let[f,m]=r.replace(/^I/,"").split(":").map(Number);return{sessionID:f,localID:m}},mt=r=>(r==null?void 0:r[0])===137&&(r==null?void 0:r[1])===80?".png":(r==null?void 0:r[0])===255&&(r==null?void 0:r[1])===216?".jpg":(r==null?void 0:r[0])===71&&(r==null?void 0:r[1])===73?".gif":(r==null?void 0:r[0])===82&&(r==null?void 0:r[1])===73?".webp":".png",De=async(r,f)=>{var tt,it,ot,rt,nt,st,at,dt,lt;let m={},x=[],R=new Map,z=new Map,U=new Set,ee=new Map,G=new Set,$=[],K=new Set,V=new Set,j=[],J=(e,t)=>{V.has(e)||(V.add(e),ht(x,e,t))},me=e=>{let t=[],i=new Set;for(let o of e!=null?e:[])!o||!o.id||i.has(o.id)||(i.add(o.id),t.push(o));return t.filter(o=>{let d=new Set([o.id]),p=o.parent;for(;p&&p.id&&!d.has(p.id);){if(i.has(p.id))return!1;d.add(p.id),p=p.parent}return!0})},u=(e,t,i,o)=>{let d={id:e,member:t,reason:i};o!==void 0&&(d.detail=o),j.push(d)},Ue=(e,t,i)=>{var d;let o=(d=e==null?void 0:e.unit)!=null?d:e==null?void 0:e.units;if(o==="AUTO")return{units:"AUTO"};if(o==="PIXELS"||o==="PERCENT")return{value:e.value,units:o};u(t,i,"unknown NumberUnits variant",e)},It=(e,t)=>(e!=null?e:[]).map(i=>{if(!i||typeof i!="object")return i;I.has(i.type)||u(t,"effects","unsupported effect type",i.type);let o={type:i.type,visible:i.visible!==!1};return i.blendMode!==void 0&&(o.blendMode=i.blendMode),i.color&&(o.color=he(i.color)),i.offset&&(o.offset={x:i.offset.x,y:i.offset.y}),i.radius!==void 0&&(o.radius=i.radius),i.spread!==void 0&&(o.spread=i.spread),typeof i.showShadowBehindNode=="boolean"&&(o.showShadowBehindNode=i.showShadowBehindNode),o}),kt=new Set(["VECTOR","ELLIPSE","STAR","POLYGON","LINE","BOOLEAN_OPERATION"]),bt=e=>Array.isArray(e.fills)&&e.fills.some(t=>t&&t.visible!==!1&&t.type),xt=e=>e.cornerRadius===s.mixed?[e.topLeftRadius,e.topRightRadius,e.bottomLeftRadius,e.bottomRightRadius]:[e.cornerRadius],Ve=e=>S!=null&&S.disableRaster?!1:kt.has(e.type)?!0:["RECTANGLE","FRAME"].includes(e.type)?bt(e)&&xt(e).some(t=>typeof t=="number"&&t>0):!1,je=(e,t=e.id)=>{var i;if(Ve(e)&&!K.has(t)){if(((i=e.children)!=null?i:[]).length>0&&e.type!=="BOOLEAN_OPERATION"){u(e.id,"raster","container has children; skipped read-only raster to avoid document mutation");return}K.add(t),$.push(t===e.id?e:{node:e,key:t})}},Rt=["fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","dashPattern","opacity","blendMode","effects","rotation","width","height","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","booleanOperation","arcData","pointCount","innerRadius","vectorPaths"],Xe=e=>{let t={width:e.width,height:e.height};for(let i of Rt)try{i in e&&(t[i]=e[i]===s.mixed?"mixed":e[i])}catch(o){t[i]="__throws__"}return JSON.stringify(t)},Ye=new WeakMap,Et=(e,t)=>{var o;if(!e)return null;let i=Ye.get(e);if(!i){i=new Map;let d=p=>{var y;for(let c of(y=p.children)!=null?y:[])c!=null&&c.id&&i.set(c.id,c),d(c)};d(e),Ye.set(e,i)}return(o=i.get(t))!=null?o:null},wt=async(e,t)=>{if(S!=null&&S.disableRaster||!t)return;let i=async(o,d)=>{var p,y;for(let c of(p=o.children)!=null?p:[]){if(await ne(),c.type==="INSTANCE"){let A=null;try{A=await c.getMainComponentAsync()}catch(P){}A&&await i(c,A);continue}if(Ve(c)){if(((y=c.children)!=null?y:[]).length>0&&c.type!=="BOOLEAN_OPERATION")u(c.id,"raster","container has children; skipped read-only raster to avoid document mutation");else if(!K.has(c.id)){let A=c.id.split(";").pop(),P=d?Et(d,A):null;(!P||Xe(c)!==Xe(P))&&je(c,c.id)}}c.type!=="BOOLEAN_OPERATION"&&Array.isArray(c.children)&&c.children.length&&await i(c,d)}};await i(e,t)},le=(e,t)=>{if(!e||!e.type)return e;L.has(e.type)||u(t,"paints","unsupported paint type",e.type);let i={type:e.type};if(e.visible!==void 0&&(i.visible=e.visible),e.opacity!==void 0&&(i.opacity=e.opacity),e.blendMode!==void 0&&(i.blendMode=e.blendMode),e.type==="SOLID")return i.color=he(e.color),i;if(e.type==="IMAGE"){let o=e.imageHash;return o&&(i.image={hash:o},m[o]=`images/${o}.png`),e.scaleMode&&(i.imageScaleMode=e.scaleMode),e.imageTransform&&(i.transform={m00:e.imageTransform[0][0],m01:e.imageTransform[0][1],m02:e.imageTransform[0][2],m10:e.imageTransform[1][0],m11:e.imageTransform[1][1],m12:e.imageTransform[1][2]}),i}return e.gradientStops&&(i.gradientStops=e.gradientStops.map(o=>({position:o.position,color:he(o.color)}))),e.gradientTransform&&(i.gradientTransform={m00:e.gradientTransform[0][0],m01:e.gradientTransform[0][1],m02:e.gradientTransform[0][2],m10:e.gradientTransform[1][0],m11:e.gradientTransform[1][1],m12:e.gradientTransform[1][2]}),i},Se=e=>e.map(t=>({path:t.data,windingRule:t.windingRule==="ODD"?"EVENODD":"NONZERO",...t.overrideID!==void 0?{overrideID:t.overrideID}:{}})),Ae=e=>{var d,p,y,c,A,P;let t={},i=[];if(t.type=(d=g[e.type])!=null?d:e.type,g[e.type]||u(e.id,"type","unsupported node type",e.type),t.name=e.name,"relativeTransform"in e&&e.relativeTransform){let a=e.parent&&"absoluteTransform"in e.parent?e.parent.absoluteTransform:null,n=e.relativeTransform;if(a&&e.absoluteTransform){let k=yt(a,e.absoluteTransform);k?n=k:u(e.id,"transform","singular parent matrix; used relativeTransform")}t.transform={m00:n[0][0],m01:n[0][1],m02:n[0][2],m10:n[1][0],m11:n[1][1],m12:n[1][2]}}e.width!==void 0&&e.height!==void 0&&(t.size={x:e.width,y:e.height}),e.opacity!==void 0&&(t.opacity=e.opacity),typeof e.blendMode=="string"&&(t.blendMode=e.blendMode),e.visible!==void 0&&(t.visible=e.visible),e.locked&&(t.locked=!0),Array.isArray(e.fills)?t.fillPaints=e.fills.map(a=>le(a,e.id)).filter(Boolean):e.fills===s.mixed&&(i.push("fills"),e.type!=="TEXT"&&u(e.id,"fills","mixed fills outside TEXT")),Array.isArray(e.strokes)?t.strokePaints=e.strokes.map(a=>le(a,e.id)).filter(Boolean):e.strokes===s.mixed&&(i.push("strokes"),u(e.id,"strokes","mixed strokes")),e.strokeWeight===s.mixed?(i.push("strokeWeight"),t.borderStrokeWeightsIndependent=!0,t.borderTopWeight=e.strokeTopWeight,t.borderBottomWeight=e.strokeBottomWeight,t.borderLeftWeight=e.strokeLeftWeight,t.borderRightWeight=e.strokeRightWeight):e.strokeWeight!==void 0&&(t.strokeWeight=e.strokeWeight),e.strokeAlign===s.mixed?i.push("strokeAlign"):typeof e.strokeAlign=="string"&&(t.strokeAlign=e.strokeAlign),e.strokeJoin===s.mixed?i.push("strokeJoin"):typeof e.strokeJoin=="string"&&(t.strokeJoin=e.strokeJoin),e.strokeCap===s.mixed?i.push("strokeCap"):typeof e.strokeCap=="string"&&(t.strokeCap=e.strokeCap),typeof e.strokeMiterLimit=="number"&&(t.strokeMiterAngle=e.strokeMiterLimit),Array.isArray(e.dashPattern)&&e.dashPattern.length&&(t.dashPattern=e.dashPattern),Array.isArray(e.effects)&&(t.effects=It(e.effects,e.id)),e.cornerRadius===s.mixed?(i.push("cornerRadius"),t.rectangleCornerRadiiIndependent=!0):e.cornerRadius!==void 0&&(t.cornerRadius=e.cornerRadius),typeof e.cornerSmoothing=="number"&&e.cornerSmoothing>0&&(t.cornerSmoothing=e.cornerSmoothing);for(let[a,n]of[["topLeftRadius","rectangleTopLeftCornerRadius"],["topRightRadius","rectangleTopRightCornerRadius"],["bottomLeftRadius","rectangleBottomLeftCornerRadius"],["bottomRightRadius","rectangleBottomRightCornerRadius"]])e[a]!==void 0&&(t[n]=e[a]);if(e.constraints&&(t.horizontalConstraint=e.constraints.horizontal,t.verticalConstraint=e.constraints.vertical),"clipsContent"in e&&(t.frameMaskDisabled=e.clipsContent===!1),"isMask"in e&&(t.mask=e.isMask===!0,e.isMask&&e.maskType&&(t.maskType=e.maskType)),typeof e.layoutPositioning=="string"&&(t.layoutPositioning=e.layoutPositioning),typeof e.layoutGrow=="number"&&(t.layoutGrow=e.layoutGrow),typeof e.layoutAlign=="string"&&(t.layoutAlign=e.layoutAlign),typeof e.layoutSizingHorizontal=="string"&&(t.layoutSizingHorizontal=e.layoutSizingHorizontal),typeof e.layoutSizingVertical=="string"&&(t.layoutSizingVertical=e.layoutSizingVertical),typeof e.minWidth=="number"&&(t.minWidth=e.minWidth),typeof e.maxWidth=="number"&&(t.maxWidth=e.maxWidth),typeof e.minHeight=="number"&&(t.minHeight=e.minHeight),typeof e.maxHeight=="number"&&(t.maxHeight=e.maxHeight),typeof e.overflowDirection=="string"&&(t.overflowDirection=e.overflowDirection),"layoutMode"in e&&e.layoutMode&&(t.layoutMode=e.layoutMode,e.layoutMode!=="NONE")){t.stackMode=e.layoutMode,e.itemSpacing!==void 0&&(t.itemSpacing=e.itemSpacing,t.stackSpacing=e.itemSpacing),e.layoutWrap!==void 0&&(t.layoutWrap=e.layoutWrap),e.counterAxisSpacing!==void 0&&e.counterAxisSpacing!==null&&(t.counterAxisSpacing=e.counterAxisSpacing),typeof e.counterAxisAlignContent=="string"&&(t.counterAxisAlignContent=e.counterAxisAlignContent),typeof e.itemReverseZIndex=="boolean"&&(t.itemReverseZIndex=e.itemReverseZIndex),typeof e.strokesIncludedInLayout=="boolean"&&(t.strokesIncludedInLayout=e.strokesIncludedInLayout),e.primaryAxisAlignItems&&(t.primaryAxisAlignItems=e.primaryAxisAlignItems,t.stackPrimaryAlignItems=e.primaryAxisAlignItems),e.counterAxisAlignItems&&(t.counterAxisAlignItems=e.counterAxisAlignItems,t.stackCounterAlignItems=e.counterAxisAlignItems);let a={FIXED:"FIXED",AUTO:"RESIZE_TO_FIT_WITH_IMPLICIT_SIZE"};e.primaryAxisSizingMode&&(t.primaryAxisSizingMode=e.primaryAxisSizingMode,t.stackPrimarySizing=(p=a[e.primaryAxisSizingMode])!=null?p:e.primaryAxisSizingMode),e.counterAxisSizingMode&&(t.counterAxisSizingMode=e.counterAxisSizingMode,t.stackCounterSizing=(y=a[e.counterAxisSizingMode])!=null?y:e.counterAxisSizingMode),e.paddingLeft!==void 0&&(t.paddingLeft=e.paddingLeft,t.stackHorizontalPadding=e.paddingLeft),e.paddingTop!==void 0&&(t.paddingTop=e.paddingTop,t.stackVerticalPadding=e.paddingTop),e.paddingBottom!==void 0&&(t.paddingBottom=e.paddingBottom,t.stackPaddingBottom=e.paddingBottom),e.paddingRight!==void 0&&(t.paddingRight=e.paddingRight,t.stackPaddingRight=e.paddingRight),e.layoutMode==="GRID"&&(typeof e.gridColumnCount=="number"&&(t.gridColumnCount=e.gridColumnCount),typeof e.gridRowCount=="number"&&(t.gridRowCount=e.gridRowCount),typeof e.gridColumnGap=="number"&&(t.gridColumnGap=e.gridColumnGap),typeof e.gridRowGap=="number"&&(t.gridRowGap=e.gridRowGap))}typeof e.gridColumnAnchorIndex=="number"&&(t.gridColumnAnchorIndex=e.gridColumnAnchorIndex),typeof e.gridRowAnchorIndex=="number"&&(t.gridRowAnchorIndex=e.gridRowAnchorIndex),typeof e.gridColumnSpan=="number"&&(t.gridColumnSpan=e.gridColumnSpan),typeof e.gridRowSpan=="number"&&(t.gridRowSpan=e.gridRowSpan),Array.isArray(e.layoutGrids)&&e.layoutGrids.length>0&&(t.layoutGrids=e.layoutGrids),Array.isArray(e.guides)&&e.guides.length>0&&(t.guides=e.guides),Array.isArray(e.backgrounds)&&e.backgrounds.length>0&&(t.backgrounds=e.backgrounds.map(a=>le(a,e.id)).filter(Boolean)),e.boundVariables&&Object.keys(e.boundVariables).length>0&&(t.boundVariables=e.boundVariables);for(let a of["fillStyleId","strokeStyleId","effectStyleId","textStyleId"])e[a]===s.mixed?(i.push(a),u(e.id,a,"mixed style id")):typeof e[a]=="string"&&e[a]&&(t[a]=e[a]);Array.isArray(e.reactions)&&e.reactions.length>0&&(t.reactions=e.reactions),Array.isArray(e.exportSettings)&&e.exportSettings.length>0&&(t.exportSettings=e.exportSettings),typeof e.description=="string"&&e.description.length>0&&(t.description=e.description);let o=typeof e.uniformScaleFactor=="number"?e.uniformScaleFactor:typeof e.scaleFactor=="number"?e.scaleFactor:void 0;if(o!==void 0&&(t.uniformScaleFactor=o),e.overrideStash!==void 0&&e.overrideStash!==null&&(t.overrideStash=e.overrideStash),e.detachedSymbolId!==void 0&&e.detachedSymbolId!==null&&(t.detachedSymbolId=e.detachedSymbolId),e.detachedInfo!==void 0&&e.detachedInfo!==null&&(t.detachedInfo=e.detachedInfo),typeof e.propsAreBubbled=="boolean"&&(t.propsAreBubbled=e.propsAreBubbled),Array.isArray(e.exposedInstances)&&e.exposedInstances.length>0&&(t.exposedInstanceIds=e.exposedInstances.map(a=>typeof a=="string"?a:a==null?void 0:a.id).filter(Boolean)),typeof e.nestedInstanceResizeEnabled=="boolean"&&(t.nestedInstanceResizeEnabled=e.nestedInstanceResizeEnabled),e.arcData&&(t.arcData=e.arcData),typeof e.pointCount=="number"&&(t.pointCount=e.pointCount),typeof e.innerRadius=="number"&&(t.innerRadius=e.innerRadius),e.type==="COMPONENT"||e.type==="COMPONENT_SET")try{e.componentPropertyDefinitions&&(t.componentPropertyDefinitions=e.componentPropertyDefinitions)}catch(a){u(e.id,"componentPropertyDefinitions",String(a&&a.message||a))}if(e.type!=="COMPONENT"&&e.type!=="COMPONENT_SET")try{e.componentPropertyReferences&&Object.keys(e.componentPropertyReferences).length>0&&(t.componentPropertyReferences=e.componentPropertyReferences)}catch(a){u(e.id,"componentPropertyReferences",String(a&&a.message||a))}if(e.type==="INSTANCE")try{e.componentProperties&&Object.keys(e.componentProperties).length>0&&(t.componentProperties=e.componentProperties)}catch(a){u(e.id,"componentProperties",String(a&&a.message||a))}if(e.type==="TEXT"){let a=(c=e.characters)!=null?c:"";t.textData={characters:a},typeof e.paragraphIndent=="number"&&(t.paragraphIndent=e.paragraphIndent),typeof e.paragraphSpacing=="number"&&(t.paragraphSpacing=e.paragraphSpacing),typeof e.textDecoration=="string"&&(t.textDecoration=e.textDecoration),typeof e.textTruncation=="string"&&e.textTruncation!=="DISABLED"&&(t.textTruncation=e.textTruncation),typeof e.maxLines=="number"&&(t.maxLines=e.maxLines),e.hyperlink&&e.hyperlink!==s.mixed&&(t.hyperlink=e.hyperlink),typeof e.leadingTrim=="string"&&(t.leadingTrim=e.leadingTrim),typeof e.listSpacing=="number"&&(t.listSpacing=e.listSpacing),e.listOptions&&e.listOptions!==s.mixed&&(t.listOptions=e.listOptions),typeof e.indentationLevel=="number"&&(t.indentationLevel=e.indentationLevel),e.openTypeFeatures&&e.openTypeFeatures!==s.mixed&&(t.openTypeFeatures=e.openTypeFeatures),typeof e.fontWeight=="number"&&(t.fontWeight=e.fontWeight);let n={fontName:l=>({family:l.family,style:l.style,...l.postscript?{postscript:l.postscript}:{}}),fontSize:l=>l,fontWeight:l=>l,letterSpacing:l=>Ue(l,e.id,"letterSpacing"),lineHeight:l=>Ue(l,e.id,"lineHeight"),textCase:l=>l,textDecoration:l=>l,hyperlink:l=>l,listOptions:l=>l,indentationLevel:l=>l,paragraphSpacing:l=>l,paragraphIndent:l=>l,openTypeFeatures:l=>l,textStyleId:l=>l,fillStyleId:l=>l,fills:l=>Array.isArray(l)?l.map(N=>le(N,e.id)).filter(Boolean):void 0},k={fills:"fillPaints"},w=Object.keys(n).filter(l=>e[l]===s.mixed);for(let l of w)i.push(l);let E=[];if(w.length&&typeof e.getStyledTextSegments=="function")try{E=e.getStyledTextSegments(w)}catch(l){let N=w.filter(h=>h!=="paragraphSpacing"&&h!=="paragraphIndent");try{E=N.length?e.getStyledTextSegments(N):[]}catch(h){u(e.id,"styledTextSegments",String(h&&h.message||h))}}let O=new Set(["fills","textDecoration","hyperlink","listOptions","indentationLevel","paragraphSpacing","paragraphIndent","openTypeFeatures","textStyleId","fillStyleId","fontWeight"]);for(let[l,N]of Object.entries(n)){if(O.has(l)&&!w.includes(l))continue;let h=w.includes(l)?(A=E[0])==null?void 0:A[l]:e[l];if(h!=null){let T=N(h);T!==void 0&&(t[(P=k[l])!=null?P:l]=T)}}E.length&&(t.styledTextSegments=E.map(l=>{let N={start:l.start,end:l.end};for(let h of w){if(l[h]===void 0||l[h]===null)continue;let T=n[h](l[h]);T!==void 0&&(N[h]=T)}for(let[h,T]of Object.entries(l))h==="start"||h==="end"||h==="characters"||h in N||T===void 0||T===null||(N[h]=n[h]?n[h](T):T);return N})),e.textAlignHorizontal&&(t.textAlignHorizontal=e.textAlignHorizontal),e.textAlignVertical&&(t.textAlignVertical=e.textAlignVertical),e.textAutoResize&&(t.textAutoResize=e.textAutoResize)}if(e.type==="VECTOR"||e.type==="BOOLEAN_OPERATION"){let a;try{a=e.vectorPaths}catch(n){u(e.id,"vectorPaths",String(n&&n.message||n))}if(Array.isArray(a)&&a.length>0&&(t.fillGeometry=Se(a)),e.type==="VECTOR")try{e.vectorNetwork&&Array.isArray(e.vectorNetwork.vertices)&&(t.vectorNetwork=e.vectorNetwork)}catch(n){u(e.id,"vectorNetwork",String(n&&n.message||n))}e.type==="BOOLEAN_OPERATION"&&e.booleanOperation&&(t.booleanOperation=e.booleanOperation,b.has(e.booleanOperation)||u(e.id,"booleanOperation","unsupported booleanOperation",e.booleanOperation))}if(!t.fillGeometry)try{Array.isArray(e.fillGeometry)&&e.fillGeometry.length>0&&(t.fillGeometry=Se(e.fillGeometry))}catch(a){u(e.id,"fillGeometry",String(a&&a.message||a))}try{Array.isArray(e.strokeGeometry)&&e.strokeGeometry.length>0&&(t.strokeGeometry=Se(e.strokeGeometry))}catch(a){u(e.id,"strokeGeometry",String(a&&a.message||a))}for(let a of pt)try{let n=e[a];n!=null&&n!==!1&&n!==""&&(!Array.isArray(n)||n.length>0)&&u(e.id,a,"unhandled Figma property",n)}catch(n){u(e.id,a,String(n&&n.message||n))}for(let a of Object.keys(e))if(!gt.has(a))try{let n=e[a];if(typeof n=="function"||n===void 0||n===null||n===!1||n===""||Array.isArray(n)&&n.length===0)continue;u(e.id,a,"unhandled node key",typeof n=="object"?"[object]":n)}catch(n){u(e.id,a,String(n&&n.message||n))}return i.length&&(t.mixedFields=[...new Set(i)]),t},Ot={fills:["fillPaints","mixedFields"],strokes:["strokePaints","mixedFields"],backgrounds:["backgrounds"],strokeWeight:["strokeWeight","borderStrokeWeightsIndependent","borderTopWeight","borderBottomWeight","borderLeftWeight","borderRightWeight"],strokeTopWeight:["borderStrokeWeightsIndependent","borderTopWeight"],stokeTopWeight:["borderStrokeWeightsIndependent","borderTopWeight"],strokeBottomWeight:["borderStrokeWeightsIndependent","borderBottomWeight"],strokeLeftWeight:["borderStrokeWeightsIndependent","borderLeftWeight"],strokeRightWeight:["borderStrokeWeightsIndependent","borderRightWeight"],strokeMiterLimit:["strokeMiterAngle"],cornerRadius:["cornerRadius","rectangleCornerRadiiIndependent","rectangleTopLeftCornerRadius","rectangleTopRightCornerRadius","rectangleBottomLeftCornerRadius","rectangleBottomRightCornerRadius"],topLeftRadius:["rectangleCornerRadiiIndependent","rectangleTopLeftCornerRadius"],topRightRadius:["rectangleCornerRadiiIndependent","rectangleTopRightCornerRadius"],bottomLeftRadius:["rectangleCornerRadiiIndependent","rectangleBottomLeftCornerRadius"],bottomRightRadius:["rectangleCornerRadiiIndependent","rectangleBottomRightCornerRadius"],width:["size"],height:["size"],x:["transform"],y:["transform"],rotation:["transform"],relativeTransform:["transform"],constraints:["horizontalConstraint","verticalConstraint"],clipsContent:["frameMaskDisabled"],isMask:["mask","maskType"],characters:["textData","styledTextSegments"],textData:["textData","styledTextSegments"],styledTextSegments:["styledTextSegments","textData"],openTypeFeatures:["openTypeFeatures","styledTextSegments"],listOptions:["listOptions","styledTextSegments"],indentationLevel:["indentationLevel","styledTextSegments"],vectorPaths:["fillGeometry"],vectorNetwork:["vectorNetwork","fillGeometry"],fillGeometry:["fillGeometry"],strokeGeometry:["strokeGeometry"],layoutMode:["layoutMode","stackMode"],itemSpacing:["itemSpacing","stackSpacing"],primaryAxisAlignItems:["primaryAxisAlignItems","stackPrimaryAlignItems"],counterAxisAlignItems:["counterAxisAlignItems","stackCounterAlignItems"],primaryAxisSizingMode:["primaryAxisSizingMode","stackPrimarySizing"],counterAxisSizingMode:["counterAxisSizingMode","stackCounterSizing"],paddingLeft:["paddingLeft","stackHorizontalPadding"],paddingTop:["paddingTop","stackVerticalPadding"],paddingRight:["paddingRight","stackPaddingRight"],paddingBottom:["paddingBottom","stackPaddingBottom"],fillStyleId:["fillStyleId","mixedFields"],strokeStyleId:["strokeStyleId","mixedFields"],effectStyleId:["effectStyleId","mixedFields"],textStyleId:["textStyleId","mixedFields"]},Je=(e,t)=>{var d,p;if(!e||!t)return!1;let i=(d=e.children)!=null?d:[],o=(p=t.children)!=null?p:[];if(i.length!==o.length)return!0;for(let y=0;y<i.length;y+=1)if(i[y].type!=="INSTANCE"&&Je(i[y],o[y]))return!0;return!1},Ze=(e,t)=>{var p,y;let i=(p=e.children)!=null?p:[],o=(y=t.children)!=null?y:[];i.length!==o.length&&u(t.id,"overrideKey","instance and master differ in child count",{master:i.length,instance:o.length});let d=Math.min(i.length,o.length);for(let c=0;c<d;c+=1){let A=i[c],P=o[c].id.split(";").pop();!A.overrideKey&&P!==A.id&&(A.overrideKey=ae(P)),A.type!=="INSTANCE"&&Ze(A,o[c])}},qe=async(e,t)=>{var i,o;if(!R.has(e.id)){F+=Q(e);let d=await te(e,!0);R.set(e.id,d),z.set(e.id,e)}if(t&&!U.has(e.id)){let d=R.get(e.id);Ze(d,t),((i=d.children)!=null?i:[]).length===((o=t.children)!=null?o:[]).length&&U.add(e.id)}},Nt=async(e,t)=>{var A,P,a;let i=Array.isArray(e.overrides),o=new Map;for(let{id:n,overriddenFields:k}of(A=e.overrides)!=null?A:[]){let w=Array.isArray(k)?k:[];w.some(E=>E==="vectorNetwork"||E==="vectorPaths")&&u(n,"overrides","vector geometry override captured without full network diff"),o.set(n,w)}let d=t?R.get(t.id):null,p=new Map,y=n=>{var k;if(n){n.id&&p.set(n.id,n),n.overrideKey&&p.set(`${n.overrideKey.sessionID}:${n.overrideKey.localID}`,n);for(let w of(k=n.children)!=null?k:[])y(w)}};y(d);let c=[];for(let n of e.findAll(()=>!0)){await ne();let k=null;if(n.type==="INSTANCE"){try{k=await n.getMainComponentAsync()}catch(h){u(n.id,"mainComponent",String(h&&h.message||h))}k?(await qe(k,n),y(R.get(k.id))):u(n.id,"mainComponent","nested instance has no main component")}let w=n.id.split(";").pop(),E=p.get(w),O=i&&(P=o.get(n.id))!=null?P:null,l=!!(n.type==="INSTANCE"&&k&&(O!=null&&O.includes("mainComponent")||O!=null&&O.includes("overriddenSymbolID")||E!=null&&E.componentId&&E.componentId!==k.id)),N={guids:n.id.split(";").slice(1).map(ae)};if(i){if(!(O!=null&&O.length)&&!l)continue;let h=Ae(n),T={guidPath:N};for(let W of O!=null?O:[])if(!(W==="mainComponent"||W==="overriddenSymbolID"))for(let v of(a=Ot[W])!=null?a:[W])h[v]!==void 0&&(T[v]=h[v]);l&&(T.overriddenSymbolID=ae(k.id)),Object.keys(T).length>1&&c.push(T)}else{let h=Ae(n),T={guidPath:N};if(E)for(let[W,v]of Object.entries(h))W==="fillGeometry"&&(!Array.isArray(v)||!v.length)||JSON.stringify(v)!==JSON.stringify(E[W])&&(T[W]=v);else for(let[W,v]of Object.entries(h))W==="fillGeometry"&&(!Array.isArray(v)||!v.length)||(T[W]=v);l&&(T.overriddenSymbolID=ae(k.id)),Object.keys(T).length>1&&c.push(T)}}return c},Ct=async(e,t)=>{var o;if(e.type==="COMPONENT"&&R.has(e.id))return t||G.add(e.id),R.get(e.id);let i={id:e.id,...Ae(e)};if(t||G.add(e.id),e.type==="COMPONENT"&&(e.key&&(i.componentKey=e.key),((o=e.parent)==null?void 0:o.type)==="COMPONENT_SET"&&ee.set(e.id,{id:e.parent.id,name:e.parent.name,key:e.parent.key}),R.set(e.id,i),z.set(e.id,e)),e.type==="COMPONENT_SET"&&e.key&&(i.componentKey=e.key),e.type==="INSTANCE"){Array.isArray(e.overrides)&&e.overrides.length>0&&(i.overrides=e.overrides.map(({id:c,overriddenFields:A})=>({id:c,overriddenFields:[...A!=null?A:[]]})));let d=null;try{d=await e.getMainComponentAsync()}catch(c){u(e.id,"mainComponent",String(c&&c.message||c))}if(!d){if(i.componentExternal=!0,u(e.id,"mainComponent","instance has no main component"),Array.isArray(e.children)&&e.children.length){i.children=[];for(let c of e.children)i.children.push(await te(c,t))}return i}i.componentId=d.id,await qe(d,e);let p=await Nt(e,d),y={};if(p.length&&(y.symbolOverrides=p),typeof i.uniformScaleFactor=="number"&&(y.uniformScaleFactor=i.uniformScaleFactor),Object.keys(y).length&&(i.symbolData=y),Je(R.get(d.id),e)&&Array.isArray(e.children)&&e.children.length){F+=e.children.reduce((c,A)=>c+Q(A),0),i.children=[];for(let c of e.children)i.children.push(await te(c,t))}else await wt(e,d);return i}if(je(e),Array.isArray(e.children)&&e.children.length){i.children=[];for(let d of e.children)i.children.push(await te(d,t))}return i},te=async(e,t)=>{let i=await Ct(e,t);return _+=1,t||(M+=1),C(),await ne(),i},ie=[],Te=[];if(Me){let e=null,t=(tt=s.currentPage)==null?void 0:tt.id,i=t?[...r.filter(o=>o.id===t),...r.filter(o=>o.id!==t)]:r;for(let o of i){for(let d of(it=o.roots)!=null?it:[])if(d&&d.visible!==!1&&typeof d.exportAsync=="function"&&Number.isFinite(d.width)&&Number.isFinite(d.height)&&d.width>0&&d.height>0){e=d;break}if(e)break}if(e)try{let o=Math.max(1,Math.min(560,Math.round(e.width*2))),d=await e.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:o}});Me(s.base64Encode(d),e.width,e.height),await ne()}catch(o){}}se("scan",0);for(let e=0;e<r.length;e+=1){let t=r[e],i=me(t.roots),o=[];for(let d of i)o.push(await te(d,!1));Te.push({id:t.id,type:"CANVAS",name:t.name,children:o}),ie.push(...i)}let ce=Object.keys(m).length,fe=$.length,Qe=new Set(ie.map(e=>e.id)),Ie=new Set;if(f){for(let e of z.keys())Qe.has(e)||Ie.add(e);for(let e of ie)typeof e.exportAsync=="function"&&Ie.add(e.id)}let ge=Ie.size;D=0,_e=re*ce+fe+ge,F+=ce,ce>0&&se("images",ce);for(let e of Object.keys(m)){let t=s.getImageByHash(e);if(!t){u(e,"image.bytes","getImageByHash returned null"),delete m[e],D+=re,_+=1,M+=1,C();continue}let i;try{i=await t.getBytesAsync()}catch(o){u(e,"image.bytes",String(o&&o.message||o)),delete m[e],D+=re,_+=1,M+=1,C();continue}m[e]=`images/${e}${mt(i)}`,J(m[e],s.base64Encode(i)),D+=re,_+=1,M+=1,C()}let et={};F+=fe,fe>0&&se("rasters",fe);for(let e of $){let t=(ot=e.node)!=null?ot:e,i=(rt=e.key)!=null?rt:t.id,o=(nt=t.name)!=null?nt:"",d;try{d=await t.exportAsync({format:"PNG",constraint:{type:"SCALE",value:2}})}catch(y){u(i,"raster",String(y&&y.message||y)),D+=1,_+=1,M+=1,C(o);continue}let p=`rasters/${i.replace(/[:;]/g,"-")}.png`;J(p,s.base64Encode(d)),et[i]=p,D+=1,_+=1,M+=1,C(o)}let ke={};if(f){let e=new Set;F+=ge,ge>0&&se("previews",ge);for(let[t,i]of z){if(Qe.has(t)||e.has(t))continue;e.add(t);let o;try{o=await i.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(480,Math.round(i.width)))}})}catch(p){u(t,"preview",String(p&&p.message||p)),D+=1,_+=1,M+=1,C((st=i.name)!=null?st:"");continue}let d=`previews/${t.replace(/[:;]/g,"-")}.png`;J(d,s.base64Encode(o)),ke[t]=d,D+=1,_+=1,M+=1,C((at=i.name)!=null?at:"")}for(let t of ie){if(e.has(t.id)||typeof t.exportAsync!="function")continue;e.add(t.id);let i;try{i=await t.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(1920,Math.round(t.width)))}})}catch(d){u(t.id,"preview",String(d&&d.message||d)),D+=1,_+=1,M+=1,C((dt=t.name)!=null?dt:"");continue}let o=`previews/${t.id.replace(/[:;]/g,"-")}.png`;J(o,s.base64Encode(i)),ke[t.id]=o,D+=1,_+=1,M+=1,C((lt=t.name)!=null?lt:"")}}let Mt=[...R.values()].filter(e=>!G.has(e.id)),pe=[],be=new Map;for(let e of Mt){let t=ee.get(e.id);if(!t){pe.push(e);continue}if(!be.has(t.id)){let i={id:t.id,type:"COMPONENT_SET",name:t.name,...t.key?{componentKey:t.key}:{},children:[]};be.set(t.id,i),pe.push(i)}be.get(t.id).children.push(e)}return pe.length&&Te.push({id:"0:dependencies",type:"CANVAS",name:"Internal Only Canvas",internalOnly:!0,children:pe}),{children:Te,images:m,rasters:et,previews:ke,imageFiles:x,unsupported:j,masterIds:[...R.keys()],selection:ie.map(e=>e.id)}},We=(r,f)=>{var m;return{name:`${H!=null?H:"Document"} (plugin export)`,document:{id:"0:0",type:"DOCUMENT",name:H!=null?H:"Document",children:r.children},images:r.images,...Object.keys(r.rasters).length?{rasters:r.rasters}:{},...(m=r.unsupported)!=null&&m.length?{unsupported:r.unsupported}:{},_origin:{kind:"plugin",fileKey:q,fileKeySource:Oe,capturedAt:new Date().toISOString(),...Object.keys(Z).length?{metaErrors:Z}:{},editorType:we,rootName:H,scope:f.scope,selection:r.selection,masters:r.masterIds,previews:r.previews,...f.pages?{pages:f.pages}:{}},...r.imageFiles.length?{_imageFiles:r.imageFiles}:{}}},B=($e=globalThis.__rtPayload)!=null?$e:{};if(!q&&typeof B.fileKey=="string"&&B.fileKey&&(q=B.fileKey,Oe="link"),B.scope==="document"){let r=[...s.root.children],f=[];for(let x of r)x!==s.currentPage&&await x.loadAsync(),f.push({id:x.id,name:x.name,roots:[...x.children]});F=f.reduce((x,R)=>x+R.roots.reduce((z,U)=>z+Q(U),0),0),C();let m=await De(f,!1);return We(m,{scope:"document",pages:f.map(x=>({id:x.id,name:x.name}))})}let St=(Ke=B.nodeIds)!=null?Ke:B.nodeId?[B.nodeId]:[],ye=[];for(let r of St){let f=await s.getNodeByIdAsync(r);if(!f)throw new Error(`export-doc: nodeId ${r} not found`);ye.push(f)}let de=[...s.currentPage.selection],X,Y;if(ye.length)X=ye,Y="nodeIds";else if(B.scope==="selection"){if(!de.length)throw new Error("export-doc: scope is selection but nothing is selected");X=de,Y="selection"}else B.scope==="page"?(X=[],Y="page"):(X=de,Y=de.length?"selection":"page");let Ge=X.length?X:[...s.currentPage.children];F=Ge.reduce((r,f)=>r+Q(f),0),C();let At={id:s.currentPage.id,name:s.currentPage.name,roots:Ge},Tt=await De([At],Y!=="page");return We(Tt,{scope:Y})};var Pt=227,ft=500;figma.showUI(`<!doctype html>\r
<meta charset="utf-8">\r
<style>\r
  :root {\r
    --bg: var(--figma-color-bg, #2c2c2c);\r
    --bg-hover: var(--figma-color-bg-hover, rgba(255, 255, 255, .06));\r
    --bg-pressed: var(--figma-color-bg-pressed, rgba(255, 255, 255, .10));\r
    --bg-section: var(--figma-color-bg-secondary, rgba(255, 255, 255, .045));\r
    --ink: var(--figma-color-text, rgba(255, 255, 255, .9));\r
    --ink-2: var(--figma-color-text-secondary, rgba(255, 255, 255, .5));\r
    --ink-3: var(--figma-color-text-tertiary, rgba(255, 255, 255, .3));\r
    --hairline: var(--figma-color-border, rgba(255, 255, 255, .08));\r
\r
    --accent: var(--figma-color-bg-brand, #0d99ff);\r
    \r
    --accent-hover: var(--figma-color-bg-brand-hover, #007be5);\r
    --accent-track: var(--figma-color-bg-brand-secondary, #143d59);\r
    --on-brand: var(--figma-color-text-onbrand, #fff);\r
    --icon-brand: var(--figma-color-icon-brand, #0d99ff);\r
    --selected-border: var(--figma-color-border-selected, #0d99ff);\r
    --ok: var(--figma-color-bg-success, #14ae5c);\r
    --err: var(--figma-color-bg-danger, #f24822);\r
    --off: var(--figma-color-bg-disabled, #383838);\r
    --off-fg: var(--figma-color-text-disabled, rgba(255, 255, 255, .28));\r
\r
    \r
    --ease-out: cubic-bezier(.2, .9, .3, 1);\r
    --ease-in: cubic-bezier(.4, 0, 1, 1);\r
    --spring: cubic-bezier(.22, 1.25, .36, 1);\r
    --t-instant: 75ms;\r
    --t-fast: 150ms;\r
    --t-mid: 220ms;\r
    \r
    --row: 28px;\r
    --font-native: 11px/16px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;\r
  }\r
\r
  * { box-sizing: border-box; }\r
  html, body {\r
    margin: 0;\r
    overflow: hidden;\r
    background: var(--bg);\r
  }\r
\r
  body {\r
    font: var(--font-native);\r
    color: var(--ink);\r
    -webkit-font-smoothing: antialiased;\r
    user-select: none;\r
    font-variant-numeric: tabular-nums;\r
  }\r
\r
  \r
  #app {\r
    display: flex;\r
    flex-direction: column;\r
  }\r
\r
  button {\r
    font: inherit;\r
    color: inherit;\r
    background: none;\r
    border: 0;\r
    padding: 0;\r
    cursor: pointer;\r
  }\r
  button:focus-visible,\r
  [tabindex="0"]:focus-visible {\r
    outline: 1.5px solid var(--selected-border);\r
    outline-offset: -1.5px;\r
  }\r
\r
  \r
  .fold {\r
    display: grid;\r
    grid-template-rows: 0fr;\r
    opacity: 0;\r
    transition:\r
      grid-template-rows 260ms cubic-bezier(.22, 1, .36, 1),\r
      opacity 180ms ease-out;\r
  }\r
  .fold.open {\r
    grid-template-rows: 1fr;\r
    opacity: 1;\r
  }\r
  .fold > .fold-inner {\r
    overflow: hidden;\r
    min-height: 0;\r
    transform: translateY(-6px);\r
    filter: blur(5px);\r
    transition:\r
      transform 260ms cubic-bezier(.22, 1, .36, 1),\r
      filter 220ms cubic-bezier(.22, 1, .36, 1);\r
  }\r
  .fold.open > .fold-inner {\r
    transform: translateY(0);\r
    filter: blur(0);\r
  }\r
\r
  \r
  .act {\r
    flex: none;\r
    width: 24px;\r
    height: 24px;\r
    border-radius: 4px;\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
    transition:\r
      background-color var(--t-fast) var(--ease-out),\r
      color var(--t-fast) var(--ease-out),\r
      opacity var(--t-fast) var(--ease-out),\r
      transform var(--t-instant) var(--ease-out);\r
  }\r
  \r
  #selbar {\r
    display: flex;\r
    align-items: center;\r
    gap: 8px;\r
    width: 100%;\r
    height: var(--row);\r
    padding: 0 8px 0 var(--pad-x);\r
    background: var(--bg-section);\r
    color: var(--ink);\r
    text-align: left;\r
    transition: background-color var(--t-fast) var(--ease-out);\r
  }\r
  #selbar:hover { background: var(--bg-hover); }\r
  #selbar:active { background: var(--bg-pressed); }\r
  #selbar .sel-txt {\r
    flex: 1;\r
    min-width: 0;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
  }\r
  #selbar .act { color: var(--icon-brand); }\r
  #selbar:hover .act { transform: scale(1.1); }\r
\r
  \r
  .list-scroll {\r
    max-height: calc(var(--row) * 5.5);\r
    overflow-y: auto;\r
    overscroll-behavior: contain;\r
  }\r
  .list-scroll.more {\r
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 20px), transparent 100%);\r
  }\r
  .list-scroll::-webkit-scrollbar { width: 4px; }\r
  .list-scroll::-webkit-scrollbar-thumb {\r
    background: var(--hairline);\r
    border-radius: 999px;\r
  }\r
\r
  .brow {\r
    display: flex;\r
    align-items: center;\r
    gap: 8px;\r
    height: var(--row);\r
    padding: 0 8px 0 var(--pad-x);\r
    animation: rowIn var(--t-fast) var(--ease-out) both;\r
    transition:\r
      background-color var(--t-instant) var(--ease-out),\r
      opacity var(--t-fast) var(--ease-in),\r
      height var(--t-fast) var(--ease-in),\r
      transform var(--t-fast) var(--ease-in);\r
  }\r
  @keyframes rowIn {\r
    from { opacity: 0; transform: translateY(-3px); }\r
    to   { opacity: 1; transform: translateY(0); }\r
  }\r
  .brow:hover { background: var(--bg-hover); }\r
\r
  .brow .nm {\r
    flex: 1;\r
    min-width: 0;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
    color: var(--ink);\r
  }\r
  .brow .pgn {\r
    flex: 0 1 30%;\r
    min-width: 0;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
    color: var(--ink-3);\r
    font-size: 10px;\r
    text-align: right;\r
  }\r
  .brow .x {\r
    color: var(--ink-2);\r
    opacity: 0;\r
  }\r
  .brow:hover .x,\r
  .brow:focus-within .x { opacity: 1; }\r
  .brow .x:hover { background: var(--bg-pressed); color: var(--ink); }\r
  .brow .x:active { transform: scale(.88); }\r
\r
  .brow.removing {\r
    opacity: 0;\r
    height: 0;\r
    transform: translateX(8px);\r
    overflow: hidden;\r
    pointer-events: none;\r
  }\r
\r
  \r
  .stage {\r
    position: relative;\r
    width: 100%;\r
    height: var(--stage-h, 158px);\r
    overflow: hidden;\r
    background: var(--bg-section);\r
  }\r
  .snap {\r
    position: absolute;\r
    inset: 0;\r
    width: 100%;\r
    height: 100%;\r
    object-fit: cover;\r
    object-position: center top;\r
    pointer-events: none;\r
    user-select: none;\r
  }\r
  .stage.contain .snap {\r
    object-fit: contain;\r
    object-position: center;\r
    padding: 14px;\r
  }\r
  .snap-base {\r
    filter: grayscale(1) brightness(0.76) contrast(0.92) blur(1.2px);\r
    opacity: 0.58;\r
  }\r
  html.figma-light .snap-base {\r
    filter: grayscale(1) brightness(1.04) contrast(0.86) blur(1.2px);\r
    opacity: 0.48;\r
  }\r
  .snap-color {\r
    -webkit-mask-image: linear-gradient(to right, #000 calc(var(--reveal, -15%) - 10%), transparent calc(var(--reveal, -15%) + 6%));\r
    mask-image: linear-gradient(to right, #000 calc(var(--reveal, -15%) - 10%), transparent calc(var(--reveal, -15%) + 6%));\r
  }\r
  .curtain-bar {\r
    position: absolute;\r
    left: 0;\r
    bottom: 0;\r
    height: 1.5px;\r
    width: 0;\r
    background: var(--accent);\r
    transition: width 180ms var(--ease-out);\r
    pointer-events: none;\r
  }\r
\r
  .foot {\r
    padding: 8px var(--pad-x) 12px;\r
    border-top: 1px solid var(--hairline);\r
  }\r
  \r
  #app.compact .foot {\r
    border-top-color: transparent;\r
    padding-top: 2px;\r
  }\r
  #app.exporting .foot {\r
    border-top-color: transparent;\r
    padding: 6px var(--pad-x) 8px;\r
  }\r
\r
  #go {\r
    position: relative;\r
    overflow: hidden;\r
    width: 100%;\r
    height: var(--btn);\r
    border-radius: 6px;\r
    background: var(--accent);\r
    color: var(--on-brand);\r
    text-align: center;\r
    transform-origin: center bottom;\r
    transition:\r
      background-color var(--t-fast) var(--ease-out),\r
      transform var(--t-mid) var(--spring);\r
  }\r
  #go:hover:not(:disabled) { background: var(--accent-hover); }\r
  #go:active:not(:disabled) {\r
    background: var(--accent-hover);\r
    transform: scaleX(1.01) scaleY(.95);\r
    transition-duration: var(--t-instant);\r
    transition-timing-function: var(--ease-out);\r
  }\r
  #go:disabled { background: var(--off); color: var(--off-fg); cursor: default; transform: none; }\r
\r
  #go[data-tone="running"] {\r
    background: transparent;\r
    box-shadow: none;\r
    border-radius: 0;\r
    color: var(--ink);\r
    cursor: progress;\r
  }\r
  #go[data-tone="running"] .btn-row.has-meta {\r
    padding: 0;\r
  }\r
  #go[data-tone="running"] .meta {\r
    color: var(--ink-3);\r
  }\r
  #go[data-tone="saved"]   { background: var(--ok); cursor: default; animation: confirmPop .36s var(--spring); }\r
  #go[data-tone="failed"]  { background: var(--err); animation: errShake .32s var(--ease-out); }\r
\r
  @keyframes confirmPop {\r
    0%   { transform: scaleX(1.015) scaleY(.94); }\r
    55%  { transform: scaleX(.994) scaleY(1.02); }\r
    100% { transform: scale(1); }\r
  }\r
  @keyframes errShake {\r
    0%, 100% { transform: translateX(0); }\r
    22% { transform: translateX(-3px); }\r
    46% { transform: translateX(3px); }\r
    70% { transform: translateX(-2px); }\r
    88% { transform: translateX(1px); }\r
  }\r
\r
  .fill {\r
    position: absolute;\r
    inset: 0 auto 0 0;\r
    width: 0;\r
    background: var(--accent);\r
    transition: width 180ms var(--ease-out);\r
    pointer-events: none;\r
  }\r
  #go:not([data-tone="running"]) .fill { width: 0 !important; transition: none; }\r
  .fill.sweep {\r
    width: 34%;\r
    animation: sweep 1.05s var(--ease-out) infinite;\r
  }\r
  @keyframes sweep {\r
    from { left: -34%; }\r
    to   { left: 100%; }\r
  }\r
\r
  .btn-row {\r
    position: relative;\r
    z-index: 1;\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    width: 100%;\r
    height: 100%;\r
    padding: 0 10px;\r
  }\r
  .btn-row.has-meta {\r
    justify-content: space-between;\r
  }\r
  .verb {\r
    display: inline-block;\r
    animation: verbIn 160ms var(--ease-out);\r
  }\r
  .meta {\r
    color: var(--ink-2);\r
    font-variant-numeric: tabular-nums;\r
  }\r
  .btn-row:not(.has-meta) .meta {\r
    display: none;\r
  }\r
  #go[data-tone="saved"] .meta {\r
    color: rgba(255, 255, 255, 0.8);\r
  }\r
  @keyframes verbIn {\r
    from { opacity: 0; transform: translateY(4px); filter: blur(3px); }\r
    to   { opacity: 1; transform: translateY(0); filter: blur(0); }\r
  }\r
\r
  @media (prefers-reduced-motion: reduce) {\r
    *, *::before, *::after { animation: none !important; transition: none !important; }\r
  }\r
</style>\r
\r
<div id="app" class="compact">\r
  <div class="fold" id="selfold">\r
    <div class="fold-inner">\r
      <button id="selbar" type="button">\r
        <span class="sel-txt" id="seltxt"></span>\r
        <span class="act" aria-hidden="true">\r
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">\r
            <path d="M6 2.25v7.5M2.25 6h7.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>\r
          </svg>\r
        </span>\r
      </button>\r
    </div>\r
  </div>\r
\r
  <div class="fold" id="basketfold">\r
    <div class="fold-inner">\r
      <div class="list-scroll" id="brows"></div>\r
    </div>\r
  </div>\r
\r
  <div class="fold" id="stagefold">\r
    <div class="fold-inner">\r
      <div class="stage" id="stage">\r
        <img class="snap snap-base" id="snapbase" alt="">\r
        <img class="snap snap-color" id="snapcolor" alt="">\r
        <div class="curtain-bar" id="curtainbar"></div>\r
      </div>\r
    </div>\r
  </div>\r
\r
  <footer class="foot">\r
    <button id="go" type="button" data-tone="idle">\r
      <span class="fill" id="fill"></span>\r
      <span class="btn-row" id="btnrow">\r
        <span class="verb" id="verb">Export document</span>\r
        <span class="meta" id="meta"></span>\r
      </span>\r
    </button>\r
  </footer>\r
</div>\r
\r
<script>\r
(()=>{var M={width:280,pad:12,btn:24},Te=2+M.btn+M.pad+1,W=158;var L={k:"idle"};function le(e){let t=Number(e);return!Number.isFinite(t)||t<0?"":t<1024?\`\${Math.round(t)} B\`:t<1024*1024?\`\${Math.round(t/1024)} KB\`:\`\${(t/(1024*1024)).toFixed(1)} MB\`}function de(e,t=0,n=0,r=0){let s=Math.max(0,Math.min(1,Number(r)||0));if(e==="scan")return null;if(e==="pack"||e==="saved")return Math.max(s,1);let o=Number(n)||0;if(o<=0)return Math.max(s,1);let a=Math.max(0,Number(t)||0);return Math.max(s,Math.min(1,a/o))}function V(e,t){switch(t.type){case"start":return e.k==="idle"||e.k==="failed"?{k:"running",phase:null,done:0,total:0,weightDone:0,weightTotal:0,highWater:0}:e;case"progress":{if(e.k!=="running")return e;if(t.phase){let n=t.done??0,r=t.total??0,s=t.weightDone??0,o=t.weightTotal??0,a=de(t.phase,s,o,e.highWater??0),c=a===null?e.highWater??0:a;return{k:"running",phase:t.phase,done:n,total:r,weightDone:s,weightTotal:o,highWater:c}}return{k:"running",phase:null,done:t.done,total:t.total,weightDone:0,weightTotal:0,highWater:e.highWater??0}}case"done":return e.k==="running"?{k:"saved",bytes:typeof t.bytes=="number"?t.bytes:null}:e;case"fail":return e.k==="running"?{k:"failed",error:t.error}:e;case"settle":return e.k==="saved"?L:e;default:return e}}function ue(e,t){return t?Math.min(99,Math.floor(e/t*100)):null}function _(e,t=0){let n={verb:"",meta:"",label:"",fill:"",sweep:!1,ratio:null,hint:"",phase:""},r=Number(t)||0;switch(e.k){case"idle":{let s=r>0?\`Export \${r} \${r===1?"layer":"layers"}\`:"Export document";return{...n,tone:"idle",verb:s,label:s,disabled:!1}}case"running":{if(e.phase){let a="Exporting",c="";e.phase==="scan"?(a="Scanning",c=e.done>0?String(e.done):""):e.phase==="images"?(a="Loading images",c=e.total>0?\`\${e.done} / \${e.total}\`:""):e.phase==="rasters"?(a="Rendering",c=e.total>0?\`\${e.done} / \${e.total}\`:""):e.phase==="previews"?(a="Previews",c=e.total>0?\`\${e.done} / \${e.total}\`:""):e.phase==="pack"&&(a="Packing");let l=c?\`\${a} \${c}\`:a,i=e.phase==="scan"?null:e.highWater??0;return{...n,tone:"running",verb:a,meta:c,label:l,disabled:!0,ratio:i,phase:e.phase}}let s=ue(e.done,e.total),o=s===null?"Exporting":\`Exporting \${s}%\`;return{...n,tone:"running",verb:o,label:o,disabled:!0,fill:s===null?"":\`\${s}%\`,sweep:s===null}}case"saved":{let s="Saved",o=e.bytes!=null?le(e.bytes):"";return{...n,tone:"saved",verb:s,meta:o,label:o?\`\${s} \${o}\`:s,disabled:!0}}case"failed":return{...n,tone:"failed",verb:"Retry",label:"Retry",disabled:!1,hint:String(e.error).split(\`
\`)[0]};default:return{...n,tone:"idle",verb:"Export document",label:"Export document",disabled:!0}}}function q(e){if(!Array.isArray(e))throw new Error("zipStore: files array required");if(e.length>65535)throw new Error(\`zipStore: too many entries (\${e.length} > 65535)\`);let t=new TextEncoder,n=[],r=[],s=new Set,o=0;for(let i of e){if(!i||typeof i.name!="string"||!i.name)throw new Error("zipStore: every entry must have a non-empty string name");if(s.has(i.name))throw new Error(\`zipStore: duplicate entry name \${JSON.stringify(i.name)}\`);s.add(i.name);let f=i.data instanceof Uint8Array?i.data:new Uint8Array(i.data);if(f.length>4294967295)throw new Error(\`zipStore: entry \${i.name} exceeds 4GB ZIP32 limit\`);let y=t.encode(i.name);if(y.length>65535)throw new Error(\`zipStore: entry name \${i.name} exceeds 65535 bytes\`);let G=me(f),P=30+y.length;if(o+P+f.length>4294967295)throw new Error("zipStore: archive exceeds 4GB ZIP32 limit");let U=new Uint8Array(P),m=new DataView(U.buffer);m.setUint32(0,67324752,!0),m.setUint16(4,20,!0),m.setUint16(6,2048,!0),m.setUint16(8,0,!0),m.setUint16(10,0,!0),m.setUint16(12,33,!0),m.setUint32(14,G,!0),m.setUint32(18,f.length,!0),m.setUint32(22,f.length,!0),m.setUint16(26,y.length,!0),m.setUint16(28,0,!0),U.set(y,30),n.push(U,f);let T=new Uint8Array(46+y.length),d=new DataView(T.buffer);d.setUint32(0,33639248,!0),d.setUint16(4,20,!0),d.setUint16(6,20,!0),d.setUint16(8,2048,!0),d.setUint16(10,0,!0),d.setUint16(12,0,!0),d.setUint16(14,33,!0),d.setUint32(16,G,!0),d.setUint32(20,f.length,!0),d.setUint32(24,f.length,!0),d.setUint16(28,y.length,!0),d.setUint32(42,o,!0),T.set(y,46),r.push(T),o+=U.length+f.length}let a=r.reduce((i,f)=>i+f.length,0),c=new Uint8Array(22),l=new DataView(c.buffer);return l.setUint32(0,101010256,!0),l.setUint16(8,e.length,!0),l.setUint16(10,e.length,!0),l.setUint32(12,a,!0),l.setUint32(16,o,!0),new Blob([...n,...r,c],{type:"application/zip"})}var fe=(()=>{let e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let r=0;r<8;r++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function me(e){let t=4294967295;for(let n=0;n<e.length;n++)t=fe[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function v(e){let t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}var ge=/\\(figma\\)([A-Za-z0-9+/=]+)\\(\\/figma\\)/,he=/\\(figmeta\\)([A-Za-z0-9+/=]+)\\(\\/figmeta\\)/,pe=/figma\\.com\\/(?:design|file|board|slides|proto)\\/([A-Za-z0-9]{10,40})/;function j(e){let t=pe.exec(String(e??""));return t?t[1]:null}function ye(e){let t=String(e??"").split(",").map(n=>n.split("|")[0].trim()).filter(Boolean);return[...new Set(t)]}function Z(e,{includeFig:t=!1}={}){if(!e)return{k:"ignored",why:"no-html"};let n=ge.exec(e),r=he.exec(e);if(!n)return{k:"ignored",why:"no-figma"};if(!r)return{k:"ignored",why:"no-figmeta"};if(!n[1].length)return{k:"ignored",why:"empty-figma"};let s;if(t){try{s=v(n[1])}catch{return{k:"ignored",why:"bad-figma"}}if(!s.length)return{k:"ignored",why:"empty-figma"}}let o;try{o=JSON.parse(new TextDecoder().decode(v(r[1])))}catch{return{k:"ignored",why:"bad-figmeta"}}return{k:"copied",...t?{fig:s}:{},nodeIds:ye(o.selectedNodeData)}}var S=document.getElementById("app"),be=document.getElementById("selfold"),te=document.getElementById("selbar"),we=document.getElementById("seltxt"),xe=document.getElementById("basketfold"),w=document.getElementById("brows"),ne=document.getElementById("stagefold"),C=document.getElementById("stage"),re=document.getElementById("snapbase"),oe=document.getElementById("snapcolor"),Ee=document.getElementById("curtainbar"),b=document.getElementById("go"),K=document.getElementById("fill"),ke=document.getElementById("btnrow"),J=document.getElementById("meta"),Q=document.getElementById("verb");for(let[e,t]of Object.entries(M))document.documentElement.style.setProperty("--"+(e==="pad"?"pad-x":e),t+"px");document.documentElement.style.setProperty("--stage-h",W+"px");var ve=1500,Ue=150,u=L,X=null,E=0,p=0,g=0,A=new Map,se=null,h=new Map,R=new Set,$=new Set,O=[],Me=/Mac/i.test(navigator.platform)?"\\u2318":"Ctrl",Se='<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.75 6h6.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';function k(e){parent.postMessage({pluginMessage:e},"*")}var Y=0,N=0;new ResizeObserver(()=>{N||(N=requestAnimationFrame(()=>{N=0;let e=Math.ceil(S.getBoundingClientRect().height);e===Y||e<=0||(Y=e,k({type:"resize",height:e}))}))}).observe(S);function I(e){let t=(-15+e*130).toFixed(2)+"%";C.style.setProperty("--reveal",t),Ee.style.width=(e*100).toFixed(2)+"%"}function ie(){g=0;let e=E-p;if(Math.abs(e)<=.002){p=E,I(p);return}p+=e*.22,I(p),g=requestAnimationFrame(ie)}function ae(e,t=!1){let n=Math.max(0,Math.min(1,Number(e)||0));if(E=Math.max(E,n),t){g&&(cancelAnimationFrame(g),g=0),p=E,I(p);return}!g&&typeof requestAnimationFrame=="function"&&(g=requestAnimationFrame(ie))}function H(e=!0){g&&(cancelAnimationFrame(g),g=0),E=0,p=0,I(0),e&&(ne.classList.remove("open"),C.classList.remove("contain"),re.removeAttribute("src"),oe.removeAttribute("src"))}function Ae(e,t){if(X!==e){X=e;let r=document.createElement("span");r.className="verb",r.textContent=e,Q.replaceWith(r),Q=r}let n=t||"";J.textContent!==n&&(J.textContent=n),ke.classList.toggle("has-meta",!!n)}function ee(e,t){R.has(e)||!h.has(e)||(R.add(e),t&&t.classList.add("removing"),setTimeout(()=>{R.delete(e),h.delete(e)&&($.delete(e),D())},Ue))}function F(){let e=[...h.values()],t=e.map(n=>n.id).join("\\0");if(t!==F.key){F.key=t;let n=document.createDocumentFragment();e.forEach((r,s)=>{let o=document.createElement("div");o.className="brow",o.tabIndex=0,$.has(r.id)?o.style.animation="none":(o.style.animationDelay=Math.min(s*16,96)+"ms",$.add(r.id));let a=document.createElement("span");a.className="nm",a.textContent=r.name,a.title=r.name;let c=document.createElement("span");c.className="pgn",c.textContent=r.page||"",r.page&&(c.title=r.page);let l=document.createElement("button");l.type="button",l.className="x act",l.innerHTML=Se,l.title="Remove",l.setAttribute("aria-label","Remove "+r.name),l.addEventListener("click",i=>{i.stopPropagation(),ee(r.id,o)}),o.addEventListener("keydown",i=>{i.key==="Delete"||i.key==="Backspace"?(i.preventDefault(),ee(r.id,o)):(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),l.focus())}),o.append(a,c,l),n.appendChild(o)}),w.replaceChildren(n)}ce()}function ce(){w.classList.toggle("more",w.scrollTop+w.clientHeight<w.scrollHeight-1)}w.addEventListener("scroll",ce,{passive:!0});function B(){let e=h.size,t=e>0,n=O.filter(a=>!h.has(a.id)),r=n.length>0,s=u.k==="running"||u.k==="saved";be.classList.toggle("open",!s&&r),r&&(we.textContent=n.length+" selected "+(n.length===1?"layer":"layers"),te.title="Add to the export basket (or paste with "+Me+"+V)"),xe.classList.toggle("open",!s&&t),S.classList.toggle("exporting",u.k==="running"),S.classList.toggle("compact",s?u.k==="saved":!t&&!r);let o=_(u,e);Ae(o.verb,o.meta),o.ratio!==null&&ae(o.ratio),b.disabled=o.disabled,b.dataset.tone=o.tone,o.phase?b.dataset.phase=o.phase:delete b.dataset.phase,b.title=o.hint,K.classList.toggle("sweep",o.sweep),K.style.width=o.fill}function D(){B(),F()}function x(e){let t=V(u,e);t!==u&&(u=t,B())}function z(e){console.error(e),H(!0),u.k==="running"?x({type:"fail",error:e}):u={k:"failed",error:e},B(),k({type:"notify",error:String(e).split(\`
\`)[0]})}function Ie(e){let n=[{name:"design.json",data:new TextEncoder().encode(JSON.stringify(e))}];for(let[a,c]of A)n.push({name:a,data:c});A.clear();let r=q(n),s=URL.createObjectURL(r),o=document.createElement("a");return o.href=s,o.download="roundtrip-doc-"+new Date().toISOString().replace(/[:.]/g,"-")+".zip",o.click(),setTimeout(()=>URL.revokeObjectURL(s),2e4),r.size}window.onmessage=e=>{let t=e.data&&e.data.pluginMessage;if(t)try{if(t.type==="snapshot"){if(t.b64){let r="data:image/png;base64,"+t.b64;re.src=r,oe.src=r;let s=t.height>0?t.width/t.height:1,o=Math.max(t.width||0,t.height||0)<160||s<.9||s>2.6;C.classList.toggle("contain",o),u.k==="running"&&ne.classList.add("open")}return}if(t.type==="image"){A.set(t.path,v(t.b64));return}if(t.type==="selection"){O=Array.isArray(t.nodes)?t.nodes:[],B();return}if(t.type==="resolved-nodes"){let r=Array.isArray(t.nodes)?t.nodes:[];if(!r.length){k({type:"notify",text:"No matching layers found in this file"});return}for(let s of r)h.set(s.id,s);D();return}if(t.type==="progress"){x({type:"progress",phase:t.phase,done:t.done,total:t.total,weightDone:t.weightDone,weightTotal:t.weightTotal});return}if(t.type!=="doc")return;if(!t.ok)return z(t.error);ae(1,!0),x({type:"progress",phase:"pack",done:0,total:1,weightDone:1,weightTotal:1});let n=()=>{try{let r=Ie(t.value);H(!0),x({type:"done",bytes:r}),setTimeout(()=>x({type:"settle"}),ve)}catch(r){z(String(r&&r.stack||r))}};typeof requestAnimationFrame=="function"?requestAnimationFrame(n):n()}catch(n){z(String(n&&n.stack||n))}};function Be(e){A.clear(),H(!0),x({type:"start"});let t={type:"export",nodeIds:e,fileKey:se};e||(t.scope="document"),k(t)}b.addEventListener("click",()=>{b.disabled||Be(h.size?[...h.keys()]:void 0)});function De(){let e=O.filter(t=>!h.has(t.id));if(e.length){for(let t of e)h.set(t.id,t);D()}}te.addEventListener("click",De);document.addEventListener("paste",e=>{if(u.k==="running")return;let t=e.clipboardData&&e.clipboardData.getData("text/html"),n=Z(t);if(n.k!=="copied"){let r=j(e.clipboardData&&e.clipboardData.getData("text/plain"));if(r){e.preventDefault(),se=r,k({type:"notify",text:"File key noted for the next export"});return}n.why!=="no-html"&&n.why!=="no-figma"&&console.error("paste ignored: "+n.why);return}e.preventDefault(),n.nodeIds.length&&k({type:"resolve-nodes",nodeIds:n.nodeIds})});D();})();
\r
<\/script>\r
`,{width:oe.width,height:ue,title:"Roundtrip Export",themeColors:!0});var xe=(s,S)=>{let g=String(S&&S.message||S);console.error(`[plugin:${s}] ${g}`);try{figma.ui.postMessage({type:"notify",error:`${s}: ${g}`})}catch(b){console.error(`[plugin:${s}:postMessage] ${String(b&&b.message||b)}`)}},Ee=()=>{try{figma.ui.postMessage({type:"selection",nodes:figma.currentPage.selection.slice(0,ft).map(s=>({id:s.id,name:s.name,page:figma.currentPage.name}))})}catch(s){xe("selection",s)}};figma.on("selectionchange",Ee);figma.on("currentpagechange",Ee);globalThis.__rtOnImage=(s,S)=>{figma.ui.postMessage({type:"image",path:s,b64:S})};var ct=0,Re=null;globalThis.__rtOnProgress=(s,S,g)=>{let b=Date.now(),I=g&&g.phase?g.phase:null;!(I!==Re)&&s!==S&&b-ct<60||(ct=b,Re=I,figma.ui.postMessage({type:"progress",done:g?g.done:s,total:g?g.total:S,...I?{phase:I}:{},...g&&typeof g.weightDone=="number"?{weightDone:g.weightDone}:{},...g&&typeof g.weightTotal=="number"?{weightTotal:g.weightTotal}:{}}))};globalThis.__rtOnSnapshot=(s,S,g)=>{try{figma.ui.postMessage({type:"snapshot",b64:s,width:S,height:g})}catch(b){}};figma.ui.onmessage=async s=>{if(!s)return;if(s.type==="resolve-nodes"){let g=[];for(let b of(s.nodeIds||[]).slice(0,ft))try{let I=await figma.getNodeByIdAsync(b);if(!I)continue;let L=I;for(;L&&L.type!=="PAGE";)L=L.parent;g.push({id:I.id,name:I.name,page:L?L.name:""})}catch(I){xe(`resolve-nodes(${b})`,I)}figma.ui.postMessage({type:"resolved-nodes",nodes:g});return}if(s.type==="resize"){let g=Math.max(ue,Math.min(Pt,Math.round(s.height)||ue));figma.ui.resize(oe.width,g);return}if(s.type==="notify"){try{s.error?figma.notify(String(s.error),{error:!0,timeout:8e3}):figma.notify(String(s.text||""))}catch(g){console.error(`[plugin:notify] ${String(g&&g.message||g)}`)}return}if(s.type!=="export")return;let S={};if(s.nodeIds&&s.nodeIds.length){let g=[],b=[];for(let I of new Set(s.nodeIds))try{await figma.getNodeByIdAsync(I)?g.push(I):b.push(I)}catch(L){b.push(I),xe(`export-check(${I})`,L)}if(!g.length){figma.ui.postMessage({type:"doc",ok:!1,error:"Every collected node has been deleted; nothing to export."});return}b.length&&figma.ui.postMessage({type:"notify",text:`Skipped ${b.length} deleted node(s): ${b.join(", ")}`}),S.nodeIds=g}typeof s.fileKey=="string"&&s.fileKey&&(S.fileKey=s.fileKey),(s.scope==="document"||s.scope==="page"||s.scope==="selection")&&(S.scope=s.scope),globalThis.__rtPayload=Object.keys(S).length?S:void 0,Re=null,await new Promise(g=>setTimeout(g,16));try{let g=await globalThis.__rtJob(figma);figma.ui.postMessage({type:"doc",ok:!0,value:g})}catch(g){figma.ui.postMessage({type:"doc",ok:!1,error:String(g&&g.stack||g)})}};Ee();})();
