const c=document.getElementById('game'),ctx=c.getContext('2d'),stats=document.getElementById('stats'),objective=document.getElementById('objective'),startButton=document.getElementById('start');
let active=false,atHome=true,frame=0,x=450,squad=3,kills=0,coins=0,health=100,rate=1,spawn=0,enemies=[],shots=[],gates=[],keys={};
const rand=(a,b)=>a+Math.random()*(b-a);
function reset(){frame=0;x=450;squad=3;kills=0;coins=0;health=100;rate=1;spawn=0;enemies=[];shots=[];gates=[{x:250,y:390,t:'recruit',used:false},{x:450,y:300,t:'fire',used:false},{x:650,y:220,t:'heal',used:false}];update()}
function update(){stats.textContent='SQUAD '+squad+' · KILLS '+kills+' · COINS '+coins;objective.textContent='Health '+Math.max(0,Math.round(health))+'% · '+kills+' enemies defeated'}
function soldier(px,py,scale=1){ctx.fillStyle='#153f61';ctx.fillRect(px-9*scale,py-17*scale,18*scale,25*scale);ctx.fillStyle='#d6a078';ctx.beginPath();ctx.arc(px,py-22*scale,7*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='#25313a';ctx.fillRect(px-3*scale,py-12*scale,20*scale,5*scale)}
function drawHome(){
  const glow=0.5+Math.sin(Date.now()/260)*0.06;
  ctx.clearRect(0,0,900,620);
  const wall=ctx.createLinearGradient(0,0,0,620);wall.addColorStop(0,'#171a1b');wall.addColorStop(.65,'#302820');wall.addColorStop(1,'#151513');ctx.fillStyle=wall;ctx.fillRect(0,0,900,620);
  // Heavy timber ceiling and stone walls
  ctx.fillStyle='#0e1112';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(900,0);ctx.lineTo(790,120);ctx.lineTo(110,120);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#4a3828';ctx.lineWidth=22;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(80+i*185,0);ctx.lineTo(190+i*130,120);ctx.stroke()}
  ctx.fillStyle='#242523';ctx.fillRect(0,115,900,360);
  ctx.strokeStyle='#3c3931';ctx.lineWidth=3;for(let y=145;y<460;y+=72){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke()}for(let xw=30;xw<900;xw+=115){ctx.beginPath();ctx.moveTo(xw,115);ctx.lineTo(xw-15,475);ctx.stroke()}
  // Stone floor perspective
  ctx.fillStyle='#4b4032';ctx.beginPath();ctx.moveTo(0,450);ctx.lineTo(900,450);ctx.lineTo(900,620);ctx.lineTo(0,620);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#665745';ctx.lineWidth=2;for(let i=0;i<9;i++){let yy=470+i*19;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(900,yy);ctx.stroke()}for(let i=0;i<10;i++){ctx.beginPath();ctx.moveTo(i*100,450);ctx.lineTo(450+(i-4.5)*180,620);ctx.stroke()}
  // Arched doorway and cold light outside
  ctx.fillStyle='#090d10';ctx.beginPath();ctx.moveTo(350,465);ctx.lineTo(350,245);ctx.arc(450,245,100,Math.PI,0);ctx.lineTo(550,465);ctx.closePath();ctx.fill();
  const moon=ctx.createLinearGradient(350,220,550,465);moon.addColorStop(0,'#6c8190');moon.addColorStop(1,'#182b35');ctx.fillStyle=moon;ctx.beginPath();ctx.moveTo(365,455);ctx.lineTo(365,248);ctx.arc(450,248,85,Math.PI,0);ctx.lineTo(535,455);ctx.closePath();ctx.fill();
  ctx.fillStyle='#111b1d';for(let i=0;i<7;i++){let tx=375+i*27;ctx.beginPath();ctx.moveTo(tx,410);ctx.lineTo(tx+12,310+(i%3)*18);ctx.lineTo(tx+28,410);ctx.fill()}
  // Hearth on the left
  ctx.fillStyle='#161616';ctx.fillRect(75,320,180,150);ctx.fillStyle='#594838';ctx.fillRect(65,310,200,16);ctx.fillRect(65,465,200,15);
  ctx.fillStyle='#e87932';ctx.globalAlpha=glow;ctx.beginPath();ctx.moveTo(125,455);ctx.quadraticCurveTo(95,405,150,370);ctx.quadraticCurveTo(145,420,180,390);ctx.quadraticCurveTo(220,425,190,455);ctx.fill();ctx.fillStyle='#ffd17a';ctx.beginPath();ctx.moveTo(155,455);ctx.quadraticCurveTo(140,420,174,400);ctx.quadraticCurveTo(205,433,180,455);ctx.fill();ctx.globalAlpha=1;
  // Table, bench and weapon rack
  ctx.fillStyle='#392719';ctx.fillRect(620,385,190,18);ctx.fillRect(640,403,14,75);ctx.fillRect(780,403,14,75);ctx.fillStyle='#201b17';ctx.fillRect(680,330,115,12);ctx.fillRect(690,342,8,40);ctx.fillRect(780,342,8,40);
  ctx.strokeStyle='#8b7656';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(760,180);ctx.lineTo(790,285);ctx.moveTo(790,180);ctx.lineTo(760,285);ctx.stroke();
  // Candlelight on a small wall shelf
  ctx.fillStyle='#5b4934';ctx.fillRect(60,245,95,10);ctx.fillStyle='#d7c69a';ctx.fillRect(96,208,12,38);ctx.fillStyle='#ffce72';ctx.globalAlpha=glow;ctx.beginPath();ctx.ellipse(102,199,7,15,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  // Player silhouette facing the doorway
  ctx.fillStyle='#0d1114';ctx.beginPath();ctx.moveTo(405,535);ctx.lineTo(410,475);ctx.lineTo(425,450);ctx.lineTo(475,450);ctx.lineTo(490,475);ctx.lineTo(495,535);ctx.closePath();ctx.fill();
  ctx.fillStyle='#171c20';ctx.beginPath();ctx.arc(450,438,18,0,Math.PI*2);ctx.fill();ctx.fillStyle='#303b42';ctx.fillRect(420,480,60,9);
  ctx.strokeStyle='#111518';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(425,495);ctx.lineTo(414,555);ctx.moveTo(475,495);ctx.lineTo(486,555);ctx.stroke();
  // Atmosphere, vignette and title
  for(let i=0;i<24;i++){let px=(i*173+frame*.12)%900,py=(i*97+Math.sin(frame/50+i)*12)%460;ctx.fillStyle='rgba(210,190,150,.18)';ctx.fillRect(px,py,2,2)}
  const vignette=ctx.createRadialGradient(450,300,130,450,300,570);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.68)');ctx.fillStyle=vignette;ctx.fillRect(0,0,900,620);
  ctx.textAlign='center';ctx.fillStyle='#d8c7a2';ctx.font='small-caps 30px Georgia';ctx.fillText('THE FORGOTTEN HOUSE',450,65);ctx.fillStyle='#a99a7d';ctx.font='15px Georgia';ctx.fillText('A kingdom has fallen. Your journey begins here.',450,91);
  ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(280,565,340,34);ctx.fillStyle='#d5c6a6';ctx.font='13px Georgia';ctx.fillText('THE FIRE FADES. THE ROAD CALLS.',450,587);
}
function draw(){
  ctx.clearRect(0,0,900,620);ctx.fillStyle='#c4a675';ctx.fillRect(0,0,900,620);ctx.fillStyle='#ad9167';
  for(let i=0;i<15;i++){let yy=(i*61+frame*.8)%620;ctx.fillRect((i*137)%900,yy,35,3)}
  ctx.fillStyle='#88775f';ctx.fillRect(0,0,90,620);ctx.fillRect(810,0,90,620);ctx.fillStyle='#d5bb8b';ctx.fillRect(90,0,720,620);
  ctx.strokeStyle='#e6d0a6';ctx.setLineDash([12,16]);ctx.beginPath();ctx.moveTo(450,0);ctx.lineTo(450,620);ctx.stroke();ctx.setLineDash([]);
  gates.forEach(g=>{if(g.used)return;ctx.fillStyle=g.t==='recruit'?'#167eae':g.t==='fire'?'#bd8b25':'#238b61';ctx.globalAlpha=.8;ctx.fillRect(g.x-55,g.y-25,110,50);ctx.globalAlpha=1;ctx.fillStyle='white';ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.fillText(g.t==='recruit'?'+1':g.t==='fire'?'RAPID':'REPAIR',g.x,g.y+6)});
  enemies.forEach(e=>{ctx.fillStyle=e.big?'#692d35':'#7d4939';ctx.fillRect(e.x-12,e.y-20,e.big?28:24,e.big?40:30);ctx.fillStyle='#8aa55b';ctx.beginPath();ctx.arc(e.x,e.y-24,e.big?13:9,0,7);ctx.fill();ctx.fillStyle='#202b2d';ctx.fillRect(e.x-13,e.y-35,26,5)});
  shots.forEach(s=>{ctx.fillStyle='#ffe06b';ctx.beginPath();ctx.arc(s.x,s.y,4,0,7);ctx.fill()});
  for(let i=0;i<squad;i++){let off=(i-(squad-1)/2)*27;soldier(x+off,540,1)}
  ctx.fillStyle='#17232b';ctx.fillRect(12,12,150,9);ctx.fillStyle='#56dc9b';ctx.fillRect(12,12,150*health/100,9);ctx.fillStyle='#fff';ctx.font='11px Arial';ctx.textAlign='left';ctx.fillText('SQUAD CONDITION',12,36);ctx.textAlign='center';
}
function tick(){
  if(atHome){frame++;drawHome();requestAnimationFrame(tick);return}
  if(!active){draw();requestAnimationFrame(tick);return}
  frame++;if(keys.ArrowLeft||keys.a)x-=5;if(keys.ArrowRight||keys.d)x+=5;x=Math.max(130,Math.min(770,x));
  if(frame%Math.max(12,34-rate*7)===0)for(let i=0;i<squad;i++)shots.push({x:x+(i-(squad-1)/2)*27,y:525});
  if(frame%75===0&&spawn<30){enemies.push({x:rand(180,720),y:-20,big:spawn%7===6,hp:spawn%7===6?5:1});spawn++}
  shots.forEach(s=>s.y-=8);enemies.forEach(e=>e.y+=e.big?1.3:2.1);
  shots.forEach(s=>{enemies.forEach(e=>{if(Math.abs(s.x-e.x)<20&&Math.abs(s.y-e.y)<24&&e.hp>0){e.hp--;s.y=-99;if(e.hp<=0){kills++;coins+=5}}})});
  shots=shots.filter(s=>s.y>-20);enemies=enemies.filter(e=>{if(e.hp<=0)return false;if(e.y>545){health-=e.big?18:8;return false}return true});
  gates.forEach(g=>{if(!g.used&&Math.abs(x-g.x)<48&&Math.abs(g.y-540)<220){g.used=true;if(g.t==='recruit')squad=Math.min(9,squad+1);if(g.t==='fire')rate++;if(g.t==='heal')health=Math.min(100,health+25)}});
  if(spawn>=30&&enemies.length===0){active=false;objective.textContent='MISSION COMPLETE! Reward earned: 150 coins';coins+=150}
  if(health<=0){active=false;objective.textContent='SQUAD DOWN — press START MISSION to retry'}
  update();draw();requestAnimationFrame(tick)
}
startButton.onclick=()=>{reset();atHome=false;active=true;startButton.textContent='RESTART MISSION';objective.textContent='Clear the route and survive'};
document.getElementById('left').onpointerdown=()=>keys.a=true;document.getElementById('left').onpointerup=()=>keys.a=false;
document.getElementById('right').onpointerdown=()=>keys.d=true;document.getElementById('right').onpointerup=()=>keys.d=false;
window.addEventListener('keydown',e=>keys[e.key]=true);window.addEventListener('keyup',e=>keys[e.key]=false);
c.addEventListener('pointermove',e=>{if(e.buttons&&!atHome){const r=c.getBoundingClientRect();x=(e.clientX-r.left)/r.width*900}});
reset();tick();