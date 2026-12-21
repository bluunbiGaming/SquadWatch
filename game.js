import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host=document.getElementById('scene'),stats=document.getElementById('stats'),objective=document.getElementById('objective');
const controls=document.getElementById('controls'),gameRoot=document.getElementById('gameRoot');
const cameraStickArea=document.getElementById('cameraStickArea'),cameraStick=document.getElementById('cameraStick');
const actionBtn=document.getElementById('action'),getUpBtn=document.getElementById('getUp'),attackBtn=document.getElementById('attack'),stickArea=document.getElementById('stickArea'),stick=document.getElementById('stick'),toast=document.getElementById('toast');
const phoneButton=document.getElementById('phoneButton'),phonePanel=document.getElementById('phonePanel');
const worldSelector=document.getElementById('worldSelector');
let sfxStepTimer=0,npcMemories={};try{npcMemories=JSON.parse(localStorage.getItem('bluunbi_npc_memories')||'{}')||{}}catch(_){npcMemories={}}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,150);
const cameraBlockerRaycaster=new THREE.Raycaster();
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xeaf5ff,0x4a5260,1.25));
const moon=new THREE.DirectionalLight(0xffe0bd,2.45);moon.position.set(-8,16,-5);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);moon.shadow.camera.left=-34;moon.shadow.camera.right=34;moon.shadow.camera.top=28;moon.shadow.camera.bottom=-28;moon.shadow.camera.near=.5;moon.shadow.camera.far=75;moon.shadow.bias=-.00018;moon.shadow.normalBias=.025;scene.add(moon);
const roomFillLight=new THREE.PointLight(0xb9eaff,1.35,34,1.8);roomFillLight.position.set(0,7.1,1);scene.add(roomFillLight);
const warmRoomLight=new THREE.PointLight(0xffd1a1,.8,22,1.8);warmRoomLight.position.set(-9,5.4,9);scene.add(warmRoomLight);
const coolRoomLight=new THREE.PointLight(0x86dfff,1.05,24,1.8);coolRoomLight.position.set(9,5.8,9);scene.add(coolRoomLight);
const fireLight=new THREE.PointLight(0xff9a55,2.4,10);fireLight.position.set(-4,1.5,-3);scene.add(fireLight);
const mats={stone:new THREE.MeshStandardMaterial({color:0x77746d,roughness:.92}),darkStone:new THREE.MeshStandardMaterial({color:0x373b3d,roughness:.92}),wood:new THREE.MeshStandardMaterial({color:0x59402f,roughness:.82}),floor:new THREE.MeshStandardMaterial({color:0x777064,roughness:.95}),iron:new THREE.MeshStandardMaterial({color:0x343b40,metalness:.65,roughness:.38}),flame:new THREE.MeshStandardMaterial({color:0xff7a25,emissive:0xff4a0b,emissiveIntensity:2}),cloth:new THREE.MeshStandardMaterial({color:0x293b43,roughness:1}),skin:new THREE.MeshStandardMaterial({color:0xb68b6a,roughness:.9}),enemy:new THREE.MeshStandardMaterial({color:0x4c2927,roughness:1}),gold:new THREE.MeshStandardMaterial({color:0x9c7946,metalness:.6,roughness:.45})};
function box(w,h,d,mat,x,y,z,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}
function cylinder(rt,rb,h,mat,x,y,z,seg=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function sphere(r,mat,x,y,z){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),mat);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function makePerson(shirtColor=0x8d292b){
  const g=new THREE.Group();
  const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const skin=mat(0x87543a),skinLight=mat(0xa66b4d),shirt=mat(shirtColor,.78),pants=mat(0x20252b,.9),shoe=mat(0x111316,.48,.12),cap=mat(0x101316,.72),capText=mat(0xe6e5df),gold=mat(0xf2c21c,.55),glass=mat(0x111820,.2,.3),white=mat(0xd8e2e8,.25),hair=mat(0x171311),beard=mat(0x211814);
  const fabricSeam=mat(0xb8a89a,.92),darkFabric=mat(0x171d23,.88),rubber=mat(0x090c10,.95);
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
  // Tailored clothing details: collar, sleeve cuffs, jacket seams, belt and pockets.
  part(new THREE.TorusGeometry(.19,.035,8,24),darkFabric,0,1.48,0);
  for(const x of [-.43,.43]){const cuff=part(new THREE.CylinderGeometry(.085,.09,.075,10),darkFabric,x*.83,.94,0);cuff.rotation.z=x<0?.12:-.12;}
  part(new THREE.BoxGeometry(.48,.055,.37),darkFabric,0,.82,0);
  for(const x of [-.19,.19]){part(new THREE.BoxGeometry(.13,.19,.035),fabricSeam,x,1.05,-.315);part(new THREE.BoxGeometry(.12,.035,.025),darkFabric,x,1.14,-.34);}
  part(new THREE.BoxGeometry(.7,.045,.38),darkFabric,0,.79,0);
  for(const x of [-.17,.17])part(new THREE.BoxGeometry(.018,.06,.02),gold,x,.79,-.205);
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
  // Ear and jaw definition plus layered cap construction.
  part(new THREE.SphereGeometry(.12,12,10),skin,0,1.72,-.02);
  part(new THREE.TorusGeometry(.19,.018,6,24),beard,0,1.76,-.14);
  // Black baseball cap, crown, curved brim and front lettering
  part(new THREE.SphereGeometry(.255,20,12,0,Math.PI*2,0,Math.PI*.52),cap,0,2.12,.015);
  part(new THREE.BoxGeometry(.49,.045,.31),cap,0,2.08,-.09);
  part(new THREE.BoxGeometry(.25,.045,.012),capText,0,2.16,-.242);
  // small light lettering mark to evoke the Hartford cap
  part(new THREE.BoxGeometry(.17,.018,.012),capText,0,2.18,-.249);
  g.userData={mascot:true,leftLeg,rightLeg,leftArm,rightArm,walkPhase:0};
  scene.add(g);return g;
}
const player=makePerson(0x293a42);player.position.set(0,.12,5.0);player.rotation.y=0;player.visible=false;
let yaw=0,moveX=0,moveY=0,cameraMoveX=0,cameraMoveY=0,cameraPitch=0,started=false,outside=false,attackHeld=false,coins=0,ram=0,kills=0,health=100,energy=100,ammo=30,maxAmmo=30,reloadUntil=0,lastShot=0,fireTime=0,gameTime=0;
const playerVelocity=new THREE.Vector3();
let worldBuilt=false;
let homeLevel=1,playerLevel=1,playerXp=0,relationshipPoints=0,relationshipLevel=0,partnerType='',partnerFigure=null;
const playerLevelCeiling=165;
let scrap=0,bikeBuild={frame:false,engine:false,wheels:false},dirtbikeRig=null,bikeVisualParts={};
const maxEnergy=100;
const enemies=[],projectiles=[];const monitorScreens=[];let moveSpeedMultiplier=1,cameraSensitivity=1,audioVolume=.65,audioContext=null;let doorTarget=new THREE.Vector3(0,0,-7.5);
const roomInteractables=[];
const dayCycleWindows=[];let dayClockHours=8,lastDisplayedMinute=-1;
let bikeUnlockSign=null,bikeUnlockTexture=null,bikeUnlockCtx=null;
const restFurniture=[];
let transporterPulseLight=null,transporterPulseMaterials=[],updateLivingWorldPreview=()=>{},updateWorkshopVent=()=>{};
function addRoomInteractable(name,x,z,message,radius=2.15,station=null){roomInteractables.push({name,position:new THREE.Vector3(x,0,z),message,radius,station});}
function registerRestFurniture(name,kind,position,rotation=0){
  restFurniture.push({name,kind,position:new THREE.Vector3(position.x,0,position.z),rotation,radius:2.25});
}
function clearWorld(){while(scene.children.length){const o=scene.children[scene.children.length-1];scene.remove(o)}}
function buildHouse(){
  const homeStart=scene.children.length;
  // Bright white, high-gloss automotive-showroom finish for the home base.
  const garageWall=new THREE.MeshStandardMaterial({color:0xf1f3f5,metalness:.12,roughness:.42});
  const garageCeiling=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.08,roughness:.34});
  const garageFloor=new THREE.MeshStandardMaterial({color:0xdfe4e8,metalness:.2,roughness:.28});
  const interiorTrim=new THREE.MeshStandardMaterial({color:0x64727d,metalness:.72,roughness:.28});
  const floorInlay=new THREE.MeshStandardMaterial({color:0xb6c2ca,metalness:.32,roughness:.34});
  const wallPanel=new THREE.MeshStandardMaterial({color:0xe3e8eb,metalness:.12,roughness:.52});
  // Floating cloud foundation beneath the entire home, visible from the sky terrace.
  const foundationCloud=new THREE.MeshStandardMaterial({color:0xeaf6fc,roughness:1});
  const foundationShade=new THREE.MeshStandardMaterial({color:0xb8d8e9,roughness:1});
  box(34,1.6,38,foundationShade,0,-1.35,0);
  for(let i=0;i<30;i++){const a=i*2.399,rad=10.8+(i%4)*.85;const puff=sphere(1,i%4===0?foundationShade:foundationCloud,Math.cos(a)*rad,-2.05-(i%3)*.35,Math.sin(a)*rad);puff.scale.set(1.8+(i%3)*.35,.78+(i%2)*.18,1.7+(i%4)*.2)}
  // stone chamber and flagstone floor
  box(32,.5,36,garageFloor,0,-.28,0);box(32,9,.5,garageWall,0,4.25,-18);
  // Luxury showroom finish: brushed-metal skirting, inset floor lanes and wall panel rhythm.
  box(31.5,.12,.16,interiorTrim,0,.02,-17.68);box(.16,.12,35.5,interiorTrim,-15.68,.02,0);box(.16,.12,35.5,interiorTrim,15.68,.02,0);
  for(let x=-12;x<=12;x+=4){box(.035,.012,34,floorInlay,x,-.018,0,false);box(3.6,.035,.045,interiorTrim,x,7.95,-17.68,false);}
  for(let z=-14;z<=14;z+=4){box(.045,5.8,.055,interiorTrim,-15.68,4.1,z,false);box(.045,5.8,.055,interiorTrim,15.68,4.1,z,false);}
  for(let x=-12;x<=12;x+=6){const panel=box(5.6,3.2,.045,wallPanel,x,4.8,-17.7,false);panel.material=wallPanel;}
  // Solid left wall. The right wall has a wide opening into the new range wing.
  box(.5,9,36,garageWall,-16,4.25,0);
  box(.5,9,24,garageWall,16,4.25,-6);
  box(.5,9,4,garageWall,16,4.25,16);
  // A short side hallway extends from the upper-right corner of the home base.
  // It shares the same floor height and ceiling style so it feels like one building.
  box(14,.5,8,garageFloor,23,-.28,10);
  box(14,1.6,8,foundationShade,23,-1.35,10);
  box(14,9,.5,garageWall,23,4.25,6);
  box(14,9,.5,garageWall,23,4.25,14);
  box(.5,9,8,garageWall,30,4.25,10);
  box(14,.45,8,garageCeiling,23,8.6,10);
  // Laboratory-style trim and lighting guide the player down the range.
  const rangeTrim=new THREE.MeshStandardMaterial({color:0x53616d,metalness:.82,roughness:.24});
  const rangeGlow=new THREE.MeshStandardMaterial({color:0x8ceaff,emissive:0x3abce8,emissiveIntensity:1.5,metalness:.2,roughness:.22});
  for(const z of [6.45,13.55]){
    box(13.7,.08,.12,rangeTrim,23,8.27,z);
    box(13.2,.045,.055,rangeGlow,23,8.22,z);
  }
  for(const x of [19,24,28]){
    box(.16,.05,6.8,rangeTrim,x,8.3,10);
    box(.08,.045,6.4,rangeGlow,x,8.25,10);
    const rangeLamp=new THREE.PointLight(0x8bdfff,1.15,8);rangeLamp.position.set(x,7.9,10);scene.add(rangeLamp);
  }
  // Non-functional practice targets for the first shooting-range visual prototype.
  const targetFrame=new THREE.MeshStandardMaterial({color:0x202a32,metalness:.72,roughness:.3});
  const targetWhite=new THREE.MeshStandardMaterial({color:0xe7edf0,roughness:.58});
  const targetRed=new THREE.MeshStandardMaterial({color:0xb52d38,roughness:.48});
  const targetGold=new THREE.MeshStandardMaterial({color:0xd8b35c,metalness:.55,roughness:.3});
  for(const z of [8,10,12]){
    box(.18,2.7,1.45,targetFrame,29.05,1.75,z);
    box(.07,2.45,1.2,targetWhite,28.92,1.75,z);
    for(const [radius,material] of [[.48,targetRed],[.31,targetWhite],[.15,targetRed]]){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.055,8,32),material);
      ring.rotation.y=Math.PI/2;ring.position.set(28.86,2.0,z);scene.add(ring);
    }
    const center=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),targetGold);
    center.position.set(28.82,2,z);scene.add(center);
    box(.22,.16,1.7,targetFrame,28.9,.32,z);
  }
  // Range nameplate at the entrance, facing players arriving from the main room.
  // Rustic western-style wooden sign. The range remains in the back-right wing.
  const rangeSignWood=new THREE.MeshStandardMaterial({color:0x563321,roughness:.88,metalness:.04});
  const rangeSignBoard=new THREE.Mesh(new THREE.BoxGeometry(5.0,1.38,.18),rangeSignWood);rangeSignBoard.position.set(18.1,5.4,10);rangeSignBoard.rotation.y=-Math.PI/2;rangeSignBoard.castShadow=true;rangeSignBoard.receiveShadow=true;scene.add(rangeSignBoard);
  const rangeSignCanvas=document.createElement('canvas');rangeSignCanvas.width=1024;rangeSignCanvas.height=256;
  const rangeSignCtx=rangeSignCanvas.getContext('2d');
  const woodWash=rangeSignCtx.createLinearGradient(0,0,0,256);woodWash.addColorStop(0,'#8a5838');woodWash.addColorStop(.5,'#70432d');woodWash.addColorStop(1,'#4a2a1e');
  rangeSignCtx.fillStyle=woodWash;rangeSignCtx.fillRect(0,0,1024,256);
  for(let y=22;y<256;y+=34){rangeSignCtx.strokeStyle='rgba(35,15,8,.28)';rangeSignCtx.lineWidth=3;rangeSignCtx.beginPath();rangeSignCtx.moveTo(18,y);rangeSignCtx.bezierCurveTo(260,y-8,680,y+8,1006,y-3);rangeSignCtx.stroke()}
  rangeSignCtx.strokeStyle='#d2a36b';rangeSignCtx.lineWidth=13;rangeSignCtx.strokeRect(12,12,1000,232);
  rangeSignCtx.strokeStyle='#2d1711';rangeSignCtx.lineWidth=5;rangeSignCtx.strokeRect(31,31,962,194);
  rangeSignCtx.textAlign='center';rangeSignCtx.textBaseline='middle';rangeSignCtx.fillStyle='#f2d7b2';rangeSignCtx.font='bold 34px Georgia';rangeSignCtx.fillText('★',75,128);rangeSignCtx.fillText('★',949,128);
  rangeSignCtx.fillStyle='#a9141b';rangeSignCtx.shadowColor='#260708';rangeSignCtx.shadowBlur=3;rangeSignCtx.font='900 76px Georgia';
  rangeSignCtx.fillText('SHOOTING RANGE',512,130,820);rangeSignCtx.shadowBlur=0;
  const rangeSignTexture=new THREE.CanvasTexture(rangeSignCanvas);rangeSignTexture.colorSpace=THREE.SRGBColorSpace;
  const rangeSign=new THREE.Mesh(new THREE.PlaneGeometry(4.78,1.2),new THREE.MeshBasicMaterial({map:rangeSignTexture,side:THREE.DoubleSide,toneMapped:false}));
  rangeSign.position.set(17.99,5.4,10);rangeSign.rotation.y=-Math.PI/2;scene.add(rangeSign);

  // Full-width locked western-style security gate across the shooting-range entrance.
  shootingRangeGate=new THREE.Group();shootingRangeGate.position.set(16.15,0,10);scene.add(shootingRangeGate);
  const gateMetal=new THREE.MeshStandardMaterial({color:0x20252b,metalness:.82,roughness:.3});
  const gateRed=new THREE.MeshStandardMaterial({color:0x8f2521,metalness:.48,roughness:.34,emissive:0x280505});
  const gateGlow=new THREE.MeshStandardMaterial({color:0xffc46b,emissive:0x7d3108,emissiveIntensity:1.2,metalness:.45,roughness:.25});
  for(const z of [-3.55,3.55]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.24,3.5,.22),gateMetal);rail.position.set(0,1.75,z);shootingRangeGate.add(rail)}
  for(let z=-3.25;z<=3.26;z+=.5){const bar=new THREE.Mesh(new THREE.BoxGeometry(.13,3.25,.13),gateMetal);bar.position.set(0,1.62,z);bar.castShadow=true;shootingRangeGate.add(bar);const cap=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),gateGlow);cap.position.set(0,3.32,z);shootingRangeGate.add(cap)}
  const gateTop=new THREE.Mesh(new THREE.BoxGeometry(.2,.22,7.2),gateRed);gateTop.position.set(0,3.43,0);shootingRangeGate.add(gateTop);
  const gateBadge=new THREE.Mesh(new THREE.BoxGeometry(.25,.72,1.5),gateRed);gateBadge.position.set(0,2.55,0);shootingRangeGate.add(gateBadge);
  const gateBadgeText=document.createElement('canvas');gateBadgeText.width=512;gateBadgeText.height=256;const gateCtx=gateBadgeText.getContext('2d');gateCtx.fillStyle='#52130f';gateCtx.fillRect(0,0,512,256);gateCtx.fillStyle='#ffd28c';gateCtx.font='bold 54px Georgia';gateCtx.textAlign='center';gateCtx.textBaseline='middle';gateCtx.fillText('LEVEL 80',256,128);
  const gateTextMesh=new THREE.Mesh(new THREE.PlaneGeometry(1.35,.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gateBadgeText),toneMapped:false,side:THREE.DoubleSide}));gateTextMesh.position.set(-.14,2.55,0);gateTextMesh.rotation.y=-Math.PI/2;shootingRangeGate.add(gateTextMesh);
  shootingRangeUnlocked=false;

  // Futuristic laboratory ceiling: smooth white acoustic panels, metal seams,
  // recessed LED strips and flush ventilation panels. No timber beams or boards.
  box(32,9,.5,garageCeiling,0,4.25,18);
  const labCeilingPanel=new THREE.MeshStandardMaterial({color:0xf4f7f9,metalness:.28,roughness:.3});
  const labCeilingMetal=new THREE.MeshStandardMaterial({color:0x65717a,metalness:.82,roughness:.24});
  const labCeilingLight=new THREE.MeshStandardMaterial({color:0xe7fbff,emissive:0xb9efff,emissiveIntensity:1.8,metalness:.08,roughness:.2});
  const labVent=new THREE.MeshStandardMaterial({color:0x303b43,metalness:.72,roughness:.38});
  box(32,.45,36,labCeilingPanel,0,8.6,0);
  // Fine metallic panel seams create a clean modular laboratory ceiling grid.
  for(let x=-14;x<=14;x+=4)box(.045,.035,35.8,labCeilingMetal,x,8.355,0);
  for(let z=-16;z<=16;z+=4)box(31.8,.035,.045,labCeilingMetal,0,8.355,z);
  // Recessed, bright linear laboratory lighting.
  for(const x of [-10,-3,3,10]){
    box(.16,.055,29,labCeilingMetal,x,8.31,0);
    box(.09,.045,27.5,labCeilingLight,x,8.27,0);
  }
  for(const z of [-12,-4,4,12]){
    box(23,.055,.16,labCeilingMetal,0,8.31,z);
    box(21.5,.045,.09,labCeilingLight,0,8.27,z);
  }
  // Flush air-return grilles at the ceiling edges.
  for(const x of [-13,13])for(const z of [-14,14]){
    box(2.1,.07,1.35,labVent,x,8.29,z);
    for(let k=0;k<5;k++)box(1.8,.035,.045,labCeilingMetal,x,8.245,z-.48+k*.24);
  }
  // Front wall: the entrance door is precisely centered at x=0; the remaining left window stays.
  const frontGlass=new THREE.MeshPhysicalMaterial({color:0xdaf2fa,metalness:.05,roughness:.1,transmission:.28,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide});
  const frontFrame=new THREE.MeshStandardMaterial({color:0xe9edf0,metalness:.9,roughness:.18});
  for(const side of [-1,1]){
    const cx=side*10.8,ww=3.8,wh=4.35,bottom=1.08,top=bottom+wh;
    box(2.9,7,.5,garageWall,side*14.55,3.25,-18);
    box(2.4,7,.5,garageWall,side*7.7,3.25,-18);
    if(side===1){
      box(ww,wh,.5,garageWall,cx,bottom+wh/2,-18);
    }else{
      box(ww,1.57,.5,garageWall,cx,6.215,-18);
      box(ww,bottom,.5,garageWall,cx,bottom/2,-18);
      const pane=new THREE.Mesh(new THREE.PlaneGeometry(ww,wh),frontGlass);pane.position.set(cx,bottom+wh/2,-17.735);scene.add(pane);
      for(const x of [cx-ww/2-.1,cx+ww/2+.1])box(.2,wh+.35,.22,frontFrame,x,bottom+wh/2,-17.72);
      box(ww+.4,.2,.22,frontFrame,cx,bottom-.05,-17.72);
      box(ww+.4,.2,.22,frontFrame,cx,top+.05,-17.72);
    }
  }
  box(13,2,.5,garageWall,0,6,-18);
  // Centered entrance door and architectural surround.
  const doorFrameMat=new THREE.MeshStandardMaterial({color:0xc9d6df,metalness:.88,roughness:.2});
  const doorPanelMat=new THREE.MeshPhysicalMaterial({color:0x142735,metalness:.68,roughness:.22,transmission:.12,transparent:true,opacity:.94});
  box(3.65,6.15,.28,doorFrameMat,0,3.075,-17.68);
  box(3.25,5.75,.18,doorPanelMat,0,2.875,-17.48);
  box(.07,5.48,.08,frontFrame,0,2.875,-17.36);
  for(const x of [-1.55,1.55])box(.1,5.8,.12,frontFrame,x,2.875,-17.34);
  const doorHandle=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),new THREE.MeshStandardMaterial({color:0xe4bd70,metalness:.9,roughness:.18}));
  doorHandle.position.set(1.28,2.9,-17.34);scene.add(doorHandle);
  // The bedroom bed has been removed to open up the home-base floor space.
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
  // Geek-desk accessories: removable storage, memory modules, discs and a handheld GPS.
  const gadgetDark=new THREE.MeshStandardMaterial({color:0x101820,metalness:.72,roughness:.28});
  const gadgetMetal=new THREE.MeshStandardMaterial({color:0x77838c,metalness:.88,roughness:.22});
  const gadgetBlue=new THREE.MeshStandardMaterial({color:0x176b91,metalness:.52,roughness:.26});
  const gadgetGold=new THREE.MeshStandardMaterial({color:0xd8b65f,metalness:.86,roughness:.2});
  const gadgetLabel=new THREE.MeshBasicMaterial({color:0x8ceaff});
  function deskGadget(geometry,material,x,y,z,rx=0,ry=0,rz=0){
    const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
  }
  // Two external hard drives with status lights and USB ports.
  for(const [x,z] of [[-2.02,1.78],[-1.42,2.58]]){
    deskGadget(new THREE.BoxGeometry(.66,.12,.42),gadgetDark,x,1.39,z);
    deskGadget(new THREE.BoxGeometry(.52,.012,.018),gadgetMetal,x,1.455,z-.12);
    deskGadget(new THREE.BoxGeometry(.07,.018,.025),gadgetBlue,x+.22,1.46,z+.15);
    deskGadget(new THREE.BoxGeometry(.045,.018,.018),gadgetLabel,x-.22,1.46,z+.15);
  }
  // Three loose USB flash drives with metallic connectors.
  for(const [x,z,rot] of [[-.92,1.78,-.12],[-.48,2.62,.18],[.92,1.78,-.2]]){
    deskGadget(new THREE.BoxGeometry(.32,.075,.12),gadgetBlue,x,1.405,z,0,rot,0);
    deskGadget(new THREE.BoxGeometry(.105,.045,.085),gadgetMetal,x+.205*Math.cos(rot),1.405,z-.205*Math.sin(rot),0,rot,0);
    deskGadget(new THREE.BoxGeometry(.08,.012,.025),gadgetGold,x-.07,1.448,z,0,rot,0);
  }
  // Two exposed RAM sticks, with gold contacts and individual memory chips.
  for(const [x,z,angle] of [[.45,1.78,-.1],[1.05,2.62,.12]]){
    const ramStick=deskGadget(new THREE.BoxGeometry(.78,.045,.13),gadgetDark,x,1.39,z,0,angle,0);
    for(let n=0;n<6;n++)deskGadget(new THREE.BoxGeometry(.075,.035,.075),gadgetMetal,x-.27+n*.108,1.43,z,0,angle,0);
    for(let n=0;n<8;n++)deskGadget(new THREE.BoxGeometry(.055,.012,.035),gadgetGold,x-.31+n*.088,1.365,z+.055,0,angle,0);
  }
  // Two optical discs, slightly offset so their reflective faces catch the room lighting.
  for(const [x,z,tilt] of [[1.78,1.82,.05],[2.0,2.48,-.08]]){
    deskGadget(new THREE.CylinderGeometry(.34,.34,.025,48),gadgetMetal,x,1.37,z,tilt,0,0);
    deskGadget(new THREE.CylinderGeometry(.105,.105,.03,24),gadgetDark,x,1.388,z,tilt,0,0);
    deskGadget(new THREE.CylinderGeometry(.055,.055,.032,20),gadgetGold,x,1.39,z,tilt,0,0);
  }
  // A compact handheld GPS receiver with screen, buttons and antenna.
  deskGadget(new THREE.BoxGeometry(.34,.14,.48),gadgetDark,-2.02,1.405,2.55,-.12,.18,0);
  deskGadget(new THREE.BoxGeometry(.25,.012,.24),gadgetBlue,-2.02,1.482,2.54,-.12,.18,0);
  deskGadget(new THREE.BoxGeometry(.07,.025,.07),gadgetGold,-2.02,1.49,2.31);
  // Three full-size network modems/routers sit on the floor beneath the desk.
  const modemGlow=new THREE.MeshStandardMaterial({color:0x43d9ff,emissive:0x087da6,emissiveIntensity:1.5,metalness:.35,roughness:.25});
  const modemPositions=[-1.25,0,1.25];
  for(let i=0;i<3;i++){
    const mx=modemPositions[i],mz=2.15;
    deskGadget(new THREE.BoxGeometry(.82,.48,.68),gadgetDark,mx,.28,mz);
    deskGadget(new THREE.BoxGeometry(.76,.035,.62),gadgetMetal,mx,.535,mz);
    deskGadget(new THREE.BoxGeometry(.62,.025,.035),modemGlow,mx,.56,mz-.25);
    for(let led=0;led<4;led++)deskGadget(new THREE.BoxGeometry(.045,.025,.025),led%2?gadgetGold:modemGlow,mx-.22+led*.14,.56,mz+.2);
    for(const side of [-1,1]){
      const antenna=deskGadget(new THREE.CylinderGeometry(.025,.035,.62,8),gadgetDark,mx+side*.3,.78,mz+.22);
      antenna.rotation.z=side*.12;
    }
    // Rear Ethernet sockets and tiny activity lights.
    for(let port=0;port<4;port++){
      deskGadget(new THREE.BoxGeometry(.105,.075,.025),gadgetMetal,mx-.22+port*.145,.31,mz-.35);
      deskGadget(new THREE.BoxGeometry(.035,.018,.018),modemGlow,mx-.22+port*.145,.39,mz-.37);
    }
  }
  // Three thick, visibly hanging network leads run from each monitor down to its modem.
  const cableMaterials=[
    new THREE.MeshStandardMaterial({color:0x101820,roughness:.68}),
    new THREE.MeshStandardMaterial({color:0x167eaa,roughness:.48}),
    new THREE.MeshStandardMaterial({color:0x9b8050,metalness:.55,roughness:.4})
  ];
  for(let i=0;i<3;i++){
    const sx=[-1.68,0,1.68][i],endX=modemPositions[i];
    const points=[
      new THREE.Vector3(sx,1.72,1.58),
      new THREE.Vector3(sx+.12,1.42,1.52),
      new THREE.Vector3(sx+.18,.92,1.62),
      new THREE.Vector3((sx+endX)/2,.18,1.86),
      new THREE.Vector3(endX,.12,2.02)
    ];
    const curve=new THREE.CatmullRomCurve3(points);
    const cable=new THREE.Mesh(new THREE.TubeGeometry(curve,28,.027,8,false),cableMaterials[i]);cable.castShadow=true;scene.add(cable);
    const connector=deskGadget(new THREE.BoxGeometry(.12,.08,.08),gadgetMetal,sx,1.7,1.58);
    connector.rotation.z=.18;
  }
  // Sector transporter pod: a floor-mounted portal station directly in front of the computer workstation.
  const transporterRig=new THREE.Group();transporterRig.position.set(0,0,-1.55);scene.add(transporterRig);
  const transporterDark=new THREE.MeshStandardMaterial({color:0x17232d,metalness:.88,roughness:.2});
  const transporterGold=new THREE.MeshStandardMaterial({color:0xc5a46a,metalness:.92,roughness:.18});
  const transporterGlow=new THREE.MeshStandardMaterial({color:0x55e9ff,emissive:0x087f9d,emissiveIntensity:1.6,metalness:.48,roughness:.2});
  const transporterGlass=new THREE.MeshPhysicalMaterial({color:0x65dfff,metalness:.28,roughness:.08,transparent:true,opacity:.2,emissive:0x0b5368,emissiveIntensity:.45,side:THREE.DoubleSide});
  const podBase=new THREE.Mesh(new THREE.CylinderGeometry(1.48,1.62,.24,48),transporterDark);podBase.position.y=.14;podBase.castShadow=true;transporterRig.add(podBase);
  const podGoldRing=new THREE.Mesh(new THREE.TorusGeometry(1.43,.055,10,64),transporterGold);podGoldRing.rotation.x=Math.PI/2;podGoldRing.position.y=.29;transporterRig.add(podGoldRing);
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.16-i*.23,.025,8,56),transporterGlow);ring.rotation.x=Math.PI/2;ring.position.y=.29+i*.012;transporterRig.add(ring)}
  const podCenter=new THREE.Mesh(new THREE.CylinderGeometry(.62,.82,.12,40),transporterDark);podCenter.position.y=.34;transporterRig.add(podCenter);
  const podCore=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.035,40),transporterGlow);podCore.position.y=.415;transporterRig.add(podCore);
  const podCapsule=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,2.15,32,1,true),transporterGlass);podCapsule.position.y=1.53;transporterRig.add(podCapsule);
  for(const side of [-1,1]){
    const rail=new THREE.Mesh(new THREE.TorusGeometry(.88,.085,12,48,Math.PI),transporterGold);rail.position.set(0,1.58,0);rail.rotation.y=side===1?0:Math.PI;transporterRig.add(rail);
    const support=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,2.25,12),transporterDark);support.position.set(side*.82,1.28,0);transporterRig.add(support);
    const supportLight=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.72,10),transporterGlow);supportLight.position.set(side*.82,1.34,0);transporterRig.add(supportLight);
  }
  const podTop=new THREE.Mesh(new THREE.SphereGeometry(.24,20,12),transporterGlow);podTop.position.set(0,2.72,0);transporterRig.add(podTop);
  // Suspended cyan halo and focused downlight illuminate the transporter pad.
  const overheadRig=new THREE.Group();overheadRig.position.set(0,6.65,-1.55);scene.add(overheadRig);
  const overheadMetal=new THREE.MeshStandardMaterial({color:0x17232d,metalness:.9,roughness:.2}),overheadGlow=new THREE.MeshStandardMaterial({color:0x62eaff,emissive:0x16b9df,emissiveIntensity:2.1,metalness:.35,roughness:.18});
  const overheadHaloOuter=new THREE.Mesh(new THREE.TorusGeometry(1.72,.075,12,72),overheadMetal);overheadHaloOuter.rotation.x=Math.PI/2;overheadRig.add(overheadHaloOuter);
  const overheadHaloInner=new THREE.Mesh(new THREE.TorusGeometry(1.48,.035,8,72),overheadGlow);overheadHaloInner.rotation.x=Math.PI/2;overheadRig.add(overheadHaloInner);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,emitter=new THREE.Mesh(new THREE.BoxGeometry(.34,.055,.12),overheadGlow);emitter.position.set(Math.cos(a)*1.58,0,Math.sin(a)*1.58);emitter.rotation.y=-a;overheadRig.add(emitter)}
  const downBeam=new THREE.Mesh(new THREE.CylinderGeometry(.42,1.42,4.9,32,1,true),new THREE.MeshBasicMaterial({color:0x42dfff,transparent:true,opacity:.075,side:THREE.DoubleSide,depthWrite:false}));downBeam.position.y=-2.5;overheadRig.add(downBeam);
  transporterPulseLight=new THREE.SpotLight(0x63eaff,5.2,11,Math.PI/5,.55,1.25);transporterPulseLight.position.set(0,6.25,-1.55);transporterPulseLight.target.position.set(0,.1,-1.55);scene.add(transporterPulseLight,transporterPulseLight.target);
  const transporterFloorGlow=new THREE.PointLight(0x35dfff,1.8,5.5);transporterFloorGlow.position.set(0,.55,-1.55);scene.add(transporterFloorGlow);transporterPulseMaterials=[overheadGlow,transporterGlow];
  addRoomInteractable('SECTOR TRANSPORTER',0,4.15,'Travel between worlds and locations across the sectors.',5.2,'transporter');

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
  // Oversized living-world display replaces the suspended chair above the transporter.
  const worldScreenFrame=new THREE.MeshStandardMaterial({color:0x111820,metalness:.88,roughness:.2});
  const worldScreenTrim=new THREE.MeshStandardMaterial({color:0x6bdcf5,emissive:0x1688a5,emissiveIntensity:1.1,metalness:.65,roughness:.2});
  const worldScreen=new THREE.Group();worldScreen.position.set(10.8,3.25,-17.42);scene.add(worldScreen);
  // Double the previous display size; centered in the right-hand wall bay between door and corner.
  worldScreen.position.set(8,3.45,-17.42);
  const tvBody=new THREE.Mesh(new THREE.BoxGeometry(10.8,5.7,.42),worldScreenFrame);tvBody.castShadow=true;worldScreen.add(tvBody);
  const tvCanvas=document.createElement('canvas');tvCanvas.width=1280;tvCanvas.height=680;const tvCtx=tvCanvas.getContext('2d');
  const tvTexture=new THREE.CanvasTexture(tvCanvas);tvTexture.colorSpace=THREE.SRGBColorSpace;
  const tvPanel=new THREE.Mesh(new THREE.PlaneGeometry(10.45,5.34),new THREE.MeshBasicMaterial({map:tvTexture,toneMapped:false}));tvPanel.position.set(0,0,.225);worldScreen.add(tvPanel);
  for(const y of [-2.8,2.8]){const trim=new THREE.Mesh(new THREE.BoxGeometry(10.8,.07,.06),worldScreenTrim);trim.position.set(0,y,.25);worldScreen.add(trim)}
  const tvGlow=new THREE.PointLight(0x56cfff,1.25,13);tvGlow.position.set(8,3.45,-15.9);scene.add(tvGlow);
  updateLivingWorldPreview=(time=0)=>{
    const ctx=tvCtx,w=1280,h=680,feedW=760;
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#193a58');sky.addColorStop(.58,'#8ab6c4');sky.addColorStop(1,'#e1c99b');ctx.fillStyle=sky;ctx.fillRect(0,0,feedW,h);
    ctx.save();ctx.beginPath();ctx.rect(0,0,feedW,h);ctx.clip();
    ctx.fillStyle='#f4d99a';ctx.beginPath();ctx.arc(590,135,48,0,Math.PI*2);ctx.fill();
    for(let i=0;i<10;i++){const x=i*84-20,bh=150+(i*47%190);ctx.fillStyle=['#344b5b','#526777','#6d7e87'][i%3];ctx.fillRect(x,300-bh,65,bh);ctx.fillStyle='#d9e6dd';for(let yy=320-bh;yy<285;yy+=36)for(let xx=x+10;xx<x+58;xx+=24)ctx.fillRect(xx,yy,9,15)}
    ctx.fillStyle='#3e514e';ctx.fillRect(0,430,feedW,250);ctx.fillStyle='#343b40';ctx.fillRect(0,500,feedW,180);ctx.fillStyle='#e7d9ad';for(let x=0;x<feedW;x+=140)ctx.fillRect(x,584,72,7);
    for(let i=0;i<8;i++){const x=((i*137+time*(14+i%3*6))%(feedW+100))-50,y=438+(i%3)*15,s=.78+(i%4)*.1;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#18212a';ctx.lineWidth=9;ctx.lineCap='round';const stride=Math.sin(time*.006+i*1.7)*17;ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(-stride,-4);ctx.moveTo(0,-42);ctx.lineTo(stride,0);ctx.stroke();ctx.fillStyle=['#b64b45','#e3b95c','#4e91a8','#d5d9df'][i%4];ctx.fillRect(-12,-75,24,38);ctx.fillStyle='#b98162';ctx.beginPath();ctx.arc(0,-87,11,0,Math.PI*2);ctx.fill();ctx.restore()}
    for(let i=0;i<3;i++){const x=((i*290+time*(.04+i*.004))%(feedW+160))-80;ctx.fillStyle=['#c94e48','#e1e5e6','#3e82a8'][i];ctx.fillRect(x,535,100,34);ctx.fillStyle='#a9d0dc';ctx.fillRect(x+20,540,34,15);ctx.fillStyle='#111820';ctx.beginPath();ctx.arc(x+22,575,10,0,Math.PI*2);ctx.arc(x+78,575,10,0,Math.PI*2);ctx.fill()}
    ctx.restore();
    ctx.fillStyle='#07131e';ctx.fillRect(feedW,0,w-feedW,h);
    ctx.fillStyle='#8beaff';ctx.font='bold 34px Arial';ctx.fillText('PLAYER PROGRESS',feedW+34,55);
    ctx.fillStyle='#dceaf2';ctx.font='bold 22px Arial';ctx.fillText('LEVEL '+playerLevel+' / '+playerLevelCeiling,feedW+34,96);
    const bar=(label,value,max,y,color)=>{const pct=Math.max(0,Math.min(100,value/max*100));ctx.fillStyle='#dceaf2';ctx.font='bold 19px Arial';ctx.fillText(label+'  '+value+'/'+max+'  '+Math.round(pct)+'%',feedW+34,y);ctx.fillStyle='#263b49';ctx.fillRect(feedW+34,y+13,420,12);ctx.fillStyle=color;ctx.fillRect(feedW+34,y+13,420*pct/100,12)};
    bar('LEVEL XP',playerXp,100,145,'#54dff4');
    bar('ELIMINATIONS',kills,100,205,'#f1bd62');
    bar('RELATIONSHIP',relationshipPoints,100,265,'#ee91c7');
    const partsDone=Object.values(bikeBuild).filter(Boolean).length;
    bar('DIRTBIKE BUILD',partsDone,3,325,'#8fe0a5');
    ctx.fillStyle='#8beaff';ctx.font='bold 23px Arial';ctx.fillText('UNLOCKS',feedW+34,405);
    const unlocks=[['EARTH CITY',true],['DIRTBIKE · LVL 30',playerLevel>=30],['SHOOTING RANGE · LVL 80',playerLevel>=80],['MAX LEVEL · 165',playerLevel>=165]];
    unlocks.forEach((u,i)=>{const y=450+i*48;ctx.fillStyle=u[1]?'#8ff0bf':'#9aabb7';ctx.font='bold 19px Arial';ctx.fillText((u[1]?'✓ ':'LOCKED · ')+u[0],feedW+34,y)});
    ctx.fillStyle='#8beaff';ctx.font='bold 19px Arial';ctx.fillText('RAM '+ram.toLocaleString('en-US')+'   CASH $'+coins.toLocaleString('en-US'),feedW+34,655);
    ctx.fillStyle='#07121d';ctx.fillRect(20,20,480,72);ctx.fillStyle='#8beaff';ctx.font='bold 26px Arial';ctx.fillText('BLUUNBI WORLD NETWORK',40,51);ctx.fillStyle='#fff';ctx.font='bold 20px Arial';ctx.fillText((cityWorldMode?'EARTH · CITY DISTRICT':'HOME BASE')+' / LIVE FEED',40,79);
    tvTexture.needsUpdate=true;
  };
  updateLivingWorldPreview(0);
  // Industrial extraction duct above the dirtbike workshop on the back-left wall.
  const ventMetal=new THREE.MeshStandardMaterial({color:0x3a454d,metalness:.82,roughness:.28});const ventGlow=new THREE.MeshStandardMaterial({color:0x79dff4,emissive:0x2aaac7,emissiveIntensity:1.25,metalness:.35,roughness:.25});
  const extractionDuct=new THREE.Group();extractionDuct.position.set(-15.55,5.55,10.1);scene.add(extractionDuct);
  const ductHousing=new THREE.Mesh(new THREE.BoxGeometry(.72,1.75,3.2),ventMetal);ductHousing.castShadow=true;extractionDuct.add(ductHousing);
  const ductMouth=new THREE.Mesh(new THREE.BoxGeometry(.08,1.35,2.65),new THREE.MeshStandardMaterial({color:0x10191f,metalness:.45,roughness:.55}));ductMouth.position.x=.39;extractionDuct.add(ductMouth);
  for(let i=0;i<9;i++){const slat=new THREE.Mesh(new THREE.BoxGeometry(.09,.055,2.45),ventGlow);slat.position.set(.45,-.56+i*.14,0);extractionDuct.add(slat)}
  const ductPipe=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,3.5,20),ventMetal);ductPipe.rotation.z=Math.PI/2;ductPipe.position.set(-.65,1.25,0);extractionDuct.add(ductPipe);
  const ventParticles=[],ventMist=new THREE.MeshStandardMaterial({color:0xb9d8df,transparent:true,opacity:.22,roughness:1,depthWrite:false});
  for(let i=0;i<18;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.11+(i%3)*.035,8,7),ventMist.clone());puff.position.set(-12.7-(i%4)*.35,3+(i%5)*.34,9.4+(i%4)*.38);puff.scale.set(1.8,1,.8);scene.add(puff);ventParticles.push(puff)}
  updateWorkshopVent=(dt,time)=>{for(let i=0;i<ventParticles.length;i++){const p=ventParticles[i];p.position.x-=dt*(.65+(i%4)*.12);p.position.y+=Math.sin(time*.001+i)*dt*.13;p.position.z+=Math.sin(time*.0008+i*2)*dt*.12;if(p.position.x<-15.05){p.position.x=-12.7-(i%4)*.35;p.position.y=3+(i%5)*.34;p.position.z=9.4+(i%4)*.38}p.material.opacity=.12+(.5+Math.sin(time*.002+i)*.5)*.13}};
  // Wall-mounted shield remains; loose decorative wood, books and floor clutter removed.
  cylinder(.48,.48,.12,mats.gold,0,3.45,-9.12,12).rotation.x=Math.PI/2;
  cylinder(.37,.37,.13,mats.iron,0,3.45,-9.2,12).rotation.x=Math.PI/2;
  // Register nearby objects for physical walk-up interactions
  roomInteractables.length=0;
  // Re-register the transporter after clearing the room interaction list.
  addRoomInteractable('SECTOR TRANSPORTER',0,4.15,'Step near the transporter access point to choose a world.',5.2,'transporter');
  addRoomInteractable('SHOOTING RANGE GATE',14.15,10,'Reach Level 80 to unlock the shooting range.',3.0,'rangeGate');
  // Four physical homebase stations: each has a distinct silhouette, lit console and walk-up interaction.
  const stationMetal=new THREE.MeshStandardMaterial({color:0x202b35,metalness:.78,roughness:.28});
  const stationTrim=new THREE.MeshStandardMaterial({color:0xb99a61,metalness:.82,roughness:.24});
  const stationGlow=[0x57d9f5,0x80e2ad,0xc49cff,0xffc36b];
  const stationDefs=[
    {name:'WEAPON FORGE',x:-11,z:-8.5,kind:'weapon',message:'Weapon Forge ready. Upgrade your weapon here.'},
    {name:'GEAR ARMOR',x:-15.2,y:1.15,z:-5.2,kind:'gear',wallMounted:true,interactX:-13.55,message:'Gear station ready. Improve your armor here.'},
    {name:'FABRICATOR',x:-15.2,y:1.15,z:7.0,kind:'craft',wallMounted:true,interactX:-13.55,message:'Fabricator ready. Craft useful equipment here.'}
  ];
  for(let i=0;i<stationDefs.length;i++){
    const def=stationDefs[i],rig=new THREE.Group();rig.position.set(def.x,def.y||0,def.z);if(def.wallMounted)rig.rotation.y=Math.PI/2;scene.add(rig);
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
    const labelCanvas=document.createElement('canvas');labelCanvas.width=1200;labelCanvas.height=240;
    const labelCtx=labelCanvas.getContext('2d');labelCtx.fillStyle='#07131e';labelCtx.fillRect(0,0,1200,240);
    labelCtx.strokeStyle='#'+stationGlow[i].toString(16).padStart(6,'0');labelCtx.lineWidth=12;labelCtx.strokeRect(10,10,1180,220);
    labelCtx.fillStyle='#ffffff';labelCtx.font='bold 92px Arial';labelCtx.textAlign='center';labelCtx.textBaseline='middle';labelCtx.shadowColor='#'+stationGlow[i].toString(16).padStart(6,'0');labelCtx.shadowBlur=20;labelCtx.fillText(def.name,600,122);
    const labelTex=new THREE.CanvasTexture(labelCanvas);labelTex.colorSpace=THREE.SRGBColorSpace;
    const label=new THREE.Mesh(new THREE.PlaneGeometry(def.wallMounted?4.25:3.7,def.wallMounted?.86:.7),new THREE.MeshBasicMaterial({map:labelTex,toneMapped:false,side:THREE.DoubleSide}));label.position.set(0,def.wallMounted?4.1:5.25,.05);rig.add(label);
    addRoomInteractable(def.name,def.interactX??def.x,def.z,def.message,2.4,def.kind);
  }
  // Wall-mounted COMPANION POD: fixed to the left wall and facing into the room.
  // The old freestanding pet console has been removed from the station lineup.
  const companionRig=new THREE.Group();
  companionRig.position.set(-15.35,0,0.8);
  companionRig.rotation.y=Math.PI/2;
  scene.add(companionRig);
  const podMetal=new THREE.MeshStandardMaterial({color:0x182633,metalness:.82,roughness:.24});
  const podTrim=new THREE.MeshStandardMaterial({color:0xc6a45f,metalness:.86,roughness:.2});
  const podGlow=new THREE.MeshStandardMaterial({color:0x67eaff,emissive:0x28c9f4,emissiveIntensity:1.35,metalness:.25,roughness:.18});
  const podGlass=new THREE.MeshPhysicalMaterial({color:0x8beaff,transparent:true,opacity:.22,roughness:.08,metalness:.12,clearcoat:1,side:THREE.DoubleSide});
  const podPart=(w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;companionRig.add(m);return m};
  podPart(2.65,4.25,.2,podMetal,0,2.45,-.12);
  for(const x of [-1.18,1.18]){
    podPart(.22,3.75,.34,podTrim,x,2.45,.02);
    podPart(.12,3.35,.18,podGlow,x,2.45,.22);
  }
  podPart(2.45,.22,.38,podTrim,0,4.38,.02);
  podPart(2.45,.22,.38,podTrim,0,.52,.02);
  const capsule=new THREE.Mesh(new THREE.CylinderGeometry(.78,.78,2.95,32,1,true),podGlass);
  capsule.rotation.z=Math.PI/2;capsule.position.set(0,2.48,.34);companionRig.add(capsule);
  const core=new THREE.Mesh(new THREE.SphereGeometry(.53,24,18),podGlow);
  core.scale.set(.72,1.55,.72);core.position.set(0,2.48,.35);companionRig.add(core);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.82,.045,10,48),podGlow);
  halo.position.set(0,2.48,.36);companionRig.add(halo);
  podPart(.92,.48,.06,podMetal,0,1.03,.28);
  podPart(.78,.32,.025,podGlow,0,1.03,.325);
  const podLabelCanvas=document.createElement('canvas');podLabelCanvas.width=768;podLabelCanvas.height=160;
  const podLabelCtx=podLabelCanvas.getContext('2d');podLabelCtx.fillStyle='#07131e';podLabelCtx.fillRect(0,0,768,160);
  podLabelCtx.strokeStyle='#67eaff';podLabelCtx.lineWidth=8;podLabelCtx.strokeRect(6,6,756,148);
  podLabelCtx.fillStyle='#ffffff';podLabelCtx.font='bold 58px Arial';podLabelCtx.textAlign='center';podLabelCtx.textBaseline='middle';podLabelCtx.fillText('COMPANION POD',384,82);
  const podLabelTex=new THREE.CanvasTexture(podLabelCanvas);podLabelTex.colorSpace=THREE.SRGBColorSpace;
  const podLabel=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.58),new THREE.MeshBasicMaterial({map:podLabelTex,toneMapped:false,side:THREE.DoubleSide}));
  podLabel.position.set(0,5.02,.24);companionRig.add(podLabel);
  addRoomInteractable('COMPANION POD',-14.15,0.8,'Companion Pod ready. Train and upgrade your pets here.',2.4,'pet');
  // Floor-level companion arrival pad: the pet's designated place after acquisition.
  const petPad=new THREE.Group();petPad.position.set(-13.55,0,0.8);scene.add(petPad);
  const petPadBaseMat=new THREE.MeshStandardMaterial({color:0x172633,metalness:.82,roughness:.25});
  const petPadGoldMat=new THREE.MeshStandardMaterial({color:0xc6a45f,metalness:.86,roughness:.2});
  const petPadLightMat=new THREE.MeshBasicMaterial({color:0x67eaff,transparent:true,opacity:.82});
  const petPadBase=new THREE.Mesh(new THREE.CylinderGeometry(.88,.96,.14,48),petPadBaseMat);
  petPadBase.position.y=.09;petPadBase.castShadow=true;petPad.add(petPadBase);
  const petPadTop=new THREE.Mesh(new THREE.CylinderGeometry(.73,.78,.035,48),petPadGoldMat);
  petPadTop.position.y=.18;petPad.add(petPadTop);
  const petPadRing=new THREE.Mesh(new THREE.TorusGeometry(.78,.035,10,64),petPadLightMat);
  petPadRing.rotation.x=-Math.PI/2;petPadRing.position.y=.205;petPad.add(petPadRing);
  const petPadInnerRing=new THREE.Mesh(new THREE.TorusGeometry(.48,.018,8,48),petPadLightMat);
  petPadInnerRing.rotation.x=-Math.PI/2;petPadInnerRing.position.y=.21;petPad.add(petPadInnerRing);
  // Paw-shaped light marker in the center.
  const pawToePositions=[[-.16,.34],[.16,.34],[-.29,.08],[.29,.08]];
  for(const [px,pz] of pawToePositions){
    const toe=new THREE.Mesh(new THREE.SphereGeometry(.095,12,10),petPadLightMat);
    toe.scale.set(1,.12,1.18);toe.position.set(px,.225,pz);petPad.add(toe);
  }
  const pawHeel=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),petPadLightMat);
  pawHeel.scale.set(1,.12,.82);pawHeel.position.set(0,.225,-.17);petPad.add(pawHeel);
  // Dedicated floor pad for the wall-mounted GEAR ARMOR station.
  const armorPad=new THREE.Group();armorPad.position.set(-13.55,0,-5.2);scene.add(armorPad);
  const armorPadBaseMat=new THREE.MeshStandardMaterial({color:0x202936,metalness:.86,roughness:.22});
  const armorPadGoldMat=new THREE.MeshStandardMaterial({color:0xc6a45f,metalness:.9,roughness:.18});
  const armorPadGlowMat=new THREE.MeshBasicMaterial({color:0x80e2ad,transparent:true,opacity:.88});
  const armorBase=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.12,.16,8),armorPadBaseMat);
  armorBase.position.y=.1;armorBase.castShadow=true;armorPad.add(armorBase);
  const armorTop=new THREE.Mesh(new THREE.CylinderGeometry(.86,.9,.035,8),armorPadGoldMat);
  armorTop.position.y=.2;armorPad.add(armorTop);
  const armorOuterRing=new THREE.Mesh(new THREE.TorusGeometry(.82,.035,10,48),armorPadGlowMat);
  armorOuterRing.rotation.x=-Math.PI/2;armorOuterRing.position.y=.225;armorPad.add(armorOuterRing);
  const armorInnerRing=new THREE.Mesh(new THREE.TorusGeometry(.56,.018,8,48),armorPadGlowMat);
  armorInnerRing.rotation.x=-Math.PI/2;armorInnerRing.position.y=.23;armorPad.add(armorInnerRing);
  // Holographic shield emblem identifies the armor station.
  const shieldShape=new THREE.Shape();
  shieldShape.moveTo(0,.48);shieldShape.lineTo(.34,.32);shieldShape.lineTo(.29,-.12);
  shieldShape.lineTo(0,-.48);shieldShape.lineTo(-.29,-.12);shieldShape.lineTo(-.34,.32);shieldShape.closePath();
  const shieldGeo=new THREE.ShapeGeometry(shieldShape);
  const shieldMesh=new THREE.Mesh(shieldGeo,new THREE.MeshBasicMaterial({color:0x80e2ad,transparent:true,opacity:.78,side:THREE.DoubleSide}));
  shieldMesh.rotation.x=-Math.PI/2;shieldMesh.position.y=.245;armorPad.add(shieldMesh);
  // Companion pad intentionally has no floor name tag.

  // Locked weapon showcase: 20 holographic blueprints, grouped by family.
  const weaponRack=new THREE.Group();weaponRack.position.set(-11,0,-13.25);scene.add(weaponRack);
  const rackFrame=new THREE.MeshStandardMaterial({color:0x101d29,metalness:.78,roughness:.28});
  const rackGlow=new THREE.MeshBasicMaterial({color:0x36dff5,transparent:true,opacity:.22,side:THREE.DoubleSide});
  const rackBack=new THREE.Mesh(new THREE.PlaneGeometry(8.7,5.9),rackGlow);rackBack.position.set(0,3.55,-.12);weaponRack.add(rackBack);
  for(const x of [-4.42,4.42]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.08,6,.12),rackFrame);rail.position.set(x,3.55,0);weaponRack.add(rail)}
  for(const y of [0.55,6.55]){const rail=new THREE.Mesh(new THREE.BoxGeometry(8.9,.08,.12),rackFrame);rail.position.set(0,y,0);weaponRack.add(rail)}
  const holoGunMat=new THREE.MeshBasicMaterial({color:0x67eaff,transparent:true,opacity:.82,wireframe:true,depthWrite:false});
  const holoGunCore=new THREE.MeshBasicMaterial({color:0x8ef5ff,transparent:true,opacity:.36,depthWrite:false});
  weaponBlueprints.forEach((weapon,index)=>{
    const col=index%5,row=Math.floor(index/5),x=-3.5+col*1.75,y=1.25+row*1.35;
    const model=new THREE.Group();model.position.set(x,y,.1);weaponRack.add(model);
    const part=(geo,mat,px,py,pz)=>{const mesh=new THREE.Mesh(geo,mat);mesh.position.set(px,py,pz);model.add(mesh);return mesh};
    const length=weapon.type==='pistol'? .55:weapon.type==='machine'? .92:weapon.type==='automatic'?1.05:1.2;
    if(weapon.type==='bazooka'){
      const tube=part(new THREE.CylinderGeometry(.12,.12,length,12),holoGunCore,0,.02,0);tube.rotation.z=Math.PI/2;
      const rim=part(new THREE.TorusGeometry(.12,.025,6,16),holoGunMat,length/2,.02,0);rim.rotation.y=Math.PI/2;
      part(new THREE.BoxGeometry(.2,.18,.16),holoGunMat,-.28,-.14,0);
    }else{
      part(new THREE.BoxGeometry(length,.13,.12),holoGunCore,0,.02,0);
      part(new THREE.BoxGeometry(weapon.type==='pistol'? .22:.32,.1,.13),holoGunMat,-length*.48,.02,0);
      part(new THREE.BoxGeometry(weapon.type==='pistol'? .2:.34,.055,.07),holoGunMat,length*.5,.045,0);
      part(new THREE.BoxGeometry(.12,.23,.12),holoGunMat,-.02,-.14,0);
      if(weapon.type!=='pistol')part(new THREE.BoxGeometry(.18,.08,.1),holoGunMat,-length*.28,.15,0);
      if(weapon.type==='automatic')part(new THREE.BoxGeometry(.24,.07,.08),holoGunMat,-length*.55,-.03,0);
    }
    const plaque=document.createElement('canvas');plaque.width=512;plaque.height=128;
    const ctx=plaque.getContext('2d');ctx.fillStyle='rgba(3,15,25,.92)';ctx.fillRect(0,0,512,128);
    ctx.strokeStyle='#54e8ff';ctx.lineWidth=5;ctx.strokeRect(3,3,506,122);
    ctx.textAlign='center';ctx.fillStyle='#ffffff';ctx.font='bold 34px Arial';ctx.fillText(weapon.name.toUpperCase(),256,43);
    ctx.fillStyle='#74eaff';ctx.font='bold 24px Arial';ctx.fillText('LEVEL '+weapon.level+'  ·  '+weapon.ram+' RAM',256,77);
    ctx.fillStyle='#ffca72';ctx.font='bold 23px Arial';ctx.fillText('LOCKED BLUEPRINT',256,108);
    const tex=new THREE.CanvasTexture(plaque);tex.colorSpace=THREE.SRGBColorSpace;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.55,.39),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
    sign.position.set(0,-.47,.04);model.add(sign);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.52,.012,6,32),holoGunMat);ring.position.y=.02;model.add(ring);
  });
  const rackTitleCanvas=document.createElement('canvas');rackTitleCanvas.width=1024;rackTitleCanvas.height=128;
  const rackTitleCtx=rackTitleCanvas.getContext('2d');rackTitleCtx.fillStyle='#06131f';rackTitleCtx.fillRect(0,0,1024,128);rackTitleCtx.strokeStyle='#54e8ff';rackTitleCtx.lineWidth=7;rackTitleCtx.strokeRect(5,5,1014,118);rackTitleCtx.fillStyle='#e8fbff';rackTitleCtx.font='bold 58px Arial';rackTitleCtx.textAlign='center';rackTitleCtx.textBaseline='middle';rackTitleCtx.fillText('WEAPON BLUEPRINT ARCHIVE · 20 LOCKED',512,66);
  const rackTitle=new THREE.Mesh(new THREE.PlaneGeometry(7.8,.98),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(rackTitleCanvas),transparent:true,toneMapped:false}));rackTitle.position.set(0,7.15,.04);weaponRack.add(rackTitle);
  // Dirtbike repair bay: a neglected bike frame, loose parts and a battered workbench.
  const bikeMetal=new THREE.MeshStandardMaterial({color:0x343b40,metalness:.72,roughness:.48});
  const bikeRust=new THREE.MeshStandardMaterial({color:0x70442f,metalness:.28,roughness:.86});
  const bikeRubber=new THREE.MeshStandardMaterial({color:0x17191b,roughness:1});
  const bikePaint=new THREE.MeshStandardMaterial({color:0x9a3026,metalness:.35,roughness:.62});
  const bikeGlow=new THREE.MeshStandardMaterial({color:0xe7b75f,emissive:0x8b4d16,emissiveIntensity:.4});
  dirtbikeRig=new THREE.Group();dirtbikeRig.position.set(-11.4,0,13.2);dirtbikeRig.rotation.y=Math.PI;dirtbikeRig.scale.setScalar(1.48);scene.add(dirtbikeRig);
  // Full-footprint glossy carbon-fiber bay floor, beneath the bike and complete workbench.
  const carbonCanvas=document.createElement('canvas');carbonCanvas.width=512;carbonCanvas.height=512;
  const carbonCtx=carbonCanvas.getContext('2d');carbonCtx.fillStyle='#10151b';carbonCtx.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=16)for(let x=0;x<512;x+=16){
    const light=((Math.floor(x/16)+Math.floor(y/16))%2)===0;
    carbonCtx.fillStyle=light?'#26313b':'#080c11';carbonCtx.fillRect(x,y,16,16);
    carbonCtx.strokeStyle=light?'#46525c':'#151d25';carbonCtx.lineWidth=2;
    carbonCtx.beginPath();carbonCtx.moveTo(x+2,y+14);carbonCtx.lineTo(x+14,y+2);carbonCtx.stroke();
  }
  const carbonTexture=new THREE.CanvasTexture(carbonCanvas);carbonTexture.wrapS=carbonTexture.wrapT=THREE.RepeatWrapping;carbonTexture.repeat.set(2,2);
  const carbonMaterial=new THREE.MeshPhysicalMaterial({map:carbonTexture,color:0xb8c2cc,metalness:.82,roughness:.19,clearcoat:1,clearcoatRoughness:.12});
  const carbonPlatform=new THREE.Mesh(new THREE.BoxGeometry(7.0,.12,6.7),carbonMaterial);carbonPlatform.position.set(0,.025,.95);carbonPlatform.receiveShadow=true;carbonPlatform.castShadow=true;dirtbikeRig.add(carbonPlatform);
  const carbonEdge=new THREE.MeshStandardMaterial({color:0x87939d,metalness:.92,roughness:.2});
  const carbonTrim=new THREE.Mesh(new THREE.BoxGeometry(7.08,.07,6.78),carbonEdge);carbonTrim.position.set(0,-.035,.95);dirtbikeRig.add(carbonTrim);
  // Warm gold illuminated perimeter makes the carbon-fiber bike bay stand out.
  const bikeGoldGlow=new THREE.MeshStandardMaterial({color:0xffd36b,emissive:0xffb52e,emissiveIntensity:2.1,metalness:.55,roughness:.2});
  for(const x of [-3.48,3.48]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.055,.075,6.72),bikeGoldGlow);rail.position.set(x,.105,.95);dirtbikeRig.add(rail)}
  for(const z of [-2.39,4.29]){const rail=new THREE.Mesh(new THREE.BoxGeometry(7.02,.075,.055),bikeGoldGlow);rail.position.set(0,.105,z);dirtbikeRig.add(rail)}
  const bikeBayGlow=new THREE.PointLight(0xffbd4a,2.2,9);bikeBayGlow.position.set(0,.55,.95);dirtbikeRig.add(bikeBayGlow);
  const bikeAdd=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;dirtbikeRig.add(m);return m};
  bikeVisualParts.frontWheel=bikeAdd(new THREE.TorusGeometry(.48,.095,10,24),bikeRubber,-.95,.58,0);bikeVisualParts.frontWheel.rotation.y=Math.PI/2;bikeVisualParts.frontWheel.visible=false;
  bikeVisualParts.rearWheel=bikeAdd(new THREE.TorusGeometry(.48,.095,10,24),bikeRubber,.95,.58,0);bikeVisualParts.rearWheel.rotation.y=Math.PI/2;
  bikeAdd(new THREE.CylinderGeometry(.055,.055,.18,12),bikeMetal,-.95,.58,0).rotation.z=Math.PI/2;
  bikeAdd(new THREE.CylinderGeometry(.055,.055,.18,12),bikeMetal,.95,.58,0).rotation.z=Math.PI/2;
  bikeVisualParts.frame=bikeAdd(new THREE.BoxGeometry(1.65,.13,.14),bikeRust,0,.95,0);bikeVisualParts.frame.rotation.z=-.13;
  bikeAdd(new THREE.BoxGeometry(.75,.12,.13),bikePaint,-.34,1.16,0).rotation.z=.32;
  bikeVisualParts.engine=bikeAdd(new THREE.BoxGeometry(.58,.52,.42),bikeMetal,.12,.72,0);
  bikeAdd(new THREE.BoxGeometry(.7,.14,.35),bikeRubber,.38,1.32,0);
  bikeVisualParts.fork=bikeAdd(new THREE.CylinderGeometry(.055,.07,.9,10),bikeMetal,-.85,1.02,0);bikeVisualParts.fork.rotation.z=-.2;
  bikeAdd(new THREE.CylinderGeometry(.045,.045,.8,10),bikeMetal,-.9,1.55,0).rotation.z=Math.PI/2;
  bikeAdd(new THREE.BoxGeometry(.48,.1,.12),bikePaint,.93,1.03,0);
  // Loose decorative parts and timber clutter are intentionally omitted from the bike bay.
  // Oversized all-metal service bench and station signage are attached to the rotated bike bay.
  bikeAdd(new THREE.BoxGeometry(3.45,.24,1.25),bikeMetal,0,.92,2.0);
  bikeAdd(new THREE.BoxGeometry(3.25,.14,1.12),bikeMetal,0,1.11,2.0);
  for(const x of [-1.45,1.45])bikeAdd(new THREE.BoxGeometry(.18,1.0,.18),mats.iron,x,.48,2.0);
  for(let i=0;i<4;i++)bikeAdd(new THREE.BoxGeometry(.22,.14,.18),bikeRust,-.72+i*.48,1.29,1.95);
  const bikeLabelCanvas=document.createElement('canvas');bikeLabelCanvas.width=768;bikeLabelCanvas.height=160;const bikeLabelCtx=bikeLabelCanvas.getContext('2d');bikeLabelCtx.fillStyle='#10171d';bikeLabelCtx.fillRect(0,0,768,160);bikeLabelCtx.strokeStyle='#e6b86c';bikeLabelCtx.lineWidth=8;bikeLabelCtx.strokeRect(8,8,752,144);bikeLabelCtx.fillStyle='#e6b86c';bikeLabelCtx.font='bold 48px Arial';bikeLabelCtx.textAlign='center';bikeLabelCtx.textBaseline='middle';bikeLabelCtx.fillText('DIRTBIKE WORKSHOP',384,80);
  const bikeLabel=new THREE.Mesh(new THREE.PlaneGeometry(4.0,.84),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bikeLabelCanvas)}));bikeLabel.position.set(0,2.35,2.72);dirtbikeRig.add(bikeLabel);
  const unlockCanvas=document.createElement('canvas');unlockCanvas.width=1024;unlockCanvas.height=256;bikeUnlockCtx=unlockCanvas.getContext('2d');
  bikeUnlockTexture=new THREE.CanvasTexture(unlockCanvas);bikeUnlockTexture.colorSpace=THREE.SRGBColorSpace;
  bikeUnlockSign=new THREE.Mesh(new THREE.PlaneGeometry(4.8,1.2),new THREE.MeshBasicMaterial({map:bikeUnlockTexture,transparent:true,side:THREE.DoubleSide,toneMapped:false}));
  bikeUnlockSign.position.set(0,4.05,.15);dirtbikeRig.add(bikeUnlockSign);refreshBikeUnlockSign();
  addRoomInteractable('DIRTBIKE WORKSHOP',-11.4,10.1,'Repair and build your dirtbike here.',3.25,'bike');
  // Bedroom and wardrobe suite centered on the back wall between the bike bay and gun forge.
  const suiteMetal=new THREE.MeshStandardMaterial({color:0x202b35,metalness:.82,roughness:.22});
  const suiteGold=new THREE.MeshStandardMaterial({color:0xc8a568,metalness:.9,roughness:.2});
  const suiteFabric=new THREE.MeshStandardMaterial({color:0x253e53,roughness:.82});
  const suiteGlow=new THREE.MeshStandardMaterial({color:0x69eaff,emissive:0x168ca8,emissiveIntensity:1.05,metalness:.45,roughness:.24});
  const bedroomBed=new THREE.Group();bedroomBed.position.set(-2.2,0,14.35);bedroomBed.rotation.y=0;scene.add(bedroomBed);
  const bedBase=new THREE.Mesh(new THREE.BoxGeometry(2.65,.48,3.45),suiteMetal);bedBase.position.y=.34;bedBase.castShadow=true;bedroomBed.add(bedBase);
  const bedMattress=new THREE.Mesh(new THREE.BoxGeometry(2.58,.28,3.35),suiteFabric);bedMattress.position.y=.69;bedMattress.castShadow=true;bedroomBed.add(bedMattress);
  const bedHead=new THREE.Mesh(new THREE.BoxGeometry(2.72,1.35,.22),suiteMetal);bedHead.position.set(0,1.05,1.7);bedroomBed.add(bedHead);
  const bedHeadTrim=new THREE.Mesh(new THREE.BoxGeometry(2.35,.055,.04),suiteGold);bedHeadTrim.position.set(0,1.48,1.575);bedroomBed.add(bedHeadTrim);
  for(const x of [-.68,.68]){const pillow=new THREE.Mesh(new THREE.BoxGeometry(.9,.2,.62),new THREE.MeshStandardMaterial({color:0xe5e9ed,roughness:.92}));pillow.position.set(x,.91,1.02);bedroomBed.add(pillow)}
  const bedUnderGlow=new THREE.Mesh(new THREE.BoxGeometry(2.45,.045,3.15),suiteGlow);bedUnderGlow.position.y=.08;bedroomBed.add(bedUnderGlow);
  // A female home companion rests on the right side of the mattress.
  const bedGirl=new THREE.Group();
  const girlSkin=new THREE.MeshStandardMaterial({color:0xc98e70,roughness:.88});
  const girlHair=new THREE.MeshStandardMaterial({color:0x3b211c,roughness:.92});
  const girlTop=new THREE.MeshStandardMaterial({color:0x9a5f9e,roughness:.82});
  const girlPants=new THREE.MeshStandardMaterial({color:0x303b50,roughness:.9});
  const girlShoe=new THREE.MeshStandardMaterial({color:0x171c24,roughness:.8});
  function girlPart(geometry,material,x,y,z,rx=0,rz=0){
    const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.rotation.set(rx,0,rz);mesh.castShadow=true;mesh.receiveShadow=true;bedGirl.add(mesh);return mesh;
  }
  girlPart(new THREE.CapsuleGeometry(.23,.55,5,12),girlTop,.57,.91,.02,Math.PI/2);
  girlPart(new THREE.SphereGeometry(.18,16,12),girlSkin,.57,.91,1.02);
  girlPart(new THREE.SphereGeometry(.205,16,12),girlHair,.57,1.0,1.04);
  girlPart(new THREE.SphereGeometry(.105,12,10),girlHair,.39,.91,1.0);
  girlPart(new THREE.SphereGeometry(.105,12,10),girlHair,.75,.91,1.0);
  for(const side of [-1,1]){
    girlPart(new THREE.CapsuleGeometry(.075,.42,4,8),girlTop,.57+side*.31,.9,.18,Math.PI/2,side*.12);
    girlPart(new THREE.CapsuleGeometry(.09,.43,4,8),girlPants,.57+side*.12,.9,-.62,Math.PI/2);
    girlPart(new THREE.BoxGeometry(.18,.12,.28),girlShoe,.57+side*.12,.9,-1.0);
  }
  // Female companion remains on the bedroom bed until the kitchen wing is safely rebuilt.
  bedGirl.position.set(0,.28,0);bedroomBed.add(bedGirl);
  registerRestFurniture('Home Base Bed','bed',bedroomBed.position,bedroomBed.rotation.y);
  addRoomInteractable('HOME BASE BED',-2.2,14.35,'Rest on your bed.',2.35,'bed');
  // Walk-in gear closet with illuminated hanging rails and a full-length mirror.
  const wardrobe=new THREE.Group();wardrobe.position.set(2.65,0,15.75);wardrobe.rotation.y=Math.PI;scene.add(wardrobe);
  const wardrobeBack=new THREE.Mesh(new THREE.BoxGeometry(3.25,3.35,.24),suiteMetal);wardrobeBack.position.set(0,1.68,0);wardrobe.add(wardrobeBack);
  for(const x of [-1.55,1.55]){const side=new THREE.Mesh(new THREE.BoxGeometry(.16,3.35,1.15),suiteGold);side.position.set(x,1.68,.48);wardrobe.add(side)}
  const wardrobeTop=new THREE.Mesh(new THREE.BoxGeometry(3.25,.18,1.15),suiteGold);wardrobeTop.position.set(0,3.28,.48);wardrobe.add(wardrobeTop);
  const wardrobeBase=new THREE.Mesh(new THREE.BoxGeometry(3.25,.2,1.15),suiteMetal);wardrobeBase.position.set(0,.12,.48);wardrobe.add(wardrobeBase);
  const closetRail=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.45,12),suiteGold);closetRail.rotation.z=Math.PI/2;closetRail.position.set(0,2.65,.22);wardrobe.add(closetRail);
  for(let i=0;i<5;i++){const hanger=new THREE.Mesh(new THREE.TorusGeometry(.13,.018,6,14,Math.PI),suiteGlow);hanger.position.set(-.95+i*.48,2.35,.22);hanger.rotation.z=Math.PI;wardrobe.add(hanger);const garment=new THREE.Mesh(new THREE.BoxGeometry(.32,.78,.12),new THREE.MeshStandardMaterial({color:[0x315c7a,0x7b3940,0xb28a49,0x354b3b,0x565b70][i],roughness:.85}));garment.position.set(-.95+i*.48,1.9,.22);wardrobe.add(garment)}
  const mirror=new THREE.Mesh(new THREE.PlaneGeometry(.82,2.25),new THREE.MeshPhysicalMaterial({color:0x9ad5e4,metalness:.9,roughness:.12,transparent:true,opacity:.72,side:THREE.DoubleSide}));mirror.position.set(0,1.85,1.075);wardrobe.add(mirror);
  const closetSignCanvas=document.createElement('canvas');closetSignCanvas.width=768;closetSignCanvas.height=144;const closetSignCtx=closetSignCanvas.getContext('2d');closetSignCtx.fillStyle='#07131e';closetSignCtx.fillRect(0,0,768,144);closetSignCtx.strokeStyle='#69eaff';closetSignCtx.lineWidth=8;closetSignCtx.strokeRect(6,6,756,132);closetSignCtx.fillStyle='#ffffff';closetSignCtx.font='bold 54px Arial';closetSignCtx.textAlign='center';closetSignCtx.textBaseline='middle';closetSignCtx.fillText('WARDROBE',384,74);
  const closetSign=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.52),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(closetSignCanvas),toneMapped:false,side:THREE.DoubleSide}));closetSign.position.set(0,3.72,.08);wardrobe.add(closetSign);
  addRoomInteractable('WARDROBE',2.65,14.2,'Change your character gear and outfits here.',2.4,'wardrobe');

  // CUSTOMIZE GUNS: a dedicated wrist-weapon forge in the back-right corner.
  const gunForge=new THREE.Group();gunForge.position.set(11.4,0,13.2);scene.add(gunForge);
  const forgeDark=new THREE.MeshStandardMaterial({color:0x171324,metalness:.82,roughness:.24});
  const forgeViolet=new THREE.MeshStandardMaterial({color:0x542b88,metalness:.72,roughness:.25});
  const forgeEdge=new THREE.MeshStandardMaterial({color:0xb58aff,emissive:0x6535b0,emissiveIntensity:.72,metalness:.55,roughness:.22});
  const forgeGlass=new THREE.MeshPhysicalMaterial({color:0x9e7bff,metalness:.2,roughness:.12,transparent:true,opacity:.28,clearcoat:1});
  const forgePart=(geo,mat,x,y,z,parent=gunForge)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
  // Distinct amethyst-and-graphite floor so this bay is visually separate from the carbon bike platform.
  forgePart(new THREE.BoxGeometry(6.7,.13,6.35),forgeDark,0,.025,0);
  forgePart(new THREE.BoxGeometry(6.52,.035,6.17),new THREE.MeshStandardMaterial({color:0x302047,metalness:.62,roughness:.3}),0,.105,0);
  for(const x of [-3.25,3.25])forgePart(new THREE.BoxGeometry(.07,.075,6.25),forgeEdge,x,.16,0);
  for(const z of [-3.08,3.08])forgePart(new THREE.BoxGeometry(6.5,.075,.07),forgeEdge,0,.16,z);
  // Three individual forging pedestals and holographic wrist-gun silhouettes.
  const wristTypes=[
    {name:'PULSE CUFF',accent:0x62e9ff,shape:'pulse'},
    {name:'ARC CASTER',accent:0xb58aff,shape:'arc'},
    {name:'NOVA BRACER',accent:0xffbd68,shape:'nova'}
  ];
  wristTypes.forEach((item,i)=>{
    const x=-2.05+i*2.05,z=-.25;
    const accent=new THREE.MeshStandardMaterial({color:item.accent,emissive:item.accent,emissiveIntensity:.48,metalness:.45,roughness:.24});
    const pedestal=new THREE.Group();pedestal.position.set(x,0,z);gunForge.add(pedestal);
    forgePart(new THREE.CylinderGeometry(.68,.78,.22,8),forgeDark,0,.25,0,pedestal);
    forgePart(new THREE.CylinderGeometry(.58,.58,.035,32),accent,0,.38,0,pedestal);
    forgePart(new THREE.TorusGeometry(.52,.025,8,40),accent,0,.43,0,pedestal).rotation.x=Math.PI/2;
    const cuff=forgePart(new THREE.TorusGeometry(.34,.105,12,32,Math.PI*1.55),forgeGlass,0,1.03,0,pedestal);
    cuff.rotation.x=Math.PI/2;
    forgePart(new THREE.BoxGeometry(.62,.16,.32),forgeDark,0,1.0,0,pedestal);
    forgePart(new THREE.BoxGeometry(item.shape==='pulse' ? .38 : .25,.12,.48),accent,0,1.12,-.08,pedestal);
    forgePart(new THREE.CylinderGeometry(.09,.13,.32,10),forgeDark,0,1.0,.28,pedestal).rotation.x=Math.PI/2;
    if(item.shape==='arc'){
      for(let n=0;n<3;n++)forgePart(new THREE.TorusGeometry(.18+n*.09,.018,6,28),accent,0,1.25+n*.035,-.1,pedestal);
    }else if(item.shape==='nova'){
      for(let n=0;n<4;n++){const fin=forgePart(new THREE.BoxGeometry(.1,.26,.12),accent,Math.cos(n*Math.PI/2)*.32,1.15,Math.sin(n*Math.PI/2)*.32,pedestal);fin.rotation.y=n*Math.PI/2}
    }else{
      forgePart(new THREE.SphereGeometry(.14,12,10),accent,0,1.28,-.12,pedestal);
    }
    const holoRing=forgePart(new THREE.TorusGeometry(.82,.012,6,48),accent,0,1.78,0,pedestal);holoRing.rotation.x=Math.PI/2;
    const tag=document.createElement('canvas');tag.width=512;tag.height=128;const ctx=tag.getContext('2d');
    ctx.fillStyle='#100d1b';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#'+item.accent.toString(16).padStart(6,'0');ctx.lineWidth=6;ctx.strokeRect(5,5,502,118);
    ctx.fillStyle='#ffffff';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(item.name,256,66);
    const tagMesh=new THREE.Mesh(new THREE.PlaneGeometry(1.55,.39),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(tag),transparent:true,toneMapped:false}));
    tagMesh.position.set(0,2.15,.42);pedestal.add(tagMesh);
  });
  // Rear tool wall, illuminated forge sign and suspended component display.
  forgePart(new THREE.BoxGeometry(5.8,2.25,.22),forgeDark,0,2.0,2.72);
  forgePart(new THREE.BoxGeometry(5.55,1.98,.035),forgeViolet,0,2.0,2.59);
  const forgeSign=document.createElement('canvas');forgeSign.width=1024;forgeSign.height=256;const forgeCtx=forgeSign.getContext('2d');
  forgeCtx.fillStyle='#170e27';forgeCtx.fillRect(0,0,1024,256);forgeCtx.strokeStyle='#b58aff';forgeCtx.lineWidth=12;forgeCtx.strokeRect(12,12,1000,232);
  forgeCtx.fillStyle='#ffffff';forgeCtx.font='bold 88px Arial';forgeCtx.textAlign='center';forgeCtx.textBaseline='middle';forgeCtx.shadowColor='#9b62ff';forgeCtx.shadowBlur=22;forgeCtx.fillText('CUSTOMIZE GUNS',512,128);
  const forgeSignMesh=new THREE.Mesh(new THREE.PlaneGeometry(4.8,1.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(forgeSign),toneMapped:false}));
  forgeSignMesh.position.set(0,3.35,2.45);forgeSignMesh.rotation.y=Math.PI;gunForge.add(forgeSignMesh);
  for(let i=0;i<5;i++){
    const tool=forgePart(new THREE.BoxGeometry(.38,.08,.22),i%2?forgeEdge:forgeViolet,-1.7+i*.85,1.35,2.35);
    tool.rotation.z=(i-2)*.12;
    forgePart(new THREE.SphereGeometry(.11,10,8),forgeEdge,-1.7+i*.85,1.55,2.34);
  }
  addRoomInteractable('CUSTOMIZE GUNS WORKSHOP',11.4,10.1,'Forge and customize your own wrist guns here.',3.1,'customizeGuns');
  // HOOK THE CRIB UP: future home-customization hub, visual station only for now.
  const cribStation=new THREE.Group();cribStation.position.set(13.55,0,0);cribStation.rotation.y=-Math.PI/2;scene.add(cribStation);
  const cribDark=new THREE.MeshStandardMaterial({color:0x18232d,metalness:.78,roughness:.24});
  const cribTrim=new THREE.MeshStandardMaterial({color:0x70d9e8,emissive:0x287d8c,emissiveIntensity:.72,metalness:.65,roughness:.22});
  const cribPart=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;cribStation.add(m);return m};
  cribPart(new THREE.BoxGeometry(3.7,.16,1.35),cribDark,0,.12,0);
  cribPart(new THREE.BoxGeometry(3.5,.055,1.18),cribTrim,0,.225,0);
  for(const x of [-1.62,1.62]){cribPart(new THREE.BoxGeometry(.14,2.15,1.12),cribDark,x,1.28,0);cribPart(new THREE.BoxGeometry(.18,.08,1.18),cribTrim,x,2.38,0)}
  cribPart(new THREE.BoxGeometry(3.35,1.7,.14),cribDark,0,1.32,-.48);
  cribPart(new THREE.BoxGeometry(3.15,.055,.035),cribTrim,0,2.12,-.39);
  const cribCanvas=document.createElement('canvas');cribCanvas.width=1024;cribCanvas.height=320;const cribCtx=cribCanvas.getContext('2d');
  cribCtx.fillStyle='#101b25';cribCtx.fillRect(0,0,1024,320);cribCtx.strokeStyle='#70d9e8';cribCtx.lineWidth=12;cribCtx.strokeRect(12,12,1000,296);
  cribCtx.fillStyle='#70d9e8';cribCtx.font='bold 180px Arial';cribCtx.textAlign='center';cribCtx.textBaseline='middle';cribCtx.fillText('⌂',512,112);
  cribCtx.fillStyle='#ffffff';cribCtx.font='bold 64px Arial';cribCtx.fillText('HOOK THE CRIB UP',512,250);
  const cribSign=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.06),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cribCanvas),toneMapped:false}));cribSign.position.set(0,3.12,.11);cribStation.add(cribSign);
  const cribGlow=new THREE.PointLight(0x65d9e8,1.1,7);cribGlow.position.set(0,2.5,.5);cribStation.add(cribGlow);
  // This station is intentionally a visual placeholder; room-customization purchases and mechanics come later.

  // room pillars
  for(const xx of [-15.5,15.5])for(const zz of [-17.5,17.5]){box(.6,8.1,.6,garageCeiling,xx,4,zz);box(.9,.25,.9,garageCeiling,xx,8.1,zz)}
  // Small companion dog prototype: a friendly cream-and-tan pup that roams the home.
  houseDog=new THREE.Group();houseDog.name='Home Companion Dog';scene.add(houseDog);
  const dogFur=new THREE.MeshStandardMaterial({color:0xc58a4d,roughness:.9});
  const dogCream=new THREE.MeshStandardMaterial({color:0xf2dfbd,roughness:.95});
  const dogDark=new THREE.MeshStandardMaterial({color:0x30251e,roughness:.55});
  const dogEye=new THREE.MeshStandardMaterial({color:0x090b0d,roughness:.22});
  const dogPart=(parent,geometry,material,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
  dogPart(houseDog,new THREE.SphereGeometry(.34,18,14),dogFur,0,.48,.12,1.22,.78,1.48);
  dogPart(houseDog,new THREE.SphereGeometry(.23,16,12),dogCream,0,.34,-.12,1.03,.55,1.18);
  const dogHead=new THREE.Group();dogHead.position.set(0,.72,-.38);houseDog.add(dogHead);
  dogPart(dogHead,new THREE.SphereGeometry(.27,18,14),dogFur,0,0,-.12,1.05,1,.92);
  dogPart(dogHead,new THREE.SphereGeometry(.15,16,12),dogCream,0,-.105,-.31,1.05,.68,.9);
  dogPart(dogHead,new THREE.SphereGeometry(.065,12,10),dogDark,0,-.055,-.435,1,.8,.72);
  for(const side of [-1,1]){
    dogPart(dogHead,new THREE.SphereGeometry(.115,14,10),dogDark,side*.205,.17,-.055,.7,1.45,.55);
    dogPart(dogHead,new THREE.SphereGeometry(.052,12,10),dogEye,side*.145,.045,-.35);
    dogPart(dogHead,new THREE.SphereGeometry(.018,8,8),dogCream,side*.158,.063,-.392);
  }
  const dogLegs=[];
  for(const x of [-.2,.2])for(const z of [-.19,.38]){
    const leg=new THREE.Group();leg.position.set(x,.34,z);houseDog.add(leg);
    dogPart(leg,new THREE.CapsuleGeometry(.075,.22,4,8),dogFur,0,-.12,0,.9,1,.9);
    dogPart(leg,new THREE.SphereGeometry(.09,12,10),dogCream,0,-.255,-.025,1,.55,1.15);
    dogLegs.push(leg);
  }
  const dogTail=new THREE.Group();dogTail.position.set(0,.58,.52);houseDog.add(dogTail);
  dogPart(dogTail,new THREE.CapsuleGeometry(.065,.24,4,8),dogFur,0,.12,.12,1,1,1);
  dogTail.rotation.x=-.8;
  houseDog.userData.legs=dogLegs;houseDog.userData.tail=dogTail;houseDog.userData.head=dogHead;
  houseDog.position.set(-8,0,-10);
  houseDogWaypoints=[new THREE.Vector3(-10,0,-11),new THREE.Vector3(-11,0,5),new THREE.Vector3(-7,0,10),new THREE.Vector3(7,0,10),new THREE.Vector3(11,0,5),new THREE.Vector3(10,0,-10),new THREE.Vector3(3,0,-13),new THREE.Vector3(-8,0,-10)];
  houseDogWaypoint=0;houseDogClock=0;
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
let cityWorldMode=false,cityWorldRoot=null,cityCars=[],cityPedestrians=[],cityStreetLights=[],cityReturnPoint=new THREE.Vector3(9.2,0,3.5);
let battleWorldMode=false,battleWorldRoot=null,activeBattleWorld=null;
let shootingRangeGate=null,shootingRangeUnlocked=false;
let houseDog=null,houseDogWaypoints=[],houseDogWaypoint=0,houseDogClock=0;
function buildEarthCity(){
  cityWorldRoot=new THREE.Group();scene.add(cityWorldRoot);cityCars=[];cityPedestrians=[];cityStreetLights=[];
  // A daylight rig and soft bounce fill make the outdoor district read separately from the home base.
  const citySky=new THREE.HemisphereLight(0xd9edff,0x53616b,1.55);cityWorldRoot.add(citySky);
  const citySun=new THREE.DirectionalLight(0xffe4c4,2.15);citySun.position.set(-28,34,18);citySun.castShadow=true;citySun.shadow.mapSize.set(1536,1536);citySun.shadow.camera.left=-48;citySun.shadow.camera.right=48;citySun.shadow.camera.top=48;citySun.shadow.camera.bottom=-48;citySun.shadow.camera.far=110;citySun.shadow.bias=-.0002;cityWorldRoot.add(citySun);
  const cityBounce=new THREE.DirectionalLight(0x91c7e8,.62);cityBounce.position.set(24,12,-38);cityWorldRoot.add(cityBounce);
  const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const asphalt=mat(0x303943,.96),sidewalk=mat(0x9ca6ad,.92),curb=mat(0xd5d9dc,.85),buildingA=mat(0x8a929b),buildingB=mat(0xc1b5a4),buildingC=mat(0x667985),glass=mat(0x31556a,.22,.25),line=mat(0xe8e5d9),grass=mat(0x52734c),lampMetal=mat(0x29343b,.45,.7);
  const addBox=(w,h,d,material,x,y,z,parent=cityWorldRoot)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh};
  addBox(42,.45,150,grass,0,-.45,-55);
  addBox(13,.12,150,asphalt,0,-.12,-55);
  for(const side of [-1,1]){
    addBox(4,.22,150,sidewalk,side*8.5,-.02,-55);
    addBox(.28,.3,150,curb,side*6.55,.02,-55);
    addBox(.13,.018,150,line,side*6.42,.045,-55);
    for(let i=0;i<14;i++){
      const z=8-i*9.5,h=9+(i%4)*2.4,w=5.5+(i%3)*1.1;
      const b=addBox(w,h,7,[buildingA,buildingB,buildingC][i%3],side*(14.5+(i%2)*1.4),h/2-.2,z);
      const windowMat=glass;
      for(let row=0;row<Math.floor(h/2.4);row++)for(let col=0;col<3;col++)addBox(.78,1.05,.035,windowMat,side*(14.5+(i%2)*1.4)+(col-1)*1.45,1.5+row*2.2,z+3.53);
      if(i%3===0){addBox(1.1,2.1,.18,mat(0x26343b),side*(14.5+(i%2)*1.4),1,z+3.6)}
      if(i%2===0){
        const trunk=addBox(.32,2.1,.32,mat(0x61452f),side*10.9,1,-5-i*9.5);
        const crown=new THREE.Mesh(new THREE.SphereGeometry(1.35,12,9),grass);crown.position.set(side*10.9,3.0,-5-i*9.5);cityWorldRoot.add(crown);
      }
      if(i%4===0){
        const pole=addBox(.12,5,.12,lampMetal,side*6.1,2.5,z-3);
        addBox(.95,.12,.14,lampMetal,side*6.48,4.9,z-3);
        const bulb=new THREE.PointLight(0xffe4ad,.55,9);bulb.position.set(side*6.8,4.6,z-3);cityWorldRoot.add(bulb);cityStreetLights.push(bulb);
      }
    }
  }
  // Architectural pass: storefront bases, facade pilasters, roof caps, balconies and warm signage.
  const trim=mat(0xe1e4e5,.55,.18),darkTrim=mat(0x35434c,.55,.55),warmGlass=mat(0xf4c77d,.28,.08),signMats=[mat(0x173d50,.5,.15),mat(0x653b2d,.55,.1),mat(0x304a3c,.55,.1)];
  for(let side of [-1,1])for(let i=0;i<14;i++){
    const z=8-i*9.5,h=9+(i%4)*2.4,w=5.5+(i%3)*1.1,cx=side*(14.5+(i%2)*1.4),front=z+3.53;
    addBox(w+.18,.24,7.16,trim,cx,h-.18,z);
    addBox(w+.12,.28,7.12,darkTrim,cx,.35,z);
    for(let col=0;col<4;col++)addBox(.13,h-.7,.12,trim,cx-w/2+.35+col*(w-.7)/3, h/2-.15,front);
    // Ground-floor shop glazing, framed doors and illuminated fascia.
    addBox(w-.55,2.15,.07,warmGlass,cx,1.55,front+.045);
    addBox(.12,2.5,.13,darkTrim,cx-w/2+.24,1.4,front+.09);
    addBox(.12,2.5,.13,darkTrim,cx+w/2-.24,1.4,front+.09);
    addBox(w-.2,.55,.22,signMats[i%3],cx,3.05,front+.13);
    addBox(w-.42,.045,.24,warmGlass,cx,2.78,front+.16);
    // Roof equipment and stepped parapet give the skyline a less repetitive silhouette.
    addBox(w*.72,.22,1.1,darkTrim,cx,h+.02,z-.8);
    if(i%3===1){addBox(1.2,.75,1.1,trim,cx-w*.22,h+.42,z-.7);addBox(.65,.5,.65,darkTrim,cx+w*.22,h+.3,z-.65);}
    if(i%4===2){addBox(1.5,.08,1.1,darkTrim,cx,h*.72,z-.8);for(let k=0;k<3;k++)addBox(.055,.72,.06,trim,cx-.5+k*.5,h*.72+.38,z-.8);}
  }
  // Street furniture, bins, hydrants, benches and planter beds along both sidewalks.
  const streetWood=mat(0x654b38,.82),streetMetal=mat(0x303a42,.48,.72),plantMat=mat(0x47744d,.95);
  for(let side of [-1,1])for(let i=0;i<6;i++){
    const z=2-i*22,x=side*9.5;
    addBox(1.45,.16,.42,streetWood,x,.62,z);for(const dx of [-.52,.52])addBox(.09,.55,.12,streetMetal,x+dx,.31,z);
    addBox(.48,.8,.48,streetMetal,x+side*.7,.42,z-2.5);
    const hydrant=new THREE.Mesh(new THREE.CylinderGeometry(.17,.2,.55,12),mat(0xb43b35,.55,.2));hydrant.position.set(x-side*.55,.32,z+2.8);cityWorldRoot.add(hydrant);
    addBox(1.2,.38,1.15,curb,x,.18,z-5);const shrub=new THREE.Mesh(new THREE.SphereGeometry(.55,12,9),plantMat);shrub.position.set(x,.65,z-5);cityWorldRoot.add(shrub);
  }
  // Dashed lane dividers and pedestrian crossing at the arrival end of the street.
  for(let z=10;z>-130;z-=8)addBox(.12,.025,3.8,line,0,.12,z);
  for(let i=0;i<7;i++)addBox(1.45,.035,4.2,line,-4.4+i*1.47,.14,5);
  // Street vehicles: simple low-poly traffic cars that continuously cruise in both directions.
  const carColors=[0xc43e3e,0x2e75a7,0xd6d9dc,0x252b32,0xc49b43,0x477b58];
  for(let i=0;i<6;i++){
    const car=new THREE.Group();const bodyMat=mat(carColors[i],.34,.38),wheelMat=mat(0x14191e,.85);
    addBox(2.05,.68,4.05,bodyMat,0,.65,0,car);
    addBox(1.65,.72,1.85,glass,0,1.28,-.12,car);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,14),wheelMat);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.38,z);car.add(wheel);
    }
    for(const x of [-.72,.72]){addBox(.32,.16,.06,mat(0xffe6a6),x,.72,-2.04,car);addBox(.32,.16,.06,mat(0xd33b32),x,.72,2.04,car)}
    // Sculpted front/rear bumpers, grille, mirrors, hood crease and side glass.
    const chrome=mat(0xb9c5cc,.24,.82),rubberTrim=mat(0x111820,.78,.1),tailGlass=mat(0x203746,.2,.22);
    addBox(1.8,.16,.14,rubberTrim,0,.38,-2.08,car);addBox(1.8,.16,.14,rubberTrim,0,.38,2.08,car);
    addBox(.92,.22,.055,chrome,0,.58,-2.13,car);addBox(.62,.16,.06,mat(0x111820,.42,.65),0,.58,-2.17,car);
    addBox(1.5,.045,1.25,bodyMat,0,1.02,-1.28,car);
    for(const x of [-1.05,1.05]){addBox(.24,.18,.38,bodyMat,x,1.22,-.52,car);addBox(.055,.13,.12,chrome,x*1.04,1.22,-.52,car);}
    addBox(.72,.08,.045,chrome,-.48,.76,2.12,car);addBox(.72,.08,.045,chrome,.48,.76,2.12,car);
    for(const x of [-.58,.58])addBox(.045,.56,.045,rubberTrim,x,1.28,-.12,car);
    addBox(1.2,.035,.08,chrome,0,.98,1.92,car);
    car.position.set(i%2===0?-2.35:2.35,.0,-8-Math.floor(i/2)*34-(i%2)*15);car.userData.speed=i%2===0?-7.2:6.4;car.rotation.y=i%2===0?Math.PI:0;cityWorldRoot.add(car);cityCars.push(car);
  }
  // Pedestrians use the game's character model and walk up and down both sidewalks.
  const residents=[
    ['Maya','curious'],['Jordan','cautious'],['Alex','upbeat'],['Sam','observant'],['Riley','neighborly'],
    ['Casey','energetic'],['Taylor','thoughtful'],['Morgan','bold'],['Avery','curious'],['Drew','relaxed']
  ];
  for(let i=0;i<10;i++){
    const npc=makePerson([0x34495e,0x8b4b3d,0x42634b,0x6a6388,0x9a7a45][i%5]);
    scene.remove(npc);cityWorldRoot.add(npc);npc.scale.setScalar(.82);
    npc.position.set(i%2===0?-8.5:8.5,.12,-5-Math.floor(i/2)*13);
    npc.userData.npcId='earth-city-resident-'+(i+1);npc.userData.npcName=residents[i][0];npc.userData.personality=residents[i][1];npc.userData.scheduleOffset=i%3;
    npc.userData.cityDirection=i%3===0?-1:1;npc.userData.citySpeed=.65+(i%4)*.12;cityPedestrians.push(npc);
  }
  // A clearly marked return transporter keeps the city connected to the home base.
  const returnPad=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.55,.22,36),mat(0x17232d,.25,.8));returnPad.position.copy(cityReturnPoint);returnPad.position.y=.12;cityWorldRoot.add(returnPad);
  const returnRing=new THREE.Mesh(new THREE.TorusGeometry(1.28,.065,10,48),mat(0x55e9ff,.2,.5));returnRing.rotation.x=Math.PI/2;returnRing.position.set(cityReturnPoint.x,.27,cityReturnPoint.z);cityWorldRoot.add(returnRing);
  const returnTextCanvas=document.createElement('canvas');returnTextCanvas.width=512;returnTextCanvas.height=96;const returnCtx=returnTextCanvas.getContext('2d');returnCtx.fillStyle='#07131e';returnCtx.fillRect(0,0,512,96);returnCtx.fillStyle='#ffffff';returnCtx.font='bold 38px Arial';returnCtx.textAlign='center';returnCtx.textBaseline='middle';returnCtx.fillText('HOME BASE',256,48);
  const returnText=new THREE.Mesh(new THREE.PlaneGeometry(2.5,.48),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(returnTextCanvas),transparent:true,side:THREE.DoubleSide}));returnText.position.set(cityReturnPoint.x,2.5,cityReturnPoint.z);cityWorldRoot.add(returnText);
}
function enterEarthCity(){
  if(cityWorldMode)return;
  cityWorldMode=true;outside=true;skyBaseMode=false;missionActive=false;seated=false;layingDown=false;restingFurniture=null;attackHeld=false;
  // The home base is a separate location: hide its complete scene while the city is active.
  homeBaseObjects.forEach(object=>object.visible=false);
  controls.classList.remove('sky-mode');controls.classList.add('outside-mode');gameRoot.classList.add('mission-hud');
  scene.background=new THREE.Color(0x9bb9ca);scene.fog=new THREE.Fog(0x9bb9ca,65,190);
  buildEarthCity();player.position.set(9.2,.12,9.5);yaw=0;player.rotation.y=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='EXPLORE CITY';getUpBtn.style.display='none';
  objective.textContent='EARTH · CITY STREET  |  Walk the sidewalks, watch the traffic and explore the neighborhood.';
  toastMsg('ARRIVED ON EARTH · CITY DISTRICT');playSfx('travel');
}
function returnFromEarthCity(){
  if(!cityWorldMode)return;
  if(cityWorldRoot)scene.remove(cityWorldRoot);cityWorldRoot=null;cityCars=[];cityPedestrians=[];cityStreetLights=[];
  // Restore the same home base when the player returns from the city.
  homeBaseObjects.forEach(object=>object.visible=true);
  cityWorldMode=false;outside=false;skyBaseMode=false;missionActive=false;
  controls.classList.remove('outside-mode','sky-mode');gameRoot.classList.remove('mission-hud');
  scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);
  player.position.set(0,0,-15.2);yaw=0;player.rotation.y=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='USE SECTOR TRANSPORTER';
  updateHud();updateRoomActionPrompt();objective.textContent='HOME BASE · Welcome back. Your transporter is ready for another destination.';
  toastMsg('RETURNED TO HOME BASE');playSfx('travel');
}
function updateHouseDog(dt){
  if(!houseDog)return;
  houseDog.visible=!outside&&!cityWorldMode&&!missionActive;
  if(!houseDog.visible)return;
  const target=houseDogWaypoints[houseDogWaypoint];
  const dx=target.x-houseDog.position.x,dz=target.z-houseDog.position.z;
  const distance=Math.hypot(dx,dz);
  if(distance<.28){houseDogWaypoint=(houseDogWaypoint+1)%houseDogWaypoints.length;return;}
  const speed=1.05,step=Math.min(distance,speed*dt);
  houseDog.position.x+=dx/distance*step;houseDog.position.z+=dz/distance*step;
  houseDog.rotation.y=Math.atan2(-dx,-dz);
  houseDogClock+=dt*7.5;
  const stride=Math.sin(houseDogClock)*.42;
  houseDog.children.forEach((part)=>{if(part.isGroup&&part!==houseDog.children[1]){}});
  const legs=houseDog.children.filter(part=>part.userData.dogLeg);
  if(legs.length===4){legs[0].rotation.x=stride;legs[1].rotation.x=-stride;legs[2].rotation.x=-stride;legs[3].rotation.x=stride;}
  if(houseDog.userData.legs){const l=houseDog.userData.legs;l[0].rotation.x=stride;l[1].rotation.x=-stride;l[2].rotation.x=-stride;l[3].rotation.x=stride;}
  if(houseDog.userData.tail)houseDog.userData.tail.rotation.z=Math.sin(houseDogClock*1.7)*.32;
  if(houseDog.userData.head)houseDog.userData.head.rotation.x=Math.sin(houseDogClock*.65)*.035;
}
function updateEarthCity(dt){
  if(!cityWorldMode)return;
  const hour=dayClockHours,night=hour<6.5||hour>=19.5,commute=hour>=7&&hour<10,evening=hour>=16&&hour<19;
  const dayColor=new THREE.Color(0x9bb9ca),nightColor=new THREE.Color(0x18283c),blend=night?1:THREE.MathUtils.clamp((hour-17)/2.5,0,1)+THREE.MathUtils.clamp((6.5-hour)/2,0,1);
  scene.background=dayColor.clone().lerp(nightColor,Math.min(1,blend));if(scene.fog)scene.fog.color.copy(scene.background);cityStreetLights.forEach(light=>light.intensity=night?1.65:.12);
  for(const car of cityCars){const trafficFactor=commute||evening?1.22:hour>=11&&hour<15?.82:1;car.position.z+=car.userData.speed*trafficFactor*dt;if(car.userData.speed<0&&car.position.z<-132)car.position.z=12;if(car.userData.speed>0&&car.position.z>14)car.position.z=-132;}
  for(const npc of cityPedestrians){const offset=npc.userData.scheduleOffset||0,workHours=hour>=8+offset&&hour<17+offset,eveningWalk=hour>=17&&hour<21,active=workHours||eveningWalk||hour>=7&&hour<8;const pace=commute?1.25:evening?1.12:night?.28:1;npc.userData.citySpeed=(.55+offset*.1)*pace;if(active){npc.position.z+=npc.userData.cityDirection*npc.userData.citySpeed*dt;if(npc.position.z<-132){npc.position.z=10;npc.userData.cityDirection=1}else if(npc.position.z>12){npc.position.z=-132;npc.userData.cityDirection=-1}}npc.rotation.y=npc.userData.cityDirection>0?Math.PI:0;npc.userData.walkPhase=(npc.userData.walkPhase||0)+dt*(active?5:1.2);const stride=active?Math.sin(npc.userData.walkPhase)*.38:0;npc.userData.leftLeg.rotation.x=stride;npc.userData.rightLeg.rotation.x=-stride;npc.userData.leftArm.rotation.x=-stride*.58;npc.userData.rightArm.rotation.x=stride*.58;}
}
function updateCityActionPrompt(){
  if(!cityWorldMode)return;
  const nearReturn=player.position.distanceTo(cityReturnPoint)<3.2,npc=nearestCityNpc();
  actionBtn.textContent=nearReturn?'RETURN TO HOME BASE':npc?'TALK TO '+npc.userData.npcName:'EXPLORE CITY';
  objective.textContent=nearReturn?'HOME BASE TRANSPORTER · Step onto the pad and return home.':npc?'CITY RESIDENT · Talk to '+npc.userData.npcName+'. They can remember your conversations.':'EARTH · CITY STREET  |  Traffic, pedestrians and the neighborhood follow a daily rhythm.';
}
function enterSkyDeck(){
  outside=true;skyBaseMode=true;missionActive=false;gameRoot.classList.add('mission-hud');jumpingToMission=false;controls.classList.add('sky-mode');controls.classList.remove('outside-mode');attackHeld=false;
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
  if(!skyBaseMode||jumpingToMission)return;const atEdge=player.position.z<-26.2;const nearEntrance=player.position.z>-19.2;actionBtn.textContent=atEdge?'JUMP TO MISSION':(nearEntrance?'ENTER HOUSE':'WALK TO EDGE');
  objective.textContent=atEdge?'THE EDGE IS AHEAD  ·  Jump to launch your mission.':(nearEntrance?'OPEN ENTRANCE  ·  Walk forward to go back inside.':'SKY BASE  ·  Walk toward the open entrance to return home, or visit the glowing edge for missions.');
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
function spawnEnemy(big=false){const g=new THREE.Group();const material=new THREE.MeshStandardMaterial({color:big?0x512b2b:0x493b32,roughness:1});const body=new THREE.Mesh(new THREE.CapsuleGeometry(big? .52:.32,big? .8:.45,4,8),material);body.position.y=big?1.25:1;body.castShadow=true;g.add(body);const head=sphere(big? .3:.2,mats.skin,0,big?2.1:1.75,0);g.add(head);const eye=sphere(.055,new THREE.MeshBasicMaterial({color:0xe14b2e}),-.09,big?2.15:1.8,-.18);g.add(eye);const eye2=eye.clone();eye2.position.x=.09;g.add(eye2);scene.add(g);g.position.set((Math.random()-.5)*12,0,-28-Math.random()*12);g.userData={hp:big?5:2,big,speed:big?1.15:1.8};enemies.push(g)}
function shoot(){if(ammo<=0){if(!reloadUntil)reloadUntil=performance.now()+2200;return}ammo--;updateHud();const origin=player.position.clone().add(new THREE.Vector3(0,1.4,0));const direction=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));const mesh=sphere(.09,new THREE.MeshBasicMaterial({color:0xffd47b}),origin.x,origin.y,origin.z);scene.add(mesh);projectiles.push({mesh,velocity:direction.multiplyScalar(22),life:2})}
function toastMsg(s){toast.textContent=s;clearTimeout(toastMsg.t);toastMsg.t=setTimeout(()=>toast.textContent='',2300)}
function refreshBikeUnlockSign(){
  if(!bikeUnlockCtx||!bikeUnlockTexture)return;
  const ctx=bikeUnlockCtx;ctx.clearRect(0,0,1024,256);
  ctx.fillStyle='rgba(3,14,24,.88)';ctx.fillRect(0,0,1024,256);
  ctx.strokeStyle=playerLevel>=30?'#65f4c2':'#49e8ff';ctx.lineWidth=12;ctx.strokeRect(8,8,1008,240);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=playerLevel>=30?'#8dffd8':'#c8f8ff';ctx.font='bold 62px Arial';
  ctx.fillText(playerLevel>=30?'DIRTBIKE WORKSHOP UNLOCKED':'REACH LEVEL 30 TO UNLOCK',512,100);
  ctx.fillStyle='#ffffff';ctx.font='bold 38px Arial';ctx.fillText('PLAYER LEVEL '+playerLevel,512,184);
  bikeUnlockTexture.needsUpdate=true;
}
function gainPlayerXp(amount){
  if(playerLevel>=playerLevelCeiling)return;
  playerXp+=amount;let leveled=false;
  while(playerXp>=100&&playerLevel<playerLevelCeiling){playerXp-=100;playerLevel++;leveled=true}
  if(playerLevel>=playerLevelCeiling)playerXp=0;
  if(leveled){toastMsg('LEVEL UP · LEVEL '+playerLevel);playSfx('reward');if(playerLevel===30)toastMsg('LEVEL 30 REACHED · DIRTBIKE WORKSHOP UNLOCKED')}
  refreshBikeUnlockSign();
}
function updateHud(){
  const set=(id,value)=>{const el=document.getElementById(id);if(el)el.style.width=Math.max(0,Math.min(100,value))+'%'};
  set('healthFill',health);set('energyFill',energy);set('ammoFill',ammo/maxAmmo*100);
  const hp=document.getElementById('healthValue'),ep=document.getElementById('energyValue'),ap=document.getElementById('ammoValue');
  if(hp)hp.textContent=Math.ceil(health);if(ep)ep.textContent=Math.ceil(energy);if(ap)ap.textContent=ammo+'/'+maxAmmo;
  const money=document.getElementById('moneyValue'),ramEl=document.getElementById('ramValue');
  if(money)money.textContent='$'+coins.toLocaleString('en-US');if(ramEl)ramEl.textContent=ram.toLocaleString('en-US');
  const levelEl=document.getElementById('levelValue'),xpEl=document.getElementById('xpValue'),xpFill=document.getElementById('xpFill'),trackEl=document.getElementById('unlockValue');
  if(levelEl)levelEl.textContent='LVL '+playerLevel;
  if(xpEl)xpEl.textContent=playerLevel>=playerLevelCeiling?'MAX LEVEL':playerXp+' / 100 XP';
  if(xpFill)xpFill.style.width=(playerLevel>=playerLevelCeiling?100:Math.max(0,Math.min(100,playerXp)))+'%';
  if(trackEl)trackEl.textContent=Math.round(playerLevel/playerLevelCeiling*100)+'% LEVEL TRACK';
  if(stats)stats.textContent='LEVEL '+playerLevel+' · XP '+playerXp+'/100 · KILLS '+kills+' · MONEY 
function startGame(){
  if(started)return;
  const startButton=document.getElementById('startGameButton');
  try{
    if(!worldBuilt){buildHouse();worldBuilt=true;}
    player.visible=true;
    seated=false;layingDown=false;
    restingFurniture=null;
    player.position.set(0,.12,5.0);player.rotation.set(0,0,0);playerVelocity.set(0,0,0);yaw=0;
    player.userData.leftLeg.rotation.set(0,0,0);player.userData.rightLeg.rotation.set(0,0,0);player.userData.leftArm.rotation.set(0,0,0);player.userData.rightArm.rotation.set(0,0,0);
    started=true;
    gameRoot.classList.add('started');
    gameRoot.classList.remove('prestart','mission-hud');
    document.getElementById('startScreen').classList.add('hidden');
    controls.classList.remove('hidden');
    getUpBtn.style.display='none';
    actionBtn.style.display='inline-block';
    objective.textContent='Your sky home is your world. Decorate, upgrade, collect, and build your life here.';
    if(startButton)startButton.disabled=true;
    toastMsg('WELCOME HOME TO BLUUNBI ROOM');
  }catch(error){
    console.error('BLUUNBI ROOM failed to start:',error);
    if(startButton){startButton.disabled=false;startButton.textContent='TRY AGAIN';}
    const title=document.querySelector('#startScreen .startTitle');
    if(title)title.textContent='ROOM LOADING ERROR';
    let detail=document.getElementById('roomErrorDetail');
    if(!detail){
      detail=document.createElement('pre');
      detail.id='roomErrorDetail';
      detail.style.cssText='max-width:min(92vw,760px);max-height:28vh;overflow:auto;margin:12px 0 0;padding:12px 14px;border:1px solid #ff7777;background:#160b10;color:#ffdede;border-radius:8px;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,monospace;z-index:60';
      document.querySelector('#startScreen .start-center')?.appendChild(detail);
    }
    detail.textContent='STARTUP DIAGNOSTIC\\n'+String(error?.stack||error?.message||error);
  }
}
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // Smooth acceleration and braking replace the old instant on/off joystick motion.
  const desiredDirection=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const rawInputAmount=seated?0:Math.min(1,desiredDirection.length());
  if(desiredDirection.lengthSq()>1)desiredDirection.normalize();
  const bikeBonus=bikeBuild.frame&&bikeBuild.engine&&bikeBuild.wheels?1.65:1;
  const homeBoost=!outside?1.8:1;
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier*bikeBonus*homeBoost;
  if(!outside){energy=maxEnergy}else if(rawInputAmount>0&&energy>0)energy=Math.max(0,energy-dt*(missionActive?9:5));else energy=Math.min(maxEnergy,energy+dt*7);
  if(outside&&energy<=0)desiredDirection.set(0,0,0);
  const desiredVelocity=desiredDirection.multiplyScalar(speed);
  const response=rawInputAmount>.02?11.5:15.5;
  playerVelocity.lerp(desiredVelocity,1-Math.exp(-response*dt));
  if(seated)playerVelocity.set(0,0,0);
  const v=playerVelocity.clone();
  const inputAmount=Math.min(1,v.length()/Math.max(speed,.001));
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,dt);
  if(inputAmount>.12){sfxStepTimer-=dt;if(sfxStepTimer<=0){playSfx('footstep');sfxStepTimer=.39}}else sfxStepTimer=0;
  // Solid furniture collision. Stop only the blocked velocity axis so the player
  // keeps sliding smoothly along furniture instead of sticking at corners.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:-3.7,maxX:-.7,minZ:12.35,maxZ:16.35},
      {minX:.75,maxX:4.55,minZ:14.75,maxZ:16.65},
      ...(!shootingRangeUnlocked?[{minX:15.75,maxX:16.55,minZ:6,maxZ:14}]:[]),
      {minX:16,maxX:30,minZ:5.55,maxZ:6.45},
      {minX:16,maxX:30,minZ:13.55,maxZ:14.45},
      {minX:29.55,maxX:30.45,minZ:6,maxZ:14}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ)){player.position.x=previousX;playerVelocity.x=0;v.x=0}
      if(inside(player.position.x,player.position.z)){player.position.z=previousZ;playerVelocity.z=0;v.z=0}
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else if(!outside){player.position.x=THREE.MathUtils.clamp(player.position.x,-15.25,29.15);player.position.z=THREE.MathUtils.clamp(player.position.z,-17.25,17.25)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=1.16;player.position.x=restingFurniture.position.x-.58;player.position.z=restingFurniture.position.z-1.0;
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
  // Layer jump height over the movement pose, then settle back onto the floor.
}
function enterOutside(){enterSkyDeck()}
function returnToHomeBase(){
  if(!skyBaseMode)return;
  skyDeckObjects.forEach(object=>scene.remove(object));skyDeckObjects=[];
  skyBaseMode=false;outside=false;missionActive=false;jumpingToMission=false;
  controls.classList.remove('sky-mode','outside-mode');
  gameRoot.classList.remove('mission-hud');
  player.position.set(0,0,-16.15);yaw=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='LEAVE HOUSE';
  updateHud();updateRoomActionPrompt();
  objective.textContent='HOME BASE  ·  Walk through the open entrance to visit your sky base.';
  toastMsg('WELCOME HOME');
}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;updateHud();if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU RECOVERED')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;ram+=5;scrap+=e.userData.big?3:1;gainPlayerXp(25);updateHud();toastMsg('+'+(e.userData.big?3:1)+' SCRAP · +5 RAM · +$10 · +25 XP')}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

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
const weaponBlueprints=[
 {family:'PISTOL',name:'Sidekick',level:5,ram:100,type:'pistol'},
 {family:'PISTOL',name:'Viper',level:7,ram:175,type:'pistol'},
 {family:'PISTOL',name:'Magnum',level:9,ram:250,type:'pistol'},
 {family:'PISTOL',name:'Ranger',level:12,ram:350,type:'pistol'},
 {family:'PISTOL',name:'Phantom',level:16,ram:500,type:'pistol'},
 {family:'MACHINE GUN',name:'Buzzsaw',level:10,ram:600,type:'machine'},
 {family:'MACHINE GUN',name:'Rattler',level:15,ram:800,type:'machine'},
 {family:'MACHINE GUN',name:'Cyclone',level:20,ram:1000,type:'machine'},
 {family:'MACHINE GUN',name:'Bulldog',level:25,ram:1250,type:'machine'},
 {family:'MACHINE GUN',name:'Thunder',level:29,ram:1500,type:'machine'},
 {family:'AUTOMATIC',name:'AR-Scout',level:30,ram:1800,type:'automatic'},
 {family:'AUTOMATIC',name:'Striker',level:38,ram:2200,type:'automatic'},
 {family:'AUTOMATIC',name:'Vandal',level:46,ram:2600,type:'automatic'},
 {family:'AUTOMATIC',name:'Tempest',level:54,ram:3000,type:'automatic'},
 {family:'AUTOMATIC',name:'Dominion',level:59,ram:3500,type:'automatic'},
 {family:'BAZOOKA',name:'RPG-Scout',level:60,ram:4500,type:'bazooka'},
 {family:'BAZOOKA',name:'Warhead',level:85,ram:6000,type:'bazooka'},
 {family:'BAZOOKA',name:'Siegebreaker',level:110,ram:7500,type:'bazooka'},
 {family:'BAZOOKA',name:'Titan',level:135,ram:9000,type:'bazooka'},
 {family:'BAZOOKA',name:'Oblivion',level:165,ram:12000,type:'bazooka'}
];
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
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'? .24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function playSfx(kind='interact'){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const now=audioContext.currentTime;
    const presets={footstep:[105,.045,'triangle',.018],interact:[540,.11,'sine',.045],reward:[880,.22,'sine',.055],travel:[310,.34,'sawtooth',.035],menu:[620,.075,'triangle',.025]};
    const [frequency,duration,wave,volume]=presets[kind]||presets.interact;const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=wave;osc.frequency.setValueAtTime(frequency,now);if(kind==='travel')osc.frequency.exponentialRampToValueAtTime(920,now+duration);if(kind==='reward')osc.frequency.exponentialRampToValueAtTime(1320,now+duration);gain.gain.setValueAtTime(volume*audioVolume,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+duration+.015);
  }catch(_){}
}

