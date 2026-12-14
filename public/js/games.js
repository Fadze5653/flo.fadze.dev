/* ---------- Flo : Malabar & Fils (tycoon) ---------- */
GAMES.flo={who:'flo',title:'Malabar & Fils',
  desc:'Achète en gros, revends en récré, recrute des petits. Flo contrôle le marché, à toi de le dépasser.',
  help:'Commande du stock, vends-le, recrute des revendeurs. Attention aux confiscations.',
  start(root){
    const s={cash:10,stock:0,gain:2,helpers:0,boost:0,total:0};
    const costH=()=>Math.round(25*1.5**s.helpers),costB=()=>Math.round(40*2**s.boost);
    const box=document.createElement('div');box.className='tycoon';
    box.innerHTML=`<div class="stats"><div><span id="fc"></span>en caisse</div><div><span id="fs"></span>en stock</div><div><span id="fh"></span>revendeurs</div></div>
    <button class="btn" data-a="sell"></button><button class="btn alt" data-a="buy">Commander 10 malabars (−8€)</button>
    <button class="btn alt" data-a="help"></button><button class="btn alt" data-a="boost"></button>
    <p class="log" id="flog">Premier jour de commerce. Commande du stock.</p><p class="win" id="fwin" hidden>Flo contrôle toute la cour, et toi tu es son bras droit.</p>`;
    root.appendChild(box);
    const q=a=>box.querySelector(`[data-a=${a}]`),say=t=>box.querySelector('#flog').textContent=t;
    function ui(){
      box.querySelector('#fc').textContent=s.cash+'€';box.querySelector('#fs').textContent=s.stock;box.querySelector('#fh').textContent=s.helpers;
      q('sell').textContent=`Vendre un malabar (+${s.gain}€)`;q('sell').disabled=!s.stock;
      q('buy').disabled=s.cash<8;
      q('help').textContent=`Recruter un petit de CM2 (−${costH()}€)`;q('help').disabled=s.cash<costH();
      q('boost').textContent=`Emballage premium, +1€ par vente (−${costB()}€)`;q('boost').disabled=s.cash<costB();
      box.querySelector('#fwin').hidden=s.total<500;
    }
    box.onclick=e=>{const a=e.target.dataset.a;if(!a)return;
      if(a==='sell'&&s.stock){s.stock--;s.cash+=s.gain;s.total+=s.gain;}
      if(a==='buy'&&s.cash>=8){s.cash-=8;s.stock+=10;}
      if(a==='help'&&s.cash>=costH()){s.cash-=costH();s.helpers++;say('Un nouveau revendeur rejoint le réseau.');}
      if(a==='boost'&&s.cash>=costB()){s.cash-=costB();s.boost++;s.gain++;say('Les clients paient plus cher pour un joli papier.');}
      ui();};
    const tick=setInterval(()=>{const n=Math.min(s.helpers,s.stock);s.stock-=n;s.cash+=n*s.gain;s.total+=n*s.gain;ui();},1000);
    const evt=setInterval(()=>{if(s.stock>=4){const l=Math.floor(s.stock/2);s.stock-=l;say(`Le CPE confisque ${l} malabars. Flo hausse les épaules.`);ui();}},25000);
    ui();
    return()=>{clearInterval(tick);clearInterval(evt);};
  }};

