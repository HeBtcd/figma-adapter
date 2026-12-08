(()=>{var te={width:280,pad:12,btn:24},se=2+te.btn+te.pad+1;globalThis.__rtJob=async function(a,A={}){var xe,Oe,be,Ce,Ne,we;let m={RECTANGLE:"ROUNDED_RECTANGLE",COMPONENT:"SYMBOL",COMPONENT_SET:"COMPONENT_SET",INSTANCE:"INSTANCE",FRAME:"FRAME",GROUP:"GROUP",TEXT:"TEXT",VECTOR:"VECTOR",ELLIPSE:"ELLIPSE",LINE:"LINE",BOOLEAN_OPERATION:"BOOLEAN_OPERATION",SECTION:"SECTION",SLICE:"SLICE",STAR:"STAR",POLYGON:"REGULAR_POLYGON",SLOT:"SLOT",TEXT_PATH:"TEXT_PATH",TRANSFORM_GROUP:"TRANSFORM",TABLE:"TABLE",TABLE_CELL:"TABLE_CELL",CONNECTOR:"CONNECTOR",STICKY:"STICKY",SHAPE_WITH_TEXT:"SHAPE_WITH_TEXT",WIDGET:"WIDGET",CODE_BLOCK:"CODE_BLOCK",MEDIA:"MEDIA",STAMP:"STAMP",HIGHLIGHT:"HIGHLIGHT",WASHI_TAPE:"WASHI_TAPE",SLIDE:"SLIDE",SLIDE_ROW:"SLIDE_ROW",SLIDE_GRID:"SLIDE_GRID",MODULE:"MODULE",CODE_INSTANCE:"CODE_INSTANCE",REPEATER:"REPEATER",CMS_RICH_TEXT:"CMS_RICH_TEXT"},O=new Set(["UNION","INTERSECT","SUBTRACT","EXCLUDE"]),b=new Set(["DROP_SHADOW","INNER_SHADOW","LAYER_BLUR","BACKGROUND_BLUR"]),_=new Set(["SOLID","IMAGE","GRADIENT_LINEAR","GRADIENT_RADIAL","GRADIENT_ANGULAR","GRADIENT_DIAMOND"]),Ke=new Set(["id","type","name","parent","children","removed","visible","locked","opacity","blendMode","width","height","x","y","rotation","relativeTransform","absoluteTransform","absoluteBoundingBox","absoluteRenderBounds","fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","strokeMiterLimit","dashPattern","effects","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","constraints","clipsContent","isMask","maskType","layoutPositioning","layoutGrow","layoutAlign","layoutSizingHorizontal","layoutSizingVertical","minWidth","maxWidth","minHeight","maxHeight","overflowDirection","layoutMode","itemSpacing","layoutWrap","counterAxisSpacing","counterAxisAlignContent","primaryAxisAlignItems","counterAxisAlignItems","primaryAxisSizingMode","counterAxisSizingMode","paddingLeft","paddingTop","paddingBottom","paddingRight","itemReverseZIndex","strokesIncludedInLayout","layoutGrids","guides","backgrounds","boundVariables","fillStyleId","strokeStyleId","effectStyleId","textStyleId","reactions","exportSettings","description","arcData","pointCount","innerRadius","componentPropertyDefinitions","componentPropertyReferences","componentProperties","characters","paragraphIndent","paragraphSpacing","textDecoration","fontName","fontSize","letterSpacing","lineHeight","textCase","textAlignHorizontal","textAlignVertical","textAutoResize","textTruncation","maxLines","hyperlink","leadingTrim","listSpacing","vectorPaths","vectorNetwork","fillGeometry","strokeGeometry","booleanOperation","mainComponent","overrides","key","gridColumnCount","gridRowCount","gridColumnGap","gridRowGap","gridColumnAnchorIndex","gridRowAnchorIndex","gridColumnSpan","gridRowSpan","uniformScaleFactor","scaleFactor","overrideStash","detachedSymbolId","detachedInfo","propsAreBubbled","exposedInstances","nestedInstanceResizeEnabled","openTypeFeatures","listOptions","indentationLevel","fontWeight","isAsset","isExposedInstance","variantProperties","handleMirroring"]),Ve=["constrainProportions","devStatus","annotations","playbackSettings","overlayPositionType","overlayBackground","overlayBackgroundInteraction"],J={},Y=null,Se=null,B=null;try{Y=(xe=a.fileKey)!=null?xe:null}catch(o){J.fileKey=String(o&&o.message||o)}try{Se=(Oe=a.editorType)!=null?Oe:null}catch(o){J.editorType=String(o&&o.message||o)}try{B=(Ce=(be=a.root)==null?void 0:be.name)!=null?Ce:null}catch(o){J.rootName=String(o&&o.message||o)}let Ae=Y?"plugin":"none",Ie=typeof globalThis.__rtOnProgress=="function"?globalThis.__rtOnProgress:null,Te=typeof globalThis.__rtOnImage=="function"?globalThis.__rtOnImage:null,v=0,z=0,E=()=>{Ie&&Ie(v,z)},$e=(o,c,y)=>{Te?Te(c,y):o.push({path:c,b64:y})},Z=o=>{var c;return 1+(o.type==="INSTANCE"?0:((c=o.children)!=null?c:[]).reduce((y,T)=>y+Z(T),0))},ke=o=>{var c;return(o.type==="COMPONENT"?1:0)+(o.type==="INSTANCE"?0:((c=o.children)!=null?c:[]).reduce((y,T)=>y+ke(T),0))},ae=(o,c)=>{var y;return o?{r:o.r,g:o.g,b:o.b,a:(y=c!=null?c:o.a)!=null?y:1}:void 0},Ue=(o,c)=>{let[[y,T,R],[G,V,q]]=o,D=y*V-T*G;if(!Number.isFinite(D)||Math.abs(D)<1e-12)return null;let H=V/D,F=-T/D,$=-G/D,U=y/D,X=-(H*R+F*q),ce=-($*R+U*q);return[[H*c[0][0]+F*c[1][0],H*c[0][1]+F*c[1][1],H*c[0][2]+F*c[1][2]+X],[$*c[0][0]+U*c[1][0],$*c[0][1]+U*c[1][1],$*c[0][2]+U*c[1][2]+ce]]},ie=o=>{let[c,y]=o.replace(/^I/,"").split(":").map(Number);return{sessionID:c,localID:y}},je=o=>(o==null?void 0:o[0])===137&&(o==null?void 0:o[1])===80?".png":(o==null?void 0:o[0])===255&&(o==null?void 0:o[1])===216?".jpg":(o==null?void 0:o[0])===71&&(o==null?void 0:o[1])===73?".gif":(o==null?void 0:o[0])===82&&(o==null?void 0:o[1])===73?".webp":".png",Re=async(o,c)=>{var Be,ze;let y={},T=[],R=new Map,G=new Map,V=new Set,q=new Map,D=new Set,H=[],F=new Set,$=new Set,U=[],X=(e,t)=>{$.has(e)||($.add(e),$e(T,e,t))},ce=e=>{let t=[],i=new Set;for(let n of e!=null?e:[])!n||!n.id||i.has(n.id)||(i.add(n.id),t.push(n));return t.filter(n=>{let l=new Set([n.id]),p=n.parent;for(;p&&p.id&&!l.has(p.id);){if(i.has(p.id))return!1;l.add(p.id),p=p.parent}return!0})},g=(e,t,i,n)=>{let l={id:e,member:t,reason:i};n!==void 0&&(l.detail=n),U.push(l)},Pe=(e,t,i)=>{var l;let n=(l=e==null?void 0:e.unit)!=null?l:e==null?void 0:e.units;if(n==="AUTO")return{units:"AUTO"};if(n==="PIXELS"||n==="PERCENT")return{value:e.value,units:n};g(t,i,"unknown NumberUnits variant",e)},qe=(e,t)=>(e!=null?e:[]).map(i=>{if(!i||typeof i!="object")return i;b.has(i.type)||g(t,"effects","unsupported effect type",i.type);let n={type:i.type,visible:i.visible!==!1};return i.blendMode!==void 0&&(n.blendMode=i.blendMode),i.color&&(n.color=ae(i.color)),i.offset&&(n.offset={x:i.offset.x,y:i.offset.y}),i.radius!==void 0&&(n.radius=i.radius),i.spread!==void 0&&(n.spread=i.spread),typeof i.showShadowBehindNode=="boolean"&&(n.showShadowBehindNode=i.showShadowBehindNode),n}),Qe=new Set(["VECTOR","ELLIPSE","STAR","POLYGON","LINE","BOOLEAN_OPERATION"]),et=e=>Array.isArray(e.fills)&&e.fills.some(t=>t&&t.visible!==!1&&t.type),tt=e=>e.cornerRadius===a.mixed?[e.topLeftRadius,e.topRightRadius,e.bottomLeftRadius,e.bottomRightRadius]:[e.cornerRadius],Me=e=>A!=null&&A.disableRaster?!1:Qe.has(e.type)?!0:["RECTANGLE","FRAME"].includes(e.type)?et(e)&&tt(e).some(t=>typeof t=="number"&&t>0):!1,ve=(e,t=e.id)=>{var i;if(Me(e)&&!F.has(t)){if(((i=e.children)!=null?i:[]).length>0&&e.type!=="BOOLEAN_OPERATION"){g(e.id,"raster","container has children; skipped read-only raster to avoid document mutation");return}F.add(t),H.push(t===e.id?e:{node:e,key:t})}},it=["fills","strokes","strokeWeight","strokeTopWeight","strokeBottomWeight","strokeLeftWeight","strokeRightWeight","strokeAlign","strokeJoin","strokeCap","dashPattern","opacity","blendMode","effects","rotation","width","height","cornerRadius","cornerSmoothing","topLeftRadius","topRightRadius","bottomLeftRadius","bottomRightRadius","booleanOperation","arcData","pointCount","innerRadius","vectorPaths"],Le=e=>{let t={width:e.width,height:e.height};for(let i of it)try{i in e&&(t[i]=e[i]===a.mixed?"mixed":e[i])}catch(n){t[i]="__throws__"}return JSON.stringify(t)},ot=(e,t)=>e.findOne(i=>i.id===t),rt=async(e,t)=>{if(A!=null&&A.disableRaster||!t)return;let i=async(n,l)=>{var p,h;for(let f of(p=n.children)!=null?p:[]){if(f.type==="INSTANCE"){let S=null;try{S=await f.getMainComponentAsync()}catch(P){}S&&await i(f,S);continue}if(Me(f)){if(((h=f.children)!=null?h:[]).length>0&&f.type!=="BOOLEAN_OPERATION")g(f.id,"raster","container has children; skipped read-only raster to avoid document mutation");else if(!F.has(f.id)){let S=f.id.split(";").pop(),P=l?ot(l,S):null;(!P||Le(f)!==Le(P))&&ve(f,f.id)}}f.type!=="BOOLEAN_OPERATION"&&Array.isArray(f.children)&&f.children.length&&await i(f,l)}};await i(e,t)},re=(e,t)=>{if(!e||!e.type)return e;_.has(e.type)||g(t,"paints","unsupported paint type",e.type);let i={type:e.type};if(e.visible!==void 0&&(i.visible=e.visible),e.opacity!==void 0&&(i.opacity=e.opacity),e.blendMode!==void 0&&(i.blendMode=e.blendMode),e.type==="SOLID")return i.color=ae(e.color),i;if(e.type==="IMAGE"){let n=e.imageHash;return n&&(i.image={hash:n},y[n]=`images/${n}.png`),e.scaleMode&&(i.imageScaleMode=e.scaleMode),e.imageTransform&&(i.transform={m00:e.imageTransform[0][0],m01:e.imageTransform[0][1],m02:e.imageTransform[0][2],m10:e.imageTransform[1][0],m11:e.imageTransform[1][1],m12:e.imageTransform[1][2]}),i}return e.gradientStops&&(i.gradientStops=e.gradientStops.map(n=>({position:n.position,color:ae(n.color)}))),e.gradientTransform&&(i.gradientTransform={m00:e.gradientTransform[0][0],m01:e.gradientTransform[0][1],m02:e.gradientTransform[0][2],m10:e.gradientTransform[1][0],m11:e.gradientTransform[1][1],m12:e.gradientTransform[1][2]}),i},fe=e=>e.map(t=>({path:t.data,windingRule:t.windingRule==="ODD"?"EVENODD":"NONZERO",...t.overrideID!==void 0?{overrideID:t.overrideID}:{}})),pe=e=>{var l,p,h,f,S,P;let t={},i=[];if(t.type=(l=m[e.type])!=null?l:e.type,m[e.type]||g(e.id,"type","unsupported node type",e.type),t.name=e.name,"relativeTransform"in e&&e.relativeTransform){let s=e.parent&&"absoluteTransform"in e.parent?e.parent.absoluteTransform:null,r=e.relativeTransform;if(s&&e.absoluteTransform){let k=Ue(s,e.absoluteTransform);k?r=k:g(e.id,"transform","singular parent matrix; used relativeTransform")}t.transform={m00:r[0][0],m01:r[0][1],m02:r[0][2],m10:r[1][0],m11:r[1][1],m12:r[1][2]}}e.width!==void 0&&e.height!==void 0&&(t.size={x:e.width,y:e.height}),e.opacity!==void 0&&(t.opacity=e.opacity),typeof e.blendMode=="string"&&(t.blendMode=e.blendMode),e.visible!==void 0&&(t.visible=e.visible),e.locked&&(t.locked=!0),Array.isArray(e.fills)?t.fillPaints=e.fills.map(s=>re(s,e.id)).filter(Boolean):e.fills===a.mixed&&(i.push("fills"),e.type!=="TEXT"&&g(e.id,"fills","mixed fills outside TEXT")),Array.isArray(e.strokes)?t.strokePaints=e.strokes.map(s=>re(s,e.id)).filter(Boolean):e.strokes===a.mixed&&(i.push("strokes"),g(e.id,"strokes","mixed strokes")),e.strokeWeight===a.mixed?(i.push("strokeWeight"),t.borderStrokeWeightsIndependent=!0,t.borderTopWeight=e.strokeTopWeight,t.borderBottomWeight=e.strokeBottomWeight,t.borderLeftWeight=e.strokeLeftWeight,t.borderRightWeight=e.strokeRightWeight):e.strokeWeight!==void 0&&(t.strokeWeight=e.strokeWeight),e.strokeAlign===a.mixed?i.push("strokeAlign"):typeof e.strokeAlign=="string"&&(t.strokeAlign=e.strokeAlign),e.strokeJoin===a.mixed?i.push("strokeJoin"):typeof e.strokeJoin=="string"&&(t.strokeJoin=e.strokeJoin),e.strokeCap===a.mixed?i.push("strokeCap"):typeof e.strokeCap=="string"&&(t.strokeCap=e.strokeCap),typeof e.strokeMiterLimit=="number"&&(t.strokeMiterAngle=e.strokeMiterLimit),Array.isArray(e.dashPattern)&&e.dashPattern.length&&(t.dashPattern=e.dashPattern),Array.isArray(e.effects)&&(t.effects=qe(e.effects,e.id)),e.cornerRadius===a.mixed?(i.push("cornerRadius"),t.rectangleCornerRadiiIndependent=!0):e.cornerRadius!==void 0&&(t.cornerRadius=e.cornerRadius),typeof e.cornerSmoothing=="number"&&e.cornerSmoothing>0&&(t.cornerSmoothing=e.cornerSmoothing);for(let[s,r]of[["topLeftRadius","rectangleTopLeftCornerRadius"],["topRightRadius","rectangleTopRightCornerRadius"],["bottomLeftRadius","rectangleBottomLeftCornerRadius"],["bottomRightRadius","rectangleBottomRightCornerRadius"]])e[s]!==void 0&&(t[r]=e[s]);if(e.constraints&&(t.horizontalConstraint=e.constraints.horizontal,t.verticalConstraint=e.constraints.vertical),"clipsContent"in e&&(t.frameMaskDisabled=e.clipsContent===!1),"isMask"in e&&(t.mask=e.isMask===!0,e.isMask&&e.maskType&&(t.maskType=e.maskType)),typeof e.layoutPositioning=="string"&&(t.layoutPositioning=e.layoutPositioning),typeof e.layoutGrow=="number"&&(t.layoutGrow=e.layoutGrow),typeof e.layoutAlign=="string"&&(t.layoutAlign=e.layoutAlign),typeof e.layoutSizingHorizontal=="string"&&(t.layoutSizingHorizontal=e.layoutSizingHorizontal),typeof e.layoutSizingVertical=="string"&&(t.layoutSizingVertical=e.layoutSizingVertical),typeof e.minWidth=="number"&&(t.minWidth=e.minWidth),typeof e.maxWidth=="number"&&(t.maxWidth=e.maxWidth),typeof e.minHeight=="number"&&(t.minHeight=e.minHeight),typeof e.maxHeight=="number"&&(t.maxHeight=e.maxHeight),typeof e.overflowDirection=="string"&&(t.overflowDirection=e.overflowDirection),"layoutMode"in e&&e.layoutMode&&(t.layoutMode=e.layoutMode,e.layoutMode!=="NONE")){t.stackMode=e.layoutMode,e.itemSpacing!==void 0&&(t.itemSpacing=e.itemSpacing,t.stackSpacing=e.itemSpacing),e.layoutWrap!==void 0&&(t.layoutWrap=e.layoutWrap),e.counterAxisSpacing!==void 0&&e.counterAxisSpacing!==null&&(t.counterAxisSpacing=e.counterAxisSpacing),typeof e.counterAxisAlignContent=="string"&&(t.counterAxisAlignContent=e.counterAxisAlignContent),typeof e.itemReverseZIndex=="boolean"&&(t.itemReverseZIndex=e.itemReverseZIndex),typeof e.strokesIncludedInLayout=="boolean"&&(t.strokesIncludedInLayout=e.strokesIncludedInLayout),e.primaryAxisAlignItems&&(t.primaryAxisAlignItems=e.primaryAxisAlignItems,t.stackPrimaryAlignItems=e.primaryAxisAlignItems),e.counterAxisAlignItems&&(t.counterAxisAlignItems=e.counterAxisAlignItems,t.stackCounterAlignItems=e.counterAxisAlignItems);let s={FIXED:"FIXED",AUTO:"RESIZE_TO_FIT_WITH_IMPLICIT_SIZE"};e.primaryAxisSizingMode&&(t.primaryAxisSizingMode=e.primaryAxisSizingMode,t.stackPrimarySizing=(p=s[e.primaryAxisSizingMode])!=null?p:e.primaryAxisSizingMode),e.counterAxisSizingMode&&(t.counterAxisSizingMode=e.counterAxisSizingMode,t.stackCounterSizing=(h=s[e.counterAxisSizingMode])!=null?h:e.counterAxisSizingMode),e.paddingLeft!==void 0&&(t.paddingLeft=e.paddingLeft,t.stackHorizontalPadding=e.paddingLeft),e.paddingTop!==void 0&&(t.paddingTop=e.paddingTop,t.stackVerticalPadding=e.paddingTop),e.paddingBottom!==void 0&&(t.paddingBottom=e.paddingBottom,t.stackPaddingBottom=e.paddingBottom),e.paddingRight!==void 0&&(t.paddingRight=e.paddingRight,t.stackPaddingRight=e.paddingRight),e.layoutMode==="GRID"&&(typeof e.gridColumnCount=="number"&&(t.gridColumnCount=e.gridColumnCount),typeof e.gridRowCount=="number"&&(t.gridRowCount=e.gridRowCount),typeof e.gridColumnGap=="number"&&(t.gridColumnGap=e.gridColumnGap),typeof e.gridRowGap=="number"&&(t.gridRowGap=e.gridRowGap))}typeof e.gridColumnAnchorIndex=="number"&&(t.gridColumnAnchorIndex=e.gridColumnAnchorIndex),typeof e.gridRowAnchorIndex=="number"&&(t.gridRowAnchorIndex=e.gridRowAnchorIndex),typeof e.gridColumnSpan=="number"&&(t.gridColumnSpan=e.gridColumnSpan),typeof e.gridRowSpan=="number"&&(t.gridRowSpan=e.gridRowSpan),Array.isArray(e.layoutGrids)&&e.layoutGrids.length>0&&(t.layoutGrids=e.layoutGrids),Array.isArray(e.guides)&&e.guides.length>0&&(t.guides=e.guides),Array.isArray(e.backgrounds)&&e.backgrounds.length>0&&(t.backgrounds=e.backgrounds.map(s=>re(s,e.id)).filter(Boolean)),e.boundVariables&&Object.keys(e.boundVariables).length>0&&(t.boundVariables=e.boundVariables);for(let s of["fillStyleId","strokeStyleId","effectStyleId","textStyleId"])e[s]===a.mixed?(i.push(s),g(e.id,s,"mixed style id")):typeof e[s]=="string"&&e[s]&&(t[s]=e[s]);Array.isArray(e.reactions)&&e.reactions.length>0&&(t.reactions=e.reactions),Array.isArray(e.exportSettings)&&e.exportSettings.length>0&&(t.exportSettings=e.exportSettings),typeof e.description=="string"&&e.description.length>0&&(t.description=e.description);let n=typeof e.uniformScaleFactor=="number"?e.uniformScaleFactor:typeof e.scaleFactor=="number"?e.scaleFactor:void 0;if(n!==void 0&&(t.uniformScaleFactor=n),e.overrideStash!==void 0&&e.overrideStash!==null&&(t.overrideStash=e.overrideStash),e.detachedSymbolId!==void 0&&e.detachedSymbolId!==null&&(t.detachedSymbolId=e.detachedSymbolId),e.detachedInfo!==void 0&&e.detachedInfo!==null&&(t.detachedInfo=e.detachedInfo),typeof e.propsAreBubbled=="boolean"&&(t.propsAreBubbled=e.propsAreBubbled),Array.isArray(e.exposedInstances)&&e.exposedInstances.length>0&&(t.exposedInstanceIds=e.exposedInstances.map(s=>typeof s=="string"?s:s==null?void 0:s.id).filter(Boolean)),typeof e.nestedInstanceResizeEnabled=="boolean"&&(t.nestedInstanceResizeEnabled=e.nestedInstanceResizeEnabled),e.arcData&&(t.arcData=e.arcData),typeof e.pointCount=="number"&&(t.pointCount=e.pointCount),typeof e.innerRadius=="number"&&(t.innerRadius=e.innerRadius),e.type==="COMPONENT"||e.type==="COMPONENT_SET")try{e.componentPropertyDefinitions&&(t.componentPropertyDefinitions=e.componentPropertyDefinitions)}catch(s){g(e.id,"componentPropertyDefinitions",String(s&&s.message||s))}if(e.type!=="COMPONENT"&&e.type!=="COMPONENT_SET")try{e.componentPropertyReferences&&Object.keys(e.componentPropertyReferences).length>0&&(t.componentPropertyReferences=e.componentPropertyReferences)}catch(s){g(e.id,"componentPropertyReferences",String(s&&s.message||s))}if(e.type==="INSTANCE")try{e.componentProperties&&Object.keys(e.componentProperties).length>0&&(t.componentProperties=e.componentProperties)}catch(s){g(e.id,"componentProperties",String(s&&s.message||s))}if(e.type==="TEXT"){let s=(f=e.characters)!=null?f:"";t.textData={characters:s},typeof e.paragraphIndent=="number"&&(t.paragraphIndent=e.paragraphIndent),typeof e.paragraphSpacing=="number"&&(t.paragraphSpacing=e.paragraphSpacing),typeof e.textDecoration=="string"&&(t.textDecoration=e.textDecoration),typeof e.textTruncation=="string"&&e.textTruncation!=="DISABLED"&&(t.textTruncation=e.textTruncation),typeof e.maxLines=="number"&&(t.maxLines=e.maxLines),e.hyperlink&&e.hyperlink!==a.mixed&&(t.hyperlink=e.hyperlink),typeof e.leadingTrim=="string"&&(t.leadingTrim=e.leadingTrim),typeof e.listSpacing=="number"&&(t.listSpacing=e.listSpacing),e.listOptions&&e.listOptions!==a.mixed&&(t.listOptions=e.listOptions),typeof e.indentationLevel=="number"&&(t.indentationLevel=e.indentationLevel),e.openTypeFeatures&&e.openTypeFeatures!==a.mixed&&(t.openTypeFeatures=e.openTypeFeatures),typeof e.fontWeight=="number"&&(t.fontWeight=e.fontWeight);let r={fontName:d=>({family:d.family,style:d.style,...d.postscript?{postscript:d.postscript}:{}}),fontSize:d=>d,fontWeight:d=>d,letterSpacing:d=>Pe(d,e.id,"letterSpacing"),lineHeight:d=>Pe(d,e.id,"lineHeight"),textCase:d=>d,textDecoration:d=>d,hyperlink:d=>d,listOptions:d=>d,indentationLevel:d=>d,paragraphSpacing:d=>d,paragraphIndent:d=>d,openTypeFeatures:d=>d,textStyleId:d=>d,fillStyleId:d=>d,fills:d=>Array.isArray(d)?d.map(w=>re(w,e.id)).filter(Boolean):void 0},k={fills:"fillPaints"},C=Object.keys(r).filter(d=>e[d]===a.mixed);for(let d of C)i.push(d);let x=[];if(C.length&&typeof e.getStyledTextSegments=="function")try{x=e.getStyledTextSegments(C)}catch(d){let w=C.filter(u=>u!=="paragraphSpacing"&&u!=="paragraphIndent");try{x=w.length?e.getStyledTextSegments(w):[]}catch(u){g(e.id,"styledTextSegments",String(u&&u.message||u))}}let N=new Set(["fills","textDecoration","hyperlink","listOptions","indentationLevel","paragraphSpacing","paragraphIndent","openTypeFeatures","textStyleId","fillStyleId","fontWeight"]);for(let[d,w]of Object.entries(r)){if(N.has(d)&&!C.includes(d))continue;let u=C.includes(d)?(S=x[0])==null?void 0:S[d]:e[d];if(u!=null){let I=w(u);I!==void 0&&(t[(P=k[d])!=null?P:d]=I)}}x.length&&(t.styledTextSegments=x.map(d=>{let w={start:d.start,end:d.end};for(let u of C){if(d[u]===void 0||d[u]===null)continue;let I=r[u](d[u]);I!==void 0&&(w[u]=I)}for(let[u,I]of Object.entries(d))u==="start"||u==="end"||u==="characters"||u in w||I===void 0||I===null||(w[u]=r[u]?r[u](I):I);return w})),e.textAlignHorizontal&&(t.textAlignHorizontal=e.textAlignHorizontal),e.textAlignVertical&&(t.textAlignVertical=e.textAlignVertical),e.textAutoResize&&(t.textAutoResize=e.textAutoResize)}if(e.type==="VECTOR"||e.type==="BOOLEAN_OPERATION"){let s;try{s=e.vectorPaths}catch(r){g(e.id,"vectorPaths",String(r&&r.message||r))}if(Array.isArray(s)&&s.length>0&&(t.fillGeometry=fe(s)),e.type==="VECTOR")try{e.vectorNetwork&&Array.isArray(e.vectorNetwork.vertices)&&(t.vectorNetwork=e.vectorNetwork)}catch(r){g(e.id,"vectorNetwork",String(r&&r.message||r))}e.type==="BOOLEAN_OPERATION"&&e.booleanOperation&&(t.booleanOperation=e.booleanOperation,O.has(e.booleanOperation)||g(e.id,"booleanOperation","unsupported booleanOperation",e.booleanOperation))}if(!t.fillGeometry)try{Array.isArray(e.fillGeometry)&&e.fillGeometry.length>0&&(t.fillGeometry=fe(e.fillGeometry))}catch(s){g(e.id,"fillGeometry",String(s&&s.message||s))}try{Array.isArray(e.strokeGeometry)&&e.strokeGeometry.length>0&&(t.strokeGeometry=fe(e.strokeGeometry))}catch(s){g(e.id,"strokeGeometry",String(s&&s.message||s))}for(let s of Ve)try{let r=e[s];r!=null&&r!==!1&&r!==""&&(!Array.isArray(r)||r.length>0)&&g(e.id,s,"unhandled Figma property",r)}catch(r){g(e.id,s,String(r&&r.message||r))}for(let s of Object.keys(e))if(!Ke.has(s))try{let r=e[s];if(typeof r=="function"||r===void 0||r===null||r===!1||r===""||Array.isArray(r)&&r.length===0)continue;g(e.id,s,"unhandled node key",typeof r=="object"?"[object]":r)}catch(r){g(e.id,s,String(r&&r.message||r))}return i.length&&(t.mixedFields=[...new Set(i)]),t},nt={fills:["fillPaints","mixedFields"],strokes:["strokePaints","mixedFields"],backgrounds:["backgrounds"],strokeWeight:["strokeWeight","borderStrokeWeightsIndependent","borderTopWeight","borderBottomWeight","borderLeftWeight","borderRightWeight"],strokeTopWeight:["borderStrokeWeightsIndependent","borderTopWeight"],stokeTopWeight:["borderStrokeWeightsIndependent","borderTopWeight"],strokeBottomWeight:["borderStrokeWeightsIndependent","borderBottomWeight"],strokeLeftWeight:["borderStrokeWeightsIndependent","borderLeftWeight"],strokeRightWeight:["borderStrokeWeightsIndependent","borderRightWeight"],strokeMiterLimit:["strokeMiterAngle"],cornerRadius:["cornerRadius","rectangleCornerRadiiIndependent","rectangleTopLeftCornerRadius","rectangleTopRightCornerRadius","rectangleBottomLeftCornerRadius","rectangleBottomRightCornerRadius"],topLeftRadius:["rectangleCornerRadiiIndependent","rectangleTopLeftCornerRadius"],topRightRadius:["rectangleCornerRadiiIndependent","rectangleTopRightCornerRadius"],bottomLeftRadius:["rectangleCornerRadiiIndependent","rectangleBottomLeftCornerRadius"],bottomRightRadius:["rectangleCornerRadiiIndependent","rectangleBottomRightCornerRadius"],width:["size"],height:["size"],x:["transform"],y:["transform"],rotation:["transform"],relativeTransform:["transform"],constraints:["horizontalConstraint","verticalConstraint"],clipsContent:["frameMaskDisabled"],isMask:["mask","maskType"],characters:["textData","styledTextSegments"],textData:["textData","styledTextSegments"],styledTextSegments:["styledTextSegments","textData"],openTypeFeatures:["openTypeFeatures","styledTextSegments"],listOptions:["listOptions","styledTextSegments"],indentationLevel:["indentationLevel","styledTextSegments"],vectorPaths:["fillGeometry"],vectorNetwork:["vectorNetwork","fillGeometry"],fillGeometry:["fillGeometry"],strokeGeometry:["strokeGeometry"],layoutMode:["layoutMode","stackMode"],itemSpacing:["itemSpacing","stackSpacing"],primaryAxisAlignItems:["primaryAxisAlignItems","stackPrimaryAlignItems"],counterAxisAlignItems:["counterAxisAlignItems","stackCounterAlignItems"],primaryAxisSizingMode:["primaryAxisSizingMode","stackPrimarySizing"],counterAxisSizingMode:["counterAxisSizingMode","stackCounterSizing"],paddingLeft:["paddingLeft","stackHorizontalPadding"],paddingTop:["paddingTop","stackVerticalPadding"],paddingRight:["paddingRight","stackPaddingRight"],paddingBottom:["paddingBottom","stackPaddingBottom"],fillStyleId:["fillStyleId","mixedFields"],strokeStyleId:["strokeStyleId","mixedFields"],effectStyleId:["effectStyleId","mixedFields"],textStyleId:["textStyleId","mixedFields"]},_e=(e,t)=>{var l,p;if(!e||!t)return!1;let i=(l=e.children)!=null?l:[],n=(p=t.children)!=null?p:[];if(i.length!==n.length)return!0;for(let h=0;h<i.length;h+=1)if(i[h].type!=="INSTANCE"&&_e(i[h],n[h]))return!0;return!1},De=(e,t)=>{var p,h;let i=(p=e.children)!=null?p:[],n=(h=t.children)!=null?h:[];i.length!==n.length&&g(t.id,"overrideKey","instance and master differ in child count",{master:i.length,instance:n.length});let l=Math.min(i.length,n.length);for(let f=0;f<l;f+=1){let S=i[f],P=n[f].id.split(";").pop();!S.overrideKey&&P!==S.id&&(S.overrideKey=ie(P)),S.type!=="INSTANCE"&&De(S,n[f])}},We=async(e,t)=>{var i,n;if(!R.has(e.id)){z+=Z(e);let l=await Q(e,!0);R.set(e.id,l),G.set(e.id,e)}if(t&&!V.has(e.id)){let l=R.get(e.id);De(l,t),((i=l.children)!=null?i:[]).length===((n=t.children)!=null?n:[]).length&&V.add(e.id)}},st=async(e,t)=>{var S,P,s;let i=Array.isArray(e.overrides),n=new Map;for(let{id:r,overriddenFields:k}of(S=e.overrides)!=null?S:[]){let C=Array.isArray(k)?k:[];C.some(x=>x==="vectorNetwork"||x==="vectorPaths")&&g(r,"overrides","vector geometry override captured without full network diff"),n.set(r,C)}let l=t?R.get(t.id):null,p=new Map,h=r=>{var k;if(r){r.id&&p.set(r.id,r),r.overrideKey&&p.set(`${r.overrideKey.sessionID}:${r.overrideKey.localID}`,r);for(let C of(k=r.children)!=null?k:[])h(C)}};h(l);let f=[];for(let r of e.findAll(()=>!0)){let k=null;if(r.type==="INSTANCE"){try{k=await r.getMainComponentAsync()}catch(u){g(r.id,"mainComponent",String(u&&u.message||u))}k?(await We(k,r),h(R.get(k.id))):g(r.id,"mainComponent","nested instance has no main component")}let C=r.id.split(";").pop(),x=p.get(C),N=i&&(P=n.get(r.id))!=null?P:null,d=!!(r.type==="INSTANCE"&&k&&(N!=null&&N.includes("mainComponent")||N!=null&&N.includes("overriddenSymbolID")||x!=null&&x.componentId&&x.componentId!==k.id)),w={guids:r.id.split(";").slice(1).map(ie)};if(i){if(!(N!=null&&N.length)&&!d)continue;let u=pe(r),I={guidPath:w};for(let L of N!=null?N:[])if(!(L==="mainComponent"||L==="overriddenSymbolID"))for(let M of(s=nt[L])!=null?s:[L])u[M]!==void 0&&(I[M]=u[M]);d&&(I.overriddenSymbolID=ie(k.id)),Object.keys(I).length>1&&f.push(I)}else{let u=pe(r),I={guidPath:w};if(x)for(let[L,M]of Object.entries(u))L==="fillGeometry"&&(!Array.isArray(M)||!M.length)||JSON.stringify(M)!==JSON.stringify(x[L])&&(I[L]=M);else for(let[L,M]of Object.entries(u))L==="fillGeometry"&&(!Array.isArray(M)||!M.length)||(I[L]=M);d&&(I.overriddenSymbolID=ie(k.id)),Object.keys(I).length>1&&f.push(I)}}return f},at=async(e,t)=>{var n;if(e.type==="COMPONENT"&&R.has(e.id))return t||D.add(e.id),R.get(e.id);let i={id:e.id,...pe(e)};if(t||D.add(e.id),e.type==="COMPONENT"&&(e.key&&(i.componentKey=e.key),((n=e.parent)==null?void 0:n.type)==="COMPONENT_SET"&&q.set(e.id,{id:e.parent.id,name:e.parent.name,key:e.parent.key}),R.set(e.id,i),G.set(e.id,e)),e.type==="COMPONENT_SET"&&e.key&&(i.componentKey=e.key),e.type==="INSTANCE"){Array.isArray(e.overrides)&&e.overrides.length>0&&(i.overrides=e.overrides.map(({id:f,overriddenFields:S})=>({id:f,overriddenFields:[...S!=null?S:[]]})));let l=null;try{l=await e.getMainComponentAsync()}catch(f){g(e.id,"mainComponent",String(f&&f.message||f))}if(!l){if(i.componentExternal=!0,g(e.id,"mainComponent","instance has no main component"),Array.isArray(e.children)&&e.children.length){i.children=[];for(let f of e.children)i.children.push(await Q(f,t))}return i}i.componentId=l.id,await We(l,e);let p=await st(e,l),h={};if(p.length&&(h.symbolOverrides=p),typeof i.uniformScaleFactor=="number"&&(h.uniformScaleFactor=i.uniformScaleFactor),Object.keys(h).length&&(i.symbolData=h),_e(R.get(l.id),e)&&Array.isArray(e.children)&&e.children.length){z+=e.children.reduce((f,S)=>f+Z(S),0),i.children=[];for(let f of e.children)i.children.push(await Q(f,t))}else await rt(e,l);return i}if(ve(e),Array.isArray(e.children)&&e.children.length){i.children=[];for(let l of e.children)i.children.push(await Q(l,t))}return i},Q=async(e,t)=>{let i=await at(e,t);return v+=1,E(),i},ee=[],ge=[];for(let e of o){let t=ce(e.roots),i=[];for(let n of t)i.push(await Q(n,!1));ge.push({id:e.id,type:"CANVAS",name:e.name,children:i}),ee.push(...t)}let dt=Object.keys(y).length;z+=dt,E();for(let e of Object.keys(y)){let t=a.getImageByHash(e);if(!t){g(e,"image.bytes","getImageByHash returned null"),delete y[e],v+=1,E();continue}let i;try{i=await t.getBytesAsync()}catch(n){g(e,"image.bytes",String(n&&n.message||n)),delete y[e],v+=1,E();continue}y[e]=`images/${e}${je(i)}`,X(y[e],a.base64Encode(i)),v+=1,E()}let Ge={},lt=H.length;z+=lt,E();for(let e of H){let t=(Be=e.node)!=null?Be:e,i=(ze=e.key)!=null?ze:t.id,n;try{n=await t.exportAsync({format:"PNG",constraint:{type:"SCALE",value:2}})}catch(p){g(i,"raster",String(p&&p.message||p)),v+=1,E();continue}let l=`rasters/${i.replace(/[:;]/g,"-")}.png`;X(l,a.base64Encode(n)),Ge[i]=l,v+=1,E()}let ue={};if(c){let e=new Set(ee.map(i=>i.id)),t=new Set;z+=[...G.keys()].filter(i=>!e.has(i)).length+ee.length,E();for(let[i,n]of G){if(e.has(i)||t.has(i))continue;t.add(i);let l;try{l=await n.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(480,Math.round(n.width)))}})}catch(h){g(i,"preview",String(h&&h.message||h)),v+=1,E();continue}let p=`previews/${i.replace(/[:;]/g,"-")}.png`;X(p,a.base64Encode(l)),ue[i]=p,v+=1,E()}for(let i of ee){if(t.has(i.id)||typeof i.exportAsync!="function")continue;t.add(i.id);let n;try{n=await i.exportAsync({format:"PNG",constraint:{type:"WIDTH",value:Math.max(1,Math.min(1920,Math.round(i.width)))}})}catch(p){g(i.id,"preview",String(p&&p.message||p)),v+=1,E();continue}let l=`previews/${i.id.replace(/[:;]/g,"-")}.png`;X(l,a.base64Encode(n)),ue[i.id]=l,v+=1,E()}}let ct=[...R.values()].filter(e=>!D.has(e.id)),ne=[],ye=new Map;for(let e of ct){let t=q.get(e.id);if(!t){ne.push(e);continue}if(!ye.has(t.id)){let i={id:t.id,type:"COMPONENT_SET",name:t.name,...t.key?{componentKey:t.key}:{},children:[]};ye.set(t.id,i),ne.push(i)}ye.get(t.id).children.push(e)}return ne.length&&ge.push({id:"0:dependencies",type:"CANVAS",name:"Internal Only Canvas",internalOnly:!0,children:ne}),{children:ge,images:y,rasters:Ge,previews:ue,imageFiles:T,unsupported:U,masterIds:[...R.keys()],selection:ee.map(e=>e.id)}},Ee=(o,c)=>{var y;return{name:`${B!=null?B:"Document"} (plugin export)`,document:{id:"0:0",type:"DOCUMENT",name:B!=null?B:"Document",children:o.children},images:o.images,...Object.keys(o.rasters).length?{rasters:o.rasters}:{},...(y=o.unsupported)!=null&&y.length?{unsupported:o.unsupported}:{},_origin:{kind:"plugin",fileKey:Y,fileKeySource:Ae,capturedAt:new Date().toISOString(),...Object.keys(J).length?{metaErrors:J}:{},editorType:Se,rootName:B,scope:c.scope,selection:o.selection,masters:o.masterIds,previews:o.previews,...c.pages?{pages:c.pages}:{}},...o.imageFiles.length?{_imageFiles:o.imageFiles}:{}}},W=(Ne=globalThis.__rtPayload)!=null?Ne:{};if(!Y&&typeof W.fileKey=="string"&&W.fileKey&&(Y=W.fileKey,Ae="link"),W.scope==="document"){let o=[...a.root.children],c=[];for(let T of o)T!==a.currentPage&&await T.loadAsync(),c.push({id:T.id,name:T.name,roots:[...T.children]});z=c.reduce((T,R)=>T+R.roots.reduce((G,V)=>G+Z(V),0),0),E();let y=await Re(c,!1);return Ee(y,{scope:"document",pages:c.map(T=>({id:T.id,name:T.name}))})}let Xe=(we=W.nodeIds)!=null?we:W.nodeId?[W.nodeId]:[],de=[];for(let o of Xe){let c=await a.getNodeByIdAsync(o);if(!c)throw new Error(`export-doc: nodeId ${o} not found`);de.push(c)}let oe=[...a.currentPage.selection],j,K;if(de.length)j=de,K="nodeIds";else if(W.scope==="selection"){if(!oe.length)throw new Error("export-doc: scope is selection but nothing is selected");j=oe,K="selection"}else W.scope==="page"?(j=[],K="page"):(j=oe,K=oe.length?"selection":"page");let le=j.length?j:[...a.currentPage.children],Je=K==="page"?0:le.reduce((o,c)=>o+ke(c)+1,0);z=le.reduce((o,c)=>o+Z(c),0)+Je,E();let Ye={id:a.currentPage.id,name:a.currentPage.name,roots:le},Ze=await Re([Ye],K!=="page");return Ee(Ze,{scope:K})};var ft=227,Fe=500;figma.showUI(`<!doctype html>\r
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
(()=>{var E={width:280,pad:12,btn:24},ge=2+E.btn+E.pad+1,M={k:"idle"};function $(e,t){switch(t.type){case"start":return e.k==="idle"||e.k==="failed"?{k:"running",done:0,total:0}:e;case"progress":return e.k==="running"?{k:"running",done:t.done,total:t.total}:e;case"done":return e.k==="running"?{k:"saved"}:e;case"fail":return e.k==="running"?{k:"failed",error:t.error}:e;case"settle":return e.k==="saved"?M:e;default:return e}}function W(e,t){return t?Math.min(99,Math.floor(e/t*100)):null}function F(e,t=0){let n={fill:"",sweep:!1,hint:""},r=Number(t)||0;switch(e.k){case"idle":return{...n,tone:"idle",label:r>0?\`Export \${r} \${r===1?"layer":"layers"}\`:"Export document",disabled:!1};case"running":{let o=W(e.done,e.total);return{...n,tone:"running",label:o===null?"Exporting":\`Exporting \${o}%\`,disabled:!0,fill:o===null?"":\`\${o}%\`,sweep:o===null}}case"saved":return{...n,tone:"saved",label:"Saved",disabled:!0};case"failed":return{...n,tone:"failed",label:"Retry",disabled:!1,hint:String(e.error).split(\`
\`)[0]};default:return{...n,tone:"idle",label:"Export document",disabled:!0}}}function H(e){if(!Array.isArray(e))throw new Error("zipStore: files array required");if(e.length>65535)throw new Error(\`zipStore: too many entries (\${e.length} > 65535)\`);let t=new TextEncoder,n=[],r=[],o=new Set,i=0;for(let s of e){if(!s||typeof s.name!="string"||!s.name)throw new Error("zipStore: every entry must have a non-empty string name");if(o.has(s.name))throw new Error(\`zipStore: duplicate entry name \${JSON.stringify(s.name)}\`);o.add(s.name);let c=s.data instanceof Uint8Array?s.data:new Uint8Array(s.data);if(c.length>4294967295)throw new Error(\`zipStore: entry \${s.name} exceeds 4GB ZIP32 limit\`);let m=t.encode(s.name);if(m.length>65535)throw new Error(\`zipStore: entry name \${s.name} exceeds 65535 bytes\`);let O=X(c),T=30+m.length;if(i+T+c.length>4294967295)throw new Error("zipStore: archive exceeds 4GB ZIP32 limit");let k=new Uint8Array(T),d=new DataView(k.buffer);d.setUint32(0,67324752,!0),d.setUint16(4,20,!0),d.setUint16(6,2048,!0),d.setUint16(8,0,!0),d.setUint16(10,0,!0),d.setUint16(12,33,!0),d.setUint32(14,O,!0),d.setUint32(18,c.length,!0),d.setUint32(22,c.length,!0),d.setUint16(26,m.length,!0),d.setUint16(28,0,!0),k.set(m,30),n.push(k,c);let I=new Uint8Array(46+m.length),l=new DataView(I.buffer);l.setUint32(0,33639248,!0),l.setUint16(4,20,!0),l.setUint16(6,20,!0),l.setUint16(8,2048,!0),l.setUint16(10,0,!0),l.setUint16(12,0,!0),l.setUint16(14,33,!0),l.setUint32(16,O,!0),l.setUint32(20,c.length,!0),l.setUint32(24,c.length,!0),l.setUint16(28,m.length,!0),l.setUint32(42,i,!0),I.set(m,46),r.push(I),i+=k.length+c.length}let u=r.reduce((s,c)=>s+c.length,0),g=new Uint8Array(22),a=new DataView(g.buffer);return a.setUint32(0,101010256,!0),a.setUint16(8,e.length,!0),a.setUint16(10,e.length,!0),a.setUint32(12,u,!0),a.setUint32(16,i,!0),new Blob([...n,...r,g],{type:"application/zip"})}var Q=(()=>{let e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let r=0;r<8;r++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function X(e){let t=4294967295;for(let n=0;n<e.length;n++)t=Q[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function w(e){let t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}var Y=/\\(figma\\)([A-Za-z0-9+/=]+)\\(\\/figma\\)/,ee=/\\(figmeta\\)([A-Za-z0-9+/=]+)\\(\\/figmeta\\)/,te=/figma\\.com\\/(?:design|file|board|slides|proto)\\/([A-Za-z0-9]{10,40})/;function V(e){let t=te.exec(String(e??""));return t?t[1]:null}function ne(e){let t=String(e??"").split(",").map(n=>n.split("|")[0].trim()).filter(Boolean);return[...new Set(t)]}function P(e,{includeFig:t=!1}={}){if(!e)return{k:"ignored",why:"no-html"};let n=Y.exec(e),r=ee.exec(e);if(!n)return{k:"ignored",why:"no-figma"};if(!r)return{k:"ignored",why:"no-figmeta"};if(!n[1].length)return{k:"ignored",why:"empty-figma"};let o;if(t){try{o=w(n[1])}catch{return{k:"ignored",why:"bad-figma"}}if(!o.length)return{k:"ignored",why:"empty-figma"}}let i;try{i=JSON.parse(new TextDecoder().decode(w(r[1])))}catch{return{k:"ignored",why:"bad-figmeta"}}return{k:"copied",...t?{fig:o}:{},nodeIds:ne(i.selectedNodeData)}}var z=document.getElementById("app"),re=document.getElementById("selfold"),_=document.getElementById("selbar"),oe=document.getElementById("seltxt"),se=document.getElementById("basketfold"),h=document.getElementById("brows"),b=document.getElementById("go"),j=document.getElementById("fill"),U=document.getElementById("label");for(let[e,t]of Object.entries(E))document.documentElement.style.setProperty("--"+(e==="pad"?"pad-x":e),t+"px");var ie=1500,ae=150,p=M,B=null,v=new Map,J=null,f=new Map,D=new Set,R=new Set,N=[],le=/Mac/i.test(navigator.platform)?"\\u2318":"Ctrl",ce='<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.75 6h6.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';function y(e){parent.postMessage({pluginMessage:e},"*")}var G=0,L=0;new ResizeObserver(()=>{L||(L=requestAnimationFrame(()=>{L=0;let e=Math.ceil(z.getBoundingClientRect().height);e===G||e<=0||(G=e,y({type:"resize",height:e}))}))}).observe(z);function de(e,t){if(t===B&&U.textContent===e)return;if(t===B){U.textContent=e;return}B=t;let n=document.createElement("span");n.className="label",n.textContent=e,U.replaceWith(n),U=n}function Z(e,t){D.has(e)||!f.has(e)||(D.add(e),t&&t.classList.add("removing"),setTimeout(()=>{D.delete(e),f.delete(e)&&(R.delete(e),A())},ae))}function C(){let e=[...f.values()],t=e.map(n=>n.id).join("\\0");if(t!==C.key){C.key=t;let n=document.createDocumentFragment();e.forEach((r,o)=>{let i=document.createElement("div");i.className="brow",i.tabIndex=0,R.has(r.id)?i.style.animation="none":(i.style.animationDelay=Math.min(o*16,96)+"ms",R.add(r.id));let u=document.createElement("span");u.className="nm",u.textContent=r.name,u.title=r.name;let g=document.createElement("span");g.className="pgn",g.textContent=r.page||"",r.page&&(g.title=r.page);let a=document.createElement("button");a.type="button",a.className="x act",a.innerHTML=ce,a.title="Remove",a.setAttribute("aria-label","Remove "+r.name),a.addEventListener("click",s=>{s.stopPropagation(),Z(r.id,i)}),i.addEventListener("keydown",s=>{s.key==="Delete"||s.key==="Backspace"?(s.preventDefault(),Z(r.id,i)):(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),a.focus())}),i.append(u,g,a),n.appendChild(i)}),h.replaceChildren(n)}q()}function q(){h.classList.toggle("more",h.scrollTop+h.clientHeight<h.scrollHeight-1)}h.addEventListener("scroll",q,{passive:!0});function S(){let e=f.size,t=e>0,n=N.filter(i=>!f.has(i.id)),r=n.length>0;re.classList.toggle("open",r),r&&(oe.textContent=n.length+" selected "+(n.length===1?"layer":"layers"),_.title="Add to the export basket (or paste with "+le+"+V)"),se.classList.toggle("open",t),z.classList.toggle("compact",!t&&!r);let o=F(p,e);de(o.label,p.k),b.disabled=o.disabled,b.dataset.tone=o.tone,b.title=o.hint,j.classList.toggle("sweep",o.sweep),j.style.width=o.fill}function A(){S(),C()}function x(e){let t=$(p,e);t!==p&&(p=t,S())}function K(e){console.error(e),p.k==="running"?x({type:"fail",error:e}):p={k:"failed",error:e},S(),y({type:"notify",error:String(e).split(\`
\`)[0]})}function fe(e){let n=[{name:"design.json",data:new TextEncoder().encode(JSON.stringify(e))}];for(let[i,u]of v)n.push({name:i,data:w(u)});v.clear();let r=URL.createObjectURL(H(n)),o=document.createElement("a");o.href=r,o.download="roundtrip-doc-"+new Date().toISOString().replace(/[:.]/g,"-")+".zip",o.click(),setTimeout(()=>URL.revokeObjectURL(r),2e4)}window.onmessage=e=>{let t=e.data&&e.data.pluginMessage;if(t)try{if(t.type==="image"){v.set(t.path,t.b64);return}if(t.type==="selection"){N=Array.isArray(t.nodes)?t.nodes:[],S();return}if(t.type==="resolved-nodes"){let n=Array.isArray(t.nodes)?t.nodes:[];if(!n.length){y({type:"notify",text:"No matching layers found in this file"});return}for(let r of n)f.set(r.id,r);A();return}if(t.type==="progress")return x({type:"progress",done:t.done,total:t.total});if(t.type!=="doc")return;if(!t.ok)return K(t.error);fe(t.value),x({type:"done"}),setTimeout(()=>x({type:"settle"}),ie)}catch(n){K(String(n&&n.stack||n))}};function ue(e){v.clear(),x({type:"start"});let t={type:"export",nodeIds:e,fileKey:J};e||(t.scope="document"),y(t)}b.addEventListener("click",()=>{b.disabled||ue(f.size?[...f.keys()]:void 0)});function pe(){let e=N.filter(t=>!f.has(t.id));if(e.length){for(let t of e)f.set(t.id,t);A()}}_.addEventListener("click",pe);document.addEventListener("paste",e=>{if(p.k==="running")return;let t=e.clipboardData&&e.clipboardData.getData("text/html"),n=P(t);if(n.k!=="copied"){let r=V(e.clipboardData&&e.clipboardData.getData("text/plain"));if(r){e.preventDefault(),J=r,y({type:"notify",text:"File key noted for the next export"});return}n.why!=="no-html"&&n.why!=="no-figma"&&console.error("paste ignored: "+n.why);return}e.preventDefault(),n.nodeIds.length&&y({type:"resolve-nodes",nodeIds:n.nodeIds})});A();})();
\r
<\/script>\r
`,{width:te.width,height:se,title:"Roundtrip Export",themeColors:!0});var me=(a,A)=>{let m=String(A&&A.message||A);console.error(`[plugin:${a}] ${m}`);try{figma.ui.postMessage({type:"notify",error:`${a}: ${m}`})}catch(O){console.error(`[plugin:${a}:postMessage] ${String(O&&O.message||O)}`)}},he=()=>{try{figma.ui.postMessage({type:"selection",nodes:figma.currentPage.selection.slice(0,Fe).map(a=>({id:a.id,name:a.name,page:figma.currentPage.name}))})}catch(a){me("selection",a)}};figma.on("selectionchange",he);figma.on("currentpagechange",he);globalThis.__rtOnImage=(a,A)=>{figma.ui.postMessage({type:"image",path:a,b64:A})};var He=0;globalThis.__rtOnProgress=(a,A)=>{let m=Date.now();a!==A&&m-He<80||(He=m,figma.ui.postMessage({type:"progress",done:a,total:A}))};figma.ui.onmessage=async a=>{if(!a)return;if(a.type==="resolve-nodes"){let m=[];for(let O of(a.nodeIds||[]).slice(0,Fe))try{let b=await figma.getNodeByIdAsync(O);if(!b)continue;let _=b;for(;_&&_.type!=="PAGE";)_=_.parent;m.push({id:b.id,name:b.name,page:_?_.name:""})}catch(b){me(`resolve-nodes(${O})`,b)}figma.ui.postMessage({type:"resolved-nodes",nodes:m});return}if(a.type==="resize"){let m=Math.max(se,Math.min(ft,Math.round(a.height)||se));figma.ui.resize(te.width,m);return}if(a.type==="notify"){try{a.error?figma.notify(String(a.error),{error:!0,timeout:8e3}):figma.notify(String(a.text||""))}catch(m){console.error(`[plugin:notify] ${String(m&&m.message||m)}`)}return}if(a.type!=="export")return;let A={};if(a.nodeIds&&a.nodeIds.length){let m=[],O=[];for(let b of new Set(a.nodeIds))try{await figma.getNodeByIdAsync(b)?m.push(b):O.push(b)}catch(_){O.push(b),me(`export-check(${b})`,_)}if(!m.length){figma.ui.postMessage({type:"doc",ok:!1,error:"Every collected node has been deleted; nothing to export."});return}O.length&&figma.ui.postMessage({type:"notify",text:`Skipped ${O.length} deleted node(s): ${O.join(", ")}`}),A.nodeIds=m}typeof a.fileKey=="string"&&a.fileKey&&(A.fileKey=a.fileKey),(a.scope==="document"||a.scope==="page"||a.scope==="selection")&&(A.scope=a.scope),globalThis.__rtPayload=Object.keys(A).length?A:void 0;try{let m=await globalThis.__rtJob(figma);figma.ui.postMessage({type:"doc",ok:!0,value:m})}catch(m){figma.ui.postMessage({type:"doc",ok:!1,error:String(m&&m.stack||m)})}};he();})();