const battleWorlds=[
{id:'warehouse',name:'EARTH · WAREHOUSE DISTRICT',tag:'Cargo lanes · forklifts · stacked containers',sky:0x9ba8b2,fog:0x77838c,floor:0x41494d,accent:0xf2a64a,tint:'#553d27',kind:'warehouse'},
{id:'beach',name:'EARTH · TROPICAL BEACH',tag:'White sand · palms · shoreline bunkers',sky:0x75c9e8,fog:0x7dbbd0,floor:0xd7c18e,accent:0x50d5e9,tint:'#174d5a',kind:'beach'},
{id:'mars',name:'MARS · RED FRONTIER',tag:'Rust dunes · research domes · rock cover',sky:0xc96f4b,fog:0xa64d36,floor:0x8d4937,accent:0xff9a66,tint:'#613021',kind:'mars'},
{id:'neptune',name:'NEPTUNE · FROZEN OCEAN',tag:'Blue ice · frozen ridges · alien sea',sky:0x315d9a,fog:0x244a82,floor:0x8bb9d5,accent:0x75eaff,tint:'#153e70',kind:'neptune'},
{id:'moon',name:'MOON · LUNAR OUTPOST',tag:'Crater fields · moon base · rover wrecks',sky:0x18202c,fog:0x333e4c,floor:0x777d84,accent:0xd7e5f4,tint:'#39424d',kind:'moon'},
{id:'jungle',name:'JUNGLE PLANET · OVERGROWTH',tag:'Dense canopy · ancient ruins · vines',sky:0x3d8465,fog:0x315d49,floor:0x405d39,accent:0x7df0a1,tint:'#1c4c35',kind:'jungle'},
{id:'cybercity',name:'CYBER CITY · NEON DISTRICT',tag:'Neon towers · street barricades · skybridges',sky:0x111b3d,fog:0x20254b,floor:0x242a3a,accent:0xff55d8,tint:'#42204d',kind:'cybercity'},
{id:'volcano',name:'ASHFALL · VOLCANIC WORLD',tag:'Basalt fields · lava channels · ash clouds',sky:0x4a2827,fog:0x47221f,floor:0x282326,accent:0xff6b35,tint:'#55251e',kind:'volcano'},
{id:'desert',name:'DESERT · CANYON BASE',tag:'Sandstone cliffs · canyon paths · outpost',sky:0xe3ad6f,fog:0xb77c49,floor:0xb38a5d,accent:0xffd18a,tint:'#64452b',kind:'desert'},
{id:'orbital',name:'ORBITAL STATION · ZERO-G SECTOR',tag:'Space corridors · reactor core · starfield',sky:0x090f22,fog:0x121c36,floor:0x343e50,accent:0x68d9ff,tint:'#183c58',kind:'orbital'}
];
function buildBattleWorld(world){
  const root=new THREE.Group();battleWorldRoot=root;scene.add(root);
  const mat=(color,roughness=.82,metalness=0,emissive=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:emissive?1.25:0});
  const addBox=(w,h,d,material,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;root.add(m);return m};
  const addSphere=(r,material,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;root.add(m);return m};
  const addCylinder=(rt,rb,hh,material,x,y,z,segments=10)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,hh,segments),material);m.position.set(x,y,z);m.castShadow=true;root.add(m);return m};
  const floor=mat(world.floor,.96),dark=mat(0x202831,.75,.35),cover=mat(world.kind==='warehouse'?0x65727a:world.kind==='beach'?0xb9a47b:world.kind==='mars'?0x6f382e:world.kind==='neptune'?0x527d9f:world.kind==='moon'?0x555e68:world.kind==='jungle'?0x40553a:world.kind==='cybercity'?0x34384d:world.kind==='volcano'?0x302a2b:world.kind==='desert'?0x9a7048:0x586b7b,.88,.12),glow=mat(world.accent,.32,.35,world.accent);
  root.add(new THREE.HemisphereLight(world.sky,world.floor,world.kind==='orbital'?.75:1.05));
  const key=new THREE.DirectionalLight(0xffe6c8,world.kind==='moon'?.55:world.kind==='orbital'?.7:1.65);key.position.set(-18,28,15);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-32;key.shadow.camera.right=32;key.shadow.camera.top=58;key.shadow.camera.bottom=-58;root.add(key);
  const fill=new THREE.PointLight(world.accent,world.kind==='orbital'?2.2:1.35,58);fill.position.set(0,8,-32);root.add(fill);
  addBox(48,.8,112,floor,0,-.55,-43);
  // Raised side boundaries keep the combat lane readable and prevent the player drifting off the map.
  addBox(1.2,5,112,dark,-23,2,-43);addBox(1.2,5,112,dark,23,2,-43);
  addBox(48,5,1.2,dark,0,2,-99);
  for(let z=-8;z>=-92;z-=14){addBox(46,.08,.16,glow,0,.03,z)}
  // Every world gets a different silhouette, landmarks and cover arrangement.
  if(world.kind==='warehouse'){
    for(let z=-8;z>=-88;z-=16){for(const x of [-14,14]){addBox(8,5,7,cover,x,2.5,z);addBox(8,.18,7,dark,x,5.1,z)}}
    for(let z=-4;z>=-90;z-=12)for(const x of [-6,6]){addBox(3.4,2.4,2.8,cover,x,1.2,z);addBox(3.5,.12,2.9,glow,x,2.45,z)}
    addBox(34,.45,1.2,dark,0,9,-35);addBox(.5,8,.5,glow,-16,4,-35);addBox(.5,8,.5,glow,16,4,-35);
    for(let x=-17;x<=17;x+=5)addBox(.12,.12,4,glow,x,8.7,-35);
  }else if(world.kind==='beach'){
    const sea=mat(0x168cae,.25,.2),foam=mat(0xc5f5ef,.38,0,0x3b8c91);
    addBox(12,.35,112,sea,30,-.28,-43);addBox(2,.12,112,foam,22,-.05,-43);
    for(let z=-8;z>=-88;z-=18){for(const x of [-15,15]){addCylinder(.22,.38,4,mat(0x765039),x,2,z);addSphere(1.9,mat(0x24734f),x,4.4,z,1.6,.42,1.1)}}
    for(let z=-12;z>=-84;z-=18){addBox(4,2.2,3,cover,-7,1.1,z);addBox(4,2.2,3,cover,7,1.1,z-7)}
    addBox(10,3,5,mat(0xe6d7b7),0,1.5,-91);addBox(10,.2,5,glow,0,3.1,-91);
  }else if(world.kind==='mars'){
    for(let z=-8;z>=-90;z-=10)for(const side of [-1,1]){addSphere(1.8,cover,side*(12+(z%3)),.9,z,1.5,.9,1.2);if(z%20===-8)addBox(5,3,5,dark,side*16,1.5,z-5)}
    for(const z of [-22,-52,-82]){addCylinder(4,4,3,mat(0x9b8a7c,.55,.25),0,1.5,z,16);addSphere(2.4,mat(0x6e9ba6,.2,.2),0,4,z,1.5,.75,1.5);addBox(7,.2,.3,glow,0,3.1,z-2.5)}
  }else if(world.kind==='neptune'){
    const ice=mat(0x9bd8f4,.24,.22),deep=mat(0x164d7b,.25,.35);
    addBox(8,.12,112,deep,28,-.3,-43);addBox(8,.12,112,deep,-28,-.3,-43);
    for(let z=-8;z>=-92;z-=9)for(const x of [-17,17]){const shard=addCylinder(.15,1.2,5+(Math.abs(z)%4),ice,x,2,z,5);shard.rotation.z=(x<0?.16:-.16)}
    for(let z=-15;z>=-85;z-=18)for(const x of [-8,8])addBox(5,2.8,4,cover,x,1.4,z);
    for(const z of [-28,-58,-88])addSphere(1.4,glow,0,1.1,z,2.5,.18,1.8);
  }else if(world.kind==='moon'){
    const crater=mat(0x454d58,.98),hab=mat(0xaab7c3,.5,.45);
    for(let z=-8;z>=-90;z-=14)for(const x of [-15,15]){addSphere(3,crater,x,-.1,z,1.8,.24,1.4);addBox(5,3,5,cover,x,1.5,z-5)}
    for(const z of [-24,-58,-88]){addCylinder(3.5,3.5,4,hab,0,2,z,16);addSphere(2.1,mat(0x7098aa,.22,.25),0,4.1,z,1.3,.8,1.3);addBox(8,.16,.18,glow,0,2,z-3.6)}
  }else if(world.kind==='jungle'){
    const trunk=mat(0x523c2b),leaf=mat(0x23633e),ruin=mat(0x7a8061);
    for(let z=-6;z>=-94;z-=8)for(const x of [-18,18]){addCylinder(.35,.55,7,trunk,x,3.5,z,8);addSphere(3,leaf,x,7,z,1.2,.75,1.1);addSphere(2.2,leaf,x+(x>0?-2:2),7.5,z+2,1.3,.8,1.2)}
    for(let z=-16;z>=-88;z-=18){for(const x of [-8,8]){addBox(4,3,3,ruin,x,1.5,z);addBox(.45,5,.45,ruin,x-2,2.5,z);addBox(.45,5,.45,ruin,x+2,2.5,z)}}
    for(let z=-20;z>=-90;z-=22){const vine=addCylinder(.08,.08,11,leaf,0,5,z,6);vine.rotation.z=.55}
  }else if(world.kind==='cybercity'){
    const tower=mat(0x1b2941,.32,.6),glass=mat(0x142b47,.16,.55);
    for(let z=-8;z>=-94;z-=14)for(const x of [-16,16]){addBox(7,12,8,tower,x,6,z);for(let y=2;y<11;y+=2.5)addBox(6,.12,.12,glow,x,y,z+4.08);addBox(5,7,.08,glass,x,5,z+4.15)}
    for(let z=-18;z>=-88;z-=28){addBox(34,.55,1.2,dark,0,7,z);addBox(34,.12,.14,glow,0,7.32,z)}
    for(let z=-12;z>=-90;z-=20)for(const x of [-7,7]){addBox(3,2.8,2.6,dark,x,1.4,z);addBox(3.1,.12,.12,glow,x,2.85,z)}
  }else if(world.kind==='volcano'){
    const lava=mat(0xff4c16,.25,0,0xff2b00),basalt=mat(0x201c20,.98);
    for(const x of [-15,15]){addBox(5,.3,112,lava,x,-.15,-43);for(let z=-8;z>=-90;z-=12)addSphere(2,basalt,x+(x<0?-2:2),1,z,1.5,.7,1.2)}
    for(let z=-10;z>=-90;z-=16)for(const x of [-8,8])addBox(5,2.5,4,cover,x,1.25,z);
    for(let z=-20;z>=-88;z-=22){const smoke=addSphere(2.2,mat(0x4b4545,.98),-17,8,z,1.3,2.2,1.3)}
    for(let z=-18;z>=-90;z-=18)addSphere(.35,lava,(z%2? -5:5),.2,z,2,.3,1.4);
  }else if(world.kind==='desert'){
    const sandstone=mat(0xb88a58),ridge=mat(0x805b3c);
    for(const x of [-19,19]){addBox(7,16,112,sandstone,x,7,-43);for(let z=-8;z>=-90;z-=18)addBox(7,2,6,ridge,x+(x<0?1:-1),15,z)}
    for(let z=-14;z>=-90;z-=18)for(const x of [-8,8]){addBox(5,3,4,cover,x,1.5,z);addBox(5.2,.15,4.2,glow,x,3.1,z)}
    for(const z of [-25,-58,-88]){addBox(12,1,2,sandstone,0,6,z);addBox(1.4,6,2,sandstone,-5.3,3,z);addBox(1.4,6,2,sandstone,5.3,3,z)}
  }else if(world.kind==='orbital'){
    const panel=mat(0x526276,.45,.65),glass=mat(0x07182d,.12,.65),star=mat(0xd9f3ff,.2,.2,0x9bcfff);
    for(let z=-8;z>=-96;z-=12){for(const x of [-20,20]){addBox(4,8,8,panel,x,4,z);addBox(.12,7,7,glow,x+(x<0?2.05:-2.05),4,z)}}
    for(let z=-16;z>=-88;z-=24){addBox(38,.35,1,panel,0,8,z);addBox(9,5,.12,glass,0,4,z-2)}
    for(let z=-12;z>=-96;z-=12){addBox(44,.1,.12,glow,0,.12,z)}
    for(let i=0;i<46;i++){const x=((i*37)%43)-21,y=5+(i%7)*1.7,z=-4-((i*19)%92);addSphere(.045,star,x,y,z)}
    addCylinder(2.8,2.8,5,glow,0,2,-90,20);addSphere(2,mat(0x76dfff,.15,.45,0x268dff),0,5,-90,1,1,1);
  }
  // Tactical cover islands and illuminated route markers appear in every arena.
  for(let i=0;i<8;i++){const z=-13-i*10,x=(i%2? -1:1)*(5.5+(i%3)*1.5);addBox(3.2,1.55,2.6,cover,x,.78,z);addBox(3.25,.08,2.65,glow,x,1.6,z)}
  const entry=mat(0x17232d,.4,.5);addBox(12,5,1.4,entry,0,2.5,-96);addBox(8,.22,.16,glow,0,5.1,-95.2);
}
function clearBattleActors(){
  for(const e of enemies)scene.remove(e);enemies.length=0;
  for(const p of projectiles)scene.remove(p.mesh);projectiles.length=0;
}
function enterBattleWorld(id){
  const world=battleWorlds.find(item=>item.id===id);if(!world)return;
  if(battleWorldRoot)scene.remove(battleWorldRoot);clearBattleActors();
  if(cityWorldRoot){scene.remove(cityWorldRoot);cityWorldRoot=null;cityWorldMode=false}
  battleWorldMode=true;activeBattleWorld=world;outside=true;skyBaseMode=false;missionActive=true;seated=false;layingDown=false;restingFurniture=null;attackHeld=false;gameTime=0;kills=0;health=100;ammo=maxAmmo;
  homeBaseObjects.forEach(object=>object.visible=false);skyDeckObjects.forEach(object=>object.visible=false);
  controls.classList.remove('sky-mode');controls.classList.add('outside-mode');gameRoot.classList.add('mission-hud');
  scene.background=new THREE.Color(world.sky);scene.fog=new THREE.Fog(world.fog,35,135);
  buildBattleWorld(world);player.position.set(0,.12,12);playerVelocity.set(0,0,0);yaw=0;player.rotation.y=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='RETURN TO SKY BASE';getUpBtn.style.display='none';
  objective.textContent=world.name+' · DEPLOYED  |  Clear the combat lane and push toward the enemy outpost.';
  updateHud();closeWorldSelector();toastMsg('DEPLOYED · '+world.name);playSfx('travel');
}
function returnFromBattleWorld(){
  if(!battleWorldMode)return;
  if(battleWorldRoot)scene.remove(battleWorldRoot);battleWorldRoot=null;clearBattleActors();activeBattleWorld=null;
  battleWorldMode=false;missionActive=false;outside=false;skyBaseMode=false;gameTime=0;attackHeld=false;playerVelocity.set(0,0,0);
  homeBaseObjects.forEach(object=>object.visible=true);skyDeckObjects.forEach(object=>object.visible=true);
  controls.classList.remove('outside-mode','sky-mode');gameRoot.classList.remove('mission-hud');
  scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);
  player.position.set(0,0,-15.2);yaw=0;player.rotation.y=0;camera.position.set(0,5,2);
  actionBtn.style.display='inline-block';actionBtn.textContent='SELECT WORLD';updateHud();updateRoomActionPrompt();
  objective.textContent='SKY BASE · Home restored. Use the transporter or your phone to deploy to another world.';
  toastMsg('RETURNED TO SKY BASE');playSfx('travel');
}
function renderWorldCards(){
  const grid=document.getElementById('worldGrid');if(!grid)return;
  grid.innerHTML=battleWorlds.map(world=>'<button class="worldCard" type="button" data-world="'+world.id+'" style="--world-accent:#'+world.accent.toString(16).padStart(6,'0')+';--world-tint:'+world.tint+'"><strong>'+world.name+'</strong><span>'+world.tag+'</span><em>DEPLOY →</em></button>').join('');
  grid.querySelectorAll('[data-world]').forEach(button=>button.addEventListener('click',()=>enterBattleWorld(button.dataset.world)));
}

