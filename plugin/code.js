(()=>{var se={width:280,pad:12,btn:24},Se=2+se.btn+se.pad+1;globalThis.__rtJob=async function(n,T={}){var $e,Ke,Ue,Ve,je,Xe;let f={RECTANGLE:"ROUNDED_RECTANGLE",COMPONENT:"SYMBOL",COMPONENT_SET:"COMPONENT_SET",INSTANCE:"INSTANCE",FRAME:"FRAME",GROUP:"GROUP",TEXT:"TEXT",VECTOR:"VECTOR",ELLIPSE:"ELLIPSE",LINE:"LINE",BOOLEAN_OPERATION:"BOOLEAN_OPERATION",SECTION:"SECTION",SLICE:"SLICE",STAR:"STAR",POLYGON:"REGULAR_POLYGON",SLOT:"SLOT",TEXT_PATH:"TEXT_PATH",TRANSFORM_GROUP:"TRANSFORM",TABLE:"TABLE",TABLE_CELL:"TABLE_CELL",CONNECTOR:"CONNECTOR",STICKY:"STICKY",SHAPE_WITH_TEXT:"SHAPE_WITH_TEXT",WIDGET:"WIDGET",CODE_BLOCK:"CODE_BLOCK",MEDIA:"MEDIA",STAMP:"STAMP",HIGHLIGHT:"HIGHLIGHT",WASHI_TAPE:"WASHI_TAPE",SLIDE:"SLIDE",SLIDE_ROW:"SLIDE_ROW",SLIDE_GRID:"SLIDE_GRID",MODULE:"MODULE",CODE_INSTANCE:"CODE_INSTANCE",REPEATER:"REPEATER",CMS_RICH_TEXT:"CMS_RICH_TEXT"},b=new Set(["UNION","INTERSECT","SUBTRACT","EXCLUDE"]),k=new Set(["DROP_SHADOW","INNER_SHADOW","LAYER_BLUR","BACKGROUND_BLUR"]),v=new Set(["SOLID","IMAGE","GRADIENT_LINEAR","GRADIENT_RADIAL","GRADIENT_ANGULAR","GRADIENT_DIAMOND"]),mt=new Set(["id","type","name","parent","children","removed","visible","locked","opacity","blendMode","width","height","x","y","rotation","relativeTransform","absoluteTransform","absoluteBoundingBox","absoluteRenderBounds","fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","strokeMiterLimit","dashPattern","effects","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","constraints","clipsContent","isMask","maskType","layoutPositioning","layoutGrow","layoutAlign","layoutSizingHorizontal","layoutSizingVertical","minWidth","maxWidth","minHeight","maxHeight","overflowDirection","layoutMode","itemSpacing","layoutWrap","counterAxisSpacing","counterAxisAlignContent","primaryAxisAlignItems","counterAxisAlignItems","primaryAxisSizingMode","counterAxisSizingMode","paddingLeft","paddingTop","paddingBottom","paddingRight","itemReverseZIndex","strokesIncludedInLayout","layoutGrids","guides","backgrounds","boundVariables","fillStyleId","strokeStyleId","effectStyleId","textStyleId","reactions","exportSettings","description","arcData","pointCount","innerRadius","componentPropertyDefinitions","componentPropertyReferences","componentProperties","characters","paragraphIndent","paragraphSpacing","textDecoration","fontName","fontSize","letterSpacing","lineHeight","textCase","textAlignHorizontal","textAlignVertical","textAutoResize","textTruncation","maxLines","hyperlink","leadingTrim","listSpacing","vectorPaths","vectorNetwork","fillGeometry","strokeGeometry","booleanOperation","mainComponent","overrides","key","gridColumnCount","gridRowCount","gridColumnGap","gridRowGap","gridColumnAnchorIndex","gridRowAnchorIndex","gridColumnSpan","gridRowSpan","uniformScaleFactor","scaleFactor","overrideStash","detachedSymbolId","detachedInfo","propsAreBubbled","exposedInstances","nestedInstanceResizeEnabled","openTypeFeatures","listOptions","indentationLevel","fontWeight","isAsset","isExposedInstance","variantProperties","handleMirroring"]),St=["constrainProportions","devStatus","annotations","playbackSettings","overlayPositionType","overlayBackground","overlayBackgroundInteraction"],Q={},ee=null,Me=null,H=null;try{ee=($e=n.fileKey)!=null?$e:null}catch(r){Q.fileKey=String(r&&r.message||r)}try{Me=(Ke=n.editorType)!=null?Ke:null}catch(r){Q.editorType=String(r&&r.message||r)}try{H=(Ve=(Ue=n.root)==null?void 0:Ue.name)!=null?Ve:null}catch(r){Q.rootName=String(r&&r.message||r)}let Pe=ee?"plugin":"none",ve=typeof globalThis.__rtOnProgress=="function"?globalThis.__rtOnProgress:null,Le=typeof globalThis.__rtOnImage=="function"?globalThis.__rtOnImage:null,_e=typeof globalThis.__rtOnSnapshot=="function"?globalThis.__rtOnSnapshot:null,ae=.2,At=12,De=Date.now(),de=async()=>{typeof setTimeout!="function"||Date.now()-De<At||(await new Promise(c=>setTimeout(c,0)),De=Date.now())},L=0,F=0,We="scan",P=0,Ge=0,_=0,Be=0,C=(r="")=>{ve&&ve(L,F,{phase:We,done:P,total:Ge,weightDone:_,weightTotal:Be,...r?{label:r}:{}})},le=(r,c=0)=>{We=r,P=0,Ge=c,C()},Tt=(r,c,A)=>{Le?Le(c,A):r.push({path:c,b64:A})},te=r=>{var c;return 1+(r.type==="INSTANCE"?0:((c=r.children)!=null?c:[]).reduce((A,R)=>A+te(R),0))},Ae=(r,c)=>{var A;return r?{r:r.r,g:r.g,b:r.b,a:(A=c!=null?c:r.a)!=null?A:1}:void 0},It=(r,c)=>{let[[A,R,E],[z,V,ie]]=r,D=A*V-R*z;if(!Number.isFinite(D)||Math.abs(D)<1e-12)return null;let $=V/D,K=-R/D,j=-z/D,X=A/D,q=-($*E+K*ie),Ie=-(j*E+X*ie);return[[$*c[0][0]+K*c[1][0],$*c[0][1]+K*c[1][1],$*c[0][2]+K*c[1][2]+q],[j*c[0][0]+X*c[1][0],j*c[0][1]+X*c[1][1],j*c[0][2]+X*c[1][2]+Ie]]},ce=r=>{let[c,A]=r.replace(/^I/,"").split(":").map(Number);return{sessionID:c,localID:A}},kt=r=>(r==null?void 0:r[0])===137&&(r==null?void 0:r[1])===80?".png":(r==null?void 0:r[0])===255&&(r==null?void 0:r[1])===216?".jpg":(r==null?void 0:r[0])===71&&(r==null?void 0:r[1])===73?".gif":(r==null?void 0:r[0])===82&&(r==null?void 0:r[1])===73?".webp":".png",ze=async(r,c)=>{var st,at,dt,lt,ct,ft,gt,pt,ut;let A={},R=[],E=new Map,z=new Map,V=new Set,ie=new Map,D=new Set,$=[],K=new Set,j=new Set,X=[],q=(e,t)=>{j.has(e)||(j.add(e),Tt(R,e,t))},Ie=e=>{let t=[],i=new Set;for(let o of e!=null?e:[])!o||!o.id||i.has(o.id)||(i.add(o.id),t.push(o));return t.filter(o=>{let a=new Set([o.id]),u=o.parent;for(;u&&u.id&&!a.has(u.id);){if(i.has(u.id))return!1;a.add(u.id),u=u.parent}return!0})},h=(e,t,i,o)=>{let a={id:e,member:t,reason:i};o!==void 0&&(a.detail=o),X.push(a)},Ye=(e,t,i)=>{var a;let o=(a=e==null?void 0:e.unit)!=null?a:e==null?void 0:e.units;if(o==="AUTO")return{units:"AUTO"};if(o==="PIXELS"||o==="PERCENT")return{value:e.value,units:o};h(t,i,"unknown NumberUnits variant",e)},Et=(e,t)=>(e!=null?e:[]).map(i=>{if(!i||typeof i!="object")return i;k.has(i.type)||h(t,"effects","unsupported effect type",i.type);let o={type:i.type,visible:i.visible!==!1};return i.blendMode!==void 0&&(o.blendMode=i.blendMode),i.color&&(o.color=Ae(i.color)),i.offset&&(o.offset={x:i.offset.x,y:i.offset.y}),i.radius!==void 0&&(o.radius=i.radius),i.spread!==void 0&&(o.spread=i.spread),typeof i.showShadowBehindNode=="boolean"&&(o.showShadowBehindNode=i.showShadowBehindNode),o}),Ot=new Set(["VECTOR","ELLIPSE","STAR","POLYGON","LINE","BOOLEAN_OPERATION"]),wt=e=>Array.isArray(e.fills)&&e.fills.some(t=>t&&t.visible!==!1&&t.type),Nt=e=>e.cornerRadius===n.mixed?[e.topLeftRadius,e.topRightRadius,e.bottomLeftRadius,e.bottomRightRadius]:[e.cornerRadius],Je=e=>T!=null&&T.disableRaster?!1:Ot.has(e.type)?!0:["RECTANGLE","FRAME"].includes(e.type)?wt(e)&&Nt(e).some(t=>typeof t=="number"&&t>0):!1,Ze=(e,t=e.id)=>{var i;if(Je(e)&&!K.has(t)){if(((i=e.children)!=null?i:[]).length>0&&e.type!=="BOOLEAN_OPERATION"){h(e.id,"raster","container has children; skipped read-only raster to avoid document mutation");return}K.add(t),$.push(t===e.id?e:{node:e,key:t})}},Ct=["fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","dashPattern","opacity","blendMode","effects","rotation","width","height","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","booleanOperation","arcData","pointCount","innerRadius","vectorPaths"],qe=e=>{let t={width:e.width,height:e.height};for(let i of Ct)try{i in e&&(t[i]=e[i]===n.mixed?"mixed":e[i])}catch(o){t[i]="__throws__"}return JSON.stringify(t)},Qe=new WeakMap,Mt=(e,t)=>{var o;if(!e)return null;let i=Qe.get(e);if(!i){i=new Map;let a=u=>{var S;for(let g of(S=u.children)!=null?S:[])g!=null&&g.id&&i.set(g.id,g),a(g)};a(e),Qe.set(e,i)}return(o=i.get(t))!=null?o:null},Pt=async(e,t)=>{if(T!=null&&T.disableRaster||!t)return;let i=async(o,a)=>{var u,S;for(let g of(u=o.children)!=null?u:[]){if(await de(),g.type==="INSTANCE"){let y=null;try{y=await g.getMainComponentAsync()}catch(O){}y&&await i(g,y);continue}if(Je(g)){if(((S=g.children)!=null?S:[]).length>0&&g.type!=="BOOLEAN_OPERATION")h(g.id,"raster","container has children; skipped read-only raster to avoid document mutation");else if(!K.has(g.id)){let y=g.id.split(";").pop(),O=a?Mt(a,y):null;(!O||qe(g)!==qe(O))&&Ze(g,g.id)}}g.type!=="BOOLEAN_OPERATION"&&Array.isArray(g.children)&&g.children.length&&await i(g,a)}};await i(e,t)},ge=(e,t)=>{if(!e||!e.type)return e;v.has(e.type)||h(t,"paints","unsupported paint type",e.type);let i={type:e.type};if(e.visible!==void 0&&(i.visible=e.visible),e.opacity!==void 0&&(i.opacity=e.opacity),e.blendMode!==void 0&&(i.blendMode=e.blendMode),e.type==="SOLID")return i.color=Ae(e.color),i;if(e.type==="IMAGE"){let o=e.imageHash;return o&&(i.image={hash:o},A[o]=`images/${o}.png`),e.scaleMode&&(i.imageScaleMode=e.scaleMode),e.imageTransform&&(i.transform={m00:e.imageTransform[0][0],m01:e.imageTransform[0][1],m02:e.imageTransform[0][2],m10:e.imageTransform[1][0],m11:e.imageTransform[1][1],m12:e.imageTransform[1][2]}),i}return e.gradientStops&&(i.gradientStops=e.gradientStops.map(o=>({position:o.position,color:Ae(o.color)}))),e.gradientTransform&&(i.gradientTransform={m00:e.gradientTransform[0][0],m01:e.gradientTransform[0][1],m02:e.gradientTransform[0][2],m10:e.gradientTransform[1][0],m11:e.gradientTransform[1][1],m12:e.gradientTransform[1][2]}),i},ke=e=>e.map(t=>({path:t.data,windingRule:t.windingRule==="ODD"?"EVENODD":"NONZERO",...t.overrideID!==void 0?{overrideID:t.overrideID}:{}})),et=e=>{var a,u,S,g,y,O;let t={},i=[];if(t.type=(a=f[e.type])!=null?a:e.type,f[e.type]||h(e.id,"type","unsupported node type",e.type),t.name=e.name,"relativeTransform"in e&&e.relativeTransform){let s=e.parent&&"absoluteTransform"in e.parent?e.parent.absoluteTransform:null,l=e.relativeTransform;if(s&&e.absoluteTransform){let Y=It(s,e.absoluteTransform);Y?l=Y:h(e.id,"transform","singular parent matrix; used relativeTransform")}t.transform={m00:l[0][0],m01:l[0][1],m02:l[0][2],m10:l[1][0],m11:l[1][1],m12:l[1][2]}}e.width!==void 0&&e.height!==void 0&&(t.size={x:e.width,y:e.height}),e.opacity!==void 0&&(t.opacity=e.opacity),typeof e.blendMode=="string"&&(t.blendMode=e.blendMode),e.visible!==void 0&&(t.visible=e.visible),e.locked&&(t.locked=!0),Array.isArray(e.fills)?t.fillPaints=e.fills.map(s=>ge(s,e.id)).filter(Boolean):e.fills===n.mixed&&(i.push("fills"),e.type!=="TEXT"&&h(e.id,"fills","mixed fills outside TEXT")),Array.isArray(e.strokes)?t.strokePaints=e.strokes.map(s=>ge(s,e.id)).filter(Boolean):e.strokes===n.mixed&&(i.push("strokes"),h(e.id,"strokes","mixed strokes")),e.strokeWeight===n.mixed?(i.push("strokeWeight"),t.borderStrokeWeightsIndependent=!0,t.borderTopWeight=e.strokeTopWeight,t.borderBottomWeight=e.strokeBottomWeight,t.borderLeftWeight=e.strokeLeftWeight,t.borderRightWeight=e.strokeRightWeight):e.strokeWeight!==void 0&&(t.strokeWeight=e.strokeWeight),e.strokeAlign===n.mixed?i.push("strokeAlign"):typeof e.strokeAlign=="string"&&(t.strokeAlign=e.strokeAlign),e.strokeJoin===n.mixed?i.push("strokeJoin"):typeof e.strokeJoin=="string"&&(t.strokeJoin=e.strokeJoin),e.strokeCap===n.mixed?i.push("strokeCap"):typeof e.strokeCap=="string"&&(t.strokeCap=e.strokeCap),typeof e.strokeMiterLimit=="number"&&(t.strokeMiterAngle=e.strokeMiterLimit),Array.isArray(e.dashPattern)&&e.dashPattern.length&&(t.dashPattern=e.dashPattern),Array.isArray(e.effects)&&(t.effects=Et(e.effects,e.id)),e.cornerRadius===n.mixed?(i.push("cornerRadius"),t.rectangleCornerRadiiIndependent=!0):e.cornerRadius!==void 0&&(t.cornerRadius=e.cornerRadius),typeof e.cornerSmoothing=="number"&&e.cornerSmoothing>0&&(t.cornerSmoothing=e.cornerSmoothing);for(let[s,l]of[["topLeftRadius","rectangleTopLeftCornerRadius"],["topRightRadius","rectangleTopRightCornerRadius"],["bottomLeftRadius","rectangleBottomLeftCornerRadius"],["bottomRightRadius","rectangleBottomRightCornerRadius"]])e[s]!==void 0&&(t[l]=e[s]);if(e.constraints&&(t.horizontalConstraint=e.constraints.horizontal,t.verticalConstraint=e.constraints.vertical),"clipsContent"in e&&(t.frameMaskDisabled=e.clipsContent===!1),"isMask"in e&&(t.mask=e.isMask===!0,e.isMask&&e.maskType&&(t.maskType=e.maskType)),typeof e.layoutPositioning=="string"&&(t.layoutPositioning=e.layoutPositioning),typeof e.layoutGrow=="number"&&(t.layoutGrow=e.layoutGrow),typeof e.layoutAlign=="string"&&(t.layoutAlign=e.layoutAlign),typeof e.layoutSizingHorizontal=="string"&&(t.layoutSizingHorizontal=e.layoutSizingHorizontal),typeof e.layoutSizingVertical=="string"&&(t.layoutSizingVertical=e.layoutSizingVertical),typeof e.minWidth=="number"&&(t.minWidth=e.minWidth),typeof e.maxWidth=="number"&&(t.maxWidth=e.maxWidth),typeof e.minHeight=="number"&&(t.minHeight=e.minHeight),typeof e.maxHeight=="number"&&(t.maxHeight=e.maxHeight),typeof e.overflowDirection=="string"&&(t.overflowDirection=e.overflowDirection),"layoutMode"in e&&e.layoutMode&&(t.layoutMode=e.layoutMode,e.layoutMode!=="NONE")){t.stackMode=e.layoutMode,e.itemSpacing!==void 0&&(t.itemSpacing=e.itemSpacing,t.stackSpacing=e.itemSpacing),e.layoutWrap!==void 0&&(t.layoutWrap=e.layoutWrap),e.counterAxisSpacing!==void 0&&e.counterAxisSpacing!==null&&(t.counterAxisSpacing=e.counterAxisSpacing),typeof e.counterAxisAlignContent=="string"&&(t.counterAxisAlignContent=e.counterAxisAlignContent),typeof e.itemReverseZIndex=="boolean"&&(t.itemReverseZIndex=e.itemReverseZIndex),typeof e.strokesIncludedInLayout=="boolean"&&(t.strokesIncludedInLayout=e.strokesIncludedInLayout),e.primaryAxisAlignItems&&(t.primaryAxisAlignItems=e.primaryAxisAlignItems,t.stackPrimaryAlignItems=e.primaryAxisAlignItems),e.counterAxisAlignItems&&(t.counterAxisAlignItems=e.counterAxisAlignItems,t.stackCounterAlignItems=e.counterAxisAlignItems);let s={FIXED:"FIXED",AUTO:"RESIZE_TO_FIT_WITH_IMPLICIT_SIZE"};e.primaryAxisSizingMode&&(t.primaryAxisSizingMode=e.primaryAxisSizingMode,t.stackPrimarySizing=(u=s[e.primaryAxisSizingMode])!=null?u:e.primaryAxisSizingMode),e.counterAxisSizingMode&&(t.counterAxisSizingMode=e.counterAxisSizingMode,t.stackCounterSizing=(S=s[e.counterAxisSizingMode])!=null?S:e.counterAxisSizingMode),e.paddingLeft!==void 0&&(t.paddingLeft=e.paddingLeft,t.stackHorizontalPadding=e.paddingLeft),e.paddingTop!==void 0&&(t.paddingTop=e.paddingTop,t.stackVerticalPadding=e.paddingTop),e.paddingBottom!==void 0&&(t.paddingBottom=e.paddingBottom,t.stackPaddingBottom=e.paddingBottom),e.paddingRight!==void 0&&(t.paddingRight=e.paddingRight,t.stackPaddingRight=e.paddingRight),e.layoutMode==="GRID"&&(typeof e.gridColumnCount=="number"&&(t.gridColumnCount=e.gridColumnCount),typeof e.gridRowCount=="number"&&(t.gridRowCount=e.gridRowCount),typeof e.gridColumnGap=="number"&&(t.gridColumnGap=e.gridColumnGap),typeof e.gridRowGap=="number"&&(t.gridRowGap=e.gridRowGap))}typeof e.gridColumnAnchorIndex=="number"&&(t.gridColumnAnchorIndex=e.gridColumnAnchorIndex),typeof e.gridRowAnchorIndex=="number"&&(t.gridRowAnchorIndex=e.gridRowAnchorIndex),typeof e.gridColumnSpan=="number"&&(t.gridColumnSpan=e.gridColumnSpan),typeof e.gridRowSpan=="number"&&(t.gridRowSpan=e.gridRowSpan),Array.isArray(e.layoutGrids)&&e.layoutGrids.length>0&&(t.layoutGrids=e.layoutGrids),Array.isArray(e.guides)&&e.guides.length>0&&(t.guides=e.guides),Array.isArray(e.backgrounds)&&e.backgrounds.length>0&&(t.backgrounds=e.backgrounds.map(s=>ge(s,e.id)).filter(Boolean)),e.boundVariables&&Object.keys(e.boundVariables).length>0&&(t.boundVariables=e.boundVariables);for(let s of["fillStyleId","strokeStyleId","effectStyleId","textStyleId"])e[s]===n.mixed?(i.push(s),h(e.id,s,"mixed style id")):typeof e[s]=="string"&&e[s]&&(t[s]=e[s]);Array.isArray(e.reactions)&&e.reactions.length>0&&(t.reactions=e.reactions),Array.isArray(e.exportSettings)&&e.exportSettings.length>0&&(t.exportSettings=e.exportSettings),typeof e.description=="string"&&e.description.length>0&&(t.description=e.description);let o=typeof e.uniformScaleFactor=="number"?e.uniformScaleFactor:typeof e.scaleFactor=="number"?e.scaleFactor:void 0;if(o!==void 0&&(t.uniformScaleFactor=o),e.overrideStash!==void 0&&e.overrideStash!==null&&(t.overrideStash=e.overrideStash),e.detachedSymbolId!==void 0&&e.detachedSymbolId!==null&&(t.detachedSymbolId=e.detachedSymbolId),e.detachedInfo!==void 0&&e.detachedInfo!==null&&(t.detachedInfo=e.detachedInfo),typeof e.propsAreBubbled=="boolean"&&(t.propsAreBubbled=e.propsAreBubbled),Array.isArray(e.exposedInstances)&&e.exposedInstances.length>0&&(t.exposedInstanceIds=e.exposedInstances.map(s=>typeof s=="string"?s:s==null?void 0:s.id).filter(Boolean)),typeof e.nestedInstanceResizeEnabled=="boolean"&&(t.nestedInstanceResizeEnabled=e.nestedInstanceResizeEnabled),e.arcData&&(t.arcData=e.arcData),typeof e.pointCount=="number"&&(t.pointCount=e.pointCount),typeof e.innerRadius=="number"&&(t.innerRadius=e.innerRadius),e.type==="COMPONENT"||e.type==="COMPONENT_SET")try{e.componentPropertyDefinitions&&(t.componentPropertyDefinitions=e.componentPropertyDefinitions)}catch(s){h(e.id,"componentPropertyDefinitions",String(s&&s.message||s))}if(e.type!=="COMPONENT"&&e.type!=="COMPONENT_SET")try{e.componentPropertyReferences&&Object.keys(e.componentPropertyReferences).length>0&&(t.componentPropertyReferences=e.componentPropertyReferences)}catch(s){h(e.id,"componentPropertyReferences",String(s&&s.message||s))}if(e.type==="INSTANCE")try{e.componentProperties&&Object.keys(e.componentProperties).length>0&&(t.componentProperties=e.componentProperties)}catch(s){h(e.id,"componentProperties",String(s&&s.message||s))}if(e.type==="TEXT"){let s=(g=e.characters)!=null?g:"";t.textData={characters:s},typeof e.paragraphIndent=="number"&&(t.paragraphIndent=e.paragraphIndent),typeof e.paragraphSpacing=="number"&&(t.paragraphSpacing=e.paragraphSpacing),typeof e.textDecoration=="string"&&(t.textDecoration=e.textDecoration),typeof e.textTruncation=="string"&&e.textTruncation!=="DISABLED"&&(t.textTruncation=e.textTruncation),typeof e.maxLines=="number"&&(t.maxLines=e.maxLines),e.hyperlink&&e.hyperlink!==n.mixed&&(t.hyperlink=e.hyperlink),typeof e.leadingTrim=="string"&&(t.leadingTrim=e.leadingTrim),typeof e.listSpacing=="number"&&(t.listSpacing=e.listSpacing),e.listOptions&&e.listOptions!==n.mixed&&(t.listOptions=e.listOptions),typeof e.indentationLevel=="number"&&(t.indentationLevel=e.indentationLevel),e.openTypeFeatures&&e.openTypeFeatures!==n.mixed&&(t.openTypeFeatures=e.openTypeFeatures),typeof e.fontWeight=="number"&&(t.fontWeight=e.fontWeight);let l={fontName:d=>({family:d.family,style:d.style,...d.postscript?{postscript:d.postscript}:{}}),fontSize:d=>d,fontWeight:d=>d,letterSpacing:d=>Ye(d,e.id,"letterSpacing"),lineHeight:d=>Ye(d,e.id,"lineHeight"),textCase:d=>d,textDecoration:d=>d,hyperlink:d=>d,listOptions:d=>d,indentationLevel:d=>d,paragraphSpacing:d=>d,paragraphIndent:d=>d,openTypeFeatures:d=>d,textStyleId:d=>d,fillStyleId:d=>d,fills:d=>Array.isArray(d)?d.map(I=>ge(I,e.id)).filter(Boolean):void 0},Y={fills:"fillPaints"},W=Object.keys(l).filter(d=>e[d]===n.mixed);for(let d of W)i.push(d);let m=[];if(W.length&&typeof e.getStyledTextSegments=="function")try{m=e.getStyledTextSegments(W)}catch(d){let I=W.filter(p=>p!=="paragraphSpacing"&&p!=="paragraphIndent");try{m=I.length?e.getStyledTextSegments(I):[]}catch(p){h(e.id,"styledTextSegments",String(p&&p.message||p))}}let x=new Set(["fills","textDecoration","hyperlink","listOptions","indentationLevel","paragraphSpacing","paragraphIndent","openTypeFeatures","textStyleId","fillStyleId","fontWeight"]);for(let[d,I]of Object.entries(l)){if(x.has(d)&&!W.includes(d))continue;let p=W.includes(d)?(y=m[0])==null?void 0:y[d]:e[d];if(p!=null){let N=I(p);N!==void 0&&(t[(O=Y[d])!=null?O:d]=N)}}m.length&&(t.styledTextSegments=m.map(d=>{let I={start:d.start,end:d.end};for(let p of W){if(d[p]===void 0||d[p]===null)continue;let N=l[p](d[p]);N!==void 0&&(I[p]=N)}for(let[p,N]of Object.entries(d))p==="start"||p==="end"||p==="characters"||p in I||N===void 0||N===null||(I[p]=l[p]?l[p](N):N);return I})),e.textAlignHorizontal&&(t.textAlignHorizontal=e.textAlignHorizontal),e.textAlignVertical&&(t.textAlignVertical=e.textAlignVertical),e.textAutoResize&&(t.textAutoResize=e.textAutoResize)}if(e.type==="VECTOR"||e.type==="BOOLEAN_OPERATION"){let s;try{s=e.vectorPaths}catch(l){h(e.id,"vectorPaths",String(l&&l.message||l))}if(Array.isArray(s)&&s.length>0&&(t.fillGeometry=ke(s)),e.type==="VECTOR")try{e.vectorNetwork&&Array.isArray(e.vectorNetwork.vertices)&&(t.vectorNetwork=e.vectorNetwork)}catch(l){h(e.id,"vectorNetwork",String(l&&l.message||l))}e.type==="BOOLEAN_OPERATION"&&e.booleanOperation&&(t.booleanOperation=e.booleanOperation,b.has(e.booleanOperation)||h(e.id,"booleanOperation","unsupported booleanOperation",e.booleanOperation))}if(!t.fillGeometry)try{Array.isArray(e.fillGeometry)&&e.fillGeometry.length>0&&(t.fillGeometry=ke(e.fillGeometry))}catch(s){h(e.id,"fillGeometry",String(s&&s.message||s))}try{Array.isArray(e.strokeGeometry)&&e.strokeGeometry.length>0&&(t.strokeGeometry=ke(e.strokeGeometry))}catch(s){h(e.id,"strokeGeometry",String(s&&s.message||s))}for(let s of St)try{let l=e[s];l!=null&&l!==!1&&l!==""&&(!Array.isArray(l)||l.length>0)&&h(e.id,s,"unhandled Figma property",l)}catch(l){h(e.id,s,String(l&&l.message||l))}for(let s of Object.keys(e))if(!mt.has(s))try{let l=e[s];if(typeof l=="function"||l===void 0||l===null||l===!1||l===""||Array.isArray(l)&&l.length===0)continue;h(e.id,s,"unhandled node key",typeof l=="object"?"[object]":l)}catch(l){h(e.id,s,String(l&&l.message||l))}return i.length&&(t.mixedFields=[...new Set(i)]),t},vt={fills:["fillPaints","mixedFields"],strokes:["strokePaints","mixedFields"],backgrounds:["backgrounds"],strokeWeight:["strokeWeight","borderStrokeWeightsIndependent","borderTopWeight","borderBottomWeight","borderLeftWeight","borderRightWeight"],strokeTopWeight:["borderStrokeWeightsIndependent","borderTopWeight"],stokeTopWeight:["borderStrokeWeightsIndependent","borderTopWeight"],strokeBottomWeight:["borderStrokeWeightsIndependent","borderBottomWeight"],strokeLeftWeight:["borderStrokeWeightsIndependent","borderLeftWeight"],strokeRightWeight:["borderStrokeWeightsIndependent","borderRightWeight"],strokeMiterLimit:["strokeMiterAngle"],cornerRadius:["cornerRadius","rectangleCornerRadiiIndependent","rectangleTopLeftCornerRadius","rectangleTopRightCornerRadius","rectangleBottomLeftCornerRadius","rectangleBottomRightCornerRadius"],topLeftRadius:["rectangleCornerRadiiIndependent","rectangleTopLeftCornerRadius"],topRightRadius:["rectangleCornerRadiiIndependent","rectangleTopRightCornerRadius"],bottomLeftRadius:["rectangleCornerRadiiIndependent","rectangleBottomLeftCornerRadius"],bottomRightRadius:["rectangleCornerRadiiIndependent","rectangleBottomRightCornerRadius"],width:["size"],height:["size"],x:["transform"],y:["transform"],rotation:["transform"],relativeTransform:["transform"],constraints:["horizontalConstraint","verticalConstraint"],clipsContent:["frameMaskDisabled"],isMask:["mask","maskType"],characters:["textData","styledTextSegments"],textData:["textData","styledTextSegments"],styledTextSegments:["styledTextSegments","textData"],openTypeFeatures:["openTypeFeatures","styledTextSegments"],listOptions:["listOptions","styledTextSegments"],indentationLevel:["indentationLevel","styledTextSegments"],vectorPaths:["fillGeometry"],vectorNetwork:["vectorNetwork","fillGeometry"],fillGeometry:["fillGeometry"],strokeGeometry:["strokeGeometry"],layoutMode:["layoutMode","stackMode"],itemSpacing:["itemSpacing","stackSpacing"],primaryAxisAlignItems:["primaryAxisAlignItems","stackPrimaryAlignItems"],counterAxisAlignItems:["counterAxisAlignItems","stackCounterAlignItems"],primaryAxisSizingMode:["primaryAxisSizingMode","stackPrimarySizing"],counterAxisSizingMode:["counterAxisSizingMode","stackCounterSizing"],paddingLeft:["paddingLeft","stackHorizontalPadding"],paddingTop:["paddingTop","stackVerticalPadding"],paddingRight:["paddingRight","stackPaddingRight"],paddingBottom:["paddingBottom","stackPaddingBottom"],fillStyleId:["fillStyleId","mixedFields"],strokeStyleId:["strokeStyleId","mixedFields"],effectStyleId:["effectStyleId","mixedFields"],textStyleId:["textStyleId","mixedFields"]},tt=(e,t)=>{var a,u;if(!e||!t)return!1;let i=(a=e.children)!=null?a:[],o=(u=t.children)!=null?u:[];if(i.length!==o.length)return!0;for(let S=0;S<i.length;S+=1)if(i[S].type!=="INSTANCE"&&tt(i[S],o[S]))return!0;return!1},it=(e,t)=>{var u,S;let i=(u=e.children)!=null?u:[],o=(S=t.children)!=null?S:[];i.length!==o.length&&h(t.id,"overrideKey","instance and master differ in child count",{master:i.length,instance:o.length});let a=Math.min(i.length,o.length);for(let g=0;g<a;g+=1){let y=i[g],O=o[g].id.split(";").pop();!y.overrideKey&&O!==y.id&&(y.overrideKey=ce(O)),y.type!=="INSTANCE"&&it(y,o[g])}},ot=async(e,t)=>{var i,o;if(!E.has(e.id)){F+=te(e);let a=await oe(e,!0);E.set(e.id,a),z.set(e.id,e)}if(t&&!V.has(e.id)){let a=E.get(e.id);it(a,t),((i=a.children)!=null?i:[]).length===((o=t.children)!=null?o:[]).length&&V.add(e.id)}},Lt=async(e,t)=>{var s,l,Y,W;let i=Array.isArray(e.overrides),o=new Map;for(let{id:m,overriddenFields:x}of(s=e.overrides)!=null?s:[]){let d=Array.isArray(x)?x:[];d.some(I=>I==="vectorNetwork"||I==="vectorPaths")&&h(m,"overrides","vector geometry override captured without full network diff"),o.set(m,d)}let a=t?E.get(t.id):null,u=new Map,S=m=>{var x;if(m){m.id&&u.set(m.id,m),m.overrideKey&&u.set(`${m.overrideKey.sessionID}:${m.overrideKey.localID}`,m);for(let d of(x=m.children)!=null?x:[])S(d)}};S(a);let g=[],y=[],O=e.id.split(";").length;for(let m of e.findAll(()=>!0)){await de();let x=null;if(m.type==="INSTANCE"){try{x=await m.getMainComponentAsync()}catch(M){h(m.id,"mainComponent",String(M&&M.message||M))}x?(await ot(x,m),S(E.get(x.id))):h(m.id,"mainComponent","nested instance has no main component")}let d=m.id.split(";").pop(),I=u.get(d),p=i&&(l=o.get(m.id))!=null?l:null,N=!!(m.type==="INSTANCE"&&x&&(p!=null&&p.includes("mainComponent")||p!=null&&p.includes("overriddenSymbolID")||I!=null&&I.componentId&&I.componentId!==x.id)),Oe={guids:m.id.split(";").slice(O).map(ce)},ne=et(m),G={guidPath:Oe};if(i){if(p!=null&&p.length||N){for(let w of p!=null?p:[])if(!(w==="mainComponent"||w==="overriddenSymbolID"))for(let U of(Y=vt[w])!=null?Y:[w])ne[U]!==void 0&&(G[U]=ne[U]);N&&(G.overriddenSymbolID=ce(x.id)),Object.keys(G).length>1&&g.push(G)}let M=N&&x&&(W=E.get(x.id))!=null?W:I;if(M&&Oe.guids.length){let w={guidPath:Oe};for(let[U,me]of Object.entries(ne))U==="fillGeometry"&&(!Array.isArray(me)||!me.length)||Object.prototype.hasOwnProperty.call(G,U)||JSON.stringify(me)!==JSON.stringify(M[U])&&(w[U]=me);Object.keys(w).length>1&&y.push(w)}}else{if(I)for(let[M,w]of Object.entries(ne))M==="fillGeometry"&&(!Array.isArray(w)||!w.length)||JSON.stringify(w)!==JSON.stringify(I[M])&&(G[M]=w);else for(let[M,w]of Object.entries(ne))M==="fillGeometry"&&(!Array.isArray(w)||!w.length)||(G[M]=w);N&&(G.overriddenSymbolID=ce(x.id)),Object.keys(G).length>1&&g.push(G)}}return{ov:g,derived:y}},_t=async(e,t)=>{var o;if(e.type==="COMPONENT"&&E.has(e.id))return t||D.add(e.id),E.get(e.id);let i={id:e.id,...et(e)};if(t||D.add(e.id),e.type==="COMPONENT"&&(e.key&&(i.componentKey=e.key),((o=e.parent)==null?void 0:o.type)==="COMPONENT_SET"&&ie.set(e.id,{id:e.parent.id,name:e.parent.name,key:e.parent.key}),E.set(e.id,i),z.set(e.id,e)),e.type==="COMPONENT_SET"&&e.key&&(i.componentKey=e.key),e.type==="INSTANCE"){Array.isArray(e.overrides)&&e.overrides.length>0&&(i.overrides=e.overrides.map(({id:y,overriddenFields:O})=>({id:y,overriddenFields:[...O!=null?O:[]]})));let a=null;try{a=await e.getMainComponentAsync()}catch(y){h(e.id,"mainComponent",String(y&&y.message||y))}if(!a){if(i.componentExternal=!0,h(e.id,"mainComponent","instance has no main component"),Array.isArray(e.children)&&e.children.length){i.children=[];for(let y of e.children)i.children.push(await oe(y,t))}return i}i.componentId=a.id,await ot(a,e);let{ov:u,derived:S}=await Lt(e,a),g={};if(u.length&&(g.symbolOverrides=u),typeof i.uniformScaleFactor=="number"&&(g.uniformScaleFactor=i.uniformScaleFactor),Object.keys(g).length&&(i.symbolData=g),S.length&&(i.derivedSymbolData=S),tt(E.get(a.id),e)&&Array.isArray(e.children)&&e.children.length){F+=e.children.reduce((y,O)=>y+te(O),0),i.children=[];for(let y of e.children)i.children.push(await oe(y,t))}else await Pt(e,a);return i}if(Ze(e),Array.isArray(e.children)&&e.children.length){i.children=[];for(let a of e.children)i.children.push(await oe(a,t))}return i},oe=async(e,t)=>{let i=await _t(e,t);return L+=1,t||(P+=1),C(),await de(),i},re=[],be=[];if(_e){let e=null,t=(st=n.currentPage)==null?void 0:st.id,i=t?[...r.filter(o=>o.id===t),...r.filter(o=>o.id!==t)]:r;for(let o of i){for(let a of(at=o.roots)!=null?at:[])if(a&&a.visible!==!1&&typeof a.exportAsync=="function"&&Number.isFinite(a.width)&&Number.isFinite(a.height)&&a.width>0&&a.height>0){e=a;break}if(e)break}if(e)try{let o=Math.max(1,Math.min(560,Math.round(e.width*2))),a=await e.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:o}});_e(n.base64Encode(a),e.width,e.height),await de()}catch(o){}}le("scan",0);for(let e=0;e<r.length;e+=1){let t=r[e],i=Ie(t.roots),o=[];for(let a of i)o.push(await oe(a,!1));be.push({id:t.id,type:"CANVAS",name:t.name,children:o}),re.push(...i)}let pe=Object.keys(A).length,ue=$.length,rt=new Set(re.map(e=>e.id)),Re=new Set;if(c){for(let e of z.keys())rt.has(e)||Re.add(e);for(let e of re)typeof e.exportAsync=="function"&&Re.add(e.id)}let he=Re.size;_=0,Be=ae*pe+ue+he,F+=pe,pe>0&&le("images",pe);for(let e of Object.keys(A)){let t=n.getImageByHash(e);if(!t){h(e,"image.bytes","getImageByHash returned null"),delete A[e],_+=ae,L+=1,P+=1,C();continue}let i;try{i=await t.getBytesAsync()}catch(o){h(e,"image.bytes",String(o&&o.message||o)),delete A[e],_+=ae,L+=1,P+=1,C();continue}A[e]=`images/${e}${kt(i)}`,q(A[e],n.base64Encode(i)),_+=ae,L+=1,P+=1,C()}let nt={};F+=ue,ue>0&&le("rasters",ue);for(let e of $){let t=(dt=e.node)!=null?dt:e,i=(lt=e.key)!=null?lt:t.id,o=(ct=t.name)!=null?ct:"",a;try{a=await t.exportAsync({format:"PNG",constraint:{type:"SCALE",value:2}})}catch(S){h(i,"raster",String(S&&S.message||S)),_+=1,L+=1,P+=1,C(o);continue}let u=`rasters/${i.replace(/[:;]/g,"-")}.png`;q(u,n.base64Encode(a)),nt[i]=u,_+=1,L+=1,P+=1,C(o)}let xe={};if(c){let e=new Set;F+=he,he>0&&le("previews",he);for(let[t,i]of z){if(rt.has(t)||e.has(t))continue;e.add(t);let o;try{o=await i.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(480,Math.round(i.width)))}})}catch(u){h(t,"preview",String(u&&u.message||u)),_+=1,L+=1,P+=1,C((ft=i.name)!=null?ft:"");continue}let a=`previews/${t.replace(/[:;]/g,"-")}.png`;q(a,n.base64Encode(o)),xe[t]=a,_+=1,L+=1,P+=1,C((gt=i.name)!=null?gt:"")}for(let t of re){if(e.has(t.id)||typeof t.exportAsync!="function")continue;e.add(t.id);let i;try{i=await t.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(1920,Math.round(t.width)))}})}catch(a){h(t.id,"preview",String(a&&a.message||a)),_+=1,L+=1,P+=1,C((pt=t.name)!=null?pt:"");continue}let o=`previews/${t.id.replace(/[:;]/g,"-")}.png`;q(o,n.base64Encode(i)),xe[t.id]=o,_+=1,L+=1,P+=1,C((ut=t.name)!=null?ut:"")}}let Dt=[...E.values()].filter(e=>!D.has(e.id)),ye=[],Ee=new Map;for(let e of Dt){let t=ie.get(e.id);if(!t){ye.push(e);continue}if(!Ee.has(t.id)){let i={id:t.id,type:"COMPONENT_SET",name:t.name,...t.key?{componentKey:t.key}:{},children:[]};Ee.set(t.id,i),ye.push(i)}Ee.get(t.id).children.push(e)}return ye.length&&be.push({id:"0:dependencies",type:"CANVAS",name:"Internal Only Canvas",internalOnly:!0,children:ye}),{children:be,images:A,rasters:nt,previews:xe,imageFiles:R,unsupported:X,masterIds:[...E.keys()],selection:re.map(e=>e.id)}},He=(r,c)=>{var A;return{name:`${H!=null?H:"Document"} (plugin export)`,document:{id:"0:0",type:"DOCUMENT",name:H!=null?H:"Document",children:r.children},images:r.images,...Object.keys(r.rasters).length?{rasters:r.rasters}:{},...(A=r.unsupported)!=null&&A.length?{unsupported:r.unsupported}:{},_origin:{kind:"plugin",fileKey:ee,fileKeySource:Pe,capturedAt:new Date().toISOString(),...Object.keys(Q).length?{metaErrors:Q}:{},editorType:Me,rootName:H,scope:c.scope,selection:r.selection,masters:r.masterIds,previews:r.previews,...c.pages?{pages:c.pages}:{}},...r.imageFiles.length?{_imageFiles:r.imageFiles}:{}}},B=(je=globalThis.__rtPayload)!=null?je:{};if(!ee&&typeof B.fileKey=="string"&&B.fileKey&&(ee=B.fileKey,Pe="link"),B.scope==="document"){let r=[...n.root.children],c=[];for(let R of r)R!==n.currentPage&&await R.loadAsync(),c.push({id:R.id,name:R.name,roots:[...R.children]});F=c.reduce((R,E)=>R+E.roots.reduce((z,V)=>z+te(V),0),0),C();let A=await ze(c,!1);return He(A,{scope:"document",pages:c.map(R=>({id:R.id,name:R.name}))})}let bt=(Xe=B.nodeIds)!=null?Xe:B.nodeId?[B.nodeId]:[],Te=[];for(let r of bt){let c=await n.getNodeByIdAsync(r);if(!c)throw new Error(`export-doc: nodeId ${r} not found`);Te.push(c)}let fe=[...n.currentPage.selection],J,Z;if(Te.length)J=Te,Z="nodeIds";else if(B.scope==="selection"){if(!fe.length)throw new Error("export-doc: scope is selection but nothing is selected");J=fe,Z="selection"}else B.scope==="page"?(J=[],Z="page"):(J=fe,Z=fe.length?"selection":"page");let Fe=J.length?J:[...n.currentPage.children];F=Fe.reduce((r,c)=>r+te(c),0),C();let Rt={id:n.currentPage.id,name:n.currentPage.name,roots:Fe},xt=await ze([Rt],Z!=="page");return He(xt,{scope:Z})};var Wt=227,yt=500;figma.showUI(`<!doctype html>\r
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
  .stage::after {\r
    content: "";\r
    position: absolute;\r
    left: 0;\r
    right: 0;\r
    bottom: 0;\r
    height: 4px;\r
    background: var(--hairline);\r
    pointer-events: none;\r
  }\r
  .curtain-bar {\r
    position: absolute;\r
    left: 0;\r
    bottom: 0;\r
    z-index: 1;\r
    height: 4px;\r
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
`,{width:se.width,height:Se,title:"Figma Unity Roundtrip",themeColors:!0});var we=(n,T)=>{let f=String(T&&T.message||T);console.error(`[plugin:${n}] ${f}`);try{figma.ui.postMessage({type:"notify",error:`${n}: ${f}`})}catch(b){console.error(`[plugin:${n}:postMessage] ${String(b&&b.message||b)}`)}},Ce=()=>{try{figma.ui.postMessage({type:"selection",nodes:figma.currentPage.selection.slice(0,yt).map(n=>({id:n.id,name:n.name,page:figma.currentPage.name}))})}catch(n){we("selection",n)}};figma.on("selectionchange",Ce);figma.on("currentpagechange",Ce);globalThis.__rtOnImage=(n,T)=>{figma.ui.postMessage({type:"image",path:n,b64:T})};var ht=0,Ne=null;globalThis.__rtOnProgress=(n,T,f)=>{let b=Date.now(),k=f&&f.phase?f.phase:null;!(k!==Ne)&&n!==T&&b-ht<60||(ht=b,Ne=k,figma.ui.postMessage({type:"progress",done:f?f.done:n,total:f?f.total:T,...k?{phase:k}:{},...f&&typeof f.weightDone=="number"?{weightDone:f.weightDone}:{},...f&&typeof f.weightTotal=="number"?{weightTotal:f.weightTotal}:{}}))};globalThis.__rtOnSnapshot=(n,T,f)=>{try{figma.ui.postMessage({type:"snapshot",b64:n,width:T,height:f})}catch(b){}};figma.ui.onmessage=async n=>{if(!n)return;if(n.type==="resolve-nodes"){let f=[];for(let b of(n.nodeIds||[]).slice(0,yt))try{let k=await figma.getNodeByIdAsync(b);if(!k)continue;let v=k;for(;v&&v.type!=="PAGE";)v=v.parent;f.push({id:k.id,name:k.name,page:v?v.name:""})}catch(k){we(`resolve-nodes(${b})`,k)}figma.ui.postMessage({type:"resolved-nodes",nodes:f});return}if(n.type==="resize"){let f=Math.max(Se,Math.min(Wt,Math.round(n.height)||Se));figma.ui.resize(se.width,f);return}if(n.type==="notify"){try{n.error?figma.notify(String(n.error),{error:!0,timeout:8e3}):figma.notify(String(n.text||""))}catch(f){console.error(`[plugin:notify] ${String(f&&f.message||f)}`)}return}if(n.type!=="export")return;let T={};if(n.nodeIds&&n.nodeIds.length){let f=[],b=[];for(let k of new Set(n.nodeIds))try{await figma.getNodeByIdAsync(k)?f.push(k):b.push(k)}catch(v){b.push(k),we(`export-check(${k})`,v)}if(!f.length){figma.ui.postMessage({type:"doc",ok:!1,error:"Every collected node has been deleted; nothing to export."});return}b.length&&figma.ui.postMessage({type:"notify",text:`Skipped ${b.length} deleted node(s): ${b.join(", ")}`}),T.nodeIds=f}typeof n.fileKey=="string"&&n.fileKey&&(T.fileKey=n.fileKey),(n.scope==="document"||n.scope==="page"||n.scope==="selection")&&(T.scope=n.scope),globalThis.__rtPayload=Object.keys(T).length?T:void 0,Ne=null,await new Promise(f=>setTimeout(f,16));try{let f=await globalThis.__rtJob(figma);figma.ui.postMessage({type:"doc",ok:!0,value:f})}catch(f){figma.ui.postMessage({type:"doc",ok:!1,error:String(f&&f.stack||f)})}};Ce();})();
