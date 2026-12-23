// SPDX-License-Identifier: AGPL-3.0-only
// LangCore Studio's WebGL2 engine, version matching the studio.
// Only the artwork and rest coordinates come from the earlier Spine portrait.
const $=id=>document.getElementById(id), canvas=$('stage'), msg=$('msg')
async function init(){
 const {createPlayer}=await import('https://cdn.jsdelivr.net/npm/banana-live2d-player@0.18.0/dist/index.js').catch(()=>import('https://esm.sh/banana-live2d-player@0.18.0?bundle'))
 const positions=[["leg_right_upper",415,706,166,430],["leg_left_upper",559,706,162,435],["leg_right_lower",427,1065,107,367],["leg_left_lower",607,1065,106,367],["boot_right",397,1391,133,137],["boot_left",612,1391,134,137],["body",390,207,367,579],["arm_right_upper",362,280,85,292],["arm_right_lower",359,506,81,251],["hand_right",350,717,95,154],["arm_left_upper",697,276,89,294],["arm_left_lower",707,505,83,253],["hand_left",690,714,99,162],["head",475,0,192,253]]
 const parts=[], headPivot=[569/1152,217/1536]
 function add(id,src,[x,y,w,h],visible=true,head=false){
 const meta={id,src,name:id,nameZh:id,group:head?'head':'body',pivot:head?headPivot:[.5,.47],bounds:{x,y,w,h},meshCols:head?28:10,meshRows:head?32:16,visible,opacity:1,zIndex:parts.length}
 if(head&&id!='face_base')meta.roleAs='face_base'
 if(!head)meta.role='body_generic'
 parts.push(meta)
 }
 for(const [id,...box] of positions.slice(0,-1))add(id,'../images/'+id+'.png',box)
 // Only decode readable responses. Redirects from HTML preview hosts may be cross-origin.
 const roots=['https://raw.githubusercontent.com/gord992001/linen-spine-motion-studio/760b85c1e9d73ee87816cd7086f0a0da6cb4da09/langcore/','https://cdn.jsdelivr.net/gh/gord992001/linen-spine-motion-studio@760b85c1e9d73ee87816cd7086f0a0da6cb4da09/langcore/',location.href]
 const urls=[]
 function local(blob){
   const url=URL.createObjectURL(blob)
   urls.push(url)
   return url
 }
 async function decode(url){
   const image=new Image()
   image.src=url
   await image.decode()
   return image
 }
 async function img(src){
   if(src.startsWith('blob:'))return decode(src)
   for(const root of roots){
     try{
       const response=await fetch(new URL(src,root),{mode:'cors',credentials:'omit',signal:AbortSignal.timeout(12000)})
       if(!response.ok||response.type==='opaque')continue
       return await decode(local(await response.blob()))
     }catch(error){console.warn(src,error)}
   }
   throw Error('無法讀取素材 '+src)
 }
 const [atlas,upper,fore,palm]=await Promise.all(['./faces.png','../wave/wave_upper.png','../wave/wave_forearm.png','../wave/wave_hand.png'].map(img))
 async function pack(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(local(blob)):reject(Error('貼圖轉換失敗')),'image/png'))
 }
 // Prepare alternate arm textures at the shoulder, elbow and wrist.
 for(let i=-8;i<=8;i++){
 const src=await pack(340,460,g=>{
 g.translate(242,240);g.scale(1.06,1.06);g.drawImage(upper,-127,-37)
 g.translate(-106,123);g.rotate(i*.023);g.drawImage(fore,-46,-152)
 g.translate(-11,-133);g.rotate(i*.013);g.drawImage(palm,-51,-171)})
 add('hello'+i,src,[170,87,340,460],false)
 }
 const box=[475,0,192,253]
 add('face_base','../images/head.png',box,true,true)
 // Sample only the features from the generated sheet to keep Ren's original hair, neck and outline.
 for(const [id,cx,cy] of [['blink',951,300],['smile',323,927],['surprise',951,927]]){
 const src=await pack(576,759,g=>{
 g.scale(3,3);g.translate(94,134);g.scale(.439,.439)
 g.drawImage(atlas,cx-145,cy-73,290,259,-145,-73,290,259)
 g.globalCompositeOperation='destination-in'
 g.beginPath();g.roundRect(-134,-59,268,id=='blink'?108:234,45);g.fill()
 })
 add(id,src,box,false,true)
 }
 const manifest={modelName:'Ren',version:'3.0',canvasWidth:1152,canvasHeight:1536,headPivot,neckPivot:[.496,.163],eyeLCenter:[593/1152,134/1536],eyeRCenter:[536/1152,134/1536],mouthCenter:[569/1152,186/1536],faceTurn:{chinHeight:1.16},parts}
 const p=await createPlayer(canvas,{manifest,loadImage:img,autoPlay:false,autoBreath:false,autoBlink:false,cursorFollow:false})
 window.addEventListener('pagehide',event=>{if(!event.persisted)urls.forEach(url=>URL.revokeObjectURL(url))})
 msg.textContent=''
 let face=0,view=1,wave=-10,nod=-10,blink=-10,last=0,ax=0,ay=0,active='',arm='',zoom=1.85
 const now=()=>performance.now()/1000
 function select(id,i){[...$(id).children].forEach((b,j)=>b.classList.toggle('on',j===i))}
 for(const id of ['view','face']) [...$(id).children].forEach((b,i)=>b.onclick=()=>{select(id,i);if(id=='view')view=i;else face=i})
 $('wave').onclick=()=>{wave=now();view=1;select('view',1)}
 $('nod').onclick=()=>nod=now()
 $('blink').onclick=()=>blink=now()
 $('reset').onclick=()=>{face=0;view=1;select('face',0);select('view',1);$('x').value=$('y').value=0;wave=nod=blink=-10}
 canvas.onpointermove=e=>{if(!e.buttons)return;let r=canvas.getBoundingClientRect();$('x').value=36*((e.clientX-r.left)/r.width-.5);$('y').value=28*(.5-(e.clientY-r.top)/r.height)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);canvas.onpointermove(e)}
 function show(id,visible){if(id)p.setPartState(id,{visible})}
 function frame(){
 const t=now(),dt=Math.min(.05,t-last),smooth=1-Math.exp(-dt*12),idle=+$('idle').checked
 last=t
 const d=t-nod, a=t-wave
 let next=t-blink<.16||idle&&t%4.9<.125&&face==0?'blink':['','smile','surprise'][face]
 if(active!==next){show(active,false);show(next,true);active=next}
 const pose=a<2.45?'hello'+Math.round(8*Math.sin(a*7.7)):''
 if(arm!==pose){show(arm,false);show(pose,true);for(const id of ['arm_right_upper','arm_right_lower','hand_right'])show(id,!pose);arm=pose}
 ax+=(+$('x').value+idle*1.2*Math.sin(t*1.17)-ax)*smooth
 ay+=(+$('y').value+idle*.75*Math.sin(t*1.55)-(d<1.05?15*Math.sin(d*3)**2:0)-ay)*smooth
 p.setParams({ParamAngleX:ax,ParamAngleY:Math.max(-19,ay),ParamAngleZ:-ax*.12,ParamBreath:idle*(.5+.45*Math.sin(t*1.9))})
 const fit=Math.min(1,canvas.clientWidth/canvas.clientHeight/.75)
 zoom+=([.94,1.85,2.88][view]-zoom)*smooth
 p.setView({zoom:zoom/fit,panX:0,panY:(zoom<1?.94:.88)-Math.min(zoom,4*fit)})
 p.step(dt,t);requestAnimationFrame(frame)
 }
 frame()
}
init().catch(e=>{console.error(e);msg.textContent='載入失敗 · '+e.message.slice(0,45)})