function openWorldSelector(){if(worldSelector){worldSelector.classList.add('open');playSfx('menu')}}
function closeWorldSelector(){if(worldSelector)worldSelector.classList.remove('open');playSfx('menu')}
function rememberNpcInteraction(npc){const id=npc.userData.npcId||'city-resident',memory=npcMemories[id]||{visits:0,topics:[]};memory.visits=(memory.visits||0)+1;memory.lastSeenHour=Number(dayClockHours.toFixed(2));memory.topics=Array.from(new Set([...(memory.topics||[]),'greeted'])).slice(-8);npcMemories[id]=memory;try{localStorage.setItem('bluunbi_npc_memories',JSON.stringify(npcMemories))}catch(_){}return memory}
function interactWithCityNpc(npc){
  const memory=rememberNpcInteraction(npc),name=npc.userData.npcName||'Resident';
  const dialogue={
    curious:'Have you explored the blocks farther down the street?',
    cautious:'Keep an eye on the traffic around here.',
    upbeat:'Good day! The neighborhood is lively, isn’t it?',
    observant:'The traffic gets busier around commuting hours.',
    neighborly:'Welcome to the neighborhood. It’s good to see you.',
    energetic:'There’s always something happening on this street!',
    thoughtful:'The city feels different as the day goes on.',
    bold:'Take a look around. There’s more to this district than the main road.',
    relaxed:'No rush. Take your time exploring the neighborhood.',
  };
  const greeting=dialogue[npc.userData.personality]||dialogue.neighborly;
  toastMsg(memory.visits>1?name+': Good to see you again. '+greeting:name+': '+greeting);
  objective.textContent=memory.visits>1?name+' remembers you · '+memory.visits+' conversations.':name+' · First conversation saved. Come back and they will remember you.';
  playSfx('interact');
}
function nearestCityNpc(){if(!cityWorldMode)return null;let chosen=null,best=2.65;for(const npc of cityPedestrians){const d=player.position.distanceTo(npc.position);if(d<best){best=d;chosen=npc}}return chosen}
function spawnPartnerOnBed(){if(partnerFigure||!partnerType)return;const g=new THREE.Group();const outfit=new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x9b5a9c:0x3d7198,roughness:.8}),skinMat=new THREE.MeshStandardMaterial({color:0xb98263,roughness:.9});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.48,5,10),outfit);body.position.set(0,.08,0);body.rotation.z=Math.PI/2;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.19,14,12),skinMat);head.position.set(-.53,.16,-.02);g.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x30201d:0x211a17}));hair.position.set(-.57,.28,.02);g.add(hair);g.position.set(5.15,.94,5.8);g.rotation.y=Math.PI/2;scene.add(g);partnerFigure=g}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>MONEY: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' MONEY')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);playSfx('reward');showDesktop(0)}));
  }else if(tab===1){
const rc=100*homeLevel,mc=250*homeLevel,rel=partnerType?(relationshipPoints>=100?'PARTNER UNLOCKED · Shared bed time available':'Relationship progress · '+relationshipPoints+'/100'):'Choose a partner to begin building a relationship.';
desktopContent.innerHTML='<div class="desktopCard"><strong>PLAYER DEVELOPMENT</strong><p>Track your character growth and home-base progress.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>LEVEL XP</span><strong>'+playerXp+'/100</strong></div><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Money</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>RAM collected</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>HOME LEVEL '+homeLevel+'</strong><p>Upgrade your home to unlock a more luxurious lifestyle and future rooms.</p><div class="desktopRow"><span>Upgrade cost</span><strong>'+rc+' RAM + $'+mc+'</strong></div><button class="desktopAction" id="upgradeHome">UPGRADE HOME</button></div><div class="desktopCard"><strong>RELATIONSHIPS</strong><p>Build an adult relationship through quality time at home. At 100 relationship points, your partner can relax with you on your bed.</p><p><strong>'+rel+'</strong></p>'+(partnerType?'<div class="desktopRow"><span>Relationship points</span><strong>'+relationshipPoints+'/100</strong></div><button class="desktopAction" id="qualityTime">SPEND QUALITY TIME · +10 POINTS</button>':'<button class="desktopAction" id="chooseGirlfriend">MEET A GIRLFRIEND</button><button class="desktopAction" id="chooseBoyfriend">MEET A BOYFRIEND</button>')+'</div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div>';
desktopContent.querySelector('#upgradeHome').addEventListener('click',()=>{if(ram<rc||coins<mc){toastMsg('NOT ENOUGH RAM OR MONEY');return}ram-=rc;coins-=mc;homeLevel++;updateHud();playUiTone(760);showDesktop(1);toastMsg('HOME UPGRADED TO LEVEL '+homeLevel)});
const gf=desktopContent.querySelector('#chooseGirlfriend'),bf=desktopContent.querySelector('#chooseBoyfriend');
if(gf)gf.addEventListener('click',()=>{partnerType='girlfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
if(bf)bf.addEventListener('click',()=>{partnerType='boyfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
const qt=desktopContent.querySelector('#qualityTime');if(qt)qt.addEventListener('click',()=>{relationshipPoints=Math.min(100,relationshipPoints+10);relationshipLevel=Math.floor(relationshipPoints/25)+1;showDesktop(1);toastMsg(relationshipPoints>=100?'RELATIONSHIP LEVEL MAXED · BED TIME UNLOCKED':'RELATIONSHIP +10 POINTS')});

  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  const menuIcon=(label,shape)=>'<svg viewBox="0 0 64 56" role="img" aria-label="'+label+' hologram" style="width:64px;height:52px;flex:0 0 64px;filter:drop-shadow(0 0 5px #45dcff)"><g fill="rgba(61,220,255,.13)" stroke="#72edff" stroke-width="2.2" stroke-linejoin="round">'+shape+'</g><path d="M4 52h56" stroke="#42dfff" stroke-opacity=".5"/></svg>';
  const iconShapes={
    shield:'<path d="M32 4l21 9v14c0 13-9 22-21 26C20 49 11 40 11 27V13z"/><path d="M21 28l8 8 15-17"/>',
    pet:'<circle cx="32" cy="31" r="17"/><path d="M17 18l-7-9 13 3m24 6 7-9-13 3"/><circle cx="26" cy="29" r="2"/><circle cx="38" cy="29" r="2"/><path d="M28 38q4 4 8 0"/>',
    kit:'<path d="M10 17h44v34H10zM22 17v-7h20v7M32 25v18m-9-9h18"/>',
    frame:'<path d="M9 39l12-20h22l12 20z"/><circle cx="15" cy="43" r="8"/><circle cx="49" cy="43" r="8"/>',
    engine:'<rect x="17" y="16" width="30" height="34" rx="4"/><circle cx="32" cy="33" r="9"/><path d="M23 8v8m18-8v8M23 50v5m18-5v5M9 25h8m30 0h8"/>',
    wheel:'<circle cx="32" cy="29" r="22"/><circle cx="32" cy="29" r="8"/><path d="M32 7v14m0 16v14M10 29h14m16 0h14M16 13l11 11m10 10 11 11M48 13L37 24M27 34L16 45"/>',
    gun:'<path d="M7 21h37l12 8H35l-5 18h-8l2-18H7z"/><path d="M20 21v-7h16v7"/>',
    cuff:'<rect x="10" y="16" width="44" height="31" rx="7"/><path d="M19 16v-6h26v6M23 31h18M32 22v18"/>'
  };
  const hologram=(label,type)=>menuIcon(label,iconShapes[type]||iconShapes.kit);

  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='transporter'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / SECTOR TRANSPORT';
    desktopContent.innerHTML='<div class="desktopCard"><strong>SELECT A DESTINATION</strong><p>Choose a world to travel to from your home base.</p></div><div class="desktopCard"><div class="desktopRow"><strong>EARTH · CITY DISTRICT</strong><span>SECTOR 01</span></div><p>A modern city street with sidewalks, moving traffic, pedestrians and neighborhood buildings.</p><button class="desktopAction" id="travelEarthCityDesktop">TRAVEL TO THIS PLACE</button></div><div class="desktopCard"><strong>MORE WORLDS & LOCATIONS</strong><p>New destinations will be added here as we build them.</p><div class="desktopHint">ADDITIONAL SECTORS · COMING LATER</div></div>';
    desktopContent.querySelector('#travelEarthCityDesktop').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';enterEarthCity();playUiTone(760)});
    return;
  }
  if(kind==='wardrobe'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / WARDROBE';
    const clothing=shopCatalog.filter(item=>item.category==='Gear'&&ownedItems.includes(item.name));
    desktopContent.innerHTML='<div class="desktopCard"><strong>YOUR CLOSET</strong><p>Clothing and gear you purchase in the Shop will be stored here for changing before you head out.</p></div><div class="desktopCard"><strong>OWNED CLOTHING & GEAR</strong><p>'+(clothing.length?clothing.map(item=>item.name).join(' · '):'No clothing owned yet. Visit the Shop to buy your first outfit pieces.')+'</p></div><div class="desktopHint">Changing the character model into purchased outfits is not connected yet.</div>';
    return;
  }
  if(kind==='weapon'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / WEAPON FORGE';
    const groups=['PISTOL','MACHINE GUN','AUTOMATIC','BAZOOKA'];
    const weaponHologram=(weapon)=>{ 
      const shapes={
        'PISTOL':'<path d="M14 25h42l9 8h-18l-5 17h-9l2-17H14z"/><path d="M28 25v-7h20v7"/>',
        'MACHINE GUN':'<path d="M8 27h55v9H8z"/><path d="M17 27v-8h18v8M63 29h17v5H63M26 36l-4 15h9l7-15M44 36v12h8V36"/>',
        'AUTOMATIC':'<path d="M7 25h48l12 6h13v7H56l-8 12h-9l3-12H7z"/><path d="M21 25v-8h18v8M62 25v-7h5v7"/>',
        'BAZOOKA':'<path d="M9 24h60v13H9z"/><path d="M69 21l13 9.5L69 41zM22 37l-5 14h11l7-14M42 37v11h8V37"/>'
      };
      return '<svg viewBox="0 0 88 64" role="img" aria-label="'+weapon.family+' hologram" style="width:76px;height:54px;flex:0 0 76px;filter:drop-shadow(0 0 5px #45dcff)"><g fill="rgba(61,220,255,.13)" stroke="#72edff" stroke-width="2.2" stroke-linejoin="round">'+shapes[weapon.family]+'</g><path d="M5 57h78" stroke="#42dfff" stroke-opacity=".5" stroke-width="1"/></svg>';
    };
    desktopContent.innerHTML='<div class="desktopCard"><strong>WEAPON BLUEPRINT ARCHIVE</strong><p>Twenty holographic weapon designs are on display. Every blueprint is currently locked. Character level and RAM requirements are previews only; weapon unlocking and equipping are not active yet.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div>'+groups.map(group=>'<div class="desktopCard"><strong>'+group+' SERIES</strong><div class="desktopHint">Five designs · all currently locked</div>'+weaponBlueprints.filter(w=>w.family===group).map(w=>'<div class="desktopRow" style="align-items:center;gap:12px"><span style="display:flex;align-items:center;gap:10px;min-width:0">'+weaponHologram(w)+'<span>'+w.name+' · LEVEL '+w.level+'</span></span><strong>'+w.ram+' RAM · LOCKED</strong></div>').join('')+'</div>').join('')+'<div class="desktopHint">The archive previews the long-term weapon path. No weapon can be claimed or equipped from this screen yet.</div>';
    return;
  }
  if(kind==='customizeGuns'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / CUSTOMIZE GUNS';
    desktopContent.innerHTML='<div class="desktopCard"><strong>WRIST-GUN FORGE</strong><p>Design a personal weapon style by forging its components. Choose one of three wrist-gun frames: Pulse Cuff, Arc Caster or Nova Bracer.</p><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div><div class="desktopCard"><strong>THREE FORGE BAYS</strong><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Pulse Cuff','cuff')+'PULSE CUFF</span><strong>WRIST GUN I</strong></div><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Arc Caster','gun')+'ARC CASTER</span><strong>WRIST GUN II</strong></div><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Nova Bracer','cuff')+'NOVA BRACER</span><strong>WRIST GUN III</strong></div></div><div class="desktopCard"><strong>COMPONENT FORGING</strong><p>Each component will require RAM before its forge timer begins. Example: a component with an eight-hour build time must finish its full eight-hour timer. This is a visual design preview; crafting, timers and purchases are not active yet.</p></div>';
    return;
  }
  if(kind==='bike'){
    const stages=[{key:'frame',name:'REPAIR FRAME',ram:60,money:80,scrap:8,desc:'Straighten the bent frame and replace damaged brackets.'},{key:'engine',name:'REBUILD ENGINE',ram:100,money:140,scrap:12,desc:'Fit a rebuilt engine and reconnect the fuel and drive systems.'},{key:'wheels',name:'FIT WHEELS & TIRES',ram:80,money:100,scrap:10,desc:'Replace the missing wheel parts and fit off-road tires.'}];
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / DIRTBIKE WORKSHOP';
    const complete=stages.every(x=>bikeBuild[x.key]);
    desktopContent.innerHTML='<div class="desktopCard"><strong>YOUR FIRST DIRTBIKE</strong><p>The bike is broken down. Bring back SCRAP, RAM and MONEY from the open world to rebuild it piece by piece.</p><div class="desktopRow"><span>RAM</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>MONEY</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>SCRAP</span><strong>'+scrap+'</strong></div><div class="desktopHint">Each repair stays completed when you return to this workshop.</div></div>'+stages.map(x=>'<div class="desktopCard"><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram(x.name,x.key==='frame'?'frame':x.key==='engine'?'engine':'wheel')+x.name+'</span><strong>'+(bikeBuild[x.key]?'REPAIRED':'NEEDS PARTS')+'</strong></div><p>'+x.desc+'</p><div class="desktopHint">'+x.ram+' RAM · $'+x.money+' MONEY · '+x.scrap+' SCRAP</div><button class="desktopAction" data-bike-stage="'+x.key+'" '+(bikeBuild[x.key]?'disabled':'')+'>'+(bikeBuild[x.key]?'COMPLETED':'REPAIR · '+x.name)+'</button></div>').join('')+'<div class="desktopCard"><strong>'+(complete?'DIRTBIKE RESTORED!':'PROJECT STATUS')+'</strong><p>'+(complete?'Your dirtbike is ready for faster travel.':'Finish all three repairs to complete your dirtbike.')+'</p></div>';
    desktopContent.querySelectorAll('[data-bike-stage]').forEach(button=>button.addEventListener('click',()=>{const stage=stages.find(x=>x.key===button.dataset.bikeStage);if(!stage||bikeBuild[stage.key])return;if(ram<stage.ram||coins<stage.money||scrap<stage.scrap){toastMsg('YOU NEED MORE RAM, MONEY OR SCRAP');playUiTone(180);return}ram-=stage.ram;coins-=stage.money;scrap-=stage.scrap;bikeBuild[stage.key]=true;if(stage.key==='frame'&&bikeVisualParts.frame)bikeVisualParts.frame.material=bikePaint;if(stage.key==='engine'&&bikeVisualParts.engine)bikeVisualParts.engine.material=bikeGlow;if(stage.key==='wheels'&&bikeVisualParts.frontWheel)bikeVisualParts.frontWheel.visible=true;if(stages.every(x=>bikeBuild[x.key])){dirtbikeRig.scale.setScalar(1.08);toastMsg('DIRTBIKE RESTORED · FASTER TRAVEL UNLOCKED')}updateHud();playUiTone(760);showStation('bike')}));
    return;
  }
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Field Kit','kit')+'FIELD KIT</span><strong>60 MONEY</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 MONEY</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram(info.label,kind==='gear'?'shield':'pet')+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' MONEY</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' MONEY</button></div><div class="desktopHint">Earn MONEY, RAM and SCRAP outside by defeating enemies. These upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});
document.getElementById('travelEarthCity').addEventListener('click',()=>{closeWorldSelector();enterEarthCity()});
document.getElementById('worldSelectorClose').addEventListener('click',closeWorldSelector);


