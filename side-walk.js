export async function loadSideWalk(){
 const meta=await (await fetch('./side-walk.json')).json(),img=new Image();img.src='./side-walk.png';await img.decode();return {...meta,img};
}
export function drawSideWalk(p,ctx,scale,cx,cy){
 const {img,frames,referenceHeight,cycleLength}=p.sideWalk,t=p.time>=p.duration?0:p.time;
 const f=frames[Math.min(frames.length-1,Math.floor(t/cycleLength*frames.length))];
 const x=cx+(-460+920*Math.max(0,Math.min(1,p.time/p.duration)))*scale,ground=cy+745*scale,k=1450*scale/referenceHeight;
 ctx.save();ctx.fillStyle='rgba(12,20,15,.26)';ctx.beginPath();ctx.ellipse(x,ground+3,95*scale,11*scale,0,0,2*Math.PI);ctx.fill();
 ctx.drawImage(img,f.x,f.y,f.w,f.h,x-f.anchorX*k,ground-f.anchorY*k,f.w*k,f.h*k);ctx.restore();
}
