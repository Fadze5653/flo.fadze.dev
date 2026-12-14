/* ---------- Flo : Malabar & Fils (tycoon) ---------- */
GAMES.flo={who:'flo',title:'Malabar & Fils',
  desc:'Achète en gros, revends en récré, recrute des petits. Plus tu gagnes, plus la cour devient dure.',
  help:'Commande du stock, vends-le, recrute des revendeurs. À chaque niveau : le gros coûte plus cher et le CPE confisque plus souvent.',
  start(root){
    const s={cash:10,stock:0,gain:2,helpers:0,boost:0,total:0,lvl:1,cd:25};
    const costH=()=>Math.round(25*1.5**s.helpers),costB=()=>Math.round(40*2**s.boost);
    const buyCost=()=>8+(s.lvl-1)*2,period=()=>Math.max(8,25-(s.lvl-1)*3);
    const box=document.createElement('div');box.className='tycoon';
    box.innerHTML=`<div class="stats" style="grid-template-columns:repeat(4,1fr)"><div><span id="fc"></span>en caisse</div><div><span id="fs"></span>en stock</div><div><span id="fh"></span>revendeurs</div><div><span id="fl"></span>niveau</div></div>
    <button class="btn" data-a="sell"></button><button class="btn alt" data-a="buy"></button>
    <button class="btn alt" data-a="help"></button><button class="btn alt" data-a="boost"></button>
    <p class="log" id="flog">Premier jour de commerce. Commande du stock.</p><p class="win" id="fwin" hidden>Flo contrôle toute la cour, et toi tu es son bras droit.</p>`;
    root.appendChild(box);
    const q=a=>box.querySelector(`[data-a=${a}]`),say=t=>box.querySelector('#flog').textContent=t;
    function ui(){
      box.querySelector('#fc').textContent=s.cash+'€';box.querySelector('#fs').textContent=s.stock;
      box.querySelector('#fh').textContent=s.helpers;box.querySelector('#fl').textContent=s.lvl;
      q('sell').textContent=`Vendre un malabar (+${s.gain}€)`;q('sell').disabled=!s.stock;
      q('buy').textContent=`Commander 10 malabars (−${buyCost()}€)`;q('buy').disabled=s.cash<buyCost();
      q('help').textContent=`Recruter un petit de CM2 (−${costH()}€)`;q('help').disabled=s.cash<costH();
      q('boost').textContent=`Emballage premium, +1€ par vente (−${costB()}€)`;q('boost').disabled=s.cash<costB();
      box.querySelector('#fwin').hidden=s.total<500;
    }
    function bump(){const l=1+Math.floor(s.total/100);
      if(l>s.lvl){s.lvl=l;s.cd=Math.min(s.cd,period());
        say(`Niveau ${l} : le gros passe à ${buyCost()}€ et le CPE rôde plus souvent.`);}}
    box.onclick=e=>{const a=e.target.dataset.a;if(!a)return;
      if(a==='sell'&&s.stock){s.stock--;s.cash+=s.gain;s.total+=s.gain;}
      if(a==='buy'&&s.cash>=buyCost()){s.cash-=buyCost();s.stock+=10;}
      if(a==='help'&&s.cash>=costH()){s.cash-=costH();s.helpers++;say('Un nouveau revendeur rejoint le réseau.');}
      if(a==='boost'&&s.cash>=costB()){s.cash-=costB();s.boost++;s.gain++;say('Les clients paient plus cher pour un joli papier.');}
      bump();ui();};
    const tick=setInterval(()=>{
      const n=Math.min(s.helpers,s.stock);s.stock-=n;s.cash+=n*s.gain;s.total+=n*s.gain;
      s.cd--;
      if(s.cd<=0){s.cd=period();
        if(s.stock>=4){const l=Math.floor(s.stock*Math.min(.8,.5+(s.lvl-1)*.05));s.stock-=l;
          let m=`Le CPE confisque ${l} malabars. Flo hausse les épaules.`;
          if(s.lvl>=3){const f=Math.min(s.cash,s.lvl*2);s.cash-=f;m+=` Amende : −${f}€.`;}
          say(m);}}
      bump();ui();},1000);
    ui();
    return()=>clearInterval(tick);
  }};

