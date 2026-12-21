// Sunset Rush • three one-kilometre sectors on the coastal expressway.
function race(){
  const finish=3000, step=1/60;
  const sectorNames=["Palm Coast","Harbor Run","Neon Bay"];
  const modal=stage.closest(".modal");
  modal.classList.add("racing");
  finishNames.win[20]="Sunset champion!";
  $("#modalTitle").innerHTML='Sunset <em>Rush</em>';
  stage.innerHTML=`
    <div class="rush-view">
      <canvas class="canvas" width="480" height="300" aria-label="Three-lane highway. Steer the red car left or right."></canvas>
      <div class="rush-hud">
        <div class="rush-score"><small>Score</small><b>000000</b></div>
        <div class="rush-track">
          <div><strong>Palm Coast</strong><span>0 / 3 km</span></div>
          <div class="rush-meter"><i></i></div>
        </div>
        <div class="rush-health" role="img" aria-label="Three lives">${'<svg viewBox="0 0 13 11" fill="currentColor"><path d="M1 0h4v1h1v1h1V1h1V0h4v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6H1V5H0V1h1Z"/><path fill="#ffffffa8" d="M2 1h2v1H2v2H1V2h1Z"/></svg>'.repeat(3)}</div>
      </div>
      <div class="rush-speed"><b>0</b> km/h</div>
      <div class="rush-message" role="status"></div>
      <div class="rush-pause">Paused</div>
    </div>`;
  const view=stage.firstElementChild, surface=view.querySelector("canvas");
  const c=surface.getContext("2d",{alpha:false});
  const drawRoad=makeRushRoad();
  const speed=view.querySelector(".rush-speed b"),hearts=view.querySelector(".rush-health");
  const track=view.querySelector(".rush-track"),meter=track.querySelector("i");
  const message=view.querySelector(".rush-message"),points=view.querySelector(".rush-score b");
  const state={
    distance:0,speed:0,time:0,traffic:[],position:0,lane:0,turn:0,stun:0,
    lives:3,boost:0,nitro:100,bonus:0,overtakes:0,mode:"ready"
  };
  let nextRow=0,row=0,previousGap=0,relativeTravel=0;
  let frame,previousTime=0,accumulator=0,toastUntil=0,sector=0,lastScore=-1;
  const arrow='<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="m12 5-7 7 7 7M5 12h15"/></svg>';
  function control(label,inner,fn){
    const button=btn('',fn);
    button.innerHTML=inner;button.title=label;button.setAttribute("aria-label",label);
    return button;
  }
  control("Steer left",arrow,()=>steer(-1));
  control("Steer right",arrow,()=>steer(1));
  const toggle=btn("Start",toggleRun,true);
  const nitro=control("Activate nitro",'<svg width="17" height="22" viewBox="0 0 18 24" fill="currentColor"><path d="M10 1 1 14h7L6 23l11-14h-7l4-8z"/></svg><span>Nitro</span><i></i>',boost);
  nitro.id="rushNitro";
  nitro.title="Nitro · Speed and impact protection for 2.5 seconds";
  control("Restart race",'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10a9 9 0 1 1 2 8M3 3v7h7"/></svg>',()=>openGame(20));
  const tips=document.createElement("div");
  tips.className="rush-guide";
  tips.innerHTML='<span class="rush-desktop"><kbd>←</kbd> <kbd>→</kbd> Steer &nbsp; <kbd>Space</kbd> Nitro &nbsp; <kbd>P</kbd> Pause</span><span class="rush-mobile">Tap either side or swipe to steer</span><span class="rush-best"></span>';
  actions.after(tips);
  function notice(text,duration=1.1){
    message.textContent=text;toastUntil=state.time+duration;
  }
  function activate(){
    if(state.mode==="finished")return;
    if(state.mode==="ready"){
      state.speed=23;arcadeAudio.effect("rushStart");
      notice("Reach the finish  •  3 km",1.65);
    }
    state.mode="running";toggle.textContent="Pause";
    say("");arcadeAudio.resume();
    previousTime=performance.now();
    frame=requestAnimationFrame(loop);
    draw();
  }
  function pause(){
    if(state.mode!=="running")return;
    cancelAnimationFrame(frame);
    state.mode="paused";toggle.textContent="Resume";say("Paused");
    arcadeAudio.pause();draw();
  }
  function toggleRun(){
    if(state.mode==="finished"){openGame(20);actions.querySelector(".primary").click()}
    else if(state.mode==="running")pause();
    else activate();
  }
  function steer(dir){
    if(state.mode==="ready")activate();
    if(state.mode!=="running")return;
    const target=Math.max(-1,Math.min(1,state.lane+dir));
    if(target!==state.lane){state.lane=target;arcadeAudio.effect("wind")}
  }
  function boost(){
    if(state.mode==="ready")activate();
    if(state.mode!=="running"||state.boost>0)return;
    if(state.nitro<100){notice("Pass cars to recharge");return}
    state.boost=2.5;state.nitro=0;
    arcadeAudio.effect("rushBoost");
    notice("Nitro  •  Shield active",1);
  }
  // The first few groups are fixed so new players can learn the steering.
  // Every later group leaves an open lane reachable from the previous one.
  function populate(){
    const intro=[[-1],[1],[0],[-1],[0,1],[1],[0],[-1,0]];
    while(nextRow-relativeTravel<245){
      let blocked;
      if(row<intro.length){
        nextRow=[12,26,62,115,171,227,283,337][row];
        blocked=intro[row];previousGap=[0,0,1,1,-1,0,1,1][row];
      }else{
        const level=Math.min(1,state.distance/finish);
        nextRow+=52-14*level+rng(7);
        const open=[-1,0,1].filter(l=>Math.abs(l-previousGap)<=1);
        const gap=open[rng(open.length)];
        blocked=[-1,0,1].filter(l=>l!==gap);
        if(Math.random()>.21+level*.54)blocked.splice(rng(2),1);
        previousGap=gap;
      }
      for(const lane of blocked){
        state.traffic.push({lane,z:nextRow-relativeTravel,style:1+(row*2+lane+2)%5});
      }
      if(row%3===2)state.traffic.push({lane:previousGap,z:nextRow-relativeTravel,style:0});
      row++;
    }
  }
  function value(){
    return Math.floor(state.distance/5)+state.bonus;
  }
  function saveScore(){
    const total=value();
    if(total===lastScore)return;
    lastScore=total;score("Score "+total);
    tips.lastElementChild.textContent="Best  "+(profile.best[20]||0).toLocaleString();
  }
  function end(won){
    state.mode="finished";toggle.textContent="Retry";
    message.textContent="";state.boost=0;state.stun=0;
    if(won)state.bonus+=250*state.lives;
    saveScore();
    const km=(state.distance/1000).toFixed(2);
    roundOver(won?
      "You crossed the line in "+state.time.toFixed(1)+" s with "+state.overtakes+" overtakes!":
      "You made it "+km+" km of 3 km. Use nitro to power through traffic.",won?"win":"loss");
  }
  function stepRace(dt){
    const s=state;
    s.time+=dt;
    if(s.time>=toastUntil&&message.textContent)message.textContent="";
    s.stun=Math.max(0,s.stun-dt);s.boost=Math.max(0,s.boost-dt);
    // Smooth lateral motion, including quick reversals between two inputs.
    const offset=s.lane-s.position;
    s.turn+=(Math.max(-1,Math.min(1,offset*3))-s.turn)*.25;
    s.position+=Math.sign(offset)*Math.min(Math.abs(offset),dt*4.65);
    const cruise=43+18*s.distance/finish;
    const target=s.boost>0?cruise+27:cruise;
    s.speed+=Math.max(-24*dt,Math.min(target-s.speed,(s.boost>0?44:10)*dt));
    s.distance=Math.min(finish,s.distance+s.speed*dt);
    const travel=(s.speed-17)*dt;
    relativeTravel+=travel;
    if(s.distance>=finish){end(true);return}
    const newSector=Math.floor(s.distance/1000);
    if(newSector!==sector){
      sector=newSector;
      notice(sectorNames[sector]+"  •  +100",1.65);s.bonus+=100;
      arcadeAudio.effect("correct");
    }
    for(const o of s.traffic){
      o.z-=travel;
      if(o.removed||o.passed)continue;
      const dx=Math.abs(o.lane-s.position);
      if(!o.style){
        if(o.z<4&&o.z>-1&&dx<.55){
          o.removed=true;s.bonus+=40;s.nitro=Math.min(100,s.nitro+35);
          arcadeAudio.effect("collect");notice("⚡ +40",.75);
        }
        continue;
      }
      if(o.z<3.3&&o.z> -1.5&&dx<.61){
        if(s.boost>0||s.stun>0){
          o.removed=true;
          if(s.boost>0) {
            s.overtakes++;s.bonus+=60;
            arcadeAudio.effect("rushPass");
            notice("Shield pass  +60",.7);
          }
          continue
        }
        s.lives--;s.stun=1.55;s.speed=25;o.removed=true;
        if(s.lives===0){end(false);return}
        notice("Impact  −1 ♥",1);arcadeAudio.effect("rushHit");
      }else if(o.z<=-1.5){
        s.overtakes++;o.passed=true;
        s.bonus+=s.boost>0?60:30;
        s.nitro=Math.min(100,s.nitro+17);
        if(!s.boost && s.nitro===100 && s.nitro!==shownNitro)notice("Nitro ready");
        arcadeAudio.effect("rushPass");
      }
    }
    s.traffic=s.traffic.filter(o=>o.z>=-9&&!o.removed);
    populate();
    if(Math.floor(s.distance/50)!==Math.floor((s.distance-s.speed*dt)/50))saveScore();
  }
  let shownNitro=100;
  function draw(){
    const s=state;
    drawRoad(c,s);
    const percent=s.boost>0?s.boost/2.5:s.nitro/100;
    const km=Math.floor(s.distance/10)/100;
    const setText=(el,text)=>{if(el.textContent!==text)el.textContent=text};
    setText(speed,String(Math.round(s.speed*3.6)));
    setText(points,String(value()).padStart(6,'0'));
    setText(track.querySelector("strong"),sectorNames[sector]);
    setText(track.querySelector("span"),km.toFixed(2)+" / 3 km");
    meter.style.transform="scaleX("+s.distance/finish+")";
    if(view.dataset.lives!==String(s.lives)){
      hearts.setAttribute("aria-label",s.lives+" lives");
      [...hearts.children].forEach((el,i)=>el.classList.toggle("lost",i>=s.lives));
    }
    nitro.style.setProperty('--charge',percent*100+'%');
    nitro.classList.toggle("charged",s.nitro===100||s.boost>0);
    setText(nitro.querySelector('span'),s.boost>0?"Boost":s.nitro===100?"Nitro":s.nitro+"%");
    shownNitro=s.nitro;
    const data={state:s.mode,lane:s.lane,distance:Math.floor(s.distance),boost:s.boost>0,nitro:s.nitro,lives:s.lives};
    for(const [k,v] of Object.entries(data))if(view.dataset[k]!==String(v))view.dataset[k]=v;
  }
  function loop(now){
    accumulator+=Math.min(.1,Math.max(0,(now-previousTime)/1000));previousTime=now;
    while(accumulator>=step&&state.mode==="running"){stepRace(step);accumulator-=step}
    draw();
    if(state.mode==="running")frame=requestAnimationFrame(loop);
  }
  document.onkeydown=e=>{
    const key=e.key.toLowerCase();
    if(e.altKey||e.ctrlKey||e.metaKey||!["arrowleft","arrowright","a","d"," ","p"].includes(key))return;
    e.preventDefault();if(e.repeat)return;
    if(key==="p")toggleRun();
    else if(key===" ")boost();
    else steer(key==="arrowleft"||key==="a"?-1:1);
  };
  let gesture=null;
  surface.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    surface.setPointerCapture(e.pointerId);
    gesture=e.clientX;
  };
  surface.onpointerup=e=>{
    if(gesture===null||!e.isPrimary)return;
    const delta=e.clientX-gesture;
    gesture=null;
    if(state.mode==="paused"){activate();return}
    const bounds=surface.getBoundingClientRect();
    steer(Math.abs(delta)>18?Math.sign(delta):e.clientX<bounds.left+bounds.width/2?-1:1);
  };
  surface.onpointercancel=()=>{gesture=null};
  const visibility=()=>{if(document.hidden)pause()};
  window.addEventListener("blur",pause);
  document.addEventListener("visibilitychange",visibility);
  cleanup=()=>{
    cancelAnimationFrame(frame);
    // The next game can already be selected when its predecessor is cleaned up.
    if (value() > (profile.best[20] || 0)) {
      profile.best[20]=value();
      save();
    }
    window.removeEventListener("blur",pause);
    document.removeEventListener("visibilitychange",visibility);
    modal.classList.remove("racing");
    tips.remove();
  };
  populate();saveScore();draw();
}