let recoverySnapshots=[],lastRecoveryCapture=0;
function captureRecoverySnapshot(now){
  if(!started||now-lastRecoveryCapture<250)return;
  lastRecoveryCapture=now;
  recoverySnapshots.push({
    time:now,position:player.position.clone(),yaw,rotation:player.rotation.clone(),
    cameraPosition:camera.position.clone(),cameraQuaternion:camera.quaternion.clone(),
    outside,skyBaseMode,seated,layingDown,restingFurniture
  });
  while(recoverySnapshots.length&&now-recoverySnapshots[0].time>9000)recoverySnapshots.shift();
}
function recoverToSafeCheckpoint(){
  const now=performance.now(),targetTime=now-5000;
  const compatible=recoverySnapshots.filter(point=>point.outside===outside&&point.skyBaseMode===skyBaseMode);
  let checkpoint=null;
  for(const point of compatible){if(point.time<=targetTime)checkpoint=point;else break}
  if(!checkpoint)checkpoint=compatible[0]||recoverySnapshots[0];
  if(!checkpoint){toastMsg('SAFE CHECKPOINT IS NOT READY YET');return}
  player.position.copy(checkpoint.position);player.rotation.copy(checkpoint.rotation);playerVelocity.set(0,0,0);yaw=checkpoint.yaw;
  camera.position.copy(checkpoint.cameraPosition);camera.quaternion.copy(checkpoint.cameraQuaternion);
  seated=checkpoint.seated;layingDown=checkpoint.layingDown;restingFurniture=checkpoint.restingFurniture;
  if(seated)setSeatedPose();else if(layingDown)setLyingPose();
  endCameraDrag({});resetStick();resetCameraStick();attackHeld=false;
  if(typeof desktop!=='undefined')desktop.classList.remove('open');
  phonePanel.classList.remove('open');
  getUpBtn.style.display=(seated||layingDown)?'inline-block':'none';
  actionBtn.style.display=(seated||layingDown)?'none':'inline-block';
  updateRoomActionPrompt();
  toastMsg('SAFE POSITION RESTORED · YOUR PROGRESS IS KEPT');
  playUiTone(620);
}


