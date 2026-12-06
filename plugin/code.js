(()=>{var U={width:280,pad:12,btn:24},q=2+U.btn+U.pad+1;globalThis.__rtJob=async function(s,m={}){var Se,ke,Te,Re,xe,Ee;let u={RECTANGLE:"ROUNDED_RECTANGLE",COMPONENT:"SYMBOL",COMPONENT_SET:"COMPONENT_SET",INSTANCE:"INSTANCE",FRAME:"FRAME",GROUP:"GROUP",TEXT:"TEXT",VECTOR:"VECTOR",ELLIPSE:"ELLIPSE",LINE:"LINE",BOOLEAN_OPERATION:"BOOLEAN_OPERATION",SECTION:"SECTION",SLICE:"SLICE",STAR:"STAR",POLYGON:"REGULAR_POLYGON"},S=new Set(["UNION","INTERSECT","SUBTRACT","EXCLUDE"]),k=new Set(["DROP_SHADOW","INNER_SHADOW","LAYER_BLUR","BACKGROUND_BLUR"]),x=new Set(["SOLID","IMAGE","GRADIENT_LINEAR","GRADIENT_RADIAL","GRADIENT_ANGULAR","GRADIENT_DIAMOND"]),_e=new Set(["id","type","name","parent","children","removed","visible","locked","opacity","blendMode","width","height","x","y","rotation","relativeTransform","absoluteTransform","absoluteBoundingBox","absoluteRenderBounds","fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","strokeMiterLimit","dashPattern","effects","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","constraints","clipsContent","isMask","maskType","layoutPositioning","layoutGrow","layoutAlign","layoutSizingHorizontal","layoutSizingVertical","minWidth","maxWidth","minHeight","maxHeight","overflowDirection","layoutMode","itemSpacing","layoutWrap","counterAxisSpacing","counterAxisAlignContent","primaryAxisAlignItems","counterAxisAlignItems","primaryAxisSizingMode","counterAxisSizingMode","paddingLeft","paddingTop","paddingBottom","paddingRight","itemReverseZIndex","strokesIncludedInLayout","layoutGrids","guides","backgrounds","boundVariables","fillStyleId","strokeStyleId","effectStyleId","textStyleId","reactions","exportSettings","description","arcData","pointCount","innerRadius","componentPropertyDefinitions","componentPropertyReferences","componentProperties","characters","paragraphIndent","paragraphSpacing","textDecoration","fontName","fontSize","letterSpacing","lineHeight","textCase","textAlignHorizontal","textAlignVertical","textAutoResize","textTruncation","maxLines","hyperlink","leadingTrim","listSpacing","vectorPaths","vectorNetwork","fillGeometry","strokeGeometry","booleanOperation","mainComponent","overrides","key","gridColumnCount","gridRowCount","gridColumnGap","gridRowGap","gridColumnAnchorIndex","gridRowAnchorIndex","gridColumnSpan","gridRowSpan"]),De=["constrainProportions","devStatus","annotations","playbackSettings","overlayPositionType","overlayBackground","overlayBackgroundInteraction"],z={},H=null,pe=null,N=null;try{H=(Se=s.fileKey)!=null?Se:null}catch(o){z.fileKey=String(o&&o.message||o)}try{pe=(ke=s.editorType)!=null?ke:null}catch(o){z.editorType=String(o&&o.message||o)}try{N=(Re=(Te=s.root)==null?void 0:Te.name)!=null?Re:null}catch(o){z.rootName=String(o&&o.message||o)}let ue=H?"plugin":"none",ge=typeof globalThis.__rtOnProgress=="function"?globalThis.__rtOnProgress:null,ye=typeof globalThis.__rtOnImage=="function"?globalThis.__rtOnImage:null,T=0,C=0,h=()=>{ge&&ge(T,C)},F=(o,d,f)=>{ye?ye(d,f):o.push({path:d,b64:f})},j=o=>{var d;return 1+(o.type==="INSTANCE"?0:((d=o.children)!=null?d:[]).reduce((f,g)=>f+j(g),0))},me=o=>{var d;return(o.type==="COMPONENT"?1:0)+(o.type==="INSTANCE"?0:((d=o.children)!=null?d:[]).reduce((f,g)=>f+me(g),0))},Q=(o,d)=>{var f;return o?{r:o.r,g:o.g,b:o.b,a:(f=d!=null?d:o.a)!=null?f:1}:void 0},Ge=(o,d)=>{let[[f,g,b],[E,v,K]]=o,R=f*v-g*E;if(!Number.isFinite(R)||Math.abs(R)<1e-12)return null;let M=v/R,l=-g/R,L=-E/R,G=f/R,oe=-(M*b+l*K),re=-(L*b+G*K);return[[M*d[0][0]+l*d[1][0],M*d[0][1]+l*d[1][1],M*d[0][2]+l*d[1][2]+oe],[L*d[0][0]+G*d[1][0],L*d[0][1]+G*d[1][1],L*d[0][2]+G*d[1][2]+re]]},ee=o=>{let[d,f]=o.replace(/^I/,"").split(":").map(Number);return{sessionID:d,localID:f}},Be=o=>(o==null?void 0:o[0])===137&&(o==null?void 0:o[1])===80?".png":(o==null?void 0:o[0])===255&&(o==null?void 0:o[1])===216?".jpg":(o==null?void 0:o[0])===71&&(o==null?void 0:o[1])===73?".gif":(o==null?void 0:o[0])===82&&(o==null?void 0:o[1])===73?".webp":".png",he=async(o,d)=>{var Pe,ve;let f={},g=[],b=new Map,E=new Map,v=new Map,K=new Set,R=[],M=[],l=(e,t,i,n)=>{let c={id:e,member:t,reason:i};n!==void 0&&(c.detail=n),M.push(c)},L=(e,t,i)=>{var c;let n=(c=e==null?void 0:e.unit)!=null?c:e==null?void 0:e.units;if(n==="AUTO")return{units:"AUTO"};if(n==="PIXELS"||n==="PERCENT")return{value:e.value,units:n};l(t,i,"unknown NumberUnits variant",e)},G=(e,t)=>(e!=null?e:[]).map(i=>{if(!i||typeof i!="object")return i;k.has(i.type)||l(t,"effects","unsupported effect type",i.type);let n={type:i.type,visible:i.visible!==!1};return i.blendMode!==void 0&&(n.blendMode=i.blendMode),i.color&&(n.color=Q(i.color)),i.offset&&(n.offset={x:i.offset.x,y:i.offset.y}),i.radius!==void 0&&(n.radius=i.radius),i.spread!==void 0&&(n.spread=i.spread),typeof i.showShadowBehindNode=="boolean"&&(n.showShadowBehindNode=i.showShadowBehindNode),n}),oe=new Set(["VECTOR","ELLIPSE","STAR","POLYGON","LINE","BOOLEAN_OPERATION"]),re=e=>Array.isArray(e.fills)&&e.fills.some(t=>t&&t.visible!==!1&&t.type),Ve=e=>e.cornerRadius===s.mixed?[e.topLeftRadius,e.topRightRadius,e.bottomLeftRadius,e.bottomRightRadius]:[e.cornerRadius],Ie=e=>m!=null&&m.disableRaster?!1:oe.has(e.type)?!0:["RECTANGLE","FRAME"].includes(e.type)?re(e)&&Ve(e).some(t=>typeof t=="number"&&t>0):!1,$e=e=>{var t;if(Ie(e)){if(((t=e.children)!=null?t:[]).length>0&&e.type!=="BOOLEAN_OPERATION"){l(e.id,"raster","container has children; skipped read-only raster to avoid document mutation");return}R.push(e)}},Ue=["fills","strokes","strokeWeight","width","height","cornerRadius","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius"],Oe=e=>{let t={width:e.width,height:e.height};for(let i of Ue)i in e&&(t[i]=e[i]===s.mixed?"mixed":e[i]);return JSON.stringify(t)},Fe=(e,t)=>e.findOne(i=>i.id===t),je=async(e,t)=>{var n;if(m!=null&&m.disableRaster||!t)return;let i=new Set;for(let c of e.findAll(()=>!0)){if(c.type==="INSTANCE"||!Ie(c))continue;if(((n=c.children)!=null?n:[]).length>0&&c.type!=="BOOLEAN_OPERATION"){l(c.id,"raster","container has children; skipped read-only raster to avoid document mutation");continue}let y=c.id.split(";").pop();if(i.has(y))continue;i.add(y);let A=Fe(t,y);A&&Oe(c)===Oe(A)||R.push({node:c,key:c.id})}},Y=(e,t)=>{if(!e||!e.type)return e;x.has(e.type)||l(t,"paints","unsupported paint type",e.type);let i={type:e.type};if(e.visible!==void 0&&(i.visible=e.visible),e.opacity!==void 0&&(i.opacity=e.opacity),e.blendMode!==void 0&&(i.blendMode=e.blendMode),e.type==="SOLID")return i.color=Q(e.color),i;if(e.type==="IMAGE"){let n=e.imageHash;return n&&(i.image={hash:n},f[n]=`images/${n}.png`),e.scaleMode&&(i.imageScaleMode=e.scaleMode),e.imageTransform&&(i.transform={m00:e.imageTransform[0][0],m01:e.imageTransform[0][1],m02:e.imageTransform[0][2],m10:e.imageTransform[1][0],m11:e.imageTransform[1][1],m12:e.imageTransform[1][2]}),i}return e.gradientStops&&(i.gradientStops=e.gradientStops.map(n=>({position:n.position,color:Q(n.color)}))),e.gradientTransform&&(i.gradientTransform={m00:e.gradientTransform[0][0],m01:e.gradientTransform[0][1],m02:e.gradientTransform[0][2],m10:e.gradientTransform[1][0],m11:e.gradientTransform[1][1],m12:e.gradientTransform[1][2]}),i},ne=e=>e.map(t=>({path:t.data,windingRule:t.windingRule==="ODD"?"EVENODD":"NONZERO",...t.overrideID!==void 0?{overrideID:t.overrideID}:{}})),be=e=>{var i,n,c,y,A,I;let t={};if(t.type=(i=u[e.type])!=null?i:e.type,u[e.type]||l(e.id,"type","unsupported node type",e.type),t.name=e.name,"relativeTransform"in e&&e.relativeTransform){let r=e.parent&&"absoluteTransform"in e.parent?e.parent.absoluteTransform:null,a=e.relativeTransform;if(r&&e.absoluteTransform){let w=Ge(r,e.absoluteTransform);w?a=w:l(e.id,"transform","singular parent matrix; used relativeTransform")}t.transform={m00:a[0][0],m01:a[0][1],m02:a[0][2],m10:a[1][0],m11:a[1][1],m12:a[1][2]}}e.width!==void 0&&e.height!==void 0&&(t.size={x:e.width,y:e.height}),e.opacity!==void 0&&(t.opacity=e.opacity),typeof e.blendMode=="string"&&(t.blendMode=e.blendMode),e.visible!==void 0&&(t.visible=e.visible),e.locked&&(t.locked=!0),Array.isArray(e.fills)?t.fillPaints=e.fills.map(r=>Y(r,e.id)).filter(Boolean):e.fills===s.mixed&&l(e.id,"fills","mixed fills outside TEXT"),Array.isArray(e.strokes)?t.strokePaints=e.strokes.map(r=>Y(r,e.id)).filter(Boolean):e.strokes===s.mixed&&l(e.id,"strokes","mixed strokes"),e.strokeWeight===s.mixed?(t.borderStrokeWeightsIndependent=!0,t.borderTopWeight=e.strokeTopWeight,t.borderBottomWeight=e.strokeBottomWeight,t.borderLeftWeight=e.strokeLeftWeight,t.borderRightWeight=e.strokeRightWeight):e.strokeWeight!==void 0&&(t.strokeWeight=e.strokeWeight),e.strokeAlign&&(t.strokeAlign=e.strokeAlign),e.strokeJoin&&(t.strokeJoin=e.strokeJoin),typeof e.strokeCap=="string"&&(t.strokeCap=e.strokeCap),typeof e.strokeMiterLimit=="number"&&(t.strokeMiterAngle=e.strokeMiterLimit),Array.isArray(e.dashPattern)&&e.dashPattern.length&&(t.dashPattern=e.dashPattern),Array.isArray(e.effects)&&(t.effects=G(e.effects,e.id)),e.cornerRadius===s.mixed?t.rectangleCornerRadiiIndependent=!0:e.cornerRadius!==void 0&&(t.cornerRadius=e.cornerRadius),typeof e.cornerSmoothing=="number"&&e.cornerSmoothing>0&&(t.cornerSmoothing=e.cornerSmoothing);for(let[r,a]of[["topLeftRadius","rectangleTopLeftCornerRadius"],["topRightRadius","rectangleTopRightCornerRadius"],["bottomLeftRadius","rectangleBottomLeftCornerRadius"],["bottomRightRadius","rectangleBottomRightCornerRadius"]])e[r]!==void 0&&(t[a]=e[r]);if(e.constraints&&(t.horizontalConstraint=e.constraints.horizontal,t.verticalConstraint=e.constraints.vertical),"clipsContent"in e&&(t.frameMaskDisabled=e.clipsContent===!1),"isMask"in e&&(t.mask=e.isMask===!0,e.isMask&&e.maskType&&(t.maskType=e.maskType)),typeof e.layoutPositioning=="string"&&(t.layoutPositioning=e.layoutPositioning),typeof e.layoutGrow=="number"&&(t.layoutGrow=e.layoutGrow),typeof e.layoutAlign=="string"&&(t.layoutAlign=e.layoutAlign),typeof e.layoutSizingHorizontal=="string"&&(t.layoutSizingHorizontal=e.layoutSizingHorizontal),typeof e.layoutSizingVertical=="string"&&(t.layoutSizingVertical=e.layoutSizingVertical),typeof e.minWidth=="number"&&(t.minWidth=e.minWidth),typeof e.maxWidth=="number"&&(t.maxWidth=e.maxWidth),typeof e.minHeight=="number"&&(t.minHeight=e.minHeight),typeof e.maxHeight=="number"&&(t.maxHeight=e.maxHeight),typeof e.overflowDirection=="string"&&(t.overflowDirection=e.overflowDirection),"layoutMode"in e&&e.layoutMode&&e.layoutMode!=="NONE"){t.stackMode=e.layoutMode,e.itemSpacing!==void 0&&(t.stackSpacing=e.itemSpacing),e.layoutWrap!==void 0&&(t.layoutWrap=e.layoutWrap),e.counterAxisSpacing!==void 0&&e.counterAxisSpacing!==null&&(t.counterAxisSpacing=e.counterAxisSpacing),typeof e.counterAxisAlignContent=="string"&&(t.counterAxisAlignContent=e.counterAxisAlignContent),typeof e.itemReverseZIndex=="boolean"&&(t.itemReverseZIndex=e.itemReverseZIndex),typeof e.strokesIncludedInLayout=="boolean"&&(t.strokesIncludedInLayout=e.strokesIncludedInLayout),e.primaryAxisAlignItems&&(t.stackPrimaryAlignItems=e.primaryAxisAlignItems),e.counterAxisAlignItems&&(t.stackCounterAlignItems=e.counterAxisAlignItems);let r={FIXED:"FIXED",AUTO:"RESIZE_TO_FIT_WITH_IMPLICIT_SIZE"};e.primaryAxisSizingMode&&(t.stackPrimarySizing=(n=r[e.primaryAxisSizingMode])!=null?n:e.primaryAxisSizingMode),e.counterAxisSizingMode&&(t.stackCounterSizing=(c=r[e.counterAxisSizingMode])!=null?c:e.counterAxisSizingMode),e.paddingLeft!==void 0&&(t.stackHorizontalPadding=e.paddingLeft),e.paddingTop!==void 0&&(t.stackVerticalPadding=e.paddingTop),e.paddingBottom!==void 0&&(t.stackPaddingBottom=e.paddingBottom),e.paddingRight!==void 0&&(t.stackPaddingRight=e.paddingRight),e.layoutMode==="GRID"&&(typeof e.gridColumnCount=="number"&&(t.gridColumnCount=e.gridColumnCount),typeof e.gridRowCount=="number"&&(t.gridRowCount=e.gridRowCount),typeof e.gridColumnGap=="number"&&(t.gridColumnGap=e.gridColumnGap),typeof e.gridRowGap=="number"&&(t.gridRowGap=e.gridRowGap))}typeof e.gridColumnAnchorIndex=="number"&&(t.gridColumnAnchorIndex=e.gridColumnAnchorIndex),typeof e.gridRowAnchorIndex=="number"&&(t.gridRowAnchorIndex=e.gridRowAnchorIndex),typeof e.gridColumnSpan=="number"&&(t.gridColumnSpan=e.gridColumnSpan),typeof e.gridRowSpan=="number"&&(t.gridRowSpan=e.gridRowSpan),Array.isArray(e.layoutGrids)&&e.layoutGrids.length>0&&(t.layoutGrids=e.layoutGrids),Array.isArray(e.guides)&&e.guides.length>0&&(t.guides=e.guides),Array.isArray(e.backgrounds)&&e.backgrounds.length>0&&(t.backgrounds=e.backgrounds.map(r=>Y(r,e.id)).filter(Boolean)),e.boundVariables&&Object.keys(e.boundVariables).length>0&&(t.boundVariables=e.boundVariables);for(let r of["fillStyleId","strokeStyleId","effectStyleId","textStyleId"])e[r]===s.mixed?l(e.id,r,"mixed style id"):typeof e[r]=="string"&&e[r]&&(t[r]=e[r]);if(Array.isArray(e.reactions)&&e.reactions.length>0&&(t.reactions=e.reactions),Array.isArray(e.exportSettings)&&e.exportSettings.length>0&&(t.exportSettings=e.exportSettings),typeof e.description=="string"&&e.description.length>0&&(t.description=e.description),e.arcData&&(t.arcData=e.arcData),typeof e.pointCount=="number"&&(t.pointCount=e.pointCount),typeof e.innerRadius=="number"&&(t.innerRadius=e.innerRadius),e.type==="COMPONENT"||e.type==="COMPONENT_SET")try{e.componentPropertyDefinitions&&(t.componentPropertyDefinitions=e.componentPropertyDefinitions)}catch(r){l(e.id,"componentPropertyDefinitions",String(r&&r.message||r))}if(e.type!=="COMPONENT"&&e.type!=="COMPONENT_SET")try{e.componentPropertyReferences&&Object.keys(e.componentPropertyReferences).length>0&&(t.componentPropertyReferences=e.componentPropertyReferences)}catch(r){l(e.id,"componentPropertyReferences",String(r&&r.message||r))}if(e.type==="INSTANCE")try{e.componentProperties&&Object.keys(e.componentProperties).length>0&&(t.componentProperties=e.componentProperties)}catch(r){l(e.id,"componentProperties",String(r&&r.message||r))}if(e.type==="TEXT"){let r=(y=e.characters)!=null?y:"";t.textData={characters:r},typeof e.paragraphIndent=="number"&&(t.paragraphIndent=e.paragraphIndent),typeof e.paragraphSpacing=="number"&&(t.paragraphSpacing=e.paragraphSpacing),typeof e.textDecoration=="string"&&(t.textDecoration=e.textDecoration),typeof e.textTruncation=="string"&&e.textTruncation!=="DISABLED"&&(t.textTruncation=e.textTruncation),typeof e.maxLines=="number"&&(t.maxLines=e.maxLines),e.hyperlink&&e.hyperlink!==s.mixed&&(t.hyperlink=e.hyperlink),typeof e.leadingTrim=="string"&&(t.leadingTrim=e.leadingTrim),typeof e.listSpacing=="number"&&(t.listSpacing=e.listSpacing);let a={fontName:p=>({family:p.family,style:p.style,...p.postscript?{postscript:p.postscript}:{}}),fontSize:p=>p,letterSpacing:p=>L(p,e.id,"letterSpacing"),lineHeight:p=>L(p,e.id,"lineHeight"),textCase:p=>p,fills:p=>p.map(W=>Y(W,e.id)).filter(Boolean)},w={fills:"fillPaints"},V=Object.keys(a).filter(p=>e[p]===s.mixed),le=V.length&&typeof e.getStyledTextSegments=="function"?e.getStyledTextSegments(V):[];for(let[p,W]of Object.entries(a)){if(p==="fills"&&!V.includes(p))continue;let _=V.includes(p)?(A=le[0])==null?void 0:A[p]:e[p];if(_!=null){let $=W(_);$!==void 0&&(t[(I=w[p])!=null?I:p]=$)}}le.length&&(t.styledTextSegments=le.map(p=>{let W={start:p.start,end:p.end};for(let _ of V){let $=a[_](p[_]);$!==void 0&&(W[_]=$)}return W})),e.textAlignHorizontal&&(t.textAlignHorizontal=e.textAlignHorizontal),e.textAlignVertical&&(t.textAlignVertical=e.textAlignVertical),e.textAutoResize&&(t.textAutoResize=e.textAutoResize)}if(e.type==="VECTOR"||e.type==="BOOLEAN_OPERATION"){let r;try{r=e.vectorPaths}catch(a){l(e.id,"vectorPaths",String(a&&a.message||a))}if(Array.isArray(r)&&r.length>0&&(t.fillGeometry=ne(r)),e.type==="VECTOR")try{e.vectorNetwork&&Array.isArray(e.vectorNetwork.vertices)&&(t.vectorNetwork=e.vectorNetwork)}catch(a){l(e.id,"vectorNetwork",String(a&&a.message||a))}e.type==="BOOLEAN_OPERATION"&&e.booleanOperation&&(t.booleanOperation=e.booleanOperation,S.has(e.booleanOperation)||l(e.id,"booleanOperation","unsupported booleanOperation",e.booleanOperation))}if(!t.fillGeometry)try{Array.isArray(e.fillGeometry)&&e.fillGeometry.length>0&&(t.fillGeometry=ne(e.fillGeometry))}catch(r){l(e.id,"fillGeometry",String(r&&r.message||r))}try{Array.isArray(e.strokeGeometry)&&e.strokeGeometry.length>0&&(t.strokeGeometry=ne(e.strokeGeometry))}catch(r){l(e.id,"strokeGeometry",String(r&&r.message||r))}for(let r of De)try{let a=e[r];a!=null&&a!==!1&&a!==""&&(!Array.isArray(a)||a.length>0)&&l(e.id,r,"unhandled Figma property",a)}catch(a){l(e.id,r,String(a&&a.message||a))}for(let r of Object.keys(e))if(!_e.has(r))try{let a=e[r];if(typeof a=="function"||a===void 0||a===null||a===!1||a===""||Array.isArray(a)&&a.length===0)continue;l(e.id,r,"unhandled node key",typeof a=="object"?"[object]":a)}catch(a){l(e.id,r,String(a&&a.message||a))}return t},Ne=(e,t)=>{var y,A;let i=(y=e.children)!=null?y:[],n=(A=t.children)!=null?A:[];i.length!==n.length&&l(t.id,"overrideKey","instance and master differ in child count",{master:i.length,instance:n.length});let c=Math.min(i.length,n.length);for(let I=0;I<c;I+=1){let r=i[I],a=n[I].id.split(";").pop();a!==r.id&&(r.overrideKey=ee(a)),r.type!=="INSTANCE"&&Ne(r,n[I])}},we=async(e,t)=>{if(b.has(e.id))return;C+=j(e);let i=await Z(e,!0);Ne(i,t),b.set(e.id,i),E.set(e.id,e)},Xe=async e=>{var i;for(let{id:n,overriddenFields:c}of(i=e.overrides)!=null?i:[])c.some(y=>y==="vectorNetwork"||y==="vectorPaths")&&l(n,"overrides","vector geometry override captured without full network diff");let t=[];for(let n of e.findAll(()=>!0)){let{type:c,fillGeometry:y,booleanOperation:A,...I}=be(n),r={guidPath:{guids:n.id.split(";").slice(1).map(ee)},...I};if(Array.isArray(y)&&y.length>0&&(r.fillGeometry=y),n.type==="INSTANCE"){let a=null;try{a=await n.getMainComponentAsync()}catch(w){l(n.id,"mainComponent",String(w&&w.message||w))}a?(await we(a,n),r.overriddenSymbolID=ee(a.id)):l(n.id,"mainComponent","nested instance has no main component")}t.push(r)}return t},Ye=async(e,t)=>{var n;let i={id:e.id,...be(e)};if(t||K.add(e.id),e.type==="COMPONENT"&&(e.key&&(i.componentKey=e.key),((n=e.parent)==null?void 0:n.type)==="COMPONENT_SET"&&v.set(e.id,{id:e.parent.id,name:e.parent.name,key:e.parent.key}),E.set(e.id,e)),e.type==="COMPONENT_SET"&&e.key&&(i.componentKey=e.key),e.type==="INSTANCE"){let c=null;try{c=await e.getMainComponentAsync()}catch(A){l(e.id,"mainComponent",String(A&&A.message||A))}if(!c){if(i.componentExternal=!0,l(e.id,"mainComponent","instance has no main component"),Array.isArray(e.children)&&e.children.length){i.children=[];for(let A of e.children)i.children.push(await Z(A,t))}return i}i.componentId=c.id,await we(c,e);let y=await Xe(e);return y.length&&(i.symbolData={symbolOverrides:y}),await je(e,c),i}if($e(e),Array.isArray(e.children)&&e.children.length){i.children=[];for(let c of e.children)i.children.push(await Z(c,t))}return i},Z=async(e,t)=>{let i=await Ye(e,t);return T+=1,h(),i},B=[],se=[];for(let e of o){let t=[];for(let i of e.roots)t.push(await Z(i,!1));se.push({id:e.id,type:"CANVAS",name:e.name,children:t}),B.push(...e.roots)}let Ze=Object.keys(f).length;C+=Ze,h();for(let e of Object.keys(f)){let t=s.getImageByHash(e);if(!t){l(e,"image.bytes","getImageByHash returned null"),delete f[e],T+=1,h();continue}let i;try{i=await t.getBytesAsync()}catch(n){l(e,"image.bytes",String(n&&n.message||n)),delete f[e],T+=1,h();continue}f[e]=`images/${e}${Be(i)}`,F(g,f[e],s.base64Encode(i)),T+=1,h()}let Ce={},Je=R.length;C+=Je,h();for(let e of R){let t=(Pe=e.node)!=null?Pe:e,i=(ve=e.key)!=null?ve:t.id,n;try{n=await t.exportAsync({format:"PNG",constraint:{type:"SCALE",value:2}})}catch(y){l(i,"raster",String(y&&y.message||y)),T+=1,h();continue}let c=`rasters/${i.replace(/[:;]/g,"-")}.png`;F(g,c,s.base64Encode(n)),Ce[i]=c,T+=1,h()}let ae={};if(d){C+=[...E.keys()].filter(e=>!B.includes(E.get(e))).length+B.length,h();for(let[e,t]of E){if(B.includes(t))continue;let i;try{i=await t.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(480,Math.round(t.width)))}})}catch(c){l(e,"preview",String(c&&c.message||c)),T+=1,h();continue}let n=`previews/${e.replace(/[:;]/g,"-")}.png`;F(g,n,s.base64Encode(i)),ae[e]=n,T+=1,h()}for(let e of B){if(typeof e.exportAsync!="function")continue;let t;try{t=await e.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(1920,Math.round(e.width)))}})}catch(n){l(e.id,"preview",String(n&&n.message||n)),T+=1,h();continue}let i=`previews/${e.id.replace(/[:;]/g,"-")}.png`;F(g,i,s.base64Encode(t)),ae[e.id]=i,T+=1,h()}}let qe=[...b.values()].filter(e=>!K.has(e.id)),J=[],de=new Map;for(let e of qe){let t=v.get(e.id);if(!t){J.push(e);continue}if(!de.has(t.id)){let i={id:t.id,type:"COMPONENT_SET",name:t.name,...t.key?{componentKey:t.key}:{},children:[]};de.set(t.id,i),J.push(i)}de.get(t.id).children.push(e)}return J.length&&se.push({id:"0:dependencies",type:"CANVAS",name:"Internal Only Canvas",internalOnly:!0,children:J}),{children:se,images:f,rasters:Ce,previews:ae,imageFiles:g,unsupported:M,masterIds:[...b.keys()],selection:B.map(e=>e.id)}},Ae=(o,d)=>{var f;return{name:`${N!=null?N:"Document"} (plugin export)`,document:{id:"0:0",type:"DOCUMENT",name:N!=null?N:"Document",children:o.children},images:o.images,...Object.keys(o.rasters).length?{rasters:o.rasters}:{},...(f=o.unsupported)!=null&&f.length?{unsupported:o.unsupported}:{},_origin:{kind:"plugin",fileKey:H,fileKeySource:ue,capturedAt:new Date().toISOString(),...Object.keys(z).length?{metaErrors:z}:{},editorType:pe,rootName:N,scope:d.scope,selection:o.selection,masters:o.masterIds,previews:o.previews,...d.pages?{pages:d.pages}:{}},...o.imageFiles.length?{_imageFiles:o.imageFiles}:{}}},O=(xe=globalThis.__rtPayload)!=null?xe:{};if(!H&&typeof O.fileKey=="string"&&O.fileKey&&(H=O.fileKey,ue="link"),O.scope==="document"){let o=[...s.root.children],d=[];for(let g of o)g!==s.currentPage&&await g.loadAsync(),d.push({id:g.id,name:g.name,roots:[...g.children]});C=d.reduce((g,b)=>g+b.roots.reduce((E,v)=>E+j(v),0),0),h();let f=await he(d,!1);return Ae(f,{scope:"document",pages:d.map(g=>({id:g.id,name:g.name}))})}let We=(Ee=O.nodeIds)!=null?Ee:O.nodeId?[O.nodeId]:[],te=[];for(let o of We){let d=await s.getNodeByIdAsync(o);if(!d)throw new Error(`export-doc: nodeId ${o} not found`);te.push(d)}let X=[...s.currentPage.selection],D,P;if(te.length)D=te,P="nodeIds";else if(O.scope==="selection"){if(!X.length)throw new Error("export-doc: scope is selection but nothing is selected");D=X,P="selection"}else O.scope==="page"?(D=[],P="page"):(D=X,P=X.length?"selection":"page");let ie=D.length?D:[...s.currentPage.children],ze=P==="page"?0:ie.reduce((o,d)=>o+me(d)+1,0);C=ie.reduce((o,d)=>o+j(d),0)+ze,h();let He={id:s.currentPage.id,name:s.currentPage.name,roots:ie},Ke=await he([He],P!=="page");return Ae(Ke,{scope:P})};var Qe=227,Le=500;figma.showUI(`<!doctype html>\r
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
(()=>{var E={width:280,pad:12,btn:24},ge=2+E.btn+E.pad+1,B={k:"idle"};function $(e,t){switch(t.type){case"start":return e.k==="idle"||e.k==="failed"?{k:"running",done:0,total:0}:e;case"progress":return e.k==="running"?{k:"running",done:t.done,total:t.total}:e;case"done":return e.k==="running"?{k:"saved"}:e;case"fail":return e.k==="running"?{k:"failed",error:t.error}:e;case"settle":return e.k==="saved"?B:e;default:return e}}function W(e,t){return t?Math.min(99,Math.floor(e/t*100)):null}function F(e,t=0){let n={fill:"",sweep:!1,hint:""},r=Number(t)||0;switch(e.k){case"idle":return{...n,tone:"idle",label:r>0?\`Export \${r} \${r===1?"layer":"layers"}\`:"Export document",disabled:!1};case"running":{let o=W(e.done,e.total);return{...n,tone:"running",label:o===null?"Exporting":\`Exporting \${o}%\`,disabled:!0,fill:o===null?"":\`\${o}%\`,sweep:o===null}}case"saved":return{...n,tone:"saved",label:"Saved",disabled:!0};case"failed":return{...n,tone:"failed",label:"Retry",disabled:!1,hint:String(e.error).split(\`
\`)[0]};default:return{...n,tone:"idle",label:"Export document",disabled:!0}}}function H(e){if(!Array.isArray(e))throw new Error("zipStore: files array required");if(e.length>65535)throw new Error(\`zipStore: too many entries (\${e.length} > 65535)\`);let t=new TextEncoder,n=[],r=[],o=new Set,i=0;for(let s of e){if(!s||typeof s.name!="string"||!s.name)throw new Error("zipStore: every entry must have a non-empty string name");if(o.has(s.name))throw new Error(\`zipStore: duplicate entry name \${JSON.stringify(s.name)}\`);o.add(s.name);let c=s.data instanceof Uint8Array?s.data:new Uint8Array(s.data);if(c.length>4294967295)throw new Error(\`zipStore: entry \${s.name} exceeds 4GB ZIP32 limit\`);let g=t.encode(s.name);if(g.length>65535)throw new Error(\`zipStore: entry name \${s.name} exceeds 65535 bytes\`);let O=X(c),T=30+g.length;if(i+T+c.length>4294967295)throw new Error("zipStore: archive exceeds 4GB ZIP32 limit");let k=new Uint8Array(T),d=new DataView(k.buffer);d.setUint32(0,67324752,!0),d.setUint16(4,20,!0),d.setUint16(6,2048,!0),d.setUint16(8,0,!0),d.setUint16(10,0,!0),d.setUint16(12,33,!0),d.setUint32(14,O,!0),d.setUint32(18,c.length,!0),d.setUint32(22,c.length,!0),d.setUint16(26,g.length,!0),d.setUint16(28,0,!0),k.set(g,30),n.push(k,c);let I=new Uint8Array(46+g.length),l=new DataView(I.buffer);l.setUint32(0,33639248,!0),l.setUint16(4,20,!0),l.setUint16(6,20,!0),l.setUint16(8,2048,!0),l.setUint16(10,0,!0),l.setUint16(12,0,!0),l.setUint16(14,33,!0),l.setUint32(16,O,!0),l.setUint32(20,c.length,!0),l.setUint32(24,c.length,!0),l.setUint16(28,g.length,!0),l.setUint32(42,i,!0),I.set(g,46),r.push(I),i+=k.length+c.length}let m=r.reduce((s,c)=>s+c.length,0),p=new Uint8Array(22),a=new DataView(p.buffer);return a.setUint32(0,101010256,!0),a.setUint16(8,e.length,!0),a.setUint16(10,e.length,!0),a.setUint32(12,m,!0),a.setUint32(16,i,!0),new Blob([...n,...r,p],{type:"application/zip"})}var Q=(()=>{let e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let r=0;r<8;r++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function X(e){let t=4294967295;for(let n=0;n<e.length;n++)t=Q[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function w(e){let t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}var Y=/\\(figma\\)([A-Za-z0-9+/=]+)\\(\\/figma\\)/,ee=/\\(figmeta\\)([A-Za-z0-9+/=]+)\\(\\/figmeta\\)/,te=/figma\\.com\\/(?:design|file|board|slides|proto)\\/([A-Za-z0-9]{10,40})/;function V(e){let t=te.exec(String(e??""));return t?t[1]:null}function ne(e){let t=String(e??"").split(",").map(n=>n.split("|")[0].trim()).filter(Boolean);return[...new Set(t)]}function P(e,{includeFig:t=!1}={}){if(!e)return{k:"ignored",why:"no-html"};let n=Y.exec(e),r=ee.exec(e);if(!n)return{k:"ignored",why:"no-figma"};if(!r)return{k:"ignored",why:"no-figmeta"};if(!n[1].length)return{k:"ignored",why:"empty-figma"};let o;if(t){try{o=w(n[1])}catch{return{k:"ignored",why:"bad-figma"}}if(!o.length)return{k:"ignored",why:"empty-figma"}}let i;try{i=JSON.parse(new TextDecoder().decode(w(r[1])))}catch{return{k:"ignored",why:"bad-figmeta"}}return{k:"copied",...t?{fig:o}:{},nodeIds:ne(i.selectedNodeData)}}var z=document.getElementById("app"),re=document.getElementById("selfold"),_=document.getElementById("selbar"),oe=document.getElementById("seltxt"),se=document.getElementById("basketfold"),h=document.getElementById("brows"),b=document.getElementById("go"),j=document.getElementById("fill"),U=document.getElementById("label");for(let[e,t]of Object.entries(E))document.documentElement.style.setProperty("--"+(e==="pad"?"pad-x":e),t+"px");var ie=1500,ae=150,u=B,D=null,v=[],J=null,f=new Map,L=new Set,R=new Set,N=[],le=/Mac/i.test(navigator.platform)?"\\u2318":"Ctrl",ce='<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.75 6h6.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';function y(e){parent.postMessage({pluginMessage:e},"*")}var G=0,M=0;new ResizeObserver(()=>{M||(M=requestAnimationFrame(()=>{M=0;let e=Math.ceil(z.getBoundingClientRect().height);e===G||e<=0||(G=e,y({type:"resize",height:e}))}))}).observe(z);function de(e,t){if(t===D&&U.textContent===e)return;if(t===D){U.textContent=e;return}D=t;let n=document.createElement("span");n.className="label",n.textContent=e,U.replaceWith(n),U=n}function Z(e,t){L.has(e)||!f.has(e)||(L.add(e),t&&t.classList.add("removing"),setTimeout(()=>{L.delete(e),f.delete(e)&&(R.delete(e),A())},ae))}function C(){let e=[...f.values()],t=e.map(n=>n.id).join("\\0");if(t!==C.key){C.key=t;let n=document.createDocumentFragment();e.forEach((r,o)=>{let i=document.createElement("div");i.className="brow",i.tabIndex=0,R.has(r.id)?i.style.animation="none":(i.style.animationDelay=Math.min(o*16,96)+"ms",R.add(r.id));let m=document.createElement("span");m.className="nm",m.textContent=r.name,m.title=r.name;let p=document.createElement("span");p.className="pgn",p.textContent=r.page||"",r.page&&(p.title=r.page);let a=document.createElement("button");a.type="button",a.className="x act",a.innerHTML=ce,a.title="Remove",a.setAttribute("aria-label","Remove "+r.name),a.addEventListener("click",s=>{s.stopPropagation(),Z(r.id,i)}),i.addEventListener("keydown",s=>{s.key==="Delete"||s.key==="Backspace"?(s.preventDefault(),Z(r.id,i)):(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),a.focus())}),i.append(m,p,a),n.appendChild(i)}),h.replaceChildren(n)}q()}function q(){h.classList.toggle("more",h.scrollTop+h.clientHeight<h.scrollHeight-1)}h.addEventListener("scroll",q,{passive:!0});function S(){let e=f.size,t=e>0,n=N.filter(i=>!f.has(i.id)),r=n.length>0;re.classList.toggle("open",r),r&&(oe.textContent=n.length+" selected "+(n.length===1?"layer":"layers"),_.title="Add to the export basket (or paste with "+le+"+V)"),se.classList.toggle("open",t),z.classList.toggle("compact",!t&&!r);let o=F(u,e);de(o.label,u.k),b.disabled=o.disabled,b.dataset.tone=o.tone,b.title=o.hint,j.classList.toggle("sweep",o.sweep),j.style.width=o.fill}function A(){S(),C()}function x(e){let t=$(u,e);t!==u&&(u=t,S())}function K(e){console.error(e),u.k==="running"?x({type:"fail",error:e}):u={k:"failed",error:e},S(),y({type:"notify",error:String(e).split(\`
\`)[0]})}function fe(e){let n=[{name:"design.json",data:new TextEncoder().encode(JSON.stringify(e))}];for(let i of v)n.push({name:i.path,data:w(i.b64)});v.length=0;let r=URL.createObjectURL(H(n)),o=document.createElement("a");o.href=r,o.download="roundtrip-doc-"+new Date().toISOString().replace(/[:.]/g,"-")+".zip",o.click(),setTimeout(()=>URL.revokeObjectURL(r),2e4)}window.onmessage=e=>{let t=e.data&&e.data.pluginMessage;if(t)try{if(t.type==="image"){v.push({path:t.path,b64:t.b64});return}if(t.type==="selection"){N=Array.isArray(t.nodes)?t.nodes:[],S();return}if(t.type==="resolved-nodes"){let n=Array.isArray(t.nodes)?t.nodes:[];if(!n.length){y({type:"notify",text:"No matching layers found in this file"});return}for(let r of n)f.set(r.id,r);A();return}if(t.type==="progress")return x({type:"progress",done:t.done,total:t.total});if(t.type!=="doc")return;if(!t.ok)return K(t.error);fe(t.value),x({type:"done"}),setTimeout(()=>x({type:"settle"}),ie)}catch(n){K(String(n&&n.stack||n))}};function ue(e){v.length=0,x({type:"start"});let t={type:"export",nodeIds:e,fileKey:J};e||(t.scope="document"),y(t)}b.addEventListener("click",()=>{b.disabled||ue(f.size?[...f.keys()]:void 0)});function pe(){let e=N.filter(t=>!f.has(t.id));if(e.length){for(let t of e)f.set(t.id,t);A()}}_.addEventListener("click",pe);document.addEventListener("paste",e=>{if(u.k==="running")return;let t=e.clipboardData&&e.clipboardData.getData("text/html"),n=P(t);if(n.k!=="copied"){let r=V(e.clipboardData&&e.clipboardData.getData("text/plain"));if(r){e.preventDefault(),J=r,y({type:"notify",text:"File key noted for the next export"});return}n.why!=="no-html"&&n.why!=="no-figma"&&console.error("paste ignored: "+n.why);return}e.preventDefault(),n.nodeIds.length&&y({type:"resolve-nodes",nodeIds:n.nodeIds})});A();})();
\r
<\/script>\r
`,{width:U.width,height:q,title:"Roundtrip Export",themeColors:!0});var ce=(s,m)=>{let u=String(m&&m.message||m);console.error(`[plugin:${s}] ${u}`);try{figma.ui.postMessage({type:"notify",error:`${s}: ${u}`})}catch(S){console.error(`[plugin:${s}:postMessage] ${String(S&&S.message||S)}`)}},fe=()=>{try{figma.ui.postMessage({type:"selection",nodes:figma.currentPage.selection.slice(0,Le).map(s=>({id:s.id,name:s.name,page:figma.currentPage.name}))})}catch(s){ce("selection",s)}};figma.on("selectionchange",fe);figma.on("currentpagechange",fe);globalThis.__rtOnImage=(s,m)=>{figma.ui.postMessage({type:"image",path:s,b64:m})};var Me=0;globalThis.__rtOnProgress=(s,m)=>{let u=Date.now();s!==m&&u-Me<80||(Me=u,figma.ui.postMessage({type:"progress",done:s,total:m}))};figma.ui.onmessage=async s=>{if(!s)return;if(s.type==="resolve-nodes"){let u=[];for(let S of(s.nodeIds||[]).slice(0,Le))try{let k=await figma.getNodeByIdAsync(S);if(!k)continue;let x=k;for(;x&&x.type!=="PAGE";)x=x.parent;u.push({id:k.id,name:k.name,page:x?x.name:""})}catch(k){ce(`resolve-nodes(${S})`,k)}figma.ui.postMessage({type:"resolved-nodes",nodes:u});return}if(s.type==="resize"){let u=Math.max(q,Math.min(Qe,Math.round(s.height)||q));figma.ui.resize(U.width,u);return}if(s.type==="notify"){try{s.error?figma.notify(String(s.error),{error:!0,timeout:8e3}):figma.notify(String(s.text||""))}catch(u){console.error(`[plugin:notify] ${String(u&&u.message||u)}`)}return}if(s.type!=="export")return;let m={};if(s.nodeIds&&s.nodeIds.length){let u=[],S=[];for(let k of s.nodeIds)try{await figma.getNodeByIdAsync(k)?u.push(k):S.push(k)}catch(x){S.push(k),ce(`export-check(${k})`,x)}if(!u.length){figma.ui.postMessage({type:"doc",ok:!1,error:"Every collected node has been deleted; nothing to export."});return}S.length&&figma.ui.postMessage({type:"notify",text:`Skipped ${S.length} deleted node(s): ${S.join(", ")}`}),m.nodeIds=u}typeof s.fileKey=="string"&&s.fileKey&&(m.fileKey=s.fileKey),(s.scope==="document"||s.scope==="page"||s.scope==="selection")&&(m.scope=s.scope),globalThis.__rtPayload=Object.keys(m).length?m:void 0;try{let u=await globalThis.__rtJob(figma);figma.ui.postMessage({type:"doc",ok:!0,value:u})}catch(u){figma.ui.postMessage({type:"doc",ok:!1,error:String(u&&u.stack||u)})}};fe();})();