/* ---------- Martin : Sous AirPods (catch) ---------- */
GAMES.martin={who:'martin',title:'Sous AirPods',
  desc:'Martin est dans sa bulle. Attrape la musique et évite les gens qui l\'appellent.',
  help:'Déplace Martin (souris, doigt ou flèches). ♪ = +1 point. Les bulles « Martin ? » dérangent : 3 vies.',
  start(root){
    const W=360,H=520,cv=mkCanvas(root,W,H),c=cv.getContext('2d');
    let st,raf,run=true;const keys={};
    const kd=e=>{keys[e.key]=1},ku=e=>{keys[e.key]=0};
    addEventListener('keydown',kd);addEventListener('keyup',ku);
    cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();if(st)st.x=(e.clientX-r.left)/r.width*W;});
    const calls=['Martin ?','Marti-i-n','OH !','Tu m\'écoutes ?','Hého'];
    const init=()=>{st={x:180,items:[],t:0,cd:.5,score:0,lives:3,last:performance.now(),over:false};};
    function frame(now){
      if(!run)return;raf=requestAnimationFrame(frame);
      const dt=Math.min(.05,(now-st.last)/1000);st.last=now;
      if(!st.over){
        st.t+=dt;if(keys.ArrowLeft)st.x-=320*dt;if(keys.ArrowRight)st.x+=320*dt;st.x=Math.max(32,Math.min(W-32,st.x));
        st.cd-=dt;if(st.cd<=0){st.cd=Math.max(.3,.8-st.t*.007);const bad=Math.random()<.4;
          st.items.push({x:30+Math.random()*(W-60),y:-30,bad,txt:calls[Math.random()*calls.length|0],v:140+st.t*3});}
        st.items=st.items.filter(it=>{it.y+=it.v*dt;
          if(Math.abs(it.x-st.x)<(it.bad?52:36)&&it.y>H-95&&it.y<H-25){if(it.bad)st.lives--;else st.score++;return false;}
          return it.y<H+40;});
        if(st.lives<=0){st.over=true;gameOver(root,`Martin n'a rien entendu. Score : ${st.score}`,init);}
      }
      c.fillStyle='#1a1033';c.fillRect(0,0,W,H);
      c.fillStyle='#2b1d52';for(let i=0;i<6;i++)c.fillRect(0,H-60+i*0,W,60);
      c.textAlign='center';c.textBaseline='middle';
      st.items.forEach(it=>{
        if(it.bad){c.font='700 15px DM Sans,sans-serif';const w=c.measureText(it.txt).width+22;
          c.fillStyle='#fff';c.beginPath();c.roundRect(it.x-w/2,it.y-16,w,32,16);c.fill();c.fillStyle='#1a1033';c.fillText(it.txt,it.x,it.y);}
        else{c.font='34px sans-serif';c.fillStyle='#ff3d8b';c.fillText('♪',it.x,it.y);}});
      sprite(c,'martin',st.x,H-58,60);
      c.fillStyle='#fff';c.strokeStyle='#1a1033';c.lineWidth=2;
      [-32,32].forEach(d=>{c.beginPath();c.ellipse(st.x+d,H-52,6,10,0,0,7);c.fill();c.stroke();});
      c.fillStyle='#fff';c.font='700 20px DM Sans,sans-serif';c.textAlign='left';c.fillText('♪ '+st.score,14,24);
      c.textAlign='right';c.fillText('♥'.repeat(Math.max(0,st.lives)),W-14,24);
    }
    init();raf=requestAnimationFrame(frame);
    return()=>{run=false;cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
  }};

/* ---------- Lucas : Lucas est là ? (réflexes) ---------- */
GAMES.lucas={who:'lucas',title:'Lucas est là ?',
  desc:'Lucas n\'apparaît presque jamais. Quand il se pointe, tape-le vite, avant qu\'il reparte.',
  help:'30 secondes. Tape Lucas : +10. Tape une fausse alerte (💤 📵 ⏳ 👻) : −2.',
  start(root){
    const decoys=['💤','📵','⏳','👻','🛌'];let score,time,seen,caught,iv,tm,lucasAt;
    const hud=document.createElement('div');hud.className='lhud';
    const grid=document.createElement('div');grid.className='grid';
    root.append(hud,grid);
    const cells=[...Array(9)].map(()=>{const b=document.createElement('button');b.className='cell';b.setAttribute('aria-label','case');grid.appendChild(b);return b;});
    const paint=()=>hud.innerHTML=`<span>Score : ${score}</span><span>${time}s</span>`;
    function flash(b,cls){b.classList.add(cls);setTimeout(()=>b.classList.remove(cls),250);}
    cells.forEach((b,i)=>b.onclick=()=>{if(time<=0||!b.dataset.k)return;
      if(b.dataset.k==='l'){score+=10;caught++;flash(b,'hit');}else{score-=2;flash(b,'miss');}
      b.dataset.k='';b.innerHTML='';paint();});
    function round(){
      cells.forEach(b=>{b.dataset.k='';b.innerHTML='';});
      const free=[...cells].sort(()=>Math.random()-.5);
      for(let n=0;n<2+(Math.random()*2|0);n++){const b=free.pop();b.dataset.k='d';b.textContent=decoys[Math.random()*5|0];}
      if(Math.random()<.2){const b=free.pop();b.dataset.k='l';b.innerHTML=face('lucas');seen++;}
    }
    function start(){score=0;time=30;seen=0;caught=0;paint();round();
      tm=setInterval(round,800);
      iv=setInterval(()=>{time--;paint();if(time<=0){clearInterval(iv);clearInterval(tm);
        gameOver(root,`Score : ${score}. Lucas est venu ${seen} fois, tu l'as eu ${caught} fois.`,start);}},1000);}
    start();
    return()=>{clearInterval(iv);clearInterval(tm);};
  }};