phoneButton.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();phonePanel.classList.add('open');playUiTone(520)});
document.getElementById('phoneClose').addEventListener('click',()=>{phonePanel.classList.remove('open');playUiTone(420)});
phonePanel.addEventListener('click',e=>{if(e.target===phonePanel)phonePanel.classList.remove('open')});
document.getElementById('phoneSettings').addEventListener('click',()=>{phonePanel.classList.remove('open');showDesktop(2);playUiTone(620)});
document.getElementById('phoneDevelopment').addEventListener('click',()=>{phonePanel.classList.remove('open');showDesktop(1);playUiTone(620)});
document.getElementById('phoneRecover').addEventListener('click',recoverToSafeCheckpoint);
document.getElementById('phoneWorlds').addEventListener('click',()=>{phonePanel.classList.remove('open');openWorldSelector()});
renderWorldCards();


let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;
  // One complete in-game day lasts 24 real minutes: one game hour per real minute.
  dayClockHours=(dayClockHours+dt/60)%24;const hour=dayClockHours;const daylight=THREE.MathUtils.clamp((Math.sin((hour-6)*Math.PI/12)+.12)/1.12,0,1);moon.intensity=.22+daylight*1.8;scene.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.35+daylight*1.35});
  const hh=Math.floor(hour),mm=Math.floor((hour-hh)*60),minuteKey=hh*60+mm,clockText=(hh%12||12).toString().padStart(2,'0')+':'+mm.toString().padStart(2,'0')+(hh<12?' AM':' PM');
  for(const w of dayCycleWindows){if(minuteKey!==lastDisplayedMinute){w.clockCtx.clearRect(0,0,512,128);w.clockCtx.fillStyle='#07131e';w.clockCtx.fillRect(0,0,512,128);w.clockCtx.fillStyle='#f4f8ff';w.clockCtx.font='bold 58px Arial';w.clockCtx.textAlign='center';w.clockCtx.textBaseline='middle';w.clockCtx.fillText(clockText,256,64);w.clockTexture.needsUpdate=true}}lastDisplayedMinute=minuteKey;
  if(reloadUntil&&now>=reloadUntil){ammo=maxAmmo;reloadUntil=0;toastMsg('AMMO RELOADED');updateHud()}if(transporterPulseLight){const pulse=1+Math.sin(now*.0024)*.16;transporterPulseLight.intensity=5.2*pulse;transporterPulseMaterials.forEach(mat=>mat.emissiveIntensity=1.75+Math.sin(now*.0024)*.42)}if(started){updateLivingWorldPreview(now);updateWorkshopVent(dt,now);if(!outside){yaw=THREE.MathUtils.euclideanModulo(yaw-cameraMoveX*dt*2.35*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;cameraPitch=THREE.MathUtils.clamp(cameraPitch-cameraMoveY*dt*1.25,-.48,.48)}gameTime+=dt;updateHouseDog(dt);if(cityWorldMode)updateEarthCity(dt);if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else{movePerson(player,dt);if(!outside&&!seated&&!layingDown&&player.position.z<=-17.15)enterOutside();else if(skyBaseMode&&!jumpingToMission&&player.position.z>-16.85)returnToHomeBase()}updateEnemies(dt);updateShots(dt);if(cityWorldMode)updateCityActionPrompt();else if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}if(Math.floor(now/250)!==Math.floor((now-dt*1000)/250))updateHud();fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2+cameraPitch*2.0,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-15.25,29.15);desired.z=THREE.MathUtils.clamp(desired.z,-17.25,17.25);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  // Pull the follow camera forward when a wall or large object blocks its line of sight.
  const cameraFocus=player.position.clone().add(new THREE.Vector3(0,1.42,0));
  const cameraDelta=desired.clone().sub(cameraFocus);
  const cameraDistance=cameraDelta.length();
  let safeCameraPosition=desired;
  if(cameraDistance>.01){
    cameraBlockerRaycaster.set(cameraFocus,cameraDelta.normalize());
    const blockers=cameraBlockerRaycaster.intersectObjects(scene.children,true);
    const wallHit=blockers.find(hit=>{
      let node=hit.object;
      while(node){if(node===player)return false;node=node.parent}
      return hit.distance<cameraDistance;
    });
    if(wallHit)safeCameraPosition=cameraFocus.clone().addScaledVector(cameraDelta.normalize(),Math.max(.72,wallHit.distance-.32));
  }
  camera.position.lerp(safeCameraPosition,1-Math.exp(-dt*10.5));
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-15.25,29.15);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-17.25,17.25);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35+cameraPitch*2.2,-Math.cos(yaw)*2));camera.lookAt(look);captureRecoverySnapshot(now);renderer.render(scene,camera)}
// Skip the unreliable start overlay and enter the home base automatically.
gameRoot.classList.remove('prestart');
controls.classList.remove('hidden');
objective.textContent='';
camera.position.set(0,3.0,8.2);
camera.lookAt(0,1.2,1.2);
startGame();
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const canInteract=!!(rest||item);
  actionBtn.textContent=battleWorldMode?'RETURN TO SKY BASE':(rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?(item.station==='transporter'?'SELECT WORLD':item.station==='rangeGate'&&playerLevel<80?'LOCKED · LEVEL 80 REQUIRED':item.station==='rangeGate'?'OPEN SHOOTING RANGE':item.station==='bike'&&playerLevel<30?'LOCKED · LEVEL 30 REQUIRED':'USE '+item.name):''));
  actionBtn.style.display=canInteract&&!seated&&!layingDown?'inline-block':'none';
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null}getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x-.58,rest.kind==='bed'? 1.16:.12,rest.kind==='bed'?rest.position.z-1.0:rest.position.z);player.rotation.y=rest.rotation;if(rest.kind==='bed'&&partnerType&&relationshipPoints>=100)spawnPartnerOnBed();getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'You are relaxing together. Press GET UP when ready.':'You are resting on the bed. Press GET UP when ready.'):'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'RELAXING TOGETHER':'YOU LIE DOWN'):'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station==='transporter'){openWorldSelector();playSfx('interact');return}if(item.station==='rangeGate'){if(playerLevel<80){toastMsg('SHOOTING RANGE LOCKED · REACH LEVEL 80');playUiTone(180);return}if(shootingRangeGate){scene.remove(shootingRangeGate);shootingRangeGate=null}shootingRangeUnlocked=true;const gateIndex=roomInteractables.findIndex(interactable=>interactable.station==='rangeGate');if(gateIndex!==-1)roomInteractables.splice(gateIndex,1);toastMsg('SHOOTING RANGE UNLOCKED');playSfx('reward');updateRoomActionPrompt();return}if(item.station==='bike'&&playerLevel<30){toastMsg('DIRTBIKE WORKSHOP LOCKED · REACH LEVEL 30');playUiTone(180);return}if(item.station){showStation(item.station);playUiTone(680);playSfx('interact')}else toastMsg(item.message);return}
  toastMsg('Walk up to an object or station to interact. The house exit is temporarily disabled.');
}else if(battleWorldMode){returnFromBattleWorld()}else if(cityWorldMode){const npc=nearestCityNpc();if(npc)interactWithCityNpc(npc);else if(player.position.distanceTo(cityReturnPoint)<3.2)returnFromEarthCity();else toastMsg('WALK UP TO A RESIDENT OR THE HOME BASE PAD')}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
let cameraStickPointer=null;
function setCameraStick(e){
  const r=cameraStickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  cameraStick.style.transform='translate('+dx+'px,'+dy+'px)';
  cameraMoveX=dx/max;cameraMoveY=dy/max;
}
cameraStickArea.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cameraStickPointer=e.pointerId;cameraStickArea.setPointerCapture(e.pointerId);setCameraStick(e)});
cameraStickArea.addEventListener('pointermove',e=>{if(e.pointerId===cameraStickPointer){e.preventDefault();setCameraStick(e)}});
function resetCameraStick(){cameraStickPointer=null;cameraMoveX=0;cameraMoveY=0;cameraStick.style.transform='translate(0,0)'}
cameraStickArea.addEventListener('pointerup',resetCameraStick);
cameraStickArea.addEventListener('pointercancel',resetCameraStick);
cameraStickArea.addEventListener('lostpointercapture',resetCameraStick);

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
  resetStick();resetCameraStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);
