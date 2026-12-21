import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host=document.getElementById('scene'),stats=document.getElementById('stats'),objective=document.getElementById('objective');
const controls=document.getElementById('controls'),gameRoot=document.getElementById('gameRoot');
const actionBtn=document.getElementById('action'),getUpBtn=document.getElementById('getUp'),attackBtn=document.getElementById('attack'),stickArea=document.getElementById('stickArea'),stick=document.getElementById('stick'),toast=document.getElementById('toast');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,150);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;renderer.toneMapping=THREE.ACESFilmicToneMapping;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffdfc1,0x51433a,1.55));
const moon=new THREE.DirectionalLight(0xffc18a,2.25);moon.position.set(-8,12,-5);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
const fireLight=new THREE.PointLight(0xff9a55,3.2,10);fireLight.position.set(-4,1.5,-3);scene.add(fireLight);
const mats={stone:new THREE.MeshStandardMaterial({color:0x77746d,roughness:.92}),darkStone:new THREE.MeshStandardMaterial({color:0x373b3d,roughness:.92}),wood:new THREE.MeshStandardMaterial({color:0x59402f,roughness:.82}),floor:new THREE.MeshStandardMaterial({color:0x777064,roughness:.95}),iron:new THREE.MeshStandardMaterial({color:0x343b40,metalness:.65,roughness:.38}),flame:new THREE.MeshStandardMaterial({color:0xff7a25,emissive:0xff4a0b,emissiveIntensity:2}),cloth:new THREE.MeshStandardMaterial({color:0x293b43,roughness:1}),skin:new THREE.MeshStandardMaterial({color:0xb68b6a,roughness:.9}),enemy:new THREE.MeshStandardMaterial({color:0x4c2927,roughness:1}),gold:new THREE.MeshStandardMaterial({color:0x9c7946,metalness:.6,roughness:.45})};
function box(w,h,d,mat,x,y,z,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}
function cylinder(rt,rb,h,mat,x,y,z,seg=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function sphere(r,mat,x,y,z){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),mat);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function makePerson(){
  const g=new THREE.Group();
  const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const skin=mat(0x87543a),skinLight=mat(0xa66b4d),shirt=mat(0x8d292b),pants=mat(0x20252b),shoe=mat(0x111316),cap=mat(0x101316),capText=mat(0xe6e5df),gold=mat(0xf2c21c,.55),glass=mat(0x111820,.35,.25),white=mat(0xd8e2e8,.25),hair=mat(0x171311),beard=mat(0x211814);
  function part(geo,material,x,y,z,rz=0){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.z=rz;m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
  // Hip pivots let the legs swing naturally while walking.
  const leftLeg=new THREE.Group();leftLeg.position.set(-.13,.79,0);g.add(leftLeg);
  const rightLeg=new THREE.Group();rightLeg.position.set(.13,.79,0);g.add(rightLeg);
  const legGeo=new THREE.CylinderGeometry(.105,.13,.63,10);
  const leftLegMesh=new THREE.Mesh(legGeo,pants);leftLegMesh.position.y=-.30;leftLeg.add(leftLegMesh);
  const rightLegMesh=new THREE.Mesh(legGeo,pants);rightLegMesh.position.y=-.30;rightLeg.add(rightLegMesh);
  const leftShoe=new THREE.Mesh(new THREE.BoxGeometry(.23,.16,.39),shoe);leftShoe.position.set(0,-.65,-.075);leftLeg.add(leftShoe);
  const rightShoe=new THREE.Mesh(new THREE.BoxGeometry(.23,.16,.39),shoe);rightShoe.position.set(0,-.65,-.075);rightLeg.add(rightShoe);
  [leftLegMesh,rightLegMesh,leftShoe,rightShoe].forEach(m=>{m.castShadow=true;m.receiveShadow=true});
  // Red graphic tee and shoulders
  part(new THREE.CapsuleGeometry(.34,.48,5,12),shirt,0,1.13,0);
  part(new THREE.SphereGeometry(.19,12,10),shirt,-.39,1.42,0);
  part(new THREE.SphereGeometry(.19,12,10),shirt,.39,1.42,0);
  // Shoulder pivots swing opposite the legs for a relaxed human walk.
  const leftArm=new THREE.Group();leftArm.position.set(-.39,1.42,0);g.add(leftArm);
  const rightArm=new THREE.Group();rightArm.position.set(.39,1.42,0);g.add(rightArm);
  function armPart(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  armPart(leftArm,new THREE.CylinderGeometry(.105,.12,.52,10),shirt,-.07,-.26,0);
  armPart(rightArm,new THREE.CylinderGeometry(.105,.12,.52,10),shirt,.07,-.26,0);
  armPart(leftArm,new THREE.CylinderGeometry(.075,.08,.39,10),skin,-.12,-.69,-.015);
  armPart(rightArm,new THREE.CylinderGeometry(.075,.08,.39,10),skin,.12,-.69,-.015);
  armPart(leftArm,new THREE.SphereGeometry(.09,10,8),skin,-.13,-.88,-.02);
  armPart(rightArm,new THREE.SphereGeometry(.09,10,8),skin,.13,-.88,-.02);
  // Large yellow circular shirt emblem
  const emblemOuter=part(new THREE.CylinderGeometry(.205,.205,.035,32),gold,0,1.17,-.302);emblemOuter.rotation.x=Math.PI/2;
  const emblemInner=part(new THREE.CylinderGeometry(.155,.155,.04,32),mat(0xe8b71b,.65),0,1.17,-.329);emblemInner.rotation.x=Math.PI/2;
  // Neck and head
  part(new THREE.CylinderGeometry(.105,.12,.19,12),skin,0,1.61,0);
  part(new THREE.SphereGeometry(.235,20,16),skin,0,1.88,-.015);
  // Ears
  part(new THREE.SphereGeometry(.055,10,8),skinLight,-.235,1.88,-.015);
  part(new THREE.SphereGeometry(.055,10,8),skinLight,.235,1.88,-.015);
  // Hair at sides/back and short locs
  part(new THREE.SphereGeometry(.24,16,12),hair,0,2.02,.055);
  for(let i=0;i<5;i++){
    const x=-.2+i*.1;
    part(new THREE.CylinderGeometry(.025,.03,.22,7),hair,x,1.87,.18,(i-2)*.08);
  }
  for(let i=0;i<5;i++){
    const x=-.22+i*.11;
    const loc=part(new THREE.CylinderGeometry(.022,.027,.2,7),hair,x,1.83,.19,(i-2)*.08);
    loc.rotation.x=-.25;
  }
  // Face: brows, eyes, nose, moustache and goatee
  part(new THREE.BoxGeometry(.105,.025,.025),beard,-.095,1.96,-.222,-.06);
  part(new THREE.BoxGeometry(.105,.025,.025),beard,.095,1.96,-.222,.06);
  part(new THREE.SphereGeometry(.027,8,8),beard,-.09,1.91,-.231);
  part(new THREE.SphereGeometry(.027,8,8),beard,.09,1.91,-.231);
  part(new THREE.BoxGeometry(.055,.11,.045),skinLight,0,1.84,-.24);
  part(new THREE.BoxGeometry(.16,.045,.045),beard,0,1.78,-.235);
  part(new THREE.ConeGeometry(.07,.16,8),beard,0,1.69,-.19);
  // Glasses: two dark rims, bridge and pale lenses
  for(const x of [-.105,.105]){
    part(new THREE.BoxGeometry(.16,.105,.025),glass,x,1.91,-.245);
    part(new THREE.BoxGeometry(.125,.075,.018),white,x,1.91,-.263);
    part(new THREE.BoxGeometry(.13,.012,.018),capText,x,1.91,-.276);
  }
  part(new THREE.BoxGeometry(.055,.018,.025),glass,0,1.92,-.255);
  part(new THREE.BoxGeometry(.12,.018,.025),glass,-.255,1.93,-.22);
  part(new THREE.BoxGeometry(.12,.018,.025),glass,.255,1.93,-.22);
  // Black baseball cap, crown, curved brim and front lettering
  part(new THREE.SphereGeometry(.255,20,12,0,Math.PI*2,0,Math.PI*.52),cap,0,2.12,.015);
  part(new THREE.BoxGeometry(.49,.045,.31),cap,0,2.08,-.09);
  part(new THREE.BoxGeometry(.25,.045,.012),capText,0,2.16,-.242);
  // small light lettering mark to evoke the Hartford cap
  part(new THREE.BoxGeometry(.17,.018,.012),capText,0,2.18,-.249);
  g.userData={mascot:true,leftLeg,rightLeg,leftArm,rightArm,walkPhase:0};
  scene.add(g);return g;
}
const player=makePerson(0x293a42);player.position.set(0,.12,4.45);player.rotation.y=0;
let yaw=0,moveX=0,moveY=0,started=false,outside=false,attackHeld=false,coins=0,ram=0,kills=0,health=100,energy=100,ammo=30,maxAmmo=30,reloadUntil=0,lastShot=0,fireTime=0,gameTime=0;
let homeLevel=1,relationshipPoints=0,relationshipLevel=0,partnerType='',partnerFigure=null;
const maxEnergy=100;
const enemies=[],projectiles=[];const monitorScreens=[];let moveSpeedMultiplier=1,cameraSensitivity=1,audioVolume=.65,audioContext=null;let doorTarget=new THREE.Vector3(0,0,-7.5);
const roomInteractables=[];
const restFurniture=[];
function addRoomInteractable(name,x,z,message,radius=2.15,station=null){roomInteractables.push({name,position:new THREE.Vector3(x,0,z),message,radius,station});}
function registerRestFurniture(name,kind,position,rotation=0){
  restFurniture.push({name,kind,position:new THREE.Vector3(position.x,0,position.z),rotation,radius:2.25});
}
function clearWorld(){while(scene.children.length){const o=scene.children[scene.children.length-1];scene.remove(o)}}
function buildHouse(){
  const homeStart=scene.children.length;
  // Floating cloud foundation beneath the entire home, visible from the sky terrace.
  const foundationCloud=new THREE.MeshStandardMaterial({color:0xeaf6fc,roughness:1});
  const foundationShade=new THREE.MeshStandardMaterial({color:0xb8d8e9,roughness:1});
  box(15,1.6,19,foundationShade,0,-1.35,0);
  for(let i=0;i<30;i++){const a=i*2.399,rad=7.8+(i%4)*.75;const puff=sphere(1,i%4===0?foundationShade:foundationCloud,Math.cos(a)*rad,-2.05-(i%3)*.35,Math.sin(a)*rad);puff.scale.set(1.8+(i%3)*.35,.78+(i%2)*.18,1.7+(i%4)*.2)}
  // stone chamber and flagstone floor
  box(13,.5,17,mats.floor,0,-.28,0);box(13,7,.5,mats.stone,0,3.25,-8.5);box(.5,7,17,mats.stone,-6.5,3.25,0);box(.5,7,17,mats.stone,6.5,3.25,0);
  // back wall and heavy rafters
  box(13,7,.5,mats.darkStone,0,3.25,8.5);box(13,.45,17,mats.wood,0,6.6,0);
  for(let i=-3;i<=3;i++){const beam=box(.32,.38,17,mats.wood,i*1.8,6.25,0);beam.rotation.z=i*.025}
  // front wall split around the arched entrance
  box(3.8,7,.5,mats.stone,-4.6,3.25,-8.5);box(3.8,7,.5,mats.stone,4.6,3.25,-8.5);box(5,2,.5,mats.stone,0,6,-8.5);
  // doorway frame
  box(.28,4.8,.65,mats.wood,-2.6,2.4,-8.15);box(.28,4.8,.65,mats.wood,2.6,2.4,-8.15);box(5.3,.3,.7,mats.wood,0,4.85,-8.15);
  // cold moonlit world beyond the open door
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(5,4.8),new THREE.MeshBasicMaterial({color:0x9bd5f3}));sky.position.set(0,2.45,-90);scene.add(sky);
  const distantCloudMat=new THREE.MeshStandardMaterial({color:0xf4fbff,roughness:1});
  for(let i=0;i<9;i++){const cloud=sphere(1.2,distantCloudMat,-16+i*4,1+Math.sin(i)*1.5,-32-(i%3)*7);cloud.scale.set(2.8,.65,1.25)}
  // Keep the room intentionally minimal: the workstation and bedroom bed are the only furniture.
  box(3,.45,2,mats.wood,4.5,.55,5.8);box(3.1,.25,2.1,mats.cloth,4.5,.9,5.8);
  // Subtle ceiling lighting remains, without extra furniture.
  for(const [lx,lz] of [[-1,-1],[3,4]]){const lamp=sphere(.12,new THREE.MeshStandardMaterial({color:0xffc46a,emissive:0xff9d34,emissiveIntensity:1.5}),lx,5.35,lz);const light=new THREE.PointLight(0xffbd68,1.0,6);light.position.set(lx,5.2,lz);scene.add(light)}
  // Luxury workstation: polished black marble/glass top, champagne-gold trim and sculpted metal supports.
  const workstationStart=scene.children.length;
  const deskTop=new THREE.MeshStandardMaterial({color:0x111820,metalness:.72,roughness:.2});
  const deskGold=new THREE.MeshStandardMaterial({color:0xc5a46a,metalness:.88,roughness:.22});
  const deskEdge=new THREE.MeshStandardMaterial({color:0x252d35,metalness:.82,roughness:.24});
  box(4.75,.22,1.38,deskTop,0,1.22,2.15);
  // Fine gold perimeter accents give the desktop a premium finished edge.
  box(4.72,.035,.035,deskGold,0,1.105,1.47);
  box(4.72,.035,.035,deskGold,0,1.105,2.83);
  for(const xx of [-2.28,2.28])box(.035,.035,1.32,deskGold,xx,1.105,2.15);
  // Two dark architectural pedestal legs with narrow gold detailing.
  for(const xx of [-1.92,1.92]){
    box(.22,1.08,.92,deskEdge,xx,.54,2.15);
    box(.035,.94,.035,deskGold,xx-.13,.54,1.68);
    box(.035,.94,.035,deskGold,xx+.13,.54,1.68);
    box(.52,.08,1.02,deskGold,xx,.08,2.15);
  }
  const monitorLabels=['SHOP','MY UNIVERSE','SETTINGS'];
  const monitorDetails=[
    ['BUY OUTFITS','Browse clothes, shoes, gear','and future room upgrades.','Spend coins on new items.'],
    ['PLAYER PROFILE','Track your progress and stats.','View defeated enemies, coins,','and your owned collection.'],
    ['GAME SETTINGS','Adjust camera sensitivity,','interface sound volume,','and player movement speed.']
  ];
  for(let i=0;i<3;i++){
    const mx=[-1.68,0,1.68][i];
    // A live canvas display keeps each screen visibly powered on even before it is tapped.
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;
    const ctx=canvas.getContext('2d');
    const accent=['#69d9ed','#80e2ad','#b9b4ff'][i];
    const gradient=ctx.createLinearGradient(0,0,640,480);gradient.addColorStop(0,['#102b38','#102d27','#24243c'][i]);gradient.addColorStop(1,'#080f18');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,640,480);
    ctx.fillStyle=accent;ctx.fillRect(0,0,640,13);
    ctx.fillStyle='#dff5fa';ctx.font='bold 34px Arial';ctx.fillText('BLUUNBI // '+monitorLabels[i],34,68);
    ctx.fillStyle=accent;ctx.font='bold 20px Arial';ctx.fillText(['01  STORE','02  PROFILE','03  OPTIONS'][i],36,116);
    ctx.strokeStyle=accent;ctx.globalAlpha=.7;ctx.lineWidth=2;ctx.strokeRect(30,142,580,258);ctx.globalAlpha=1;
    ctx.fillStyle='#ffffff';ctx.font='bold 25px Arial';ctx.fillText(monitorDetails[i][0],56,194);
    ctx.fillStyle='#c4d4dc';ctx.font='21px Arial';
    monitorDetails[i].slice(1).forEach((line,j)=>ctx.fillText(line,56,245+j*43));
    ctx.fillStyle=accent;ctx.font='bold 17px Arial';ctx.fillText('● POWER ON     TAP SCREEN TO OPEN',36,446);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const frame=box(1.62,1.28,.16,mats.iron,mx,2.28,1.78);
    const screen=box(1.49,1.15,.04,new THREE.MeshBasicMaterial({map:texture,toneMapped:false}),mx,2.29,1.685,false);
    // Keep the display faces aimed toward the seated player at z=4.45.
    // The player sits on the positive-Z side of the desk, so the screen's
    // front face must point toward positive Z (no 180-degree flip).
    screen.userData.monitorIndex=i;monitorScreens.push(screen);
    const monitorNeck=box(.24,.38,.22,mats.iron,mx,1.58,1.83);
    const monitorFoot=box(.76,.08,.46,mats.iron,mx,1.37,2.18);
  }
  box(.68,.07,.34,mats.iron,0,1.34,2.6);
  box(.13,.045,.18,mats.gold,.62,1.34,2.59);
  // Network hardware: a premium modem/router pair with visible status lights and antennas.
  const modemMat=new THREE.MeshStandardMaterial({color:0x161e27,metalness:.55,roughness:.3});
  const modemTop=new THREE.MeshStandardMaterial({color:0x283746,metalness:.45,roughness:.35});
  box(.82,.16,.52,modemMat,2.02,1.36,2.48);
  box(.72,.025,.42,modemTop,2.02,1.455,2.48,false);
  for(let i=0;i<4;i++){
    const antenna=cylinder(.018,.022,.58,mats.iron,1.72+i*.2,1.72,2.65,8);
    antenna.rotation.z=(i-1.5)*-.12;
  }
  for(let i=0;i<5;i++){
    const led=sphere(.025,new THREE.MeshBasicMaterial({color:[0x39e58c,0x39e58c,0x42baff,0x42baff,0xf5d36c][i]}),1.76+i*.13,1.48,2.205);
  }
  // A second compact modem sits on the side shelf, with status LEDs.
  box(.62,.14,.42,modemMat,-2.12,1.0,-1.1);
  box(.52,.02,.32,modemTop,-2.12,1.08,-1.1,false);
  for(let i=0;i<3;i++)sphere(.022,new THREE.MeshBasicMaterial({color:0x48dc9a}),-2.28+i*.14,1.095,-.88);
  // Flexible visible cables run from all three displays into the router and down the desk.
  const cableMat=new THREE.MeshStandardMaterial({color:0x080d12,roughness:.72});
  const cableAccent=new THREE.MeshStandardMaterial({color:0x303c46,roughness:.55});
  function addCable(points,material=cableMat,radius=.025){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,32,radius,7,false),material);
    tube.castShadow=true;scene.add(tube);return tube;
  }
  for(const mx of [-1.68,0,1.68]){
    addCable([[mx,1.38,2.12],[mx,1.28,2.55],[mx*.65,1.22,2.88],[1.92,1.25,2.68]],cableMat,.022);
  }
  addCable([[1.92,1.27,2.68],[2.05,.95,2.95],[2.55,.48,3.05],[2.75,.12,3.25]],cableMat,.03);
  addCable([[2.75,.12,3.25],[2.9,.08,2.2],[2.8,.08,1.2],[2.2,.1,.7]],cableAccent,.022);
  addCable([[-2.12,1.0,-1.1],[-1.75,.82,-.75],[-1.45,.25,-.1],[-.9,.08,.55]],cableMat,.022);
  // A few bundled power/network leads are clipped neatly along the back of the desk.
  addCable([[-2.25,1.13,2.78],[-1.2,1.12,2.92],[0,1.12,2.94],[1.2,1.12,2.92],[2.25,1.13,2.78]],cableAccent,.018);

  // Rotate the entire workstation assembly as one unit so the monitor faces point toward the doorway.
  const workstationParts=scene.children.splice(workstationStart);
  const workstationRig=new THREE.Group();
  workstationRig.position.set(0,0,2.15);
  scene.add(workstationRig);
  workstationParts.forEach(part=>{
    scene.remove(part);
    part.position.sub(workstationRig.position);
    workstationRig.add(part);
  });
  workstationRig.rotation.y=Math.PI;
  // Padded gaming chair is a single pivoting rig. It turns with the seated player
  // so the seat, backrest, armrests and base stay aligned under the character.
  const chairRig=new THREE.Group();chairRig.position.set(0,0,4.45);scene.add(chairRig);registerRestFurniture('Computer Chair','chair',chairRig.position);
  const chairPart=(w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;chairRig.add(m);return m};
  const chairCylinder=(rt,rb,h,mat,x,y,z,seg=12)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);m.castShadow=true;chairRig.add(m);return m};
  chairPart(1.05,.18,.92,mats.cloth,0,.82,0);
  chairPart(1.05,1.35,.2,mats.cloth,0,1.48,.52);
  for(const xx of [-.58,.58])chairPart(.12,.12,.72,mats.iron,xx,.95,0);
  chairCylinder(.09,.09,.62,mats.iron,0,.42,0);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const leg=chairPart(.65,.08,.1,mats.iron,Math.cos(a)*.28,.12,Math.sin(a)*.28);leg.rotation.y=-a;chairCylinder(.09,.09,.12,mats.iron,Math.cos(a)*.56,.08,Math.sin(a)*.56,10)}
  // Wall-mounted shield and framed map
  cylinder(.48,.48,.12,mats.gold,0,3.45,-9.12,12).rotation.x=Math.PI/2;
  cylinder(.37,.37,.13,mats.iron,0,3.45,-9.2,12).rotation.x=Math.PI/2;
  box(1.15,.9,.12,mats.wood,2.05,3.45,-9.12);
  box(.92,.67,.025,new THREE.MeshStandardMaterial({color:0x9b825b,roughness:1}),2.05,3.45,-9.2);
  // A few books and bottles make the shelves feel occupied
  for(let i=0;i<4;i++)box(.18,.42,.24,[mats.gold,mats.cloth,mats.enemy,mats.iron][i],-5.7+i*.32,3.62,2.5);
  cylinder(.09,.12,.34,mats.gold,5.9,1.1,-2.2,8);
  // Register nearby objects for physical walk-up interactions
  roomInteractables.length=0;
  registerRestFurniture('Bedroom Bed','bed',new THREE.Vector3(4.5,0,5.8),Math.PI);
  // Four physical homebase stations: each has a distinct silhouette, lit console and walk-up interaction.
  const stationMetal=new THREE.MeshStandardMaterial({color:0x202b35,metalness:.78,roughness:.28});
  const stationTrim=new THREE.MeshStandardMaterial({color:0xb99a61,metalness:.82,roughness:.24});
  const stationGlow=[0x57d9f5,0x80e2ad,0xc49cff,0xffc36b];
  const stationDefs=[
    {name:'WEAPON FORGE',x:-4.65,z:-3.75,kind:'weapon',message:'Weapon Forge ready. Upgrade your weapon here.'},
    {name:'GEAR ARMOR',x:-1.55,z:-3.75,kind:'gear',message:'Gear station ready. Improve your armor here.'},
    {name:'COMPANION POD',x:1.55,z:-3.75,kind:'pet',message:'Companion pod ready. Train and upgrade your pets here.'},
    {name:'FABRICATOR',x:4.65,z:-3.75,kind:'craft',message:'Fabricator ready. Craft useful equipment here.'}
  ];
  for(let i=0;i<stationDefs.length;i++){
    const def=stationDefs[i],rig=new THREE.Group();rig.position.set(def.x,0,def.z);scene.add(rig);
    const glow=new THREE.MeshStandardMaterial({color:stationGlow[i],emissive:stationGlow[i],emissiveIntensity:.7,metalness:.25,roughness:.3});
    const part=(w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;rig.add(m);return m};
    part(1.18,.18,.88,stationMetal,0,.12,0);
    part(1.02,1.12,.72,stationMetal,0,.76,0);
    part(1.12,.08,.78,stationTrim,0,1.34,0);
    part(.82,.48,.035,glow,0,1.02,-.38);
    part(.92,.07,.08,stationTrim,0,.42,-.4);
    for(const x of [-.43,.43])part(.08,.85,.08,stationTrim,x,.75,.31);
    const panel=part(.68,.34,.035,glow,0,1.72,-.18);panel.rotation.x=-.18;
    for(const x of [-.38,.38]){const orb=new THREE.Mesh(new THREE.SphereGeometry(.07,12,10),glow);orb.position.set(x,1.48,.16);rig.add(orb)}
    // Floating holographic emblem identifies the station from across the room.
    const holoMat=new THREE.MeshBasicMaterial({color:stationGlow[i],transparent:true,opacity:.82,wireframe:true,depthWrite:false});
    const holoSolid=new THREE.MeshBasicMaterial({color:stationGlow[i],transparent:true,opacity:.42,depthWrite:false});
    const holo=new THREE.Group();holo.position.set(0,2.9,-.05);holo.scale.setScalar(1.7);rig.add(holo);
    const addHolo=(geometry,material,x,y,z,scale=null)=>{
      const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);
      if(scale)mesh.scale.set(scale[0],scale[1],scale[2]);
      mesh.renderOrder=3;holo.add(mesh);return mesh;
    };
    addHolo(new THREE.TorusGeometry(.62,.018,8,48),holoMat,0,0,0);
    if(def.kind==='weapon'){
      // Side-on holographic rifle: stock, receiver, barrel, grip and sight.
      addHolo(new THREE.BoxGeometry(.92,.15,.12),holoSolid,0,.02,0);
      addHolo(new THREE.BoxGeometry(.38,.12,.13),holoSolid,-.48,.02,0);
      addHolo(new THREE.BoxGeometry(.48,.065,.08),holoSolid,.65,.045,0);
      addHolo(new THREE.BoxGeometry(.12,.28,.12),holoSolid,-.08,-.17,0);
      addHolo(new THREE.BoxGeometry(.24,.1,.12),holoSolid,.04,.17,0);
      addHolo(new THREE.BoxGeometry(.12,.12,.12),holoMat,.38,.13,0);
    }else if(def.kind==='pet'){
      // Friendly animal hologram with ears, head, body and four paws.
      addHolo(new THREE.SphereGeometry(.25,16,12),holoSolid,0,.12,0,[1,1,.72]);
      addHolo(new THREE.SphereGeometry(.2,16,12),holoSolid,.03,.38,0);
      for(const x of [-.14,.18])addHolo(new THREE.ConeGeometry(.09,.24,8),holoSolid,x,.59,0);
      for(const x of [-.16,.16])addHolo(new THREE.SphereGeometry(.045,8,8),holoMat,x,.4,.17);
      for(const x of [-.16,.16])for(const z of [-.1,.1])addHolo(new THREE.CylinderGeometry(.045,.045,.2,8),holoSolid,x,-.12,z);
      addHolo(new THREE.TorusGeometry(.12,.025,8,16,Math.PI),holoMat,-.27,.13,0);
    }else if(def.kind==='gear'){
      // Chest armor and shoulder plates.
      addHolo(new THREE.CylinderGeometry(.28,.36,.48,6),holoSolid,0,.02,0);
      addHolo(new THREE.BoxGeometry(.72,.16,.22),holoSolid,0,.22,0);
      for(const x of [-.43,.43])addHolo(new THREE.SphereGeometry(.16,10,8),holoSolid,x,.17,0);
      addHolo(new THREE.BoxGeometry(.16,.25,.2),holoMat,0,-.34,0);
    }else{
      // Fabricator hologram: a rotating-looking gear ring around a glowing cube.
      addHolo(new THREE.TorusGeometry(.34,.09,8,12),holoMat,0,.02,0);
      addHolo(new THREE.BoxGeometry(.32,.32,.32),holoSolid,0,.02,0);
      for(let a=0;a<8;a++){const angle=a*Math.PI/4;addHolo(new THREE.BoxGeometry(.13,.13,.12),holoSolid,Math.cos(angle)*.43,.02+Math.sin(angle)*.43,0)}
    }
    const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=128;
    const labelCtx=labelCanvas.getContext('2d');labelCtx.fillStyle='#08121a';labelCtx.fillRect(0,0,512,128);
    labelCtx.fillStyle='#'+stationGlow[i].toString(16).padStart(6,'0');labelCtx.font='bold 38px Arial';labelCtx.textAlign='center';labelCtx.fillText(def.name,256,78);
    const labelTex=new THREE.CanvasTexture(labelCanvas);labelTex.colorSpace=THREE.SRGBColorSpace;
    const label=new THREE.Mesh(new THREE.PlaneGeometry(.95,.24),new THREE.MeshBasicMaterial({map:labelTex}));label.position.set(0,1.12,.405);label.scale.set(1.55,1.55,1);rig.add(label);
    addRoomInteractable(def.name,def.x,def.z,def.message,2.05,def.kind);
  }
  // room pillars
  for(const xx of [-6.8,6.8])for(const zz of [-7,7]){box(.6,6.1,.6,mats.darkStone,xx,3,zz);box(.9,.25,.9,mats.wood,xx,6.1,zz)}
  homeBaseObjects=scene.children.slice(homeStart);
}
function buildSkyBalcony(){
  scene.background=new THREE.Color(0x83c8ef);scene.fog=new THREE.Fog(0x9bd5f3,55,175);
  const cloudWhite=new THREE.MeshStandardMaterial({color:0xf5fbff,roughness:1});
  const cloudShade=new THREE.MeshStandardMaterial({color:0xc5e4f5,roughness:1});
  const deck=new THREE.MeshStandardMaterial({color:0xc8d4dc,metalness:.28,roughness:.48});
  const trim=new THREE.MeshStandardMaterial({color:0xc5a46a,metalness:.82,roughness:.24});
  box(24,.7,24,deck,0,-.28,-19);box(24,.12,.16,trim,0,.12,-7.15);box(24,.12,.16,trim,0,.12,-30.85);
  for(const side of [-1,1]){
    box(.18,1.15,24,trim,side*11.85,.62,-19);
    for(let z=-8;z>=-30;z-=4)box(.2,1.45,.2,trim,side*11.85,.72,z);
    box(.12,.12,24,cloudWhite,side*11.85,1.3,-19);
  }
  const underside=box(18,2.1,18,new THREE.MeshStandardMaterial({color:0x9db7c7,roughness:1}),0,-1.55,-19);underside.rotation.z=.025;
  for(let i=0;i<38;i++){const a=i*2.399,rad=7+(i%5)*1.15;const puff=sphere(1,i%3===0?cloudShade:cloudWhite,Math.cos(a)*rad,-2.1-(i%4)*.42,-19+Math.sin(a)*rad);puff.scale.set(1.8+(i%3)*.45,.75+(i%2)*.25,1.55+(i%4)*.2)}
  for(let i=0;i<26;i++){const x=((i*17)%54)-27,z=-8-((i*13)%58),y=-5-(i%5)*1.1;const puff=sphere(1,cloudWhite,x,y,z);puff.scale.set(2.5+(i%4),.8+(i%3)*.25,1.8+(i%3)*.5)}
  const edgeGlow=new THREE.Mesh(new THREE.BoxGeometry(10,.035,.12),new THREE.MeshBasicMaterial({color:0x7de7ff}));edgeGlow.position.set(0,.18,-30.72);scene.add(edgeGlow);
  const beacon=new THREE.PointLight(0x8be8ff,1.8,18);beacon.position.set(0,2,-27);scene.add(beacon);
}
function enterSkyDeck(){
  outside=true;skyBaseMode=true;missionActive=false;jumpingToMission=false;controls.classList.add('sky-mode');controls.classList.remove('outside-mode');attackHeld=false;
  const skyStart=scene.children.length;buildSkyBalcony();skyDeckObjects=scene.children.slice(skyStart);player.position.set(0,0,-10);yaw=0;actionBtn.style.display='inline-block';actionBtn.textContent='WALK TO EDGE';
  objective.textContent='SKY BASE  ·  Walk along the cloud terrace to the glowing edge.';toastMsg('WELCOME TO YOUR SKY BASE');
}
function startMissionJump(){
  if(!skyBaseMode||jumpingToMission)return;jumpingToMission=true;jumpStartedAt=performance.now();jumpOrigin=player.position.clone();actionBtn.style.display='none';attackHeld=false;
  objective.textContent='MISSION LAUNCH  ·  Leap into the clouds!';toastMsg('JUMPING INTO ANOTHER WORLD');
}
function launchMissionWorld(){
  skyDeckObjects.forEach(object=>scene.remove(object));skyDeckObjects=[];
  homeBaseObjects.forEach(object=>scene.remove(object));homeBaseObjects=[];
  jumpingToMission=false;skyBaseMode=false;missionActive=true;controls.classList.remove('sky-mode');controls.classList.add('outside-mode');
  scene.background=new THREE.Color(0xf0a06f);scene.fog=new THREE.Fog(0xd58b69,28,100);buildOutside();player.position.set(0,0,-1);yaw=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='EXPLORE';objective.textContent='MISSION WORLD  ·  The ruined road stretches into the dark. Stay alert.';toastMsg('MISSION STARTED');
}
function updateSkyActionPrompt(){
  if(!skyBaseMode||jumpingToMission)return;const atEdge=player.position.z<-26.2;actionBtn.textContent=atEdge?'JUMP TO MISSION':'WALK TO EDGE';
  objective.textContent=atEdge?'THE EDGE IS AHEAD  ·  Jump to launch your mission.':'SKY BASE  ·  Walk along the cloud terrace to the glowing edge.';
}
function buildOutside(){
  scene.background=new THREE.Color(0xf0a06f);scene.fog=new THREE.Fog(0xd58b69,28,100);
  box(42,.5,100,new THREE.MeshStandardMaterial({color:0x56564b,roughness:.96}),0,-.3,-48);
  // Sun-warmed ruins and a hazy coastal sunset frame the road.
  for(let side of [-1,1]){
    for(let i=0;i<12;i++){let z=-8-i*5;let h=2.5+Math.sin(i*3)*1.2;box(1.8,h,2.4,mats.darkStone,side*(8+Math.random()*3),h/2,z);if(i%3===0)box(2.2,.3,2.7,mats.stone,side*9.5,h+.1,z)}
    for(let i=0;i<18;i++){let z=-6-i*4;const trunk=cylinder(.15,.28,3.5,mats.wood,side*(10+Math.random()*4),1.5,z,7);trunk.rotation.z=(Math.random()-.5)*.3;const crown=sphere(1.7,new THREE.MeshStandardMaterial({color:0x17221d,roughness:1}),trunk.position.x,3.4,z);crown.scale.set(1,1.4,1)}
  }
  const sunsetSun=sphere(5,new THREE.MeshBasicMaterial({color:0xffd19a}),-19,17,-62);sunsetSun.material.transparent=true;sunsetSun.material.opacity=.92;
  const haze=new THREE.Mesh(new THREE.PlaneGeometry(150,45),new THREE.MeshBasicMaterial({color:0xe89b75,transparent:true,opacity:.16,depthWrite:false}));haze.position.set(0,10,-78);scene.add(haze);
  const fire=new THREE.PointLight(0xffa36b,2.6,22);fire.position.set(3,3,-28);scene.add(fire);
  for(let i=0;i<7;i++){const torch=cylinder(.07,.1,2,mats.wood,(i%2?1:-1)*5,1,-15-i*7);sphere(.18,mats.flame,torch.position.x,2.1,torch.position.z)}
}
function spawnEnemy(big=false){const g=new THREE.Group();const material=new THREE.MeshStandardMaterial({color:big?0x512b2b:0x493b32,roughness:1});const body=new THREE.Mesh(new THREE.CapsuleGeometry(big?.52:.32,big?.8:.45,4,8),material);body.position.y=big?1.25:1;body.castShadow=true;g.add(body);const head=sphere(big?.3:.2,mats.skin,0,big?2.1:1.75,0);g.add(head);const eye=sphere(.055,new THREE.MeshBasicMaterial({color:0xe14b2e}),-.09,big?2.15:1.8,-.18);g.add(eye);const eye2=eye.clone();eye2.position.x=.09;g.add(eye2);scene.add(g);g.position.set((Math.random()-.5)*12,0,-28-Math.random()*12);g.userData={hp:big?5:2,big,speed:big?1.15:1.8};enemies.push(g)}
function shoot(){if(ammo<=0){if(!reloadUntil)reloadUntil=performance.now()+2200;return}ammo--;updateHud();const origin=player.position.clone().add(new THREE.Vector3(0,1.4,0));const direction=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));const mesh=sphere(.09,new THREE.MeshBasicMaterial({color:0xffd47b}),origin.x,origin.y,origin.z);scene.add(mesh);projectiles.push({mesh,velocity:direction.multiplyScalar(22),life:2})}
function toastMsg(s){toast.textContent=s;clearTimeout(toastMsg.t);toastMsg.t=setTimeout(()=>toast.textContent='',2300)}
function updateHud(){
  const set=(id,value)=>{const el=document.getElementById(id);if(el)el.style.width=Math.max(0,Math.min(100,value))+'%'};
  set('healthFill',health);set('energyFill',energy);set('ammoFill',ammo/maxAmmo*100);
  const hp=document.getElementById('healthValue'),ep=document.getElementById('energyValue'),ap=document.getElementById('ammoValue');
  if(hp)hp.textContent=Math.ceil(health);if(ep)ep.textContent=Math.ceil(energy);if(ap)ap.textContent=ammo+'/'+maxAmmo;
  const money=document.getElementById('moneyValue'),ramEl=document.getElementById('ramValue');
  if(money)money.textContent='
function startGame(){started=true;seated=true;layingDown=false;restingFurniture=restFurniture.find(x=>x.name==='Computer Chair')||null;setSeatedPose();gameRoot.classList.remove('prestart');controls.classList.remove('hidden');getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent='Your sky home is your world. Decorate, upgrade, collect, and build your life here.';toastMsg('WELCOME HOME TO BLUUNBI ROOM')}
let seated=true,layingDown=false,restingFurniture=null;
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // While seated, joystick/keyboard movement is ignored. Only the GET UP
  // action button is allowed to release the player from the chair.
  const v=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const inputAmount=seated?0:Math.min(1,v.length());
  if(v.lengthSq()>1)v.normalize();
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier;
  if(inputAmount>0&&energy>0)energy=Math.max(0,energy-dt*(missionActive?9:5));else energy=Math.min(maxEnergy,energy+dt*7);
  if(energy<=0){v.set(0,0,0)}
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,speed*dt);
  // Solid furniture collision in the starting room. Resolve axes separately
  // so the player can slide along the edges of the desk and bed.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:2.88,maxX:6.12,minZ:4.62,maxZ:6.98},
      {minX:-5.35,maxX:-3.95,minZ:-4.48,maxZ:-3.02},
      {minX:-2.25,maxX:-.85,minZ:-4.48,maxZ:-3.02},
      {minX:.85,maxX:2.25,minZ:-4.48,maxZ:-3.02},
      {minX:3.95,maxX:5.35,minZ:-4.48,maxZ:-3.02}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ))player.position.x=previousX;
      if(inside(player.position.x,player.position.z))player.position.z=previousZ;
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  if(seated&&!outside&&restingFurniture?.name==='Computer Chair')chairRig.rotation.y=player.rotation.y;
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else{player.position.x=THREE.MathUtils.clamp(player.position.x,-5.3,5.3);if(!outside){player.position.z=THREE.MathUtils.clamp(player.position.z,-7.2,7.2)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.43;
  }else if(inputAmount>.04){
    // Walking stride with opposing arms and a little body bounce.
    rig.walkPhase+=dt*(outside?10.5:8.5)*(.45+inputAmount*.55);
    const stride=Math.sin(rig.walkPhase)*.52*inputAmount;
    rig.leftLeg.rotation.x=stride;
    rig.rightLeg.rotation.x=-stride;
    // Natural counter-swing through the shoulders and arms.
    rig.leftArm.rotation.x=-stride*.82;
    rig.rightArm.rotation.x=stride*.82;
    // Small side lean while strafing and a forward lean while walking.
    const targetRoll=-moveX*.13;
    const targetPitch=moveY*.075;
    player.rotation.z+=(targetRoll-player.rotation.z)*Math.min(1,dt*8);
    player.rotation.x+=(targetPitch-player.rotation.x)*Math.min(1,dt*8);
    rig.leftLeg.rotation.z=-moveX*.035;
    rig.rightLeg.rotation.z=-moveX*.035;
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.055*inputAmount;
  }else if(turnAmount>.025){
    // Step in place as the camera turns: feet alternate and arms counter-swing.
    rig.walkPhase+=dt*(5+turnAmount*5);
    const turnStep=Math.sin(rig.walkPhase)*.32*turnAmount;
    const sideBias=Math.sign(angleDiff)*.10*turnAmount;
    rig.leftLeg.rotation.x=turnStep;
    rig.rightLeg.rotation.x=-turnStep;
    rig.leftLeg.rotation.z=sideBias;
    rig.rightLeg.rotation.z=-sideBias;
    rig.leftArm.rotation.x=-turnStep*.9;
    rig.rightArm.rotation.x=turnStep*.9;
    rig.leftArm.rotation.z=-sideBias*.7;
    rig.rightArm.rotation.z=sideBias*.7;
    // Shoulders and hips subtly follow the turn rather than sliding like a mannequin.
    player.rotation.z+=(Math.sign(angleDiff)*.055-player.rotation.z)*Math.min(1,dt*7);
    player.rotation.x+=(0-player.rotation.x)*Math.min(1,dt*7);
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.025*turnAmount;
  }else{
    const settle=Math.min(1,dt*10);
    rig.leftLeg.rotation.x*=1-settle;rig.rightLeg.rotation.x*=1-settle;
    rig.leftLeg.rotation.z*=1-settle;rig.rightLeg.rotation.z*=1-settle;
    rig.leftArm.rotation.x*=1-settle;rig.rightArm.rotation.x*=1-settle;
    rig.leftArm.rotation.z*=1-settle;rig.rightArm.rotation.z*=1-settle;
    player.position.y*=1-settle;
    player.rotation.x*=1-settle;
    player.rotation.z*=1-settle;
  }
}
function enterOutside(){enterSkyDeck()}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;updateHud();if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU RECOVERED')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;ram+=5;updateHud()}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