/* ---------- Martin : Martin bouffe tout (il gonfle jusqu'à remplir l'écran) ---------- */
GAMES.martin={who:'martin',title:'Martin bouffe tout',
  desc:'Martin pique tout ce que les gens tiennent dans les mains. Plus il mange, plus il gonfle, jusqu\'à devenir une boule géante.',
  help:'Dirige Martin (souris, doigt ou flèches) vers la bouffe que portent les gens. Évite les piments 🌶️. Tous les 6 repas, un niveau : plus de monde, plus vite, plus de piments.',
  start(root){
    const W=360,H=520,cv=mkCanvas(root,W,H),c=cv.getContext('2d');
    const FOOD=['🍕','🍔','🍟','🌭','🍩','🥖','🍫','🍗','🥪','🍦'];
    const LANES=[110,190,270,350,430],SHIRTS=['#4aa8ff','#ffb627','#5ccf3a','#ff3d8b','#efe8ff'];
    const YUM=['Miam !','Gloups','Burp','Encore !','Miaaam','Glou glou'];
    const STORY={4:'Martin déboutonne son pantalon',8:'Le sol commence à trembler',12:'Les gens commencent à flipper 😱',16:'Martin bloque le soleil',
      20:'Un avion change de trajectoire ✈️',24:'On ne voit plus la cour',28:'Martin a sa propre gravité',32:'Il a mangé le CDI du prof',35:'La boule finale approche…'};
    const FULL=690,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lvOf=n=>1+Math.floor(n/6);
    let st,raf,run=true;const keys={};
    const kd=e=>{keys[e.key]=1},ku=e=>{keys[e.key]=0};
    addEventListener('keydown',kd);addEventListener('keyup',ku);
    const aim=e=>{if(!st)return;const r=cv.getBoundingClientRect();st.tx=(e.clientX-r.left)/r.width*W;st.ty=(e.clientY-r.top)/r.height*H;};
    cv.addEventListener('pointermove',aim);cv.addEventListener('pointerdown',aim);
    const init=()=>{st={x:180,y:480,tx:180,ty:480,ppl:[],pop:[],t:0,cd:.3,score:0,hunger:100,stun:0,size:54,bounce:0,toast:null,last:performance.now(),over:false};};
    const pop=(x,y,txt)=>st.pop.push({x:clamp(x,40,W-40),y:Math.max(24,y),txt,t:0});
    function addPerson(){
      const lv=lvOf(st.score),dir=Math.random()<.5?1:-1,hot=Math.random()<Math.min(.35,.12+lv*.025);
      st.ppl.push({x:dir>0?-30:W+30,y:LANES[Math.random()*5|0],dir,
        v:(60+Math.random()*50+st.t*.8)*(1+(lv-1)*.07),
        e:hot?'🌶️':FOOD[Math.random()*FOOD.length|0],hot,col:SHIRTS[Math.random()*5|0]});
    }
    function frame(now){
      if(!run)return;raf=requestAnimationFrame(frame);
      const dt=Math.min(.05,(now-st.last)/1000);st.last=now;
      st.size+=(54+st.score*18-st.size)*Math.min(1,dt*6);
      st.bounce=Math.max(0,st.bounce-dt*3);
      const size=st.size,lv=lvOf(st.score);
      if(!st.over){
        st.t+=dt;
        if(st.stun>0)st.stun-=dt;
        else{
          if(keys.ArrowLeft)st.tx-=320*dt;if(keys.ArrowRight)st.tx+=320*dt;
          if(keys.ArrowUp)st.ty-=320*dt;if(keys.ArrowDown)st.ty+=320*dt;
          st.tx=clamp(st.tx,24,W-24);st.ty=clamp(st.ty,50,H-24);
          const dx=st.tx-st.x,dy=st.ty-st.y,d=Math.hypot(dx,dy),step=Math.min(d,300*dt);
          if(d>0){st.x+=dx/d*step;st.y+=dy/d*step;}
        }
        st.hunger-=(6+st.t*.1+(lv-1)*.6)*dt;
        st.cd-=dt;
        if(st.cd<=0){st.cd=Math.max(.35,1.1-st.t*.01-(lv-1)*.03);
          addPerson();if(lv>=3&&Math.random()<.3)addPerson();}
        st.ppl.forEach(p=>{p.x+=p.dir*p.v*dt;
          if(!p.e)return;
          const fx=p.x+p.dir*22,fy=p.y-6;
          if(Math.hypot(fx-st.x,fy-st.y)<size*.55){
            if(p.hot){st.stun=1.2;st.hunger-=8;pop(st.x,st.y-size/2-10,'Aïe, ça pique !');}
            else{const old=lvOf(st.score);st.score++;st.bounce=.35;st.hunger=Math.min(100,st.hunger+16);
              pop(st.x,st.y-size/2-10,YUM[Math.random()*YUM.length|0]);
              if(STORY[st.score])st.toast={txt:STORY[st.score],t:2.6};
              else if(lvOf(st.score)>old)st.toast={txt:`Niveau ${lvOf(st.score)} : ça se corse`,t:2.2};}
            p.e=null;}});
        st.ppl=st.ppl.filter(p=>p.x>-50&&p.x<W+50);
        if(size>=FULL){st.over=true;
          gameOver(root,`MARTIN EST UNE BOULE GÉANTE. Il a mangé ${st.score} trucs, ton écran est plein et plus personne ne peut passer.`,init);}
        else if(st.hunger<=0){st.over=true;gameOver(root,`Martin s'écroule de faim. Il a mangé ${st.score} trucs.`,init);}
      }
      st.pop.forEach(p=>{p.t+=dt;p.y-=30*dt;});st.pop=st.pop.filter(p=>p.t<.8);
      if(st.toast){st.toast.t-=dt;if(st.toast.t<=0)st.toast=null;}
      // dessin
      c.fillStyle='#2b1d52';c.fillRect(0,0,W,H);
      c.fillStyle='#1a1033';LANES.forEach(y=>c.fillRect(0,y+22,W,3));
      c.textAlign='center';c.textBaseline='middle';
      st.ppl.forEach(p=>{
        c.fillStyle=p.col;c.strokeStyle='#1a1033';c.lineWidth=3;
        c.beginPath();c.roundRect(p.x-11,p.y-12,22,36,6);c.fill();c.stroke();
        c.fillStyle='#ffd9b8';c.beginPath();c.arc(p.x,p.y-24,10,0,7);c.fill();c.stroke();
        const fx=p.x+p.dir*22,fy=p.y-6;
        c.fillStyle='#ffd9b8';c.beginPath();c.arc(p.x+p.dir*13,p.y-2,5,0,7);c.fill();
        if(p.e){c.font='28px sans-serif';c.fillStyle='#fff';c.fillText(p.e,fx,fy-4);}
        if(size>120){c.font='20px sans-serif';c.fillText('😱',p.x,p.y-44);}});
      const wob=1+.035*Math.sin(st.t*7)+st.bounce*.25,ms=size*wob;
      sprite(c,'martin',st.x,st.y,ms);
      c.fillStyle='#fff';c.strokeStyle='#1a1033';c.lineWidth=Math.max(2,ms*.03);
      [-1,1].forEach(d=>{c.beginPath();c.ellipse(st.x+d*ms*.55,st.y+ms*.07,ms*.09,ms*.16,0,0,7);c.fill();c.stroke();});
      if(st.stun>0){c.font=`${Math.max(24,ms*.3)}px sans-serif`;c.fillText('💫',st.x,st.y-ms/2+20);}
      c.font='700 15px DM Sans,sans-serif';c.fillStyle='#ffd23f';
      st.pop.forEach(p=>{c.globalAlpha=1-p.t/.8;c.fillText(p.txt,p.x,p.y);});c.globalAlpha=1;
      // HUD
      c.fillStyle='#fff';c.strokeStyle='#1a1033';c.lineWidth=4;c.font='700 18px DM Sans,sans-serif';c.textAlign='left';
      const hud=`🍽 ${st.score}   Niv. ${lv}`;c.strokeText(hud,14,20);c.fillText(hud,14,20);
      c.fillStyle='#1a1033';c.fillRect(14,32,W-28,12);
      c.fillStyle=st.hunger>35?'#5ccf3a':'#ff3d8b';c.fillRect(14,32,(W-28)*Math.max(0,st.hunger)/100,12);
      c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(14,32,W-28,12);
      c.textAlign='right';c.font='700 13px DM Sans,sans-serif';c.fillStyle='#fff';c.strokeStyle='#1a1033';c.lineWidth=4;
      c.strokeText('faim',W-14,20);c.fillText('faim',W-14,20);
      if(st.toast){c.textAlign='center';c.font='700 16px DM Sans,sans-serif';const w=c.measureText(st.toast.txt).width+28;
        c.fillStyle='#ffd23f';c.strokeStyle='#1a1033';c.lineWidth=3;c.beginPath();c.roundRect(W/2-w/2,H/2-18,w,36,12);c.fill();c.stroke();
        c.fillStyle='#1a1033';c.fillText(st.toast.txt,W/2,H/2);}
    }
    init();raf=requestAnimationFrame(frame);
    return()=>{run=false;cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
  }};

/* ---------- Lucas : Lucas est là ? (réflexes) ---------- */
GAMES.lucas={who:'lucas',title:'Lucas est là ?',
  desc:'Lucas n\'apparaît presque jamais. Quand il se pointe, tape-le vite, avant qu\'il reparte.',
  help:'30 secondes. Tape Lucas : +10. Une fausse alerte (💤 📵 ⏳ 👻) coûte de plus en plus cher. Toutes les 8 secondes : plus de pièges et un rythme plus rapide.',
  start(root){
    const base=['💤','📵','⏳','👻','🛌'],extra=['💬','📞','🚫','🕳️'];
    let score,time,seen,caught,iv,tm;
    const lvl=()=>1+Math.floor((30-time)/8),pen=()=>1+lvl();
    const hud=document.createElement('div');hud.className='lhud';
    const grid=document.createElement('div');grid.className='grid';
    root.append(hud,grid);
    const cells=[...Array(9)].map(()=>{const b=document.createElement('button');b.className='cell';b.setAttribute('aria-label','case');grid.appendChild(b);return b;});
    const paint=()=>hud.innerHTML=`<span>Score : ${score}</span><span>Niveau ${lvl()} (−${pen()} par piège)</span><span>${time}s</span>`;
    function flash(b,cls){b.classList.add(cls);setTimeout(()=>b.classList.remove(cls),250);}
    cells.forEach(b=>b.onclick=()=>{if(time<=0||!b.dataset.k)return;
      if(b.dataset.k==='l'){score+=10;caught++;flash(b,'hit');}else{score-=pen();flash(b,'miss');}
      b.dataset.k='';b.innerHTML='';paint();});
    function round(){
      if(time<=0)return;
      cells.forEach(b=>{b.dataset.k='';b.innerHTML='';});
      const l=lvl(),pool=l>=3?base.concat(extra):base,free=[...cells].sort(()=>Math.random()-.5);
      const nd=2+(l-1)+(Math.random()<.5?1:0);
      for(let n=0;n<nd;n++){const b=free.pop();b.dataset.k='d';b.textContent=pool[Math.random()*pool.length|0];}
      if(Math.random()<.2){const b=free.pop();b.dataset.k='l';b.innerHTML=face('lucas');seen++;}
      tm=setTimeout(round,Math.max(450,900-(30-time)*15));
    }
    function start(){score=0;time=30;seen=0;caught=0;paint();round();
      iv=setInterval(()=>{time--;paint();if(time<=0){clearInterval(iv);clearTimeout(tm);
        gameOver(root,`Score : ${score}. Lucas est venu ${seen} fois, tu l'as eu ${caught} fois.`,start);}},1000);}
    start();
    return()=>{clearInterval(iv);clearTimeout(tm);};
  }};

/* ---------- Victor : Goblin Dash (runner) ---------- */
GAMES.victor={who:'victor',title:'Goblin Dash',
  desc:'Le petit goblin court dans la cour, saute les pièges et ramasse les malabars de Flo.',
  help:'Touche l\'écran, clique ou appuie sur Espace pour sauter. Malabar = +25 points. Toutes les 12 secondes : plus vite, pièges doubles puis triples.',
  start(root){
    const W=480,H=300,G=250,cv=mkCanvas(root,W,H),c=cv.getContext('2d');
    let st,raf,run=true;
    const init=()=>{st={y:G,vy:0,t:0,lvl:1,cd:1,obs:[],pk:[],score:0,mal:0,toast:0,last:performance.now(),over:false};};
    const jump=()=>{if(st&&!st.over&&st.y>=G)st.vy=-600;};
    const kd=e=>{if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();jump();}};
    addEventListener('keydown',kd);cv.addEventListener('pointerdown',jump);
    function spawn(){
      if(Math.random()<.62){
        const l=st.lvl;let n=1+(l>=2&&Math.random()<.4?1:0)+(l>=4&&Math.random()<.3?1:0);
        const cap=n>=3?50:Math.min(70,45+l*5);let x=W+20;
        for(let i=0;i<n;i++){const w=26+Math.random()*20;st.obs.push({x,w,h:30+Math.random()*(cap-30)});x+=w+14;}
      }else st.pk.push({x:W+20,y:G-40-Math.random()*90});
    }
    function frame(now){
      if(!run)return;raf=requestAnimationFrame(frame);
      const dt=Math.min(.05,(now-st.last)/1000);st.last=now;
      if(!st.over){
        st.t+=dt;const sp=Math.min(580,250+st.t*7);
        const l=1+Math.floor(st.t/12);if(l>st.lvl){st.lvl=l;st.toast=1.8;}
        if(st.toast>0)st.toast-=dt;
        st.vy+=1700*dt;st.y=Math.min(G,st.y+st.vy*dt);if(st.y>=G)st.vy=0;
        st.cd-=dt;if(st.cd<=0){st.cd=(.9+Math.random()*.8)*Math.max(.55,1-st.t/90);spawn();}
        st.obs.forEach(o=>o.x-=sp*dt);st.pk.forEach(p=>p.x-=sp*dt);
        const px=70,top=st.y-44;
        st.obs=st.obs.filter(o=>{if(px+16>o.x+5&&px-16<o.x+o.w-5&&st.y>G-o.h+8){st.over=true;
          gameOver(root,`Aïe ! Niveau ${st.lvl}, score : ${Math.floor(st.score)}, ${st.mal} malabars ramassés.`,init);}return o.x>-120;});
        st.pk=st.pk.filter(p=>{if(Math.abs(p.x-px)<28&&p.y>top-10&&p.y<st.y+10){st.mal++;return false;}return p.x>-30;});
        st.score=st.t*10+st.mal*25;
      }
      c.fillStyle='#efe8ff';c.fillRect(0,0,W,H);
      c.fillStyle='#1a1033';c.fillRect(0,G,W,H-G);c.fillStyle='#5ccf3a';c.fillRect(0,G,W,6);
      st.obs.forEach(o=>{c.fillStyle='#1a1033';c.beginPath();c.moveTo(o.x,G);c.lineTo(o.x+o.w/2,G-o.h);c.lineTo(o.x+o.w,G);c.fill();});
      st.pk.forEach(p=>{c.fillStyle='#ff3d8b';c.fillRect(p.x-10,p.y-7,20,14);c.fillStyle='#ffb627';
        c.beginPath();c.moveTo(p.x-10,p.y-7);c.lineTo(p.x-17,p.y-12);c.lineTo(p.x-17,p.y+12);c.lineTo(p.x-10,p.y+7);c.moveTo(p.x+10,p.y-7);c.lineTo(p.x+17,p.y-12);c.lineTo(p.x+17,p.y+12);c.lineTo(p.x+10,p.y+7);c.fill();});
      c.fillStyle='#5ccf3a';c.strokeStyle='#1a1033';c.lineWidth=3;
      [-1,1].forEach(d=>{c.beginPath();c.moveTo(70+d*18,st.y-30);c.lineTo(70+d*40,st.y-44);c.lineTo(70+d*20,st.y-16);c.closePath();c.fill();c.stroke();});
      sprite(c,'victor',70,st.y-22,44);
      c.fillStyle='#1a1033';c.font='700 18px DM Sans,sans-serif';c.textAlign='left';c.textBaseline='alphabetic';
      c.fillText(`${Math.floor(st.score)}   Niv. ${st.lvl}`,14,26);c.textAlign='right';c.fillText('🍬 '+st.mal,W-14,26);
      if(st.toast>0){c.textAlign='center';c.font='700 26px Bagel Fat One,sans-serif';c.fillStyle='#ff3d8b';c.fillText(`Niveau ${st.lvl} !`,W/2,80);}
    }
    init();raf=requestAnimationFrame(frame);
    return()=>{run=false;cancelAnimationFrame(raf);removeEventListener('keydown',kd);};
  }};

buildHome();