/* ---------- Victor : Goblin Dash (runner) ---------- */
GAMES.victor={who:'victor',title:'Goblin Dash',
  desc:'Le petit goblin court dans la cour, saute les pièges et ramasse les malabars de Flo.',
  help:'Touche l\'écran, clique ou appuie sur Espace pour sauter. Malabar = +25 points.',
  start(root){
    const W=480,H=300,G=250,cv=mkCanvas(root,W,H),c=cv.getContext('2d');
    let st,raf,run=true;
    const init=()=>{st={y:G,vy:0,t:0,cd:1,obs:[],pk:[],score:0,mal:0,last:performance.now(),over:false};};
    const jump=()=>{if(st&&!st.over&&st.y>=G)st.vy=-600;};
    const kd=e=>{if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();jump();}};
    addEventListener('keydown',kd);cv.addEventListener('pointerdown',jump);
    function frame(now){
      if(!run)return;raf=requestAnimationFrame(frame);
      const dt=Math.min(.05,(now-st.last)/1000);st.last=now;
      if(!st.over){
        st.t+=dt;const sp=250+st.t*7;
        st.vy+=1700*dt;st.y=Math.min(G,st.y+st.vy*dt);if(st.y>=G)st.vy=0;
        st.cd-=dt;if(st.cd<=0){st.cd=(.9+Math.random()*.8)*Math.max(.55,1-st.t/90);
          if(Math.random()<.62)st.obs.push({x:W+20,w:26+Math.random()*20,h:30+Math.random()*30});
          else st.pk.push({x:W+20,y:G-40-Math.random()*90});}
        st.obs.forEach(o=>o.x-=sp*dt);st.pk.forEach(p=>p.x-=sp*dt);
        const px=70,top=st.y-44;
        st.obs=st.obs.filter(o=>{if(px+16>o.x+5&&px-16<o.x+o.w-5&&st.y>G-o.h+8){st.over=true;
          gameOver(root,`Aïe ! Score : ${Math.floor(st.score)}, ${st.mal} malabars ramassés.`,init);}return o.x>-60;});
        st.pk=st.pk.filter(p=>{if(Math.abs(p.x-px)<28&&p.y>top-10&&p.y<st.y+10){st.mal++;return false;}return p.x>-30;});
        st.score=st.t*10+st.mal*25;
      }
      c.fillStyle='#efe8ff';c.fillRect(0,0,W,H);
      c.fillStyle='#1a1033';c.fillRect(0,G,W,H-G);c.fillStyle='#5ccf3a';c.fillRect(0,G,W,6);
      st.obs.forEach(o=>{c.fillStyle='#1a1033';c.beginPath();c.moveTo(o.x,G);c.lineTo(o.x+o.w/2,G-o.h);c.lineTo(o.x+o.w,G);c.fill();});
      st.pk.forEach(p=>{c.fillStyle='#ff3d8b';c.fillRect(p.x-10,p.y-7,20,14);c.fillStyle='#ffb627';
        c.beginPath();c.moveTo(p.x-10,p.y-7);c.lineTo(p.x-17,p.y-12);c.lineTo(p.x-17,p.y+12);c.lineTo(p.x-10,p.y+7);c.moveTo(p.x+10,p.y-7);c.lineTo(p.x+17,p.y-12);c.lineTo(p.x+17,p.y+12);c.lineTo(p.x+10,p.y+7);c.fill();});
      // oreilles de goblin + visage
      c.fillStyle='#5ccf3a';c.strokeStyle='#1a1033';c.lineWidth=3;
      [[-1],[1]].forEach(([d])=>{c.beginPath();c.moveTo(70+d*18,st.y-30);c.lineTo(70+d*40,st.y-44);c.lineTo(70+d*20,st.y-16);c.closePath();c.fill();c.stroke();});
      sprite(c,'victor',70,st.y-22,44);
      c.fillStyle='#1a1033';c.font='700 18px DM Sans,sans-serif';c.textAlign='left';c.textBaseline='alphabetic';
      c.fillText(Math.floor(st.score),14,26);c.textAlign='right';c.fillText('🍬 '+st.mal,W-14,26);
    }
    init();raf=requestAnimationFrame(frame);
    return()=>{run=false;cancelAnimationFrame(raf);removeEventListener('keydown',kd);};
  }};

buildHome();