/* Interactive desktop interface for the three in-world monitors. */
const desktop=document.createElement('div');
desktop.id='desktopUI';
desktop.innerHTML=`
<style>
#desktopUI{position:absolute;inset:0;z-index:20;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,12,.78);font-family:Arial,sans-serif;color:#eef4f6;touch-action:pan-y}
#desktopUI.open{display:flex}
#desktopPanel{width:min(560px,94vw);max-height:84vh;overflow:auto;background:linear-gradient(145deg,#18252d,#0b1218);border:1px solid #66808b;border-radius:14px;box-shadow:0 20px 70px #000c;padding:20px;text-align:left}
#desktopTop{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff24;padding-bottom:12px}
#desktopTop h2{font-size:19px;letter-spacing:2px;margin:0;color:#d5e9ed}
#desktopClose{background:#344751;color:white;border:1px solid #8299a2;border-radius:8px;padding:9px 13px;font-weight:bold}
#desktopTabs{display:flex;gap:7px;margin:14px 0;flex-wrap:wrap}
#desktopTabs button,.desktopAction{background:#243943;border:1px solid #52707b;color:#e6f2f4;border-radius:8px;padding:10px 12px;font-weight:bold}
#desktopTabs button.active{background:#416a72;border-color:#9bc4c9}
#desktopContent{font-size:14px;line-height:1.5;color:#d1dcdf}
.desktopCard{background:#ffffff0b;border:1px solid #ffffff20;border-radius:10px;padding:13px;margin:10px 0}
.desktopRow{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.desktopRow strong{color:#fff}
#desktopContent input[type=range]{width:100%;accent-color:#78bdc4}
#desktopContent label{display:block;margin:14px 0 5px;color:#e3eef0}
.desktopAction:disabled{opacity:.4}
.desktopHint{font-size:11px;color:#9fb4bb;margin-top:12px}
</style>
<div id="desktopPanel">
 <div id="desktopTop"><h2 id="desktopTitle">SQUADWATCH DESKTOP</h2><button id="desktopClose">CLOSE ✕</button></div>
 <div id="desktopTabs"><button data-tab="0">SHOP</button><button data-tab="1">MY UNIVERSE</button><button data-tab="2">SETTINGS</button></div>
 <div id="desktopContent"></div>
</div>`;
document.getElementById('gameRoot').appendChild(desktop);
const desktopContent=desktop.querySelector('#desktopContent');
let desktopTab=0;
const ownedItems=[];
const shopCatalog=[
{name:'Field Jacket',price:35,description:'A rugged outfit for the road.',category:'Gear'},
{name:'Explorer Boots',price:25,description:'Built for long journeys.',category:'Gear'},
{name:'Silver Emblem',price:50,description:'A new look for your gear.',category:'Gear'},
{name:'Luxury Gaming Chair',price:120,description:'A premium padded chair for your setup.',category:'Chairs',kind:'chair'},
{name:'Red Racing Chair',price:95,description:'A bold racing-style seat.',category:'Chairs',kind:'chair'},
{name:'Gold Executive Chair',price:160,description:'A high-end executive chair.',category:'Chairs',kind:'chair'},
{name:'Modern Sofa',price:140,description:'A comfortable sofa for your home base.',category:'Furniture',kind:'sofa'},
{name:'Coffee Table',price:65,description:'A stylish table for your room.',category:'Furniture',kind:'table'},
{name:'Designer Floor Lamp',price:55,description:'Warm lighting for your space.',category:'Furniture',kind:'lamp'},
{name:'Indoor Plant',price:40,description:'Add a little greenery to the room.',category:'Furniture',kind:'plant'},
{name:'Friendly Dog',price:180,description:'A loyal companion for your base.',category:'Pets',kind:'dog'},
{name:'Playful Cat',price:150,description:'A curious companion for your room.',category:'Pets',kind:'cat'},
{name:'Pet Rabbit',price:110,description:'A small, fluffy friend for your room.',category:'Pets',kind:'rabbit'},
{name:'Cozy Bedroom Bed',price:190,description:'A comfortable bed you can lie down on.',category:'Furniture',kind:'bed'}
];
let shopCategory='All';
const stationLevels={weapon:0,gear:0,pet:0};
let craftedItems=[];
const stationInfo={
 weapon:{title:'WEAPON FORGE',subtitle:'Tune your weapons before leaving the homebase.',label:'Weapon damage',cost:40,levelKey:'weapon',detail:'Each upgrade increases your weapon damage.'},
 gear:{title:'GEAR ARMOR',subtitle:'Reinforce your armor and improve survivability.',label:'Armor rating',cost:35,levelKey:'gear',detail:'Each upgrade improves your protection.'},
 pet:{title:'COMPANION POD',subtitle:'Train your companion and improve its abilities.',label:'Companion training',cost:50,levelKey:'pet',detail:'Each upgrade improves your pet companion.'}
};
function placePurchasedItem(item){
if(!item.kind)return;
const g=new THREE.Group();
const fabric=new THREE.MeshStandardMaterial({color:item.name.includes('Red')?0x9e2929:item.name.includes('Gold')?0xb08a43:0x344c58,roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:0x252b30,metalness:.45,roughness:.45});
const wood=new THREE.MeshStandardMaterial({color:0x765137,roughness:.8});
const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
if(item.kind==='chair'){add(new THREE.BoxGeometry(.95,.18,.88),fabric,0,.75,0);add(new THREE.BoxGeometry(.95,1.15,.18),fabric,0,1.35,.36);for(const x of [-.48,.48])add(new THREE.BoxGeometry(.12,.12,.65),dark,x,.88,0);add(new THREE.CylinderGeometry(.07,.09,.58,12),dark,0,.36,0);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.BoxGeometry(.55,.07,.1),dark,Math.cos(a)*.25,.08,Math.sin(a)*.25)}}
else if(item.kind==='sofa'){add(new THREE.BoxGeometry(2.1,.48,.85),fabric,0,.48,0);add(new THREE.BoxGeometry(2.1,.85,.2),fabric,0,.95,.33);for(const x of [-.95,.95])add(new THREE.BoxGeometry(.22,.65,.85),fabric,x,.7,0)}
else if(item.kind==='table'){add(new THREE.BoxGeometry(1.5,.13,.85),wood,0,.65,0);for(const x of [-.62,.62])for(const z of [-.3,.3])add(new THREE.BoxGeometry(.1,.62,.1),dark,x,.31,z)}
else if(item.kind==='lamp'){add(new THREE.CylinderGeometry(.22,.28,.08,16),dark,0,.05,0);add(new THREE.CylinderGeometry(.035,.045,1.45,12),dark,0,.78,0);add(new THREE.ConeGeometry(.3,.35,16),new THREE.MeshStandardMaterial({color:0xd6b778,emissive:0x6b4a18}),0,1.62,0)}
else if(item.kind==='plant'){add(new THREE.CylinderGeometry(.28,.22,.38,12),wood,0,.19,0);for(let i=0;i<6;i++){const leaf=add(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x36784a}),Math.sin(i)*.2,.55+Math.cos(i*2)*.18,Math.cos(i)*.2);leaf.scale.set(.65,1.8,.65)}}
else if(item.kind==='bed'){add(new THREE.BoxGeometry(2.2,.35,3.1),wood,0,.48,0);add(new THREE.BoxGeometry(2.25,.22,3.15),fabric,0,.72,0);add(new THREE.BoxGeometry(2.2,.85,.18),wood,0,1.02,1.48);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),-.48,.88,-.95);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),.48,.88,-.95)}
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'?.24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function spawnPartnerOnBed(){
  if(partnerFigure||!partnerType)return;
  const g=new THREE.Group();
  const outfit=new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x9b5a9c:0x3d7198,roughness:.8});
  const skinMat=new THREE.MeshStandardMaterial({color:0xb98263,roughness:.9});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.48,5,10),outfit);body.position.set(0,.82,0);g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.19,14,12),skinMat);head.position.set(0,1.25,-.02);g.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x30201d:0x211a17}));hair.position.set(0,1.36,.02);g.add(hair);
  g.position.set(5.15,.42,6.1);g.rotation.y=Math.PI/2;scene.add(g);partnerFigure=g;
}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>COINS: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' COINS')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);showDesktop(0)}));
  }else if(tab===1){
    const homeCostRam=100*homeLevel,homeCostMoney=250*homeLevel;
    const relationText=partnerType?(relationshipPoints>=100?'PARTNER UNLOCKED · Shared bed time available':'Relationship progress · '+relationshipPoints+'/100'):'Choose a partner to begin building a relationship.';
    desktopContent.innerHTML='<div class="desktopCard"><strong>MY UNIVERSE</strong><p>Your home is your main world. Build your collection, improve your lifestyle, and make this space yours.</p><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Money</span><strong>
  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(reloadUntil&&now>=reloadUntil){ammo=maxAmmo;reloadUntil=0;toastMsg('AMMO RELOADED');updateHud()}if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}if(Math.floor(now/250)!==Math.floor((now-dt*1000)/250))updateHud();fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null}getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;if(rest.kind==='bed'&&partnerType&&relationshipPoints>=100)spawnPartnerOnBed();getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'You are relaxing together. Press GET UP when ready.':'You are resting on the bed. Press GET UP when ready.'):'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'RELAXING TOGETHER':'YOU LIE DOWN'):'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);+coins.toLocaleString('en-US');if(ramEl)ramEl.textContent=ram.toLocaleString('en-US');
  stats.textContent='KILLS '+kills+' · MONEY 
