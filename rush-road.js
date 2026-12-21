// All road layers use the same projected depth so traffic, lane markings and
// scenery turn together. The player's rear axle is at depth 1.
function makeRushRoad() {
  const horizon = 126, axle = 274, drop = axle - horizon, focus = 17;
  const project = (z) => focus / (focus + z);
  const lanes = 119;
  const half = 184;

  const sky = makeRushScenery();
  const car = makeRushCars();
  const strips = Array.from({length:300-horizon},(_,i)=>{
    const depth = (i + .5) / drop;
    return { depth, z: focus / depth - focus, y: horizon+i };
  });
  const pavement = ['#625273','#514867','#453e60','#3d3756','#373453','#312f4e','#2d2b47','#2b2a43','#28263e'];
  const night = ['#4b3d71','#3c315f','#352b57','#2d284f','#262343','#23203f','#201b37','#1d1a33','#19182e'];
  const paint = (ctx,x,y,w,h,fill)=>{
    ctx.fillStyle=fill;
    ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
  };

  // A layered palm sprite with curved fronds, torn leaflets and a sunlit edge.
  function palmSprite(seed) {
    const el=document.createElement("canvas");
    el.width=200;el.height=270;
    const ctx=el.getContext("2d");
    const dark='#1b1232',mid='#392044';
    const cx=102+seed*5,cy=58;
    for(let y=0;y<212;y++){
      const p=y/211, x=cx+(96-cx)*p-12*Math.sin(p*3.14);
      const w=6+Math.floor(9*p);
      paint(ctx,x-w/2,cy+y,w,1,y%9<2?mid:dark);
      paint(ctx,x+w/2-1,cy+y,2,1,'#733152');
    }
    for(let side of [-1,1])for(let j=0;j<5;j++){
      const length=[78,88,72,50,32][j]-(seed+j*3+side*2)%8;
      const height=[-49,-25,-9,6,22][j]+side*(4+seed);
      for(let i=0;i<length;i++){
        const p=i/length, x=cx+side*i;
        const y=cy+height*Math.sin(p*2.75)+p*p*(14+j*8);
        const blade=3+Math.sin(p*3.14)*(8+j);
        const fleck=(i+seed*2+j)%9;
        paint(ctx,x,y,2,blade*(fleck<2?.6:1),j%2?mid:dark);
        if(i%4===0)for(let t=2;t<blade+5;t+=2)
          paint(ctx,x+side*t*.45,y+t,2,2,dark);
        if(side>0&&j<3)paint(ctx,x,y,2,1,'#a14159');
      }
    }
    return el;
  }
  const palms=[palmSprite(1),palmSprite(3)];
  function draw(c,s) {
    const {distance,position,time,boost,stun,traffic}=s;
    const phase=distance/3000;
    const curve=.72*Math.sin(distance/164)+.28*Math.sin(distance/71);
    const center=p=>240+curve*69*(1-p)**2-position*30*p;
    const ordinate=p=>horizon+drop*p;
    const asphalt=phase>.68?night:pavement;
    c.save();
    c.imageSmoothingEnabled=false;
    sky(c,distance,curve,phase);
    const line=(x,y,w,k)=>paint(c,x,y,w,1,k);
    for(const {depth:p,z,y} of strips){
      const x=center(p),r=half*p,m=distance+z;
      const roadColor=asphalt[Math.min(8,Math.floor(p*8))];
      // Causeway shoulders, painted curbs, asphalt and moving broken lines.
      line(x-r-p*44,y,2*r+p*88,'#302342');
      line(x-r-p*26,y,2*r+p*52,'#201933');
      line(x-r-p*16,y,2*r+p*32,Math.floor(m/4)%2?'#ef4768':'#ffe9cf');
      line(x-r,y,2*r+1,roadColor);
      if(p>.07){
        for(let side of [-1,1]){
          line(x+side*(r-3*p)-p,y,p*2.7,'#fff5da');
          line(x+side*(r-11*p)-p,y,p*2,'#1a153459');
          if((m+3)%12<6.7)line(x+side*lanes*.5*p-p*2,y,p*4.7,'#ffe7c8');
          if((m+8)%36<5)line(x+side*(r-18*p),y,3*p,'#d29cce20');
        }
      }
      if(m>=2997&&m<3000){
        for(let j=0;j<24;j++)line(x-r+j*r/12,y,r/12+1,(j+Math.floor(m*1.2))%2? '#201b37':'#fff3de');
      }
    }
    // Floor-level rails and reflector posts stand above the ground plane.
    for(let side of [-1,1]){
      c.beginPath();
      for(let j=0;j<=64;j++){
        const p=j/52,x=center(p)+side*214*p;
        c.lineTo(Math.round(x),Math.round(ordinate(p)-14*p));
      }
      for(let j=64;j>=0;j--){
        const p=j/52,x=center(p)+side*214*p;
        c.lineTo(Math.round(x),Math.round(ordinate(p)-8*p));
      }
      c.fillStyle=phase<.68?'#b6739a':'#8269b4';c.fill();
      for(let j=30;j>=0;j--){
        const z=(j+1)*6-distance%6;
        const p=project(z),x=center(p)+side*214*p,y=ordinate(p);
        paint(c,x-p*2,y-15*p,4*p,16*p,'#251d3d');
        paint(c,x-p*2,y-15*p,4*p,3*p,phase>.6?'#5beaf6':'#ffeeaa');
      }
    }
    // Objects at regular world intervals move towards the camera.
    for(let n=10;n>=0;n--){
      const index=Math.floor(distance/21)+n;
      for(let side of [-1,1]){
        const z=index*21-distance+(side>0?8:4);
        if(z < -5)continue;
        const p=project(z),x=center(p)+side*241*p,y=ordinate(p);
        if(x<-110||x>590)continue;
        const pattern=(index+(side>0?2:0))%5;
        if(pattern===0 || pattern===2 || pattern===4){
          const scale=p*(pattern===4?.77:1);
          c.save();c.translate(Math.round(x),Math.round(y));c.scale(-side,1);
          c.drawImage(palms[index%2],-Math.round(96*scale),-Math.round(270*scale),
                      Math.round(200*scale),Math.round(270*scale));
          c.restore();
        }else if(pattern===1){
          const top=y-p*157;
          paint(c,x-p*2,top,p*4,p*157,'#251c3b');
          paint(c,x-(side>0?42:0)*p,top,p*43,p*4,'#251c3b');
          const a=x-(side>0?42:-19)*p;
          paint(c,a,top+3*p,p*23,p*5,'#ffdb84');
          paint(c,a,top+4*p,p*23,p*2,'#fffeef');
          if(phase>.38)paint(c,a-3*p,top-4*p,p*29,p*18,'#ffcc692b');
        }else{
          paint(c,x-p*2,y-50*p,4*p,50*p,'#221836');
          paint(c,x-20*p,y-58*p,40*p,25*p,'#271937');
          for(let j=0;j<2;j++)for(let v=-8;v<=8;v++)
            paint(c,x+side*(j*16-13+Math.abs(v))*p,y-(46+v)*p,6*p,2*p,'#ffca4c');
        }
      }
    }
    // Sprint gate and checkerboard are visible before crossing the finish.
    if(distance>2760){
      const p=project(3000-distance),x=center(p),y=ordinate(p)-146*p;
      for(let side of [-1,1])paint(c,x+side*188*p-4*p,y,9*p,147*p,'#17132c');
      paint(c,x-193*p,y-6*p,386*p,42*p,'#20152f');
      for(let j=0;j<30;j++)for(let k=0;k<3;k++)
        paint(c,x+(j-15)*12*p,y+(k*12-3)*p,12*p+1,12*p+1,(j+k)%2?'#22203a':'#fff3c8');
      paint(c,x-86*p,y-8*p,172*p,46*p,'#ffe049');
      c.fillStyle='#161531';c.font='italic 900 '+Math.max(4,Math.floor(p*34))+'px Arial';
      c.textAlign='center';c.fillText('FINISH',x,y+27*p);
    }
    for(let i=traffic.length-1;i>=0;i--){
      const o=traffic[i];
      if(o.z>220 || o.z< -9 || o.removed)continue;
      const p=project(o.z),x=center(p)+o.lane*lanes*p,y=ordinate(p);
      if(!o.style){
        c.save();c.translate(Math.round(x),Math.round(y-22*p+Math.sin(time*5)*p*3));c.scale(p,p);
        c.fillStyle='#46eeff30';c.beginPath();c.arc(0,0,27,0,Math.PI*2);c.fill();
        c.fillStyle='#112043';c.strokeStyle='#66fffa';c.lineWidth=3;
        c.beginPath();c.moveTo(0,-22);c.lineTo(19,-10);c.lineTo(19,10);c.lineTo(0,22);c.lineTo(-19,10);c.lineTo(-19,-10);c.closePath();c.fill();c.stroke();
        c.fillStyle='#ffec65';c.fill(new Path2D('M3-15 -10 3 -1 3 -4 15 11-4 2-4Z'));
        c.restore();
      }else car(c,x,y,84*p,o.style,-curve*(1-p)*.6,false,time);
    }
    const x=center(1)+position*lanes;
    if(boost>0){
      for(let j=0;j<18;j++){
        const p=((time*1.35+j*.153)%1),side=j%2?1:-1;
        const a=side*(147+(j*71)%161);
        c.strokeStyle=j%3?'#7dfff7ac':'#ffebf4ae';c.lineWidth=p*2;
        c.beginPath();c.moveTo(240+a*p,126+((j*31)%192-45)*p);
        c.lineTo(240+a*p*1.25,126+((j*31)%192-45)*p*1.25);c.stroke();
      }
    }
    if(stun>0 && Math.floor(time*9)%2)c.globalAlpha=.46;
    car(c,x,axle,89,0,s.turn,boost>0,time);
    c.globalAlpha=1;
    if(stun>1.35)paint(c,0,0,480,300,'#ff355b40');
    c.restore();
  }
  return draw;
}
