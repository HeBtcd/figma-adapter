(()=>{var ei=new Set(["document","page","selection"]);function ti(n){return!!n&&typeof n=="object"&&!Array.isArray(n)}function Rt(n,s){if(!(n.runId===void 0||n.runId===null)){if(typeof n.runId!="number"||!Number.isFinite(n.runId))throw new TypeError(`${s}: runId must be a finite number`);return n.runId}}function Nt(n,s){if(!Array.isArray(n))throw new TypeError(`${s}: expected string[]`);for(let x=0;x<n.length;x+=1)if(typeof n[x]!="string")throw new TypeError(`${s}[${x}]: expected string`);return n}function wt(n){if(n==null)return null;if(!ti(n)||typeof n.type!="string")throw new TypeError("UiToHostMessage: expected object with string type");switch(n.type){case"cancel":{let s=Rt(n,"cancel");return s!==void 0?{type:"cancel",runId:s}:{type:"cancel"}}case"focus-node":{if(typeof n.id!="string"||n.id.length===0)throw new TypeError("focus-node: id must be a non-empty string");return{type:"focus-node",id:n.id}}case"resolve-nodes":return{type:"resolve-nodes",nodeIds:Nt(n.nodeIds,"resolve-nodes.nodeIds")};case"resize":{if(typeof n.height!="number"||!Number.isFinite(n.height))throw new TypeError("resize: height must be a finite number");return{type:"resize",height:n.height}}case"notify":{if(n.text!==void 0&&typeof n.text!="string")throw new TypeError("notify: text must be a string");if(n.error!==void 0&&typeof n.error!="string")throw new TypeError("notify: error must be a string");if(typeof n.text!="string"&&typeof n.error!="string")throw new TypeError("notify: text or error string is required");let s={type:"notify"};return typeof n.text=="string"&&(s.text=n.text),typeof n.error=="string"&&(s.error=n.error),s}case"export":{let s=Rt(n,"export"),x={type:"export"};if(s!==void 0&&(x.runId=s),n.nodeIds!==void 0&&(x.nodeIds=Nt(n.nodeIds,"export.nodeIds")),n.fileKey!==void 0&&n.fileKey!==null){if(typeof n.fileKey!="string")throw new TypeError("export: fileKey must be string or null");x.fileKey=n.fileKey}else n.fileKey===null&&(x.fileKey=null);if(n.scope!==void 0){if(typeof n.scope!="string"||!ei.has(n.scope))throw new TypeError("export: scope must be document, page, or selection");x.scope=n.scope}return x}default:throw new TypeError(`UiToHostMessage: unknown type ${JSON.stringify(n.type)}`)}}var Q={width:280,pad:12,btn:28},Ae=Q.pad*2+Q.btn;var we=32,ui=(we-Q.btn)/2,ii=5,oi=we/2,ni=ii*we+oi,je=4,Ne=8,ri=12,pi=ri-je;var gi=je+Ne,yi=Q.width-Q.pad*2,si=160,Ot=Ae+Math.max(si+Ne,ni+je*2+Ne+we+Ne);async function Oe(n,s,x){let W=new Array(n.length),D=0,K=async()=>{for(;D<n.length;){let V=D;D+=1,W[V]=await x(n[V],V)}};return await Promise.all(Array.from({length:Math.min(s,Math.max(1,n.length))},()=>K())),W}async function Ct(n,s={}){var rt,st,at,dt,ct,lt;let x={RECTANGLE:"ROUNDED_RECTANGLE",COMPONENT:"SYMBOL",COMPONENT_SET:"COMPONENT_SET",INSTANCE:"INSTANCE",FRAME:"FRAME",GROUP:"GROUP",TEXT:"TEXT",VECTOR:"VECTOR",ELLIPSE:"ELLIPSE",LINE:"LINE",BOOLEAN_OPERATION:"BOOLEAN_OPERATION",SECTION:"SECTION",SLICE:"SLICE",STAR:"STAR",POLYGON:"REGULAR_POLYGON",SLOT:"SLOT",TEXT_PATH:"TEXT_PATH",TRANSFORM_GROUP:"TRANSFORM",TABLE:"TABLE",TABLE_CELL:"TABLE_CELL",CONNECTOR:"CONNECTOR",STICKY:"STICKY",SHAPE_WITH_TEXT:"SHAPE_WITH_TEXT",WIDGET:"WIDGET",CODE_BLOCK:"CODE_BLOCK",MEDIA:"MEDIA",STAMP:"STAMP",HIGHLIGHT:"HIGHLIGHT",WASHI_TAPE:"WASHI_TAPE",SLIDE:"SLIDE",SLIDE_ROW:"SLIDE_ROW",SLIDE_GRID:"SLIDE_GRID",MODULE:"MODULE",CODE_INSTANCE:"CODE_INSTANCE",REPEATER:"REPEATER",CMS_RICH_TEXT:"CMS_RICH_TEXT"},W=new Set(["UNION","INTERSECT","SUBTRACT","EXCLUDE"]),D=new Set(["DROP_SHADOW","INNER_SHADOW","LAYER_BLUR","BACKGROUND_BLUR"]),K=new Set(["SOLID","IMAGE","GRADIENT_LINEAR","GRADIENT_RADIAL","GRADIENT_ANGULAR","GRADIENT_DIAMOND"]),V=new Set(["id","type","name","parent","children","removed","visible","locked","opacity","blendMode","width","height","x","y","rotation","relativeTransform","absoluteTransform","absoluteBoundingBox","absoluteRenderBounds","fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","strokeMiterLimit","dashPattern","effects","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","constraints","clipsContent","isMask","maskType","layoutPositioning","layoutGrow","layoutAlign","layoutSizingHorizontal","layoutSizingVertical","minWidth","maxWidth","minHeight","maxHeight","overflowDirection","layoutMode","itemSpacing","layoutWrap","counterAxisSpacing","counterAxisAlignContent","primaryAxisAlignItems","counterAxisAlignItems","primaryAxisSizingMode","counterAxisSizingMode","paddingLeft","paddingTop","paddingBottom","paddingRight","itemReverseZIndex","strokesIncludedInLayout","layoutGrids","guides","backgrounds","boundVariables","fillStyleId","strokeStyleId","effectStyleId","textStyleId","reactions","exportSettings","description","arcData","pointCount","innerRadius","componentPropertyDefinitions","componentPropertyReferences","componentProperties","characters","paragraphIndent","paragraphSpacing","textDecoration","fontName","fontSize","letterSpacing","lineHeight","textCase","textAlignHorizontal","textAlignVertical","textAutoResize","textTruncation","maxLines","hyperlink","leadingTrim","listSpacing","vectorPaths","vectorNetwork","fillGeometry","strokeGeometry","booleanOperation","mainComponent","overrides","key","gridColumnCount","gridRowCount","gridColumnGap","gridRowGap","gridColumnAnchorIndex","gridRowAnchorIndex","gridColumnSpan","gridRowSpan","uniformScaleFactor","scaleFactor","overrideStash","detachedSymbolId","detachedInfo","propsAreBubbled","exposedInstances","nestedInstanceResizeEnabled","openTypeFeatures","listOptions","indentationLevel","fontWeight","isAsset","isExposedInstance","variantProperties","handleMirroring","annotations","overlayPositionType","overlayBackground","overlayBackgroundInteraction","connectorStart","connectorEnd","connectorLineType","connectorStartStrokeCap","connectorEndStrokeCap","text","textBackground"]),Ie=["constrainProportions","devStatus","playbackSettings"],_=a=>String(a&&a.message||a),T=(rt=s==null?void 0:s.payload)!=null?rt:{},ce=!!(s!=null&&s.disableRaster||T!=null&&T.disableRaster),S=!!(s!=null&&s.disableImages||T!=null&&T.disableImages),m=!!(s!=null&&s.includeAbsoluteBounds||T!=null&&T.includeAbsoluteBounds),O=!!(s!=null&&s.expandInstances||T!=null&&T.expandInstances),v=Array.isArray(s==null?void 0:s.pluginNamespaces)?s.pluginNamespaces.filter(a=>typeof a=="string"&&a.length>0):Array.isArray(T==null?void 0:T.pluginNamespaces)?T.pluginNamespaces.filter(a=>typeof a=="string"&&a.length>0):[],G={},H=null,le=null,X=null;try{H=(st=n.fileKey)!=null?st:null}catch(a){G.fileKey=_(a)}try{le=(at=n.editorType)!=null?at:null}catch(a){G.editorType=_(a)}try{X=(ct=(dt=n.root)==null?void 0:dt.name)!=null?ct:null}catch(a){G.rootName=_(a)}let Xe=H?"plugin":"none",Ye=typeof(s==null?void 0:s.onProgress)=="function"?s.onProgress:null,Je=typeof(s==null?void 0:s.onImage)=="function"?s.onImage:null,Ze=typeof(s==null?void 0:s.onSnapshot)=="function"?s.onSnapshot:null,qe=typeof(s==null?void 0:s.isCancelled)=="function"?s.isCancelled:null,Y=()=>{if(qe&&qe()){let a=new Error("Export cancelled");throw a.cancelled=!0,a}},Pt=12,Qe=Date.now(),Pe=async()=>{Y(),!(typeof setTimeout!="function"||Date.now()-Qe<Pt)&&(await new Promise(h=>setTimeout(h,0)),Y(),Qe=Date.now())},et="scan",oe=0,tt=0,fe=0,it=0,ue=(a="")=>{Ye&&Ye({phase:et,done:oe,total:tt,weightDone:fe,weightTotal:it,...a?{label:a}:{}})},Se=(a,h=0)=>{et=a,oe=0,tt=h,ue()},vt=(a,h,R)=>{Je?Je(h,R):a.push({path:h,b64:R})},ve=(a,h)=>{var R;return a?{r:a.r,g:a.g,b:a.b,a:(R=h!=null?h:a.a)!=null?R:1}:void 0},Dt=(a,h)=>{let[[R,P,L],[pe,ge,te]]=a,$=R*ge-P*pe;if(!Number.isFinite($)||Math.abs($)<1e-12)return null;let ie=ge/$,J=-P/$,U=-pe/$,Z=R/$,xe=-(ie*L+J*te),ye=-(U*L+Z*te);return[[ie*h[0][0]+J*h[1][0],ie*h[0][1]+J*h[1][1],ie*h[0][2]+J*h[1][2]+xe],[U*h[0][0]+Z*h[1][0],U*h[0][1]+Z*h[1][1],U*h[0][2]+Z*h[1][2]+ye]]},Te=a=>{let[h,R]=a.replace(/^I/,"").split(":").map(Number);return{sessionID:h,localID:R}},_t=a=>(a==null?void 0:a[0])===137&&(a==null?void 0:a[1])===80?".png":(a==null?void 0:a[0])===255&&(a==null?void 0:a[1])===216?".jpg":(a==null?void 0:a[0])===71&&(a==null?void 0:a[1])===73?".gif":(a==null?void 0:a[0])===82&&(a==null?void 0:a[1])===73?".webp":".png",ot=async(a,h)=>{let R={},P=[],L=new Map,pe=new WeakMap,ge=(e,t)=>{let i=pe.get(e);return i||(i=new Map,pe.set(e,i)),i.has(t)||i.set(t,JSON.stringify(e[t])),i.get(t)},te=new Map,$=new Set,ie=new Map,J=new Set,U=[],Z=new Set,xe=new Set,ye=[],_e=(e,t)=>{xe.has(e)||(xe.add(e),vt(P,e,t))},ft=e=>{let t=[],i=new Set;for(let r of e!=null?e:[])!r||!r.id||i.has(r.id)||(i.add(r.id),t.push(r));return t.filter(r=>{let f=new Set([r.id]),c=r.parent;for(;c&&c.id&&!f.has(c.id);){if(i.has(c.id))return!1;f.add(c.id),c=c.parent}return!0})},g=(e,t,i,r)=>{let f={id:e,member:t,reason:i};r!==void 0&&(f.detail=r),ye.push(f)},ut=(e,t,i)=>{var f;let r=(f=e==null?void 0:e.unit)!=null?f:e==null?void 0:e.units;if(r==="AUTO")return{units:"AUTO"};if(r==="PIXELS"||r==="PERCENT")return{value:e.value,units:r};g(t,i,"unknown NumberUnits variant",e)},Ht=(e,t)=>(e!=null?e:[]).map(i=>{if(!i||typeof i!="object")return i;D.has(i.type)||g(t,"effects","unsupported effect type",i.type);let r={type:i.type,visible:i.visible!==!1};return i.blendMode!==void 0&&(r.blendMode=i.blendMode),i.color&&(r.color=ve(i.color)),i.offset&&(r.offset={x:i.offset.x,y:i.offset.y}),i.radius!==void 0&&(r.radius=i.radius),i.spread!==void 0&&(r.spread=i.spread),typeof i.showShadowBehindNode=="boolean"&&(r.showShadowBehindNode=i.showShadowBehindNode),r}),zt=new Set(["VECTOR","ELLIPSE","STAR","POLYGON","LINE","BOOLEAN_OPERATION"]),Ft=e=>Array.isArray(e.fills)&&e.fills.some(t=>t&&t.visible!==!1&&t.type),Kt=e=>e.cornerRadius===n.mixed?[e.topLeftRadius,e.topRightRadius,e.bottomLeftRadius,e.bottomRightRadius]:[e.cornerRadius],pt=e=>ce?!1:zt.has(e.type)?!0:["RECTANGLE","FRAME"].includes(e.type)?Ft(e)&&Kt(e).some(t=>typeof t=="number"&&t>0):!1,gt=(e,t=e.id)=>{var i;if(pt(e)&&!Z.has(t)){if(((i=e.children)!=null?i:[]).length>0&&e.type!=="BOOLEAN_OPERATION"){g(e.id,"raster","container has children; skipped read-only raster to avoid document mutation");return}Z.add(t),U.push(t===e.id?e:{node:e,key:t})}},$t=["fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","dashPattern","opacity","blendMode","effects","rotation","width","height","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","booleanOperation","arcData","pointCount","innerRadius","vectorPaths"],yt=e=>{let t={width:e.width,height:e.height};for(let i of $t)try{i in e&&(t[i]=e[i]===n.mixed?"mixed":e[i])}catch(r){g(e.id,`look.${i}`,_(r)),t[i]="__throws__"}return JSON.stringify(t)},ht=new WeakMap,Ut=(e,t)=>{var r;if(!e)return null;let i=ht.get(e);if(!i){i=new Map;let f=c=>{var y;for(let u of(y=c.children)!=null?y:[])u!=null&&u.id&&i.set(u.id,u),f(u)};f(e),ht.set(e,i)}return(r=i.get(t))!=null?r:null},jt=async(e,t)=>{if(ce||!t)return;let i=async(r,f)=>{var c,y;for(let u of(c=r.children)!=null?c:[]){if(await Pe(),u.type==="INSTANCE"){let p=null;try{p=await u.getMainComponentAsync()}catch(A){g(u.id,"mainComponent",_(A))}p&&await i(u,p);continue}if(pt(u)){if(((y=u.children)!=null?y:[]).length>0&&u.type!=="BOOLEAN_OPERATION")g(u.id,"raster","container has children; skipped read-only raster to avoid document mutation");else if(!Z.has(u.id)){let p=u.id.split(";").pop(),A=f?Ut(f,p):null;(!A||yt(u)!==yt(A))&&gt(u,u.id)}}u.type!=="BOOLEAN_OPERATION"&&Array.isArray(u.children)&&u.children.length&&await i(u,f)}};await i(e,t)},Ee=(e,t)=>{if(!e||!e.type)return e;K.has(e.type)||g(t,"paints","unsupported paint type",e.type);let i={type:e.type};if(e.visible!==void 0&&(i.visible=e.visible),e.opacity!==void 0&&(i.opacity=e.opacity),e.blendMode!==void 0&&(i.blendMode=e.blendMode),e.type==="SOLID")return i.color=ve(e.color),i;if(e.type==="IMAGE"){let r=e.imageHash;return r&&(i.image={hash:r},R[r]=`images/${r}.png`),e.scaleMode&&(i.imageScaleMode=e.scaleMode),e.imageTransform&&(i.transform={m00:e.imageTransform[0][0],m01:e.imageTransform[0][1],m02:e.imageTransform[0][2],m10:e.imageTransform[1][0],m11:e.imageTransform[1][1],m12:e.imageTransform[1][2]}),i}return e.gradientStops&&(i.gradientStops=e.gradientStops.map(r=>({position:r.position,color:ve(r.color)}))),e.gradientTransform&&(i.gradientTransform={m00:e.gradientTransform[0][0],m01:e.gradientTransform[0][1],m02:e.gradientTransform[0][2],m10:e.gradientTransform[1][0],m11:e.gradientTransform[1][1],m12:e.gradientTransform[1][2]}),i},Le=e=>e.map(t=>({path:t.data,windingRule:t.windingRule==="ODD"?"EVENODD":"NONZERO",...t.overrideID!==void 0?{overrideID:t.overrideID}:{}})),B=e=>e&&Number.isFinite(e.x)&&Number.isFinite(e.y)?{x:e.x,y:e.y}:null,mt=e=>{if(!e||typeof e!="object")return null;if(e.mode==="position"&&B(e.position))return{mode:"position",position:B(e.position)};if(e.mode==="node-magnet"&&typeof e.endpointNodeId=="string"&&typeof e.magnet=="string")return{mode:"node-magnet",endpointNodeId:e.endpointNodeId,magnet:e.magnet};if(e.mode==="node-position"&&typeof e.endpointNodeId=="string"&&B(e.position))return{mode:"node-position",endpointNodeId:e.endpointNodeId,position:B(e.position)};if(typeof e.endpointNodeId=="string"&&e.endpointNodeId){if(B(e.position)&&(!e.magnet||e.magnet==="NONE"))return{mode:"node-position",endpointNodeId:e.endpointNodeId,position:B(e.position)};if(typeof e.magnet=="string")return{mode:"node-magnet",endpointNodeId:e.endpointNodeId,magnet:e.magnet};if(B(e.position))return{mode:"node-position",endpointNodeId:e.endpointNodeId,position:B(e.position)}}return B(e.position)?{mode:"position",position:B(e.position)}:null},At=e=>{if(!v.length||typeof(e==null?void 0:e.getSharedPluginDataKeys)!="function"||typeof(e==null?void 0:e.getSharedPluginData)!="function")return null;let t={};for(let i of v){let r;try{r=[...e.getSharedPluginDataKeys(i)].sort()}catch(c){g(e.id,`sharedPluginData.${i}`,_(c));continue}let f={};for(let c of r){let y;try{y=e.getSharedPluginData(i,c)}catch(u){g(e.id,`sharedPluginData.${i}`,_(u));continue}typeof y=="string"&&y!==""&&(f[c]=y)}Object.keys(f).length&&(t[i]=f)}return Object.keys(t).length?t:null},It=e=>{var c,y,u,p,A,E,z,F,j,k;let t={},i=[];if(t.type=(c=x[e.type])!=null?c:e.type,x[e.type]||g(e.id,"type","unsupported node type",e.type),t.name=e.name,"relativeTransform"in e&&e.relativeTransform){let o=e.parent&&"absoluteTransform"in e.parent?e.parent.absoluteTransform:null,d=e.relativeTransform;if(o&&e.absoluteTransform){let C=Dt(o,e.absoluteTransform);C?d=C:g(e.id,"transform","singular parent matrix; used relativeTransform")}t.transform={m00:d[0][0],m01:d[0][1],m02:d[0][2],m10:d[1][0],m11:d[1][1],m12:d[1][2]}}e.width!==void 0&&e.height!==void 0&&(t.size={x:e.width,y:e.height}),e.opacity!==void 0&&(t.opacity=e.opacity),typeof e.blendMode=="string"&&(t.blendMode=e.blendMode),e.visible!==void 0&&(t.visible=e.visible),e.locked&&(t.locked=!0),Array.isArray(e.fills)?t.fillPaints=e.fills.map(o=>Ee(o,e.id)).filter(Boolean):e.fills===n.mixed&&(i.push("fills"),e.type!=="TEXT"&&g(e.id,"fills","mixed fills outside TEXT")),Array.isArray(e.strokes)?t.strokePaints=e.strokes.map(o=>Ee(o,e.id)).filter(Boolean):e.strokes===n.mixed&&(i.push("strokes"),g(e.id,"strokes","mixed strokes")),e.strokeWeight===n.mixed?(i.push("strokeWeight"),t.borderStrokeWeightsIndependent=!0,t.borderTopWeight=e.strokeTopWeight,t.borderBottomWeight=e.strokeBottomWeight,t.borderLeftWeight=e.strokeLeftWeight,t.borderRightWeight=e.strokeRightWeight):e.strokeWeight!==void 0&&(t.strokeWeight=e.strokeWeight),e.strokeAlign===n.mixed?i.push("strokeAlign"):typeof e.strokeAlign=="string"&&(t.strokeAlign=e.strokeAlign),e.strokeJoin===n.mixed?i.push("strokeJoin"):typeof e.strokeJoin=="string"&&(t.strokeJoin=e.strokeJoin),e.strokeCap===n.mixed?i.push("strokeCap"):typeof e.strokeCap=="string"&&(t.strokeCap=e.strokeCap),typeof e.strokeMiterLimit=="number"&&(t.strokeMiterAngle=e.strokeMiterLimit),Array.isArray(e.dashPattern)&&e.dashPattern.length&&(t.dashPattern=e.dashPattern),Array.isArray(e.effects)&&(t.effects=Ht(e.effects,e.id)),e.cornerRadius===n.mixed?(i.push("cornerRadius"),t.rectangleCornerRadiiIndependent=!0):e.cornerRadius!==void 0&&(t.cornerRadius=e.cornerRadius),typeof e.cornerSmoothing=="number"&&e.cornerSmoothing>0&&(t.cornerSmoothing=e.cornerSmoothing);for(let[o,d]of[["topLeftRadius","rectangleTopLeftCornerRadius"],["topRightRadius","rectangleTopRightCornerRadius"],["bottomLeftRadius","rectangleBottomLeftCornerRadius"],["bottomRightRadius","rectangleBottomRightCornerRadius"]])e[o]!==void 0&&(t[d]=e[o]);if(e.constraints&&(t.horizontalConstraint=e.constraints.horizontal,t.verticalConstraint=e.constraints.vertical),"clipsContent"in e&&(t.frameMaskDisabled=e.clipsContent===!1),"isMask"in e&&(t.mask=e.isMask===!0,e.isMask&&e.maskType&&(t.maskType=e.maskType)),typeof e.layoutPositioning=="string"&&(t.layoutPositioning=e.layoutPositioning),typeof e.layoutGrow=="number"&&(t.layoutGrow=e.layoutGrow),typeof e.layoutAlign=="string"&&(t.layoutAlign=e.layoutAlign),typeof e.layoutSizingHorizontal=="string"&&(t.layoutSizingHorizontal=e.layoutSizingHorizontal),typeof e.layoutSizingVertical=="string"&&(t.layoutSizingVertical=e.layoutSizingVertical),typeof e.minWidth=="number"&&(t.minWidth=e.minWidth),typeof e.maxWidth=="number"&&(t.maxWidth=e.maxWidth),typeof e.minHeight=="number"&&(t.minHeight=e.minHeight),typeof e.maxHeight=="number"&&(t.maxHeight=e.maxHeight),typeof e.overflowDirection=="string"&&(t.overflowDirection=e.overflowDirection),"layoutMode"in e&&e.layoutMode&&(t.layoutMode=e.layoutMode,e.layoutMode!=="NONE")){t.stackMode=e.layoutMode,e.itemSpacing!==void 0&&(t.itemSpacing=e.itemSpacing,t.stackSpacing=e.itemSpacing),e.layoutWrap!==void 0&&(t.layoutWrap=e.layoutWrap),e.counterAxisSpacing!==void 0&&e.counterAxisSpacing!==null&&(t.counterAxisSpacing=e.counterAxisSpacing),typeof e.counterAxisAlignContent=="string"&&(t.counterAxisAlignContent=e.counterAxisAlignContent),typeof e.itemReverseZIndex=="boolean"&&(t.itemReverseZIndex=e.itemReverseZIndex),typeof e.strokesIncludedInLayout=="boolean"&&(t.strokesIncludedInLayout=e.strokesIncludedInLayout),e.primaryAxisAlignItems&&(t.primaryAxisAlignItems=e.primaryAxisAlignItems,t.stackPrimaryAlignItems=e.primaryAxisAlignItems),e.counterAxisAlignItems&&(t.counterAxisAlignItems=e.counterAxisAlignItems,t.stackCounterAlignItems=e.counterAxisAlignItems);let o={FIXED:"FIXED",AUTO:"RESIZE_TO_FIT_WITH_IMPLICIT_SIZE"};e.primaryAxisSizingMode&&(t.primaryAxisSizingMode=e.primaryAxisSizingMode,t.stackPrimarySizing=(y=o[e.primaryAxisSizingMode])!=null?y:e.primaryAxisSizingMode),e.counterAxisSizingMode&&(t.counterAxisSizingMode=e.counterAxisSizingMode,t.stackCounterSizing=(u=o[e.counterAxisSizingMode])!=null?u:e.counterAxisSizingMode),e.paddingLeft!==void 0&&(t.paddingLeft=e.paddingLeft,t.stackHorizontalPadding=e.paddingLeft),e.paddingTop!==void 0&&(t.paddingTop=e.paddingTop,t.stackVerticalPadding=e.paddingTop),e.paddingBottom!==void 0&&(t.paddingBottom=e.paddingBottom,t.stackPaddingBottom=e.paddingBottom),e.paddingRight!==void 0&&(t.paddingRight=e.paddingRight,t.stackPaddingRight=e.paddingRight),e.layoutMode==="GRID"&&(typeof e.gridColumnCount=="number"&&(t.gridColumnCount=e.gridColumnCount),typeof e.gridRowCount=="number"&&(t.gridRowCount=e.gridRowCount),typeof e.gridColumnGap=="number"&&(t.gridColumnGap=e.gridColumnGap),typeof e.gridRowGap=="number"&&(t.gridRowGap=e.gridRowGap))}typeof e.gridColumnAnchorIndex=="number"&&(t.gridColumnAnchorIndex=e.gridColumnAnchorIndex),typeof e.gridRowAnchorIndex=="number"&&(t.gridRowAnchorIndex=e.gridRowAnchorIndex),typeof e.gridColumnSpan=="number"&&(t.gridColumnSpan=e.gridColumnSpan),typeof e.gridRowSpan=="number"&&(t.gridRowSpan=e.gridRowSpan),Array.isArray(e.layoutGrids)&&e.layoutGrids.length>0&&(t.layoutGrids=e.layoutGrids),Array.isArray(e.guides)&&e.guides.length>0&&(t.guides=e.guides),Array.isArray(e.backgrounds)&&e.backgrounds.length>0&&(t.backgrounds=e.backgrounds.map(o=>Ee(o,e.id)).filter(Boolean)),e.boundVariables&&Object.keys(e.boundVariables).length>0&&(t.boundVariables=e.boundVariables);for(let o of["fillStyleId","strokeStyleId","effectStyleId","textStyleId"])e[o]===n.mixed?(i.push(o),g(e.id,o,"mixed style id")):typeof e[o]=="string"&&e[o]&&(t[o]=e[o]);Array.isArray(e.reactions)&&e.reactions.length>0&&(t.reactions=e.reactions),Array.isArray(e.exportSettings)&&e.exportSettings.length>0&&(t.exportSettings=e.exportSettings),typeof e.description=="string"&&e.description.length>0&&(t.description=e.description);let r=typeof e.uniformScaleFactor=="number"?e.uniformScaleFactor:typeof e.scaleFactor=="number"?e.scaleFactor:void 0;if(r!==void 0&&(t.uniformScaleFactor=r),e.overrideStash!==void 0&&e.overrideStash!==null&&(t.overrideStash=e.overrideStash),e.detachedSymbolId!==void 0&&e.detachedSymbolId!==null&&(t.detachedSymbolId=e.detachedSymbolId),e.detachedInfo!==void 0&&e.detachedInfo!==null&&(t.detachedInfo=e.detachedInfo),typeof e.propsAreBubbled=="boolean"&&(t.propsAreBubbled=e.propsAreBubbled),Array.isArray(e.exposedInstances)&&e.exposedInstances.length>0&&(t.exposedInstanceIds=e.exposedInstances.map(o=>typeof o=="string"?o:o==null?void 0:o.id).filter(Boolean)),typeof e.nestedInstanceResizeEnabled=="boolean"&&(t.nestedInstanceResizeEnabled=e.nestedInstanceResizeEnabled),e.arcData&&(t.arcData=e.arcData),typeof e.pointCount=="number"&&(t.pointCount=e.pointCount),typeof e.innerRadius=="number"&&(t.innerRadius=e.innerRadius),e.type==="COMPONENT"||e.type==="COMPONENT_SET")try{e.componentPropertyDefinitions&&(t.componentPropertyDefinitions=e.componentPropertyDefinitions)}catch(o){g(e.id,"componentPropertyDefinitions",String(o&&o.message||o))}if(e.type!=="COMPONENT"&&e.type!=="COMPONENT_SET")try{e.componentPropertyReferences&&Object.keys(e.componentPropertyReferences).length>0&&(t.componentPropertyReferences=e.componentPropertyReferences)}catch(o){g(e.id,"componentPropertyReferences",String(o&&o.message||o))}if(e.type==="INSTANCE")try{e.componentProperties&&Object.keys(e.componentProperties).length>0&&(t.componentProperties=e.componentProperties)}catch(o){g(e.id,"componentProperties",String(o&&o.message||o))}if(e.type==="TEXT"){let o=(p=e.characters)!=null?p:"";t.textData={characters:o},typeof e.paragraphIndent=="number"&&(t.paragraphIndent=e.paragraphIndent),typeof e.paragraphSpacing=="number"&&(t.paragraphSpacing=e.paragraphSpacing),typeof e.textDecoration=="string"&&(t.textDecoration=e.textDecoration),typeof e.textTruncation=="string"&&e.textTruncation!=="DISABLED"&&(t.textTruncation=e.textTruncation),typeof e.maxLines=="number"&&(t.maxLines=e.maxLines),e.hyperlink&&e.hyperlink!==n.mixed&&(t.hyperlink=e.hyperlink),typeof e.leadingTrim=="string"&&(t.leadingTrim=e.leadingTrim),typeof e.listSpacing=="number"&&(t.listSpacing=e.listSpacing),e.listOptions&&e.listOptions!==n.mixed&&(t.listOptions=e.listOptions),typeof e.indentationLevel=="number"&&(t.indentationLevel=e.indentationLevel),e.openTypeFeatures&&e.openTypeFeatures!==n.mixed&&(t.openTypeFeatures=e.openTypeFeatures),typeof e.fontWeight=="number"&&(t.fontWeight=e.fontWeight);let d={fontName:l=>({family:l.family,style:l.style,...l.postscript?{postscript:l.postscript}:{}}),fontSize:l=>l,fontWeight:l=>l,letterSpacing:l=>ut(l,e.id,"letterSpacing"),lineHeight:l=>ut(l,e.id,"lineHeight"),textCase:l=>l,textDecoration:l=>l,hyperlink:l=>l,listOptions:l=>l,indentationLevel:l=>l,paragraphSpacing:l=>l,paragraphIndent:l=>l,openTypeFeatures:l=>l,textStyleId:l=>l,fillStyleId:l=>l,fills:l=>Array.isArray(l)?l.map(w=>Ee(w,e.id)).filter(Boolean):void 0},C={fills:"fillPaints"},N=Object.keys(d).filter(l=>e[l]===n.mixed);for(let l of N)i.push(l);let M=[];if(N.length&&typeof e.getStyledTextSegments=="function")try{M=e.getStyledTextSegments(N)}catch(l){let w=N.filter(I=>I!=="paragraphSpacing"&&I!=="paragraphIndent");if(w.length>0)try{M=e.getStyledTextSegments(w)}catch(I){g(e.id,"styledTextSegments",_(I))}else g(e.id,"styledTextSegments",_(l))}let me=new Set(["fills","textDecoration","hyperlink","listOptions","indentationLevel","paragraphSpacing","paragraphIndent","openTypeFeatures","textStyleId","fillStyleId","fontWeight"]);for(let[l,w]of Object.entries(d)){if(me.has(l)&&!N.includes(l))continue;let I=N.includes(l)?(A=M[0])==null?void 0:A[l]:e[l];if(I!=null){let b=w(I);b!==void 0&&(t[(E=C[l])!=null?E:l]=b)}}M.length&&(t.styledTextSegments=M.map(l=>{let w={start:l.start,end:l.end};for(let I of N){if(l[I]===void 0||l[I]===null)continue;let b=d[I](l[I]);b!==void 0&&(w[I]=b)}for(let[I,b]of Object.entries(l))I==="start"||I==="end"||I==="characters"||I in w||b===void 0||b===null||(w[I]=d[I]?d[I](b):b);return w})),e.textAlignHorizontal&&(t.textAlignHorizontal=e.textAlignHorizontal),e.textAlignVertical&&(t.textAlignVertical=e.textAlignVertical),e.textAutoResize&&(t.textAutoResize=e.textAutoResize)}if(m&&e.type!=="PAGE"){let o=e.absoluteBoundingBox;if(o&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&Number.isFinite(o.width)&&Number.isFinite(o.height)&&(t.absoluteBoundingBox={x:o.x,y:o.y,width:o.width,height:o.height}),"absoluteTransform"in e&&Array.isArray(e.absoluteTransform)&&e.absoluteTransform.length>=2){let d=e.absoluteTransform;Array.isArray(d[0])&&Array.isArray(d[1])&&(t.absoluteTransform=[d[0][0],d[0][1],d[0][2],d[1][0],d[1][1],d[1][2]])}}if("annotations"in e&&Array.isArray(e.annotations)&&e.annotations.length>0&&(t.annotations=e.annotations.map(o=>({label:typeof(o==null?void 0:o.label)=="string"?o.label:null,labelMarkdown:typeof(o==null?void 0:o.labelMarkdown)=="string"?o.labelMarkdown:null,categoryId:typeof(o==null?void 0:o.categoryId)=="string"?o.categoryId:null}))),typeof e.overlayPositionType=="string"&&e.overlayPositionType&&(t.overlayPositionType=e.overlayPositionType),e.overlayBackground&&typeof e.overlayBackground=="object"&&(t.overlayBackground=e.overlayBackground),typeof e.overlayBackgroundInteraction=="string"&&e.overlayBackgroundInteraction&&(t.overlayBackgroundInteraction=e.overlayBackgroundInteraction),e.type==="CONNECTOR"){let o=mt(e.connectorStart);o&&(t.connectorStart=o);let d=mt(e.connectorEnd);d&&(t.connectorEnd=d),typeof e.connectorLineType=="string"&&(t.connectorLineType=e.connectorLineType),typeof e.connectorStartStrokeCap=="string"&&(t.connectorStartStrokeCap=e.connectorStartStrokeCap),typeof e.connectorEndStrokeCap=="string"&&(t.connectorEndStrokeCap=e.connectorEndStrokeCap),e.text&&typeof e.text.characters=="string"&&(t.textData={characters:e.text.characters},typeof e.text.fontSize=="number"&&Number.isFinite(e.text.fontSize)&&(t.fontSize=e.text.fontSize),e.text.fontName&&typeof e.text.fontName=="object"&&typeof e.text.fontName.family=="string"&&(t.fontName={family:e.text.fontName.family,style:(z=e.text.fontName.style)!=null?z:"Regular"}));try{let C=(k=(j=(F=n.__sceneGraph)==null?void 0:F.get)==null?void 0:j.call(F,e.id))==null?void 0:k.connectorControlPoints;if(Array.isArray(C)){let N=C.filter(M=>B(M==null?void 0:M.position)&&B(M==null?void 0:M.axis)).map(M=>({position:B(M.position),axis:B(M.axis)}));t.connectorControlPoints=N}}catch(C){g(e.id,"connectorControlPoints",_(C))}}let f=At(e);if(f&&(t.sharedPluginData=f),e.type==="VECTOR"||e.type==="BOOLEAN_OPERATION"){let o;try{o=e.vectorPaths}catch(d){g(e.id,"vectorPaths",String(d&&d.message||d))}if(Array.isArray(o)&&o.length>0&&(t.fillGeometry=Le(o)),e.type==="VECTOR")try{e.vectorNetwork&&Array.isArray(e.vectorNetwork.vertices)&&(t.vectorNetwork=e.vectorNetwork)}catch(d){g(e.id,"vectorNetwork",String(d&&d.message||d))}e.type==="BOOLEAN_OPERATION"&&e.booleanOperation&&(t.booleanOperation=e.booleanOperation,W.has(e.booleanOperation)||g(e.id,"booleanOperation","unsupported booleanOperation",e.booleanOperation))}if(!t.fillGeometry)try{Array.isArray(e.fillGeometry)&&e.fillGeometry.length>0&&(t.fillGeometry=Le(e.fillGeometry))}catch(o){g(e.id,"fillGeometry",String(o&&o.message||o))}try{Array.isArray(e.strokeGeometry)&&e.strokeGeometry.length>0&&(t.strokeGeometry=Le(e.strokeGeometry))}catch(o){g(e.id,"strokeGeometry",String(o&&o.message||o))}for(let o of Ie)try{let d=e[o];d!=null&&d!==!1&&d!==""&&(!Array.isArray(d)||d.length>0)&&g(e.id,o,"unhandled Figma property",d)}catch(d){g(e.id,o,String(d&&d.message||d))}for(let o of Object.keys(e))if(!V.has(o))try{let d=e[o];if(typeof d=="function"||d===void 0||d===null||d===!1||d===""||Array.isArray(d)&&d.length===0)continue;g(e.id,o,"unhandled node key",typeof d=="object"?"[object]":d)}catch(d){g(e.id,o,String(d&&d.message||d))}return i.length&&(t.mixedFields=[...new Set(i)]),t},Vt={fills:["fillPaints","mixedFields"],strokes:["strokePaints","mixedFields"],backgrounds:["backgrounds"],strokeWeight:["strokeWeight","borderStrokeWeightsIndependent","borderTopWeight","borderBottomWeight","borderLeftWeight","borderRightWeight"],strokeTopWeight:["borderStrokeWeightsIndependent","borderTopWeight"],stokeTopWeight:["borderStrokeWeightsIndependent","borderTopWeight"],strokeBottomWeight:["borderStrokeWeightsIndependent","borderBottomWeight"],strokeLeftWeight:["borderStrokeWeightsIndependent","borderLeftWeight"],strokeRightWeight:["borderStrokeWeightsIndependent","borderRightWeight"],strokeMiterLimit:["strokeMiterAngle"],cornerRadius:["cornerRadius","rectangleCornerRadiiIndependent","rectangleTopLeftCornerRadius","rectangleTopRightCornerRadius","rectangleBottomLeftCornerRadius","rectangleBottomRightCornerRadius"],topLeftRadius:["rectangleCornerRadiiIndependent","rectangleTopLeftCornerRadius"],topRightRadius:["rectangleCornerRadiiIndependent","rectangleTopRightCornerRadius"],bottomLeftRadius:["rectangleCornerRadiiIndependent","rectangleBottomLeftCornerRadius"],bottomRightRadius:["rectangleCornerRadiiIndependent","rectangleBottomRightCornerRadius"],width:["size"],height:["size"],x:["transform"],y:["transform"],rotation:["transform"],relativeTransform:["transform"],constraints:["horizontalConstraint","verticalConstraint"],clipsContent:["frameMaskDisabled"],isMask:["mask","maskType"],characters:["textData","styledTextSegments"],textData:["textData","styledTextSegments"],styledTextSegments:["styledTextSegments","textData"],openTypeFeatures:["openTypeFeatures","styledTextSegments"],listOptions:["listOptions","styledTextSegments"],indentationLevel:["indentationLevel","styledTextSegments"],vectorPaths:["fillGeometry"],vectorNetwork:["vectorNetwork","fillGeometry"],fillGeometry:["fillGeometry"],strokeGeometry:["strokeGeometry"],layoutMode:["layoutMode","stackMode"],itemSpacing:["itemSpacing","stackSpacing"],primaryAxisAlignItems:["primaryAxisAlignItems","stackPrimaryAlignItems"],counterAxisAlignItems:["counterAxisAlignItems","stackCounterAlignItems"],primaryAxisSizingMode:["primaryAxisSizingMode","stackPrimarySizing"],counterAxisSizingMode:["counterAxisSizingMode","stackCounterSizing"],paddingLeft:["paddingLeft","stackHorizontalPadding"],paddingTop:["paddingTop","stackVerticalPadding"],paddingRight:["paddingRight","stackPaddingRight"],paddingBottom:["paddingBottom","stackPaddingBottom"],fillStyleId:["fillStyleId","mixedFields"],strokeStyleId:["strokeStyleId","mixedFields"],effectStyleId:["effectStyleId","mixedFields"],textStyleId:["textStyleId","mixedFields"]},St=(e,t)=>{var f,c;if(!e||!t)return!1;let i=(f=e.children)!=null?f:[],r=(c=t.children)!=null?c:[];if(i.length!==r.length)return!0;for(let y=0;y<i.length;y+=1)if(i[y].type!=="INSTANCE"&&St(i[y],r[y]))return!0;return!1},Tt=(e,t)=>{var c,y;let i=(c=e.children)!=null?c:[],r=(y=t.children)!=null?y:[];i.length!==r.length&&g(t.id,"overrideKey","instance and master differ in child count",{master:i.length,instance:r.length});let f=Math.min(i.length,r.length);for(let u=0;u<f;u+=1){let p=i[u],A=r[u].id.split(";").pop();!p.overrideKey&&A!==p.id&&(p.overrideKey=Te(A)),p.type!=="INSTANCE"&&Tt(p,r[u])}},bt=async(e,t)=>{var i,r;if(!L.has(e.id)){let f=await se(e,!0);L.set(e.id,f),te.set(e.id,e)}if(t&&!$.has(e.id)){let f=L.get(e.id);Tt(f,t),((i=f.children)!=null?i:[]).length===((r=t.children)!=null?r:[]).length&&$.add(e.id)}},Xt=async(e,t)=>{var E,z,F,j;let i=Array.isArray(e.overrides),r=new Map;for(let{id:k,overriddenFields:o}of(E=e.overrides)!=null?E:[]){let d=Array.isArray(o)?o:[];d.some(C=>C==="vectorNetwork"||C==="vectorPaths")&&g(k,"overrides","vector geometry override captured without full network diff"),r.set(k,d)}let f=t?L.get(t.id):null,c=new Map,y=k=>{var o;if(k){k.id&&c.set(k.id,k),k.overrideKey&&c.set(`${k.overrideKey.sessionID}:${k.overrideKey.localID}`,k);for(let d of(o=k.children)!=null?o:[])y(d)}};y(f);let u=[],p=[],A=e.id.split(";").length;for(let k of e.findAll(()=>!0)){await Pe();let o=null;if(k.type==="INSTANCE"){try{o=await k.getMainComponentAsync()}catch(I){g(k.id,"mainComponent",String(I&&I.message||I))}o?(await bt(o,k),y(L.get(o.id))):g(k.id,"mainComponent","nested instance has no main component")}let d=k.id.split(";").pop(),C=c.get(d),N=i&&(z=r.get(k.id))!=null?z:null,M=!!(k.type==="INSTANCE"&&o&&(N!=null&&N.includes("mainComponent")||N!=null&&N.includes("overriddenSymbolID")||C!=null&&C.componentId&&C.componentId!==o.id)),me={guids:k.id.split(";").slice(A).map(Te)},l=It(k),w={guidPath:me};if(i){if(N!=null&&N.length||M){for(let b of N!=null?N:[])if(!(b==="mainComponent"||b==="overriddenSymbolID"))for(let q of(F=Vt[b])!=null?F:[b])l[q]!==void 0&&(w[q]=l[q]);M&&(w.overriddenSymbolID=Te(o.id)),Object.keys(w).length>1&&u.push(w)}let I=M&&o&&(j=L.get(o.id))!=null?j:C;if(I&&me.guids.length){let b={guidPath:me};for(let[q,Re]of Object.entries(l))q==="fillGeometry"&&(!Array.isArray(Re)||!Re.length)||Object.prototype.hasOwnProperty.call(w,q)||JSON.stringify(Re)!==ge(I,q)&&(b[q]=Re);Object.keys(b).length>1&&p.push(b)}}else{if(C)for(let[I,b]of Object.entries(l))I==="fillGeometry"&&(!Array.isArray(b)||!b.length)||JSON.stringify(b)!==ge(C,I)&&(w[I]=b);else for(let[I,b]of Object.entries(l))I==="fillGeometry"&&(!Array.isArray(b)||!b.length)||(w[I]=b);M&&(w.overriddenSymbolID=Te(o.id)),Object.keys(w).length>1&&u.push(w)}}return{ov:u,derived:p}},Yt=async(e,t)=>{var r;if(e.type==="COMPONENT"&&L.has(e.id))return t||J.add(e.id),L.get(e.id);let i={id:e.id,...It(e)};if(t||J.add(e.id),e.type==="COMPONENT"&&(e.key&&(i.componentKey=e.key),((r=e.parent)==null?void 0:r.type)==="COMPONENT_SET"&&ie.set(e.id,{id:e.parent.id,name:e.parent.name,key:e.parent.key}),L.set(e.id,i),te.set(e.id,e)),e.type==="COMPONENT_SET"&&e.key&&(i.componentKey=e.key),e.type==="INSTANCE"){Array.isArray(e.overrides)&&e.overrides.length>0&&(i.overrides=e.overrides.map(({id:p,overriddenFields:A})=>({id:p,overriddenFields:[...A!=null?A:[]]})));let f=null;try{f=await e.getMainComponentAsync()}catch(p){g(e.id,"mainComponent",String(p&&p.message||p))}if(O){if(f?i.componentId=f.id:ye.some(p=>p.id===e.id&&p.member==="mainComponent")||(i.componentExternal=!0,g(e.id,"mainComponent","instance has no main component")),Array.isArray(e.children)&&e.children.length){i.children=[];for(let p of e.children)i.children.push(await se(p,t))}return i}if(!f){if(i.componentExternal=!0,g(e.id,"mainComponent","instance has no main component"),Array.isArray(e.children)&&e.children.length){i.children=[];for(let p of e.children)i.children.push(await se(p,t))}return i}i.componentId=f.id,await bt(f,e);let{ov:c,derived:y}=await Xt(e,f),u={};if(c.length&&(u.symbolOverrides=c),typeof i.uniformScaleFactor=="number"&&(u.uniformScaleFactor=i.uniformScaleFactor),Object.keys(u).length&&(i.symbolData=u),y.length&&(i.derivedSymbolData=y),St(L.get(f.id),e)&&Array.isArray(e.children)&&e.children.length){i.children=[];for(let p of e.children)i.children.push(await se(p,t))}else await jt(e,f);return i}if(gt(e),Array.isArray(e.children)&&e.children.length){i.children=[];for(let f of e.children)i.children.push(await se(f,t))}return i},se=async(e,t)=>{let i=await Yt(e,t);return t||(oe+=1),ue(),await Pe(),i},he=[],Be=[];Y();let We=4,Jt=560,Zt=280,qt=(async()=>{var y,u;if(!Ze)return;let e=[],t=new Set,i=(y=n.currentPage)==null?void 0:y.id,r=i?[...a.filter(p=>p.id===i),...a.filter(p=>p.id!==i)]:a;for(let p of r){for(let A of ft((u=p.roots)!=null?u:[]))if(A&&A.id&&!t.has(A.id)&&A.visible!==!1&&typeof A.exportAsync=="function"&&Number.isFinite(A.width)&&Number.isFinite(A.height)&&A.width>0&&A.height>0&&(t.add(A.id),e.push(A),e.length>=We))break;if(e.length>=We)break}if(!e.length)return;let f=e.length===1?Jt:Zt,c=await Oe(e,We,async(p,A)=>{Y();try{let E=Math.max(1,Math.min(f,Math.round(p.width*2))),z=await p.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:E}});return{b64:n.base64Encode(z),w:p.width,h:p.height,i:A}}catch(E){if(E&&E.cancelled)throw E;return g(p.id,"snapshot",_(E)),null}});for(let p of c)p&&(Y(),Ze(p.b64,p.w,p.h,{index:p.i,total:e.length}))})().catch(e=>{(!e||!e.cancelled)&&g("snapshots","snapshot",_(e))});Se("scan",0);for(let e=0;e<a.length;e+=1){let t=a[e],i=ft(t.roots),r=[];for(let c of i)r.push(await se(c,!1));let f=t.page?At(t.page):null;Be.push({id:t.id,type:"CANVAS",name:t.name,...f?{sharedPluginData:f}:{},children:r}),he.push(...i)}await qt;let Ge=S?0:Object.keys(R).length,He=U.length,xt=new Set(he.map(e=>e.id)),ze=new Set;if(h){for(let e of te.keys())xt.has(e)||ze.add(e);for(let e of he)typeof e.exportAsync=="function"&&ze.add(e.id)}let Fe=ze.size;if(fe=0,it=.2*Ge+He+Fe,Ge>0&&Se("images",Ge),!S){let t=Object.keys(R),i=()=>{fe+=.2,oe+=1,ue()};for(let r=0;r<t.length;r+=8){Y();let f=await Oe(t.slice(r,r+8),8,async c=>{let y=n.getImageByHash(c);if(!y)return g(c,"image.bytes","getImageByHash returned null"),delete R[c],i(),null;let u;try{u=await y.getBytesAsync()}catch(E){return g(c,"image.bytes",String(E&&E.message||E)),delete R[c],i(),null}let p=`images/${c}${_t(u)}`;R[c]=p;let A=n.base64Encode(u);return i(),{path:p,b64:A}});for(let c of f)c&&_e(c.path,c.b64)}}let Et={};He>0&&Se("rasters",He);let Ke=4;for(let e=0;e<U.length;e+=Ke){Y();let t=await Oe(U.slice(e,e+Ke),Ke,async i=>{var E,z,F;let r=(E=i.node)!=null?E:i,f=(z=i.key)!=null?z:r.id,c=(F=r.name)!=null?F:"",y=()=>{fe+=1,oe+=1,ue(c)},u;try{u=await r.exportAsync({format:"PNG",constraint:{type:"SCALE",value:2}})}catch(j){return g(f,"raster",String(j&&j.message||j)),y(),null}let p=`rasters/${f.replace(/[:;]/g,"-")}.png`,A=n.base64Encode(u);return y(),{p,b64:A,key:f}});for(let i of t)i&&(_e(i.p,i.b64),Et[i.key]=i.p)}let kt={};if(h){let e=new Set;Fe>0&&Se("previews",Fe);let t=[];for(let[r,f]of te)xt.has(r)||e.has(r)||(e.add(r),t.push({id:r,n:f,cap:480}));for(let r of he)e.has(r.id)||typeof r.exportAsync!="function"||(e.add(r.id),t.push({id:r.id,n:r,cap:1920}));let i=4;for(let r=0;r<t.length;r+=i){Y();let f=await Oe(t.slice(r,r+i),i,async c=>{let y=()=>{var E;fe+=1,oe+=1,ue((E=c.n.name)!=null?E:"")},u;try{u=await c.n.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(c.cap,Math.round(c.n.width)))}})}catch(E){return g(c.id,"preview",String(E&&E.message||E)),y(),null}let p=`previews/${c.id.replace(/[:;]/g,"-")}.png`,A=n.base64Encode(u);return y(),{path:p,b64:A,id:c.id}});for(let c of f)c&&(_e(c.path,c.b64),kt[c.id]=c.path)}}let Qt=[...L.values()].filter(e=>!J.has(e.id)),ke=[],$e=new Map;for(let e of Qt){let t=ie.get(e.id);if(!t){ke.push(e);continue}if(!$e.has(t.id)){let i={id:t.id,type:"COMPONENT_SET",name:t.name,...t.key?{componentKey:t.key}:{},children:[]};$e.set(t.id,i),ke.push(i)}$e.get(t.id).children.push(e)}return ke.length&&Be.push({id:"0:dependencies",type:"CANVAS",name:"Internal Only Canvas",internalOnly:!0,children:ke}),{children:Be,images:R,rasters:Et,previews:kt,imageFiles:P,unsupported:ye,masterIds:[...L.keys()],selection:he.map(e=>e.id)}},nt=(a,h)=>{var R;return{name:`${X!=null?X:"Document"} (plugin export)`,document:{id:"0:0",type:"DOCUMENT",name:X!=null?X:"Document",children:a.children},images:a.images,...Object.keys(a.rasters).length?{rasters:a.rasters}:{},...(R=a.unsupported)!=null&&R.length?{unsupported:a.unsupported}:{},_origin:{kind:"plugin",fileKey:H,fileKeySource:Xe,capturedAt:new Date().toISOString(),...Object.keys(G).length?{metaErrors:G}:{},editorType:le,rootName:X,scope:h.scope,selection:a.selection,masters:a.masterIds,previews:a.previews,...h.pages?{pages:h.pages}:{}},...a.imageFiles.length?{_imageFiles:a.imageFiles}:{}}};if(!H&&typeof T.fileKey=="string"&&T.fileKey&&(H=T.fileKey,Xe="link"),T.scope==="document"){let a=[...n.root.children];typeof n.loadAllPagesAsync=="function"&&a.some(P=>P!==n.currentPage&&typeof P.loadAsync!="function")&&await n.loadAllPagesAsync();let h=[];for(let P of a)P!==n.currentPage&&typeof P.loadAsync=="function"&&await P.loadAsync(),h.push({id:P.id,name:P.name,page:P,roots:[...P.children]});let R=await ot(h,!1);return nt(R,{scope:"document",pages:h.map(P=>({id:P.id,name:P.name}))})}let Lt=(lt=T.nodeIds)!=null?lt:T.nodeId?[T.nodeId]:[],De=[];for(let a of Lt){let h=await n.getNodeByIdAsync(a);if(!h)throw new Error(`export-doc: nodeId ${a} not found`);De.push(h)}let be=[...n.currentPage.selection],ne,re;if(De.length)ne=De,re="nodeIds";else if(T.scope==="selection"){if(!be.length)throw new Error("export-doc: scope is selection but nothing is selected");ne=be,re="selection"}else T.scope==="page"?(ne=[],re="page"):(ne=be,re=be.length?"selection":"page");let Bt=ne.length?ne:[...n.currentPage.children],Wt={id:n.currentPage.id,name:n.currentPage.name,page:n.currentPage,roots:Bt},Gt=await ot([Wt],re!=="page");return nt(Gt,{scope:re})}var Mt=500,ai=8e3,di=60,ci=16;figma.showUI(`<!doctype html>
<meta charset="utf-8">
<style>
  :root {
    --bg: var(--figma-color-bg, #19191b);
    --well: linear-gradient(155deg, rgba(0, 0, 0, .36) 0%, rgba(0, 0, 0, .18) 60%, rgba(255, 255, 255, .025) 100%);
    --well-shadow: inset 0 1px 2px rgba(0, 0, 0, .35), inset 0 0 0 1px rgba(255, 255, 255, .07), 0 1px 0 rgba(255, 255, 255, .04);
    --surface: rgba(255, 255, 255, .045);
    --surface-hover: rgba(255, 255, 255, .085);
    --surface-active: rgba(255, 255, 255, .13);
    --line-soft: rgba(255, 255, 255, .09);
    --line-mid: rgba(255, 255, 255, .16);
    --ink: var(--figma-color-text, rgba(255, 255, 255, .85));
    --ink-2: var(--figma-color-text-secondary, rgba(255, 255, 255, .55));
    --ink-3: var(--figma-color-text-tertiary, rgba(255, 255, 255, .28));
    --btn-bg: #ededf0;
    --btn-hover: #ffffff;
    --btn-fg: #111113;
    --btn-shadow: inset 0 1px 0 rgba(255, 255, 255, .85), 0 1px 2px rgba(0, 0, 0, .32);
    --sec-bg: rgba(255, 255, 255, .06);
    --sec-hover: rgba(255, 255, 255, .12);
    --sec-shadow: inset 0 1px 0 rgba(255, 255, 255, .08), inset 0 0 0 1px rgba(255, 255, 255, .08);
    --ok-fg: #30d158;
    --err-bg: rgba(255, 69, 58, .12);
    --err-hover: rgba(255, 69, 58, .22);
    --err-line: rgba(255, 69, 58, .28);
    --err-fg: #ff6961;
    --focus-ring: rgba(255, 255, 255, .45);
    --tip-bg: rgba(38, 38, 40, .92);
    --tip-fg: rgba(255, 255, 255, .92);
    --tip-line: rgba(255, 255, 255, .12);
    --tip-kbd-bg: rgba(255, 255, 255, .14);
    --kbd-bg: rgba(38, 38, 40, .94);
    --kbd-fg: rgba(255, 255, 255, .90);
    --kbd-line: rgba(255, 255, 255, .18);

    /* Unified micro-interaction transition timing (120ms = ~7 frames @ 60Hz). */
    --fast: 120ms;
    --font-native: 12px/16px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Segoe UI", system-ui, sans-serif;
  }

  html.figma-light {
    --well: linear-gradient(155deg, rgba(0, 0, 0, .055) 0%, rgba(0, 0, 0, .025) 60%, rgba(255, 255, 255, .55) 100%);
    --well-shadow: inset 0 1px 2px rgba(0, 0, 0, .06), inset 0 0 0 1px rgba(0, 0, 0, .08);
    --surface: rgba(0, 0, 0, .035);
    --surface-hover: rgba(0, 0, 0, .065);
    --surface-active: rgba(0, 0, 0, .10);
    --line-soft: rgba(0, 0, 0, .08);
    --line-mid: rgba(0, 0, 0, .15);
    --ink: var(--figma-color-text, rgba(0, 0, 0, .85));
    --ink-2: var(--figma-color-text-secondary, rgba(0, 0, 0, .50));
    --ink-3: var(--figma-color-text-tertiary, rgba(0, 0, 0, .28));
    --btn-bg: #141416;
    --btn-hover: #000000;
    --btn-fg: #fafafa;
    --btn-shadow: inset 0 1px 0 rgba(255, 255, 255, .14), 0 1px 2px rgba(0, 0, 0, .18);
    --sec-bg: rgba(0, 0, 0, .04);
    --sec-hover: rgba(0, 0, 0, .08);
    --sec-shadow: inset 0 0 0 1px rgba(0, 0, 0, .09);
    --ok-fg: #248a3d;
    --err-bg: rgba(215, 0, 21, .07);
    --err-hover: rgba(215, 0, 21, .14);
    --err-line: rgba(215, 0, 21, .22);
    --err-fg: #d70015;
    --focus-ring: rgba(13, 13, 13, .35);
    --tip-bg: rgba(248, 248, 250, .92);
    --tip-fg: rgba(0, 0, 0, .85);
    --tip-line: rgba(0, 0, 0, .10);
    --tip-kbd-bg: rgba(0, 0, 0, .08);
    --kbd-bg: rgba(255, 255, 255, .95);
    --kbd-fg: rgba(0, 0, 0, .82);
    --kbd-line: rgba(0, 0, 0, .16);
  }

  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  html, body {
    margin: 0;
    height: 100%;
    overflow: hidden;
    background: var(--bg);
  }

  body {
    font: var(--font-native);
    letter-spacing: -0.01em;
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
    user-select: none;
    font-variant-numeric: tabular-nums;
  }

  #app {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: var(--pad-x);
  }

  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
  }

  /* Single button spec across the entire plugin UI: 28x28px circle */
  .btn {
    position: relative;
    width: var(--btn);
    height: var(--btn);
    border-radius: 999px;
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color var(--fast) ease, color var(--fast) ease, transform var(--fast) ease, opacity var(--fast) ease;
  }
  .kbd-badge {
    position: absolute;
    right: -2px;
    bottom: -4px;
    z-index: 5;
    pointer-events: none;
    padding: 0 3.5px;
    height: 14px;
    border-radius: var(--r-keycap);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font: 600 9px/14px inherit;
    letter-spacing: 0;
    background: var(--kbd-bg);
    color: var(--kbd-fg);
    box-shadow: 0 1px 3px rgba(0, 0, 0, .28), inset 0 0 0 1px var(--kbd-line);
    opacity: 0;
    transform: scale(.86);
    transition: opacity var(--fast) ease, transform var(--fast) ease;
  }
  #app.show-keys .btn:not(:disabled) .kbd-badge {
    opacity: 1;
    transform: scale(1);
  }
  .btn:disabled .kbd-badge {
    opacity: 0 !important;
  }
  .btn:active:not(:disabled) { transform: scale(.90); }
  .btn:disabled { opacity: .35; cursor: default; transform: none; }
  .btn:focus-visible {
    outline: 1.5px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .btn-primary {
    background: var(--btn-bg);
    color: var(--btn-fg);
    box-shadow: var(--btn-shadow);
  }
  .btn-primary:hover:not(:disabled) { background: var(--btn-hover); }

  .btn-sec {
    background: var(--sec-bg);
    color: var(--ink);
    box-shadow: var(--sec-shadow);
  }
  .btn-sec:hover:not(:disabled) { background: var(--sec-hover); }

  .btn-ghost {
    background: transparent;
    color: var(--ink-2);
  }
  .btn-ghost:hover:not(:disabled) {
    background: var(--surface-active);
    color: var(--ink);
  }

  .btn-err {
    background: transparent;
    color: inherit;
    opacity: .76;
  }
  .btn-err:hover:not(:disabled) {
    background: var(--err-hover);
    opacity: 1;
  }

  .qrow:focus-visible {
    outline: 1.5px solid var(--focus-ring);
    outline-offset: -1.5px;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .body-acc {
    position: relative;
    flex: none;
    height: 0;
    overflow: hidden;
  }
  .acc-layer {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    visibility: hidden;
    pointer-events: none;
  }

  .queue-well {
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-height: 0;
    max-height: calc(100% - var(--gap));
    border-radius: var(--r-outer);
    padding: var(--well-pad);
    margin-bottom: var(--gap);
    overflow: hidden;
    background: var(--surface);
    box-shadow: inset 0 0 0 1px var(--line-soft);
  }

  .list-scroll {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    max-height: var(--list-max-h);
    overflow-y: hidden;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }
  .list-scroll.is-scrollable {
    overflow-y: auto;
  }
  .list-scroll::-webkit-scrollbar {
    display: none;
  }
  .scroll-thumb {
    position: absolute;
    top: var(--well-pad);
    right: 2px;
    width: 3px;
    height: 0;
    border-radius: 999px;
    background: var(--line-mid);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--fast) ease;
  }
  .queue-well.has-scroll:hover .scroll-thumb,
  .queue-well.has-scroll.is-scrolling .scroll-thumb {
    opacity: 1;
  }
  .list-scroll.top-more {
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 var(--half-row));
  }
  .list-scroll.bot-more {
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - var(--half-row)), transparent 100%);
  }
  .list-scroll.top-more.bot-more {
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 var(--half-row), #000 calc(100% - var(--half-row)), transparent 100%);
  }

  .qrow {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--gap);
    height: var(--row);
    border-radius: var(--r-inner);
    padding: 0 var(--gap);
    cursor: pointer;
    transition: background-color var(--fast) ease;
  }
  .qrow:hover,
  .qrow:focus-within {
    background: var(--surface-hover);
  }
  .qrow.is-dup {
    background: var(--surface-active);
    box-shadow: inset 0 0 0 1px var(--line-mid);
  }
  .qrow .nm {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--ink);
  }
  .qrow .pgn {
    display: none;
    flex: 0 1 32%;
    min-width: 24px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--ink-3);
    font-size: 11px;
    text-align: right;
    transition: opacity var(--fast) ease;
  }
  .list-scroll.multi-page .qrow .pgn {
    display: block;
  }
  .qrow .x {
    position: absolute;
    right: var(--row-inset);
    top: var(--row-inset);
    opacity: 0;
    pointer-events: none;
  }
  .qrow:hover .x,
  .qrow:focus-within .x {
    opacity: 1;
    pointer-events: auto;
  }
  .qrow:hover .pgn,
  .qrow:focus-within .pgn {
    opacity: 0;
  }

  .err-wrap {
    flex: none;
    height: 0;
    overflow: hidden;
  }
  .errbar {
    display: flex;
    align-items: center;
    gap: var(--well-pad);
    height: var(--row);
    border-radius: var(--r-inner);
    padding: 0 var(--row-inset) 0 var(--text-inset);
    margin-bottom: var(--gap);
    background: var(--err-bg);
    box-shadow: inset 0 0 0 1px var(--err-line);
    color: var(--err-fg);
    font-size: 11px;
  }
  .errtxt {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .stage {
    position: relative;
    width: 100%;
    flex: 1 1 auto;
    min-height: 0;
    max-height: var(--stage-h);
    border-radius: var(--r-outer);
    margin-bottom: var(--gap);
    overflow: hidden;
    background: var(--well);
  }
  .stage::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: var(--well-shadow);
    pointer-events: none;
    z-index: 2;
  }
  .dot-canvas {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    display: block;
    width: 100%;
    height: var(--stage-h);
  }

  .foot {
    flex: none;
    height: var(--btn);
  }
  .foot-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap);
    height: 100%;
  }

  .dock-status {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    padding-left: var(--text-inset);
    height: 100%;
  }
  .status-icon-slot {
    flex: none;
    width: 0;
    height: var(--icon);
    overflow: hidden;
    opacity: 0;
    display: inline-flex;
    align-items: center;
  }
  .status-icon {
    position: relative;
    width: var(--icon);
    height: var(--icon);
    flex: none;
  }
  .orb, .chk {
    position: absolute;
    inset: 0;
    width: var(--icon);
    height: var(--icon);
  }
  .orb {
    color: var(--ink);
    opacity: 0;
    transform: scale(.65);
    transition: opacity var(--fast) ease, transform var(--fast) ease;
  }
  .chk {
    color: var(--ok-fg);
    opacity: 0;
    transition: opacity var(--fast) ease;
  }
  .chk path {
    stroke-dasharray: 20;
    stroke-dashoffset: 20;
    transition: stroke-dashoffset var(--fast) ease;
  }

  .dock-status[data-tone="running"] .orb {
    opacity: 1;
    transform: scale(1);
  }
  .dock-status[data-tone="saved"] .chk {
    opacity: 1;
  }
  .dock-status[data-tone="saved"] .chk path {
    stroke-dashoffset: 0;
  }

  .status-txt {
    font-weight: 500;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dock-status[data-tone="running"] .status-txt {
    background-image: linear-gradient(100deg, var(--ink-2) 38%, var(--ink) 50%, var(--ink-2) 62%);
    background-repeat: no-repeat;
    background-size: 300% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: textShimmer 2.2s linear infinite;
  }
  @keyframes textShimmer {
    from { background-position: 100% 0; }
    to   { background-position: 0% 0; }
  }

  .meta-txt {
    margin-left: var(--gap);
    font-size: 11px;
    font-weight: 400;
    color: var(--ink-3);
    white-space: nowrap;
    flex: none;
  }
  .meta-txt:empty {
    display: none;
  }

  .dock-actions {
    flex: none;
    display: inline-flex;
    align-items: center;
  }

  .slot {
    flex: none;
    width: 0;
    height: var(--btn);
    display: inline-flex;
    align-items: center;
    justify-content: flex-start;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
  }

  .act-icons {
    position: relative;
    width: var(--icon);
    height: var(--icon);
    flex: none;
  }
  .act-ico {
    position: absolute;
    inset: 0;
    width: var(--icon);
    height: var(--icon);
    opacity: 0;
    transform: scale(.78);
    transition: opacity var(--fast) ease, transform var(--fast) ease;
  }
  #go[data-tone="idle"] .act-export,
  #go[data-tone="saved"] .act-export {
    opacity: 1;
    transform: scale(1);
  }
  #go[data-tone="failed"] .act-retry {
    opacity: 1;
    transform: scale(1);
  }
  .act-copy {
    opacity: 1;
    transform: scale(1);
  }
  #errcopy[data-copied="1"] .act-copy {
    opacity: 0;
    transform: scale(.78);
  }
  .act-copied {
    color: var(--ok-fg);
  }
  #errcopy[data-copied="1"] .act-copied {
    opacity: 1;
    transform: scale(1);
  }

  .tip {
    position: fixed;
    z-index: 20;
    pointer-events: none;
    padding: 4px 8px;
    border-radius: var(--r-inner);
    font-size: 11px;
    line-height: 14px;
    font-weight: 500;
    white-space: nowrap;
    background: var(--tip-bg);
    color: var(--tip-fg);
    backdrop-filter: blur(16px) saturate(180%);
    -webkit-backdrop-filter: blur(16px) saturate(180%);
    box-shadow: 0 4px 12px rgba(0, 0, 0, .18), inset 0 0 0 1px var(--tip-line);
    opacity: 0;
    transform: translateY(2px) scale(.97);
    transition: opacity var(--fast) ease, transform var(--fast) ease;
  }
  .tip.is-open {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  .tip kbd {
    margin-left: 6px;
    padding: 0 4px;
    border-radius: var(--r-keycap);
    font: 500 10px/14px inherit;
    background: var(--tip-kbd-bg);
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
    .dock-status[data-tone="running"] .status-txt { background: none; color: var(--ink); }
    .dock-status[data-tone="saved"] .chk path { stroke-dashoffset: 0; }
  }
</style>

<div id="app">
  <div class="body-acc" id="bodyacc">
    <div class="acc-layer" id="queuepanel">
      <div class="queue-well" id="queuewell">
        <div class="list-scroll" id="brows"></div>
        <div class="scroll-thumb" id="scrollthumb" aria-hidden="true"></div>
      </div>
    </div>

    <div class="acc-layer" id="stagepanel">
      <div class="stage" id="stage">
        <canvas class="dot-canvas" id="dotcanvas" aria-hidden="true"></canvas>
      </div>
    </div>
  </div>

  <div class="err-wrap" id="errwrap">
    <div class="errbar" id="errbar" role="alert">
      <span class="errtxt" id="errtxt"></span>
      <button class="btn btn-err" id="errcopy" type="button" aria-label="Copy error details" data-tip="Copy" data-kbd="C">
        <span class="act-icons" aria-hidden="true">
          <svg class="act-ico act-copy" viewBox="0 0 14 14" fill="none">
            <rect x="4.75" y="4.75" width="7" height="7" rx="1.25" stroke="currentColor" stroke-width="1.5"/>
            <path d="M2.5 8.75v-5A1.25 1.25 0 0 1 3.75 2.5h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <svg class="act-ico act-copied" viewBox="0 0 14 14" fill="none">
            <path d="M3 6.8 5.8 9.5l5.2-5.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <span class="kbd-badge" aria-hidden="true">C</span>
      </button>
      <button class="btn btn-err" id="errclose" type="button" aria-label="Dismiss error" data-tip="Dismiss" data-kbd="Esc">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span class="kbd-badge" aria-hidden="true">Esc</span>
      </button>
    </div>
  </div>

  <footer class="foot">
    <div class="foot-row">
      <div class="dock-status" id="dockstatus" data-tone="idle">
        <span class="status-icon-slot" id="statusiconslot" aria-hidden="true">
          <span class="status-icon">
            <svg class="orb" id="orb" viewBox="0 0 14 14">
              <circle cx="10.6" cy="7" r="1.05" fill="currentColor"></circle>
              <circle cx="7" cy="10.6" r="1.05" fill="currentColor"></circle>
              <circle cx="3.4" cy="7" r="1.05" fill="currentColor"></circle>
              <circle cx="7" cy="3.4" r="1.05" fill="currentColor"></circle>
            </svg>
            <svg class="chk" id="chk" viewBox="0 0 14 14" fill="none">
              <path d="M3 6.8 5.8 9.5l5.2-5.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </span>
        <span class="status-txt" id="status">Document</span>
        <span class="meta-txt" id="meta"></span>
      </div>

      <div class="dock-actions">
        <span class="slot" id="pinslot">
          <button class="btn btn-sec" id="pin" type="button" aria-label="Queue selection" data-tip="Pin" data-kbd="P" tabindex="-1" disabled>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 2.75v8.5M2.75 7h8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <span class="kbd-badge" aria-hidden="true">P</span>
          </button>
        </span>

        <span class="slot" id="clearslot">
          <button class="btn btn-sec" id="qclear" type="button" aria-label="Clear queue" data-tip="Clear" data-kbd="\u2303\u232B" tabindex="-1" disabled>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2.5 4h9M5.25 4V2.75A.75.75 0 0 1 6 2h2a.75.75 0 0 1 .75.75V4M3.75 4l.5 6.85a1 1 0 0 0 1 .9h3.5a1 1 0 0 0 1-.9L10.25 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="kbd-badge" aria-hidden="true">\u232B</span>
          </button>
        </span>

        <span class="slot" id="goslot" style="width: var(--btn); opacity: 1; pointer-events: auto; overflow: visible;">
          <button class="btn btn-primary" id="go" type="button" data-tone="idle" aria-label="Export document" data-tip="Export" data-kbd="\u21B5">
            <span class="act-icons" aria-hidden="true">
              <svg class="act-ico act-export" viewBox="0 0 14 14" fill="none">
                <path d="M7 2v6.75M4.5 6.25 7 8.75l2.5-2.5M2.5 10.25v.75A1.25 1.25 0 0 0 3.75 12.25h6.5a1.25 1.25 0 0 0 1.25-1.25v-.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <svg class="act-ico act-retry" viewBox="0 0 14 14" fill="none">
                <path d="M11.25 7a4.25 4.25 0 1 1-1.08-2.82M11.25 2.25v2.25H9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="kbd-badge" aria-hidden="true">\u21B5</span>
          </button>
        </span>

        <span class="slot" id="cancelslot">
          <button class="btn btn-sec" id="cancelbtn" type="button" aria-label="Cancel export" data-tip="Cancel" data-kbd="Esc" tabindex="-1" disabled>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <span class="kbd-badge" aria-hidden="true">Esc</span>
          </button>
        </span>
      </div>
    </div>
  </footer>

  <div class="tip" id="tip" role="tooltip" aria-hidden="true"></div>
  <span class="sr-only" id="live" aria-live="polite"></span>
</div>

<script>
(()=>{function le(e){return!!e&&typeof e=="object"&&!Array.isArray(e)}function Te(e,t){if(!(e.runId===void 0||e.runId===null)){if(typeof e.runId!="number"||!Number.isFinite(e.runId))throw new TypeError(\`\${t}: runId must be a finite number\`);return e.runId}}function Ht(e,t){if(!Array.isArray(e))throw new TypeError(\`\${t}: nodes must be an array\`);return e.map((n,r)=>{if(!le(n)||typeof n.id!="string"||typeof n.name!="string")throw new TypeError(\`\${t}.nodes[\${r}]: expected { id: string, name: string }\`);if(n.page!==void 0&&typeof n.page!="string")throw new TypeError(\`\${t}.nodes[\${r}].page: expected string\`);return n.page!==void 0?{id:n.id,name:n.name,page:n.page}:{id:n.id,name:n.name}})}function Lt(e){if(e==null)return null;if(!le(e)||typeof e.type!="string")throw new TypeError("HostToUiMessage: expected object with string type");switch(e.type){case"selection":return{type:"selection",nodes:Ht(e.nodes,"selection")};case"resolved-nodes":return{type:"resolved-nodes",nodes:Ht(e.nodes,"resolved-nodes")};case"cancelled":{let t=Te(e,"cancelled");return t!==void 0?{type:"cancelled",runId:t}:{type:"cancelled"}}case"progress":{let t=Te(e,"progress");if(typeof e.done!="number"||!Number.isFinite(e.done))throw new TypeError("progress: done must be a finite number");if(typeof e.total!="number"||!Number.isFinite(e.total))throw new TypeError("progress: total must be a finite number");if(e.phase!==void 0&&typeof e.phase!="string")throw new TypeError("progress: phase must be a string");if(e.weightDone!==void 0&&(typeof e.weightDone!="number"||!Number.isFinite(e.weightDone)))throw new TypeError("progress: weightDone must be a finite number");if(e.weightTotal!==void 0&&(typeof e.weightTotal!="number"||!Number.isFinite(e.weightTotal)))throw new TypeError("progress: weightTotal must be a finite number");let n={type:"progress",done:e.done,total:e.total};return t!==void 0&&(n.runId=t),e.phase!==void 0&&(n.phase=e.phase),e.weightDone!==void 0&&(n.weightDone=e.weightDone),e.weightTotal!==void 0&&(n.weightTotal=e.weightTotal),n}case"snapshot":{let t=Te(e,"snapshot");if(typeof e.b64!="string")throw new TypeError("snapshot: b64 must be a string");if(typeof e.width!="number"||!Number.isFinite(e.width))throw new TypeError("snapshot: width must be a finite number");if(typeof e.height!="number"||!Number.isFinite(e.height))throw new TypeError("snapshot: height must be a finite number");if(e.index!==void 0&&(typeof e.index!="number"||!Number.isFinite(e.index)))throw new TypeError("snapshot: index must be a finite number");if(e.total!==void 0&&(typeof e.total!="number"||!Number.isFinite(e.total)))throw new TypeError("snapshot: total must be a finite number");let n={type:"snapshot",b64:e.b64,width:e.width,height:e.height};return t!==void 0&&(n.runId=t),e.index!==void 0&&(n.index=e.index),e.total!==void 0&&(n.total=e.total),n}case"image":{let t=Te(e,"image");if(typeof e.path!="string"||!e.path)throw new TypeError("image: path must be a non-empty string");if(typeof e.b64!="string")throw new TypeError("image: b64 must be a string");let n={type:"image",path:e.path,b64:e.b64};return t!==void 0&&(n.runId=t),n}case"doc":{let t=Te(e,"doc");if(typeof e.ok!="boolean")throw new TypeError("doc: ok must be a boolean");if(e.ok){vn(e.value);let r={type:"doc",ok:!0,value:e.value};return t!==void 0&&(r.runId=t),r}if(typeof e.error!="string")throw new TypeError("doc: error must be a string when ok is false");let n={type:"doc",ok:!1,error:e.error};return t!==void 0&&(n.runId=t),n}default:throw new TypeError(\`HostToUiMessage: unknown type \${JSON.stringify(e.type)}\`)}}function vn(e){if(!le(e))throw new TypeError("DesignDoc: expected object");if(typeof e.name!="string")throw new TypeError("DesignDoc: name must be a string");if(!le(e.document)||e.document.type!=="DOCUMENT"||!Array.isArray(e.document.children))throw new TypeError('DesignDoc: document must have type "DOCUMENT" and children array');if(!le(e.images))throw new TypeError("DesignDoc: images must be an object");if(!le(e._origin)||e._origin.kind!=="plugin"||!Array.isArray(e._origin.selection))throw new TypeError('DesignDoc: _origin must have kind "plugin" and selection array');return e}var R={width:280,pad:12,btn:28},ue=R.pad*2+R.btn,Ke=14,G=32,Pt=(G-R.btn)/2,Ge=5,mt=G/2,$e=Ge*G+mt,de=4,H=8,Ie=12,Bt=Ie-de,Ut=4,Ct=de+H,Ye=R.width-R.pad*2,Z=160,ht=ue+Math.max(Z+H,$e+de*2+H+G+H),we={k:"idle"};function gt({k:e="idle",queueCount:t=0}={}){if(e==="running"||e==="saved")return Z+H;let n=Math.max(0,Number(t)||0);return n>0?(n>Ge?$e:n*G)+de*2+H:0}function Wt({k:e="idle",queueCount:t=0,hasError:n=!1}={}){let r=e==="running"||e==="saved",i=ue+gt({k:e,queueCount:t});return!r&&n&&(i+=G+H),Math.max(ue,Math.min(ht,Math.round(i)))}function En(e){let t=Number(e);return!Number.isFinite(t)||t<0?"":t<1024?\`\${Math.round(t)} B\`:t<1024*1024?\`\${Math.round(t/1024)} KB\`:\`\${(t/(1024*1024)).toFixed(1)} MB\`}function Tn(e,t=0,n=0,r=0){let i=Math.max(0,Math.min(1,Number(r)||0));if(e==="scan")return null;if(e==="pack"||e==="saved")return Math.max(i,1);let o=Number(n)||0;if(o<=0)return Math.max(i,1);let s=Math.max(0,Number(t)||0);return Math.max(i,Math.min(1,s/o))}function Kt(e,t){switch(t.type){case"start":return e.k==="idle"||e.k==="failed"||e.k==="saved"?{k:"running",phase:"scan",done:0,total:0,weightDone:0,weightTotal:0,highWater:0}:e;case"cancel":return e.k==="running"?we:e;case"progress":{if(e.k!=="running")return e;if(t.phase){let n=t.done??0,r=t.total??0,i=t.weightDone??0,o=t.weightTotal??0,s=Tn(t.phase,i,o,e.highWater??0),l=s===null?e.highWater??0:s;return{k:"running",phase:t.phase,done:n,total:r,weightDone:i,weightTotal:o,highWater:l}}return{k:"running",phase:null,done:t.done,total:t.total,weightDone:0,weightTotal:0,highWater:e.highWater??0}}case"done":return e.k==="running"?{k:"saved",bytes:typeof t.bytes=="number"?t.bytes:null}:e;case"fail":return{k:"failed",error:t.error};case"dismissError":return e.k==="failed"?we:e;case"settle":return e.k==="saved"?we:e;default:return e}}function Gt(e,t=0){let n={verb:"",meta:"",label:"",ratio:null,hint:"",phase:""},r=Number(t)||0;switch(e.k){case"idle":{let i=r>0?\`Export \${r} \${r===1?"layer":"layers"}\`:"Export document";return{...n,tone:"idle",verb:i,label:i,disabled:!1}}case"running":{let i="Exporting",o=e.phase?e.phase==="scan"?null:e.highWater??0:e.total?Math.min(.99,Math.max(0,e.done/e.total)):null,s=o===null?null:Math.min(99,Math.floor(o*100)),l=e.phase==="scan"?Math.max(0,Number(e.done)||0):0,u=e.phase==="scan"?l>0?\`\${l} \${l===1?"node":"nodes"}\`:"":s!==null&&s>0?\`\${s}%\`:"",d=u?\`\${i} \${u}\`:i;return{...n,tone:"running",verb:i,meta:u,label:d,disabled:!0,ratio:o,phase:e.phase||""}}case"saved":{let i="Saved",o=e.bytes!=null?En(e.bytes):"";return{...n,tone:"saved",verb:i,meta:o,label:o?\`\${i} \${o}\`:i,disabled:!1}}case"failed":return{...n,tone:"failed",verb:"Retry",label:"Retry",disabled:!1,hint:String(e.error).split(\`
\`)[0]};default:return{...n,tone:"idle",verb:"Export document",label:"Export document",disabled:!0}}}var yt=200,wn=10;function zt(e){return e<0?0:e>1?1:e}function In(e){let t=zt(e);return t>=1?1:1-Math.pow(2,-wn*t)}function D(e,t,n){return e+(t-e)*n}var $t=R.btn+H,Mn=Ke+H,Yt=-H;function xt({k:e="idle",queueCount:t=0,hasFreshSel:n=!1,hasError:r=!1}={}){let i=Math.max(0,Math.round(Number(t)||0)),o=e==="running"||e==="saved",s=!o&&i>0,l=!o&&!!r,u=gt({k:e,queueCount:i}),d=Wt({k:e,queueCount:i,hasError:l}),f=l?G+H:0,m=e!=="running",v=e==="running",A=!o&&!!n,E=s;return{k:e,queueCount:i,scrollable:s&&i>Ge,bodyH:u,errH:f,hostH:d,queueOpacity:s?1:0,queueY:s?0:Yt,stageOpacity:o?1:0,stageY:o?0:Yt,stageAlive:o,errOpacity:l?1:0,statusIconW:o?Mn:0,statusIconOpacity:o?1:0,pinW:A?$t:0,clearW:E?$t:0,goW:m?R.btn:0,cancelW:v?R.btn:0,pinOpacity:A?1:0,clearOpacity:E?1:0,goOpacity:m?1:0,cancelOpacity:v?1:0}}function Me(e,t,n=yt){return{type:"transition",from:{...e},to:{...t},durationMs:Math.max(0,Number(n)||0)}}function Ae(e,t){let{from:n,to:r,durationMs:i}=e,o=i<=0?1:zt(t/i),s=In(o),l=Math.max(ue,Math.min(ht,Math.round(D(n.hostH,r.hostH,s)))),u=Math.max(0,Math.round(D(n.errH,r.errH,s))),d=Math.max(0,l-ue-u),f=Number(D(n.queueOpacity,r.queueOpacity,s).toFixed(4)),m=Number(D(n.stageOpacity,r.stageOpacity,s).toFixed(4)),v=Number(D(n.errOpacity,r.errOpacity,s).toFixed(4));return{rawT:o,e:s,done:o>=1,k:r.k,queueCount:r.queueCount,hostH:l,errH:u,bodyH:d,scrollable:!!(r.scrollable&&o>=1),stageKeepAlive:!!(r.stageAlive||n.stageAlive&&o<1),queueOpacity:f,queueY:Number(D(n.queueY,r.queueY,s).toFixed(2)),queueVisible:f>.005||r.queueOpacity>0,stageOpacity:m,stageY:Number(D(n.stageY,r.stageY,s).toFixed(2)),stageVisible:m>.005||r.stageOpacity>0,errOpacity:v,errVisible:u>0||v>.005||r.errOpacity>0,statusIconW:Number(D(n.statusIconW,r.statusIconW,s).toFixed(2)),statusIconOpacity:Number(D(n.statusIconOpacity,r.statusIconOpacity,s).toFixed(4)),pinW:Number(D(n.pinW,r.pinW,s).toFixed(2)),clearW:Number(D(n.clearW,r.clearW,s).toFixed(2)),goW:Number(D(n.goW,r.goW,s).toFixed(2)),cancelW:Number(D(n.cancelW,r.cancelW,s).toFixed(2)),pinOpacity:Number(D(n.pinOpacity,r.pinOpacity,s).toFixed(4)),clearOpacity:Number(D(n.clearOpacity,r.clearOpacity,s).toFixed(4)),goOpacity:Number(D(n.goOpacity,r.goOpacity,s).toFixed(4)),cancelOpacity:Number(D(n.cancelOpacity,r.cancelOpacity,s).toFixed(4))}}function Xt(e,t){return{k:t.k,queueCount:t.queueCount,scrollable:e.scrollable,bodyH:e.bodyH,errH:e.errH,hostH:e.hostH,queueOpacity:e.queueOpacity,queueY:e.queueY,stageOpacity:e.stageOpacity,stageY:e.stageY,stageAlive:e.stageKeepAlive,errOpacity:e.errOpacity,statusIconW:e.statusIconW,statusIconOpacity:e.statusIconOpacity,pinW:e.pinW,clearW:e.clearW,goW:e.goW,cancelW:e.cancelW,pinOpacity:e.pinOpacity,clearOpacity:e.clearOpacity,goOpacity:e.goOpacity,cancelOpacity:e.cancelOpacity}}var Se=650,Xe=40;function Vt(e){let t=String(e??"document"),n=2166136261;for(let r=0;r<t.length;r+=1)n^=t.charCodeAt(r),n=Math.imul(n,16777619);return(n>>>0)%1e5/100}var An={a:[.84,.87,.93],b:[.64,.68,.76],c:[.76,.79,.86],d:[.52,.57,.66]},Sn={a:[.18,.2,.25],b:[.34,.37,.44],c:[.24,.27,.33],d:[.44,.48,.55]};function fe(e){let t=Number(e);return Number.isFinite(t)?t<=0?0:t>=1?1:t:0}function ze(e){return 1-(1-fe(e))**3}function bt(e,t,n){if(t===e)return n>=t?1:0;let r=fe((n-e)/(t-e));return r*r*(3-2*r)}function kn(e,t){let n=Math.max(1,Math.min(Number(e)||0,Number(t)||0)),r=(Number(e)||n)/n*.45+.55,i=(Number(t)||n)/n*.45+.55;return Math.hypot(r,i)*1.1+.22}function On(e,t,n,r=10,i=8){let o=Math.min(4,Array.isArray(e)?e.length:0);if(o<=0)return[];let s=Math.max(1,t-r*2),l=Math.max(1,n-r*2);if(o===1)return[{x:r,y:r,w:s,h:l}];let u=m=>Math.max(1,Number(m&&m.w)||1)/Math.max(1,Number(m&&m.h)||1);if(o===2){if((u(e[0])+u(e[1]))/2>1.8){let A=(l-i)/2;return[{x:r,y:r,w:s,h:A},{x:r,y:r+A+i,w:s,h:A}]}let v=(s-i)/2;return[{x:r,y:r,w:v,h:l},{x:r+v+i,y:r,w:v,h:l}]}let d=(s-i)/2,f=(l-i)/2;return o===3?[{x:r,y:r,w:d,h:f},{x:r+d+i,y:r,w:d,h:f},{x:(t-d)/2,y:r+f+i,w:d,h:f}]:[{x:r,y:r,w:d,h:f},{x:r+d+i,y:r,w:d,h:f},{x:r,y:r+f+i,w:d,h:f},{x:r+d+i,y:r+f+i,w:d,h:f}]}function _n({phase:e="scan",ratio:t=null,elapsedMs:n=0,hasTex:r=!1,texElapsedMs:i=0,finishMs:o=null,startFront:s=null,maxFront:l=1.65,reducedMotion:u=!1}={}){let d=Number.isFinite(Number(l))&&Number(l)>0?Number(l):1.65,f=ze(n/450);if(o!=null&&Number.isFinite(o)&&o>=0){let v=fe(o/Se),A=ze(v),E=s!=null&&Number.isFinite(s)?s:-.08+Math.pow(.96,.72)*(d*.88);return{uFront:E+(d+.25-E)*A,uLoad:(1-ze(v/.45))*.85,uPre:0,uK:(u?.2:.6)*(1-bt(.25,1,v))}}if(e==="scan"||t===null||t===void 0)return{uLoad:f,uPre:r?.35*ze(i/700):0,uFront:-1,uK:1};let m=Math.min(.96,fe(t));return{uFront:-.08+Math.pow(m,.72)*(d*.88),uPre:r?bt(0,.35,m)*.85*(1-bt(.85,1,m)):0,uLoad:f*(1-.15*m),uK:u?.2:.78-.18*m}}var Rn=\`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
\`,Dn=\`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uHover;
uniform float uDpr, uT, uAge, uPulse, uLoad, uPre, uFront, uK, uSeed, uRadius, uDark;
uniform vec3 uA, uB, uC, uD;
uniform sampler2D uTex;
uniform float uHasTex;

float sq(float x) { return x * x; }
vec3 sq3(vec3 x) { return x * x; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float field(vec2 q, float t, float wall, float th) {
  float l = length(q);
  vec2 w = rot(t * 0.16 + 0.5 * sin(t * 0.23 + l * 1.6)) * q;
  float n = sin(w.x * 2.2 + 1.2 * sin(w.y * 1.6 + t * 0.45) + t * 0.6);
  float m = sin(w.y * 1.8 - t * 0.38 + 1.0 * sin(w.x * 1.4 - t * 0.3));
  float f = n * 0.6 + m * 0.4;
  float e = sin(th - t * 0.65 + 1.2 * sin(t * 0.27));
  f = mix(f, e * 0.9 + f * 0.25, wall);
  return smoothstep(-0.8, 1.0, f);
}

float dots(vec2 p, float pitch, float r, float soft) {
  vec2 g = vec2(pitch, pitch * 1.7320508);
  vec2 a = mod(p, g) - g * 0.5;
  vec2 b = mod(p + g * 0.5, g) - g * 0.5;
  float d = min(length(a), length(b));
  return 1.0 - smoothstep(r - soft, r + soft, d);
}

vec3 picture(vec2 uv, float s) {
  vec2 p = uv * 2.0 - 1.0;
  float a = sin(p.x * 1.7 + s * 3.1 + 1.3 * sin(p.y * 1.3 + s));
  float b = sin(p.y * 2.1 - s * 2.3 + 1.1 * sin(p.x * 1.9 - s * 1.7));
  float c = sin((p.x + p.y) * 1.2 + s * 5.0);
  vec3 col = mix(uA, uB, a * 0.5 + 0.5);
  col = mix(col, uC, smoothstep(-0.2, 0.8, b) * 0.7);
  col = mix(col, uD, smoothstep(0.2, 1.0, c) * 0.6);
  float d = length(p - vec2(sin(s * 4.0) * 0.4, cos(s * 2.7) * 0.35));
  col += (1.0 - smoothstep(0.0, 0.9, d)) * 0.22;
  col *= 0.78 + 0.22 * uv.y;
  return clamp(col, 0.0, 1.0);
}

float h1(float n) { return fract(sin(n * 1.731 + 0.37) * 143.758); }

float ringShape(vec2 q, float seed, float t) {
  vec2 o = (vec2(h1(seed), h1(seed + 3.1)) - 0.5) * 0.34;
  vec2 p = q - o;
  float a = atan(p.y, p.x);
  return length(p) * (1.0
    + (0.03 + 0.05 * h1(seed + 5.3)) * sin(2.0 * a + 6.28 * h1(seed + 7.7) + t * 0.45)
    + (0.02 + 0.04 * h1(seed + 9.1)) * sin(3.0 * a + 6.28 * h1(seed + 1.9) + t * 0.7)
    + 0.018 * sin(5.0 * a + 6.28 * h1(seed + 4.4) - t * 1.1));
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = h1(i.x + i.y * 57.0);
  float b = h1(i.x + 1.0 + i.y * 57.0);
  float c = h1(i.x + (i.y + 1.0) * 57.0);
  float d = h1(i.x + 1.0 + (i.y + 1.0) * 57.0);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float w = 0.5;
  for (int i = 0; i < 5; i++) {
    v += w * vnoise(p);
    p = rot(0.6) * p * 2.03 + 11.7;
    w *= 0.5;
  }
  return v;
}

float depth(vec2 uv) {
  float s = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7854;
    vec4 tex = texture2D(uTex, uv + vec2(cos(a), sin(a)) * 0.022);
    s += dot(tex.rgb, vec3(0.3, 0.59, 0.11)) * tex.a;
  }
  return 1.0 - s / 8.0;
}

vec4 photoRgba(vec2 uv, float k) {
  float d = depth(uv);
  vec2 dir = uv - 0.5;
  vec2 p = uv - dir * k * (0.1 + 0.22 * d);
  vec2 ca = dir * 0.008 * k;
  vec4 cG = texture2D(uTex, p);
  float r = texture2D(uTex, p - ca).r;
  float b = texture2D(uTex, p + ca).b;
  return vec4(r, cG.g, b, cG.a);
}

void main() {
  vec2 res = uRes / uDpr;
  vec2 px = gl_FragCoord.xy / uDpr;
  vec2 c = px - res * 0.5;
  vec2 q = c / (min(res.x, res.y) * 0.5);
  float t = uT;

  float inside = -sdBox(c, res * 0.5, uRadius);
  float edge = smoothstep(0.0, 10.0, inside);
  float span = min(res.x, res.y) * 0.5;
  float rim = -sdBox(c, res * 0.5, span * 0.9) / span;
  float wall = 1.0 - smoothstep(0.0, 0.55, rim);
  vec2 ed = (res * 0.5 - abs(c)) / span;
  float corner = (1.0 - smoothstep(0.0, 0.6, ed.x)) * (1.0 - smoothstep(0.0, 0.6, ed.y));
  float th = atan(c.y / res.y, c.x / res.x);

  float pitch = 3.2;
  float P = 1.45;
  float age = mod(uAge, P);
  float age2 = age + P;
  float seedBase = floor(uSeed * 17.0);
  float n1 = floor(uAge / P) + seedBase;
  float n2 = n1 - 1.0;
  float R = age * (0.85 + 0.25 * h1(n1 + 2.2)) - 0.15;
  float R2 = age2 * (0.85 + 0.25 * h1(n2 + 2.2)) - 0.15;
  float w1 = 0.26 + 0.16 * h1(n1 + 8.8);
  float w2 = 0.26 + 0.16 * h1(n2 + 8.8);
  float fade = (1.0 - smoothstep(1.6, 2.9, age)) * smoothstep(0.0, 0.7, age);
  float fade2 = (1.0 - smoothstep(1.6, 2.9, age2)) * step(P, uAge);

  vec2 qr = mix(q, c / (res * 0.5), 0.55);
  float qrl = length(qr);
  float qra = atan(qr.y, qr.x);
  float qn = qrl * (1.0
    + 0.045 * sin(2.0 * qra + uT * 0.45 + 4.1 + uSeed * 1.7)
    + 0.03 * sin(3.0 * qra + uT * 0.7 + uSeed * 2.3)
    + 0.015 * sin(5.0 * qra - uT * 1.1 + 1.7 + uSeed * 3.1));

  vec2 dm = q - uMouse;
  float mh = exp(-dot(dm, dm) / 0.16) * uHover;
  float s1 = ringShape(q, n1, uT) - mh * 0.6;
  float s2 = ringShape(q, n2, uT) - mh * 0.6;
  float ring = exp(-sq((s1 - R) / w1)) * fade
    + exp(-sq((s2 - R2) / w2)) * fade2;
  float tilt = 0.38 + (h1(uSeed * 0.37) - 0.5) * 0.52;
  vec2 lp = rot(tilt) * (c - normalize(c + 1e-4) * ring * 10.0 + normalize(dm + 1e-4) * mh * 14.0);
  lp += 4.2 * vec2(
    sin(q.y * 1.8 + t * 0.32) + sin(q.x * 1.2 - t * 0.2),
    cos(q.x * 1.7 - t * 0.28) + sin(q.y * 1.4 + t * 0.22)
  );
  float soft = 0.55 + (1.0 - edge) * 1.5;

  float fr = field(q, t, wall, th);
  float fg = field(q, t + 0.03, wall, th);
  float fb = field(q, t + 0.06, wall, th);
  vec3 Rc = R + vec3(-0.018, 0.0, 0.018);
  vec3 R2c = R2 + vec3(-0.018, 0.0, 0.018);
  vec3 bend = (vec3(fr, fg, fb) - 0.5) * 0.85;
  vec3 qw1 = vec3(s1) + bend;
  vec3 qw2 = vec3(s2) + bend;
  vec3 rings = min(vec3(1.0), 1.2 * (
    exp(-sq3((qw1 - Rc) / w1)) * fade +
    exp(-sq3((qw2 - R2c) / w2)) * fade2));
  rings *= mix(0.65, 1.0, uPulse);
  fr = rings.r;
  fg = rings.g;
  fb = rings.b;
  vec2 o1 = vec2(pitch * 0.5, pitch * 0.2887);
  vec2 o2 = vec2(0.0, pitch * 0.5774);
  vec3 f = max(vec3(fr, fg, fb), vec3(0.08 * fade));
  vec3 r = pitch * 0.32 * (0.35 + 0.65 * f);
  vec3 dd = vec3(
    dots(lp + o1, pitch, r.r, soft),
    dots(lp, pitch, r.g, soft),
    dots(lp + o2, pitch, r.b, soft)
  );
  dd = mix(vec3(dot(dd, vec3(0.333))), dd, 0.28);
  vec3 load = (dd * 0.55 + 0.25) * f * sqrt(f) * (1.0 + 0.65 * corner) * (1.0 + 1.8 * mh)
    * (1.0 + mix(0.35, 0.9, uDark) * (1.0 - smoothstep(0.0, span * 0.32, inside)))
    * edge * uLoad;

  vec2 uv = px / res;
  vec2 wob = vec2(
    sin(uv.y * 7.0 + t * 3.0) + sin(uv.x * 4.3 - t * 2.0),
    cos(uv.x * 6.0 - t * 2.5) + sin(uv.y * 5.1 + t * 1.7)
  );
  float show = (1.0 - smoothstep(uFront - 0.14, uFront + 0.04, qn)) * step(-0.2, uFront);
  float K = exp(-sq((qrl - uFront) / 0.18)) * uK;
  vec2 uw = 0.5 + (uv - 0.5) * (1.0 - 0.12 * K) + wob * 0.018 * K;
  vec4 picSample = uHasTex > 0.5
    ? photoRgba(0.5 + (uv - 0.5) + wob * 0.008 * K, K)
    : vec4(picture(uw, uSeed), 1.0);
  float hd = dots(lp, pitch * 1.15, pitch * 0.36, 1.0);
  vec3 tintLift = mix(vec3(-0.02), vec3(0.06), uDark);
  vec3 pic = clamp(mix(picSample.rgb, picSample.rgb * (0.68 + 0.44 * hd) + tintLift * hd, K * 0.55), 0.0, 1.0);
  pic *= mix(1.0, edge, K * 0.45);
  float picAlpha = clamp(picSample.a, 0.0, 1.0);

  float la = max(load.r, max(load.g, load.b));
  vec3 lightInk = vec3(0.11, 0.12, 0.15) + (load - vec3(la)) * 0.18;
  vec3 lrgb = mix(lightInk, load, uDark);
  float lal = mix(la * 0.62, la, uDark);

  if (uHasTex > 0.5 && uPre > 0.0) {
    vec4 srcSample = texture2D(uTex, uv);
    vec3 src = srcSample.rgb;
    vec2 e = vec2(0.004, 0.0);
    float l0 = dot(src, vec3(0.3, 0.59, 0.11));
    float gx = dot(texture2D(uTex, uv + e.xy).rgb - texture2D(uTex, uv - e.xy).rgb, vec3(0.33));
    float gy = dot(texture2D(uTex, uv + e.yx).rgb - texture2D(uTex, uv - e.yx).rgb, vec3(0.33));
    float detail = smoothstep(0.03, 0.25, length(vec2(gx, gy))) * (1.0 - smoothstep(0.85, 0.97, l0));
    float n = fbm(uv * vec2(3.2, 4.0) + vec2(uT * 0.05, -uT * 0.03));
    float vis = smoothstep(0.45, 1.0, detail + (n - 0.5) * 0.45) * uPre * edge * srcSample.a;
    float dotMask = dot(dd, vec3(0.333));
    vec3 darkPre = max(lrgb, src * (0.45 + 0.55 * vis));
    vec3 lightPre = mix(lrgb, src, vis * dotMask * 0.42);
    lrgb = mix(lightPre, darkPre, uDark);
    lal = max(lal, vis * mix(dotMask * 0.16, 0.38, uDark));
  }

  vec4 outc = mix(vec4(clamp(lrgb, 0.0, 1.0), clamp(lal, 0.0, 1.0)), vec4(pic, picAlpha), show);
  vec3 Fc = uFront + vec3(-0.022, 0.0, 0.022);
  vec3 fring = exp(-sq3((vec3(qn) - Fc) / 0.11)) * uK * edge
    * step(-0.2, uFront) * (0.45 + 0.85 * dot(dd, vec3(0.333)));
  float fmax = max(fring.r, max(fring.g, fring.b));
  float darkA = min(1.0, fmax * 0.72);
  float lightA = min(0.55, fmax * 0.55);
  vec3 darkRgb = outc.rgb + fring * 0.72;
  vec3 lightRgb = mix(outc.rgb, vec3(0.84, 0.86, 0.90), lightA * 0.55);
  outc.rgb = mix(lightRgb, darkRgb, uDark);
  outc.a = clamp(max(outc.a, mix(lightA, darkA, uDark)), 0.0, 1.0);
  gl_FragColor = vec4(clamp(outc.rgb, 0.0, 1.0) * outc.a, outc.a);
}
\`;function jt(e,{orbCircles:t=[],getDark:n=()=>!0,defaultWidth:r=Ye,defaultHeight:i=Z}={}){let o=null,s=!1,l=null,u=null,d=null,f=null,m=[],v=!1,A=!1,E=0,q=0,j=0,_=0,qe=0,ye=!1,xe="scan",C=null,re=0,ct=null,lt=0,be=0,He=1,k=1,Le=0,Pe=-1,ce={x:0,y:0,on:0},X={x:0,y:0,on:0},kt=typeof window<"u"&&window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null;function Ot(){return!!(kt&&kt.matches)}function hn(){if(!e)return!1;try{o=e.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1})}catch(y){console.error("[plugin:canvas]",y),o=null}if(!o)return!1;let a=(y,S)=>{let x=o.createShader(y);return o.shaderSource(x,S),o.compileShader(x),o.getShaderParameter(x,o.COMPILE_STATUS)?x:(o.deleteShader(x),null)},c=a(o.VERTEX_SHADER,Rn),p=a(o.FRAGMENT_SHADER,Dn);if(!c||!p)return c&&o.deleteShader(c),p&&o.deleteShader(p),o=null,!1;if(l=o.createProgram(),o.attachShader(l,c),o.attachShader(l,p),o.linkProgram(l),o.deleteShader(c),o.deleteShader(p),!o.getProgramParameter(l,o.LINK_STATUS))return o.deleteProgram(l),l=null,o=null,!1;o.useProgram(l);let b=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,b),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),o.STATIC_DRAW);let g=o.getAttribLocation(l,"aPos");o.enableVertexAttribArray(g),o.vertexAttribPointer(g,2,o.FLOAT,!1,0,0),u={};for(let y of["uRes","uMouse","uHover","uDpr","uT","uAge","uPulse","uLoad","uPre","uFront","uK","uSeed","uRadius","uDark","uA","uB","uC","uD","uTex","uHasTex"])u[y]=o.getUniformLocation(l,y);return ut(),o.uniform1f(u.uHasTex,0),!0}function ut(){if(!s||!o||!u)return;let a=!!n(),c=a?An:Sn;o.useProgram(l),o.uniform3fv(u.uA,c.a),o.uniform3fv(u.uB,c.b),o.uniform3fv(u.uC,c.c),o.uniform3fv(u.uD,c.d),o.uniform1f(u.uDark,a?1:0)}function dt(){if(!e)return;k=Math.min(2,typeof window<"u"&&window.devicePixelRatio||1);let a=Math.max(1,Math.round((e.clientWidth||r)*k)),c=Math.max(1,Math.round((e.clientHeight||i)*k));(e.width!==a||e.height!==c)&&(e.width=a,e.height=c),s&&o&&o.viewport(0,0,e.width,e.height)}if(s=hn(),!s&&e)try{f=e.getContext("2d")}catch(a){console.error("[plugin:canvas]",a),f=null}dt(),e&&e.addEventListener("webglcontextlost",a=>{a.preventDefault(),s=!1,o=null,l=null,u=null,d=null}),typeof MutationObserver<"u"&&typeof document<"u"&&new MutationObserver(ut).observe(document.documentElement,{attributes:!0,attributeFilter:["class","style"]});let gn=a=>{if(!v||!e)return;let c=e.getBoundingClientRect(),p=Math.max(1,Math.min(c.width,c.height)/2);ce.x=(a.clientX-c.left-c.width/2)/p,ce.y=-(a.clientY-c.top-c.height/2)/p,ce.on=a.clientX>=c.left&&a.clientX<=c.right&&a.clientY>=c.top&&a.clientY<=c.bottom?1:0};typeof window<"u"&&window.addEventListener("pointermove",gn);function _t(a){if(!(!t||!t.length)){He+=(1-He)*Math.min(1,1.5*a),be+=a*He;for(let c=0;c<t.length;c+=1){let p=t[c];if(!p)continue;if(Ot()){let y=c*Math.PI/2;p.setAttribute("cx",(7+Math.cos(y)*3.6).toFixed(2)),p.setAttribute("cy",(7+Math.sin(y)*3.6).toFixed(2)),p.setAttribute("r","1.05");continue}let b=1.6*be+c*Math.PI/2,g=3.6+1.6*Math.sin(2.2*be+1.3*c);p.setAttribute("cx",(7+Math.cos(b)*g).toFixed(2)),p.setAttribute("cy",(7+Math.sin(b)*g).toFixed(2)),p.setAttribute("r",(1.05+.35*Math.sin(2.2*be+1.3*c+1.6)).toFixed(2))}}}function Rt(a,c,p,b,g,y,S){a.save(),a.beginPath(),a.moveTo(c+y,p),a.arcTo(c+b,p,c+b,p+g,y),a.arcTo(c+b,p+g,c,p+g,y),a.arcTo(c,p+g,c,p,y),a.arcTo(c,p,c+b,p,y),a.closePath(),a.fillStyle=S?"rgba(255, 255, 255, 0.045)":"rgba(0, 0, 0, 0.035)",a.fill(),a.lineWidth=k,a.strokeStyle=S?"rgba(255, 255, 255, 0.08)":"rgba(0, 0, 0, 0.08)",a.stroke(),a.restore()}function yn(a,c,p,b){let g=b.width,y=b.height,S=b.getContext("2d");S.clearRect(0,0,g,y);let x=Math.max(1,Number(c)||a.naturalWidth||g),I=Math.max(1,Number(p)||a.naturalHeight||y),F=x/I;if(Math.max(x,I)<160||F<.9||F>2.6){let M=!!n(),W=12*k,K=Math.max(1,g-W*2),Ue=Math.max(1,y-W*2),ve=Math.max(x,I)<64,Ce=Math.max(ve?2*k:1,(a.naturalWidth||x)/x),We=ve?2.2*k:1.5*k,Ee=Math.min(We,Ce,K/x,Ue/I),ft=x*Ee,pt=I*Ee;if(Math.max(x,I)<160){let Ft=14*k,Nt=ft+Ft*2,qt=pt+Ft*2;Rt(S,(g-Nt)/2,(y-qt)/2,Nt,qt,12*k,M)}S.drawImage(a,(g-ft)/2,(y-pt)/2,ft,pt)}else{let M=Math.max(g/x,y/I),W=x*M,K=I*M;S.drawImage(a,(g-W)/2,Math.min(0,(y-K)*.25),W,K)}}function xn(a,c){let p=c.width,b=c.height,g=c.getContext("2d");g.clearRect(0,0,p,b);let y=!!n(),S=On(a,p,b,10*k,8*k),x=8*k,I=4*k;for(let F=0;F<S.length;F+=1){let O=a[F],M=S[F];if(!O||!M)continue;Rt(g,M.x,M.y,M.w,M.h,x,y);let W=Math.max(1,M.w-I*2),K=Math.max(1,M.h-I*2),Ue=Math.max(1,Number(O.w)||O.img.naturalWidth||W),ve=Math.max(1,Number(O.h)||O.img.naturalHeight||K),Ce=Math.min(2.2*k,W/Ue,K/ve),We=Ue*Ce,Ee=ve*Ce;g.drawImage(O.img,M.x+(M.w-We)/2,M.y+(M.h-Ee)/2,We,Ee)}}function Dt(a,c){if(!(!a||!a.length)){if(a.length===1){let p=a[0];yn(p.img,p.w,p.h,c);return}xn(a,c)}}function bn(a,c,p){if(!f||!e)return;let b=e.width,g=e.height,y=!!n();f.clearRect(0,0,b,g);let S=m.filter(Boolean);if(S.length&&c.uFront>-.2){let I=fe((c.uFront+.1)/p);f.save(),f.beginPath(),f.arc(b/2,g/2,Math.hypot(b,g)*.55*I,0,Math.PI*2),f.clip(),Dt(S,e),f.restore()}let x=(.14+.08*Math.sin(a/350))*c.uLoad;if(x>.01){f.strokeStyle=y?\`rgba(220, 228, 240, \${x.toFixed(3)})\`:\`rgba(30, 34, 42, \${x.toFixed(3)})\`,f.lineWidth=1.5*k;let I=Math.min(b,g)*(.22+.08*Math.sin(a/420));f.beginPath(),f.arc(b/2,g/2,I,0,Math.PI*2),f.stroke()}}function Be(a){if(!v)return;let c=Math.min(100,Math.max(0,a-j));j=a;let p=c/1e3;if(A||_t(p),C!==null){let M=Math.min(1,c/120);re+=(C-re)*M,Math.abs(C-re)<.001&&(re=C)}let b=e&&e.clientWidth||(e?e.width/k:r),g=e&&e.clientHeight||(e?e.height/k:i),y=kn(b,g),S=a-q,x=ye?Math.max(0,a-qe):0,I=A?Math.max(0,a-_):null,F=Ot(),O=_n({phase:xe,ratio:C===null?null:re,elapsedMs:S,hasTex:ye,texElapsedMs:x,finishMs:I,startFront:ct,maxFront:y,reducedMotion:F});if(Pe=O.uFront,!s||!o||!u)bn(a,O,y);else{let M=Math.min(1,c/120);X.x+=(ce.x-X.x)*M,X.y+=(ce.y-X.y)*M;let W=ce.on*(A||F?0:1);X.on+=(W-X.on)*Math.min(1,c/250);let K=F?0:S/1e3;o.useProgram(l),o.uniform2f(u.uRes,e.width,e.height),o.uniform1f(u.uDpr,k),o.uniform1f(u.uRadius,Ie),o.uniform1f(u.uT,K*1.3+lt*.73),o.uniform1f(u.uSeed,lt),o.uniform1f(u.uAge,K),o.uniform1f(u.uPulse,F?0:1),o.uniform2f(u.uMouse,X.x,X.y),o.uniform1f(u.uHover,X.on),o.uniform1f(u.uLoad,O.uLoad),o.uniform1f(u.uPre,O.uPre),o.uniform1f(u.uFront,O.uFront),o.uniform1f(u.uK,O.uK),o.uniform1f(u.uHasTex,ye?1:0),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.drawArrays(o.TRIANGLE_STRIP,0,4)}if(A&&I>=Se+Xe){v=!1,E=0;return}E=requestAnimationFrame(Be)}return{start({seed:a=0}={}){let c=performance.now();v=!0,A=!1,q=c,j=c,_=0,xe="scan",C=null,re=0,ct=null,Pe=-1,lt=Number.isFinite(Number(a))?Number(a):0,be=0,He=1,_t(0),dt(),ut(),!E&&typeof requestAnimationFrame=="function"&&(E=requestAnimationFrame(Be))},setProgress(a,c){if(xe=a||"scan",xe==="scan"||c===null||c===void 0)return;let p=fe(c);C=C===null?p:Math.max(C,p)},setImage(a,c,p,b={}){if(!a)return;let g=Number(b.total)>1,y=g?Math.max(0,Math.min(3,Math.floor(Number(b.index)||0))):0;g||(Le+=1,m=[]);let S=Le,x=new Image,I=()=>{A&&!v&&!E&&(v=!0,Be(Math.max(performance.now(),_+Se+Xe)),v=!1,E&&(cancelAnimationFrame(E),E=0))};x.onload=()=>{if(S!==Le)return;m[y]={img:x,w:c,h:p};let F=m.filter(Boolean);if(ye=F.length>0,qe||(qe=performance.now()),!s||!o||!u){I();return}dt();let O=document.createElement("canvas");O.width=Math.max(1,e.width),O.height=Math.max(1,e.height),Dt(F,O),d&&(o.deleteTexture(d),d=null),d=o.createTexture(),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,O),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.useProgram(l),o.uniform1i(u.uTex,0),o.uniform1f(u.uHasTex,1),I()},x.src=a},complete(){A||(A=!0,_=performance.now(),ct=Pe>=-.08?Pe:-.08,C===null&&(xe="pack",C=1,re=1),!E&&v&&typeof requestAnimationFrame=="function"&&(j=performance.now(),E=requestAnimationFrame(Be)))},stop(){v=!1,E&&(cancelAnimationFrame(E),E=0)},clearImage(){Le+=1,ye=!1,qe=0,m=[],s&&o&&d&&(o.deleteTexture(d),d=null),s&&o&&u&&(o.useProgram(l),o.uniform1f(u.uHasTex,0))}}}function Zt(e){if(!Array.isArray(e))throw new Error("zipStore: files array required");if(e.length>65535)throw new Error(\`zipStore: too many entries (\${e.length} > 65535)\`);let t=new TextEncoder,n=[],r=[],i=new Set,o=0;for(let d of e){if(!d||typeof d.name!="string"||!d.name)throw new Error("zipStore: every entry must have a non-empty string name");if(i.has(d.name))throw new Error(\`zipStore: duplicate entry name \${JSON.stringify(d.name)}\`);i.add(d.name);let f=d.data instanceof Uint8Array?d.data:new Uint8Array(d.data);if(f.length>4294967295)throw new Error(\`zipStore: entry \${d.name} exceeds 4GB ZIP32 limit\`);let m=t.encode(d.name);if(m.length>65535)throw new Error(\`zipStore: entry name \${d.name} exceeds 65535 bytes\`);let v=Nn(f),A=30+m.length;if(o+A+f.length>4294967295)throw new Error("zipStore: archive exceeds 4GB ZIP32 limit");let E=new Uint8Array(A),q=new DataView(E.buffer);q.setUint32(0,67324752,!0),q.setUint16(4,20,!0),q.setUint16(6,2048,!0),q.setUint16(8,0,!0),q.setUint16(10,0,!0),q.setUint16(12,33,!0),q.setUint32(14,v,!0),q.setUint32(18,f.length,!0),q.setUint32(22,f.length,!0),q.setUint16(26,m.length,!0),q.setUint16(28,0,!0),E.set(m,30),n.push(E,f);let j=new Uint8Array(46+m.length),_=new DataView(j.buffer);_.setUint32(0,33639248,!0),_.setUint16(4,20,!0),_.setUint16(6,20,!0),_.setUint16(8,2048,!0),_.setUint16(10,0,!0),_.setUint16(12,0,!0),_.setUint16(14,33,!0),_.setUint32(16,v,!0),_.setUint32(20,f.length,!0),_.setUint32(24,f.length,!0),_.setUint16(28,m.length,!0),_.setUint32(42,o,!0),j.set(m,46),r.push(j),o+=E.length+f.length}let s=r.reduce((d,f)=>d+f.length,0),l=new Uint8Array(22),u=new DataView(l.buffer);return u.setUint32(0,101010256,!0),u.setUint16(8,e.length,!0),u.setUint16(10,e.length,!0),u.setUint32(12,s,!0),u.setUint32(16,o,!0),new Blob([...n,...r,l],{type:"application/zip"})}var Fn=(()=>{let e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let r=0;r<8;r++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function Nn(e){let t=4294967295;for(let n=0;n<e.length;n++)t=Fn[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function ke(e){let t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}var qn=/\\(figma\\)([A-Za-z0-9+/=]+)\\(\\/figma\\)/,Hn=/\\(figmeta\\)([A-Za-z0-9+/=]+)\\(\\/figmeta\\)/,Ln=/figma\\.com\\/(?:design|file|board|slides|proto)\\/([A-Za-z0-9]{10,40})/;function Jt(e){let t=Ln.exec(String(e??""));return t?t[1]:null}function Pn(e){let t=String(e??"").split(",").map(n=>n.split("|")[0].trim()).filter(Boolean);return[...new Set(t)]}function Qt(e,{includeFig:t=!1}={}){if(!e)return{k:"ignored",why:"no-html"};let n=qn.exec(e),r=Hn.exec(e);if(!n)return{k:"ignored",why:"no-figma"};if(!r)return{k:"ignored",why:"no-figmeta"};if(!n[1].length)return{k:"ignored",why:"empty-figma"};let i;if(t){try{i=ke(n[1])}catch{return{k:"ignored",why:"bad-figma"}}if(!i.length)return{k:"ignored",why:"empty-figma"}}let o;try{o=JSON.parse(new TextDecoder().decode(ke(r[1])))}catch{return{k:"ignored",why:"bad-figmeta"}}return{k:"copied",...t?{fig:i}:{},nodeIds:Pn(o.selectedNodeData)}}var Tt=document.getElementById("app"),Bn=document.getElementById("bodyacc"),Ve=document.getElementById("queuepanel"),et=document.getElementById("queuewell"),T=document.getElementById("brows"),je=document.getElementById("scrollthumb"),N=document.getElementById("tip"),vt=document.getElementById("errwrap"),an=document.getElementById("errtxt"),L=document.getElementById("errcopy"),nt=document.getElementById("errclose"),Ze=document.getElementById("stagepanel"),Un=document.getElementById("dotcanvas"),en=document.getElementById("orb"),Cn=document.getElementById("dockstatus"),tn=document.getElementById("statusiconslot"),Wn=document.getElementById("status"),Kn=document.getElementById("meta"),Gn=document.getElementById("pinslot"),se=document.getElementById("pin"),$n=document.getElementById("clearslot"),he=document.getElementById("qclear"),Yn=document.getElementById("goslot"),P=document.getElementById("go"),zn=document.getElementById("cancelslot"),ge=document.getElementById("cancelbtn"),Xn=document.getElementById("live"),ne=jt(Un,{orbCircles:en?[...en.querySelectorAll("circle")]:[],getDark:()=>!document.documentElement.classList.contains("figma-light"),defaultWidth:Ye,defaultHeight:Z}),Vn={"--width":R.width,"--pad-x":R.pad,"--btn":R.btn,"--stage-h":Z,"--row":G,"--row-inset":Pt,"--half-row":mt,"--list-max-h":$e,"--well-pad":de,"--gap":H,"--r-outer":Ie,"--r-inner":Bt,"--r-keycap":Ut,"--text-inset":Ct,"--icon":Ke};for(let[e,t]of Object.entries(Vn))document.documentElement.style.setProperty(e,\`\${t}px\`);var rt=typeof navigator<"u"&&/mac/i.test(navigator.platform||navigator.userAgent||""),jn=rt?"\\u2318\\u232B":"\\u2303\\u232B",cn=rt?"Meta":"Control";he&&(he.dataset.kbd=jn);var wt=Math.max(Se+Xe+710,1400),Zn=380,Jn=300,Oe=6,Qn=1400,eo=600,to=20,no=480,oo=220,nn=typeof window<"u"&&window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null,h=we,on="",Y=0,pe=null,ie=0,Je=0,_e=0,me=0,J=0,rn=-1,Re=!1,w=null,Q=0,ln=0,ot=new Map,tt=null,B=new Map,ee=[];function It(){if(pe){try{URL.revokeObjectURL(pe.url)}catch(e){console.error("[plugin:revoke]",e)}pe=null}}function ro(e){It(),pe=e}typeof window<"u"&&window.addEventListener("unload",It);var V=xt(),it=Ae(Me(V,V,0),0),U=null,un=0,$=0;function z(e){parent.postMessage({pluginMessage:e},"*")}function ae(e){let t=String(e||"").trim();!t||t===on||(on=t,Xn.textContent=t)}function Mt(){let e=T.classList.contains("is-scrollable")&&T.scrollHeight>T.clientHeight+1;if(et.classList.toggle("has-scroll",e),!e){T.classList.remove("top-more","bot-more"),je.style.height="0px",je.style.transform="";return}let t=T.scrollTop>1,n=T.scrollTop+T.clientHeight<T.scrollHeight-1;T.classList.toggle("top-more",t),T.classList.toggle("bot-more",n);let r=T.clientHeight,i=Math.max(to,Math.round(r*r/T.scrollHeight)),o=Math.max(1,T.scrollHeight-r),s=Math.round(T.scrollTop/o*(r-i));je.style.height=\`\${i}px\`,je.style.transform=\`translateY(\${s}px)\`}T.addEventListener("scroll",()=>{Mt(),et.classList.contains("has-scroll")&&(et.classList.add("is-scrolling"),Je&&clearTimeout(Je),Je=setTimeout(()=>{Je=0,et.classList.remove("is-scrolling")},eo))},{passive:!0});function io(e){if(N.textContent=e.dataset.tip||"",e.dataset.kbd){let t=document.createElement("kbd");t.textContent=e.dataset.kbd,N.appendChild(t)}}function De(e){if(!(e&&e.dataset?e.dataset.tip:""))return oe();io(e);let n=e.getBoundingClientRect();if(!n.width&&!n.height)return oe();let r=window.innerWidth,i=window.innerHeight,o=N.offsetWidth,s=N.offsetHeight,l=Math.max(R.pad,Math.min(r-R.pad-o,Math.round(n.left+n.width/2-o/2))),u;n.top>=s+Oe?u=Math.round(n.top-s-Oe):i-n.bottom>=s+Oe?u=Math.round(n.bottom+Oe):(l=Math.max(R.pad,Math.round(n.left-o-Oe)),u=Math.round(n.top+(n.height-s)/2)),N.style.left=\`\${l}px\`,N.style.top=\`\${u}px\`,N.classList.add("is-open"),N.setAttribute("aria-hidden","false")}function oe(){Q&&(clearTimeout(Q),Q=0),N.classList.contains("is-open")&&(ln=performance.now()),N.classList.remove("is-open"),N.setAttribute("aria-hidden","true"),w=null}function dn(e,{immediate:t=!1}={}){if(!e||!e.dataset||!e.dataset.tip||e.disabled){oe();return}if(Q&&(clearTimeout(Q),Q=0),w=e,t||N.classList.contains("is-open")||performance.now()-ln<=Jn){De(e);return}Q=setTimeout(()=>{Q=0,w===e&&!e.disabled&&De(e)},Zn)}document.addEventListener("pointerover",e=>{let t=e.target&&e.target.closest?e.target.closest("[data-tip]"):null;!t||t.disabled||w!==t&&dn(t,{immediate:!1})});document.addEventListener("pointerout",e=>{w&&w.contains(e.target)&&(!e.relatedTarget||!w.contains(e.relatedTarget))&&oe()});document.addEventListener("focusin",e=>{let t=e.target&&e.target.closest?e.target.closest("[data-tip]"):null;!t||t.disabled||t.matches&&t.matches(":focus-visible")&&dn(t,{immediate:!0})});document.addEventListener("focusout",e=>{w&&(w===e.target||w.contains(e.target))&&oe()});document.addEventListener("pointerdown",()=>{oe(),Fe()});function Fe(){me&&(clearTimeout(me),me=0),Tt.classList.remove("show-keys")}function so(){me||Tt.classList.contains("show-keys")||(me=setTimeout(()=>{me=0,Tt.classList.add("show-keys")},oo))}window.addEventListener("blur",Fe);document.addEventListener("visibilitychange",()=>{document.hidden&&Fe()});function Qe(e,t,n,r,i){if(e.style.width=\`\${t}px\`,e.style.opacity=String(n),e.style.pointerEvents=n>.05?"auto":"none",e.style.overflow=t>=R.btn-.1?"visible":"hidden",r){let o=!!(i&&t>4);r.disabled=!o,r.tabIndex=o?0:-1}}function st(e){it=e,e.hostH!==rn&&(rn=e.hostH,z({type:"resize",height:e.hostH})),Bn.style.height=\`\${e.bodyH}px\`,Ve.style.opacity=String(e.queueOpacity),Ve.style.transform=\`translateY(\${e.queueY}px)\`,Ve.style.visibility=e.queueVisible?"visible":"hidden",Ve.style.pointerEvents=e.queueOpacity>.05?"auto":"none",Ze.style.opacity=String(e.stageOpacity),Ze.style.transform=\`translateY(\${e.stageY}px)\`,Ze.style.visibility=e.stageVisible?"visible":"hidden",Ze.style.pointerEvents=e.stageOpacity>.05?"auto":"none",vt.style.height=\`\${e.errH}px\`,vt.style.opacity=String(e.errOpacity),vt.style.visibility=e.errVisible?"visible":"hidden";let t=e.errOpacity>.05&&h.k==="failed";L.disabled=!t,nt.disabled=!t,tn.style.width=\`\${e.statusIconW}px\`,tn.style.opacity=String(e.statusIconOpacity),Qe(Gn,e.pinW,e.pinOpacity,se,h.k!=="running"&&h.k!=="saved"),Qe($n,e.clearW,e.clearOpacity,he,h.k!=="running"&&h.k!=="saved"),Qe(Yn,e.goW,e.goOpacity,P,h.k!=="running"),Qe(zn,e.cancelW,e.cancelOpacity,ge,h.k==="running"),T.classList.toggle("is-scrollable",e.scrollable),Mt(),w&&(w.disabled||w.closest&&w.closest("#queuepanel")&&!e.queueVisible||w.closest&&w.closest("#errwrap")&&!t)&&oe(),!e.stageKeepAlive&&Re&&(Re=!1,ne.stop(),ne.clearImage())}function ao(e,t){for(let n of Object.keys(e))if(e[n]!==t[n])return!1;return!0}function fn(e){if($=0,!U)return;let t=e-un,n=Ae(U,t);st(n),n.done?(V=U.to,U=null):typeof requestAnimationFrame=="function"&&($=requestAnimationFrame(fn))}function co(e){let t=U?U.to:V;if(ao(t,e))return;if(!!(nn&&nn.matches)||typeof requestAnimationFrame!="function"){$&&(cancelAnimationFrame($),$=0);let i=Me(e,e,0);U=i,V=e,st(Ae(i,0)),U=null;return}let r=Xt(it,V);U=Me(r,e,yt),un=performance.now(),$||($=requestAnimationFrame(fn))}typeof window<"u"&&(window.__rtMotion={getTransition:()=>U,getFrame:()=>it,scrub:e=>{let t=U||Me(V,V,0);$&&(cancelAnimationFrame($),$=0);let n=Math.max(0,Math.min(1,Number(e)||0)),r=Ae(t,n*t.durationMs);return st(r),n>=1&&(V=t.to,U=null),r}});function at(e=!1){Y&&(clearTimeout(Y),Y=0),e&&Re&&(Re=!1,ne.stop())}function pn(e=wt){Y&&clearTimeout(Y),Y=setTimeout(()=>{Y=0,h.k==="saved"&&(at(!1),te({type:"settle"}))},e)}function lo(e){let t=[...T.querySelectorAll(".qrow")],n=t.indexOf(e);return n===-1?P:t[n+1]||t[n-1]||P}function sn(e,t,n=!1){if(B.has(e)){if(n){let r=lo(t);r&&typeof r.focus=="function"&&r.focus()}B.delete(e),Ne()}}function uo(e){let t=document.createElement("div");t.className="qrow",t.tabIndex=0,t.dataset.id=e.id;let n=document.createElement("span");n.className="nm",n.textContent=e.name,n.title=e.name;let r=document.createElement("span");r.className="pgn",r.textContent=e.page||"",e.page&&(r.title=e.page);let i=document.createElement("button");i.type="button",i.className="btn btn-ghost x";let o=ge&&ge.querySelector("svg");return o&&i.appendChild(o.cloneNode(!0)),i.dataset.tip="Remove",i.dataset.kbd="\\u232B",i.setAttribute("aria-label","Remove "+e.name),i.addEventListener("click",s=>{s.stopPropagation();let l=s.detail===0;l||i.blur(),sn(t.dataset.id,t,l)}),t.addEventListener("click",()=>{z({type:"focus-node",id:t.dataset.id})}),t.addEventListener("keydown",s=>{!s.ctrlKey&&!s.metaKey&&(s.key==="Delete"||s.key==="Backspace")?(s.preventDefault(),sn(t.dataset.id,t,!0)):(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),z({type:"focus-node",id:t.dataset.id}))}),t.append(n,r,i),t}function fo(){let e=[...B.values()],t=T.contains(document.activeElement)&&document.activeElement.closest(".qrow")?.dataset?.id||null,n=new Map;for(let s of[...T.querySelectorAll(".qrow")])n.set(s.dataset.id,s);let r=new Set(e.map(s=>s.id));for(let[s,l]of n)r.has(s)||(l.remove(),n.delete(s));let i=null;for(let s of e){let l=n.get(s.id);if(!l)l=uo(s);else{let d=l.querySelector(".nm");d&&d.textContent!==s.name&&(d.textContent=s.name,d.title=s.name);let f=l.querySelector(".pgn"),m=s.page||"";f&&f.textContent!==m&&(f.textContent=m,m?f.title=m:f.removeAttribute("title"))}let u=i?i.nextElementSibling:T.firstElementChild;u!==l&&T.insertBefore(l,u),i=l}if(t){let s=n.get(t);s&&document.activeElement!==s&&s.focus()}let o=new Set(e.map(s=>s.page).filter(Boolean));T.classList.toggle("multi-page",o.size>1),Mt()}function po(){if(B.size)return[...B.keys()];if(ee.length)return ee.map(e=>e.id)}function At(){let e=B.size,t=ee.filter(l=>!B.has(l.id)),n=h.k==="running"||h.k==="saved",r=e||ee.length,i=Gt(h,r),o=e>0?e===1?"1 layer":\`\${e} layers\`:ee.length>0?\`\${ee.length} selected\`:"Document",s=i.tone==="running"||i.tone==="saved"?i.verb:i.tone==="failed"?"Failed":o;if(Cn.dataset.tone=i.tone,Wn.textContent=s,Kn.textContent=i.tone==="running"||i.tone==="saved"?i.meta:"",P.dataset.tone=i.tone,P.className=i.tone==="saved"?"btn btn-sec":"btn btn-primary",P.setAttribute("aria-label",i.tone==="saved"?"Save again":i.label),P.dataset.tip=i.tone==="failed"?"Retry":i.tone==="saved"?"Save again":"Export",h.k==="failed"&&(an.textContent=i.hint||"Failed"),!n&&t.length>0){let l=t.length===1?\`Pin "\${t[0].name}" to queue\`:\`Pin \${t.length} selected layers to queue\`;se.dataset.tip="Pin",se.setAttribute("aria-label",l)}w&&N.classList.contains("is-open")&&(w===P||w===se||w===ge)&&De(w),h.k==="running"?(ne.setProgress(i.phase||"scan",i.ratio),ae(i.verb)):h.k==="saved"?ae(i.label):h.k==="failed"&&ae(i.hint||"Failed"),co(xt({k:h.k,queueCount:e,hasFreshSel:t.length>0,hasError:h.k==="failed"}))}function Ne(){At(),fo()}function te(e){let t=Kt(h,e);t!==h&&(h=t,At())}function St(){ie&&(clearTimeout(ie),ie=0),delete L.dataset.copied,L.dataset.tip="Copy"}function mo(e){_e&&(clearTimeout(_e),_e=0);let t=new Set(e),n=null;for(let r of T.querySelectorAll(".qrow")){let i=t.has(r.dataset.id);r.classList.toggle("is-dup",i),i&&!n&&(n=r)}n&&typeof n.scrollIntoView=="function"&&n.scrollIntoView({block:"nearest"}),_e=setTimeout(()=>{_e=0;for(let r of T.querySelectorAll(".qrow.is-dup"))r.classList.remove("is-dup")},no)}function Et(e){console.error(e),St(),at(!1),te({type:"fail",error:e}),z({type:"notify",error:String(e).split(\`
\`)[0]})}function ho(e){let n=[{name:"design.json",data:new TextEncoder().encode(JSON.stringify(e))}];for(let[s,l]of ot)n.push({name:s,data:l});ot.clear();let r=Zt(n),i=URL.createObjectURL(r),o="roundtrip-doc-"+new Date().toISOString().replace(/[:.]/g,"-")+".zip";return{url:i,filename:o,bytes:r.size}}function mn(e){let t=document.createElement("a");t.href=e.url,t.download=e.filename,t.rel="noopener",t.style.display="none",document.body.appendChild(t),t.click(),t.remove()}window.onmessage=e=>{let t=e.data&&e.data.pluginMessage;if(t)try{let n=Lt(t);if(!n)return;if(n.type==="cancelled"){if(n.runId!=null&&n.runId!==J)return;at(!1),te({type:"cancel"}),ae("Export cancelled");return}if(n.type==="snapshot"){if(n.runId!=null&&n.runId!==J)return;n.b64&&(h.k==="running"||h.k==="saved")&&ne.setImage("data:image/png;base64,"+n.b64,n.width,n.height,{index:n.index,total:n.total});return}if(n.type==="image"){if(n.runId!=null&&n.runId!==J)return;h.k==="running"&&ot.set(n.path,ke(n.b64));return}if(n.type==="selection"){ee=Array.isArray(n.nodes)?n.nodes:[],At();return}if(n.type==="resolved-nodes"){let r=Array.isArray(n.nodes)?n.nodes:[];if(!r.length){z({type:"notify",text:"No matching layers found in this file"});return}let i=[];for(let o of r)B.has(o.id)&&i.push(o.id),B.set(o.id,o);Ne(),i.length&&(mo(i),ae(i.length===r.length?"Already in queue":\`Added \${r.length-i.length} layers\`));return}if(n.type==="progress"){if(n.runId!=null&&n.runId!==J)return;te({type:"progress",phase:n.phase,done:n.done,total:n.total,weightDone:n.weightDone,weightTotal:n.weightTotal});return}if(n.type!=="doc"||n.runId!=null&&n.runId!==J)return;if(!n.ok)return Et(n.error);if(h.k!=="running")return;try{let r=ho(n.value);ro(r),mn(r),ne.complete(),te({type:"done",bytes:r.bytes}),pn(wt)}catch(r){Et(String(r&&r.stack||r))}}catch(n){Et(String(n&&n.stack||n))}};function go(e){if(h.k==="running")return;P.disabled=!0,Y&&(clearTimeout(Y),Y=0),It();let t=++J;St(),ot.clear(),ne.clearImage(),Re=!0,te({type:"start"});let n=e&&e.length?[...e].sort().join(","):"document",r=tt?\`\${tt}|\${n}\`:n;ne.start({seed:Vt(r)});let i={type:"export",runId:t,nodeIds:e,fileKey:tt};e||(i.scope="document"),z(i)}P.addEventListener("click",()=>{if(!P.disabled){if(h.k==="saved"&&pe){mn(pe),pn(wt);return}go(po())}});se.addEventListener("click",()=>{let e=ee.filter(t=>!B.has(t.id));if(e.length){for(let t of e)B.set(t.id,t);Ne()}});he.addEventListener("click",()=>{B.size&&(B.clear(),Ne())});ge.addEventListener("click",()=>{if(h.k!=="running")return;let e=J;J+=1,z({type:"cancel",runId:e}),at(!1),te({type:"cancel"}),ae("Export cancelled")});L.addEventListener("click",async()=>{let e=String(h&&h.error||an.textContent||"");if(e)try{if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(e);else{let t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.opacity="0",document.body.appendChild(t),t.select(),document.execCommand("copy"),t.remove()}L.dataset.copied="1",L.dataset.tip="Copied",w===L&&N.classList.contains("is-open")&&De(L),ae("Copied error to clipboard"),ie&&clearTimeout(ie),ie=setTimeout(()=>{ie=0,delete L.dataset.copied,L.dataset.tip="Copy",w===L&&N.classList.contains("is-open")&&De(L)},Qn)}catch(t){console.error("[plugin:copy]",t),z({type:"notify",error:"Copy failed: "+String(t&&t.message||t)})}});nt.addEventListener("click",()=>{St(),te({type:"dismissError"})});document.addEventListener("keydown",e=>{if(e.key===cn){!e.repeat&&!e.shiftKey&&!e.altKey&&so();return}if(Fe(),e.key==="Escape"){oe(),h.k==="running"?(e.preventDefault(),ge.click()):h.k==="failed"&&!nt.disabled&&(e.preventDefault(),nt.click());return}if(e.key==="Enter"&&h.k!=="running"&&!P.disabled){(e.ctrlKey||e.metaKey||document.activeElement===document.body||document.activeElement===P)&&(e.preventDefault(),P.click());return}if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){if(e.code==="KeyP"&&!se.disabled){e.preventDefault(),se.click();return}if(e.code==="KeyC"&&h.k==="failed"&&!L.disabled){e.preventDefault(),L.click();return}}(rt?e.metaKey:e.ctrlKey)&&!e.altKey&&!e.shiftKey&&(e.key==="Backspace"||e.key==="Delete")&&!he.disabled&&(e.preventDefault(),he.click())});document.addEventListener("keyup",e=>{(e.key===cn||(rt?!e.metaKey:!e.ctrlKey))&&Fe()});document.addEventListener("paste",e=>{if(h.k==="running")return;let t=e.clipboardData&&e.clipboardData.getData("text/html"),n=Qt(t);if(n.k!=="copied"){let r=Jt(e.clipboardData&&e.clipboardData.getData("text/plain"));if(r){e.preventDefault(),tt=r,z({type:"notify",text:"File key linked for the next export"});return}n.why!=="no-html"&&n.why!=="no-figma"&&console.error("paste ignored: "+n.why);return}e.preventDefault(),n.nodeIds.length&&z({type:"resolve-nodes",nodeIds:n.nodeIds})});st(it);Ne();})();

<\/script>
`,{width:Q.width,height:Ae,title:"Figma Unity Roundtrip",themeColors:!0});var Ce=0,ae=null,ee=(n,s=ae)=>s!=null?{...n,runId:s}:n,Me=(n,s=!1)=>{try{figma.notify(String(n||""),s?{error:!0,timeout:ai}:void 0)}catch(x){console.error(`[plugin:notify] ${String(x&&x.message||x)}`)}},de=(n,s)=>{let x=String(s&&s.message||s);console.error(`[plugin:${n}] ${x}`),Me(`${n}: ${x}`,!0)},Ve=()=>{try{figma.ui.postMessage({type:"selection",nodes:figma.currentPage.selection.slice(0,Mt).map(n=>({id:n.id,name:n.name,page:figma.currentPage.name}))})}catch(n){de("selection",n)}};figma.on("selectionchange",Ve);figma.on("currentpagechange",Ve);figma.ui.onmessage=async n=>{var _,T,ce;let s;try{s=wt(n)}catch(S){de("ipc",S);return}if(!s)return;if(s.type==="cancel"){if(s.runId!=null&&ae!=null&&s.runId!==ae)return;Ce+=1;let S=(T=(_=s.runId)!=null?_:ae)!=null?T:null;ae=null,figma.ui.postMessage(ee({type:"cancelled"},S));return}if(s.type==="focus-node"){try{let S=await figma.getNodeByIdAsync(s.id);if(!S){Me("Layer no longer exists in this file");return}let m=S;for(;m&&m.type!=="PAGE";)m=m.parent;m&&m!==figma.currentPage&&(typeof figma.setCurrentPageAsync=="function"?await figma.setCurrentPageAsync(m):figma.currentPage=m),figma.currentPage.selection=[S],figma.viewport.scrollAndZoomIntoView([S])}catch(S){de("focus-node",S)}return}if(s.type==="resolve-nodes"){let S=[];for(let m of s.nodeIds.slice(0,Mt))try{let O=await figma.getNodeByIdAsync(m);if(!O)continue;let v=O;for(;v&&v.type!=="PAGE";)v=v.parent;S.push({id:O.id,name:O.name,page:v?v.name:""})}catch(O){de(`resolve-nodes(${m})`,O)}figma.ui.postMessage({type:"resolved-nodes",nodes:S});return}if(s.type==="resize"){let S=Math.max(Ae,Math.min(Ot,Math.round(s.height)||Ae));figma.ui.resize(Q.width,S);return}if(s.type==="notify"){Me(s.error||s.text,!!s.error);return}if(s.type!=="export")return;let x=++Ce,W=(ce=s.runId)!=null?ce:null;ae=W;let D=()=>x!==Ce,K={};if(s.nodeIds&&s.nodeIds.length){let S=[],m=[];for(let O of new Set(s.nodeIds)){if(D())return;try{await figma.getNodeByIdAsync(O)?S.push(O):m.push(O)}catch(v){m.push(O),de(`export-check(${O})`,v)}}if(D())return;if(!S.length){figma.ui.postMessage(ee({type:"doc",ok:!1,error:"Every collected node has been deleted; nothing to export."},W));return}m.length&&Me(`Skipped ${m.length} deleted node(s): ${m.join(", ")}`),K.nodeIds=S}if(typeof s.fileKey=="string"&&s.fileKey&&(K.fileKey=s.fileKey),(s.scope==="document"||s.scope==="page"||s.scope==="selection")&&(K.scope=s.scope),await new Promise(S=>setTimeout(S,ci)),D())return;let V=0,Ie=null;try{let S=await Ct(figma,{payload:Object.keys(K).length?K:void 0,isCancelled:D,onImage:(m,O)=>{D()||figma.ui.postMessage(ee({type:"image",path:m,b64:O},W))},onProgress:m=>{if(D())return;let O=Date.now(),v=m&&m.phase?m.phase:null,G=v!==Ie,H=m?m.done:0,le=m?m.total:0;!G&&H!==le&&O-V<di||(V=O,Ie=v,figma.ui.postMessage(ee({type:"progress",done:H,total:le,...v?{phase:v}:{},...m&&typeof m.weightDone=="number"?{weightDone:m.weightDone}:{},...m&&typeof m.weightTotal=="number"?{weightTotal:m.weightTotal}:{}},W)))},onSnapshot:(m,O,v,G)=>{if(!D())try{figma.ui.postMessage(ee({type:"snapshot",b64:m,width:O,height:v,...G&&typeof G.index=="number"?{index:G.index,total:G.total}:{}},W))}catch(H){de("snapshot",H)}}});if(D())return;figma.ui.postMessage(ee({type:"doc",ok:!0,value:S},W))}catch(S){if(S&&S.cancelled){x===Ce&&figma.ui.postMessage(ee({type:"cancelled"},W));return}if(D())return;figma.ui.postMessage(ee({type:"doc",ok:!1,error:String(S&&S.stack||S)},W))}};Ve();})();