function startGame(){started=true;seated=true;layingDown=false;restingFurniture=restFurniture.find(x=>x.name==='Computer Chair')||null;setSeatedPose();gameRoot.classList.remove('prestart');controls.classList.remove('hidden');getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent='You are seated at your computer. Press GET UP when you are ready to move.';toastMsg('WELCOME TO SQUADWATCH')}
let seated=true,layingDown=false,restingFurniture=null;
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // While seated, joystick/keyboard movement is ignored. Only the GET UP
  // action button is allowed to release the player from the chair.
  const v=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const inputAmount=seated?0:Math.min(1,v.length());
  if(v.lengthSq()>1)v.normalize();
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier;
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,speed*dt);
  // Solid furniture collision in the starting room. Resolve axes separately
  // so the player can slide along the edges of the desk and bed.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:2.88,maxX:6.12,minZ:4.62,maxZ:6.98},
      {minX:-5.35,maxX:-3.95,minZ:-4.48,maxZ:-3.02},
      {minX:-2.25,maxX:-.85,minZ:-4.48,maxZ:-3.02},
      {minX:.85,maxX:2.25,minZ:-4.48,maxZ:-3.02},
      {minX:3.95,maxX:5.35,minZ:-4.48,maxZ:-3.02}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ))player.position.x=previousX;
      if(inside(player.position.x,player.position.z))player.position.z=previousZ;
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  if(seated&&!outside&&restingFurniture?.name==='Computer Chair')chairRig.rotation.y=player.rotation.y;
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else{player.position.x=THREE.MathUtils.clamp(player.position.x,-5.3,5.3);if(!outside){player.position.z=THREE.MathUtils.clamp(player.position.z,-7.2,7.2)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.43;
  }else if(inputAmount>.04){
    // Walking stride with opposing arms and a little body bounce.
    rig.walkPhase+=dt*(outside?10.5:8.5)*(.45+inputAmount*.55);
    const stride=Math.sin(rig.walkPhase)*.52*inputAmount;
    rig.leftLeg.rotation.x=stride;
    rig.rightLeg.rotation.x=-stride;
    // Natural counter-swing through the shoulders and arms.
    rig.leftArm.rotation.x=-stride*.82;
    rig.rightArm.rotation.x=stride*.82;
    // Small side lean while strafing and a forward lean while walking.
    const targetRoll=-moveX*.13;
    const targetPitch=moveY*.075;
    player.rotation.z+=(targetRoll-player.rotation.z)*Math.min(1,dt*8);
    player.rotation.x+=(targetPitch-player.rotation.x)*Math.min(1,dt*8);
    rig.leftLeg.rotation.z=-moveX*.035;
    rig.rightLeg.rotation.z=-moveX*.035;
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.055*inputAmount;
  }else if(turnAmount>.025){
    // Step in place as the camera turns: feet alternate and arms counter-swing.
    rig.walkPhase+=dt*(5+turnAmount*5);
    const turnStep=Math.sin(rig.walkPhase)*.32*turnAmount;
    const sideBias=Math.sign(angleDiff)*.10*turnAmount;
    rig.leftLeg.rotation.x=turnStep;
    rig.rightLeg.rotation.x=-turnStep;
    rig.leftLeg.rotation.z=sideBias;
    rig.rightLeg.rotation.z=-sideBias;
    rig.leftArm.rotation.x=-turnStep*.9;
    rig.rightArm.rotation.x=turnStep*.9;
    rig.leftArm.rotation.z=-sideBias*.7;
    rig.rightArm.rotation.z=sideBias*.7;
    // Shoulders and hips subtly follow the turn rather than sliding like a mannequin.
    player.rotation.z+=(Math.sign(angleDiff)*.055-player.rotation.z)*Math.min(1,dt*7);
    player.rotation.x+=(0-player.rotation.x)*Math.min(1,dt*7);
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.025*turnAmount;
  }else{
    const settle=Math.min(1,dt*10);
    rig.leftLeg.rotation.x*=1-settle;rig.rightLeg.rotation.x*=1-settle;
    rig.leftLeg.rotation.z*=1-settle;rig.rightLeg.rotation.z*=1-settle;
    rig.leftArm.rotation.x*=1-settle;rig.rightArm.rotation.x*=1-settle;
    rig.leftArm.rotation.z*=1-settle;rig.rightArm.rotation.z*=1-settle;
    player.position.y*=1-settle;
    player.rotation.x*=1-settle;
    player.rotation.z*=1-settle;
  }
}
function enterOutside(){enterSkyDeck()}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU FALL BACK')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;updateHud()}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

