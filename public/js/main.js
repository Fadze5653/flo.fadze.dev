// Les images sont dans /public/assets : victor.png, martin.png, flo.png, lucas.png
const PEOPLE={
  victor:{name:'Victor',tag:'le petit goblin',color:'#5ccf3a'},
  martin:{name:'Martin',tag:'le michou sous AirPods',color:'#4aa8ff'},
  flo:{name:'Flo',tag:'distributeur et grossiste de Malabar',color:'#ff3d8b'},
  lucas:{name:'Lucas',tag:'jamais là',color:'#ffb627'}
};
const IMG={};
Object.keys(PEOPLE).forEach(k=>{const i=new Image();i.onload=()=>{i.ok=true};i.src='assets/'+k+'.png';IMG[k]=i;});

// Visage rond en HTML (initiale affichée si l'image manque)
function face(k){const p=PEOPLE[k];
  return `<span class="face" style="--c:${p.color}"><b>${p.name[0]}</b><img src="assets/${k}.png" alt="${p.name}" onerror="this.remove()"></span>`;}

// Visage rond dans un canvas
function sprite(c,k,x,y,s){
  const i=IMG[k];c.save();c.beginPath();c.arc(x,y,s/2,0,7);c.clip();
  if(i.ok){const m=Math.min(i.width,i.height);c.drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,x-s/2,y-s/2,s,s);}
  else{c.fillStyle=PEOPLE[k].color;c.fillRect(x-s/2,y-s/2,s,s);c.fillStyle='#1a1033';c.font=`${s*.55}px 'Bagel Fat One',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(PEOPLE[k].name[0],x,y+2);}
  c.restore();c.beginPath();c.arc(x,y,s/2,0,7);c.lineWidth=3;c.strokeStyle='#1a1033';c.stroke();
}
function mkCanvas(root,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.className='cv';root.appendChild(c);return c;}
function gameOver(root,txt,again){
  const d=document.createElement('div');d.className='over';
  d.innerHTML=`<p>${txt}</p><button class="btn alt">Rejouer</button>`;
  d.querySelector('button').onclick=()=>{d.remove();again();};
  root.appendChild(d);d.querySelector('button').focus();
}

const GAMES={};
const $=s=>document.querySelector(s);
let stopGame=null;

function openGame(id){
  const g=GAMES[id];$('#modal').hidden=false;
  $('#gtitle').textContent=g.title;$('#ghelp').textContent=g.help;
  $('#stage').innerHTML='';stopGame=g.start($('#stage'));
}
function closeGame(){stopGame&&stopGame();stopGame=null;$('#modal').hidden=true;$('#stage').innerHTML='';}

function buildHome(){
  $('#crew').innerHTML=Object.entries(PEOPLE).map(([k,p])=>
    `<div class="mem ${k==='lucas'?'ghost':''}">${face(k)}${p.name}<small>${p.tag}</small></div>`).join('');
  $('#games').innerHTML=Object.entries(GAMES).map(([id,g])=>
    `<article class="card" style="--c:${PEOPLE[g.who].color}"><div class="top">${face(g.who)}<h3>${g.title}</h3></div><p>${g.desc}</p><button class="btn" data-g="${id}">Jouer</button></article>`).join('');
  $('#games').onclick=e=>{const id=e.target.dataset.g;if(id)openGame(id);};
  $('#close').onclick=closeGame;
  $('#modal').onclick=e=>{if(e.target.id==='modal')closeGame();};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)closeGame();});
}
