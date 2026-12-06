(()=>{var H={width:280,pad:12,btn:24},U=2+H.btn+H.pad+1;globalThis.__rtJob=async function(n,y={}){var ge,me,ye,he,Ae;let p={RECTANGLE:"ROUNDED_RECTANGLE",COMPONENT:"SYMBOL",COMPONENT_SET:"COMPONENT_SET",INSTANCE:"INSTANCE",FRAME:"FRAME",GROUP:"GROUP",TEXT:"TEXT",VECTOR:"VECTOR",ELLIPSE:"ELLIPSE",LINE:"LINE",BOOLEAN_OPERATION:"BOOLEAN_OPERATION",SECTION:"SECTION",SLICE:"SLICE",STAR:"STAR",POLYGON:"REGULAR_POLYGON"},g=(i,o,a)=>{throw new Error(`export-doc: cannot export ${o} of ${i}: ${a}`)},A=null,E=null,ne=null,se=null;try{A=(ge=n.fileKey)!=null?ge:null}catch(i){E=String(i&&i.message||i)}try{ne=(me=n.editorType)!=null?me:null}catch(i){}try{se=(ye=n.root.name)!=null?ye:null}catch(i){}let ae=A?"plugin":"none",de=typeof globalThis.__rtOnProgress=="function"?globalThis.__rtOnProgress:null,ce=typeof globalThis.__rtOnImage=="function"?globalThis.__rtOnImage:null,b=0,N=0,O=()=>{de&&de(b,N)},B=(i,o,a)=>{ce?ce(o,a):i.push({path:o,b64:a})},G=i=>{var o;return 1+(i.type==="INSTANCE"?0:((o=i.children)!=null?o:[]).reduce((a,c)=>a+G(c),0))},le=i=>{var o;return(i.type==="COMPONENT"?1:0)+(i.type==="INSTANCE"?0:((o=i.children)!=null?o:[]).reduce((a,c)=>a+le(c),0))},fe=i=>{let o=i==null?void 0:i.unit;if(o==="AUTO")return{units:"AUTO"};if(o==="PIXELS"||o==="PERCENT")return{value:i.value,units:o};throw new Error(`export-doc: unknown NumberUnits variant ${JSON.stringify(i)}`)},j=(i,o)=>{var a;return i?{r:i.r,g:i.g,b:i.b,a:(a=o!=null?o:i.a)!=null?a:1}:void 0},Pe=i=>(i!=null?i:[]).map(o=>{var c;let a={type:o.type,visible:o.visible!==!1,blendMode:(c=o.blendMode)!=null?c:"NORMAL"};return o.color&&(a.color=j(o.color)),o.offset&&(a.offset={x:o.offset.x,y:o.offset.y}),o.radius!==void 0&&(a.radius=o.radius),o.spread!==void 0&&(a.spread=o.spread),(o.type==="DROP_SHADOW"||o.type==="INNER_SHADOW")&&(a.showShadowBehindNode=typeof o.showShadowBehindNode=="boolean"?o.showShadowBehindNode:!0),a}),Me=(i,o)=>{let[[a,c,I],[R,k,z]]=i,w=a*k-c*R,P=k/w,C=-c/w,L=-R/w,_=a/w,$=-(P*I+C*z),Z=-(L*I+_*z);return[[P*o[0][0]+C*o[1][0],P*o[0][1]+C*o[1][1],P*o[0][2]+C*o[1][2]+$],[L*o[0][0]+_*o[1][0],L*o[0][1]+_*o[1][1],L*o[0][2]+_*o[1][2]+Z]]},J=i=>{let[o,a]=i.replace(/^I/,"").split(":").map(Number);return{sessionID:o,localID:a}},be=i=>(i==null?void 0:i[0])===137&&(i==null?void 0:i[1])===80?".png":(i==null?void 0:i[0])===255&&(i==null?void 0:i[1])===216?".jpg":(i==null?void 0:i[0])===71&&(i==null?void 0:i[1])===73?".gif":(i==null?void 0:i[0])===82&&(i==null?void 0:i[1])===73?".webp":".png",pe=async(i,o)=>{var Ie,we,Ne;let a={},c=[],I=new Map,R=new Map,k=new Map,z=new Set,w=[],P=[],C=new Set(["VECTOR","ELLIPSE","STAR","POLYGON","LINE","BOOLEAN_OPERATION"]),L=e=>{var t;return((t=e.fills)!=null?t:[]).some(r=>r&&r.visible!==!1&&r.type)},_=e=>e.cornerRadius===n.mixed?[e.topLeftRadius,e.topRightRadius,e.bottomLeftRadius,e.bottomRightRadius]:[e.cornerRadius],$=e=>y!=null&&y.disableRaster?!1:C.has(e.type)?!0:["RECTANGLE","FRAME"].includes(e.type)?L(e)&&_(e).some(t=>typeof t=="number"&&t>0):!1,Z=e=>{$(e)&&w.push(e)},De=["fills","strokes","strokeWeight","width","height","cornerRadius","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius"],Te=e=>{let t={width:e.width,height:e.height};for(let r of De)r in e&&(t[r]=e[r]===n.mixed?"mixed":e[r]);return JSON.stringify(t)},ze=(e,t)=>e.findOne(r=>r.id===t),We=async e=>{let t=new Set;for(let r of e.findAll(()=>!0)){if(r.type==="INSTANCE"||!$(r))continue;let s=r.id.split(";").pop();if(t.has(s))continue;t.add(s);let d=ze(await e.getMainComponentAsync(),s);d&&Te(r)===Te(d)||w.push({node:r,key:r.id})}},q=e=>{var r;if(!e||!e.type)return e;let t={type:e.type};if(e.visible!==void 0&&(t.visible=e.visible),e.opacity!==void 0&&(t.opacity=e.opacity),t.blendMode=(r=e.blendMode)!=null?r:"NORMAL",e.type==="SOLID")return t.color=j(e.color),t;if(e.type==="IMAGE"){let s=e.imageHash;return s&&(t.image={hash:s},a[s]=`images/${s}.png`),e.scaleMode&&(t.imageScaleMode=e.scaleMode),e.imageTransform&&(t.transform={m00:e.imageTransform[0][0],m01:e.imageTransform[0][1],m02:e.imageTransform[0][2],m10:e.imageTransform[1][0],m11:e.imageTransform[1][1],m12:e.imageTransform[1][2]}),t}return e.gradientStops&&(t.gradientStops=e.gradientStops.map(s=>({position:s.position,color:j(s.color)}))),e.gradientTransform&&(t.gradientTransform={m00:e.gradientTransform[0][0],m01:e.gradientTransform[0][1],m02:e.gradientTransform[0][2],m10:e.gradientTransform[1][0],m11:e.gradientTransform[1][1],m12:e.gradientTransform[1][2]}),t},Ee=e=>{var r,s,d,m,h,T;let t={};if(t.type=(r=p[e.type])!=null?r:e.type,p[e.type]||P.push({id:e.id,member:"type",detail:e.type}),t.name=e.name,"relativeTransform"in e&&e.relativeTransform){let l=e.parent&&"absoluteTransform"in e.parent?e.parent.absoluteTransform:null,u=l&&e.absoluteTransform?Me(l,e.absoluteTransform):e.relativeTransform;t.transform={m00:u[0][0],m01:u[0][1],m02:u[0][2],m10:u[1][0],m11:u[1][1],m12:u[1][2]}}e.width!==void 0&&e.height!==void 0&&(t.size={x:e.width,y:e.height}),e.opacity!==void 0&&(t.opacity=e.opacity),typeof e.blendMode=="string"&&(t.blendMode=e.blendMode),e.visible!==void 0&&(t.visible=e.visible),e.locked&&(t.locked=!0),Array.isArray(e.fills)&&(t.fillPaints=e.fills.map(q).filter(Boolean)),Array.isArray(e.strokes)&&(t.strokePaints=e.strokes.map(q).filter(Boolean)),e.strokeWeight===n.mixed?(t.borderStrokeWeightsIndependent=!0,t.borderTopWeight=e.strokeTopWeight,t.borderBottomWeight=e.strokeBottomWeight,t.borderLeftWeight=e.strokeLeftWeight,t.borderRightWeight=e.strokeRightWeight):e.strokeWeight!==void 0&&(t.strokeWeight=e.strokeWeight),e.strokeAlign&&(t.strokeAlign=e.strokeAlign),e.strokeJoin&&(t.strokeJoin=e.strokeJoin),typeof e.strokeCap=="string"&&(t.strokeCap=e.strokeCap),typeof e.strokeMiterLimit=="number"&&(t.strokeMiterLimit=e.strokeMiterLimit),Array.isArray(e.dashPattern)&&e.dashPattern.length&&(t.dashPattern=e.dashPattern),Array.isArray(e.effects)&&(t.effects=Pe(e.effects)),e.cornerRadius===n.mixed?t.rectangleCornerRadiiIndependent=!0:e.cornerRadius!==void 0&&(t.cornerRadius=e.cornerRadius);for(let[l,u]of[["topLeftRadius","rectangleTopLeftCornerRadius"],["topRightRadius","rectangleTopRightCornerRadius"],["bottomLeftRadius","rectangleBottomLeftCornerRadius"],["bottomRightRadius","rectangleBottomRightCornerRadius"]])e[l]!==void 0&&(t[u]=e[l]);if(e.constraints&&(t.horizontalConstraint=e.constraints.horizontal,t.verticalConstraint=e.constraints.vertical),"clipsContent"in e&&(t.frameMaskDisabled=e.clipsContent===!1),"isMask"in e&&(t.mask=e.isMask===!0,e.isMask&&e.maskType&&(t.maskType=e.maskType)),typeof e.layoutPositioning=="string"&&(t.layoutPositioning=e.layoutPositioning),typeof e.layoutGrow=="number"&&(t.layoutGrow=e.layoutGrow),typeof e.layoutAlign=="string"&&(t.layoutAlign=e.layoutAlign),typeof e.layoutSizingHorizontal=="string"&&(t.layoutSizingHorizontal=e.layoutSizingHorizontal),typeof e.layoutSizingVertical=="string"&&(t.layoutSizingVertical=e.layoutSizingVertical),typeof e.minWidth=="number"&&(t.minWidth=e.minWidth),typeof e.maxWidth=="number"&&(t.maxWidth=e.maxWidth),typeof e.minHeight=="number"&&(t.minHeight=e.minHeight),typeof e.maxHeight=="number"&&(t.maxHeight=e.maxHeight),typeof e.overflowDirection=="string"&&(t.overflowDirection=e.overflowDirection),"layoutMode"in e&&e.layoutMode&&e.layoutMode!=="NONE"){t.stackMode=e.layoutMode,e.itemSpacing!==void 0&&(t.stackSpacing=e.itemSpacing),e.layoutWrap!==void 0&&(t.layoutWrap=e.layoutWrap),e.counterAxisSpacing!==void 0&&e.counterAxisSpacing!==null&&(t.counterAxisSpacing=e.counterAxisSpacing),e.primaryAxisAlignItems&&(t.stackPrimaryAlignItems=e.primaryAxisAlignItems),e.counterAxisAlignItems&&(t.stackCounterAlignItems=e.counterAxisAlignItems);let l={FIXED:"FIXED",AUTO:"RESIZE_TO_FIT_WITH_IMPLICIT_SIZE"};e.primaryAxisSizingMode&&(t.stackPrimarySizing=(s=l[e.primaryAxisSizingMode])!=null?s:e.primaryAxisSizingMode),e.counterAxisSizingMode&&(t.stackCounterSizing=(d=l[e.counterAxisSizingMode])!=null?d:e.counterAxisSizingMode),e.paddingLeft!==void 0&&(t.stackHorizontalPadding=e.paddingLeft),e.paddingTop!==void 0&&(t.stackVerticalPadding=e.paddingTop),e.paddingBottom!==void 0&&(t.stackPaddingBottom=e.paddingBottom),e.paddingRight!==void 0&&(t.stackPaddingRight=e.paddingRight)}e.arcData&&(t.arcData=e.arcData),typeof e.pointCount=="number"&&(t.pointCount=e.pointCount),typeof e.innerRadius=="number"&&(t.innerRadius=e.innerRadius);try{e.componentPropertyDefinitions&&(t.componentPropertyDefinitions=e.componentPropertyDefinitions)}catch(l){}try{e.componentPropertyReferences&&(t.componentPropertyReferences=e.componentPropertyReferences)}catch(l){}try{e.componentProperties&&(t.componentProperties=e.componentProperties)}catch(l){}if(e.type==="TEXT"){let l=(m=e.characters)!=null?m:"";t.textData={characters:l,lines:l.split(`
`).map(()=>({lineType:"PLAIN",styleId:0,indentationLevel:0,sourceDirectionality:"AUTO",listStartOffset:0,isFirstLineOfList:!1}))},typeof e.paragraphIndent=="number"&&(t.paragraphIndent=e.paragraphIndent),typeof e.paragraphSpacing=="number"&&(t.paragraphSpacing=e.paragraphSpacing),typeof e.textDecoration=="string"&&(t.textDecoration=e.textDecoration);let u={fontName:f=>({family:f.family,style:f.style,postscript:`${f.family}-${f.style.replace(/\s+/g,"")}`}),fontSize:f=>f,letterSpacing:fe,lineHeight:fe,textCase:f=>f,fills:f=>f.map(q).filter(Boolean)},Ke={fills:"fillPaints"},W=Object.keys(u).filter(f=>e[f]===n.mixed),oe=W.length?e.getStyledTextSegments(W):[];for(let[f,V]of Object.entries(u)){if(f==="fills"&&!W.includes(f))continue;let M=W.includes(f)?(h=oe[0])==null?void 0:h[f]:e[f];M!=null&&(t[(T=Ke[f])!=null?T:f]=V(M))}oe.length&&(t.styledTextSegments=oe.map(f=>{let V={start:f.start,end:f.end};for(let M of W)V[M]=u[M](f[M]);return V})),e.textAlignHorizontal&&(t.textAlignHorizontal=e.textAlignHorizontal),e.textAlignVertical&&(t.textAlignVertical=e.textAlignVertical),e.textAutoResize&&(t.textAutoResize=e.textAutoResize)}if(e.type==="VECTOR"||e.type==="BOOLEAN_OPERATION"){let l;try{l=e.vectorPaths}catch(u){g(e.id,"vectorPaths",u.message)}Array.isArray(l)&&l.length&&(t.fillGeometry=l.map(u=>({path:u.data,windingRule:u.windingRule==="ODD"?"EVENODD":"NONZERO",overrideID:0}))),e.type==="BOOLEAN_OPERATION"&&e.booleanOperation&&(t.booleanOperation=e.booleanOperation)}return t},Oe=(e,t)=>{var d,m;let r=(d=e.children)!=null?d:[],s=(m=t.children)!=null?m:[];r.length!==s.length&&g(t.id,"overrideKey","instance and master differ in shape"),r.forEach((h,T)=>{let l=s[T].id.split(";").pop();l!==h.id&&(h.overrideKey=J(l)),h.type!=="INSTANCE"&&Oe(h,s[T])})},Re=async(e,t)=>{if(I.has(e.id))return;N+=G(e);let r=await Q(e,!0);Oe(r,t),I.set(e.id,r),R.set(e.id,e)},He=async e=>{var r;for(let{id:s,overriddenFields:d}of(r=e.overrides)!=null?r:[])d.some(m=>m==="vectorNetwork"||m==="vectorPaths")&&g(s,"override","vector geometry");let t=[];for(let s of e.findAll(()=>!0)){let{type:d,fillGeometry:m,booleanOperation:h,...T}=Ee(s),l={guidPath:{guids:s.id.split(";").slice(1).map(J)},...T};if(s.type==="INSTANCE"){let u=await s.getMainComponentAsync();u||g(s.id,"mainComponent","nested instance has no main component"),await Re(u,s),l.overriddenSymbolID=J(u.id)}t.push(l)}return t},Be=async(e,t)=>{var s;let r={id:e.id,...Ee(e)};if(t||z.add(e.id),e.type==="COMPONENT"&&(e.key&&(r.componentKey=e.key),((s=e.parent)==null?void 0:s.type)==="COMPONENT_SET"&&k.set(e.id,{id:e.parent.id,name:e.parent.name}),R.set(e.id,e)),e.type==="INSTANCE"){let d;try{d=await e.getMainComponentAsync()}catch(h){g(e.id,"mainComponent",h.message)}d||g(e.id,"mainComponent","instance has no main component"),r.componentId=d.id,await Re(d,e);let m=await He(e);return m.length&&(r.symbolData={symbolOverrides:m}),await We(e),r}if(Z(e),Array.isArray(e.children)&&e.children.length){r.children=[];for(let d of e.children)r.children.push(await Q(d,t))}return r},Q=async(e,t)=>{let r=await Be(e,t);return b+=1,O(),r},D=[],ee=[];for(let e of i){let t=[];for(let r of e.roots)t.push(await Q(r,!1));ee.push({id:e.id,type:"CANVAS",name:e.name,children:t}),D.push(...e.roots)}let Ge=Object.keys(a).length;N+=Ge,O();for(let e of Object.keys(a)){let t=n.getImageByHash(e);t||g(`image ${e}`,"bytes","getImageByHash returned null");let r;try{r=await t.getBytesAsync()}catch(s){g(`image ${e}`,"bytes",s.message)}a[e]=`images/${e}${be(r)}`,B(c,a[e],n.base64Encode(r)),b+=1,O()}let Se={},Fe=w.length;N+=Fe,O();for(let e of w){let t=(Ie=e.node)!=null?Ie:e,r=(we=e.key)!=null?we:t.id,s=t,d=null;if(((Ne=t.children)!=null?Ne:[]).length){d=t.clone();for(let T of[...d.children])T.remove();s=d}let m;try{m=await s.exportAsync({format:"PNG",constraint:{type:"SCALE",value:2}})}catch(T){d==null||d.remove(),g(r,"raster",T.message)}d==null||d.remove();let h=`rasters/${r.replace(/[:;]/g,"-")}.png`;B(c,h,n.base64Encode(m)),Se[r]=h,b+=1,O()}let te={};if(o){N+=[...R.keys()].filter(e=>!D.includes(R.get(e))).length+D.length,O();for(let[e,t]of R){if(D.includes(t))continue;let r;try{r=await t.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(480,Math.round(t.width)))}})}catch(d){continue}let s=`previews/${e.replace(/[:;]/g,"-")}.png`;B(c,s,n.base64Encode(r)),te[e]=s,b+=1,O()}for(let e of D){if(typeof e.exportAsync!="function")continue;let t;try{t=await e.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(1920,Math.round(e.width)))}})}catch(s){g(e.id,"preview",s.message)}let r=`previews/${e.id.replace(/[:;]/g,"-")}.png`;B(c,r,n.base64Encode(t)),te[e.id]=r,b+=1,O()}}let $e=[...I.values()].filter(e=>!z.has(e.id)),K=[],ie=new Map;for(let e of $e){let t=k.get(e.id);if(!t){K.push(e);continue}if(!ie.has(t.id)){let r={id:t.id,type:"COMPONENT_SET",name:t.name,children:[]};ie.set(t.id,r),K.push(r)}ie.get(t.id).children.push(e)}return K.length&&ee.push({id:"0:dependencies",type:"CANVAS",name:"Internal Only Canvas",children:K}),{children:ee,images:a,rasters:Se,previews:te,imageFiles:c,unsupported:P,masterIds:[...I.keys()],selection:D.map(e=>e.id)}},ue=(i,o)=>{var a;return{name:`${n.root.name} (plugin export)`,document:{id:"0:0",type:"DOCUMENT",name:n.root.name,children:i.children},images:i.images,...Object.keys(i.rasters).length?{rasters:i.rasters}:{},...(a=i.unsupported)!=null&&a.length?{unsupported:i.unsupported}:{},_origin:{kind:"plugin",fileKey:A,fileKeySource:ae,capturedAt:new Date().toISOString(),...E?{fileKeyError:E}:{},editorType:ne,rootName:se,scope:o.scope,selection:i.selection,masters:i.masterIds,previews:i.previews,...o.pages?{pages:o.pages}:{}},...i.imageFiles.length?{_imageFiles:i.imageFiles}:{}}},S=(he=globalThis.__rtPayload)!=null?he:{};if(!A&&typeof S.fileKey=="string"&&S.fileKey&&(A=S.fileKey,ae="link"),S.scope==="document"){let i=[...n.root.children],o=[];for(let c of i)c!==n.currentPage&&await c.loadAsync(),o.push({id:c.id,name:c.name,roots:[...c.children]});N=o.reduce((c,I)=>c+I.roots.reduce((R,k)=>R+G(k),0),0),O();let a=await pe(o,!1);return ue(a,{scope:"document",pages:o.map(c=>({id:c.id,name:c.name}))})}let ve=(Ae=S.nodeIds)!=null?Ae:S.nodeId?[S.nodeId]:[],X=[];for(let i of ve){let o=await n.getNodeByIdAsync(i);o||g(String(i),"nodeId","not found"),X.push(o)}let F=[...n.currentPage.selection],v,x;X.length?(v=X,x="nodeIds"):S.scope==="selection"?(F.length||g("selection","scope","nothing selected"),v=F,x="selection"):S.scope==="page"?(v=[],x="page"):(v=F,x=F.length?"selection":"page");let Y=v.length?v:[...n.currentPage.children],Ce=x==="page"?0:Y.reduce((i,o)=>i+le(o)+1,0);N=Y.reduce((i,o)=>i+G(o),0)+Ce,O();let Le={id:n.currentPage.id,name:n.currentPage.name,roots:Y},_e=await pe([Le],x!=="page");return ue(_e,{scope:x})};var Ve=227,ke=500;figma.showUI(`<!doctype html>\r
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
    --font-native: 11px/16px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;\r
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
      grid-template-rows var(--t-mid) var(--ease-out),\r
      opacity var(--t-fast) var(--ease-out);\r
  }\r
  .fold.open {\r
    grid-template-rows: 1fr;\r
    opacity: 1;\r
  }\r
  .fold > .fold-inner {\r
    overflow: hidden;\r
    \r
    min-height: 0;\r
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
  .foot {\r
    padding: 8px var(--pad-x) 12px;\r
    border-top: 1px solid var(--hairline);\r
  }\r
  \r
  #app.compact .foot {\r
    border-top-color: transparent;\r
    padding-top: 2px;\r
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
  #go[data-tone="running"] { background: var(--accent-track); cursor: progress; }\r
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
    transition: width 160ms linear;\r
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
  .label {\r
    position: relative;\r
    z-index: 1;\r
    display: inline-block;\r
    animation: labelIn var(--t-fast) var(--ease-out);\r
  }\r
  @keyframes labelIn {\r
    from { opacity: 0; transform: translateY(3px); }\r
    to   { opacity: 1; transform: translateY(0); }\r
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
  <footer class="foot">\r
    <button id="go" type="button" data-tone="idle">\r
      <span class="fill" id="fill"></span>\r
      <span class="label" id="label">Export document</span>\r
    </button>\r
  </footer>\r
</div>\r
\r
<script>\r
(()=>{var x={width:280,pad:12,btn:24},ue=2+x.btn+x.pad+1,A={k:"idle"};function z(e,t){switch(t.type){case"start":return e.k==="idle"||e.k==="failed"?{k:"running",done:0,total:0}:e;case"progress":return e.k==="running"?{k:"running",done:t.done,total:t.total}:e;case"done":return e.k==="running"?{k:"saved"}:e;case"fail":return e.k==="running"?{k:"failed",error:t.error}:e;case"settle":return e.k==="saved"?A:e;default:return e}}function $(e,t){return t?Math.min(99,Math.floor(e/t*100)):null}function N(e,t){let n={fill:"",sweep:!1,hint:""};switch(e.k){case"idle":return{...n,tone:"idle",label:"Export",disabled:t===0};case"running":{let r=$(e.done,e.total);return{...n,tone:"running",label:r===null?"Exporting":\`Exporting \${r}%\`,disabled:!0,fill:r===null?"":\`\${r}%\`,sweep:r===null}}case"saved":return{...n,tone:"saved",label:"Saved",disabled:!0};case"failed":return{...n,tone:"failed",label:"Retry",disabled:!1,hint:String(e.error).split(\`
\`)[0]};default:return{...n,tone:"idle",label:"Export",disabled:!0}}}function O(e){let t=new TextEncoder,n=[],r=[],s=0;for(let i of e){let a=t.encode(i.name),T=W(i.data),k=new Uint8Array(30+a.length),c=new DataView(k.buffer);c.setUint32(0,67324752,!0),c.setUint16(4,20,!0),c.setUint16(6,2048,!0),c.setUint16(8,0,!0),c.setUint16(10,0,!0),c.setUint16(12,33,!0),c.setUint32(14,T,!0),c.setUint32(18,i.data.length,!0),c.setUint32(22,i.data.length,!0),c.setUint16(26,a.length,!0),c.setUint16(28,0,!0),k.set(a,30),n.push(k,i.data);let S=new Uint8Array(46+a.length),l=new DataView(S.buffer);l.setUint32(0,33639248,!0),l.setUint16(4,20,!0),l.setUint16(6,20,!0),l.setUint16(8,2048,!0),l.setUint16(10,0,!0),l.setUint16(12,0,!0),l.setUint16(14,33,!0),l.setUint32(16,T,!0),l.setUint32(20,i.data.length,!0),l.setUint32(24,i.data.length,!0),l.setUint16(28,a.length,!0),l.setUint32(42,s,!0),S.set(a,46),r.push(S),s+=k.length+i.data.length}let o=r.reduce((i,a)=>i+a.length,0),p=new Uint8Array(22),d=new DataView(p.buffer);return d.setUint32(0,101010256,!0),d.setUint16(8,e.length,!0),d.setUint16(10,e.length,!0),d.setUint32(12,o,!0),d.setUint32(16,s,!0),new Blob([...n,...r,p],{type:"application/zip"})}var q=(()=>{let e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let r=0;r<8;r++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function W(e){let t=4294967295;for(let n=0;n<e.length;n++)t=q[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function h(e){let t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}var Q=/\\(figma\\)([A-Za-z0-9+/=]+)\\(\\/figma\\)/,X=/\\(figmeta\\)([A-Za-z0-9+/=]+)\\(\\/figmeta\\)/,Y=/figma\\.com\\/(?:design|file|board|slides|proto)\\/([A-Za-z0-9]{12,})/;function F(e){let t=Y.exec(String(e??""));return t?t[1]:null}function ee(e){let t=String(e??"").split(",").map(n=>n.split("|")[0].trim()).filter(Boolean);return[...new Set(t)]}function H(e){if(!e)return{k:"ignored",why:"no-html"};let t=Q.exec(e),n=X.exec(e);if(!t)return{k:"ignored",why:"no-figma"};if(!n)return{k:"ignored",why:"no-figmeta"};let r,s;try{r=h(t[1])}catch{return{k:"ignored",why:"bad-figma"}}try{s=JSON.parse(new TextDecoder().decode(h(n[1])))}catch{return{k:"ignored",why:"bad-figmeta"}}return r.length?{k:"copied",fig:r,nodeIds:ee(s.selectedNodeData)}:{k:"ignored",why:"empty-figma"}}var L=document.getElementById("app"),te=document.getElementById("selfold"),G=document.getElementById("selbar"),ne=document.getElementById("seltxt"),re=document.getElementById("basketfold"),g=document.getElementById("brows"),y=document.getElementById("go"),V=document.getElementById("fill"),w=document.getElementById("label");for(let[e,t]of Object.entries(x))document.documentElement.style.setProperty("--"+(e==="pad"?"pad-x":e),t+"px");var oe=1500,se=150,u=A,D=null,E=[],Z=null,f=new Map,I=new Set,B=new Set,C=[],ie=/Mac/i.test(navigator.platform)?"\\u2318":"Ctrl",ae='<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.75 6h6.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';function m(e){parent.postMessage({pluginMessage:e},"*")}var j=0,M=0;new ResizeObserver(()=>{M||(M=requestAnimationFrame(()=>{M=0;let e=Math.ceil(L.getBoundingClientRect().height);e===j||e<=0||(j=e,m({type:"resize",height:e}))}))}).observe(L);function K(e,t){if(t===D&&w.textContent===e)return;if(t===D){w.textContent=e;return}D=t;let n=document.createElement("span");n.className="label",n.textContent=e,w.replaceWith(n),w=n}function P(e,t){I.has(e)||!f.has(e)||(I.add(e),t&&t.classList.add("removing"),setTimeout(()=>{I.delete(e),f.delete(e)&&(B.delete(e),v())},se))}function R(){let e=[...f.values()],t=e.map(n=>n.id).join("\\0");if(t!==R.key){R.key=t;let n=document.createDocumentFragment();e.forEach((r,s)=>{let o=document.createElement("div");o.className="brow",o.tabIndex=0,B.has(r.id)?o.style.animation="none":(o.style.animationDelay=Math.min(s*16,96)+"ms",B.add(r.id));let p=document.createElement("span");p.className="nm",p.textContent=r.name,p.title=r.name;let d=document.createElement("span");d.className="pgn",d.textContent=r.page||"",r.page&&(d.title=r.page);let i=document.createElement("button");i.type="button",i.className="x act",i.innerHTML=ae,i.title="Remove",i.setAttribute("aria-label","Remove "+r.name),i.addEventListener("click",a=>{a.stopPropagation(),P(r.id,o)}),o.addEventListener("keydown",a=>{a.key==="Delete"||a.key==="Backspace"?(a.preventDefault(),P(r.id,o)):(a.key==="Enter"||a.key===" ")&&(a.preventDefault(),i.focus())}),o.append(p,d,i),n.appendChild(o)}),g.replaceChildren(n)}J()}function J(){g.classList.toggle("more",g.scrollTop+g.clientHeight<g.scrollHeight-1)}g.addEventListener("scroll",J,{passive:!0});function U(){let e=f.size,t=e>0,n=C.filter(o=>!f.has(o.id)),r=n.length>0;te.classList.toggle("open",r),r&&(ne.textContent=n.length+" selected "+(n.length===1?"layer":"layers"),G.title="Add to the export basket (or paste with "+ie+"+V)"),re.classList.toggle("open",t),L.classList.toggle("compact",!t&&!r);let s=N(u,e||null);if(u.k==="idle"){let o=t?"Export "+e+(e===1?" layer":" layers"):"Export document";K(o,"idle")}else K(s.label,u.k);y.disabled=u.k==="idle"?!1:s.disabled,y.dataset.tone=s.tone,y.title=s.hint,V.classList.toggle("sweep",s.sweep),V.style.width=s.fill}function v(){U(),R()}function b(e){let t=z(u,e);t!==u&&(u=t,U())}function _(e){console.error(e),u.k==="running"?b({type:"fail",error:e}):u={k:"failed",error:e},U(),m({type:"notify",error:String(e).split(\`
\`)[0]})}function le(e){let n=[{name:"design.json",data:new TextEncoder().encode(JSON.stringify(e))}];for(let o of E)n.push({name:o.path,data:h(o.b64)});E.length=0;let r=URL.createObjectURL(O(n)),s=document.createElement("a");s.href=r,s.download="roundtrip-doc-"+new Date().toISOString().replace(/[:.]/g,"-")+".zip",s.click(),setTimeout(()=>URL.revokeObjectURL(r),2e4)}window.onmessage=e=>{let t=e.data&&e.data.pluginMessage;if(t)try{if(t.type==="image"){E.push({path:t.path,b64:t.b64});return}if(t.type==="selection"){C=Array.isArray(t.nodes)?t.nodes:[],U();return}if(t.type==="resolved-nodes"){let n=Array.isArray(t.nodes)?t.nodes:[];if(!n.length){m({type:"notify",text:"No matching layers found in this file"});return}for(let r of n)f.set(r.id,r);v();return}if(t.type==="progress")return b({type:"progress",done:t.done,total:t.total});if(t.type!=="doc")return;if(!t.ok)return _(t.error);le(t.value),b({type:"done"}),setTimeout(()=>b({type:"settle"}),oe)}catch(n){_(String(n&&n.stack||n))}};function ce(e){E.length=0,b({type:"start"});let t={type:"export",nodeIds:e,fileKey:Z};e||(t.scope="document"),m(t)}y.addEventListener("click",()=>{y.disabled||ce(f.size?[...f.keys()]:void 0)});function de(){let e=C.filter(t=>!f.has(t.id));if(e.length){for(let t of e)f.set(t.id,t);v()}}G.addEventListener("click",de);document.addEventListener("paste",e=>{if(u.k==="running")return;let t=e.clipboardData&&e.clipboardData.getData("text/html"),n=H(t);if(n.k!=="copied"){let r=F(e.clipboardData&&e.clipboardData.getData("text/plain"));if(r){e.preventDefault(),Z=r,m({type:"notify",text:"File key noted for the next export"});return}n.why!=="no-html"&&n.why!=="no-figma"&&console.error("paste ignored: "+n.why);return}e.preventDefault(),n.nodeIds.length&&m({type:"resolve-nodes",nodeIds:n.nodeIds})});v();})();
\r
<\/script>\r
`,{width:H.width,height:U,title:"Roundtrip Export",themeColors:!0});var re=()=>{try{figma.ui.postMessage({type:"selection",nodes:figma.currentPage.selection.slice(0,ke).map(n=>({id:n.id,name:n.name,page:figma.currentPage.name}))})}catch(n){}};figma.on("selectionchange",re);figma.on("currentpagechange",re);globalThis.__rtOnImage=(n,y)=>{figma.ui.postMessage({type:"image",path:n,b64:y})};var xe=0;globalThis.__rtOnProgress=(n,y)=>{let p=Date.now();n!==y&&p-xe<80||(xe=p,figma.ui.postMessage({type:"progress",done:n,total:y}))};figma.ui.onmessage=async n=>{if(!n)return;if(n.type==="resolve-nodes"){let p=[];for(let g of(n.nodeIds||[]).slice(0,ke))try{let A=await figma.getNodeByIdAsync(g);if(!A)continue;let E=A;for(;E&&E.type!=="PAGE";)E=E.parent;p.push({id:A.id,name:A.name,page:E?E.name:""})}catch(A){}figma.ui.postMessage({type:"resolved-nodes",nodes:p});return}if(n.type==="resize"){let p=Math.max(U,Math.min(Ve,Math.round(n.height)||U));figma.ui.resize(H.width,p);return}if(n.type==="notify"){try{n.error?figma.notify(String(n.error),{error:!0,timeout:8e3}):figma.notify(String(n.text||""))}catch(p){}return}if(n.type!=="export")return;let y={};if(n.nodeIds&&n.nodeIds.length){let p=[];for(let g of n.nodeIds)try{await figma.getNodeByIdAsync(g)&&p.push(g)}catch(A){}if(!p.length){figma.ui.postMessage({type:"doc",ok:!1,error:"Every collected node has been deleted; nothing to export."});return}y.nodeIds=p}typeof n.fileKey=="string"&&n.fileKey&&(y.fileKey=n.fileKey),(n.scope==="document"||n.scope==="page"||n.scope==="selection")&&(y.scope=n.scope),globalThis.__rtPayload=Object.keys(y).length?y:void 0;try{let p=await globalThis.__rtJob(figma);figma.ui.postMessage({type:"doc",ok:!0,value:p})}catch(p){figma.ui.postMessage({type:"doc",ok:!1,error:String(p&&p.stack||p)})}};try{re()}catch(n){}})();