/* Interactive desktop interface for the three in-world monitors. */
const desktop=document.createElement('div');
desktop.id='desktopUI';
desktop.innerHTML=`
<style>
#desktopUI{position:absolute;inset:0;z-index:20;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,12,.78);font-family:Arial,sans-serif;color:#eef4f6;touch-action:pan-y}
#desktopUI.open{display:flex}
#desktopPanel{width:min(560px,94vw);max-height:84vh;overflow:auto;background:linear-gradient(145deg,#18252d,#0b1218);border:1px solid #66808b;border-radius:14px;box-shadow:0 20px 70px #000c;padding:20px;text-align:left}
#desktopTop{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff24;padding-bottom:12px}
#desktopTop h2{font-size:19px;letter-spacing:2px;margin:0;color:#d5e9ed}
#desktopClose{background:#344751;color:white;border:1px solid #8299a2;border-radius:8px;padding:9px 13px;font-weight:bold}
#desktopTabs{display:flex;gap:7px;margin:14px 0;flex-wrap:wrap}
#desktopTabs button,.desktopAction{background:#243943;border:1px solid #52707b;color:#e6f2f4;border-radius:8px;padding:10px 12px;font-weight:bold}
#desktopTabs button.active{background:#416a72;border-color:#9bc4c9}
#desktopContent{font-size:14px;line-height:1.5;color:#d1dcdf}
.desktopCard{background:#ffffff0b;border:1px solid #ffffff20;border-radius:10px;padding:13px;margin:10px 0}
.desktopRow{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.desktopRow strong{color:#fff}
#desktopContent input[type=range]{width:100%;accent-color:#78bdc4}
#desktopContent label{display:block;margin:14px 0 5px;color:#e3eef0}
.desktopAction:disabled{opacity:.4}
.desktopHint{font-size:11px;color:#9fb4bb;margin-top:12px}
</style>
<div id="desktopPanel">
 <div id="desktopTop"><h2 id="desktopTitle">SQUADWATCH DESKTOP</h2><button id="desktopClose">CLOSE ✕</button></div>
 <div id="desktopTabs"><button data-tab="0">SHOP</button><button data-tab="1">MY UNIVERSE</button><button data-tab="2">SETTINGS</button></div>
 <div id="desktopContent"></div>
</div>`;
document.getElementById('gameRoot').appendChild(desktop);
const desktopContent=desktop.querySelector('#desktopContent');
let desktopTab=0;
const ownedItems=[];
const shopCatalog=[
{name:'Field Jacket',price:35,description:'A rugged outfit for the road.',category:'Gear'},
{name:'Explorer Boots',price:25,description:'Built for long journeys.',category:'Gear'},
{name:'Silver Emblem',price:50,description:'A new look for your gear.',category:'Gear'},
{name:'Luxury Gaming Chair',price:120,description:'A premium padded chair for your setup.',category:'Chairs',kind:'chair'},
{name:'Red Racing Chair',price:95,description:'A bold racing-style seat.',category:'Chairs',kind:'chair'},
{name:'Gold Executive Chair',price:160,description:'A high-end executive chair.',category:'Chairs',kind:'chair'},
{name:'Modern Sofa',price:140,description:'A comfortable sofa for your home base.',category:'Furniture',kind:'sofa'},
{name:'Coffee Table',price:65,description:'A stylish table for your room.',category:'Furniture',kind:'table'},
{name:'Designer Floor Lamp',price:55,description:'Warm lighting for your space.',category:'Furniture',kind:'lamp'},
{name:'Indoor Plant',price:40,description:'Add a little greenery to the room.',category:'Furniture',kind:'plant'},
{name:'Friendly Dog',price:180,description:'A loyal companion for your base.',category:'Pets',kind:'dog'},
{name:'Playful Cat',price:150,description:'A curious companion for your room.',category:'Pets',kind:'cat'},
{name:'Pet Rabbit',price:110,description:'A small, fluffy friend for your room.',category:'Pets',kind:'rabbit'},
{name:'Cozy Bedroom Bed',price:190,description:'A comfortable bed you can lie down on.',category:'Furniture',kind:'bed'}
];
let shopCategory='All';
const stationLevels={weapon:0,gear:0,pet:0};
let craftedItems=[];
const stationInfo={
 weapon:{title:'WEAPON FORGE',subtitle:'Tune your weapons before leaving the homebase.',label:'Weapon damage',cost:40,levelKey:'weapon',detail:'Each upgrade increases your weapon damage.'},
 gear:{title:'GEAR ARMOR',subtitle:'Reinforce your armor and improve survivability.',label:'Armor rating',cost:35,levelKey:'gear',detail:'Each upgrade improves your protection.'},
 pet:{title:'COMPANION POD',subtitle:'Train your companion and improve its abilities.',label:'Companion training',cost:50,levelKey:'pet',detail:'Each upgrade improves your pet companion.'}
};
function placePurchasedItem(item){
if(!item.kind)return;
const g=new THREE.Group();
const fabric=new THREE.MeshStandardMaterial({color:item.name.includes('Red')?0x9e2929:item.name.includes('Gold')?0xb08a43:0x344c58,roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:0x252b30,metalness:.45,roughness:.45});
const wood=new THREE.MeshStandardMaterial({color:0x765137,roughness:.8});
const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
if(item.kind==='chair'){add(new THREE.BoxGeometry(.95,.18,.88),fabric,0,.75,0);add(new THREE.BoxGeometry(.95,1.15,.18),fabric,0,1.35,.36);for(const x of [-.48,.48])add(new THREE.BoxGeometry(.12,.12,.65),dark,x,.88,0);add(new THREE.CylinderGeometry(.07,.09,.58,12),dark,0,.36,0);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.BoxGeometry(.55,.07,.1),dark,Math.cos(a)*.25,.08,Math.sin(a)*.25)}}
else if(item.kind==='sofa'){add(new THREE.BoxGeometry(2.1,.48,.85),fabric,0,.48,0);add(new THREE.BoxGeometry(2.1,.85,.2),fabric,0,.95,.33);for(const x of [-.95,.95])add(new THREE.BoxGeometry(.22,.65,.85),fabric,x,.7,0)}
else if(item.kind==='table'){add(new THREE.BoxGeometry(1.5,.13,.85),wood,0,.65,0);for(const x of [-.62,.62])for(const z of [-.3,.3])add(new THREE.BoxGeometry(.1,.62,.1),dark,x,.31,z)}
else if(item.kind==='lamp'){add(new THREE.CylinderGeometry(.22,.28,.08,16),dark,0,.05,0);add(new THREE.CylinderGeometry(.035,.045,1.45,12),dark,0,.78,0);add(new THREE.ConeGeometry(.3,.35,16),new THREE.MeshStandardMaterial({color:0xd6b778,emissive:0x6b4a18}),0,1.62,0)}
else if(item.kind==='plant'){add(new THREE.CylinderGeometry(.28,.22,.38,12),wood,0,.19,0);for(let i=0;i<6;i++){const leaf=add(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x36784a}),Math.sin(i)*.2,.55+Math.cos(i*2)*.18,Math.cos(i)*.2);leaf.scale.set(.65,1.8,.65)}}
else if(item.kind==='bed'){add(new THREE.BoxGeometry(2.2,.35,3.1),wood,0,.48,0);add(new THREE.BoxGeometry(2.25,.22,3.15),fabric,0,.72,0);add(new THREE.BoxGeometry(2.2,.85,.18),wood,0,1.02,1.48);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),-.48,.88,-.95);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),.48,.88,-.95)}
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'?.24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>COINS: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' COINS')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);showDesktop(0)}));
  }else if(tab===1){
    desktopContent.innerHTML='<div class="desktopCard"><strong>MY UNIVERSE</strong><p>Your personal space between adventures.</p><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Coins collected</span><strong>'+coins+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div><div class="desktopCard"><strong>HOME BASE</strong><p>Your refuge is your starting point. Explore outside to discover more of your universe.</p></div>';
  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?'You are resting on the bed. Press GET UP when you are ready.':'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?'YOU LIE DOWN':'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);+coins+' · RAM '+ram;
}
function startGame(){started=true;seated=true;layingDown=false;restingFurniture=restFurniture.find(x=>x.name==='Computer Chair')||null;setSeatedPose();gameRoot.classList.remove('prestart');controls.classList.remove('hidden');getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent='You are seated at your computer. Press GET UP when you are ready to move.';toastMsg('WELCOME TO SQUADWATCH')}
let seated=true,layingDown=false,restingFurniture=null;
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // While seated, joystick/keyboard movement is ignored. Only the GET UP
  // action button is allowed to release the player from the chair.
  const v=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const inputAmount=seated?0:Math.min(1,v.length());
  if(v.lengthSq()>1)v.normalize();
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier;
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,speed*dt);
  // Solid furniture collision in the starting room. Resolve axes separately
  // so the player can slide along the edges of the desk and bed.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:2.88,maxX:6.12,minZ:4.62,maxZ:6.98},
      {minX:-5.35,maxX:-3.95,minZ:-4.48,maxZ:-3.02},
      {minX:-2.25,maxX:-.85,minZ:-4.48,maxZ:-3.02},
      {minX:.85,maxX:2.25,minZ:-4.48,maxZ:-3.02},
      {minX:3.95,maxX:5.35,minZ:-4.48,maxZ:-3.02}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ))player.position.x=previousX;
      if(inside(player.position.x,player.position.z))player.position.z=previousZ;
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  if(seated&&!outside&&restingFurniture?.name==='Computer Chair')chairRig.rotation.y=player.rotation.y;
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else{player.position.x=THREE.MathUtils.clamp(player.position.x,-5.3,5.3);if(!outside){player.position.z=THREE.MathUtils.clamp(player.position.z,-7.2,7.2)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.43;
  }else if(inputAmount>.04){
    // Walking stride with opposing arms and a little body bounce.
    rig.walkPhase+=dt*(outside?10.5:8.5)*(.45+inputAmount*.55);
    const stride=Math.sin(rig.walkPhase)*.52*inputAmount;
    rig.leftLeg.rotation.x=stride;
    rig.rightLeg.rotation.x=-stride;
    // Natural counter-swing through the shoulders and arms.
    rig.leftArm.rotation.x=-stride*.82;
    rig.rightArm.rotation.x=stride*.82;
    // Small side lean while strafing and a forward lean while walking.
    const targetRoll=-moveX*.13;
    const targetPitch=moveY*.075;
    player.rotation.z+=(targetRoll-player.rotation.z)*Math.min(1,dt*8);
    player.rotation.x+=(targetPitch-player.rotation.x)*Math.min(1,dt*8);
    rig.leftLeg.rotation.z=-moveX*.035;
    rig.rightLeg.rotation.z=-moveX*.035;
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.055*inputAmount;
  }else if(turnAmount>.025){
    // Step in place as the camera turns: feet alternate and arms counter-swing.
    rig.walkPhase+=dt*(5+turnAmount*5);
    const turnStep=Math.sin(rig.walkPhase)*.32*turnAmount;
    const sideBias=Math.sign(angleDiff)*.10*turnAmount;
    rig.leftLeg.rotation.x=turnStep;
    rig.rightLeg.rotation.x=-turnStep;
    rig.leftLeg.rotation.z=sideBias;
    rig.rightLeg.rotation.z=-sideBias;
    rig.leftArm.rotation.x=-turnStep*.9;
    rig.rightArm.rotation.x=turnStep*.9;
    rig.leftArm.rotation.z=-sideBias*.7;
    rig.rightArm.rotation.z=sideBias*.7;
    // Shoulders and hips subtly follow the turn rather than sliding like a mannequin.
    player.rotation.z+=(Math.sign(angleDiff)*.055-player.rotation.z)*Math.min(1,dt*7);
    player.rotation.x+=(0-player.rotation.x)*Math.min(1,dt*7);
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.025*turnAmount;
  }else{
    const settle=Math.min(1,dt*10);
    rig.leftLeg.rotation.x*=1-settle;rig.rightLeg.rotation.x*=1-settle;
    rig.leftLeg.rotation.z*=1-settle;rig.rightLeg.rotation.z*=1-settle;
    rig.leftArm.rotation.x*=1-settle;rig.rightArm.rotation.x*=1-settle;
    rig.leftArm.rotation.z*=1-settle;rig.rightArm.rotation.z*=1-settle;
    player.position.y*=1-settle;
    player.rotation.x*=1-settle;
    player.rotation.z*=1-settle;
  }
}
function enterOutside(){enterSkyDeck()}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU FALL BACK')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;updateHud()}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