+coins+' · RAM '+ram;
}
let seated=true,layingDown=false,restingFurniture=null;
function startGame(){
  if(started)return;
  const startButton=document.getElementById('startGameButton');
  try{
    if(!worldBuilt){buildHouse();worldBuilt=true;}
    player.visible=true;
    seated=false;layingDown=false;
    restingFurniture=null;
    player.position.set(0,.12,5.0);player.rotation.set(0,0,0);playerVelocity.set(0,0,0);yaw=0;
    player.userData.leftLeg.rotation.set(0,0,0);player.userData.rightLeg.rotation.set(0,0,0);player.userData.leftArm.rotation.set(0,0,0);player.userData.rightArm.rotation.set(0,0,0);
    started=true;
    gameRoot.classList.add('started');
    gameRoot.classList.remove('prestart','mission-hud');
    document.getElementById('startScreen').classList.add('hidden');
    controls.classList.remove('hidden');
    getUpBtn.style.display='none';
    actionBtn.style.display='inline-block';
    objective.textContent='Your sky home is your world. Decorate, upgrade, collect, and build your life here.';
    if(startButton)startButton.disabled=true;
    toastMsg('WELCOME HOME TO BLUUNBI ROOM');
  }catch(error){
    console.error('BLUUNBI ROOM failed to start:',error);
    if(startButton){startButton.disabled=false;startButton.textContent='TRY AGAIN';}
    const title=document.querySelector('#startScreen .startTitle');
    if(title)title.textContent='ROOM LOADING ERROR';
    let detail=document.getElementById('roomErrorDetail');
    if(!detail){
      detail=document.createElement('pre');
      detail.id='roomErrorDetail';
      detail.style.cssText='max-width:min(92vw,760px);max-height:28vh;overflow:auto;margin:12px 0 0;padding:12px 14px;border:1px solid #ff7777;background:#160b10;color:#ffdede;border-radius:8px;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,monospace;z-index:60';
      document.querySelector('#startScreen .start-center')?.appendChild(detail);
    }
    detail.textContent='STARTUP DIAGNOSTIC\\n'+String(error?.stack||error?.message||error);
  }
}
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // Smooth acceleration and braking replace the old instant on/off joystick motion.
  const desiredDirection=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const rawInputAmount=seated?0:Math.min(1,desiredDirection.length());
  if(desiredDirection.lengthSq()>1)desiredDirection.normalize();
  const bikeBonus=bikeBuild.frame&&bikeBuild.engine&&bikeBuild.wheels?1.65:1;
  const homeBoost=!outside?1.8:1;
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier*bikeBonus*homeBoost;
  if(!outside){energy=maxEnergy}else if(rawInputAmount>0&&energy>0)energy=Math.max(0,energy-dt*(missionActive?9:5));else energy=Math.min(maxEnergy,energy+dt*7);
  if(outside&&energy<=0)desiredDirection.set(0,0,0);
  const desiredVelocity=desiredDirection.multiplyScalar(speed);
  const response=rawInputAmount>.02?11.5:15.5;
  playerVelocity.lerp(desiredVelocity,1-Math.exp(-response*dt));
  if(seated)playerVelocity.set(0,0,0);
  const v=playerVelocity.clone();
  const inputAmount=Math.min(1,v.length()/Math.max(speed,.001));
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,dt);
  if(inputAmount>.12){sfxStepTimer-=dt;if(sfxStepTimer<=0){playSfx('footstep');sfxStepTimer=.39}}else sfxStepTimer=0;
  // Solid furniture collision. Stop only the blocked velocity axis so the player
  // keeps sliding smoothly along furniture instead of sticking at corners.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:-3.7,maxX:-.7,minZ:12.35,maxZ:16.35},
      {minX:.75,maxX:4.55,minZ:14.75,maxZ:16.65},
      ...(!shootingRangeUnlocked?[{minX:15.75,maxX:16.55,minZ:6,maxZ:14}]:[]),
      {minX:16,maxX:30,minZ:5.55,maxZ:6.45},
      {minX:16,maxX:30,minZ:13.55,maxZ:14.45},
      {minX:29.55,maxX:30.45,minZ:6,maxZ:14}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ)){player.position.x=previousX;playerVelocity.x=0;v.x=0}
      if(inside(player.position.x,player.position.z)){player.position.z=previousZ;playerVelocity.z=0;v.z=0}
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else if(!outside){player.position.x=THREE.MathUtils.clamp(player.position.x,-15.25,29.15);player.position.z=THREE.MathUtils.clamp(player.position.z,-17.25,17.25)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=1.16;player.position.x=restingFurniture.position.x-.58;player.position.z=restingFurniture.position.z-1.0;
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
  // Layer jump height over the movement pose, then settle back onto the floor.
}
function enterOutside(){enterSkyDeck()}
function returnToHomeBase(){
  if(!skyBaseMode)return;
  skyDeckObjects.forEach(object=>scene.remove(object));skyDeckObjects=[];
  skyBaseMode=false;outside=false;missionActive=false;jumpingToMission=false;
  controls.classList.remove('sky-mode','outside-mode');
  gameRoot.classList.remove('mission-hud');
  player.position.set(0,0,-16.15);yaw=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='LEAVE HOUSE';
  updateHud();updateRoomActionPrompt();
  objective.textContent='HOME BASE  ·  Walk through the open entrance to visit your sky base.';
  toastMsg('WELCOME HOME');
}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;updateHud();if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU RECOVERED')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;ram+=5;scrap+=e.userData.big?3:1;gainPlayerXp(25);updateHud();toastMsg('+'+(e.userData.big?3:1)+' SCRAP · +5 RAM · +$10 · +25 XP')}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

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
const weaponBlueprints=[
 {family:'PISTOL',name:'Sidekick',level:5,ram:100,type:'pistol'},
 {family:'PISTOL',name:'Viper',level:7,ram:175,type:'pistol'},
 {family:'PISTOL',name:'Magnum',level:9,ram:250,type:'pistol'},
 {family:'PISTOL',name:'Ranger',level:12,ram:350,type:'pistol'},
 {family:'PISTOL',name:'Phantom',level:16,ram:500,type:'pistol'},
 {family:'MACHINE GUN',name:'Buzzsaw',level:10,ram:600,type:'machine'},
 {family:'MACHINE GUN',name:'Rattler',level:15,ram:800,type:'machine'},
 {family:'MACHINE GUN',name:'Cyclone',level:20,ram:1000,type:'machine'},
 {family:'MACHINE GUN',name:'Bulldog',level:25,ram:1250,type:'machine'},
 {family:'MACHINE GUN',name:'Thunder',level:29,ram:1500,type:'machine'},
 {family:'AUTOMATIC',name:'AR-Scout',level:30,ram:1800,type:'automatic'},
 {family:'AUTOMATIC',name:'Striker',level:38,ram:2200,type:'automatic'},
 {family:'AUTOMATIC',name:'Vandal',level:46,ram:2600,type:'automatic'},
 {family:'AUTOMATIC',name:'Tempest',level:54,ram:3000,type:'automatic'},
 {family:'AUTOMATIC',name:'Dominion',level:59,ram:3500,type:'automatic'},
 {family:'BAZOOKA',name:'RPG-Scout',level:60,ram:4500,type:'bazooka'},
 {family:'BAZOOKA',name:'Warhead',level:85,ram:6000,type:'bazooka'},
 {family:'BAZOOKA',name:'Siegebreaker',level:110,ram:7500,type:'bazooka'},
 {family:'BAZOOKA',name:'Titan',level:135,ram:9000,type:'bazooka'},
 {family:'BAZOOKA',name:'Oblivion',level:165,ram:12000,type:'bazooka'}
];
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
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'? .24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function playSfx(kind='interact'){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const now=audioContext.currentTime;
    const presets={footstep:[105,.045,'triangle',.018],interact:[540,.11,'sine',.045],reward:[880,.22,'sine',.055],travel:[310,.34,'sawtooth',.035],menu:[620,.075,'triangle',.025]};
    const [frequency,duration,wave,volume]=presets[kind]||presets.interact;const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=wave;osc.frequency.setValueAtTime(frequency,now);if(kind==='travel')osc.frequency.exponentialRampToValueAtTime(920,now+duration);if(kind==='reward')osc.frequency.exponentialRampToValueAtTime(1320,now+duration);gain.gain.setValueAtTime(volume*audioVolume,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+duration+.015);
  }catch(_){}
}
function openWorldSelector(){if(worldSelector){worldSelector.classList.add('open');playSfx('menu')}}
function closeWorldSelector(){if(worldSelector)worldSelector.classList.remove('open');playSfx('menu')}
function rememberNpcInteraction(npc){const id=npc.userData.npcId||'city-resident',memory=npcMemories[id]||{visits:0,topics:[]};memory.visits=(memory.visits||0)+1;memory.lastSeenHour=Number(dayClockHours.toFixed(2));memory.topics=Array.from(new Set([...(memory.topics||[]),'greeted'])).slice(-8);npcMemories[id]=memory;try{localStorage.setItem('bluunbi_npc_memories',JSON.stringify(npcMemories))}catch(_){}return memory}
function interactWithCityNpc(npc){
  const memory=rememberNpcInteraction(npc),name=npc.userData.npcName||'Resident';
  const dialogue={
    curious:'Have you explored the blocks farther down the street?',
    cautious:'Keep an eye on the traffic around here.',
    upbeat:'Good day! The neighborhood is lively, isn’t it?',
    observant:'The traffic gets busier around commuting hours.',
    neighborly:'Welcome to the neighborhood. It’s good to see you.',
    energetic:'There’s always something happening on this street!',
    thoughtful:'The city feels different as the day goes on.',
    bold:'Take a look around. There’s more to this district than the main road.',
    relaxed:'No rush. Take your time exploring the neighborhood.',
  };
  const greeting=dialogue[npc.userData.personality]||dialogue.neighborly;
  toastMsg(memory.visits>1?name+': Good to see you again. '+greeting:name+': '+greeting);
  objective.textContent=memory.visits>1?name+' remembers you · '+memory.visits+' conversations.':name+' · First conversation saved. Come back and they will remember you.';
  playSfx('interact');
}
function nearestCityNpc(){if(!cityWorldMode)return null;let chosen=null,best=2.65;for(const npc of cityPedestrians){const d=player.position.distanceTo(npc.position);if(d<best){best=d;chosen=npc}}return chosen}
function spawnPartnerOnBed(){if(partnerFigure||!partnerType)return;const g=new THREE.Group();const outfit=new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x9b5a9c:0x3d7198,roughness:.8}),skinMat=new THREE.MeshStandardMaterial({color:0xb98263,roughness:.9});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.48,5,10),outfit);body.position.set(0,.08,0);body.rotation.z=Math.PI/2;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.19,14,12),skinMat);head.position.set(-.53,.16,-.02);g.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x30201d:0x211a17}));hair.position.set(-.57,.28,.02);g.add(hair);g.position.set(5.15,.94,5.8);g.rotation.y=Math.PI/2;scene.add(g);partnerFigure=g}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>MONEY: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' MONEY')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);playSfx('reward');showDesktop(0)}));
  }else if(tab===1){
const rc=100*homeLevel,mc=250*homeLevel,rel=partnerType?(relationshipPoints>=100?'PARTNER UNLOCKED · Shared bed time available':'Relationship progress · '+relationshipPoints+'/100'):'Choose a partner to begin building a relationship.';
desktopContent.innerHTML='<div class="desktopCard"><strong>PLAYER DEVELOPMENT</strong><p>Track your character growth and home-base progress.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>LEVEL XP</span><strong>'+playerXp+'/100</strong></div><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Money</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>RAM collected</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>HOME LEVEL '+homeLevel+'</strong><p>Upgrade your home to unlock a more luxurious lifestyle and future rooms.</p><div class="desktopRow"><span>Upgrade cost</span><strong>'+rc+' RAM + $'+mc+'</strong></div><button class="desktopAction" id="upgradeHome">UPGRADE HOME</button></div><div class="desktopCard"><strong>RELATIONSHIPS</strong><p>Build an adult relationship through quality time at home. At 100 relationship points, your partner can relax with you on your bed.</p><p><strong>'+rel+'</strong></p>'+(partnerType?'<div class="desktopRow"><span>Relationship points</span><strong>'+relationshipPoints+'/100</strong></div><button class="desktopAction" id="qualityTime">SPEND QUALITY TIME · +10 POINTS</button>':'<button class="desktopAction" id="chooseGirlfriend">MEET A GIRLFRIEND</button><button class="desktopAction" id="chooseBoyfriend">MEET A BOYFRIEND</button>')+'</div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div>';
desktopContent.querySelector('#upgradeHome').addEventListener('click',()=>{if(ram<rc||coins<mc){toastMsg('NOT ENOUGH RAM OR MONEY');return}ram-=rc;coins-=mc;homeLevel++;updateHud();playUiTone(760);showDesktop(1);toastMsg('HOME UPGRADED TO LEVEL '+homeLevel)});
const gf=desktopContent.querySelector('#chooseGirlfriend'),bf=desktopContent.querySelector('#chooseBoyfriend');
if(gf)gf.addEventListener('click',()=>{partnerType='girlfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
if(bf)bf.addEventListener('click',()=>{partnerType='boyfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
const qt=desktopContent.querySelector('#qualityTime');if(qt)qt.addEventListener('click',()=>{relationshipPoints=Math.min(100,relationshipPoints+10);relationshipLevel=Math.floor(relationshipPoints/25)+1;showDesktop(1);toastMsg(relationshipPoints>=100?'RELATIONSHIP LEVEL MAXED · BED TIME UNLOCKED':'RELATIONSHIP +10 POINTS')});

  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  const menuIcon=(label,shape)=>'<svg viewBox="0 0 64 56" role="img" aria-label="'+label+' hologram" style="width:64px;height:52px;flex:0 0 64px;filter:drop-shadow(0 0 5px #45dcff)"><g fill="rgba(61,220,255,.13)" stroke="#72edff" stroke-width="2.2" stroke-linejoin="round">'+shape+'</g><path d="M4 52h56" stroke="#42dfff" stroke-opacity=".5"/></svg>';
  const iconShapes={
    shield:'<path d="M32 4l21 9v14c0 13-9 22-21 26C20 49 11 40 11 27V13z"/><path d="M21 28l8 8 15-17"/>',
    pet:'<circle cx="32" cy="31" r="17"/><path d="M17 18l-7-9 13 3m24 6 7-9-13 3"/><circle cx="26" cy="29" r="2"/><circle cx="38" cy="29" r="2"/><path d="M28 38q4 4 8 0"/>',
    kit:'<path d="M10 17h44v34H10zM22 17v-7h20v7M32 25v18m-9-9h18"/>',
    frame:'<path d="M9 39l12-20h22l12 20z"/><circle cx="15" cy="43" r="8"/><circle cx="49" cy="43" r="8"/>',
    engine:'<rect x="17" y="16" width="30" height="34" rx="4"/><circle cx="32" cy="33" r="9"/><path d="M23 8v8m18-8v8M23 50v5m18-5v5M9 25h8m30 0h8"/>',
    wheel:'<circle cx="32" cy="29" r="22"/><circle cx="32" cy="29" r="8"/><path d="M32 7v14m0 16v14M10 29h14m16 0h14M16 13l11 11m10 10 11 11M48 13L37 24M27 34L16 45"/>',
    gun:'<path d="M7 21h37l12 8H35l-5 18h-8l2-18H7z"/><path d="M20 21v-7h16v7"/>',
    cuff:'<rect x="10" y="16" width="44" height="31" rx="7"/><path d="M19 16v-6h26v6M23 31h18M32 22v18"/>'
  };
  const hologram=(label,type)=>menuIcon(label,iconShapes[type]||iconShapes.kit);

  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='transporter'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / SECTOR TRANSPORT';
    desktopContent.innerHTML='<div class="desktopCard"><strong>SELECT A DESTINATION</strong><p>Choose a world to travel to from your home base.</p></div><div class="desktopCard"><div class="desktopRow"><strong>EARTH · CITY DISTRICT</strong><span>SECTOR 01</span></div><p>A modern city street with sidewalks, moving traffic, pedestrians and neighborhood buildings.</p><button class="desktopAction" id="travelEarthCityDesktop">TRAVEL TO THIS PLACE</button></div><div class="desktopCard"><strong>MORE WORLDS & LOCATIONS</strong><p>New destinations will be added here as we build them.</p><div class="desktopHint">ADDITIONAL SECTORS · COMING LATER</div></div>';
    desktopContent.querySelector('#travelEarthCityDesktop').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';enterEarthCity();playUiTone(760)});
    return;
  }
  if(kind==='wardrobe'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / WARDROBE';
    const clothing=shopCatalog.filter(item=>item.category==='Gear'&&ownedItems.includes(item.name));
    desktopContent.innerHTML='<div class="desktopCard"><strong>YOUR CLOSET</strong><p>Clothing and gear you purchase in the Shop will be stored here for changing before you head out.</p></div><div class="desktopCard"><strong>OWNED CLOTHING & GEAR</strong><p>'+(clothing.length?clothing.map(item=>item.name).join(' · '):'No clothing owned yet. Visit the Shop to buy your first outfit pieces.')+'</p></div><div class="desktopHint">Changing the character model into purchased outfits is not connected yet.</div>';
    return;
  }
  if(kind==='weapon'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / WEAPON FORGE';
    const groups=['PISTOL','MACHINE GUN','AUTOMATIC','BAZOOKA'];
    const weaponHologram=(weapon)=>{ 
      const shapes={
        'PISTOL':'<path d="M14 25h42l9 8h-18l-5 17h-9l2-17H14z"/><path d="M28 25v-7h20v7"/>',
        'MACHINE GUN':'<path d="M8 27h55v9H8z"/><path d="M17 27v-8h18v8M63 29h17v5H63M26 36l-4 15h9l7-15M44 36v12h8V36"/>',
        'AUTOMATIC':'<path d="M7 25h48l12 6h13v7H56l-8 12h-9l3-12H7z"/><path d="M21 25v-8h18v8M62 25v-7h5v7"/>',
        'BAZOOKA':'<path d="M9 24h60v13H9z"/><path d="M69 21l13 9.5L69 41zM22 37l-5 14h11l7-14M42 37v11h8V37"/>'
      };
      return '<svg viewBox="0 0 88 64" role="img" aria-label="'+weapon.family+' hologram" style="width:76px;height:54px;flex:0 0 76px;filter:drop-shadow(0 0 5px #45dcff)"><g fill="rgba(61,220,255,.13)" stroke="#72edff" stroke-width="2.2" stroke-linejoin="round">'+shapes[weapon.family]+'</g><path d="M5 57h78" stroke="#42dfff" stroke-opacity=".5" stroke-width="1"/></svg>';
    };
    desktopContent.innerHTML='<div class="desktopCard"><strong>WEAPON BLUEPRINT ARCHIVE</strong><p>Twenty holographic weapon designs are on display. Every blueprint is currently locked. Character level and RAM requirements are previews only; weapon unlocking and equipping are not active yet.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div>'+groups.map(group=>'<div class="desktopCard"><strong>'+group+' SERIES</strong><div class="desktopHint">Five designs · all currently locked</div>'+weaponBlueprints.filter(w=>w.family===group).map(w=>'<div class="desktopRow" style="align-items:center;gap:12px"><span style="display:flex;align-items:center;gap:10px;min-width:0">'+weaponHologram(w)+'<span>'+w.name+' · LEVEL '+w.level+'</span></span><strong>'+w.ram+' RAM · LOCKED</strong></div>').join('')+'</div>').join('')+'<div class="desktopHint">The archive previews the long-term weapon path. No weapon can be claimed or equipped from this screen yet.</div>';
    return;
  }
  if(kind==='customizeGuns'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / CUSTOMIZE GUNS';
    desktopContent.innerHTML='<div class="desktopCard"><strong>WRIST-GUN FORGE</strong><p>Design a personal weapon style by forging its components. Choose one of three wrist-gun frames: Pulse Cuff, Arc Caster or Nova Bracer.</p><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div><div class="desktopCard"><strong>THREE FORGE BAYS</strong><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Pulse Cuff','cuff')+'PULSE CUFF</span><strong>WRIST GUN I</strong></div><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Arc Caster','gun')+'ARC CASTER</span><strong>WRIST GUN II</strong></div><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Nova Bracer','cuff')+'NOVA BRACER</span><strong>WRIST GUN III</strong></div></div><div class="desktopCard"><strong>COMPONENT FORGING</strong><p>Each component will require RAM before its forge timer begins. Example: a component with an eight-hour build time must finish its full eight-hour timer. This is a visual design preview; crafting, timers and purchases are not active yet.</p></div>';
    return;
  }
  if(kind==='bike'){
    const stages=[{key:'frame',name:'REPAIR FRAME',ram:60,money:80,scrap:8,desc:'Straighten the bent frame and replace damaged brackets.'},{key:'engine',name:'REBUILD ENGINE',ram:100,money:140,scrap:12,desc:'Fit a rebuilt engine and reconnect the fuel and drive systems.'},{key:'wheels',name:'FIT WHEELS & TIRES',ram:80,money:100,scrap:10,desc:'Replace the missing wheel parts and fit off-road tires.'}];
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / DIRTBIKE WORKSHOP';
    const complete=stages.every(x=>bikeBuild[x.key]);
    desktopContent.innerHTML='<div class="desktopCard"><strong>YOUR FIRST DIRTBIKE</strong><p>The bike is broken down. Bring back SCRAP, RAM and MONEY from the open world to rebuild it piece by piece.</p><div class="desktopRow"><span>RAM</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>MONEY</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>SCRAP</span><strong>'+scrap+'</strong></div><div class="desktopHint">Each repair stays completed when you return to this workshop.</div></div>'+stages.map(x=>'<div class="desktopCard"><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram(x.name,x.key==='frame'?'frame':x.key==='engine'?'engine':'wheel')+x.name+'</span><strong>'+(bikeBuild[x.key]?'REPAIRED':'NEEDS PARTS')+'</strong></div><p>'+x.desc+'</p><div class="desktopHint">'+x.ram+' RAM · $'+x.money+' MONEY · '+x.scrap+' SCRAP</div><button class="desktopAction" data-bike-stage="'+x.key+'" '+(bikeBuild[x.key]?'disabled':'')+'>'+(bikeBuild[x.key]?'COMPLETED':'REPAIR · '+x.name)+'</button></div>').join('')+'<div class="desktopCard"><strong>'+(complete?'DIRTBIKE RESTORED!':'PROJECT STATUS')+'</strong><p>'+(complete?'Your dirtbike is ready for faster travel.':'Finish all three repairs to complete your dirtbike.')+'</p></div>';
    desktopContent.querySelectorAll('[data-bike-stage]').forEach(button=>button.addEventListener('click',()=>{const stage=stages.find(x=>x.key===button.dataset.bikeStage);if(!stage||bikeBuild[stage.key])return;if(ram<stage.ram||coins<stage.money||scrap<stage.scrap){toastMsg('YOU NEED MORE RAM, MONEY OR SCRAP');playUiTone(180);return}ram-=stage.ram;coins-=stage.money;scrap-=stage.scrap;bikeBuild[stage.key]=true;if(stage.key==='frame'&&bikeVisualParts.frame)bikeVisualParts.frame.material=bikePaint;if(stage.key==='engine'&&bikeVisualParts.engine)bikeVisualParts.engine.material=bikeGlow;if(stage.key==='wheels'&&bikeVisualParts.frontWheel)bikeVisualParts.frontWheel.visible=true;if(stages.every(x=>bikeBuild[x.key])){dirtbikeRig.scale.setScalar(1.08);toastMsg('DIRTBIKE RESTORED · FASTER TRAVEL UNLOCKED')}updateHud();playUiTone(760);showStation('bike')}));
    return;
  }
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Field Kit','kit')+'FIELD KIT</span><strong>60 MONEY</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 MONEY</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram(info.label,kind==='gear'?'shield':'pet')+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' MONEY</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' MONEY</button></div><div class="desktopHint">Earn MONEY, RAM and SCRAP outside by defeating enemies. These upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});
document.getElementById('travelEarthCity').addEventListener('click',()=>{closeWorldSelector();enterEarthCity()});
document.getElementById('worldSelectorClose').addEventListener('click',closeWorldSelector);


let recoverySnapshots=[],lastRecoveryCapture=0;
function captureRecoverySnapshot(now){
  if(!started||now-lastRecoveryCapture<250)return;
  lastRecoveryCapture=now;
  recoverySnapshots.push({
    time:now,position:player.position.clone(),yaw,rotation:player.rotation.clone(),
    cameraPosition:camera.position.clone(),cameraQuaternion:camera.quaternion.clone(),
    outside,skyBaseMode,seated,layingDown,restingFurniture
  });
  while(recoverySnapshots.length&&now-recoverySnapshots[0].time>9000)recoverySnapshots.shift();
}
function recoverToSafeCheckpoint(){
  const now=performance.now(),targetTime=now-5000;
  const compatible=recoverySnapshots.filter(point=>point.outside===outside&&point.skyBaseMode===skyBaseMode);
  let checkpoint=null;
  for(const point of compatible){if(point.time<=targetTime)checkpoint=point;else break}
  if(!checkpoint)checkpoint=compatible[0]||recoverySnapshots[0];
  if(!checkpoint){toastMsg('SAFE CHECKPOINT IS NOT READY YET');return}
  player.position.copy(checkpoint.position);player.rotation.copy(checkpoint.rotation);playerVelocity.set(0,0,0);yaw=checkpoint.yaw;
  camera.position.copy(checkpoint.cameraPosition);camera.quaternion.copy(checkpoint.cameraQuaternion);
  seated=checkpoint.seated;layingDown=checkpoint.layingDown;restingFurniture=checkpoint.restingFurniture;
  if(seated)setSeatedPose();else if(layingDown)setLyingPose();
  endCameraDrag({});resetStick();resetCameraStick();attackHeld=false;
  if(typeof desktop!=='undefined')desktop.classList.remove('open');
  phonePanel.classList.remove('open');
  getUpBtn.style.display=(seated||layingDown)?'inline-block':'none';
  actionBtn.style.display=(seated||layingDown)?'none':'inline-block';
  updateRoomActionPrompt();
  toastMsg('SAFE POSITION RESTORED · YOUR PROGRESS IS KEPT');
  playUiTone(620);
}


phoneButton.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();phonePanel.classList.add('open');playUiTone(520)});
document.getElementById('phoneClose').addEventListener('click',()=>{phonePanel.classList.remove('open');playUiTone(420)});
phonePanel.addEventListener('click',e=>{if(e.target===phonePanel)phonePanel.classList.remove('open')});
document.getElementById('phoneSettings').addEventListener('click',()=>{phonePanel.classList.remove('open');showDesktop(2);playUiTone(620)});
document.getElementById('phoneDevelopment').addEventListener('click',()=>{phonePanel.classList.remove('open');showDesktop(1);playUiTone(620)});
document.getElementById('phoneRecover').addEventListener('click',recoverToSafeCheckpoint);


let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;
  // One complete in-game day lasts 24 real minutes: one game hour per real minute.
  dayClockHours=(dayClockHours+dt/60)%24;const hour=dayClockHours;const daylight=THREE.MathUtils.clamp((Math.sin((hour-6)*Math.PI/12)+.12)/1.12,0,1);moon.intensity=.22+daylight*1.8;scene.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.35+daylight*1.35});
  const hh=Math.floor(hour),mm=Math.floor((hour-hh)*60),minuteKey=hh*60+mm,clockText=(hh%12||12).toString().padStart(2,'0')+':'+mm.toString().padStart(2,'0')+(hh<12?' AM':' PM');
  for(const w of dayCycleWindows){if(minuteKey!==lastDisplayedMinute){w.clockCtx.clearRect(0,0,512,128);w.clockCtx.fillStyle='#07131e';w.clockCtx.fillRect(0,0,512,128);w.clockCtx.fillStyle='#f4f8ff';w.clockCtx.font='bold 58px Arial';w.clockCtx.textAlign='center';w.clockCtx.textBaseline='middle';w.clockCtx.fillText(clockText,256,64);w.clockTexture.needsUpdate=true}}lastDisplayedMinute=minuteKey;
  if(reloadUntil&&now>=reloadUntil){ammo=maxAmmo;reloadUntil=0;toastMsg('AMMO RELOADED');updateHud()}if(transporterPulseLight){const pulse=1+Math.sin(now*.0024)*.16;transporterPulseLight.intensity=5.2*pulse;transporterPulseMaterials.forEach(mat=>mat.emissiveIntensity=1.75+Math.sin(now*.0024)*.42)}if(started){updateLivingWorldPreview(now);updateWorkshopVent(dt,now);if(!outside){yaw=THREE.MathUtils.euclideanModulo(yaw-cameraMoveX*dt*2.35*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;cameraPitch=THREE.MathUtils.clamp(cameraPitch-cameraMoveY*dt*1.25,-.48,.48)}gameTime+=dt;updateHouseDog(dt);if(cityWorldMode)updateEarthCity(dt);if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else{movePerson(player,dt);if(!outside&&!seated&&!layingDown&&player.position.z<=-17.15)enterOutside();else if(skyBaseMode&&!jumpingToMission&&player.position.z>-16.85)returnToHomeBase()}updateEnemies(dt);updateShots(dt);if(cityWorldMode)updateCityActionPrompt();else if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}if(Math.floor(now/250)!==Math.floor((now-dt*1000)/250))updateHud();fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2+cameraPitch*2.0,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-15.25,29.15);desired.z=THREE.MathUtils.clamp(desired.z,-17.25,17.25);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,1-Math.exp(-dt*10.5));
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-15.25,29.15);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-17.25,17.25);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35+cameraPitch*2.2,-Math.cos(yaw)*2));camera.lookAt(look);captureRecoverySnapshot(now);renderer.render(scene,camera)}
// Skip the unreliable start overlay and enter the home base automatically.
gameRoot.classList.remove('prestart');
controls.classList.remove('hidden');
objective.textContent='';
camera.position.set(0,3.0,8.2);
camera.lookAt(0,1.2,1.2);
startGame();
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const canInteract=!!(rest||item);
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?(item.station==='transporter'?'SELECT WORLD':item.station==='rangeGate'&&playerLevel<80?'LOCKED · LEVEL 80 REQUIRED':item.station==='rangeGate'?'OPEN SHOOTING RANGE':item.station==='bike'&&playerLevel<30?'LOCKED · LEVEL 30 REQUIRED':'USE '+item.name):'');
  actionBtn.style.display=canInteract&&!seated&&!layingDown?'inline-block':'none';
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null}getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x-.58,rest.kind==='bed'? 1.16:.12,rest.kind==='bed'?rest.position.z-1.0:rest.position.z);player.rotation.y=rest.rotation;if(rest.kind==='bed'&&partnerType&&relationshipPoints>=100)spawnPartnerOnBed();getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'You are relaxing together. Press GET UP when ready.':'You are resting on the bed. Press GET UP when ready.'):'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'RELAXING TOGETHER':'YOU LIE DOWN'):'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station==='transporter'){openWorldSelector();playSfx('interact');return}if(item.station==='rangeGate'){if(playerLevel<80){toastMsg('SHOOTING RANGE LOCKED · REACH LEVEL 80');playUiTone(180);return}if(shootingRangeGate){scene.remove(shootingRangeGate);shootingRangeGate=null}shootingRangeUnlocked=true;const gateIndex=roomInteractables.findIndex(interactable=>interactable.station==='rangeGate');if(gateIndex!==-1)roomInteractables.splice(gateIndex,1);toastMsg('SHOOTING RANGE UNLOCKED');playSfx('reward');updateRoomActionPrompt();return}if(item.station==='bike'&&playerLevel<30){toastMsg('DIRTBIKE WORKSHOP LOCKED · REACH LEVEL 30');playUiTone(180);return}if(item.station){showStation(item.station);playUiTone(680);playSfx('interact')}else toastMsg(item.message);return}
  toastMsg('Walk up to an object or station to interact. The house exit is temporarily disabled.');
}else if(cityWorldMode){const npc=nearestCityNpc();if(npc)interactWithCityNpc(npc);else if(player.position.distanceTo(cityReturnPoint)<3.2)returnFromEarthCity();else toastMsg('WALK UP TO A RESIDENT OR THE HOME BASE PAD')}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
let cameraStickPointer=null;
function setCameraStick(e){
  const r=cameraStickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  cameraStick.style.transform='translate('+dx+'px,'+dy+'px)';
  cameraMoveX=dx/max;cameraMoveY=dy/max;
}
cameraStickArea.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cameraStickPointer=e.pointerId;cameraStickArea.setPointerCapture(e.pointerId);setCameraStick(e)});
cameraStickArea.addEventListener('pointermove',e=>{if(e.pointerId===cameraStickPointer){e.preventDefault();setCameraStick(e)}});
function resetCameraStick(){cameraStickPointer=null;cameraMoveX=0;cameraMoveY=0;cameraStick.style.transform='translate(0,0)'}
cameraStickArea.addEventListener('pointerup',resetCameraStick);
cameraStickArea.addEventListener('pointercancel',resetCameraStick);
cameraStickArea.addEventListener('lostpointercapture',resetCameraStick);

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
  resetStick();resetCameraStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);
