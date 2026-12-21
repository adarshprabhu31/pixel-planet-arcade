// Rear-view sprites for Sunset Rush. The native pixel grid is 88 units wide.
// Build the artwork only when a model or steering pose first appears.
function makeRushCars() {
  const models = [
    // height, paint, shadow, midtone, highlight, reflected sunlight
    [45, "#fc2547", "#790e3b", "#c11241", "#ff6258", "#ffbf8c"],
    [50, "#19cbeb", "#144375", "#147da9", "#64f4ff", "#d7fff2"],
    [51, "#ffb719", "#9a3c28", "#e8791f", "#ffdd48", "#fff6b5"],
    [61, "#e9e4ff", "#565783", "#9193c3", "#ffffff", "#fff5c2"],
    [44, "#ac59ff", "#411674", "#7831ba", "#d982ff", "#ffc7f8"],
    [54, "#38d986", "#105062", "#188675", "#9affaa", "#efffab"]
  ];
  const ink = "#100d22", dark = "#201633", steel = "#534568";
  const pink = "#ff204e", glow = "#ff957b", lamp = "#fff3ba";
  const cache = new Map();

  function sprite(style, yaw) {
    const [h, paint, shade, mid, light, shine] = models[style];
    const sheet = document.createElement("canvas");
    sheet.width = 100;
    sheet.height = h;
    const ctx = sheet.getContext("2d");
    // The roof turns into the next lane before the bumper follows.
    const offset = Array.from({length:h}, (_, y) =>
      6 + Math.round(yaw * (1.4 - 2 * Math.min(1, y / (h - 17))))
    );
    function rect(x, y, w, height, color) {
      ctx.fillStyle = color;
      for (let i = y; i < y + height; i++) {
        ctx.fillRect(x + offset[i], i, w, 1);
      }
    }
    function both(x, y, w, height, color) {
      rect(x, y, w, height, color);
      rect(88 - x - w, y, w, height, color);
    }
    function band(x, y, height, color) {
      rect(x, y, 88 - 2*x, height, color);
    }
    function letters(text, x, y, color) {
      const font = {
        R:[6,5,6,5,5], U:[5,5,5,5,7], S:[7,4,7,1,7], H:[5,5,7,5,5],
        T:[7,2,2,2,2], A:[2,5,7,5,5], X:[5,5,2,5,5], I:[7,2,2,2,7]
      };
      for(const ch of text){
        font[ch].forEach((bits,j)=>{
          for(let i=0;i<3;i++) if(bits & (4>>i)) rect(x+i,y+j,1,1,color);
        });
        x+=4;
      }
    }
    function mirrors(y) {
      both(1,y,7,6,ink);
      both(0,y+1,9,4,ink);
      both(5,y+4,7,3,ink);
      both(1,y+1,6,2,paint);
      both(2,y+1,4,1,shine);
      both(2,y+3,5,1,mid);
    }
    function windowGlass(x, y, height, spread) {
      for(let i=0;i<height;i++) {
        const edge=x-Math.round(spread*i/height);
        band(edge,y+i,1,ink);
        if(i>1 && i<height-2) {
          band(edge+2,y+i,1,i<height*.42?"#6c456f":i<height*.62?"#423264":"#272345");
          rect(edge+5,y+i,4,1,"#fff7f422");
          rect(64-i,y+i,3,1,"#fff7f422");
          if(i===2)band(edge+2,y+i,1,"#c8738e");
        }
      }
    }
    function plate(y) {
      rect(36,y,16,7,ink);
      rect(37,y+1,14,5,"#efbf9e");
      rect(38,y+2,12,1,lamp);
      for(let i=0;i<4;i++)rect(39+i*3,y+3,2,2,steel);
    }
    // Wheels, chassis and recessed underbody.
    both(6,h-17,13,16,ink);
    both(7,h-3,11,3,ink);
    both(7,h-10,2,8,dark);
    both(11,h-7,1,5,dark);
    band(10,h-17,12,ink);
    band(19,h-7,1,steel);

    if(style===0) {
      // Wide wedge coupe. A ribbed engine cover catches the sunset.
      for(let y=0;y<18;y++) {
        const x=22-Math.floor(y*.86);
        band(x,y,1,ink);
        if(y>0)band(x+2,y,1,paint);
        if(y>2)both(x+2,y,2,1,light);
      }
      band(24,1,1,shine);
      band(23,2,1,light);
      windowGlass(24,3,14,9);
      for(let i=0;i<3;i++) {
        band(24-2*i,7+3*i,2,ink);
        band(24-2*i,7+3*i,1,steel);
      }
      mirrors(9);
      for(let j=0;j<7;j++){
        band(11-j,14+j,1,mid);
        both(11-j,14+j,6,1,paint);
        both(12-j,14+j,2,1,shine);
      }
      // Lower bumper and diffuser.
      band(4,19,18,ink);
      band(2,21,13,ink);
      band(6,35,4,ink);
      band(4,20,15,paint);
      band(6,34,3,mid);
      band(8,37,1,shade);
      band(9,38,1,light);
      both(3,22,2,10,light);
      both(4,22,1,4,shine);
      both(4,31,5,3,mid);
      both(5,34,4,1,shade);
      band(8,32,1,light);
      both(11,32,13,1,shine);
      both(12,35,10,1,shade);
      both(12,36,10,1,paint);
      both(25,38,7,2,ink);
      both(26,37,5,3,"#bf9da0");
      both(27,38,3,2,dark);
      for(let x=35;x<54;x+=3)rect(x,38,1,3,steel);
      // Matte rear grille, twin lamps and amber markers.
      band(6,23,8,shade);
      band(7,22,8,ink);
      band(8,30,1,dark);
      for(let j=0;j<2;j++)band(30,24+j*2,1,"#41213c");
      both(8,24,3,5,"#ff6545");
      both(8,24,3,2,"#ffd687");
      for(const x of [12,21]){
        both(x,23,8,7,"#a61741");
        both(x,24,8,5,pink);
        both(x+1,23,6,6,pink);
        both(x+1,24,6,4,glow);
        both(x+1,24,6,2,lamp);
        both(x+2,26,4,2,"#be143b");
      }
      rect(39,23,10,5,ink);
      rect(40,24,8,1,shine);
      rect(41,25,6,1,light);
      rect(43,26,2,1,paint);
      rect(33,29,22,9,shade);
      rect(34,29,20,8,ink);
      rect(35,30,18,6,"#ffce83");
      letters("RUSH",37,31,dark);
      // Blade spoiler with end plates, supports and raised brake strip.
      both(16,16,5,5,ink);
      both(17,17,1,3,steel);
      band(6,14,4,ink);
      band(7,14,1,shine);
      band(7,15,1,paint);
      both(5,13,4,6,ink);
      both(5,13,3,4,paint);
      both(5,13,3,1,shine);
      band(35,17,1,pink);
      band(38,17,1,glow);
      band(9,20,1,light);
      both(10,20,10,1,shine);
    } else {
      // Traffic shares a steel bumper and wheelbase, with different cabins.
      const bumper=h-10, trunk=h-24;
      const top=[0,1,8,0,1,1][style];
      const inset=[0,15,21,9,23,15][style];
      mirrors(trunk-6);
      for(let i=top;i<trunk+4;i++){
        const x=Math.max(5,Math.round(inset-(inset-5)*(i-top)/(trunk+3-top)));
        band(x,i,1,ink);
        if(i>top)band(x+2,i,1,paint);
        if(i>top+1)both(x+2,i,2,1,light);
      }
      band(inset+2,top+1,2,shine);
      band(5,trunk,15,ink);
      band(7,trunk+1,13,paint);
      band(7,bumper-2,3,mid);
      band(5,bumper-1,5,ink);
      band(6,bumper,2,steel);
      band(7,bumper,1,"#a390aa");
      both(8,bumper,10,2,dark);
      both(7,trunk+2,1,9,light);

      switch(style) {
        case 1: // Compact hatch, roof spoiler and rear wiper.
          windowGlass(18,5,21,5);
          band(13,3,3,shade);
          band(15,3,2,light);
          band(36,5,1,pink);
          for(let j=0;j<5;j++)rect(43+j*3,22-j,5,2,ink);
          both(10,trunk-9,7,18,ink);
          both(11,trunk-8,5,15,pink);
          both(12,trunk-7,3,8,glow);
          both(11,trunk+2,5,2,lamp);
          band(20,trunk+1,1,light);
          both(20,trunk+5,9,1,mid);
          plate(trunk+4);
          break;
        case 2: // Taxi with roof sign and checkerboard belt.
          windowGlass(23,11,13,7);
          rect(32,0,24,10,ink);
          rect(34,1,20,7,"#ffec8c");
          letters("TAXI",37,2,dark);
          band(12,trunk-2,2,light);
          band(8,trunk+2,7,ink);
          both(9,trunk+3,17,5,pink);
          both(10,trunk+3,15,2,glow);
          both(21,trunk+3,4,4,lamp);
          for(let x=12;x<32;x+=6){
            both(x,trunk+9,3,2,dark);
            both(x+3,trunk+11,3,2,dark);
          }
          plate(trunk+5);
          break;
        case 3: // Tall delivery van, double rear doors.
          band(8,4,35,paint);
          windowGlass(12,8,18,1);
          band(42,7,21,paint);
          rect(44,5,1,44,mid);
          rect(39,28,4,2,ink);
          both(11,4,6,2,mid);
          both(12,4,4,1,pink);
          both(8,trunk-7,6,19,ink);
          both(9,trunk-6,4,17,pink);
          both(9,trunk-4,4,4,glow);
          both(9,trunk+1,4,3,lamp);
          for(let i=0;i<5;i++) {
            both(17+i,trunk-3+i,7,1,"#f44c48");
            both(26+i,trunk-3+i,7,1,"#f44c48");
          }
          plate(trunk+4);
          break;
        case 4: // Striped muscle car.
          windowGlass(24,4,12,8);
          band(14,trunk-4,2,light);
          both(34,1,8,3,lamp);
          both(34,16,8,15,"#eee7ff");
          band(6,trunk+1,10,ink);
          band(9,trunk+2,1,shade);
          for(let x=10;x<30;x+=7){
            both(x,trunk+2,5,8,pink);
            both(x+1,trunk+3,3,5,glow);
            both(x+1,trunk+3,3,2,lamp);
          }
          plate(trunk+4);
          break;
        case 5: // Pickup with a deep open bed.
          windowGlass(18,5,15,4);
          band(38,4,2,pink);
          for(let i=0;i<10;i++){
            const x=15-Math.floor(i*.4);
            band(x,20+i,1,ink);
            both(x-2,20+i,2,1,light);
            if(i>2)band(x+3,20+i,1,dark);
          }
          band(9,trunk,2,shine);
          both(8,trunk+2,7,11,ink);
          both(9,trunk+3,5,9,pink);
          both(9,trunk+4,5,2,lamp);
          both(9,trunk+9,5,2,glow);
          band(16,trunk+4,1,light);
          band(18,trunk+10,1,mid);
          rect(40,trunk+3,8,2,shade);
          plate(trunk+8);
          break;
      }
    }
    return sheet;
  }

  function drawCar(ctx,x,y,width,style=0,turn=0,boost=false,clock=0) {
    if(width<=0)return;
    const yaw=Math.round(Math.max(-1,Math.min(1,turn))*4);
    const key=style*10+yaw;
    if(!cache.has(key))cache.set(key,sprite(style,yaw));
    const img=cache.get(key), scale=width/88, w=Math.round(width), h=Math.max(1,Math.round(img.height*scale));
    const cx=Math.round(x),base=Math.round(y);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    function shadow(radius,top,depth,color) {
      const half=Math.max(1,Math.round(w*radius));
      ctx.fillStyle=color;
      ctx.fillRect(cx-half,base-Math.round(w*top),half*2,Math.max(1,Math.round(w*depth)));
    }
    shadow(.56,.055,.055,"#10072065");
    shadow(.50,.075,.09,"#1007208a");
    shadow(.41,.045,.073,"#0b081bab");
    if(boost&&style===0){
      shadow(.38,.04,.08,"#3179fe66");
      for(let side of [-1,1]){
        const line=cx+Math.round((side*15.5-yaw*.6)*scale);
        const tick=Math.floor(clock*30)+side*2+2;
        const len=12+tick*3%7;
        for(let i=0;i<len;i++){
          const r=Math.ceil((1-i/len)*4*scale);
          const flutter=i>len*.55 ? ((tick+i)%3-1)*.7 : 0;
          const xx=line-Math.round((yaw*i*.09+flutter)*scale);
          const yy=base+Math.round((i-5)*scale);
          ctx.fillStyle="#41b9ff38";
          ctx.fillRect(xx-r-2,yy,r*2+4,Math.ceil(scale));
          ctx.fillStyle=i<len*.5?"#24caff":i<len*.75?"#4572fe":"#7763fcaa";
          ctx.fillRect(xx-r,yy,r*2,Math.ceil(scale));
          if(r>1&&i<len*.66){
            ctx.fillStyle=i<len*.33?"#efffff":"#72efff";
            ctx.fillRect(xx-r+1,yy,r*2-2,Math.ceil(scale));
          }
        }
      }
    }
    ctx.drawImage(img,cx-Math.round(50*scale),base-h,Math.max(1,Math.round(100*scale)),h);
    ctx.restore();
  }
  return drawCar;
}