/* Interactive desktop interface for the three in-world monitors. */
const desktop=document.createElement('div');
desktop.id='desktopUI';
desktop.innerHTML=`
<style>
#desktopUI{position:absolute;inset:0;z-index:20;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,12,.78);font-family:Arial,sans-serif;color:#eef4f6;touch-action:pan-y}
#desktopUI.open{display:flex}
#desktopPanel{width:min(560px,94vw);max-height:84vh;overflow:auto;background:linear-gradient(145deg,#18252d,#0b1218);border:1px solid #66808b;border-radius:14px;box-shadow:0 20px 70px #000c;padding:20px;text-align:left}
#desktopTop{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff24;padding-bottom:12px}
#desktopTop h2{font-size:19px;letter-spacing:2px;margin:0;color:#d5e9ed}
#desktopClose{background:#344751;color:white;border:1px solid #8299a2;border-radius:8px;padding:9px 13px;font-weight:bold}
#desktopTabs{display:flex;gap:7px;margin:14px 0;flex-wrap:wrap}
#desktopTabs button,.desktopAction{background:#243943;border:1px solid #52707b;color:#e6f2f4;border-radius:8px;padding:10px 12px;font-weight:bold}
#desktopTabs button.active{background:#416a72;border-color:#9bc4c9}
#desktopContent{font-size:14px;line-height:1.5;color:#d1dcdf}
.desktopCard{background:#ffffff0b;border:1px solid #ffffff20;border-radius:10px;padding:13px;margin:10px 0}
.desktopRow{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.desktopRow strong{color:#fff}
#desktopContent input[type=range]{width:100%;accent-color:#78bdc4}
#desktopContent label{display:block;margin:14px 0 5px;color:#e3eef0}
.desktopAction:disabled{opacity:.4}
.desktopHint{font-size:11px;color:#9fb4bb;margin-top:12px}
</style>
<div id="desktopPanel">
 <div id="desktopTop"><h2 id="desktopTitle">SQUADWATCH DESKTOP</h2><button id="desktopClose">CLOSE ✕</button></div>
 <div id="desktopTabs"><button data-tab="0">SHOP</button><button data-tab="1">MY UNIVERSE</button><button data-tab="2">SETTINGS</button></div>
 <div id="desktopContent"></div>
</div>`;
document.getElementById('gameRoot').appendChild(desktop);
const desktopContent=desktop.querySelector('#desktopContent');
let desktopTab=0;
const ownedItems=[];
const shopCatalog=[
{name:'Field Jacket',price:35,description:'A rugged outfit for the road.',category:'Gear'},
{name:'Explorer Boots',price:25,description:'Built for long journeys.',category:'Gear'},
{name:'Silver Emblem',price:50,description:'A new look for your gear.',category:'Gear'},
{name:'Luxury Gaming Chair',price:120,description:'A premium padded chair for your setup.',category:'Chairs',kind:'chair'},
{name:'Red Racing Chair',price:95,description:'A bold racing-style seat.',category:'Chairs',kind:'chair'},
{name:'Gold Executive Chair',price:160,description:'A high-end executive chair.',category:'Chairs',kind:'chair'},
{name:'Modern Sofa',price:140,description:'A comfortable sofa for your home base.',category:'Furniture',kind:'sofa'},
{name:'Coffee Table',price:65,description:'A stylish table for your room.',category:'Furniture',kind:'table'},
{name:'Designer Floor Lamp',price:55,description:'Warm lighting for your space.',category:'Furniture',kind:'lamp'},
{name:'Indoor Plant',price:40,description:'Add a little greenery to the room.',category:'Furniture',kind:'plant'},
{name:'Friendly Dog',price:180,description:'A loyal companion for your base.',category:'Pets',kind:'dog'},
{name:'Playful Cat',price:150,description:'A curious companion for your room.',category:'Pets',kind:'cat'},
{name:'Pet Rabbit',price:110,description:'A small, fluffy friend for your room.',category:'Pets',kind:'rabbit'},
{name:'Cozy Bedroom Bed',price:190,description:'A comfortable bed you can lie down on.',category:'Furniture',kind:'bed'}
];
let shopCategory='All';
const stationLevels={weapon:0,gear:0,pet:0};
let craftedItems=[];
const stationInfo={
 weapon:{title:'WEAPON FORGE',subtitle:'Tune your weapons before leaving the homebase.',label:'Weapon damage',cost:40,levelKey:'weapon',detail:'Each upgrade increases your weapon damage.'},
 gear:{title:'GEAR ARMOR',subtitle:'Reinforce your armor and improve survivability.',label:'Armor rating',cost:35,levelKey:'gear',detail:'Each upgrade improves your protection.'},
 pet:{title:'COMPANION POD',subtitle:'Train your companion and improve its abilities.',label:'Companion training',cost:50,levelKey:'pet',detail:'Each upgrade improves your pet companion.'}
};
function placePurchasedItem(item){
if(!item.kind)return;
const g=new THREE.Group();
const fabric=new THREE.MeshStandardMaterial({color:item.name.includes('Red')?0x9e2929:item.name.includes('Gold')?0xb08a43:0x344c58,roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:0x252b30,metalness:.45,roughness:.45});
const wood=new THREE.MeshStandardMaterial({color:0x765137,roughness:.8});
const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
if(item.kind==='chair'){add(new THREE.BoxGeometry(.95,.18,.88),fabric,0,.75,0);add(new THREE.BoxGeometry(.95,1.15,.18),fabric,0,1.35,.36);for(const x of [-.48,.48])add(new THREE.BoxGeometry(.12,.12,.65),dark,x,.88,0);add(new THREE.CylinderGeometry(.07,.09,.58,12),dark,0,.36,0);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.BoxGeometry(.55,.07,.1),dark,Math.cos(a)*.25,.08,Math.sin(a)*.25)}}
else if(item.kind==='sofa'){add(new THREE.BoxGeometry(2.1,.48,.85),fabric,0,.48,0);add(new THREE.BoxGeometry(2.1,.85,.2),fabric,0,.95,.33);for(const x of [-.95,.95])add(new THREE.BoxGeometry(.22,.65,.85),fabric,x,.7,0)}
else if(item.kind==='table'){add(new THREE.BoxGeometry(1.5,.13,.85),wood,0,.65,0);for(const x of [-.62,.62])for(const z of [-.3,.3])add(new THREE.BoxGeometry(.1,.62,.1),dark,x,.31,z)}
else if(item.kind==='lamp'){add(new THREE.CylinderGeometry(.22,.28,.08,16),dark,0,.05,0);add(new THREE.CylinderGeometry(.035,.045,1.45,12),dark,0,.78,0);add(new THREE.ConeGeometry(.3,.35,16),new THREE.MeshStandardMaterial({color:0xd6b778,emissive:0x6b4a18}),0,1.62,0)}
else if(item.kind==='plant'){add(new THREE.CylinderGeometry(.28,.22,.38,12),wood,0,.19,0);for(let i=0;i<6;i++){const leaf=add(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x36784a}),Math.sin(i)*.2,.55+Math.cos(i*2)*.18,Math.cos(i)*.2);leaf.scale.set(.65,1.8,.65)}}
else if(item.kind==='bed'){add(new THREE.BoxGeometry(2.2,.35,3.1),wood,0,.48,0);add(new THREE.BoxGeometry(2.25,.22,3.15),fabric,0,.72,0);add(new THREE.BoxGeometry(2.2,.85,.18),wood,0,1.02,1.48);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),-.48,.88,-.95);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),.48,.88,-.95)}
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'?.24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>COINS: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' COINS')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);showDesktop(0)}));
  }else if(tab===1){
    desktopContent.innerHTML='<div class="desktopCard"><strong>MY UNIVERSE</strong><p>Your personal space between adventures.</p><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Coins collected</span><strong>'+coins+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div><div class="desktopCard"><strong>HOME BASE</strong><p>Your refuge is your starting point. Explore outside to discover more of your universe.</p></div>';
  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?'You are resting on the bed. Press GET UP when you are ready.':'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?'YOU LIE DOWN':'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);+coins+'</strong></div><div class="desktopRow"><span>RAM collected</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>HOME LEVEL '+homeLevel+'</strong><p>Upgrade your home to unlock a more luxurious lifestyle and future rooms.</p><div class="desktopRow"><span>Upgrade cost</span><strong>'+homeCostRam+' RAM + 
  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(reloadUntil&&now>=reloadUntil){ammo=maxAmmo;reloadUntil=0;toastMsg('AMMO RELOADED');updateHud()}if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}if(Math.floor(now/250)!==Math.floor((now-dt*1000)/250))updateHud();fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null}getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;if(rest.kind==='bed'&&partnerType&&relationshipPoints>=100)spawnPartnerOnBed();getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'You are relaxing together. Press GET UP when ready.':'You are resting on the bed. Press GET UP when ready.'):'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'RELAXING TOGETHER':'YOU LIE DOWN'):'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);+coins.toLocaleString('en-US');if(ramEl)ramEl.textContent=ram.toLocaleString('en-US');
  stats.textContent='KILLS '+kills+' · MONEY 
function startGame(){started=true;seated=true;layingDown=false;restingFurniture=restFurniture.find(x=>x.name==='Computer Chair')||null;setSeatedPose();gameRoot.classList.remove('prestart');controls.classList.remove('hidden');getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent='You are seated at your computer. Press GET UP when you are ready to move.';toastMsg('WELCOME TO SQUADWATCH')}
let seated=true,layingDown=false,restingFurniture=null;
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // While seated, joystick/keyboard movement is ignored. Only the GET UP
  // action button is allowed to release the player from the chair.
  const v=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const inputAmount=seated?0:Math.min(1,v.length());
  if(v.lengthSq()>1)v.normalize();
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier;
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,speed*dt);
  // Solid furniture collision in the starting room. Resolve axes separately
  // so the player can slide along the edges of the desk and bed.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:2.88,maxX:6.12,minZ:4.62,maxZ:6.98},
      {minX:-5.35,maxX:-3.95,minZ:-4.48,maxZ:-3.02},
      {minX:-2.25,maxX:-.85,minZ:-4.48,maxZ:-3.02},
      {minX:.85,maxX:2.25,minZ:-4.48,maxZ:-3.02},
      {minX:3.95,maxX:5.35,minZ:-4.48,maxZ:-3.02}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ))player.position.x=previousX;
      if(inside(player.position.x,player.position.z))player.position.z=previousZ;
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  if(seated&&!outside&&restingFurniture?.name==='Computer Chair')chairRig.rotation.y=player.rotation.y;
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else{player.position.x=THREE.MathUtils.clamp(player.position.x,-5.3,5.3);if(!outside){player.position.z=THREE.MathUtils.clamp(player.position.z,-7.2,7.2)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.43;
  }else if(inputAmount>.04){
    // Walking stride with opposing arms and a little body bounce.
    rig.walkPhase+=dt*(outside?10.5:8.5)*(.45+inputAmount*.55);
    const stride=Math.sin(rig.walkPhase)*.52*inputAmount;
    rig.leftLeg.rotation.x=stride;
    rig.rightLeg.rotation.x=-stride;
    // Natural counter-swing through the shoulders and arms.
    rig.leftArm.rotation.x=-stride*.82;
    rig.rightArm.rotation.x=stride*.82;
    // Small side lean while strafing and a forward lean while walking.
    const targetRoll=-moveX*.13;
    const targetPitch=moveY*.075;
    player.rotation.z+=(targetRoll-player.rotation.z)*Math.min(1,dt*8);
    player.rotation.x+=(targetPitch-player.rotation.x)*Math.min(1,dt*8);
    rig.leftLeg.rotation.z=-moveX*.035;
    rig.rightLeg.rotation.z=-moveX*.035;
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.055*inputAmount;
  }else if(turnAmount>.025){
    // Step in place as the camera turns: feet alternate and arms counter-swing.
    rig.walkPhase+=dt*(5+turnAmount*5);
    const turnStep=Math.sin(rig.walkPhase)*.32*turnAmount;
    const sideBias=Math.sign(angleDiff)*.10*turnAmount;
    rig.leftLeg.rotation.x=turnStep;
    rig.rightLeg.rotation.x=-turnStep;
    rig.leftLeg.rotation.z=sideBias;
    rig.rightLeg.rotation.z=-sideBias;
    rig.leftArm.rotation.x=-turnStep*.9;
    rig.rightArm.rotation.x=turnStep*.9;
    rig.leftArm.rotation.z=-sideBias*.7;
    rig.rightArm.rotation.z=sideBias*.7;
    // Shoulders and hips subtly follow the turn rather than sliding like a mannequin.
    player.rotation.z+=(Math.sign(angleDiff)*.055-player.rotation.z)*Math.min(1,dt*7);
    player.rotation.x+=(0-player.rotation.x)*Math.min(1,dt*7);
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.025*turnAmount;
  }else{
    const settle=Math.min(1,dt*10);
    rig.leftLeg.rotation.x*=1-settle;rig.rightLeg.rotation.x*=1-settle;
    rig.leftLeg.rotation.z*=1-settle;rig.rightLeg.rotation.z*=1-settle;
    rig.leftArm.rotation.x*=1-settle;rig.rightArm.rotation.x*=1-settle;
    rig.leftArm.rotation.z*=1-settle;rig.rightArm.rotation.z*=1-settle;
    player.position.y*=1-settle;
    player.rotation.x*=1-settle;
    player.rotation.z*=1-settle;
  }
}
function enterOutside(){enterSkyDeck()}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU FALL BACK')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;updateHud()}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