+coins+' · RAM '+ram;
}
let seated=true,layingDown=false,restingFurniture=null;
function startGame(){
  if(started)return;
  const startButton=document.getElementById('startGameButton');
  try{
    if(!worldBuilt){buildHouse();worldBuilt=true;}
    player.visible=true;
    seated=false;layingDown=false;
    restingFurniture=null;
    player.position.set(0,.12,5.0);player.rotation.set(0,0,0);playerVelocity.set(0,0,0);yaw=0;
    player.userData.leftLeg.rotation.set(0,0,0);player.userData.rightLeg.rotation.set(0,0,0);player.userData.leftArm.rotation.set(0,0,0);player.userData.rightArm.rotation.set(0,0,0);
    started=true;
    gameRoot.classList.add('started');
    gameRoot.classList.remove('prestart','mission-hud');
    document.getElementById('startScreen').classList.add('hidden');
    controls.classList.remove('hidden');
    getUpBtn.style.display='none';
    actionBtn.style.display='inline-block';
    objective.textContent='Your sky home is your world. Decorate, upgrade, collect, and build your life here.';
    if(startButton)startButton.disabled=true;
    toastMsg('WELCOME HOME TO BLUUNBI ROOM');
  }catch(error){
    console.error('BLUUNBI ROOM failed to start:',error);
    if(startButton){startButton.disabled=false;startButton.textContent='TRY AGAIN';}
    const title=document.querySelector('#startScreen .startTitle');
    if(title)title.textContent='ROOM LOADING ERROR';
    let detail=document.getElementById('roomErrorDetail');
    if(!detail){
      detail=document.createElement('pre');
      detail.id='roomErrorDetail';
      detail.style.cssText='max-width:min(92vw,760px);max-height:28vh;overflow:auto;margin:12px 0 0;padding:12px 14px;border:1px solid #ff7777;background:#160b10;color:#ffdede;border-radius:8px;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,monospace;z-index:60';
      document.querySelector('#startScreen .start-center')?.appendChild(detail);
    }
    detail.textContent='STARTUP DIAGNOSTIC\\n'+String(error?.stack||error?.message||error);
  }
}
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // Smooth acceleration and braking replace the old instant on/off joystick motion.
  const desiredDirection=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const rawInputAmount=seated?0:Math.min(1,desiredDirection.length());
  if(desiredDirection.lengthSq()>1)desiredDirection.normalize();
  const bikeBonus=bikeBuild.frame&&bikeBuild.engine&&bikeBuild.wheels?1.65:1;
  const homeBoost=!outside?1.8:1;
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier*bikeBonus*homeBoost;
  if(!outside){energy=maxEnergy}else if(rawInputAmount>0&&energy>0)energy=Math.max(0,energy-dt*(missionActive?9:5));else energy=Math.min(maxEnergy,energy+dt*7);
  if(outside&&energy<=0)desiredDirection.set(0,0,0);
  const desiredVelocity=desiredDirection.multiplyScalar(speed);
  const response=rawInputAmount>.02?11.5:15.5;
  playerVelocity.lerp(desiredVelocity,1-Math.exp(-response*dt));
  if(seated)playerVelocity.set(0,0,0);
  const v=playerVelocity.clone();
  const inputAmount=Math.min(1,v.length()/Math.max(speed,.001));
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,dt);
  if(inputAmount>.12){sfxStepTimer-=dt;if(sfxStepTimer<=0){playSfx('footstep');sfxStepTimer=.39}}else sfxStepTimer=0;
  // Solid furniture collision. Stop only the blocked velocity axis so the player
  // keeps sliding smoothly along furniture instead of sticking at corners.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:-3.7,maxX:-.7,minZ:12.35,maxZ:16.35},
      {minX:.75,maxX:4.55,minZ:14.75,maxZ:16.65},
      ...(!shootingRangeUnlocked?[{minX:15.75,maxX:16.55,minZ:6,maxZ:14}]:[]),
      {minX:16,maxX:30,minZ:5.55,maxZ:6.45},
      {minX:16,maxX:30,minZ:13.55,maxZ:14.45},
      {minX:29.55,maxX:30.45,minZ:6,maxZ:14}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ)){player.position.x=previousX;playerVelocity.x=0;v.x=0}
      if(inside(player.position.x,player.position.z)){player.position.z=previousZ;playerVelocity.z=0;v.z=0}
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else if(!outside){player.position.x=THREE.MathUtils.clamp(player.position.x,-15.25,29.15);player.position.z=THREE.MathUtils.clamp(player.position.z,-17.25,17.25)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=1.16;player.position.x=restingFurniture.position.x-.58;player.position.z=restingFurniture.position.z-1.0;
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
  // Layer jump height over the movement pose, then settle back onto the floor.
}
function enterOutside(){enterSkyDeck()}
function returnToHomeBase(){
  if(!skyBaseMode)return;
  skyDeckObjects.forEach(object=>scene.remove(object));skyDeckObjects=[];
  skyBaseMode=false;outside=false;missionActive=false;jumpingToMission=false;
  controls.classList.remove('sky-mode','outside-mode');
  gameRoot.classList.remove('mission-hud');
  player.position.set(0,0,-16.15);yaw=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='LEAVE HOUSE';
  updateHud();updateRoomActionPrompt();
  objective.textContent='HOME BASE  ·  Walk through the open entrance to visit your sky base.';
  toastMsg('WELCOME HOME');
}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;updateHud();if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU RECOVERED')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;ram+=5;scrap+=e.userData.big?3:1;gainPlayerXp(25);updateHud();toastMsg('+'+(e.userData.big?3:1)+' SCRAP · +5 RAM · +$10 · +25 XP')}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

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
const weaponBlueprints=[
 {family:'PISTOL',name:'Sidekick',level:5,ram:100,type:'pistol'},
 {family:'PISTOL',name:'Viper',level:7,ram:175,type:'pistol'},
 {family:'PISTOL',name:'Magnum',level:9,ram:250,type:'pistol'},
 {family:'PISTOL',name:'Ranger',level:12,ram:350,type:'pistol'},
 {family:'PISTOL',name:'Phantom',level:16,ram:500,type:'pistol'},
 {family:'MACHINE GUN',name:'Buzzsaw',level:10,ram:600,type:'machine'},
 {family:'MACHINE GUN',name:'Rattler',level:15,ram:800,type:'machine'},
 {family:'MACHINE GUN',name:'Cyclone',level:20,ram:1000,type:'machine'},
 {family:'MACHINE GUN',name:'Bulldog',level:25,ram:1250,type:'machine'},
 {family:'MACHINE GUN',name:'Thunder',level:29,ram:1500,type:'machine'},
 {family:'AUTOMATIC',name:'AR-Scout',level:30,ram:1800,type:'automatic'},
 {family:'AUTOMATIC',name:'Striker',level:38,ram:2200,type:'automatic'},
 {family:'AUTOMATIC',name:'Vandal',level:46,ram:2600,type:'automatic'},
 {family:'AUTOMATIC',name:'Tempest',level:54,ram:3000,type:'automatic'},
 {family:'AUTOMATIC',name:'Dominion',level:59,ram:3500,type:'automatic'},
 {family:'BAZOOKA',name:'RPG-Scout',level:60,ram:4500,type:'bazooka'},
 {family:'BAZOOKA',name:'Warhead',level:85,ram:6000,type:'bazooka'},
 {family:'BAZOOKA',name:'Siegebreaker',level:110,ram:7500,type:'bazooka'},
 {family:'BAZOOKA',name:'Titan',level:135,ram:9000,type:'bazooka'},
 {family:'BAZOOKA',name:'Oblivion',level:165,ram:12000,type:'bazooka'}
];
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
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'? .24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function playSfx(kind='interact'){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const now=audioContext.currentTime;
    const presets={footstep:[105,.045,'triangle',.018],interact:[540,.11,'sine',.045],reward:[880,.22,'sine',.055],travel:[310,.34,'sawtooth',.035],menu:[620,.075,'triangle',.025]};
    const [frequency,duration,wave,volume]=presets[kind]||presets.interact;const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=wave;osc.frequency.setValueAtTime(frequency,now);if(kind==='travel')osc.frequency.exponentialRampToValueAtTime(920,now+duration);if(kind==='reward')osc.frequency.exponentialRampToValueAtTime(1320,now+duration);gain.gain.setValueAtTime(volume*audioVolume,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+duration+.015);
  }catch(_){}
}
function openWorldSelector(){if(worldSelector){worldSelector.classList.add('open');playSfx('menu')}}
function closeWorldSelector(){if(worldSelector)worldSelector.classList.remove('open');playSfx('menu')}
function rememberNpcInteraction(npc){const id=npc.userData.npcId||'city-resident',memory=npcMemories[id]||{visits:0,topics:[]};memory.visits=(memory.visits||0)+1;memory.lastSeenHour=Number(dayClockHours.toFixed(2));memory.topics=Array.from(new Set([...(memory.topics||[]),'greeted'])).slice(-8);npcMemories[id]=memory;try{localStorage.setItem('bluunbi_npc_memories',JSON.stringify(npcMemories))}catch(_){}return memory}
function interactWithCityNpc(npc){
  const memory=rememberNpcInteraction(npc),name=npc.userData.npcName||'Resident';
  const dialogue={
    curious:'Have you explored the blocks farther down the street?',
    cautious:'Keep an eye on the traffic around here.',
    upbeat:'Good day! The neighborhood is lively, isn’t it?',
    observant:'The traffic gets busier around commuting hours.',
    neighborly:'Welcome to the neighborhood. It’s good to see you.',
    energetic:'There’s always something happening on this street!',
    thoughtful:'The city feels different as the day goes on.',
    bold:'Take a look around. There’s more to this district than the main road.',
    relaxed:'No rush. Take your time exploring the neighborhood.',
  };
  const greeting=dialogue[npc.userData.personality]||dialogue.neighborly;
  toastMsg(memory.visits>1?name+': Good to see you again. '+greeting:name+': '+greeting);
  objective.textContent=memory.visits>1?name+' remembers you · '+memory.visits+' conversations.':name+' · First conversation saved. Come back and they will remember you.';
  playSfx('interact');
}
function nearestCityNpc(){if(!cityWorldMode)return null;let chosen=null,best=2.65;for(const npc of cityPedestrians){const d=player.position.distanceTo(npc.position);if(d<best){best=d;chosen=npc}}return chosen}
function spawnPartnerOnBed(){if(partnerFigure||!partnerType)return;const g=new THREE.Group();const outfit=new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x9b5a9c:0x3d7198,roughness:.8}),skinMat=new THREE.MeshStandardMaterial({color:0xb98263,roughness:.9});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.48,5,10),outfit);body.position.set(0,.08,0);body.rotation.z=Math.PI/2;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.19,14,12),skinMat);head.position.set(-.53,.16,-.02);g.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x30201d:0x211a17}));hair.position.set(-.57,.28,.02);g.add(hair);g.position.set(5.15,.94,5.8);g.rotation.y=Math.PI/2;scene.add(g);partnerFigure=g}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>MONEY: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' MONEY')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);playSfx('reward');showDesktop(0)}));
  }else if(tab===1){
const rc=100*homeLevel,mc=250*homeLevel,rel=partnerType?(relationshipPoints>=100?'PARTNER UNLOCKED · Shared bed time available':'Relationship progress · '+relationshipPoints+'/100'):'Choose a partner to begin building a relationship.';
desktopContent.innerHTML='<div class="desktopCard"><strong>PLAYER DEVELOPMENT</strong><p>Track your character growth and home-base progress.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>LEVEL XP</span><strong>'+playerXp+'/100</strong></div><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Money</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>RAM collected</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>HOME LEVEL '+homeLevel+'</strong><p>Upgrade your home to unlock a more luxurious lifestyle and future rooms.</p><div class="desktopRow"><span>Upgrade cost</span><strong>'+rc+' RAM + $'+mc+'</strong></div><button class="desktopAction" id="upgradeHome">UPGRADE HOME</button></div><div class="desktopCard"><strong>RELATIONSHIPS</strong><p>Build an adult relationship through quality time at home. At 100 relationship points, your partner can relax with you on your bed.</p><p><strong>'+rel+'</strong></p>'+(partnerType?'<div class="desktopRow"><span>Relationship points</span><strong>'+relationshipPoints+'/100</strong></div><button class="desktopAction" id="qualityTime">SPEND QUALITY TIME · +10 POINTS</button>':'<button class="desktopAction" id="chooseGirlfriend">MEET A GIRLFRIEND</button><button class="desktopAction" id="chooseBoyfriend">MEET A BOYFRIEND</button>')+'</div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div>';
desktopContent.querySelector('#upgradeHome').addEventListener('click',()=>{if(ram<rc||coins<mc){toastMsg('NOT ENOUGH RAM OR MONEY');return}ram-=rc;coins-=mc;homeLevel++;updateHud();playUiTone(760);showDesktop(1);toastMsg('HOME UPGRADED TO LEVEL '+homeLevel)});
const gf=desktopContent.querySelector('#chooseGirlfriend'),bf=desktopContent.querySelector('#chooseBoyfriend');
if(gf)gf.addEventListener('click',()=>{partnerType='girlfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
if(bf)bf.addEventListener('click',()=>{partnerType='boyfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
const qt=desktopContent.querySelector('#qualityTime');if(qt)qt.addEventListener('click',()=>{relationshipPoints=Math.min(100,relationshipPoints+10);relationshipLevel=Math.floor(relationshipPoints/25)+1;showDesktop(1);toastMsg(relationshipPoints>=100?'RELATIONSHIP LEVEL MAXED · BED TIME UNLOCKED':'RELATIONSHIP +10 POINTS')});

  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  const menuIcon=(label,shape)=>'<svg viewBox="0 0 64 56" role="img" aria-label="'+label+' hologram" style="width:64px;height:52px;flex:0 0 64px;filter:drop-shadow(0 0 5px #45dcff)"><g fill="rgba(61,220,255,.13)" stroke="#72edff" stroke-width="2.2" stroke-linejoin="round">'+shape+'</g><path d="M4 52h56" stroke="#42dfff" stroke-opacity=".5"/></svg>';
  const iconShapes={
    shield:'<path d="M32 4l21 9v14c0 13-9 22-21 26C20 49 11 40 11 27V13z"/><path d="M21 28l8 8 15-17"/>',
    pet:'<circle cx="32" cy="31" r="17"/><path d="M17 18l-7-9 13 3m24 6 7-9-13 3"/><circle cx="26" cy="29" r="2"/><circle cx="38" cy="29" r="2"/><path d="M28 38q4 4 8 0"/>',
    kit:'<path d="M10 17h44v34H10zM22 17v-7h20v7M32 25v18m-9-9h18"/>',
    frame:'<path d="M9 39l12-20h22l12 20z"/><circle cx="15" cy="43" r="8"/><circle cx="49" cy="43" r="8"/>',
    engine:'<rect x="17" y="16" width="30" height="34" rx="4"/><circle cx="32" cy="33" r="9"/><path d="M23 8v8m18-8v8M23 50v5m18-5v5M9 25h8m30 0h8"/>',
    wheel:'<circle cx="32" cy="29" r="22"/><circle cx="32" cy="29" r="8"/><path d="M32 7v14m0 16v14M10 29h14m16 0h14M16 13l11 11m10 10 11 11M48 13L37 24M27 34L16 45"/>',
    gun:'<path d="M7 21h37l12 8H35l-5 18h-8l2-18H7z"/><path d="M20 21v-7h16v7"/>',
    cuff:'<rect x="10" y="16" width="44" height="31" rx="7"/><path d="M19 16v-6h26v6M23 31h18M32 22v18"/>'
  };
  const hologram=(label,type)=>menuIcon(label,iconShapes[type]||iconShapes.kit);

  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='transporter'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / SECTOR TRANSPORT';
    desktopContent.innerHTML='<div class="desktopCard"><strong>SELECT A DESTINATION</strong><p>Choose a world to travel to from your home base.</p></div><div class="desktopCard"><div class="desktopRow"><strong>EARTH · CITY DISTRICT</strong><span>SECTOR 01</span></div><p>A modern city street with sidewalks, moving traffic, pedestrians and neighborhood buildings.</p><button class="desktopAction" id="travelEarthCityDesktop">TRAVEL TO THIS PLACE</button></div><div class="desktopCard"><strong>MORE WORLDS & LOCATIONS</strong><p>New destinations will be added here as we build them.</p><div class="desktopHint">ADDITIONAL SECTORS · COMING LATER</div></div>';
    desktopContent.querySelector('#travelEarthCityDesktop').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';enterEarthCity();playUiTone(760)});
    return;
  }
  if(kind==='wardrobe'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / WARDROBE';
    const clothing=shopCatalog.filter(item=>item.category==='Gear'&&ownedItems.includes(item.name));
    desktopContent.innerHTML='<div class="desktopCard"><strong>YOUR CLOSET</strong><p>Clothing and gear you purchase in the Shop will be stored here for changing before you head out.</p></div><div class="desktopCard"><strong>OWNED CLOTHING & GEAR</strong><p>'+(clothing.length?clothing.map(item=>item.name).join(' · '):'No clothing owned yet. Visit the Shop to buy your first outfit pieces.')+'</p></div><div class="desktopHint">Changing the character model into purchased outfits is not connected yet.</div>';
    return;
  }
  if(kind==='weapon'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / WEAPON FORGE';
    const groups=['PISTOL','MACHINE GUN','AUTOMATIC','BAZOOKA'];
    const weaponHologram=(weapon)=>{ 
      const shapes={
        'PISTOL':'<path d="M14 25h42l9 8h-18l-5 17h-9l2-17H14z"/><path d="M28 25v-7h20v7"/>',
        'MACHINE GUN':'<path d="M8 27h55v9H8z"/><path d="M17 27v-8h18v8M63 29h17v5H63M26 36l-4 15h9l7-15M44 36v12h8V36"/>',
        'AUTOMATIC':'<path d="M7 25h48l12 6h13v7H56l-8 12h-9l3-12H7z"/><path d="M21 25v-8h18v8M62 25v-7h5v7"/>',
        'BAZOOKA':'<path d="M9 24h60v13H9z"/><path d="M69 21l13 9.5L69 41zM22 37l-5 14h11l7-14M42 37v11h8V37"/>'
      };
      return '<svg viewBox="0 0 88 64" role="img" aria-label="'+weapon.family+' hologram" style="width:76px;height:54px;flex:0 0 76px;filter:drop-shadow(0 0 5px #45dcff)"><g fill="rgba(61,220,255,.13)" stroke="#72edff" stroke-width="2.2" stroke-linejoin="round">'+shapes[weapon.family]+'</g><path d="M5 57h78" stroke="#42dfff" stroke-opacity=".5" stroke-width="1"/></svg>';
    };
    desktopContent.innerHTML='<div class="desktopCard"><strong>WEAPON BLUEPRINT ARCHIVE</strong><p>Twenty holographic weapon designs are on display. Every blueprint is currently locked. Character level and RAM requirements are previews only; weapon unlocking and equipping are not active yet.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div>'+groups.map(group=>'<div class="desktopCard"><strong>'+group+' SERIES</strong><div class="desktopHint">Five designs · all currently locked</div>'+weaponBlueprints.filter(w=>w.family===group).map(w=>'<div class="desktopRow" style="align-items:center;gap:12px"><span style="display:flex;align-items:center;gap:10px;min-width:0">'+weaponHologram(w)+'<span>'+w.name+' · LEVEL '+w.level+'</span></span><strong>'+w.ram+' RAM · LOCKED</strong></div>').join('')+'</div>').join('')+'<div class="desktopHint">The archive previews the long-term weapon path. No weapon can be claimed or equipped from this screen yet.</div>';
    return;
  }
  if(kind==='customizeGuns'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / CUSTOMIZE GUNS';
    desktopContent.innerHTML='<div class="desktopCard"><strong>WRIST-GUN FORGE</strong><p>Design a personal weapon style by forging its components. Choose one of three wrist-gun frames: Pulse Cuff, Arc Caster or Nova Bracer.</p><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div><div class="desktopCard"><strong>THREE FORGE BAYS</strong><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Pulse Cuff','cuff')+'PULSE CUFF</span><strong>WRIST GUN I</strong></div><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Arc Caster','gun')+'ARC CASTER</span><strong>WRIST GUN II</strong></div><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Nova Bracer','cuff')+'NOVA BRACER</span><strong>WRIST GUN III</strong></div></div><div class="desktopCard"><strong>COMPONENT FORGING</strong><p>Each component will require RAM before its forge timer begins. Example: a component with an eight-hour build time must finish its full eight-hour timer. This is a visual design preview; crafting, timers and purchases are not active yet.</p></div>';
    return;
  }
  if(kind==='bike'){
    const stages=[{key:'frame',name:'REPAIR FRAME',ram:60,money:80,scrap:8,desc:'Straighten the bent frame and replace damaged brackets.'},{key:'engine',name:'REBUILD ENGINE',ram:100,money:140,scrap:12,desc:'Fit a rebuilt engine and reconnect the fuel and drive systems.'},{key:'wheels',name:'FIT WHEELS & TIRES',ram:80,money:100,scrap:10,desc:'Replace the missing wheel parts and fit off-road tires.'}];
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / DIRTBIKE WORKSHOP';
    const complete=stages.every(x=>bikeBuild[x.key]);
    desktopContent.innerHTML='<div class="desktopCard"><strong>YOUR FIRST DIRTBIKE</strong><p>The bike is broken down. Bring back SCRAP, RAM and MONEY from the open world to rebuild it piece by piece.</p><div class="desktopRow"><span>RAM</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>MONEY</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>SCRAP</span><strong>'+scrap+'</strong></div><div class="desktopHint">Each repair stays completed when you return to this workshop.</div></div>'+stages.map(x=>'<div class="desktopCard"><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram(x.name,x.key==='frame'?'frame':x.key==='engine'?'engine':'wheel')+x.name+'</span><strong>'+(bikeBuild[x.key]?'REPAIRED':'NEEDS PARTS')+'</strong></div><p>'+x.desc+'</p><div class="desktopHint">'+x.ram+' RAM · $'+x.money+' MONEY · '+x.scrap+' SCRAP</div><button class="desktopAction" data-bike-stage="'+x.key+'" '+(bikeBuild[x.key]?'disabled':'')+'>'+(bikeBuild[x.key]?'COMPLETED':'REPAIR · '+x.name)+'</button></div>').join('')+'<div class="desktopCard"><strong>'+(complete?'DIRTBIKE RESTORED!':'PROJECT STATUS')+'</strong><p>'+(complete?'Your dirtbike is ready for faster travel.':'Finish all three repairs to complete your dirtbike.')+'</p></div>';
    desktopContent.querySelectorAll('[data-bike-stage]').forEach(button=>button.addEventListener('click',()=>{const stage=stages.find(x=>x.key===button.dataset.bikeStage);if(!stage||bikeBuild[stage.key])return;if(ram<stage.ram||coins<stage.money||scrap<stage.scrap){toastMsg('YOU NEED MORE RAM, MONEY OR SCRAP');playUiTone(180);return}ram-=stage.ram;coins-=stage.money;scrap-=stage.scrap;bikeBuild[stage.key]=true;if(stage.key==='frame'&&bikeVisualParts.frame)bikeVisualParts.frame.material=bikePaint;if(stage.key==='engine'&&bikeVisualParts.engine)bikeVisualParts.engine.material=bikeGlow;if(stage.key==='wheels'&&bikeVisualParts.frontWheel)bikeVisualParts.frontWheel.visible=true;if(stages.every(x=>bikeBuild[x.key])){dirtbikeRig.scale.setScalar(1.08);toastMsg('DIRTBIKE RESTORED · FASTER TRAVEL UNLOCKED')}updateHud();playUiTone(760);showStation('bike')}));
    return;
  }
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Field Kit','kit')+'FIELD KIT</span><strong>60 MONEY</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 MONEY</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram(info.label,kind==='gear'?'shield':'pet')+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' MONEY</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' MONEY</button></div><div class="desktopHint">Earn MONEY, RAM and SCRAP outside by defeating enemies. These upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});
document.getElementById('travelEarthCity').addEventListener('click',()=>{closeWorldSelector();enterEarthCity()});
document.getElementById('worldSelectorClose').addEventListener('click',closeWorldSelector);


let recoverySnapshots=[],lastRecoveryCapture=0;
function captureRecoverySnapshot(now){
  if(!started||now-lastRecoveryCapture<250)return;
  lastRecoveryCapture=now;
  recoverySnapshots.push({
    time:now,position:player.position.clone(),yaw,rotation:player.rotation.clone(),
    cameraPosition:camera.position.clone(),cameraQuaternion:camera.quaternion.clone(),
    outside,skyBaseMode,seated,layingDown,restingFurniture
  });
  while(recoverySnapshots.length&&now-recoverySnapshots[0].time>9000)recoverySnapshots.shift();
}
function recoverToSafeCheckpoint(){
  const now=performance.now(),targetTime=now-5000;
  const compatible=recoverySnapshots.filter(point=>point.outside===outside&&point.skyBaseMode===skyBaseMode);
  let checkpoint=null;
  for(const point of compatible){if(point.time<=targetTime)checkpoint=point;else break}
  if(!checkpoint)checkpoint=compatible[0]||recoverySnapshots[0];
  if(!checkpoint){toastMsg('SAFE CHECKPOINT IS NOT READY YET');return}
  player.position.copy(checkpoint.position);player.rotation.copy(checkpoint.rotation);playerVelocity.set(0,0,0);yaw=checkpoint.yaw;
  camera.position.copy(checkpoint.cameraPosition);camera.quaternion.copy(checkpoint.cameraQuaternion);
  seated=checkpoint.seated;layingDown=checkpoint.layingDown;restingFurniture=checkpoint.restingFurniture;
  if(seated)setSeatedPose();else if(layingDown)setLyingPose();
  endCameraDrag({});resetStick();resetCameraStick();attackHeld=false;
  if(typeof desktop!=='undefined')desktop.classList.remove('open');
  phonePanel.classList.remove('open');
  getUpBtn.style.display=(seated||layingDown)?'inline-block':'none';
  actionBtn.style.display=(seated||layingDown)?'none':'inline-block';
  updateRoomActionPrompt();
  toastMsg('SAFE POSITION RESTORED · YOUR PROGRESS IS KEPT');
  playUiTone(620);
}


phoneButton.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();phonePanel.classList.add('open');playUiTone(520)});
document.getElementById('phoneClose').addEventListener('click',()=>{phonePanel.classList.remove('open');playUiTone(420)});
phonePanel.addEventListener('click',e=>{if(e.target===phonePanel)phonePanel.classList.remove('open')});
document.getElementById('phoneSettings').addEventListener('click',()=>{phonePanel.classList.remove('open');showDesktop(2);playUiTone(620)});
document.getElementById('phoneDevelopment').addEventListener('click',()=>{phonePanel.classList.remove('open');showDesktop(1);playUiTone(620)});
document.getElementById('phoneRecover').addEventListener('click',recoverToSafeCheckpoint);


let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;
  // One complete in-game day lasts 24 real minutes: one game hour per real minute.
  dayClockHours=(dayClockHours+dt/60)%24;const hour=dayClockHours;const daylight=THREE.MathUtils.clamp((Math.sin((hour-6)*Math.PI/12)+.12)/1.12,0,1);moon.intensity=.22+daylight*1.8;scene.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.35+daylight*1.35});
  const hh=Math.floor(hour),mm=Math.floor((hour-hh)*60),minuteKey=hh*60+mm,clockText=(hh%12||12).toString().padStart(2,'0')+':'+mm.toString().padStart(2,'0')+(hh<12?' AM':' PM');
  for(const w of dayCycleWindows){if(minuteKey!==lastDisplayedMinute){w.clockCtx.clearRect(0,0,512,128);w.clockCtx.fillStyle='#07131e';w.clockCtx.fillRect(0,0,512,128);w.clockCtx.fillStyle='#f4f8ff';w.clockCtx.font='bold 58px Arial';w.clockCtx.textAlign='center';w.clockCtx.textBaseline='middle';w.clockCtx.fillText(clockText,256,64);w.clockTexture.needsUpdate=true}}lastDisplayedMinute=minuteKey;
  if(reloadUntil&&now>=reloadUntil){ammo=maxAmmo;reloadUntil=0;toastMsg('AMMO RELOADED');updateHud()}if(transporterPulseLight){const pulse=1+Math.sin(now*.0024)*.16;transporterPulseLight.intensity=5.2*pulse;transporterPulseMaterials.forEach(mat=>mat.emissiveIntensity=1.75+Math.sin(now*.0024)*.42)}if(started){updateLivingWorldPreview(now);updateWorkshopVent(dt,now);if(!outside){yaw=THREE.MathUtils.euclideanModulo(yaw-cameraMoveX*dt*2.35*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;cameraPitch=THREE.MathUtils.clamp(cameraPitch-cameraMoveY*dt*1.25,-.48,.48)}gameTime+=dt;updateHouseDog(dt);if(cityWorldMode)updateEarthCity(dt);if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else{movePerson(player,dt);if(!outside&&!seated&&!layingDown&&player.position.z<=-17.15)enterOutside();else if(skyBaseMode&&!jumpingToMission&&player.position.z>-16.85)returnToHomeBase()}updateEnemies(dt);updateShots(dt);if(cityWorldMode)updateCityActionPrompt();else if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}if(Math.floor(now/250)!==Math.floor((now-dt*1000)/250))updateHud();fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2+cameraPitch*2.0,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-15.25,29.15);desired.z=THREE.MathUtils.clamp(desired.z,-17.25,17.25);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  // Pull the follow camera forward when a wall or large object blocks its line of sight.
  const cameraFocus=player.position.clone().add(new THREE.Vector3(0,1.42,0));
  const cameraDelta=desired.clone().sub(cameraFocus);
  const cameraDistance=cameraDelta.length();
  let safeCameraPosition=desired;
  if(cameraDistance>.01){
    cameraBlockerRaycaster.set(cameraFocus,cameraDelta.normalize());
    const blockers=cameraBlockerRaycaster.intersectObjects(scene.children,true);
    const wallHit=blockers.find(hit=>{
      let node=hit.object;
      while(node){if(node===player)return false;node=node.parent}
      return hit.distance<cameraDistance;
    });
    if(wallHit)safeCameraPosition=cameraFocus.clone().addScaledVector(cameraDelta.normalize(),Math.max(.72,wallHit.distance-.32));
  }
  camera.position.lerp(safeCameraPosition,1-Math.exp(-dt*10.5));
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-15.25,29.15);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-17.25,17.25);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35+cameraPitch*2.2,-Math.cos(yaw)*2));camera.lookAt(look);captureRecoverySnapshot(now);renderer.render(scene,camera)}
// Skip the unreliable start overlay and enter the home base automatically.
gameRoot.classList.remove('prestart');
controls.classList.remove('hidden');
objective.textContent='';
camera.position.set(0,3.0,8.2);
camera.lookAt(0,1.2,1.2);
startGame();
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const canInteract=!!(rest||item);
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?(item.station==='transporter'?'SELECT WORLD':item.station==='rangeGate'&&playerLevel<80?'LOCKED · LEVEL 80 REQUIRED':item.station==='rangeGate'?'OPEN SHOOTING RANGE':item.station==='bike'&&playerLevel<30?'LOCKED · LEVEL 30 REQUIRED':'USE '+item.name):'');
  actionBtn.style.display=canInteract&&!seated&&!layingDown?'inline-block':'none';
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null}getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x-.58,rest.kind==='bed'? 1.16:.12,rest.kind==='bed'?rest.position.z-1.0:rest.position.z);player.rotation.y=rest.rotation;if(rest.kind==='bed'&&partnerType&&relationshipPoints>=100)spawnPartnerOnBed();getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'You are relaxing together. Press GET UP when ready.':'You are resting on the bed. Press GET UP when ready.'):'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'RELAXING TOGETHER':'YOU LIE DOWN'):'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station==='transporter'){openWorldSelector();playSfx('interact');return}if(item.station==='rangeGate'){if(playerLevel<80){toastMsg('SHOOTING RANGE LOCKED · REACH LEVEL 80');playUiTone(180);return}if(shootingRangeGate){scene.remove(shootingRangeGate);shootingRangeGate=null}shootingRangeUnlocked=true;const gateIndex=roomInteractables.findIndex(interactable=>interactable.station==='rangeGate');if(gateIndex!==-1)roomInteractables.splice(gateIndex,1);toastMsg('SHOOTING RANGE UNLOCKED');playSfx('reward');updateRoomActionPrompt();return}if(item.station==='bike'&&playerLevel<30){toastMsg('DIRTBIKE WORKSHOP LOCKED · REACH LEVEL 30');playUiTone(180);return}if(item.station){showStation(item.station);playUiTone(680);playSfx('interact')}else toastMsg(item.message);return}
  toastMsg('Walk up to an object or station to interact. The house exit is temporarily disabled.');
}else if(cityWorldMode){const npc=nearestCityNpc();if(npc)interactWithCityNpc(npc);else if(player.position.distanceTo(cityReturnPoint)<3.2)returnFromEarthCity();else toastMsg('WALK UP TO A RESIDENT OR THE HOME BASE PAD')}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
let cameraStickPointer=null;
function setCameraStick(e){
  const r=cameraStickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  cameraStick.style.transform='translate('+dx+'px,'+dy+'px)';
  cameraMoveX=dx/max;cameraMoveY=dy/max;
}
cameraStickArea.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cameraStickPointer=e.pointerId;cameraStickArea.setPointerCapture(e.pointerId);setCameraStick(e)});
cameraStickArea.addEventListener('pointermove',e=>{if(e.pointerId===cameraStickPointer){e.preventDefault();setCameraStick(e)}});
function resetCameraStick(){cameraStickPointer=null;cameraMoveX=0;cameraMoveY=0;cameraStick.style.transform='translate(0,0)'}
cameraStickArea.addEventListener('pointerup',resetCameraStick);
cameraStickArea.addEventListener('pointercancel',resetCameraStick);
cameraStickArea.addEventListener('lostpointercapture',resetCameraStick);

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
  resetStick();resetCameraStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);