/* Interactive desktop interface for the three in-world monitors. */
const desktop=document.createElement('div');
desktop.id='desktopUI';
desktop.innerHTML=`
<style>
#desktopUI{position:absolute;inset:0;z-index:20;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,12,.78);font-family:Arial,sans-serif;color:#eef4f6;touch-action:pan-y}
#desktopUI.open{display:flex}
#desktopPanel{width:min(560px,94vw);max-height:84vh;overflow:auto;background:linear-gradient(145deg,#18252d,#0b1218);border:1px solid #66808b;border-radius:14px;box-shadow:0 20px 70px #000c;padding:20px;text-align:left}
#desktopTop{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff24;padding-bottom:12px}
#desktopTop h2{font-size:19px;letter-spacing:2px;margin:0;color:#d5e9ed}
#desktopClose{background:#344751;color:white;border:1px solid #8299a2;border-radius:8px;padding:9px 13px;font-weight:bold}
#desktopTabs{display:flex;gap:7px;margin:14px 0;flex-wrap:wrap}
#desktopTabs button,.desktopAction{background:#243943;border:1px solid #52707b;color:#e6f2f4;border-radius:8px;padding:10px 12px;font-weight:bold}
#desktopTabs button.active{background:#416a72;border-color:#9bc4c9}
#desktopContent{font-size:14px;line-height:1.5;color:#d1dcdf}
.desktopCard{background:#ffffff0b;border:1px solid #ffffff20;border-radius:10px;padding:13px;margin:10px 0}
.desktopRow{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.desktopRow strong{color:#fff}
#desktopContent input[type=range]{width:100%;accent-color:#78bdc4}
#desktopContent label{display:block;margin:14px 0 5px;color:#e3eef0}
.desktopAction:disabled{opacity:.4}
.desktopHint{font-size:11px;color:#9fb4bb;margin-top:12px}
</style>
<div id="desktopPanel">
 <div id="desktopTop"><h2 id="desktopTitle">SQUADWATCH DESKTOP</h2><button id="desktopClose">CLOSE ✕</button></div>
 <div id="desktopTabs"><button data-tab="0">SHOP</button><button data-tab="1">MY UNIVERSE</button><button data-tab="2">SETTINGS</button></div>
 <div id="desktopContent"></div>
</div>`;
document.getElementById('gameRoot').appendChild(desktop);
const desktopContent=desktop.querySelector('#desktopContent');
let desktopTab=0;
const ownedItems=[];
const shopCatalog=[
{name:'Field Jacket',price:35,description:'A rugged outfit for the road.',category:'Gear'},
{name:'Explorer Boots',price:25,description:'Built for long journeys.',category:'Gear'},
{name:'Silver Emblem',price:50,description:'A new look for your gear.',category:'Gear'},
{name:'Luxury Gaming Chair',price:120,description:'A premium padded chair for your setup.',category:'Chairs',kind:'chair'},
{name:'Red Racing Chair',price:95,description:'A bold racing-style seat.',category:'Chairs',kind:'chair'},
{name:'Gold Executive Chair',price:160,description:'A high-end executive chair.',category:'Chairs',kind:'chair'},
{name:'Modern Sofa',price:140,description:'A comfortable sofa for your home base.',category:'Furniture',kind:'sofa'},
{name:'Coffee Table',price:65,description:'A stylish table for your room.',category:'Furniture',kind:'table'},
{name:'Designer Floor Lamp',price:55,description:'Warm lighting for your space.',category:'Furniture',kind:'lamp'},
{name:'Indoor Plant',price:40,description:'Add a little greenery to the room.',category:'Furniture',kind:'plant'},
{name:'Friendly Dog',price:180,description:'A loyal companion for your base.',category:'Pets',kind:'dog'},
{name:'Playful Cat',price:150,description:'A curious companion for your room.',category:'Pets',kind:'cat'},
{name:'Pet Rabbit',price:110,description:'A small, fluffy friend for your room.',category:'Pets',kind:'rabbit'},
{name:'Cozy Bedroom Bed',price:190,description:'A comfortable bed you can lie down on.',category:'Furniture',kind:'bed'}
];
let shopCategory='All';
const stationLevels={weapon:0,gear:0,pet:0};
let craftedItems=[];
const stationInfo={
 weapon:{title:'WEAPON FORGE',subtitle:'Tune your weapons before leaving the homebase.',label:'Weapon damage',cost:40,levelKey:'weapon',detail:'Each upgrade increases your weapon damage.'},
 gear:{title:'GEAR ARMOR',subtitle:'Reinforce your armor and improve survivability.',label:'Armor rating',cost:35,levelKey:'gear',detail:'Each upgrade improves your protection.'},
 pet:{title:'COMPANION POD',subtitle:'Train your companion and improve its abilities.',label:'Companion training',cost:50,levelKey:'pet',detail:'Each upgrade improves your pet companion.'}
};
function placePurchasedItem(item){
if(!item.kind)return;
const g=new THREE.Group();
const fabric=new THREE.MeshStandardMaterial({color:item.name.includes('Red')?0x9e2929:item.name.includes('Gold')?0xb08a43:0x344c58,roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:0x252b30,metalness:.45,roughness:.45});
const wood=new THREE.MeshStandardMaterial({color:0x765137,roughness:.8});
const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
if(item.kind==='chair'){add(new THREE.BoxGeometry(.95,.18,.88),fabric,0,.75,0);add(new THREE.BoxGeometry(.95,1.15,.18),fabric,0,1.35,.36);for(const x of [-.48,.48])add(new THREE.BoxGeometry(.12,.12,.65),dark,x,.88,0);add(new THREE.CylinderGeometry(.07,.09,.58,12),dark,0,.36,0);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.BoxGeometry(.55,.07,.1),dark,Math.cos(a)*.25,.08,Math.sin(a)*.25)}}
else if(item.kind==='sofa'){add(new THREE.BoxGeometry(2.1,.48,.85),fabric,0,.48,0);add(new THREE.BoxGeometry(2.1,.85,.2),fabric,0,.95,.33);for(const x of [-.95,.95])add(new THREE.BoxGeometry(.22,.65,.85),fabric,x,.7,0)}
else if(item.kind==='table'){add(new THREE.BoxGeometry(1.5,.13,.85),wood,0,.65,0);for(const x of [-.62,.62])for(const z of [-.3,.3])add(new THREE.BoxGeometry(.1,.62,.1),dark,x,.31,z)}
else if(item.kind==='lamp'){add(new THREE.CylinderGeometry(.22,.28,.08,16),dark,0,.05,0);add(new THREE.CylinderGeometry(.035,.045,1.45,12),dark,0,.78,0);add(new THREE.ConeGeometry(.3,.35,16),new THREE.MeshStandardMaterial({color:0xd6b778,emissive:0x6b4a18}),0,1.62,0)}
else if(item.kind==='plant'){add(new THREE.CylinderGeometry(.28,.22,.38,12),wood,0,.19,0);for(let i=0;i<6;i++){const leaf=add(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x36784a}),Math.sin(i)*.2,.55+Math.cos(i*2)*.18,Math.cos(i)*.2);leaf.scale.set(.65,1.8,.65)}}
else if(item.kind==='bed'){add(new THREE.BoxGeometry(2.2,.35,3.1),wood,0,.48,0);add(new THREE.BoxGeometry(2.25,.22,3.15),fabric,0,.72,0);add(new THREE.BoxGeometry(2.2,.85,.18),wood,0,1.02,1.48);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),-.48,.88,-.95);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),.48,.88,-.95)}
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'?.24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>COINS: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' COINS')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);showDesktop(0)}));
  }else if(tab===1){
    desktopContent.innerHTML='<div class="desktopCard"><strong>MY UNIVERSE</strong><p>Your personal space between adventures.</p><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Coins collected</span><strong>'+coins+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div><div class="desktopCard"><strong>HOME BASE</strong><p>Your refuge is your starting point. Explore outside to discover more of your universe.</p></div>';
  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?'You are resting on the bed. Press GET UP when you are ready.':'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?'YOU LIE DOWN':'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);+coins+' · RAM '+ram;
}
function startGame(){started=true;seated=true;layingDown=false;restingFurniture=restFurniture.find(x=>x.name==='Computer Chair')||null;setSeatedPose();gameRoot.classList.remove('prestart');controls.classList.remove('hidden');getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent='You are seated at your computer. Press GET UP when you are ready to move.';toastMsg('WELCOME TO SQUADWATCH')}
let seated=true,layingDown=false,restingFurniture=null;
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // While seated, joystick/keyboard movement is ignored. Only the GET UP
  // action button is allowed to release the player from the chair.
  const v=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const inputAmount=seated?0:Math.min(1,v.length());
  if(v.lengthSq()>1)v.normalize();
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier;
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,speed*dt);
  // Solid furniture collision in the starting room. Resolve axes separately
  // so the player can slide along the edges of the desk and bed.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:2.88,maxX:6.12,minZ:4.62,maxZ:6.98},
      {minX:-5.35,maxX:-3.95,minZ:-4.48,maxZ:-3.02},
      {minX:-2.25,maxX:-.85,minZ:-4.48,maxZ:-3.02},
      {minX:.85,maxX:2.25,minZ:-4.48,maxZ:-3.02},
      {minX:3.95,maxX:5.35,minZ:-4.48,maxZ:-3.02}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ))player.position.x=previousX;
      if(inside(player.position.x,player.position.z))player.position.z=previousZ;
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  if(seated&&!outside&&restingFurniture?.name==='Computer Chair')chairRig.rotation.y=player.rotation.y;
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else{player.position.x=THREE.MathUtils.clamp(player.position.x,-5.3,5.3);if(!outside){player.position.z=THREE.MathUtils.clamp(player.position.z,-7.2,7.2)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.43;
  }else if(inputAmount>.04){
    // Walking stride with opposing arms and a little body bounce.
    rig.walkPhase+=dt*(outside?10.5:8.5)*(.45+inputAmount*.55);
    const stride=Math.sin(rig.walkPhase)*.52*inputAmount;
    rig.leftLeg.rotation.x=stride;
    rig.rightLeg.rotation.x=-stride;
    // Natural counter-swing through the shoulders and arms.
    rig.leftArm.rotation.x=-stride*.82;
    rig.rightArm.rotation.x=stride*.82;
    // Small side lean while strafing and a forward lean while walking.
    const targetRoll=-moveX*.13;
    const targetPitch=moveY*.075;
    player.rotation.z+=(targetRoll-player.rotation.z)*Math.min(1,dt*8);
    player.rotation.x+=(targetPitch-player.rotation.x)*Math.min(1,dt*8);
    rig.leftLeg.rotation.z=-moveX*.035;
    rig.rightLeg.rotation.z=-moveX*.035;
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.055*inputAmount;
  }else if(turnAmount>.025){
    // Step in place as the camera turns: feet alternate and arms counter-swing.
    rig.walkPhase+=dt*(5+turnAmount*5);
    const turnStep=Math.sin(rig.walkPhase)*.32*turnAmount;
    const sideBias=Math.sign(angleDiff)*.10*turnAmount;
    rig.leftLeg.rotation.x=turnStep;
    rig.rightLeg.rotation.x=-turnStep;
    rig.leftLeg.rotation.z=sideBias;
    rig.rightLeg.rotation.z=-sideBias;
    rig.leftArm.rotation.x=-turnStep*.9;
    rig.rightArm.rotation.x=turnStep*.9;
    rig.leftArm.rotation.z=-sideBias*.7;
    rig.rightArm.rotation.z=sideBias*.7;
    // Shoulders and hips subtly follow the turn rather than sliding like a mannequin.
    player.rotation.z+=(Math.sign(angleDiff)*.055-player.rotation.z)*Math.min(1,dt*7);
    player.rotation.x+=(0-player.rotation.x)*Math.min(1,dt*7);
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.025*turnAmount;
  }else{
    const settle=Math.min(1,dt*10);
    rig.leftLeg.rotation.x*=1-settle;rig.rightLeg.rotation.x*=1-settle;
    rig.leftLeg.rotation.z*=1-settle;rig.rightLeg.rotation.z*=1-settle;
    rig.leftArm.rotation.x*=1-settle;rig.rightArm.rotation.x*=1-settle;
    rig.leftArm.rotation.z*=1-settle;rig.rightArm.rotation.z*=1-settle;
    player.position.y*=1-settle;
    player.rotation.x*=1-settle;
    player.rotation.z*=1-settle;
  }
}
function enterOutside(){enterSkyDeck()}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU FALL BACK')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;updateHud()}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

/* Interactive desktop interface for the three in-world monitors. */
const desktop=document.createElement('div');
desktop.id='desktopUI';
desktop.innerHTML=`
<style>
#desktopUI{position:absolute;inset:0;z-index:20;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,12,.78);font-family:Arial,sans-serif;color:#eef4f6;touch-action:pan-y}
#desktopUI.open{display:flex}
#desktopPanel{width:min(560px,94vw);max-height:84vh;overflow:auto;background:linear-gradient(145deg,#18252d,#0b1218);border:1px solid #66808b;border-radius:14px;box-shadow:0 20px 70px #000c;padding:20px;text-align:left}
#desktopTop{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff24;padding-bottom:12px}
#desktopTop h2{font-size:19px;letter-spacing:2px;margin:0;color:#d5e9ed}
#desktopClose{background:#344751;color:white;border:1px solid #8299a2;border-radius:8px;padding:9px 13px;font-weight:bold}
#desktopTabs{display:flex;gap:7px;margin:14px 0;flex-wrap:wrap}
#desktopTabs button,.desktopAction{background:#243943;border:1px solid #52707b;color:#e6f2f4;border-radius:8px;padding:10px 12px;font-weight:bold}
#desktopTabs button.active{background:#416a72;border-color:#9bc4c9}
#desktopContent{font-size:14px;line-height:1.5;color:#d1dcdf}
.desktopCard{background:#ffffff0b;border:1px solid #ffffff20;border-radius:10px;padding:13px;margin:10px 0}
.desktopRow{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.desktopRow strong{color:#fff}
#desktopContent input[type=range]{width:100%;accent-color:#78bdc4}
#desktopContent label{display:block;margin:14px 0 5px;color:#e3eef0}
.desktopAction:disabled{opacity:.4}
.desktopHint{font-size:11px;color:#9fb4bb;margin-top:12px}
</style>
<div id="desktopPanel">
 <div id="desktopTop"><h2 id="desktopTitle">SQUADWATCH DESKTOP</h2><button id="desktopClose">CLOSE ✕</button></div>
 <div id="desktopTabs"><button data-tab="0">SHOP</button><button data-tab="1">MY UNIVERSE</button><button data-tab="2">SETTINGS</button></div>
 <div id="desktopContent"></div>
</div>`;
document.getElementById('gameRoot').appendChild(desktop);
const desktopContent=desktop.querySelector('#desktopContent');
let desktopTab=0;
const ownedItems=[];
const shopCatalog=[
{name:'Field Jacket',price:35,description:'A rugged outfit for the road.',category:'Gear'},
{name:'Explorer Boots',price:25,description:'Built for long journeys.',category:'Gear'},
{name:'Silver Emblem',price:50,description:'A new look for your gear.',category:'Gear'},
{name:'Luxury Gaming Chair',price:120,description:'A premium padded chair for your setup.',category:'Chairs',kind:'chair'},
{name:'Red Racing Chair',price:95,description:'A bold racing-style seat.',category:'Chairs',kind:'chair'},
{name:'Gold Executive Chair',price:160,description:'A high-end executive chair.',category:'Chairs',kind:'chair'},
{name:'Modern Sofa',price:140,description:'A comfortable sofa for your home base.',category:'Furniture',kind:'sofa'},
{name:'Coffee Table',price:65,description:'A stylish table for your room.',category:'Furniture',kind:'table'},
{name:'Designer Floor Lamp',price:55,description:'Warm lighting for your space.',category:'Furniture',kind:'lamp'},
{name:'Indoor Plant',price:40,description:'Add a little greenery to the room.',category:'Furniture',kind:'plant'},
{name:'Friendly Dog',price:180,description:'A loyal companion for your base.',category:'Pets',kind:'dog'},
{name:'Playful Cat',price:150,description:'A curious companion for your room.',category:'Pets',kind:'cat'},
{name:'Pet Rabbit',price:110,description:'A small, fluffy friend for your room.',category:'Pets',kind:'rabbit'},
{name:'Cozy Bedroom Bed',price:190,description:'A comfortable bed you can lie down on.',category:'Furniture',kind:'bed'}
];
let shopCategory='All';
const stationLevels={weapon:0,gear:0,pet:0};
let craftedItems=[];
const stationInfo={
 weapon:{title:'WEAPON FORGE',subtitle:'Tune your weapons before leaving the homebase.',label:'Weapon damage',cost:40,levelKey:'weapon',detail:'Each upgrade increases your weapon damage.'},
 gear:{title:'GEAR ARMOR',subtitle:'Reinforce your armor and improve survivability.',label:'Armor rating',cost:35,levelKey:'gear',detail:'Each upgrade improves your protection.'},
 pet:{title:'COMPANION POD',subtitle:'Train your companion and improve its abilities.',label:'Companion training',cost:50,levelKey:'pet',detail:'Each upgrade improves your pet companion.'}
};
function placePurchasedItem(item){
if(!item.kind)return;
const g=new THREE.Group();
const fabric=new THREE.MeshStandardMaterial({color:item.name.includes('Red')?0x9e2929:item.name.includes('Gold')?0xb08a43:0x344c58,roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:0x252b30,metalness:.45,roughness:.45});
const wood=new THREE.MeshStandardMaterial({color:0x765137,roughness:.8});
const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
if(item.kind==='chair'){add(new THREE.BoxGeometry(.95,.18,.88),fabric,0,.75,0);add(new THREE.BoxGeometry(.95,1.15,.18),fabric,0,1.35,.36);for(const x of [-.48,.48])add(new THREE.BoxGeometry(.12,.12,.65),dark,x,.88,0);add(new THREE.CylinderGeometry(.07,.09,.58,12),dark,0,.36,0);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.BoxGeometry(.55,.07,.1),dark,Math.cos(a)*.25,.08,Math.sin(a)*.25)}}
else if(item.kind==='sofa'){add(new THREE.BoxGeometry(2.1,.48,.85),fabric,0,.48,0);add(new THREE.BoxGeometry(2.1,.85,.2),fabric,0,.95,.33);for(const x of [-.95,.95])add(new THREE.BoxGeometry(.22,.65,.85),fabric,x,.7,0)}
else if(item.kind==='table'){add(new THREE.BoxGeometry(1.5,.13,.85),wood,0,.65,0);for(const x of [-.62,.62])for(const z of [-.3,.3])add(new THREE.BoxGeometry(.1,.62,.1),dark,x,.31,z)}
else if(item.kind==='lamp'){add(new THREE.CylinderGeometry(.22,.28,.08,16),dark,0,.05,0);add(new THREE.CylinderGeometry(.035,.045,1.45,12),dark,0,.78,0);add(new THREE.ConeGeometry(.3,.35,16),new THREE.MeshStandardMaterial({color:0xd6b778,emissive:0x6b4a18}),0,1.62,0)}
else if(item.kind==='plant'){add(new THREE.CylinderGeometry(.28,.22,.38,12),wood,0,.19,0);for(let i=0;i<6;i++){const leaf=add(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x36784a}),Math.sin(i)*.2,.55+Math.cos(i*2)*.18,Math.cos(i)*.2);leaf.scale.set(.65,1.8,.65)}}
else if(item.kind==='bed'){add(new THREE.BoxGeometry(2.2,.35,3.1),wood,0,.48,0);add(new THREE.BoxGeometry(2.25,.22,3.15),fabric,0,.72,0);add(new THREE.BoxGeometry(2.2,.85,.18),wood,0,1.02,1.48);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),-.48,.88,-.95);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),.48,.88,-.95)}
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'?.24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>COINS: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' COINS')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);showDesktop(0)}));
  }else if(tab===1){
    desktopContent.innerHTML='<div class="desktopCard"><strong>MY UNIVERSE</strong><p>Your personal space between adventures.</p><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Coins collected</span><strong>'+coins+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div><div class="desktopCard"><strong>HOME BASE</strong><p>Your refuge is your starting point. Explore outside to discover more of your universe.</p></div>';
  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?'You are resting on the bed. Press GET UP when you are ready.':'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?'YOU LIE DOWN':'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);+homeCostMoney+'</strong></div><button class="desktopAction" id="upgradeHome">UPGRADE HOME</button></div><div class="desktopCard"><strong>RELATIONSHIPS</strong><p>Build an adult relationship through quality time at home. At 100 relationship points, your partner can relax with you on your bed.</p><p><strong>'+relationText+'</strong></p>'+(partnerType?'<div class="desktopRow"><span>Relationship points</span><strong>'+relationshipPoints+'/100</strong></div><button class="desktopAction" id="qualityTime">SPEND QUALITY TIME · +10 POINTS</button>':'<button class="desktopAction" id="chooseGirlfriend">MEET A GIRLFRIEND</button><button class="desktopAction" id="chooseBoyfriend">MEET A BOYFRIEND</button>')+'</div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div>';
    const upgrade=desktopContent.querySelector('#upgradeHome');
    upgrade.addEventListener('click',()=>{if(ram<homeCostRam||coins<homeCostMoney){toastMsg('NOT ENOUGH RAM OR MONEY');return}ram-=homeCostRam;coins-=homeCostMoney;homeLevel++;updateHud();playUiTone(760);showDesktop(1);toastMsg('HOME UPGRADED TO LEVEL '+homeLevel)});
    const girlfriend=desktopContent.querySelector('#chooseGirlfriend'),boyfriend=desktopContent.querySelector('#chooseBoyfriend');
    if(girlfriend)girlfriend.addEventListener('click',()=>{partnerType='girlfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
    if(boyfriend)boyfriend.addEventListener('click',()=>{partnerType='boyfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
    const quality=desktopContent.querySelector('#qualityTime');
    if(quality)quality.addEventListener('click',()=>{relationshipPoints=Math.min(100,relationshipPoints+10);relationshipLevel=Math.floor(relationshipPoints/25)+1;showDesktop(1);toastMsg(relationshipPoints>=100?'RELATIONSHIP LEVEL MAXED · BED TIME UNLOCKED':'RELATIONSHIP +10 POINTS')});

  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(reloadUntil&&now>=reloadUntil){ammo=maxAmmo;reloadUntil=0;toastMsg('AMMO RELOADED');updateHud()}if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}if(Math.floor(now/250)!==Math.floor((now-dt*1000)/250))updateHud();fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null}getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;if(rest.kind==='bed'&&partnerType&&relationshipPoints>=100)spawnPartnerOnBed();getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'You are relaxing together. Press GET UP when ready.':'You are resting on the bed. Press GET UP when ready.'):'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'RELAXING TOGETHER':'YOU LIE DOWN'):'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);+coins.toLocaleString('en-US');if(ramEl)ramEl.textContent=ram.toLocaleString('en-US');
  stats.textContent='KILLS '+kills+' · MONEY 
function startGame(){started=true;seated=true;layingDown=false;restingFurniture=restFurniture.find(x=>x.name==='Computer Chair')||null;setSeatedPose();gameRoot.classList.remove('prestart');controls.classList.remove('hidden');getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent='You are seated at your computer. Press GET UP when you are ready to move.';toastMsg('WELCOME TO SQUADWATCH')}
let seated=true,layingDown=false,restingFurniture=null;
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // While seated, joystick/keyboard movement is ignored. Only the GET UP
  // action button is allowed to release the player from the chair.
  const v=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const inputAmount=seated?0:Math.min(1,v.length());
  if(v.lengthSq()>1)v.normalize();
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier;
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,speed*dt);
  // Solid furniture collision in the starting room. Resolve axes separately
  // so the player can slide along the edges of the desk and bed.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:2.88,maxX:6.12,minZ:4.62,maxZ:6.98},
      {minX:-5.35,maxX:-3.95,minZ:-4.48,maxZ:-3.02},
      {minX:-2.25,maxX:-.85,minZ:-4.48,maxZ:-3.02},
      {minX:.85,maxX:2.25,minZ:-4.48,maxZ:-3.02},
      {minX:3.95,maxX:5.35,minZ:-4.48,maxZ:-3.02}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ))player.position.x=previousX;
      if(inside(player.position.x,player.position.z))player.position.z=previousZ;
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  if(seated&&!outside&&restingFurniture?.name==='Computer Chair')chairRig.rotation.y=player.rotation.y;
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else{player.position.x=THREE.MathUtils.clamp(player.position.x,-5.3,5.3);if(!outside){player.position.z=THREE.MathUtils.clamp(player.position.z,-7.2,7.2)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.43;
  }else if(inputAmount>.04){
    // Walking stride with opposing arms and a little body bounce.
    rig.walkPhase+=dt*(outside?10.5:8.5)*(.45+inputAmount*.55);
    const stride=Math.sin(rig.walkPhase)*.52*inputAmount;
    rig.leftLeg.rotation.x=stride;
    rig.rightLeg.rotation.x=-stride;
    // Natural counter-swing through the shoulders and arms.
    rig.leftArm.rotation.x=-stride*.82;
    rig.rightArm.rotation.x=stride*.82;
    // Small side lean while strafing and a forward lean while walking.
    const targetRoll=-moveX*.13;
    const targetPitch=moveY*.075;
    player.rotation.z+=(targetRoll-player.rotation.z)*Math.min(1,dt*8);
    player.rotation.x+=(targetPitch-player.rotation.x)*Math.min(1,dt*8);
    rig.leftLeg.rotation.z=-moveX*.035;
    rig.rightLeg.rotation.z=-moveX*.035;
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.055*inputAmount;
  }else if(turnAmount>.025){
    // Step in place as the camera turns: feet alternate and arms counter-swing.
    rig.walkPhase+=dt*(5+turnAmount*5);
    const turnStep=Math.sin(rig.walkPhase)*.32*turnAmount;
    const sideBias=Math.sign(angleDiff)*.10*turnAmount;
    rig.leftLeg.rotation.x=turnStep;
    rig.rightLeg.rotation.x=-turnStep;
    rig.leftLeg.rotation.z=sideBias;
    rig.rightLeg.rotation.z=-sideBias;
    rig.leftArm.rotation.x=-turnStep*.9;
    rig.rightArm.rotation.x=turnStep*.9;
    rig.leftArm.rotation.z=-sideBias*.7;
    rig.rightArm.rotation.z=sideBias*.7;
    // Shoulders and hips subtly follow the turn rather than sliding like a mannequin.
    player.rotation.z+=(Math.sign(angleDiff)*.055-player.rotation.z)*Math.min(1,dt*7);
    player.rotation.x+=(0-player.rotation.x)*Math.min(1,dt*7);
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.025*turnAmount;
  }else{
    const settle=Math.min(1,dt*10);
    rig.leftLeg.rotation.x*=1-settle;rig.rightLeg.rotation.x*=1-settle;
    rig.leftLeg.rotation.z*=1-settle;rig.rightLeg.rotation.z*=1-settle;
    rig.leftArm.rotation.x*=1-settle;rig.rightArm.rotation.x*=1-settle;
    rig.leftArm.rotation.z*=1-settle;rig.rightArm.rotation.z*=1-settle;
    player.position.y*=1-settle;
    player.rotation.x*=1-settle;
    player.rotation.z*=1-settle;
  }
}
function enterOutside(){enterSkyDeck()}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU FALL BACK')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;updateHud()}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

/* Interactive desktop interface for the three in-world monitors. */
const desktop=document.createElement('div');
desktop.id='desktopUI';
desktop.innerHTML=`
<style>
#desktopUI{position:absolute;inset:0;z-index:20;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,12,.78);font-family:Arial,sans-serif;color:#eef4f6;touch-action:pan-y}
#desktopUI.open{display:flex}
#desktopPanel{width:min(560px,94vw);max-height:84vh;overflow:auto;background:linear-gradient(145deg,#18252d,#0b1218);border:1px solid #66808b;border-radius:14px;box-shadow:0 20px 70px #000c;padding:20px;text-align:left}
#desktopTop{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff24;padding-bottom:12px}
#desktopTop h2{font-size:19px;letter-spacing:2px;margin:0;color:#d5e9ed}
#desktopClose{background:#344751;color:white;border:1px solid #8299a2;border-radius:8px;padding:9px 13px;font-weight:bold}
#desktopTabs{display:flex;gap:7px;margin:14px 0;flex-wrap:wrap}
#desktopTabs button,.desktopAction{background:#243943;border:1px solid #52707b;color:#e6f2f4;border-radius:8px;padding:10px 12px;font-weight:bold}
#desktopTabs button.active{background:#416a72;border-color:#9bc4c9}
#desktopContent{font-size:14px;line-height:1.5;color:#d1dcdf}
.desktopCard{background:#ffffff0b;border:1px solid #ffffff20;border-radius:10px;padding:13px;margin:10px 0}
.desktopRow{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.desktopRow strong{color:#fff}
#desktopContent input[type=range]{width:100%;accent-color:#78bdc4}
#desktopContent label{display:block;margin:14px 0 5px;color:#e3eef0}
.desktopAction:disabled{opacity:.4}
.desktopHint{font-size:11px;color:#9fb4bb;margin-top:12px}
</style>
<div id="desktopPanel">
 <div id="desktopTop"><h2 id="desktopTitle">SQUADWATCH DESKTOP</h2><button id="desktopClose">CLOSE ✕</button></div>
 <div id="desktopTabs"><button data-tab="0">SHOP</button><button data-tab="1">MY UNIVERSE</button><button data-tab="2">SETTINGS</button></div>
 <div id="desktopContent"></div>
</div>`;
document.getElementById('gameRoot').appendChild(desktop);
const desktopContent=desktop.querySelector('#desktopContent');
let desktopTab=0;
const ownedItems=[];
const shopCatalog=[
{name:'Field Jacket',price:35,description:'A rugged outfit for the road.',category:'Gear'},
{name:'Explorer Boots',price:25,description:'Built for long journeys.',category:'Gear'},
{name:'Silver Emblem',price:50,description:'A new look for your gear.',category:'Gear'},
{name:'Luxury Gaming Chair',price:120,description:'A premium padded chair for your setup.',category:'Chairs',kind:'chair'},
{name:'Red Racing Chair',price:95,description:'A bold racing-style seat.',category:'Chairs',kind:'chair'},
{name:'Gold Executive Chair',price:160,description:'A high-end executive chair.',category:'Chairs',kind:'chair'},
{name:'Modern Sofa',price:140,description:'A comfortable sofa for your home base.',category:'Furniture',kind:'sofa'},
{name:'Coffee Table',price:65,description:'A stylish table for your room.',category:'Furniture',kind:'table'},
{name:'Designer Floor Lamp',price:55,description:'Warm lighting for your space.',category:'Furniture',kind:'lamp'},
{name:'Indoor Plant',price:40,description:'Add a little greenery to the room.',category:'Furniture',kind:'plant'},
{name:'Friendly Dog',price:180,description:'A loyal companion for your base.',category:'Pets',kind:'dog'},
{name:'Playful Cat',price:150,description:'A curious companion for your room.',category:'Pets',kind:'cat'},
{name:'Pet Rabbit',price:110,description:'A small, fluffy friend for your room.',category:'Pets',kind:'rabbit'},
{name:'Cozy Bedroom Bed',price:190,description:'A comfortable bed you can lie down on.',category:'Furniture',kind:'bed'}
];
let shopCategory='All';
const stationLevels={weapon:0,gear:0,pet:0};
let craftedItems=[];
const stationInfo={
 weapon:{title:'WEAPON FORGE',subtitle:'Tune your weapons before leaving the homebase.',label:'Weapon damage',cost:40,levelKey:'weapon',detail:'Each upgrade increases your weapon damage.'},
 gear:{title:'GEAR ARMOR',subtitle:'Reinforce your armor and improve survivability.',label:'Armor rating',cost:35,levelKey:'gear',detail:'Each upgrade improves your protection.'},
 pet:{title:'COMPANION POD',subtitle:'Train your companion and improve its abilities.',label:'Companion training',cost:50,levelKey:'pet',detail:'Each upgrade improves your pet companion.'}
};
function placePurchasedItem(item){
if(!item.kind)return;
const g=new THREE.Group();
const fabric=new THREE.MeshStandardMaterial({color:item.name.includes('Red')?0x9e2929:item.name.includes('Gold')?0xb08a43:0x344c58,roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:0x252b30,metalness:.45,roughness:.45});
const wood=new THREE.MeshStandardMaterial({color:0x765137,roughness:.8});
const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
if(item.kind==='chair'){add(new THREE.BoxGeometry(.95,.18,.88),fabric,0,.75,0);add(new THREE.BoxGeometry(.95,1.15,.18),fabric,0,1.35,.36);for(const x of [-.48,.48])add(new THREE.BoxGeometry(.12,.12,.65),dark,x,.88,0);add(new THREE.CylinderGeometry(.07,.09,.58,12),dark,0,.36,0);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.BoxGeometry(.55,.07,.1),dark,Math.cos(a)*.25,.08,Math.sin(a)*.25)}}
else if(item.kind==='sofa'){add(new THREE.BoxGeometry(2.1,.48,.85),fabric,0,.48,0);add(new THREE.BoxGeometry(2.1,.85,.2),fabric,0,.95,.33);for(const x of [-.95,.95])add(new THREE.BoxGeometry(.22,.65,.85),fabric,x,.7,0)}
else if(item.kind==='table'){add(new THREE.BoxGeometry(1.5,.13,.85),wood,0,.65,0);for(const x of [-.62,.62])for(const z of [-.3,.3])add(new THREE.BoxGeometry(.1,.62,.1),dark,x,.31,z)}
else if(item.kind==='lamp'){add(new THREE.CylinderGeometry(.22,.28,.08,16),dark,0,.05,0);add(new THREE.CylinderGeometry(.035,.045,1.45,12),dark,0,.78,0);add(new THREE.ConeGeometry(.3,.35,16),new THREE.MeshStandardMaterial({color:0xd6b778,emissive:0x6b4a18}),0,1.62,0)}
else if(item.kind==='plant'){add(new THREE.CylinderGeometry(.28,.22,.38,12),wood,0,.19,0);for(let i=0;i<6;i++){const leaf=add(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x36784a}),Math.sin(i)*.2,.55+Math.cos(i*2)*.18,Math.cos(i)*.2);leaf.scale.set(.65,1.8,.65)}}
else if(item.kind==='bed'){add(new THREE.BoxGeometry(2.2,.35,3.1),wood,0,.48,0);add(new THREE.BoxGeometry(2.25,.22,3.15),fabric,0,.72,0);add(new THREE.BoxGeometry(2.2,.85,.18),wood,0,1.02,1.48);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),-.48,.88,-.95);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),.48,.88,-.95)}
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'?.24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>COINS: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' COINS')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);showDesktop(0)}));
  }else if(tab===1){
    desktopContent.innerHTML='<div class="desktopCard"><strong>MY UNIVERSE</strong><p>Your personal space between adventures.</p><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Coins collected</span><strong>'+coins+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div><div class="desktopCard"><strong>HOME BASE</strong><p>Your refuge is your starting point. Explore outside to discover more of your universe.</p></div>';
  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?'You are resting on the bed. Press GET UP when you are ready.':'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?'YOU LIE DOWN':'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);+coins+' · RAM '+ram;
}
function startGame(){started=true;seated=true;layingDown=false;restingFurniture=restFurniture.find(x=>x.name==='Computer Chair')||null;setSeatedPose();gameRoot.classList.remove('prestart');controls.classList.remove('hidden');getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent='You are seated at your computer. Press GET UP when you are ready to move.';toastMsg('WELCOME TO SQUADWATCH')}
let seated=true,layingDown=false,restingFurniture=null;
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // While seated, joystick/keyboard movement is ignored. Only the GET UP
  // action button is allowed to release the player from the chair.
  const v=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const inputAmount=seated?0:Math.min(1,v.length());
  if(v.lengthSq()>1)v.normalize();
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier;
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,speed*dt);
  // Solid furniture collision in the starting room. Resolve axes separately
  // so the player can slide along the edges of the desk and bed.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:2.88,maxX:6.12,minZ:4.62,maxZ:6.98},
      {minX:-5.35,maxX:-3.95,minZ:-4.48,maxZ:-3.02},
      {minX:-2.25,maxX:-.85,minZ:-4.48,maxZ:-3.02},
      {minX:.85,maxX:2.25,minZ:-4.48,maxZ:-3.02},
      {minX:3.95,maxX:5.35,minZ:-4.48,maxZ:-3.02}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ))player.position.x=previousX;
      if(inside(player.position.x,player.position.z))player.position.z=previousZ;
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  if(seated&&!outside&&restingFurniture?.name==='Computer Chair')chairRig.rotation.y=player.rotation.y;
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else{player.position.x=THREE.MathUtils.clamp(player.position.x,-5.3,5.3);if(!outside){player.position.z=THREE.MathUtils.clamp(player.position.z,-7.2,7.2)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.43;
  }else if(inputAmount>.04){
    // Walking stride with opposing arms and a little body bounce.
    rig.walkPhase+=dt*(outside?10.5:8.5)*(.45+inputAmount*.55);
    const stride=Math.sin(rig.walkPhase)*.52*inputAmount;
    rig.leftLeg.rotation.x=stride;
    rig.rightLeg.rotation.x=-stride;
    // Natural counter-swing through the shoulders and arms.
    rig.leftArm.rotation.x=-stride*.82;
    rig.rightArm.rotation.x=stride*.82;
    // Small side lean while strafing and a forward lean while walking.
    const targetRoll=-moveX*.13;
    const targetPitch=moveY*.075;
    player.rotation.z+=(targetRoll-player.rotation.z)*Math.min(1,dt*8);
    player.rotation.x+=(targetPitch-player.rotation.x)*Math.min(1,dt*8);
    rig.leftLeg.rotation.z=-moveX*.035;
    rig.rightLeg.rotation.z=-moveX*.035;
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.055*inputAmount;
  }else if(turnAmount>.025){
    // Step in place as the camera turns: feet alternate and arms counter-swing.
    rig.walkPhase+=dt*(5+turnAmount*5);
    const turnStep=Math.sin(rig.walkPhase)*.32*turnAmount;
    const sideBias=Math.sign(angleDiff)*.10*turnAmount;
    rig.leftLeg.rotation.x=turnStep;
    rig.rightLeg.rotation.x=-turnStep;
    rig.leftLeg.rotation.z=sideBias;
    rig.rightLeg.rotation.z=-sideBias;
    rig.leftArm.rotation.x=-turnStep*.9;
    rig.rightArm.rotation.x=turnStep*.9;
    rig.leftArm.rotation.z=-sideBias*.7;
    rig.rightArm.rotation.z=sideBias*.7;
    // Shoulders and hips subtly follow the turn rather than sliding like a mannequin.
    player.rotation.z+=(Math.sign(angleDiff)*.055-player.rotation.z)*Math.min(1,dt*7);
    player.rotation.x+=(0-player.rotation.x)*Math.min(1,dt*7);
    player.position.y=Math.abs(Math.sin(rig.walkPhase*2))*.025*turnAmount;
  }else{
    const settle=Math.min(1,dt*10);
    rig.leftLeg.rotation.x*=1-settle;rig.rightLeg.rotation.x*=1-settle;
    rig.leftLeg.rotation.z*=1-settle;rig.rightLeg.rotation.z*=1-settle;
    rig.leftArm.rotation.x*=1-settle;rig.rightArm.rotation.x*=1-settle;
    rig.leftArm.rotation.z*=1-settle;rig.rightArm.rotation.z*=1-settle;
    player.position.y*=1-settle;
    player.rotation.x*=1-settle;
    player.rotation.z*=1-settle;
  }
}
function enterOutside(){enterSkyDeck()}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU FALL BACK')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;updateHud()}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