+coins+' · RAM '+ram;
}
let seated=true,layingDown=false,restingFurniture=null;
function startGame(){
  if(started)return;
  const startButton=document.getElementById('startGameButton');
  try{
    if(!worldBuilt){buildHouse();worldBuilt=true;}
    player.visible=true;
    seated=false;layingDown=false;
    restingFurniture=null;
    player.position.set(0,.12,5.0);player.rotation.set(0,0,0);playerVelocity.set(0,0,0);yaw=0;
    player.userData.leftLeg.rotation.set(0,0,0);player.userData.rightLeg.rotation.set(0,0,0);player.userData.leftArm.rotation.set(0,0,0);player.userData.rightArm.rotation.set(0,0,0);
    started=true;
    gameRoot.classList.add('started');
    gameRoot.classList.remove('prestart','mission-hud');
    document.getElementById('startScreen').classList.add('hidden');
    controls.classList.remove('hidden');
    getUpBtn.style.display='none';
    actionBtn.style.display='inline-block';
    objective.textContent='Your sky home is your world. Decorate, upgrade, collect, and build your life here.';
    if(startButton)startButton.disabled=true;
    toastMsg('WELCOME HOME TO BLUUNBI ROOM');
  }catch(error){
    console.error('BLUUNBI ROOM failed to start:',error);
    if(startButton){startButton.disabled=false;startButton.textContent='TRY AGAIN';}
    const title=document.querySelector('#startScreen .startTitle');
    if(title)title.textContent='ROOM LOADING ERROR';
    let detail=document.getElementById('roomErrorDetail');
    if(!detail){
      detail=document.createElement('pre');
      detail.id='roomErrorDetail';
      detail.style.cssText='max-width:min(92vw,760px);max-height:28vh;overflow:auto;margin:12px 0 0;padding:12px 14px;border:1px solid #ff7777;background:#160b10;color:#ffdede;border-radius:8px;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,monospace;z-index:60';
      document.querySelector('#startScreen .start-center')?.appendChild(detail);
    }
    detail.textContent='STARTUP DIAGNOSTIC\\n'+String(error?.stack||error?.message||error);
  }
}
let skyBaseMode=false,missionActive=false,jumpingToMission=false,jumpStartedAt=0,jumpOrigin=null;
let skyDeckObjects=[];
let homeBaseObjects=[];
function setSeatedPose(){const rig=player.userData;player.rotation.x=0;player.rotation.z=0;rig.leftLeg.rotation.x=1.38;rig.rightLeg.rotation.x=1.38;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=1.18;rig.rightArm.rotation.x=1.18;rig.leftArm.rotation.z=0;rig.rightArm.rotation.z=0;}
function setLyingPose(){const rig=player.userData;player.rotation.x=Math.PI/2;player.rotation.z=0;rig.leftLeg.rotation.x=0;rig.rightLeg.rotation.x=0;rig.leftLeg.rotation.z=0;rig.rightLeg.rotation.z=0;rig.leftArm.rotation.x=0;rig.rightArm.rotation.x=0;rig.leftArm.rotation.z=.12;rig.rightArm.rotation.z=-.12;}
setSeatedPose();
function movePerson(obj,dt){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  // Smooth acceleration and braking replace the old instant on/off joystick motion.
  const desiredDirection=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const rawInputAmount=seated?0:Math.min(1,desiredDirection.length());
  if(desiredDirection.lengthSq()>1)desiredDirection.normalize();
  const bikeBonus=bikeBuild.frame&&bikeBuild.engine&&bikeBuild.wheels?1.65:1;
  const homeBoost=!outside?1.8:1;
  const speed=(missionActive?4.4:3.2)*moveSpeedMultiplier*bikeBonus*homeBoost;
  if(!outside){energy=maxEnergy}else if(rawInputAmount>0&&energy>0)energy=Math.max(0,energy-dt*(missionActive?9:5));else energy=Math.min(maxEnergy,energy+dt*7);
  if(outside&&energy<=0)desiredDirection.set(0,0,0);
  const desiredVelocity=desiredDirection.multiplyScalar(speed);
  const response=rawInputAmount>.02?11.5:15.5;
  playerVelocity.lerp(desiredVelocity,1-Math.exp(-response*dt));
  if(seated)playerVelocity.set(0,0,0);
  const v=playerVelocity.clone();
  const inputAmount=Math.min(1,v.length()/Math.max(speed,.001));
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated)player.position.addScaledVector(v,dt);
  if(inputAmount>.12){sfxStepTimer-=dt;if(sfxStepTimer<=0){playSfx('footstep');sfxStepTimer=.39}}else sfxStepTimer=0;
  // Solid furniture collision. Stop only the blocked velocity axis so the player
  // keeps sliding smoothly along furniture instead of sticking at corners.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      {minX:-3.7,maxX:-.7,minZ:12.35,maxZ:16.35},
      {minX:.75,maxX:4.55,minZ:14.75,maxZ:16.65},
      ...(!shootingRangeUnlocked?[{minX:15.75,maxX:16.55,minZ:6,maxZ:14}]:[]),
      {minX:16,maxX:30,minZ:5.55,maxZ:6.45},
      {minX:16,maxX:30,minZ:13.55,maxZ:14.45},
      {minX:29.55,maxX:30.45,minZ:6,maxZ:14}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ)){player.position.x=previousX;playerVelocity.x=0;v.x=0}
      if(inside(player.position.x,player.position.z)){player.position.z=previousZ;playerVelocity.z=0;v.z=0}
    }
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else if(!outside){player.position.x=THREE.MathUtils.clamp(player.position.x,-15.25,29.15);player.position.z=THREE.MathUtils.clamp(player.position.z,-17.25,17.25)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}
  const rig=player.userData;
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=1.16;player.position.x=restingFurniture.position.x-.58;player.position.z=restingFurniture.position.z-1.0;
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
  // Layer jump height over the movement pose, then settle back onto the floor.
}
function enterOutside(){enterSkyDeck()}
function returnToHomeBase(){
  if(!skyBaseMode)return;
  skyDeckObjects.forEach(object=>scene.remove(object));skyDeckObjects=[];
  skyBaseMode=false;outside=false;missionActive=false;jumpingToMission=false;
  controls.classList.remove('sky-mode','outside-mode');
  gameRoot.classList.remove('mission-hud');
  player.position.set(0,0,-16.15);yaw=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='LEAVE HOUSE';
  updateHud();updateRoomActionPrompt();
  objective.textContent='HOME BASE  ·  Walk through the open entrance to visit your sky base.';
  toastMsg('WELCOME HOME');
}
function updateEnemies(dt){if(!missionActive)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],to=player.position.clone().sub(e.position);to.y=0;const dist=to.length();if(dist>1.45)e.position.addScaledVector(to.normalize(),e.userData.speed*dt);else{health-=dt*5;updateHud();if(health<=0){health=100;kills=Math.max(0,kills-1);e.position.z-=5;toastMsg('YOU RECOVERED')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j];if(p.mesh.position.distanceTo(e.position.clone().add(new THREE.Vector3(0,1,0)))<.85){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);enemies.splice(j,1);kills++;coins+=10;ram+=5;scrap+=e.userData.big?3:1;gainPlayerXp(25);updateHud();toastMsg('+'+(e.userData.big?3:1)+' SCRAP · +5 RAM · +$10 · +25 XP')}break}}if(hit||p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1)}}}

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
const weaponBlueprints=[
 {family:'PISTOL',name:'Sidekick',level:5,ram:100,type:'pistol'},
 {family:'PISTOL',name:'Viper',level:7,ram:175,type:'pistol'},
 {family:'PISTOL',name:'Magnum',level:9,ram:250,type:'pistol'},
 {family:'PISTOL',name:'Ranger',level:12,ram:350,type:'pistol'},
 {family:'PISTOL',name:'Phantom',level:16,ram:500,type:'pistol'},
 {family:'MACHINE GUN',name:'Buzzsaw',level:10,ram:600,type:'machine'},
 {family:'MACHINE GUN',name:'Rattler',level:15,ram:800,type:'machine'},
 {family:'MACHINE GUN',name:'Cyclone',level:20,ram:1000,type:'machine'},
 {family:'MACHINE GUN',name:'Bulldog',level:25,ram:1250,type:'machine'},
 {family:'MACHINE GUN',name:'Thunder',level:29,ram:1500,type:'machine'},
 {family:'AUTOMATIC',name:'AR-Scout',level:30,ram:1800,type:'automatic'},
 {family:'AUTOMATIC',name:'Striker',level:38,ram:2200,type:'automatic'},
 {family:'AUTOMATIC',name:'Vandal',level:46,ram:2600,type:'automatic'},
 {family:'AUTOMATIC',name:'Tempest',level:54,ram:3000,type:'automatic'},
 {family:'AUTOMATIC',name:'Dominion',level:59,ram:3500,type:'automatic'},
 {family:'BAZOOKA',name:'RPG-Scout',level:60,ram:4500,type:'bazooka'},
 {family:'BAZOOKA',name:'Warhead',level:85,ram:6000,type:'bazooka'},
 {family:'BAZOOKA',name:'Siegebreaker',level:110,ram:7500,type:'bazooka'},
 {family:'BAZOOKA',name:'Titan',level:135,ram:9000,type:'bazooka'},
 {family:'BAZOOKA',name:'Oblivion',level:165,ram:12000,type:'bazooka'}
];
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
else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'? .24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),dark,x,.7,-.39);add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0x171717}),0,.57,.23)}
const slot=ownedItems.filter(n=>shopCatalog.some(it=>it.name===n&&it.kind)).length-1;
g.position.set(3.65+(slot%3)*.8,.03,2.7+Math.floor(slot/3)*1.15);scene.add(g);g.userData.shopItem=item.name;if(item.kind==='chair'||item.kind==='bed')registerRestFurniture(item.name,item.kind,g.position,g.rotation.y);
}
function playUiTone(freq=520){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.045*audioVolume,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.13)}catch(_){}
}
function playSfx(kind='interact'){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const now=audioContext.currentTime;
    const presets={footstep:[105,.045,'triangle',.018],interact:[540,.11,'sine',.045],reward:[880,.22,'sine',.055],travel:[310,.34,'sawtooth',.035],menu:[620,.075,'triangle',.025]};
    const [frequency,duration,wave,volume]=presets[kind]||presets.interact;const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=wave;osc.frequency.setValueAtTime(frequency,now);if(kind==='travel')osc.frequency.exponentialRampToValueAtTime(920,now+duration);if(kind==='reward')osc.frequency.exponentialRampToValueAtTime(1320,now+duration);gain.gain.setValueAtTime(volume*audioVolume,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+duration+.015);
  }catch(_){}
}
function openWorldSelector(){if(worldSelector){worldSelector.classList.add('open');playSfx('menu')}}
function closeWorldSelector(){if(worldSelector)worldSelector.classList.remove('open');playSfx('menu')}
function rememberNpcInteraction(npc){const id=npc.userData.npcId||'city-resident',memory=npcMemories[id]||{visits:0,topics:[]};memory.visits=(memory.visits||0)+1;memory.lastSeenHour=Number(dayClockHours.toFixed(2));memory.topics=Array.from(new Set([...(memory.topics||[]),'greeted'])).slice(-8);npcMemories[id]=memory;try{localStorage.setItem('bluunbi_npc_memories',JSON.stringify(npcMemories))}catch(_){}return memory}
function interactWithCityNpc(npc){
  const memory=rememberNpcInteraction(npc),name=npc.userData.npcName||'Resident';
  const dialogue={
    curious:'Have you explored the blocks farther down the street?',
    cautious:'Keep an eye on the traffic around here.',
    upbeat:'Good day! The neighborhood is lively, isn’t it?',
    observant:'The traffic gets busier around commuting hours.',
    neighborly:'Welcome to the neighborhood. It’s good to see you.',
    energetic:'There’s always something happening on this street!',
    thoughtful:'The city feels different as the day goes on.',
    bold:'Take a look around. There’s more to this district than the main road.',
    relaxed:'No rush. Take your time exploring the neighborhood.',
  };
  const greeting=dialogue[npc.userData.personality]||dialogue.neighborly;
  toastMsg(memory.visits>1?name+': Good to see you again. '+greeting:name+': '+greeting);
  objective.textContent=memory.visits>1?name+' remembers you · '+memory.visits+' conversations.':name+' · First conversation saved. Come back and they will remember you.';
  playSfx('interact');
}
function nearestCityNpc(){if(!cityWorldMode)return null;let chosen=null,best=2.65;for(const npc of cityPedestrians){const d=player.position.distanceTo(npc.position);if(d<best){best=d;chosen=npc}}return chosen}
function spawnPartnerOnBed(){if(partnerFigure||!partnerType)return;const g=new THREE.Group();const outfit=new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x9b5a9c:0x3d7198,roughness:.8}),skinMat=new THREE.MeshStandardMaterial({color:0xb98263,roughness:.9});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.48,5,10),outfit);body.position.set(0,.08,0);body.rotation.z=Math.PI/2;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.19,14,12),skinMat);head.position.set(-.53,.16,-.02);g.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x30201d:0x211a17}));hair.position.set(-.57,.28,.02);g.add(hair);g.position.set(5.15,.94,5.8);g.rotation.y=Math.PI/2;scene.add(g);partnerFigure=g}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>shopCategory==='All'||it.category===shopCategory);
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>MONEY: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>'<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':'BUY · '+it.price+' MONEY')+'</button></div></div>').join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(coins<it.price){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);updateHud();playUiTone(720);playSfx('reward');showDesktop(0)}));
  }else if(tab===1){
const rc=100*homeLevel,mc=250*homeLevel,rel=partnerType?(relationshipPoints>=100?'PARTNER UNLOCKED · Shared bed time available':'Relationship progress · '+relationshipPoints+'/100'):'Choose a partner to begin building a relationship.';
desktopContent.innerHTML='<div class="desktopCard"><strong>PLAYER DEVELOPMENT</strong><p>Track your character growth and home-base progress.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>LEVEL XP</span><strong>'+playerXp+'/100</strong></div><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Money</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>RAM collected</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>HOME LEVEL '+homeLevel+'</strong><p>Upgrade your home to unlock a more luxurious lifestyle and future rooms.</p><div class="desktopRow"><span>Upgrade cost</span><strong>'+rc+' RAM + $'+mc+'</strong></div><button class="desktopAction" id="upgradeHome">UPGRADE HOME</button></div><div class="desktopCard"><strong>RELATIONSHIPS</strong><p>Build an adult relationship through quality time at home. At 100 relationship points, your partner can relax with you on your bed.</p><p><strong>'+rel+'</strong></p>'+(partnerType?'<div class="desktopRow"><span>Relationship points</span><strong>'+relationshipPoints+'/100</strong></div><button class="desktopAction" id="qualityTime">SPEND QUALITY TIME · +10 POINTS</button>':'<button class="desktopAction" id="chooseGirlfriend">MEET A GIRLFRIEND</button><button class="desktopAction" id="chooseBoyfriend">MEET A BOYFRIEND</button>')+'</div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div>';
desktopContent.querySelector('#upgradeHome').addEventListener('click',()=>{if(ram<rc||coins<mc){toastMsg('NOT ENOUGH RAM OR MONEY');return}ram-=rc;coins-=mc;homeLevel++;updateHud();playUiTone(760);showDesktop(1);toastMsg('HOME UPGRADED TO LEVEL '+homeLevel)});
const gf=desktopContent.querySelector('#chooseGirlfriend'),bf=desktopContent.querySelector('#chooseBoyfriend');
if(gf)gf.addEventListener('click',()=>{partnerType='girlfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
if(bf)bf.addEventListener('click',()=>{partnerType='boyfriend';relationshipPoints=10;relationshipLevel=1;showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
const qt=desktopContent.querySelector('#qualityTime');if(qt)qt.addEventListener('click',()=>{relationshipPoints=Math.min(100,relationshipPoints+10);relationshipLevel=Math.floor(relationshipPoints/25)+1;showDesktop(1);toastMsg(relationshipPoints>=100?'RELATIONSHIP LEVEL MAXED · BED TIME UNLOCKED':'RELATIONSHIP +10 POINTS')});

  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="180" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
    const sensitivity=desktopContent.querySelector('#sensitivityRange'),audio=desktopContent.querySelector('#audioRange'),speed=desktopContent.querySelector('#speedRange');
    sensitivity.addEventListener('input',()=>{cameraSensitivity=Number(sensitivity.value)/100;desktopContent.querySelector('#sensitivityValue').textContent=sensitivity.value+'%'});
    audio.addEventListener('input',()=>{audioVolume=Number(audio.value)/100;desktopContent.querySelector('#audioValue').textContent=audio.value+'%'});
    speed.addEventListener('input',()=>{moveSpeedMultiplier=Number(speed.value)/100;desktopContent.querySelector('#speedValue').textContent=moveSpeedMultiplier.toFixed(1)+'×'});
  }
}
function showStation(kind){
  const menuIcon=(label,shape)=>'<svg viewBox="0 0 64 56" role="img" aria-label="'+label+' hologram" style="width:64px;height:52px;flex:0 0 64px;filter:drop-shadow(0 0 5px #45dcff)"><g fill="rgba(61,220,255,.13)" stroke="#72edff" stroke-width="2.2" stroke-linejoin="round">'+shape+'</g><path d="M4 52h56" stroke="#42dfff" stroke-opacity=".5"/></svg>';
  const iconShapes={
    shield:'<path d="M32 4l21 9v14c0 13-9 22-21 26C20 49 11 40 11 27V13z"/><path d="M21 28l8 8 15-17"/>',
    pet:'<circle cx="32" cy="31" r="17"/><path d="M17 18l-7-9 13 3m24 6 7-9-13 3"/><circle cx="26" cy="29" r="2"/><circle cx="38" cy="29" r="2"/><path d="M28 38q4 4 8 0"/>',
    kit:'<path d="M10 17h44v34H10zM22 17v-7h20v7M32 25v18m-9-9h18"/>',
    frame:'<path d="M9 39l12-20h22l12 20z"/><circle cx="15" cy="43" r="8"/><circle cx="49" cy="43" r="8"/>',
    engine:'<rect x="17" y="16" width="30" height="34" rx="4"/><circle cx="32" cy="33" r="9"/><path d="M23 8v8m18-8v8M23 50v5m18-5v5M9 25h8m30 0h8"/>',
    wheel:'<circle cx="32" cy="29" r="22"/><circle cx="32" cy="29" r="8"/><path d="M32 7v14m0 16v14M10 29h14m16 0h14M16 13l11 11m10 10 11 11M48 13L37 24M27 34L16 45"/>',
    gun:'<path d="M7 21h37l12 8H35l-5 18h-8l2-18H7z"/><path d="M20 21v-7h16v7"/>',
    cuff:'<rect x="10" y="16" width="44" height="31" rx="7"/><path d="M19 16v-6h26v6M23 31h18M32 22v18"/>'
  };
  const hologram=(label,type)=>menuIcon(label,iconShapes[type]||iconShapes.kit);

  desktop.classList.add('open');
  desktop.querySelector('#desktopTabs').style.display='none';
  if(kind==='transporter'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / SECTOR TRANSPORT';
    desktopContent.innerHTML='<div class="desktopCard"><strong>SELECT A DESTINATION</strong><p>Choose a world to travel to from your home base.</p></div><div class="desktopCard"><div class="desktopRow"><strong>EARTH · CITY DISTRICT</strong><span>SECTOR 01</span></div><p>A modern city street with sidewalks, moving traffic, pedestrians and neighborhood buildings.</p><button class="desktopAction" id="travelEarthCityDesktop">TRAVEL TO THIS PLACE</button></div><div class="desktopCard"><strong>MORE WORLDS & LOCATIONS</strong><p>New destinations will be added here as we build them.</p><div class="desktopHint">ADDITIONAL SECTORS · COMING LATER</div></div>';
    desktopContent.querySelector('#travelEarthCityDesktop').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';enterEarthCity();playUiTone(760)});
    return;
  }
  if(kind==='wardrobe'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / WARDROBE';
    const clothing=shopCatalog.filter(item=>item.category==='Gear'&&ownedItems.includes(item.name));
    desktopContent.innerHTML='<div class="desktopCard"><strong>YOUR CLOSET</strong><p>Clothing and gear you purchase in the Shop will be stored here for changing before you head out.</p></div><div class="desktopCard"><strong>OWNED CLOTHING & GEAR</strong><p>'+(clothing.length?clothing.map(item=>item.name).join(' · '):'No clothing owned yet. Visit the Shop to buy your first outfit pieces.')+'</p></div><div class="desktopHint">Changing the character model into purchased outfits is not connected yet.</div>';
    return;
  }
  if(kind==='weapon'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / WEAPON FORGE';
    const groups=['PISTOL','MACHINE GUN','AUTOMATIC','BAZOOKA'];
    const weaponHologram=(weapon)=>{ 
      const shapes={
        'PISTOL':'<path d="M14 25h42l9 8h-18l-5 17h-9l2-17H14z"/><path d="M28 25v-7h20v7"/>',
        'MACHINE GUN':'<path d="M8 27h55v9H8z"/><path d="M17 27v-8h18v8M63 29h17v5H63M26 36l-4 15h9l7-15M44 36v12h8V36"/>',
        'AUTOMATIC':'<path d="M7 25h48l12 6h13v7H56l-8 12h-9l3-12H7z"/><path d="M21 25v-8h18v8M62 25v-7h5v7"/>',
        'BAZOOKA':'<path d="M9 24h60v13H9z"/><path d="M69 21l13 9.5L69 41zM22 37l-5 14h11l7-14M42 37v11h8V37"/>'
      };
      return '<svg viewBox="0 0 88 64" role="img" aria-label="'+weapon.family+' hologram" style="width:76px;height:54px;flex:0 0 76px;filter:drop-shadow(0 0 5px #45dcff)"><g fill="rgba(61,220,255,.13)" stroke="#72edff" stroke-width="2.2" stroke-linejoin="round">'+shapes[weapon.family]+'</g><path d="M5 57h78" stroke="#42dfff" stroke-opacity=".5" stroke-width="1"/></svg>';
    };
    desktopContent.innerHTML='<div class="desktopCard"><strong>WEAPON BLUEPRINT ARCHIVE</strong><p>Twenty holographic weapon designs are on display. Every blueprint is currently locked. Character level and RAM requirements are previews only; weapon unlocking and equipping are not active yet.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div>'+groups.map(group=>'<div class="desktopCard"><strong>'+group+' SERIES</strong><div class="desktopHint">Five designs · all currently locked</div>'+weaponBlueprints.filter(w=>w.family===group).map(w=>'<div class="desktopRow" style="align-items:center;gap:12px"><span style="display:flex;align-items:center;gap:10px;min-width:0">'+weaponHologram(w)+'<span>'+w.name+' · LEVEL '+w.level+'</span></span><strong>'+w.ram+' RAM · LOCKED</strong></div>').join('')+'</div>').join('')+'<div class="desktopHint">The archive previews the long-term weapon path. No weapon can be claimed or equipped from this screen yet.</div>';
    return;
  }
  if(kind==='customizeGuns'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / CUSTOMIZE GUNS';
    desktopContent.innerHTML='<div class="desktopCard"><strong>WRIST-GUN FORGE</strong><p>Design a personal weapon style by forging its components. Choose one of three wrist-gun frames: Pulse Cuff, Arc Caster or Nova Bracer.</p><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div><div class="desktopCard"><strong>THREE FORGE BAYS</strong><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Pulse Cuff','cuff')+'PULSE CUFF</span><strong>WRIST GUN I</strong></div><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Arc Caster','gun')+'ARC CASTER</span><strong>WRIST GUN II</strong></div><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Nova Bracer','cuff')+'NOVA BRACER</span><strong>WRIST GUN III</strong></div></div><div class="desktopCard"><strong>COMPONENT FORGING</strong><p>Each component will require RAM before its forge timer begins. Example: a component with an eight-hour build time must finish its full eight-hour timer. This is a visual design preview; crafting, timers and purchases are not active yet.</p></div>';
    return;
  }
  if(kind==='bike'){
    const stages=[{key:'frame',name:'REPAIR FRAME',ram:60,money:80,scrap:8,desc:'Straighten the bent frame and replace damaged brackets.'},{key:'engine',name:'REBUILD ENGINE',ram:100,money:140,scrap:12,desc:'Fit a rebuilt engine and reconnect the fuel and drive systems.'},{key:'wheels',name:'FIT WHEELS & TIRES',ram:80,money:100,scrap:10,desc:'Replace the missing wheel parts and fit off-road tires.'}];
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / DIRTBIKE WORKSHOP';
    const complete=stages.every(x=>bikeBuild[x.key]);
    desktopContent.innerHTML='<div class="desktopCard"><strong>YOUR FIRST DIRTBIKE</strong><p>The bike is broken down. Bring back SCRAP, RAM and MONEY from the open world to rebuild it piece by piece.</p><div class="desktopRow"><span>RAM</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>MONEY</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>SCRAP</span><strong>'+scrap+'</strong></div><div class="desktopHint">Each repair stays completed when you return to this workshop.</div></div>'+stages.map(x=>'<div class="desktopCard"><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram(x.name,x.key==='frame'?'frame':x.key==='engine'?'engine':'wheel')+x.name+'</span><strong>'+(bikeBuild[x.key]?'REPAIRED':'NEEDS PARTS')+'</strong></div><p>'+x.desc+'</p><div class="desktopHint">'+x.ram+' RAM · $'+x.money+' MONEY · '+x.scrap+' SCRAP</div><button class="desktopAction" data-bike-stage="'+x.key+'" '+(bikeBuild[x.key]?'disabled':'')+'>'+(bikeBuild[x.key]?'COMPLETED':'REPAIR · '+x.name)+'</button></div>').join('')+'<div class="desktopCard"><strong>'+(complete?'DIRTBIKE RESTORED!':'PROJECT STATUS')+'</strong><p>'+(complete?'Your dirtbike is ready for faster travel.':'Finish all three repairs to complete your dirtbike.')+'</p></div>';
    desktopContent.querySelectorAll('[data-bike-stage]').forEach(button=>button.addEventListener('click',()=>{const stage=stages.find(x=>x.key===button.dataset.bikeStage);if(!stage||bikeBuild[stage.key])return;if(ram<stage.ram||coins<stage.money||scrap<stage.scrap){toastMsg('YOU NEED MORE RAM, MONEY OR SCRAP');playUiTone(180);return}ram-=stage.ram;coins-=stage.money;scrap-=stage.scrap;bikeBuild[stage.key]=true;if(stage.key==='frame'&&bikeVisualParts.frame)bikeVisualParts.frame.material=bikePaint;if(stage.key==='engine'&&bikeVisualParts.engine)bikeVisualParts.engine.material=bikeGlow;if(stage.key==='wheels'&&bikeVisualParts.frontWheel)bikeVisualParts.frontWheel.visible=true;if(stages.every(x=>bikeBuild[x.key])){dirtbikeRig.scale.setScalar(1.08);toastMsg('DIRTBIKE RESTORED · FASTER TRAVEL UNLOCKED')}updateHud();playUiTone(760);showStation('bike')}));
    return;
  }
  if(kind==='craft'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / FABRICATOR';
    desktopContent.innerHTML='<div class="desktopCard"><strong>FIELD SUPPLY FABRICATION</strong><p>Build supplies here before heading outside.</p><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram('Field Kit','kit')+'FIELD KIT</span><strong>60 MONEY</strong></div><p class="desktopHint">A supply item for your loadout.</p><button class="desktopAction" id="craftFieldKit">CRAFT FIELD KIT · 60 MONEY</button></div><div class="desktopCard"><strong>CRAFTED ITEMS</strong><p>'+(craftedItems.length?craftedItems.join(' · '):'Nothing crafted yet.')+'</p></div>';
    desktopContent.querySelector('#craftFieldKit').addEventListener('click',()=>{if(coins<60){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=60;craftedItems.push('Field Kit');updateHud();playUiTone(760);showStation('craft');toastMsg('FIELD KIT CRAFTED')});
    return;
  }
  const info=stationInfo[kind],level=stationLevels[info.levelKey],cost=info.cost+level*25;
  desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+info.title;
  desktopContent.innerHTML='<div class="desktopCard"><strong>'+info.title+'</strong><p>'+info.subtitle+'</p><div class="desktopRow" style="align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:8px">'+hologram(info.label,kind==='gear'?'shield':'pet')+info.label+'</span><strong>LEVEL '+level+'</strong></div><div class="desktopHint">'+info.detail+'</div></div><div class="desktopCard"><div class="desktopRow"><span>Upgrade cost</span><strong>'+cost+' MONEY</strong></div><button class="desktopAction" id="stationUpgrade">UPGRADE · '+cost+' MONEY</button></div><div class="desktopHint">Earn MONEY, RAM and SCRAP outside by defeating enemies. These upgrade levels last for this game session.</div>';
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(coins<cost){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});
document.getElementById('travelEarthCity').addEventListener('click',()=>{closeWorldSelector();enterEarthCity()});
document.getElementById('worldSelectorClose').addEventListener('click',closeWorldSelector);


let recoverySnapshots=[],lastRecoveryCapture=0;
function captureRecoverySnapshot(now){
  if(!started||now-lastRecoveryCapture<250)return;
  lastRecoveryCapture=now;
  recoverySnapshots.push({
    time:now,position:player.position.clone(),yaw,rotation:player.rotation.clone(),
    cameraPosition:camera.position.clone(),cameraQuaternion:camera.quaternion.clone(),
    outside,skyBaseMode,seated,layingDown,restingFurniture
  });
  while(recoverySnapshots.length&&now-recoverySnapshots[0].time>9000)recoverySnapshots.shift();
}
function recoverToSafeCheckpoint(){
  const now=performance.now(),targetTime=now-5000;
  const compatible=recoverySnapshots.filter(point=>point.outside===outside&&point.skyBaseMode===skyBaseMode);
  let checkpoint=null;
  for(const point of compatible){if(point.time<=targetTime)checkpoint=point;else break}
  if(!checkpoint)checkpoint=compatible[0]||recoverySnapshots[0];
  if(!checkpoint){toastMsg('SAFE CHECKPOINT IS NOT READY YET');return}
  player.position.copy(checkpoint.position);player.rotation.copy(checkpoint.rotation);playerVelocity.set(0,0,0);yaw=checkpoint.yaw;
  camera.position.copy(checkpoint.cameraPosition);camera.quaternion.copy(checkpoint.cameraQuaternion);
  seated=checkpoint.seated;layingDown=checkpoint.layingDown;restingFurniture=checkpoint.restingFurniture;
  if(seated)setSeatedPose();else if(layingDown)setLyingPose();
  endCameraDrag({});resetStick();resetCameraStick();attackHeld=false;
  if(typeof desktop!=='undefined')desktop.classList.remove('open');
  phonePanel.classList.remove('open');
  getUpBtn.style.display=(seated||layingDown)?'inline-block':'none';
  actionBtn.style.display=(seated||layingDown)?'none':'inline-block';
  updateRoomActionPrompt();
  toastMsg('SAFE POSITION RESTORED · YOUR PROGRESS IS KEPT');
  playUiTone(620);
}


phoneButton.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();phonePanel.classList.add('open');playUiTone(520)});
document.getElementById('phoneClose').addEventListener('click',()=>{phonePanel.classList.remove('open');playUiTone(420)});
phonePanel.addEventListener('click',e=>{if(e.target===phonePanel)phonePanel.classList.remove('open')});
document.getElementById('phoneSettings').addEventListener('click',()=>{phonePanel.classList.remove('open');showDesktop(2);playUiTone(620)});
document.getElementById('phoneDevelopment').addEventListener('click',()=>{phonePanel.classList.remove('open');showDesktop(1);playUiTone(620)});
document.getElementById('phoneRecover').addEventListener('click',recoverToSafeCheckpoint);


let previous=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;
  // One complete in-game day lasts 24 real minutes: one game hour per real minute.
  dayClockHours=(dayClockHours+dt/60)%24;const hour=dayClockHours;const daylight=THREE.MathUtils.clamp((Math.sin((hour-6)*Math.PI/12)+.12)/1.12,0,1);moon.intensity=.22+daylight*1.8;scene.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.35+daylight*1.35});
  const hh=Math.floor(hour),mm=Math.floor((hour-hh)*60),minuteKey=hh*60+mm,clockText=(hh%12||12).toString().padStart(2,'0')+':'+mm.toString().padStart(2,'0')+(hh<12?' AM':' PM');
  for(const w of dayCycleWindows){if(minuteKey!==lastDisplayedMinute){w.clockCtx.clearRect(0,0,512,128);w.clockCtx.fillStyle='#07131e';w.clockCtx.fillRect(0,0,512,128);w.clockCtx.fillStyle='#f4f8ff';w.clockCtx.font='bold 58px Arial';w.clockCtx.textAlign='center';w.clockCtx.textBaseline='middle';w.clockCtx.fillText(clockText,256,64);w.clockTexture.needsUpdate=true}}lastDisplayedMinute=minuteKey;
  if(reloadUntil&&now>=reloadUntil){ammo=maxAmmo;reloadUntil=0;toastMsg('AMMO RELOADED');updateHud()}if(transporterPulseLight){const pulse=1+Math.sin(now*.0024)*.16;transporterPulseLight.intensity=5.2*pulse;transporterPulseMaterials.forEach(mat=>mat.emissiveIntensity=1.75+Math.sin(now*.0024)*.42)}if(started){updateLivingWorldPreview(now);updateWorkshopVent(dt,now);if(!outside){yaw=THREE.MathUtils.euclideanModulo(yaw-cameraMoveX*dt*2.35*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;cameraPitch=THREE.MathUtils.clamp(cameraPitch-cameraMoveY*dt*1.25,-.48,.48)}gameTime+=dt;updateHouseDog(dt);if(cityWorldMode)updateEarthCity(dt);if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else{movePerson(player,dt);if(!outside&&!seated&&!layingDown&&player.position.z<=-17.15)enterOutside();else if(skyBaseMode&&!jumpingToMission&&player.position.z>-16.85)returnToHomeBase()}updateEnemies(dt);updateShots(dt);if(cityWorldMode)updateCityActionPrompt();else if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>650){shoot();lastShot=now}if(Math.floor(now/250)!==Math.floor((now-dt*1000)/250))updateHud();fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  const camOffset=new THREE.Vector3(Math.sin(yaw)*5,3.2+cameraPitch*2.0,Math.cos(yaw)*5.5);const desired=player.position.clone().add(camOffset);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-15.25,29.15);desired.z=THREE.MathUtils.clamp(desired.z,-17.25,17.25);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,1-Math.exp(-dt*10.5));
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-15.25,29.15);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-17.25,17.25);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const look=player.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,1.35+cameraPitch*2.2,-Math.cos(yaw)*2));camera.lookAt(look);captureRecoverySnapshot(now);renderer.render(scene,camera)}
// Skip the unreliable start overlay and enter the home base automatically.
gameRoot.classList.remove('prestart');
controls.classList.remove('hidden');
objective.textContent='';
camera.position.set(0,3.0,8.2);
camera.lookAt(0,1.2,1.2);
startGame();
function nearestRestSpot(){if(outside)return null;let nearest=null,best=Infinity;for(const item of restFurniture){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}return nearest;}
function nearestRoomInteractable(){
  if(outside)return null;
  let nearest=null,best=Infinity;
  for(const item of roomInteractables){const d=player.position.distanceTo(item.position);if(d<item.radius&&d<best){best=d;nearest=item}}
  return nearest;
}
function updateRoomActionPrompt(){
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const canInteract=!!(rest||item);
  actionBtn.textContent=rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?(item.station==='transporter'?'SELECT WORLD':item.station==='rangeGate'&&playerLevel<80?'LOCKED · LEVEL 80 REQUIRED':item.station==='rangeGate'?'OPEN SHOOTING RANGE':item.station==='bike'&&playerLevel<30?'LOCKED · LEVEL 30 REQUIRED':'USE '+item.name):'');
  actionBtn.style.display=canInteract&&!seated&&!layingDown?'inline-block':'none';
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null}getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x-.58,rest.kind==='bed'? 1.16:.12,rest.kind==='bed'?rest.position.z-1.0:rest.position.z);player.rotation.y=rest.rotation;if(rest.kind==='bed'&&partnerType&&relationshipPoints>=100)spawnPartnerOnBed();getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'You are relaxing together. Press GET UP when ready.':'You are resting on the bed. Press GET UP when ready.'):'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?(partnerType&&relationshipPoints>=100?'RELAXING TOGETHER':'YOU LIE DOWN'):'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station==='transporter'){openWorldSelector();playSfx('interact');return}if(item.station==='rangeGate'){if(playerLevel<80){toastMsg('SHOOTING RANGE LOCKED · REACH LEVEL 80');playUiTone(180);return}if(shootingRangeGate){scene.remove(shootingRangeGate);shootingRangeGate=null}shootingRangeUnlocked=true;const gateIndex=roomInteractables.findIndex(interactable=>interactable.station==='rangeGate');if(gateIndex!==-1)roomInteractables.splice(gateIndex,1);toastMsg('SHOOTING RANGE UNLOCKED');playSfx('reward');updateRoomActionPrompt();return}if(item.station==='bike'&&playerLevel<30){toastMsg('DIRTBIKE WORKSHOP LOCKED · REACH LEVEL 30');playUiTone(180);return}if(item.station){showStation(item.station);playUiTone(680);playSfx('interact')}else toastMsg(item.message);return}
  toastMsg('Walk up to an object or station to interact. The house exit is temporarily disabled.');
}else if(cityWorldMode){const npc=nearestCityNpc();if(npc)interactWithCityNpc(npc);else if(player.position.distanceTo(cityReturnPoint)<3.2)returnFromEarthCity();else toastMsg('WALK UP TO A RESIDENT OR THE HOME BASE PAD')}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e)});function resetStick(){stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
let cameraStickPointer=null;
function setCameraStick(e){
  const r=cameraStickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  cameraStick.style.transform='translate('+dx+'px,'+dy+'px)';
  cameraMoveX=dx/max;cameraMoveY=dy/max;
}
cameraStickArea.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cameraStickPointer=e.pointerId;cameraStickArea.setPointerCapture(e.pointerId);setCameraStick(e)});
cameraStickArea.addEventListener('pointermove',e=>{if(e.pointerId===cameraStickPointer){e.preventDefault();setCameraStick(e)}});
function resetCameraStick(){cameraStickPointer=null;cameraMoveX=0;cameraMoveY=0;cameraStick.style.transform='translate(0,0)'}
cameraStickArea.addEventListener('pointerup',resetCameraStick);
cameraStickArea.addEventListener('pointercancel',resetCameraStick);
cameraStickArea.addEventListener('lostpointercapture',resetCameraStick);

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
  resetStick();resetCameraStick();
});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHud();requestAnimationFrame(animate);