/* Interactive desktop interface for the three in-world monitors. */
const desktop=document.createElement('div');
desktop.id='desktopUI';
desktop.innerHTML=`
<style>
#desktopUI{position:absolute;inset:0;z-index:20;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,12,.78);font-family:Arial,sans-serif;color:#eef4f6;touch-action:pan-y}
#desktopUI.open{display:flex}
#desktopPanel{width:min(560px,94vw);max-height:84vh;overflow:auto;background:linear-gradient(145deg,#18252d,#0b1218);border:1px solid #66808b;border-radius:14px;box-shadow:0 20px 70px #000c;padding:20px;text-align:left}
#desktopTop{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff24;padding-bottom:12px}
#desktopTop h2{font-size:19px;letter-spacing:2px;margin:0;color:#d5e9ed}
#desktopClose{background:#344751;color:white;border:1px solid #8299a2;border-radius:8px;padding:9px 13px;font-weight:bold}
#desktopTabs{display:flex;gap:7px;margin:14px 0;flex-wrap:wrap}
#desktopTabs button,.desktopAction{background:#243943;border:1px solid #52707b;color:#e6f2f4;border-radius:8px;padding:10px 12px;font-weight:bold}
#desktopTabs button.active{background:#416a72;border-color:#9bc4c9}
#desktopContent{font-size:14px;line-height:1.5;color:#d1dcdf}
.desktopCard{background:#ffffff0b;border:1px solid #ffffff20;border-radius:10px;padding:13px;margin:10px 0}
.desktopRow{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
.desktopRow strong{color:#fff}
#desktopContent input[type=range]{width:100%;accent-color:#78bdc4}
#desktopContent label{display:block;margin:14px 0 5px;color:#e3eef0}
.desktopAction:disabled{opacity:.4}
.desktopHint{font-size:11px;color:#9fb4bb;margin-top:12px}
</style>
<div id="desktopPanel">
 <div id="desktopTop"><h2 id="desktopTitle">SQUADWATCH DESKTOP</h2><button id="desktopClose">CLOSE ✕</button></div>
 <div id="desktopTabs"><button data-tab="0">SHOP</button><button data-tab="1">MY UNIVERSE</button><button data-tab="2">SETTINGS</button></div>
 <div id="desktopContent"></div>
</div>`;
document.getElementById('gameRoot').appendChild(desktop);
const desktopContent=desktop.querySelector('#desktopContent');
let desktopTab=0;
const ownedItems=[];
const shopCatalog=[
{name:'Field Jacket',price:35,description:'A rugged outfit for the road.',category:'Gear'},
{name:'Explorer Boots',price:25,description:'Built for long journeys.',category:'Gear'},
{name:'Silver Emblem',price:50,description:'A new look for your gear.',category:'Gear'},
{name:'Luxury Gaming Chair',price:120,description:'A premium padded chair for your setup.',category:'Chairs',kind:'chair'},
{name:'Red Racing Chair',price:95,description:'A bold racing-style seat.',category:'Chairs',kind:'chair'},
{name:'Gold Executive Chair',price:160,description:'A high-end executive chair.',category:'Chairs',kind:'chair'},
{name:'Modern Sofa',price:140,description:'A comfortable sofa for your home base.',category:'Furniture',kind:'sofa'},
{name:'Coffee Table',price:65,description:'A stylish table for your room.',category:'Furniture',kind:'table'},
{name:'Designer Floor Lamp',price:55,description:'Warm lighting for your space.',category:'Furniture',kind:'lamp'},
{name:'Indoor Plant',price:40,description:'Add a little greenery to the room.',category:'Furniture',kind:'plant'},
{name:'Friendly Dog',price:180,description:'A loyal companion for your base.',category:'Pets',kind:'dog'},
{name:'Playful Cat',price:150,description:'A curious companion for your room.',category:'Pets',kind:'cat'},
{name:'Pet Rabbit',price:110,description:'A small, fluffy friend for your room.',category:'Pets',kind:'rabbit'},
{name:'Cozy Bedroom Bed',price:190,description:'A comfortable bed you can lie down on.',category:'Furniture',kind:'bed'}
];
let shopCategory='All';
const stationLevels={weapon:0,gear:0,pet:0};
let craftedItems=[];
const stationInfo={
 weapon:{title:'WEAPON FORGE',subtitle:'Tune your weapons before leaving the homebase.',label:'Weapon damage',cost:40,levelKey:'weapon',detail:'Each upgrade increases your weapon damage.'},
 gear:{title:'GEAR ARMOR',subtitle:'Reinforce your armor and improve survivability.',label:'Armor rating',cost:35,levelKey:'gear',detail:'Each upgrade improves your protection.'},
 pet:{title:'COMPANION POD',subtitle:'Train your companion and improve its abilities.',label:'Companion training',cost:50,levelKey:'pet',detail:'Each upgrade improves your pet companion.'}
};
function placePurchasedItem(item){
if(!item.kind)return;
const g=new THREE.Group();
const fabric=new THREE.MeshStandardMaterial({color:item.name.includes('Red')?0x9e2929:item.name.includes('Gold')?0xb08a43:0x344c58,roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:0x252b30,metalness:.45,roughness:.45});
const wood=new THREE.MeshStandardMaterial({color:0x765137,roughness:.8});
const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
if(item.kind==='chair'){add(new THREE.BoxGeometry(.95,.18,.88),fabric,0,.75,0);add(new THREE.BoxGeometry(.95,1.15,.18),fabric,0,1.35,.36);for(const x of [-.48,.48])add(new THREE.BoxGeometry(.12,.12,.65),dark,x,.88,0);add(new THREE.CylinderGeometry(.07,.09,.58,12),dark,0,.36,0);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.BoxGeometry(.55,.07,.1),dark,Math.cos(a)*.25,.08,Math.sin(a)*.25)}}
else if(item.kind==='sofa'){add(new THREE.BoxGeometry(2.1,.48,.85),fabric,0,.48,0);add(new THREE.BoxGeometry(2.1,.85,.2),fabric,0,.95,.33);for(const x of [-.95,.95])add(new THREE.BoxGeometry(.22,.65,.85),fabric,x,.7,0)}
else if(item.kind==='table'){add(new THREE.BoxGeometry(1.5,.13,.85),wood,0,.65,0);for(const x of [-.62,.62])for(const z of [-.3,.3])add(new THREE.BoxGeometry(.1,.62,.1),dark,x,.31,z)}
else if(item.kind==='lamp'){add(new THREE.CylinderGeometry(.22,.28,.08,16),dark,0,.05,0);add(new THREE.CylinderGeometry(.035,.045,1.45,12),dark,0,.78,0);add(new THREE.ConeGeometry(.3,.35,16),new THREE.MeshStandardMaterial({color:0xd6b778,emissive:0x6b4a18}),0,1.62,0)}
else if(item.kind==='plant'){add(new THREE.CylinderGeometry(.28,.22,.38,12),wood,0,.19,0);for(let i=0;i<6;i++){const leaf=add(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x36784a}),Math.sin(i)*.2,.55+Math.cos(i*2)*.18,Math.cos(i)*.2);leaf.scale.set(.65,1.8,.65)}}
else if(item.kind==='bed'){add(new THREE.BoxGeometry(2.2,.35,3.1),wood,0,.48,0);add(new THREE.BoxGeometry(2.25,.22,3.15),fabric,0,.72,0);add(new THREE.BoxGeometry(2.2,.85,.18),wood,0,1.02,1.48);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),-.48,.88,-.95);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),.48,.88,-.95)}
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'?.24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>COINS: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' COINS')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);showDesktop(0)}));
  }else if(tab===1){
    desktopContent.innerHTML='<div class="desktopCard"><strong>MY UNIVERSE</strong><p>Your personal space between adventures.</p><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Coins collected</span><strong>'+coins+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div><div class="desktopCard"><strong>HOME BASE</strong><p>Your refuge is your starting point. Explore outside to discover more of your universe.</p></div>';
  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow"><span>Field kit</span><strong>60 COINS</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 COINS</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='SQUADWATCH / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow"><span>'+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' COINS</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' COINS</button></div><div class="desktopHint">Earn coins outside by defeating enemies. Upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH COINS');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});

let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(started){gameTime+=dt;if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else movePerson(player,dt);updateEnemies(dt);updateShots(dt);if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-5.85,5.85);desired.z=THREE.MathUtils.clamp(desired.z,-7.85,7.85);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,.14);
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.85,5.85);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-7.85,7.85);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35,-Math.cos(yaw)*2));camera.lookAt(look);renderer.render(scene,camera)}
buildHouse();gameRoot.classList.add('prestart');controls.classList.remove('hidden');objective.textContent='';camera.position.set(0,3.0,8.2);camera.lookAt(0,1.2,1.2);
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const nearDoor=player.position.distanceTo(new THREE.Vector3(0,0,-7.35))<2.15;
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?'USE '+item.name:(nearDoor?'LEAVE HOUSE':'GO TO DOOR'));
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x,rest.kind==='bed'?.43:.12,rest.position.z);player.rotation.y=rest.rotation;getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?'You are resting on the bed. Press GET UP when you are ready.':'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?'YOU LIE DOWN':'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station){showStation(item.station);playUiTone(680)}else toastMsg(item.message);return}
  if(player.position.distanceTo(new THREE.Vector3(0,0,-8.35))<2.15){enterOutside();return}
  toastMsg('Walk up to the object to use it, or head to the doorway to leave.');
}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let monitorDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(seated&&!outside&&e.target===renderer.domElement)monitorDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!monitorDown)return;const dx=e.clientX-monitorDown.x,dy=e.clientY-monitorDown.y;monitorDown=null;
  if(Math.hypot(dx,dy)>9||!seated||outside||desktop.classList.contains('open'))return;
  const rect=renderer.domElement.getBoundingClientRect();monitorPointer.x=((e.clientX-rect.left)/rect.width)*2-1;monitorPointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  monitorRaycaster.setFromCamera(monitorPointer,camera);const hit=monitorRaycaster.intersectObjects(monitorScreens,false)[0];
  if(hit){playUiTone();showDesktop(hit.object.userData.monitorIndex)}
});
// Camera dragging is tracked independently from the attack and movement controls.
let cameraPointer=null,lastTouch=null;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.target!==renderer.domElement||e.clientX<=innerWidth*.35)return;
  cameraPointer=e.pointerId;
  lastTouch={x:e.clientX,y:e.clientY};
  try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(cameraPointer!==e.pointerId||!lastTouch)return;
  const dx=e.clientX-lastTouch.x;
  yaw=THREE.MathUtils.euclideanModulo(yaw-dx*.004*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;
  lastTouch={x:e.clientX,y:e.clientY};
  e.preventDefault();
});
function endCameraDrag(e){
  if(cameraPointer!==null&&(e.pointerId===undefined||e.pointerId===cameraPointer)){
    cameraPointer=null;
    lastTouch=null;
  }
}
renderer.domElement.addEventListener('pointerup',endCameraDrag);
renderer.domElement.addEventListener('pointercancel',endCameraDrag);
renderer.domElement.addEventListener('lostpointercapture',endCameraDrag);
window.addEventListener('blur',()=>{
  endCameraDrag({});
  attackHeld=false;
  resetStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);