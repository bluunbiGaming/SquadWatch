import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { createRuntimeSystems } from './runtime-systems.js';

const host=document.getElementById('scene'),stats=document.getElementById('stats'),objective=document.getElementById('objective');
const controls=document.getElementById('controls'),gameRoot=document.getElementById('gameRoot');
const cameraStickArea=document.getElementById('cameraStickArea'),cameraStick=document.getElementById('cameraStick');
const actionBtn=document.getElementById('action'),getUpBtn=document.getElementById('getUp'),attackBtn=document.getElementById('attack'),stickArea=document.getElementById('stickArea'),stick=document.getElementById('stick'),toast=document.getElementById('toast');
const phoneButton=document.getElementById('phoneButton'),phonePanel=document.getElementById('phonePanel');
const worldSelector=document.getElementById('worldSelector');
function setTextIfChanged(element,value){if(element&&element.textContent!==value)element.textContent=value}
function setDisplayIfChanged(element,value){if(element&&element.style.display!==value)element.style.display=value}
let sfxStepTimer=0,npcMemories={};try{npcMemories=JSON.parse(localStorage.getItem('bluunbi_npc_memories')||'{}')||{}}catch(_){npcMemories={}}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,150);
const isTouchDevice=(navigator.maxTouchPoints||0)>1||matchMedia('(max-width: 760px)').matches;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,isTouchDevice?1.25:1.75));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.info.autoReset=true;renderer.domElement.style.imageRendering='auto';host.appendChild(renderer.domElement);
const hemisphereLight=new THREE.HemisphereLight(0xeaf5ff,0x4a5260,1.25);scene.add(hemisphereLight);
const moon=new THREE.DirectionalLight(0xffe0bd,2.45);moon.position.set(-8,16,-5);moon.castShadow=true;moon.shadow.mapSize.set(isTouchDevice?1024:2048,isTouchDevice?1024:2048);moon.shadow.camera.left=-34;moon.shadow.camera.right=34;moon.shadow.camera.top=28;moon.shadow.camera.bottom=-28;moon.shadow.camera.near=.5;moon.shadow.camera.far=75;moon.shadow.bias=-.00018;moon.shadow.normalBias=.025;scene.add(moon);
const roomFillLight=new THREE.PointLight(0xe8f7ff,1.85,42,1.55);roomFillLight.position.set(0,7.1,1);scene.add(roomFillLight);
const warmRoomLight=new THREE.PointLight(0xffd1a1,.8,22,1.8);warmRoomLight.position.set(-9,5.4,9);scene.add(warmRoomLight);
const coolRoomLight=new THREE.PointLight(0x86dfff,1.05,24,1.8);coolRoomLight.position.set(9,5.8,9);scene.add(coolRoomLight);
const fireLight=new THREE.PointLight(0xff9a55,2.4,10);fireLight.position.set(-4,1.5,-3);scene.add(fireLight);
const mats={stone:new THREE.MeshStandardMaterial({color:0x77746d,roughness:.88}),darkStone:new THREE.MeshStandardMaterial({color:0x373b3d,roughness:.9}),wood:new THREE.MeshStandardMaterial({color:0x59402f,roughness:.76}),floor:new THREE.MeshStandardMaterial({color:0x777064,roughness:.9}),iron:new THREE.MeshStandardMaterial({color:0x343b40,metalness:.72,roughness:.32}),flame:new THREE.MeshStandardMaterial({color:0xff7a25,emissive:0xff4a0b,emissiveIntensity:2}),cloth:new THREE.MeshStandardMaterial({color:0x293b43,roughness:.94}),skin:new THREE.MeshStandardMaterial({color:0xb68b6a,roughness:.78}),enemy:new THREE.MeshStandardMaterial({color:0x4c2927,roughness:.9}),gold:new THREE.MeshStandardMaterial({color:0x9c7946,metalness:.68,roughness:.34})};
const sharedSceneMaterials=new Set(Object.values(mats));
function disposeObject3D(root,protectedMaterials=sharedSceneMaterials,protectedGeometries=new Set()){if(!root)return;const geometries=new Set(),materials=new Set(),textures=new Set();root.traverse(object=>{if(object.geometry&&!protectedGeometries.has(object.geometry))geometries.add(object.geometry);if(object.material){for(const material of (Array.isArray(object.material)?object.material:[object.material])){if(!material||protectedMaterials.has(material))continue;materials.add(material);for(const value of Object.values(material)){if(value&&value.isTexture)textures.add(value)}}}});geometries.forEach(geometry=>geometry.dispose());textures.forEach(texture=>texture.dispose());materials.forEach(material=>material.dispose());}
const worldDetailSegments=isTouchDevice?14:20;
function box(w,h,d,mat,x,y,z,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}
function cylinder(rt,rb,h,mat,x,y,z,seg=worldDetailSegments){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function sphere(r,mat,x,y,z){const m=new THREE.Mesh(new THREE.SphereGeometry(r,worldDetailSegments,Math.max(10,Math.round(worldDetailSegments*.7))),mat);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function makePerson(){
  const g=new THREE.Group();
  const characterDetailSegments=isTouchDevice?14:20;
  const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const skin=mat(0x87543a),skinLight=mat(0xa66b4d),shirt=mat(0x8d292b),pants=mat(0x20252b),shoe=mat(0x111316),cap=mat(0x101316),capText=mat(0xe6e5df),gold=mat(0xf2c21c,.55),glass=mat(0x111820,.35,.25),white=mat(0xd8e2e8,.25),hair=mat(0x171311),beard=mat(0x211814);
  let activePartParent=g,activePartYOffset=0;
  function part(geo,material,x,y,z,rz=0){const m=new THREE.Mesh(geo,material);m.position.set(x,y-activePartYOffset,z);m.rotation.z=rz;m.castShadow=true;m.receiveShadow=true;activePartParent.add(m);return m}
  // Hip pivots let the legs swing naturally while walking.
  const leftLeg=new THREE.Group();leftLeg.position.set(-.13,.79,0);g.add(leftLeg);
  const rightLeg=new THREE.Group();rightLeg.position.set(.13,.79,0);g.add(rightLeg);
  const legGeo=new THREE.CylinderGeometry(.105,.13,.63,characterDetailSegments);
  const leftLegMesh=new THREE.Mesh(legGeo,pants);leftLegMesh.position.y=-.30;leftLeg.add(leftLegMesh);
  const rightLegMesh=new THREE.Mesh(legGeo,pants);rightLegMesh.position.y=-.30;rightLeg.add(rightLegMesh);
  const leftShoe=new THREE.Mesh(new THREE.BoxGeometry(.23,.16,.39),shoe);leftShoe.position.set(0,-.65,-.075);leftLeg.add(leftShoe);
  const rightShoe=new THREE.Mesh(new THREE.BoxGeometry(.23,.16,.39),shoe);rightShoe.position.set(0,-.65,-.075);rightLeg.add(rightShoe);
  [leftLegMesh,rightLegMesh,leftShoe,rightShoe].forEach(m=>{m.castShadow=true;m.receiveShadow=true});
  // Red graphic tee and shoulders
  part(new THREE.CapsuleGeometry(.34,.48,6,characterDetailSegments),shirt,0,1.13,0);
  part(new THREE.SphereGeometry(.19,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),shirt,-.39,1.42,0);
  part(new THREE.SphereGeometry(.19,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),shirt,.39,1.42,0);
  // Shoulder pivots swing opposite the legs for a relaxed human walk.
  const leftArm=new THREE.Group();leftArm.position.set(-.39,1.42,0);g.add(leftArm);
  const rightArm=new THREE.Group();rightArm.position.set(.39,1.42,0);g.add(rightArm);
  function armPart(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  armPart(leftArm,new THREE.CylinderGeometry(.105,.12,.52,characterDetailSegments),shirt,-.07,-.26,0);
  armPart(rightArm,new THREE.CylinderGeometry(.105,.12,.52,characterDetailSegments),shirt,.07,-.26,0);
  armPart(leftArm,new THREE.CylinderGeometry(.075,.08,.39,characterDetailSegments),skin,-.12,-.69,-.015);
  armPart(rightArm,new THREE.CylinderGeometry(.075,.08,.39,characterDetailSegments),skin,.12,-.69,-.015);
  armPart(leftArm,new THREE.SphereGeometry(.09,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),skin,-.13,-.88,-.02);
  armPart(rightArm,new THREE.SphereGeometry(.09,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),skin,.13,-.88,-.02);
  // Large yellow circular shirt emblem
  const emblemOuter=part(new THREE.CylinderGeometry(.205,.205,.035,32),gold,0,1.17,-.302);emblemOuter.rotation.x=Math.PI/2;
  const emblemInner=part(new THREE.CylinderGeometry(.155,.155,.04,32),mat(0xe8b71b,.65),0,1.17,-.329);emblemInner.rotation.x=Math.PI/2;
  // A separate head pivot keeps facial details together while allowing subtle camera-pitch tracking.
  const headPivot=new THREE.Group();headPivot.name='BLUUNBI_HEAD_LOOK_PIVOT';headPivot.position.set(0,1.62,0);g.add(headPivot);activePartParent=headPivot;activePartYOffset=1.62;
  // Neck and head
  part(new THREE.CylinderGeometry(.105,.12,.19,characterDetailSegments),skin,0,1.61,0);
  part(new THREE.SphereGeometry(.235,20,16),skin,0,1.88,-.015);
  // Ears
  part(new THREE.SphereGeometry(.055,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),skinLight,-.235,1.88,-.015);
  part(new THREE.SphereGeometry(.055,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),skinLight,.235,1.88,-.015);
  // Hair at sides/back and short locs
  part(new THREE.SphereGeometry(.24,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),hair,0,2.02,.055);
  for(let i=0;i<5;i++){
    const x=-.2+i*.1;
    part(new THREE.CylinderGeometry(.025,.03,.22,characterDetailSegments),hair,x,1.87,.18,(i-2)*.08);
  }
  for(let i=0;i<5;i++){
    const x=-.22+i*.11;
    const loc=part(new THREE.CylinderGeometry(.022,.027,.2,characterDetailSegments),hair,x,1.83,.19,(i-2)*.08);
    loc.rotation.x=-.25;
  }
  // Face: brows, eyes, nose, moustache and goatee
  part(new THREE.BoxGeometry(.105,.025,.025),beard,-.095,1.96,-.222,-.06);
  part(new THREE.BoxGeometry(.105,.025,.025),beard,.095,1.96,-.222,.06);
  part(new THREE.SphereGeometry(.027,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),beard,-.09,1.91,-.231);
  part(new THREE.SphereGeometry(.027,characterDetailSegments,Math.max(10,Math.round(characterDetailSegments*.7))),beard,.09,1.91,-.231);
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
  // Solid, game-scale weapon silhouettes replace the old hologram-like props.
  const combatWeapon=new THREE.Group();
  const akMetal=mat(0x252a2e,.34,.82),akSteel=mat(0x657078,.28,.86),akWood=mat(0x704526,.78,.08),akBlack=mat(0x101418,.36,.35);
  const akPart=(geo,material,x,y,z)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;combatWeapon.add(m);return m};
  akPart(new THREE.BoxGeometry(.2,.17,.82),akMetal,0,0,0);akPart(new THREE.BoxGeometry(.19,.12,.38),akWood,0,.015,-.52);akPart(new THREE.BoxGeometry(.2,.12,.34),akWood,0,.015,.57);akPart(new THREE.BoxGeometry(.13,.08,.52),akSteel,0,.115,-.05);
  const akBarrel=akPart(new THREE.CylinderGeometry(.035,.035,.5,10),akBlack,0,.015,-.82);akBarrel.rotation.x=Math.PI/2;
  const akMag=akPart(new THREE.BoxGeometry(.14,.34,.2),akMetal,0,-.23,.08);akMag.rotation.x=-.16;akMag.rotation.z=.08;akPart(new THREE.BoxGeometry(.12,.25,.14),akWood,0,-.17,.34);akPart(new THREE.BoxGeometry(.1,.07,.16),akSteel,0,.16,-.42);
  const makeCombatGun=(type,scale=1)=>{
    const gun=new THREE.Group(),dark=mat(0x20262b,.38,.76),steel=mat(0x727d84,.3,.84),black=mat(0x11161b,.35,.42),polymer=mat(0x252a2d,.72,.05);
    const add=(geo,material,x,y,z)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;gun.add(m);return m};
    if(type==='glock19'){
      add(new THREE.BoxGeometry(.17,.15,.43),dark,0,.045,0);add(new THREE.BoxGeometry(.175,.055,.4),steel,0,.135,-.015);add(new THREE.BoxGeometry(.13,.28,.15),polymer,0,-.15,.105);add(new THREE.BoxGeometry(.11,.12,.055),black,0,-.3,.105);add(new THREE.BoxGeometry(.07,.055,.18),black,0,.02,-.285);add(new THREE.BoxGeometry(.045,.025,.06),steel,0,.18,-.04);add(new THREE.BoxGeometry(.07,.025,.055),black,0,.18,.13);
      const trigger=add(new THREE.TorusGeometry(.055,.012,5,12,Math.PI),steel,0,-.08,-.02);trigger.rotation.x=Math.PI/2;
    }else{
      add(new THREE.BoxGeometry(.22,.2,.66),dark,0,.015,0);add(new THREE.BoxGeometry(.18,.12,.3),steel,0,.13,-.035);add(new THREE.BoxGeometry(.12,.25,.15),polymer,0,-.2,.12);add(new THREE.BoxGeometry(.1,.28,.12),black,0,-.23,-.08);
      const barrel=add(new THREE.CylinderGeometry(.045,.045,.34,10),black,0,.02,-.49);barrel.rotation.x=Math.PI/2;add(new THREE.BoxGeometry(.24,.07,.22),dark,0,.15,.2);add(new THREE.BoxGeometry(.1,.06,.11),steel,0,.16,-.23);
    }
    gun.scale.setScalar(scale);return gun;
  };
  const pistol=makeCombatGun('glock19',.9),assaultRifle=combatWeapon,machineGun=makeCombatGun('mac10',1);
  const knife=new THREE.Group();const knifeBlade=new THREE.Mesh(new THREE.BoxGeometry(.075,.045,.48),mat(0xb9c8d2,.22,.85));knifeBlade.position.set(0,.035,-.22);knife.add(knifeBlade);const knifeHandle=new THREE.Mesh(new THREE.BoxGeometry(.09,.075,.2),mat(0x20252b,.72,.1));knifeHandle.position.set(0,-.015,.1);knife.add(knifeHandle);knifeBlade.castShadow=knifeHandle.castShadow=true;
  g.userData={mascot:true,leftLeg,rightLeg,leftArm,rightArm,headPivot,walkPhase:0,combatWeapon,combatGuns:{pistol,assaultRifle,machineGun,knife}};
  for(const gun of [pistol,assaultRifle,machineGun,knife]){gun.visible=false;g.add(gun)}
  scene.add(g);return g;
}
const player=makePerson(0x293a42);player.position.set(0,.12,5.0);player.rotation.y=0;player.visible=false;
const hoverboardRig=new THREE.Group();hoverboardRig.name='BLUUNBI_HOVERBOARD';hoverboardRig.visible=false;hoverboardRig.position.set(0,.055,-.02);player.add(hoverboardRig);
const hoverDeckMat=new THREE.MeshPhysicalMaterial({color:0x172b3b,metalness:.86,roughness:.2,clearcoat:1,emissive:0x062c43,emissiveIntensity:.7});
const hoverGlowMat=new THREE.MeshStandardMaterial({color:0x63edff,emissive:0x18cfff,emissiveIntensity:2.2,metalness:.45,roughness:.2});
const hoverDarkMat=new THREE.MeshStandardMaterial({color:0x101820,metalness:.72,roughness:.28});
const hoverDeck=new THREE.Mesh(new THREE.BoxGeometry(.62,.12,1.48),hoverDeckMat);hoverDeck.position.y=.02;hoverDeck.castShadow=true;hoverboardRig.add(hoverDeck);
for(const x of [-.24,.24]){
 const rail=new THREE.Mesh(new THREE.BoxGeometry(.045,.055,1.35),hoverGlowMat);rail.position.set(x,.09,0);hoverboardRig.add(rail);
 const thruster=new THREE.Mesh(new THREE.CylinderGeometry(.105,.14,.16,16),hoverDarkMat);thruster.rotation.z=Math.PI/2;thruster.position.set(x*1.1,-.105,0);hoverboardRig.add(thruster);
 const glow=new THREE.Mesh(new THREE.CircleGeometry(.11,16),hoverGlowMat);glow.rotation.x=-Math.PI/2;glow.position.set(x*1.1,-.19,0);hoverboardRig.add(glow);
}
const hoverNose=new THREE.Mesh(new THREE.ConeGeometry(.22,.34,4),hoverDeckMat);hoverNose.rotation.x=-Math.PI/2;hoverNose.position.set(0,.025,-.82);hoverboardRig.add(hoverNose);
let isHoverboarding=false,hoverboardBob=0;
const dodgeWindGroup=new THREE.Group();dodgeWindGroup.visible=false;player.add(dodgeWindGroup);
const dodgeWindMaterial=new THREE.MeshBasicMaterial({color:0xc8f7ff,transparent:true,opacity:.78,depthWrite:false,blending:THREE.AdditiveBlending});
const dodgeWindAccent=new THREE.MeshBasicMaterial({color:0x55dfff,transparent:true,opacity:.58,depthWrite:false,blending:THREE.AdditiveBlending});
for(let i=0;i<7;i++){const streak=new THREE.Mesh(new THREE.ConeGeometry(i%2?.045:.075,1.45+(i%3)*.34,5,1),i%2?dodgeWindAccent:dodgeWindMaterial);streak.rotation.x=Math.PI/2;streak.position.set((i-3)*.19,.35+((i%3)-1)*.38,.55+(i%2)*.12);dodgeWindGroup.add(streak)}
let equippedCombatWeapon='assaultRifle';
const combatWeaponStats={assaultRifle:{label:'AK',ammo:30,rate:125},knife:{label:'KNIFE',ammo:1,rate:420},pistol:{label:'GLOCK 19',ammo:15,rate:330},machineGun:{label:'MINI MAC',ammo:32,rate:92}};
function applyCombatWeaponPose(){
 const rig=player.userData;if(!rig?.combatGuns)return;
 for(const [name,gun] of Object.entries(rig.combatGuns)){
  gun.visible=!!combatWorldMode;
  if(name===equippedCombatWeapon){gun.position.set(name==='knife'?.42:0,name==='knife'?1.02:1.12,name==='knife'?.03:-.72);gun.rotation.set(0,name==='knife'?-.18:0,name==='knife'?.95:0)}
  else if(name==='knife'){gun.position.set(.42,.88,.16);gun.rotation.set(0,Math.PI,.75)}
  else if(name==='pistol'){gun.position.set(.38,.88,.18);gun.rotation.set(0,Math.PI,0)}
  else if(name==='assaultRifle'){gun.position.set(-.3,1.35,.22);gun.rotation.set(0,Math.PI,Math.PI/2)}
  else{gun.position.set(.34,1.34,.25);gun.rotation.set(0,Math.PI,-Math.PI/2)}
 }
 if(combatWorldMode){rig.leftArm.rotation.set(1.18,0,.12);rig.rightArm.rotation.set(1.18,0,-.12)}
}
function dodge(side){if(!combatWorldMode||seated||performance.now()<dodgeCooldownUntil)return;const right=new THREE.Vector3(Math.cos(yaw),0,Math.sin(yaw));dodgeVelocity.copy(right.multiplyScalar(side*19));dodgeSide=side;dodgeTime=dodgeDuration;dodgeWindGroup.visible=true;dodgeWindGroup.rotation.set(0,0,0);dodgeCooldownUntil=performance.now()+620;toastMsg(side<0?'DODGE LEFT':'DODGE RIGHT');playSfx('dodge')}
function selectCombatWeapon(name){
 if(!combatWorldMode||!combatWeaponStats[name])return;
 equippedCombatWeapon=name;maxAmmo=combatWeaponStats[name].ammo;ammo=maxAmmo;reloadUntil=0;attackBtn.textContent=name==='knife'?'SLASH':'SHOOT';applyCombatWeaponPose();updateHud();
 document.querySelectorAll('[data-combat-weapon]').forEach(button=>button.classList.toggle('selected',button.dataset.combatWeapon===name));
 toastMsg(combatWeaponStats[name].label+' EQUIPPED');playUiTone(720);
}
const unlimitedCurrency=999999999;let yaw=0,moveX=0,moveY=0,cameraMoveX=0,cameraMoveY=0,cameraPitch=0,started=false,outside=false,attackHeld=false,dodgeVelocity=new THREE.Vector3(),dodgeCooldownUntil=0,dodgeTime=0,dodgeDuration=.38,dodgeSide=1,coins=unlimitedCurrency,ram=unlimitedCurrency,kills=0,health=120,energy=100,ammo=30,maxAmmo=30,reloadUntil=0,lastShot=0,fireTime=0,gameTime=0;
let worldBuilt=false;
// TEMPORARY DEVELOPER TEST PROFILE: disable this flag and restore normal progression before public launch.
const DEVELOPER_TEST_MODE=true,DEVELOPER_TEST_LEVEL=165,DEVELOPER_TEST_MACHINE_LEVEL=11;
let homeLevel=1,playerLevel=DEVELOPER_TEST_MODE?DEVELOPER_TEST_LEVEL:1,playerXp=0,relationshipPoints=0,relationshipLevel=0,partnerType='',partnerFigure=null,partnerWelcomeActive=false,partnerHeart=null,partnerGreetingSprite=null,partnerWelcomeDone=false;
try{const savedRelationship=JSON.parse(localStorage.getItem('bluunbi_relationship')||'null');if(savedRelationship){relationshipPoints=Math.max(0,Math.min(120,Number(savedRelationship.points)||0));relationshipLevel=relationshipPoints;partnerType=savedRelationship.partner==='girlfriend'||savedRelationship.partner==='boyfriend'?savedRelationship.partner:''}}catch(_){}
function saveRelationship(){try{localStorage.setItem('bluunbi_relationship',JSON.stringify({points:relationshipPoints,partner:partnerType}))}catch(_){}}
function makeLevelLockPlaque(name,label,position){
 const g=new THREE.Group();g.name=name;g.position.set(position.x,position.y,position.z);
 const frame=new THREE.Mesh(new THREE.BoxGeometry(3.7,1.35,.18),new THREE.MeshStandardMaterial({color:0x101a27,metalness:.88,roughness:.22}));
 g.add(frame);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#081522';ctx.fillRect(0,0,768,256);ctx.strokeStyle='#67eaff';ctx.lineWidth=10;ctx.strokeRect(8,8,752,240);
 ctx.fillStyle='#78efff';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.fillText('LOCKED · LEVEL 60',384,100);
 ctx.fillStyle='#ffffff';ctx.font='bold 34px Arial';ctx.fillText(label,384,164);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(3.48,1.16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),side:THREE.DoubleSide,toneMapped:false}));
 face.position.z=.105;g.add(face);scene.add(g);return g;
}
function refreshHomeLevelUnlocks(){
 const unlocked=playerLevel>=60;
 if(homeTvGroup)homeTvGroup.visible=unlocked;
 if(partnerKitchenGroup)partnerKitchenGroup.visible=unlocked;
 if(tvLockPlaque)tvLockPlaque.visible=!unlocked;
 if(kitchenLockPlaque)kitchenLockPlaque.visible=!unlocked;
 if(bedCompanionFigure)bedCompanionFigure.visible=!!partnerType&&playerLevel<80;
 if(bedCompanionOutfitMaterial)bedCompanionOutfitMaterial.color.setHex(partnerType==='boyfriend'?0x3d7198:0x9a5f9e);
 if(bedCompanionHairMaterial)bedCompanionHairMaterial.color.setHex(partnerType==='boyfriend'?0x211a17:0x3b211c);
}
const playerLevelCeiling=165;
const maxHealth=120;
let homeTvGroup=null,partnerKitchenGroup=null,tvLockPlaque=null,kitchenLockPlaque=null,bedCompanionFigure=null,bedCompanionOutfitMaterial=null,bedCompanionHairMaterial=null;
let scrap=0,bikeBuild={frame:false,engine:false,wheels:false},dirtbikeRig=null,bikeVisualParts={};
const maxEnergy=100;
const enemies=[],projectiles=[];const monitorScreens=[];let moveSpeedMultiplier=3,cameraSensitivity=1,audioVolume=.65,audioContext=null;let doorTarget=new THREE.Vector3(0,0,-7.5);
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
  const garageWall=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x151b20,emissiveIntensity:.12,metalness:.04,roughness:.3});
  const garageCeiling=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.08,roughness:.34});
  const garageFloor=new THREE.MeshStandardMaterial({color:0xdfe4e8,metalness:.2,roughness:.28});
  // Floating cloud foundation beneath the entire home, visible from the sky terrace.
  const foundationCloud=new THREE.MeshStandardMaterial({color:0xeaf6fc,roughness:1});
  const foundationShade=new THREE.MeshStandardMaterial({color:0xb8d8e9,roughness:1});
  box(34,1.6,38,foundationShade,0,-1.35,0);
  for(let i=0;i<30;i++){const a=i*2.399,rad=10.8+(i%4)*.85;const puff=sphere(1,i%4===0?foundationShade:foundationCloud,Math.cos(a)*rad,-2.05-(i%3)*.35,Math.sin(a)*rad);puff.scale.set(1.8+(i%3)*.35,.78+(i%2)*.18,1.7+(i%4)*.2)}
  // stone chamber and flagstone floor
  box(32,.5,36,garageFloor,0,-.28,0);box(32,9,.5,garageWall,0,4.25,-18);
  // Left wall stays solid. Open a wide entrance in the right wall into a new cafe hall.
  box(.5,9,36,garageWall,-16,4.25,0);
  box(.5,9,4,garageWall,16,4.25,-16);
  box(.5,9,10,garageWall,16,4.25,1);
  box(.5,9,4,garageWall,16,4.25,16);
  // Suspended futuristic ceiling fixtures brighten the full home-base room.
  const fixtureFrame=new THREE.MeshStandardMaterial({color:0x9eabb6,metalness:.82,roughness:.22});
  const fixtureGlow=new THREE.MeshStandardMaterial({color:0xf5fdff,emissive:0x8beaff,emissiveIntensity:2.1,metalness:.12,roughness:.18});
  const fixtureAccent=new THREE.MeshStandardMaterial({color:0x3b6375,metalness:.8,roughness:.25});
  for(const z of [-11,0,11]){
    const fixture=new THREE.Group();fixture.position.set(0,8.05,z);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.48,10),fixtureFrame);stem.position.y=.28;fixture.add(stem);
    const canopy=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.07,20),fixtureAccent);canopy.position.y=.53;fixture.add(canopy);
    const housing=new THREE.Mesh(new THREE.BoxGeometry(5.2,.16,.72),fixtureFrame);fixture.add(housing);
    const diffuser=new THREE.Mesh(new THREE.BoxGeometry(4.85,.055,.48),fixtureGlow);diffuser.position.y=-.105;fixture.add(diffuser);
    const edge=new THREE.Mesh(new THREE.BoxGeometry(5.05,.035,.06),fixtureGlow);edge.position.set(0,.095,.34);fixture.add(edge);
    fixture.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(fixture);
    const lamp=new THREE.PointLight(0xe6faff,1.45,15,1.45);lamp.position.set(0,7.55,z);scene.add(lamp);
  }
  // Kitchen wing: an open, walk-through side hall modeled after the shooting-range corridor.
  // It connects through the right wall; the front entrance and TV wall remain untouched.
  const cafeWingWood=new THREE.MeshStandardMaterial({color:0x795033,roughness:.82,metalness:.03});
  const cafeWingEdge=new THREE.MeshStandardMaterial({color:0x3e281b,roughness:.78,metalness:.08});
  box(14,.5,12,cafeWingWood,23,-.28,-9);
  box(14,1.6,12,foundationShade,23,-1.35,-9);
  box(14,9,.5,garageWall,23,4.25,-15);
  box(14,9,.5,garageWall,23,4.25,-3);
  box(.5,9,12,garageWall,30,4.25,-9);
  box(14,.45,12,garageCeiling,23,8.6,-9);
  // Full-length warm wood floor planks and cafe-style corridor lighting.
  for(let x=16.35;x<29.8;x+=1.15){
    const seam=new THREE.Mesh(new THREE.BoxGeometry(.025,.012,11.72),cafeWingEdge);
    seam.position.set(x,.0,-9);scene.add(seam);
  }
  const cafeHallTrim=new THREE.MeshStandardMaterial({color:0x53616d,metalness:.72,roughness:.28});
  const cafeHallGlow=new THREE.MeshStandardMaterial({color:0xffd18a,emissive:0x9b571b,emissiveIntensity:1.25,metalness:.18,roughness:.24});
  for(const z of [-14.45,-3.55]){
    box(13.4,.07,.12,cafeHallTrim,23,8.27,z);
    box(13.0,.045,.055,cafeHallGlow,23,8.22,z);
  }
  for(const x of [19,23,27]){
    box(.14,.05,10.8,cafeHallTrim,x,8.3,-9);
    box(.07,.045,10.3,cafeHallGlow,x,8.25,-9);
    const cafeLamp=new THREE.PointLight(0xffd29a,1.0,8);
    cafeLamp.position.set(x,7.75,-9);scene.add(cafeLamp);
  }
  // Preserve the separate shooting-range side hall in its original back-right position.
  box(14,.5,8,garageFloor,23,-.28,10);
  box(14,1.6,8,foundationShade,23,-1.35,10);
  box(14,9,.5,garageWall,23,4.25,6);
  box(14,9,.5,garageWall,23,4.25,14);
  box(.5,9,8,garageWall,30,4.25,10);
  box(14,.45,8,garageCeiling,23,8.6,10);
  // Open entry has no door or gate, leaving a clear passage from the main room.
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
  const worldScreenTrim=new THREE.MeshStandardMaterial({color:0x6bdcf5,emissive:0x1688a5,emissiveIntensity:1.1,metalness:.65,roughness:.2});
  const doorFrameMat=new THREE.MeshStandardMaterial({color:0xc9d6df,metalness:.88,roughness:.2});
  const doorPanelMat=new THREE.MeshPhysicalMaterial({color:0x142735,metalness:.68,roughness:.22,transmission:.12,transparent:true,opacity:.94});
  box(3.65,6.15,.28,doorFrameMat,0,3.075,-17.68);
  box(3.25,5.75,.18,doorPanelMat,0,2.875,-17.48);
  box(.07,5.48,.08,frontFrame,0,2.875,-17.36);
  for(const x of [-1.55,1.55])box(.1,5.8,.12,worldScreenTrim,x,2.875,-17.34);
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
  // Permanent workstation chair: the player begins here, facing the three live monitors.
  const workstationChairFabric=new THREE.MeshStandardMaterial({color:0x17212b,metalness:.32,roughness:.48});
  const workstationChairTrim=new THREE.MeshStandardMaterial({color:0x9b8052,metalness:.78,roughness:.28});
  box(.98,.18,.92,workstationChairFabric,0,.66,4.45);
  box(.98,.92,.18,workstationChairFabric,0,1.18,4.88);
  box(.12,.12,.72,workstationChairTrim,-.43,.79,4.43);
  box(.12,.12,.72,workstationChairTrim,.43,.79,4.43);
  cylinder(.075,.11,.48,workstationChairTrim,0,.35,4.45,16);
  box(.62,.07,.12,workstationChairTrim,0,.12,4.45);
  for(const side of [-1,1]){
    box(.58,.07,.12,workstationChairTrim,side*.24,.12,4.45);
    box(.12,.07,.58,workstationChairTrim,side*.24,.12,4.45);
  }
  registerRestFurniture('Workstation Chair','chair',new THREE.Vector3(0,0,4.45),0);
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
  const transporterRig=new THREE.Group();transporterRig.position.set(0,0,7.8);scene.add(transporterRig);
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
  // Double the full transporter pod footprint and height while keeping its floor position fixed.
  transporterRig.scale.setScalar(2);
  // Suspended cyan halo and focused downlight illuminate the transporter pad.
  const overheadRig=new THREE.Group();overheadRig.position.set(0,6.65,7.8);scene.add(overheadRig);
  const overheadMetal=new THREE.MeshStandardMaterial({color:0x17232d,metalness:.9,roughness:.2}),overheadGlow=new THREE.MeshStandardMaterial({color:0x62eaff,emissive:0x16b9df,emissiveIntensity:2.1,metalness:.35,roughness:.18});
  const overheadHaloOuter=new THREE.Mesh(new THREE.TorusGeometry(1.72,.075,12,72),overheadMetal);overheadHaloOuter.rotation.x=Math.PI/2;overheadRig.add(overheadHaloOuter);
  const overheadHaloInner=new THREE.Mesh(new THREE.TorusGeometry(1.48,.035,8,72),overheadGlow);overheadHaloInner.rotation.x=Math.PI/2;overheadRig.add(overheadHaloInner);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,emitter=new THREE.Mesh(new THREE.BoxGeometry(.34,.055,.12),overheadGlow);emitter.position.set(Math.cos(a)*1.58,0,Math.sin(a)*1.58);emitter.rotation.y=-a;overheadRig.add(emitter)}
  // Match the overhead halo to the doubled pod below it.
  overheadRig.scale.setScalar(2);
  const downBeam=new THREE.Mesh(new THREE.CylinderGeometry(.42,1.42,4.9,32,1,true),new THREE.MeshBasicMaterial({color:0x42dfff,transparent:true,opacity:.075,side:THREE.DoubleSide,depthWrite:false}));downBeam.position.y=-2.5;overheadRig.add(downBeam);
  transporterPulseLight=new THREE.SpotLight(0x63eaff,6.5,18,Math.PI/5,.55,1.25);transporterPulseLight.position.set(0,6.25,7.8);transporterPulseLight.target.position.set(0,.1,7.8);scene.add(transporterPulseLight,transporterPulseLight.target);
  const transporterFloorGlow=new THREE.PointLight(0x35dfff,2.2,11);transporterFloorGlow.position.set(0,.55,7.8);scene.add(transporterFloorGlow);transporterPulseMaterials=[overheadGlow,transporterGlow];
  addRoomInteractable('SECTOR TRANSPORTER',0,-3.5,'Step up to travel to other worlds.',5.6,'transporter');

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
  homeTvGroup=new THREE.Group();const worldScreen=homeTvGroup;worldScreen.name='Home Base Living World TV';worldScreen.position.set(10.8,3.25,-17.42);scene.add(worldScreen);
  // Double the previous display size; centered in the right-hand wall bay between door and corner.
  worldScreen.position.set(8,3.45,-17.42);
  tvLockPlaque=makeLevelLockPlaque('TV Level Lock Plaque','LIVING WORLD TV',{x:8,y:3.45,z:-17.08});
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
  addRoomInteractable('SECTOR TRANSPORTER',0,-3.5,'Step up to travel to other worlds.',2.8,'transporter');
  addRoomInteractable('SHOOTING RANGE GATE',14.15,10,'Reach Level 80 to unlock the shooting range.',3.0,'rangeGate');
  // Four physical homebase stations: each has a distinct silhouette, lit console and walk-up interaction.
  const stationMetal=new THREE.MeshStandardMaterial({color:0x202b35,metalness:.78,roughness:.28});
  const stationTrim=new THREE.MeshStandardMaterial({color:0xb99a61,metalness:.82,roughness:.24});
  const stationGlow=[0x57d9f5,0x80e2ad,0xc49cff,0xffc36b,0xe88cff];
  const stationDefs=[
    {name:'WEAPON FORGE',x:-11,z:-8.5,kind:'weapon',message:'Weapon Forge ready. Upgrade your weapon here.'},
    {name:'GEAR ARMOR',x:-15.35,y:1.15,z:-5.2,kind:'gear',wallMounted:true,interactX:-13.55,message:'Gear station ready. Improve your armor here.'},
    {name:'FABRICATOR',x:-15.2,y:1.15,z:7.0,kind:'craft',wallMounted:true,interactX:-13.55,message:'Fabricator ready. Craft useful equipment here.'},
    {name:'HOME FABRICATOR',x:11,z:-8.5,kind:'home',message:'Home Fabricator ready. Unlock home items here.'},
    {name:'COMPANION POD',x:11,z:8.5,kind:'pet',message:'Companion Pod ready. Unlock pets and companion items here.'}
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
    const gearLabel=def.kind==='gear';
    const label=new THREE.Mesh(new THREE.PlaneGeometry(gearLabel?3.1:(def.wallMounted?4.25:3.7),gearLabel?.62:(def.wallMounted?.86:.7)),new THREE.MeshBasicMaterial({map:labelTex,toneMapped:false,side:THREE.DoubleSide}));label.position.set(0,gearLabel?3.87:(def.wallMounted?4.1:5.25),.05);rig.add(label);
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

  // DRONE BUILDER: wall-mounted fabrication bay aligned between the Companion Pod and Gear Armor station.
  const droneBuilderRig=new THREE.Group();
  droneBuilderRig.position.set(-15.35,0,-2.2);
  droneBuilderRig.rotation.y=Math.PI/2;
  scene.add(droneBuilderRig);
  const droneFrame=new THREE.MeshStandardMaterial({color:0x172632,metalness:.88,roughness:.22});
  const droneTrim=new THREE.MeshStandardMaterial({color:0xc6a45f,metalness:.9,roughness:.18});
  const droneGlow=new THREE.MeshStandardMaterial({color:0x73e8ff,emissive:0x1aaacb,emissiveIntensity:1.45,metalness:.42,roughness:.2});
  const droneGlass=new THREE.MeshPhysicalMaterial({color:0x83eaff,transparent:true,opacity:.2,roughness:.08,metalness:.18,clearcoat:1,side:THREE.DoubleSide});
  const dronePart=(w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;droneBuilderRig.add(m);return m};
  dronePart(2.8,4.25,.22,droneFrame,0,2.42,-.12);
  for(const x of [-1.24,1.24]){
    dronePart(.18,3.85,.34,droneTrim,x,2.42,.04);
    dronePart(.09,3.48,.16,droneGlow,x,2.42,.24);
  }
  dronePart(2.58,.2,.38,droneTrim,0,4.48,.03);
  dronePart(2.58,.2,.38,droneTrim,0,.48,.03);
  // Glass fabrication chamber with a suspended four-rotor drone prototype.
  const droneChamber=new THREE.Mesh(new THREE.BoxGeometry(2.05,2.15,.12),droneGlass);
  droneChamber.position.set(0,2.55,.34);droneBuilderRig.add(droneChamber);
  const droneCore=new THREE.Mesh(new THREE.SphereGeometry(.32,20,16),droneGlow);
  droneCore.scale.set(1.25,.62,.72);droneCore.position.set(0,2.55,.58);droneBuilderRig.add(droneCore);
  for(let a=0;a<4;a++){
    const angle=a*Math.PI/2,ax=Math.cos(angle)*.72,ay=Math.sin(angle)*.48;
    const arm=new THREE.Mesh(new THREE.BoxGeometry(.92,.075,.1),droneTrim);
    arm.position.set(ax,2.55+ay,.56);arm.rotation.z=angle;droneBuilderRig.add(arm);
    const rotor=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.07,20),droneGlow);
    rotor.position.set(Math.cos(angle)*1.02,2.55+Math.sin(angle)*.7,.58);droneBuilderRig.add(rotor);
    const blade=new THREE.Mesh(new THREE.BoxGeometry(.42,.035,.055),droneTrim);
    blade.position.copy(rotor.position);blade.rotation.z=angle*.5;droneBuilderRig.add(blade);
  }
  const droneLens=new THREE.Mesh(new THREE.SphereGeometry(.105,14,10),new THREE.MeshBasicMaterial({color:0xffffff}));
  droneLens.position.set(0,2.55,.86);droneBuilderRig.add(droneLens);
  // Lower touchscreen and illuminated status bars.
  dronePart(1.18,.62,.12,droneFrame,0,1.02,.32);
  dronePart(.96,.38,.035,droneGlow,0,1.04,.405);
  for(let i=0;i<3;i++)dronePart(.13,.055,.025,droneTrim,-.3+i*.3,.72,.42);
  const droneLabelCanvas=document.createElement('canvas');droneLabelCanvas.width=768;droneLabelCanvas.height=160;
  const droneLabelCtx=droneLabelCanvas.getContext('2d');droneLabelCtx.fillStyle='#07131e';droneLabelCtx.fillRect(0,0,768,160);
  droneLabelCtx.strokeStyle='#73e8ff';droneLabelCtx.lineWidth=8;droneLabelCtx.strokeRect(6,6,756,148);
  droneLabelCtx.fillStyle='#ffffff';droneLabelCtx.font='bold 58px Arial';droneLabelCtx.textAlign='center';droneLabelCtx.textBaseline='middle';droneLabelCtx.fillText('DRONE BUILDER',384,82);
  const droneLabelTex=new THREE.CanvasTexture(droneLabelCanvas);droneLabelTex.colorSpace=THREE.SRGBColorSpace;
  const droneLabel=new THREE.Mesh(new THREE.PlaneGeometry(3.1,.62),new THREE.MeshBasicMaterial({map:droneLabelTex,toneMapped:false,side:THREE.DoubleSide}));
  droneLabel.position.set(0,5.02,.24);droneBuilderRig.add(droneLabel);
  const droneBayLight=new THREE.PointLight(0x55dfff,1.1,7);droneBayLight.position.set(-13.9,2.7,-2.2);scene.add(droneBayLight);
  addRoomInteractable('DRONE BUILDER',-13.55,-2.2,'Drone Builder ready. Design and assemble companion drones here.',2.4,'droneBuilder');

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
  const holoGunMat=new THREE.MeshStandardMaterial({color:0x4b5359,metalness:.78,roughness:.34});
  const holoGunCore=new THREE.MeshStandardMaterial({color:0x242a2e,metalness:.58,roughness:.48});
  weaponBlueprints.forEach((weapon,index)=>{
    const col=index%5,row=Math.floor(index/5),x=-3.5+col*1.75,y=1.25+row*1.35;
    const model=new THREE.Group();model.position.set(x,y,.1);weaponRack.add(model);
    const part=(geo,mat,px,py,pz)=>{const mesh=new THREE.Mesh(geo,mat);mesh.position.set(px,py,pz);model.add(mesh);return mesh};
    const length=weapon.type==='pistol'?.55:weapon.type==='machine'?.78:weapon.type==='automatic'?1.05:1.2;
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
      if(weapon.type==='automatic'){part(new THREE.BoxGeometry(.24,.07,.08),holoGunMat,-length*.55,-.03,0);part(new THREE.BoxGeometry(.16,.3,.13),holoGunMat,-.02,-.19,0);part(new THREE.BoxGeometry(.22,.1,.15),holoGunMat,length*.43,.02,0)}else if(weapon.type==='machine'){part(new THREE.BoxGeometry(.16,.28,.13),holoGunMat,-.05,-.18,0);part(new THREE.BoxGeometry(.18,.1,.12),holoGunMat,length*.38,.1,0)}else if(weapon.type==='pistol'){part(new THREE.BoxGeometry(.12,.23,.12),holoGunMat,-.03,-.14,0);part(new THREE.BoxGeometry(.12,.05,.28),holoGunMat,.04,.1,0)}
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
  dirtbikeRig=new THREE.Group();dirtbikeRig.position.set(-11.4,0,14.2);dirtbikeRig.rotation.y=Math.PI;dirtbikeRig.scale.setScalar(1.48);scene.add(dirtbikeRig);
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
  const bedroomBed=new THREE.Group();bedroomBed.position.set(-2.2,0,15.94);bedroomBed.rotation.y=0;scene.add(bedroomBed);
  const bedBase=new THREE.Mesh(new THREE.BoxGeometry(2.65,.48,3.45),suiteMetal);bedBase.position.y=.34;bedBase.castShadow=true;bedroomBed.add(bedBase);
  const bedMattress=new THREE.Mesh(new THREE.BoxGeometry(2.58,.28,3.35),suiteFabric);bedMattress.position.y=.69;bedMattress.castShadow=true;bedroomBed.add(bedMattress);
  const bedHead=new THREE.Mesh(new THREE.BoxGeometry(2.72,1.35,.22),suiteMetal);bedHead.position.set(0,1.05,1.7);bedroomBed.add(bedHead);
  const bedHeadTrim=new THREE.Mesh(new THREE.BoxGeometry(2.35,.055,.04),suiteGold);bedHeadTrim.position.set(0,1.48,1.575);bedroomBed.add(bedHeadTrim);
  for(const x of [-.68,.68]){const pillow=new THREE.Mesh(new THREE.BoxGeometry(.9,.2,.62),new THREE.MeshStandardMaterial({color:0xe5e9ed,roughness:.92}));pillow.position.set(x,.91,1.02);bedroomBed.add(pillow)}
  const bedUnderGlow=new THREE.Mesh(new THREE.BoxGeometry(2.45,.045,3.15),suiteGlow);bedUnderGlow.position.y=.08;bedroomBed.add(bedUnderGlow);
  // A female home companion rests on the right side of the mattress.
  bedCompanionFigure=new THREE.Group();const bedGirl=bedCompanionFigure;
  const girlSkin=new THREE.MeshStandardMaterial({color:0xc98e70,roughness:.88});
  bedCompanionHairMaterial=new THREE.MeshStandardMaterial({color:0x3b211c,roughness:.92});const girlHair=bedCompanionHairMaterial;
  bedCompanionOutfitMaterial=new THREE.MeshStandardMaterial({color:0x9a5f9e,roughness:.82});const girlTop=bedCompanionOutfitMaterial;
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
  addRoomInteractable('HOME BASE BED',-2.2,15.94,'Rest on your bed.',2.35,'bed');

  // BLUUNBI cafe kitchen: expanded into a dedicated open side hall, clear of the front entrance and TV wall.
  partnerKitchenGroup=new THREE.Group();partnerKitchenGroup.name='Partner Cafe Kitchen';partnerKitchenGroup.position.set(29.45,.22,-9);partnerKitchenGroup.rotation.y=Math.PI/2;scene.add(partnerKitchenGroup);
  const kitchenDark=new THREE.MeshStandardMaterial({color:0x172633,metalness:.88,roughness:.2});
  const kitchenSilver=new THREE.MeshStandardMaterial({color:0x9fb6c3,metalness:.9,roughness:.18});
  const kitchenGlow=new THREE.MeshStandardMaterial({color:0x57eaff,emissive:0x16a9c9,emissiveIntensity:1.65,metalness:.45,roughness:.2});
  const kitchenBlack=new THREE.MeshStandardMaterial({color:0x080e16,metalness:.72,roughness:.16});
  const kitchenPart=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;partnerKitchenGroup.add(m);return m};
  // Raised wood-floored cafe counter; it faces into the new hall from the far-right wall.
  const kitchenWood=new THREE.MeshStandardMaterial({color:0x795033,roughness:.82,metalness:.03});
  const kitchenWoodEdge=new THREE.MeshStandardMaterial({color:0x3e281b,roughness:.78,metalness:.08});
  kitchenPart(new THREE.BoxGeometry(6.75,.22,2.65),kitchenWood,0,.11,0);
  kitchenPart(new THREE.BoxGeometry(6.82,.12,2.72),kitchenWoodEdge,0,.045,0);
  for(let x=-2.85;x<=2.86;x+=.95){const seam=new THREE.Mesh(new THREE.BoxGeometry(.025,.012,2.48),kitchenWoodEdge);seam.position.set(x,.228,0);partnerKitchenGroup.add(seam)}
  kitchenPart(new THREE.BoxGeometry(5.1,.92,1.12),kitchenDark,0,.53,0);
  kitchenPart(new THREE.BoxGeometry(5.18,.12,1.18),kitchenSilver,0,1.05,0);
  kitchenPart(new THREE.BoxGeometry(4.98,.07,.045),kitchenGlow,0,.18,-.58);
  for(const x of [-1.95,-.65,.65,1.95]){kitchenPart(new THREE.BoxGeometry(1.2,.72,.045),kitchenSilver,x,.55,-.57);kitchenPart(new THREE.BoxGeometry(.045,.62,.045),kitchenGlow,x+.48,.55,-.535)}
  // Open Starbucks-style service hatch: side posts and a top beam frame the pass-through without a solid wall.
  kitchenPart(new THREE.BoxGeometry(.18,1.35,.2),kitchenSilver,-2.35,2.05,.42);
  kitchenPart(new THREE.BoxGeometry(.18,1.35,.2),kitchenSilver,2.35,2.05,.42);
  kitchenPart(new THREE.BoxGeometry(4.88,.18,.2),kitchenSilver,0,2.72,.42);
  kitchenPart(new THREE.BoxGeometry(4.55,.055,.16),kitchenGlow,0,2.58,.32);
  // Warm cafe awning above the open service window.
  const cafeAwning=new THREE.MeshStandardMaterial({color:0x8d2634,roughness:.72});
  kitchenPart(new THREE.BoxGeometry(5.15,.16,.92),cafeAwning,0,3.02,.78);
  for(let x=-2.4;x<=2.41;x+=.8)kitchenPart(new THREE.BoxGeometry(.38,.025,.94),kitchenSilver,x,3.11,.78);
  // Smart induction hob and illuminated controls.
  kitchenPart(new THREE.BoxGeometry(1.28,.045,.72),kitchenBlack,-1.52,1.13,-.02);
  for(const x of [-1.83,-1.21])for(const z of [-.2,.15]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.19,.018,8,24),kitchenGlow);ring.rotation.x=Math.PI/2;ring.position.set(x,1.16,z);partnerKitchenGroup.add(ring)}
  // Futuristic inset sink with animated-looking cyan water surface and tap.
  kitchenPart(new THREE.BoxGeometry(1.0,.035,.68),kitchenBlack,.12,1.13,-.04);
  kitchenPart(new THREE.BoxGeometry(.72,.025,.43),new THREE.MeshStandardMaterial({color:0x176b82,metalness:.5,roughness:.15,transparent:true,opacity:.85}),.12,1.16,-.04);
  const tap=kitchenPart(new THREE.TorusGeometry(.16,.035,8,20,Math.PI),kitchenSilver,.12,1.38,.19);tap.rotation.z=Math.PI;
  kitchenPart(new THREE.BoxGeometry(.08,.23,.08),kitchenSilver,.28,1.28,.19);
  // Tall smart refrigerator at the right end.
  kitchenPart(new THREE.BoxGeometry(.92,2.65,.92),kitchenSilver,2.72,1.35,.04);
  kitchenPart(new THREE.BoxGeometry(.78,2.42,.06),kitchenDark,2.72,1.35,-.45);
  kitchenPart(new THREE.BoxGeometry(.055,.8,.07),kitchenGlow,3.02,1.32,-.49);
  kitchenPart(new THREE.BoxGeometry(.52,.32,.04),kitchenGlow,2.72,2.08,-.49);
  // Floating cyan under-cabinet lighting and a wall display.
  kitchenPart(new THREE.BoxGeometry(4.55,.045,.045),kitchenGlow,0,1.58,.13);
  const kitchenPanelCanvas=document.createElement('canvas');kitchenPanelCanvas.width=512;kitchenPanelCanvas.height=160;const kp=kitchenPanelCanvas.getContext('2d');kp.fillStyle='#081522';kp.fillRect(0,0,512,160);kp.fillStyle='#8ff4ff';kp.font='bold 42px Arial';kp.textAlign='center';kp.fillText('BLUUNBI CAFE · ORDER HERE',256,98);
  const kitchenPanel=new THREE.Mesh(new THREE.PlaneGeometry(2.5,.78),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(kitchenPanelCanvas),toneMapped:false}));kitchenPanel.position.set(0,2.85,.12);partnerKitchenGroup.add(kitchenPanel);
  const kitchenLight=new THREE.PointLight(0x52dff5,1.2,7);kitchenLight.position.set(0,2.3,-.25);partnerKitchenGroup.add(kitchenLight);
  kitchenLockPlaque=makeLevelLockPlaque('Kitchen Level Lock Plaque','BLUUNBI CAFE',{x:29.2,y:2.65,z:-9});
  // Walk-in gear closet with illuminated hanging rails and a full-length mirror.
  const wardrobe=new THREE.Group();wardrobe.position.set(2.65,0,17.75);wardrobe.rotation.y=Math.PI;scene.add(wardrobe);
  const wardrobeBack=new THREE.Mesh(new THREE.BoxGeometry(3.25,3.35,.24),suiteMetal);wardrobeBack.position.set(0,1.68,0);wardrobe.add(wardrobeBack);
  for(const x of [-1.55,1.55]){const side=new THREE.Mesh(new THREE.BoxGeometry(.16,3.35,1.15),suiteGold);side.position.set(x,1.68,.48);wardrobe.add(side)}
  const wardrobeTop=new THREE.Mesh(new THREE.BoxGeometry(3.25,.18,1.15),suiteGold);wardrobeTop.position.set(0,3.28,.48);wardrobe.add(wardrobeTop);
  const wardrobeBase=new THREE.Mesh(new THREE.BoxGeometry(3.25,.2,1.15),suiteMetal);wardrobeBase.position.set(0,.12,.48);wardrobe.add(wardrobeBase);
  const closetRail=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.45,12),suiteGold);closetRail.rotation.z=Math.PI/2;closetRail.position.set(0,2.65,.22);wardrobe.add(closetRail);
  for(let i=0;i<5;i++){const hanger=new THREE.Mesh(new THREE.TorusGeometry(.13,.018,6,14,Math.PI),suiteGlow);hanger.position.set(-.95+i*.48,2.35,.22);hanger.rotation.z=Math.PI;wardrobe.add(hanger);const garment=new THREE.Mesh(new THREE.BoxGeometry(.32,.78,.12),new THREE.MeshStandardMaterial({color:[0x315c7a,0x7b3940,0xb28a49,0x354b3b,0x565b70][i],roughness:.85}));garment.position.set(-.95+i*.48,1.9,.22);wardrobe.add(garment)}
  const mirror=new THREE.Mesh(new THREE.PlaneGeometry(.82,2.25),new THREE.MeshPhysicalMaterial({color:0x9ad5e4,metalness:.9,roughness:.12,transparent:true,opacity:.72,side:THREE.DoubleSide}));mirror.position.set(0,1.85,1.075);wardrobe.add(mirror);
  const closetSignCanvas=document.createElement('canvas');closetSignCanvas.width=768;closetSignCanvas.height=144;const closetSignCtx=closetSignCanvas.getContext('2d');closetSignCtx.fillStyle='#07131e';closetSignCtx.fillRect(0,0,768,144);closetSignCtx.strokeStyle='#69eaff';closetSignCtx.lineWidth=8;closetSignCtx.strokeRect(6,6,756,132);closetSignCtx.fillStyle='#ffffff';closetSignCtx.font='bold 54px Arial';closetSignCtx.textAlign='center';closetSignCtx.textBaseline='middle';closetSignCtx.fillText('WARDROBE',384,74);
  const closetSign=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.52),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(closetSignCanvas),toneMapped:false,side:THREE.DoubleSide}));closetSign.position.set(0,3.72,.08);wardrobe.add(closetSign);
  addRoomInteractable('WARDROBE',2.65,16.7,'Change your character gear and outfits here.',2.4,'wardrobe');

  // CUSTOMIZE GUNS: a dedicated wrist-weapon forge in the back-right corner.
  const gunForge=new THREE.Group();gunForge.position.set(11.4,0,15.03);scene.add(gunForge);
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
  addRoomInteractable('CUSTOMIZE GUNS WORKSHOP',11.4,11.9,'Forge and customize your own wrist guns here.',3.1,'customizeGuns');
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
  homeBaseObjects=scene.children.slice(homeStart);refreshHomeLevelUnlocks();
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
const cityDayColor=new THREE.Color(0x9bb9ca),cityNightColor=new THREE.Color(0x18283c),cityBackgroundColor=new THREE.Color();
let cityWorldMode=false,cityWorldRoot=null,cityCars=[],cityPedestrians=[],cityStreetLights=[],cityReturnPoint=new THREE.Vector3(9.2,0,3.5),cityLightsNightState=null;
let playerHomeMode=false,playerHomeRoot=null,playerHomeReturnPoint=new THREE.Vector3(0,0,20),playerHomeShopTerminal=null,playerHomePlacement=null,playerHomePlacedObjects=[],playerHomePlacementYaw=0,playerHomeGroundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),playerHomeRaycaster=new THREE.Raycaster(),playerHomePointer=new THREE.Vector2();
let combatWorldMode=false,activeCombatWorld='',combatWorldRoot=null,combatReturnPoint=new THREE.Vector3(0,0,3.5);
let bossRoomCountdownUntil=0,bossRoomBreached=false,bossRoomTimerEl=document.getElementById('bossRoomTimer');
let shootingRangeGate=null,shootingRangeUnlocked=false;
let houseDog=null,houseDogWaypoints=[],houseDogWaypoint=0,houseDogClock=0;
function buildPlayerHomeSpaceship(){
  const ship=new THREE.Group();ship.name='PLAYER_HOME_WALK_IN_SPACESHIP';ship.position.set(0,0,-15);playerHomeRoot.add(ship);
  const hull=new THREE.MeshStandardMaterial({color:0x263747,metalness:.82,roughness:.24});
  const lightHull=new THREE.MeshStandardMaterial({color:0x9aabb8,metalness:.72,roughness:.25});
  const glass=new THREE.MeshPhysicalMaterial({color:0x1b8db0,metalness:.35,roughness:.12,transparent:true,opacity:.72,emissive:0x07506a,emissiveIntensity:.55});
  const glow=new THREE.MeshStandardMaterial({color:0x6cecff,emissive:0x13b9e2,emissiveIntensity:2.1,metalness:.45,roughness:.2});
  const dark=new THREE.MeshStandardMaterial({color:0x101a24,metalness:.5,roughness:.42});
  const add=(geo,mat,x,y,z,parent=ship)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
  // Large exterior hull, with a wide open boarding bay at the front.
  add(new THREE.BoxGeometry(10.8,.48,17.5),hull,0,2.05,0);
  add(new THREE.BoxGeometry(10.8,.48,17.5),hull,0,5.45,0);
  add(new THREE.BoxGeometry(.48,3.8,17.5),hull,-5.15,3.75,0);
  add(new THREE.BoxGeometry(.48,3.8,17.5),hull,5.15,3.75,0);
  add(new THREE.BoxGeometry(10.8,3.8,.5),hull,0,3.75,-8.5);
  // Angled nose and swept side fins make the ship read as a large spacecraft.
  const nose=add(new THREE.ConeGeometry(5.35,5.2,4),lightHull,0,3.8,9.6);nose.visible=false;
  const windshield=add(new THREE.BoxGeometry(7.4,1.15,.18),glass,0,4.72,7.92);windshield.rotation.x=-.08;
  for(const side of [-1,1]){
    const fin=add(new THREE.BoxGeometry(3.4,.24,5.6),lightHull,side*5.4,2.45,-4.6);fin.rotation.y=side*.28;fin.rotation.z=side*.12;
    const engine=add(new THREE.CylinderGeometry(.72,.95,1.1,20),dark,side*3.35,3.1,-9.05);engine.rotation.x=Math.PI/2;
    const exhaust=add(new THREE.CylinderGeometry(.52,.62,.16,20),glow,side*3.35,3.1,-9.68);exhaust.rotation.x=Math.PI/2;
    const window=add(new THREE.BoxGeometry(.12,1.05,5.2),glass,side*4.88,4.45,-.7);
  }
  // Walkable interior: clear central aisle and cockpit at the far end.
  add(new THREE.BoxGeometry(9.8,.18,16.5),dark,0,.08,0);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){const strip=add(new THREE.BoxGeometry(.07,.05,2.45),glow,side*4.35,2.52,-6.1+i*3.0);strip.rotation.y=0;}
    const bench=add(new THREE.BoxGeometry(1.15,.7,3.2),hull,side*3.55,.55,-2.3);
    const seat=add(new THREE.BoxGeometry(.92,.22,2.75),lightHull,side*3.55,.97,-2.3);
  }
  const cockpit=add(new THREE.BoxGeometry(7.4,1.1,1.15),dark,0,1.2,-6.55);
  for(let i=0;i<3;i++){const screen=add(new THREE.BoxGeometry(1.55,.72,.08),glass,-2.25+i*2.25,2.15,-6.75);screen.rotation.x=-.12;}
  // Open boarding threshold and illuminated ramp; no door blocks the player.
  const ramp=add(new THREE.BoxGeometry(7.2,.18,4.3),lightHull,0,.12,10.2);ramp.rotation.x=-.12;
  for(const x of [-3.35,3.35])add(new THREE.BoxGeometry(.12,.12,4.1),glow,x,.25,10.2);
  const archTop=add(new THREE.BoxGeometry(8.2,.48,.55),lightHull,0,5.55,8.45);
  for(const x of [-4.05,4.05])add(new THREE.BoxGeometry(.48,3.6,.55),lightHull,x,3.7,8.45);
  const signCanvas=document.createElement('canvas');signCanvas.width=768;signCanvas.height=180;const c=signCanvas.getContext('2d');c.fillStyle='#071522';c.fillRect(0,0,768,180);c.fillStyle='#83edff';c.font='bold 58px Arial';c.textAlign='center';c.fillText('BLUUNBI STARSHIP',384,76);c.fillStyle='#fff';c.font='bold 28px Arial';c.fillText('BOARDING BAY · OPEN ACCESS',384,130);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(6.7,1.55),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(signCanvas),transparent:true,side:THREE.DoubleSide}));sign.position.set(0,5.9,8.12);ship.add(sign);
  return ship;
}
function buildPlayerHome(){
  playerHomeRoot=new THREE.Group();scene.add(playerHomeRoot);
  const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
  const grass=mat(0x477b3d),grassLight=mat(0x568b46),trunk=mat(0x68452d),leafA=mat(0x245b35),leafB=mat(0x347444),stone=mat(0x52616a,.75),glow=new THREE.MeshStandardMaterial({color:0x62eaff,emissive:0x087e9b,emissiveIntensity:1.45,metalness:.45,roughness:.22});
  const add=(geometry,material,x,y,z)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;playerHomeRoot.add(m);return m};
  add(new THREE.BoxGeometry(58,.5,58),grass,0,-.32,0);
  for(let i=0;i<28;i++){const x=((i*17)%46)-23,z=((i*29)%46)-23;if(Math.abs(x)<8&&Math.abs(z)<8)continue;const patch=add(new THREE.CircleGeometry(1.2+(i%3)*.45,worldDetailSegments),grassLight,x,.0,z);patch.rotation.x=-Math.PI/2;}
  for(let i=0;i<28;i++){
    const a=i/28*Math.PI*2,rad=25+(i%3)*1.1,x=Math.cos(a)*rad,z=Math.sin(a)*rad;
    add(new THREE.CylinderGeometry(.34,.52,4.2,worldDetailSegments),trunk,x,1.8,z);
    const crown=add(new THREE.SphereGeometry(2.35,worldDetailSegments,Math.max(10,Math.round(worldDetailSegments*.7))),i%2?leafA:leafB,x,4.6,z);crown.scale.set(1,1.15,1);
    const crown2=add(new THREE.SphereGeometry(1.55,worldDetailSegments,Math.max(10,Math.round(worldDetailSegments*.7))),i%2?leafB:leafA,x+.8,5.35,z-.25);crown2.scale.set(1.1,1,1);
  }
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=Math.cos(a)*20,z=Math.sin(a)*20;const rock=add(new THREE.DodecahedronGeometry(.65+(i%3)*.18,0),stone,x,.35,z);rock.scale.y=.65;}
  buildPlayerHomeSpaceship();
  const terminal=new THREE.Group();terminal.position.set(0,0,0);playerHomeRoot.add(terminal);playerHomeShopTerminal=terminal;
  const terminalDark=mat(0x17232d,.35),terminalMetal=mat(0x536b79,.28),screenMat=new THREE.MeshStandardMaterial({color:0x153e55,emissive:0x087eae,emissiveIntensity:1.5,metalness:.2,roughness:.2});
  const desk=new THREE.Mesh(new THREE.BoxGeometry(2.7,.16,1.15),terminalMetal);desk.position.set(0,.9,0);terminal.add(desk);
  for(const x of [-1.12,1.12]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.12),terminalDark);leg.position.set(x,.43,0);terminal.add(leg)}
  const monitor=new THREE.Mesh(new THREE.BoxGeometry(1.65,1.02,.12),terminalDark);monitor.position.set(0,1.55,-.28);terminal.add(monitor);
  const display=new THREE.Mesh(new THREE.PlaneGeometry(1.43,.78),screenMat);display.position.set(0,1.56,-.207);terminal.add(display);
  const keyboard=new THREE.Mesh(new THREE.BoxGeometry(.85,.045,.28),mat(0x9baab3,.3));keyboard.position.set(0,1.01,.32);terminal.add(keyboard);
  const shopCanvas=document.createElement('canvas');shopCanvas.width=512;shopCanvas.height=180;const shopCtx=shopCanvas.getContext('2d');shopCtx.fillStyle='#071522';shopCtx.fillRect(0,0,512,180);shopCtx.fillStyle='#83edff';shopCtx.font='bold 48px Arial';shopCtx.textAlign='center';shopCtx.fillText('BLUUNBI SHOP',256,76);shopCtx.fillStyle='#ffffff';shopCtx.font='bold 25px Arial';shopCtx.fillText('BUY · PLACE · MOVE',256,125);
  const shopFace=new THREE.Mesh(new THREE.PlaneGeometry(1.38,.49),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shopCanvas),transparent:true}));shopFace.position.set(0,1.58,-.135);terminal.add(shopFace);
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.65,.24,36),mat(0x17232d,.3));pad.position.copy(playerHomeReturnPoint);pad.position.y=.12;playerHomeRoot.add(pad);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.32,.065,10,48),glow);ring.rotation.x=Math.PI/2;ring.position.set(playerHomeReturnPoint.x,.29,playerHomeReturnPoint.z);playerHomeRoot.add(ring);
  const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=112;const ctx=labelCanvas.getContext('2d');ctx.fillStyle='#07131e';ctx.fillRect(0,0,512,112);ctx.fillStyle='#9af2ff';ctx.font='bold 43px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('RETURN TO TEST ROOM',256,56);
  const label=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.92),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(labelCanvas),transparent:true,side:THREE.DoubleSide}));label.position.set(0,2.7,20);playerHomeRoot.add(label);
}
function enterPlayerHome(){
  if(playerHomeMode)return;
  playerHomeMode=true;outside=true;cityWorldMode=false;skyBaseMode=false;missionActive=false;combatWorldMode=false;seated=false;layingDown=false;restingFurniture=null;attackHeld=false;
  homeBaseObjects.forEach(object=>object.visible=false);if(houseDog)houseDog.visible=false;
  scene.background=new THREE.Color(0x8fc9ec);scene.fog=new THREE.Fog(0x8fc9ec,48,105);
  controls.classList.remove('sky-mode');controls.classList.add('outside-mode');gameRoot.classList.remove('mission-hud');
  buildPlayerHome();restorePlayerHomePlacements();player.position.set(0,.12,7);yaw=0;player.rotation.y=0;
  actionBtn.style.display='inline-block';getUpBtn.style.display='none';updatePlayerHomeActionPrompt();
  objective.textContent='PLAYER HOME · A quiet outdoor starting area. Explore the open grass clearing and surrounding trees.';
  toastMsg('WELCOME TO PLAYER HOME');playSfx('travel');
}
function returnFromPlayerHome(){
  if(!playerHomeMode)return;
  savePlayerHomePlacements();playerHomePlacement=null;playerHomePlacedObjects=[];playerHomeShopTerminal=null;if(playerHomeRoot){scene.remove(playerHomeRoot);disposeObject3D(playerHomeRoot);playerHomeRoot=null;}
  playerHomeMode=false;outside=false;missionActive=false;homeBaseObjects.forEach(object=>object.visible=true);refreshHomeLevelUnlocks();
  controls.classList.remove('outside-mode','sky-mode');gameRoot.classList.remove('mission-hud');
  scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);
  player.position.set(0,.12,-14.8);yaw=0;player.rotation.y=0;
  actionBtn.style.display='inline-block';updateRoomActionPrompt();updateHud();
  objective.textContent='TEST ROOM · Your machine-testing room. Use the transporter to visit Player Home and other worlds.';
  toastMsg('RETURNED TO TEST ROOM');playSfx('travel');
}
function savePlayerHomePlacements(){if(!playerHomeMode)return;try{localStorage.setItem('bluunbi_player_home_layout',JSON.stringify(playerHomePlacedObjects.filter(o=>o&&o.parent).map(o=>({name:o.userData.shopItem,x:o.position.x,z:o.position.z,rotation:o.rotation.y}))))}catch(_){}}
function createPurchasedItemObject(item){
 const g=new THREE.Group(),fabric=new THREE.MeshStandardMaterial({color:item.name.includes('Red')?0x9e2929:item.name.includes('Gold')?0xb08a43:0x344c58,roughness:.8}),dark=new THREE.MeshStandardMaterial({color:0x252b30,metalness:.45,roughness:.45}),wood=new THREE.MeshStandardMaterial({color:0x765137,roughness:.8});
 const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 if(item.kind==='chair'){add(new THREE.BoxGeometry(.95,.18,.88),fabric,0,.75,0);add(new THREE.BoxGeometry(.95,1.15,.18),fabric,0,1.35,.36);for(const x of [-.48,.48])add(new THREE.BoxGeometry(.12,.12,.65),dark,x,.88,0);add(new THREE.CylinderGeometry(.07,.09,.58,12),dark,0,.36,0);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.BoxGeometry(.55,.07,.1),dark,Math.cos(a)*.25,.08,Math.sin(a)*.25)}}
 else if(item.kind==='sofa'){add(new THREE.BoxGeometry(2.1,.48,.85),fabric,0,.48,0);add(new THREE.BoxGeometry(2.1,.85,.2),fabric,0,.95,.33);for(const x of [-.95,.95])add(new THREE.BoxGeometry(.22,.65,.85),fabric,x,.7,0)}
 else if(item.kind==='table'){add(new THREE.BoxGeometry(1.5,.13,.85),wood,0,.65,0);for(const x of [-.62,.62])for(const z of [-.3,.3])add(new THREE.BoxGeometry(.1,.62,.1),dark,x,.31,z)}
 else if(item.kind==='lamp'){add(new THREE.CylinderGeometry(.22,.28,.08,16),dark,0,.05,0);add(new THREE.CylinderGeometry(.035,.045,1.45,12),dark,0,.78,0);add(new THREE.ConeGeometry(.3,.35,16),new THREE.MeshStandardMaterial({color:0xd6b778,emissive:0x6b4a18}),0,1.62,0)}
 else if(item.kind==='plant'){add(new THREE.CylinderGeometry(.28,.22,.38,12),wood,0,.19,0);for(let i=0;i<6;i++){const leaf=add(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0x36784a}),Math.sin(i)*.2,.55+Math.cos(i*2)*.18,Math.cos(i)*.2);leaf.scale.set(.65,1.8,.65)}}
 else if(item.kind==='bed'){add(new THREE.BoxGeometry(2.2,.35,3.1),wood,0,.48,0);add(new THREE.BoxGeometry(2.25,.22,3.15),fabric,0,.72,0);add(new THREE.BoxGeometry(2.2,.85,.18),wood,0,1.02,1.48);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),-.48,.88,-.95);add(new THREE.BoxGeometry(.85,.18,.55),new THREE.MeshStandardMaterial({color:0xe4ded1}),.48,.88,-.95)}
 else{const fur=new THREE.MeshStandardMaterial({color:item.kind==='cat'?0x777b82:item.kind==='rabbit'?0xe2ddd1:0x9b704b,roughness:1});add(new THREE.SphereGeometry(item.kind==='rabbit'?.24:.32,14,12),fur,0,.35,0);add(new THREE.SphereGeometry(.22,14,12),fur,0,.68,-.2);if(item.kind==='rabbit'){for(const x of [-.1,.1])add(new THREE.CapsuleGeometry(.045,.32,4,8),fur,x,.98,-.2)}else{for(const x of [-.14,.14])add(new THREE.ConeGeometry(.09,.2,8),fur,x,.88,-.2)}for(const x of [-.17,.17])add(new THREE.SphereGeometry(.055,8,8),new THREE.MeshStandardMaterial({color:0x151515}),x,.69,-.39)}
 g.userData.shopItem=item.name;g.userData.placeable=true;return g;
}
function restorePlayerHomePlacements(){let saved=[];try{saved=JSON.parse(localStorage.getItem('bluunbi_player_home_layout')||'[]')}catch(_){}if(!Array.isArray(saved))return;saved.forEach(entry=>{const item=shopCatalog.find(it=>it.name===entry.name&&it.kind);if(!item)return;const object=createPurchasedItemObject(item);object.position.set(THREE.MathUtils.clamp(Number(entry.x)||0,-24,24),0,THREE.MathUtils.clamp(Number(entry.z)||0,-24,24));object.rotation.y=Number(entry.rotation)||0;playerHomeRoot.add(object);playerHomePlacedObjects.push(object)})}
let playerHomePlacementMarker=null,playerHomePlacementLocked=false,playerHomePlacementValid=false;
function playerHomeObjectBounds(object){const box=new THREE.Box3().setFromObject(object);if(box.isEmpty())box.setFromCenterAndSize(object.position,new THREE.Vector3(1,1,1));return box}
function playerHomePlacementIsClear(object){
 const candidate=playerHomeObjectBounds(object);candidate.min.y=0;candidate.max.y=2.8;candidate.expandByScalar(.14);
 for(const other of playerHomePlacedObjects){if(!other||other===object||!other.parent)continue;const occupied=playerHomeObjectBounds(other);occupied.min.y=0;occupied.max.y=2.8;occupied.expandByScalar(.14);if(candidate.intersectsBox(occupied))return false}
 return Math.abs(object.position.x)<24.5&&Math.abs(object.position.z)<24.5;
}
function setPlayerHomePlacementHighlight(object,enabled){
 object.traverse(child=>{if(!child.isMesh)return;if(enabled){if(!child.userData.homeOriginalMaterial)child.userData.homeOriginalMaterial=child.material;const source=child.userData.homeOriginalMaterial;const apply=m=>{const clone=m.clone();clone.transparent=true;clone.opacity=.78;if(clone.emissive)clone.emissive.setHex(0x164b68);return clone};child.material=Array.isArray(source)?source.map(apply):apply(source)}else if(child.userData.homeOriginalMaterial){child.material=child.userData.homeOriginalMaterial;delete child.userData.homeOriginalMaterial}});
}
function ensurePlayerHomePlacementMarker(object){
 if(playerHomePlacementMarker)return;
 const bounds=playerHomeObjectBounds(object),radius=Math.max(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z)*.62+.28;
 const group=new THREE.Group();const disc=new THREE.Mesh(new THREE.CircleGeometry(radius,40),new THREE.MeshBasicMaterial({color:0x20d66b,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide}));disc.rotation.x=-Math.PI/2;disc.position.y=.035;group.add(disc);
 for(const f of [.68,.86,1]){const ring=new THREE.Mesh(new THREE.RingGeometry(radius*f-.018,radius*f,40),new THREE.MeshBasicMaterial({color:0x20d66b,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.045;group.add(ring)}
 const spokes=new THREE.Mesh(new THREE.RingGeometry(radius*.28,radius*.31,12),new THREE.MeshBasicMaterial({color:0x20d66b,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));spokes.rotation.x=-Math.PI/2;spokes.position.y=.05;group.add(spokes);
 playerHomeRoot.add(group);playerHomePlacementMarker=group;
}
function updatePlayerHomePlacementMarker(valid){
 if(!playerHomePlacementMarker)return;const color=valid?0x20d66b:0xf04444;
 playerHomePlacementMarker.traverse(child=>{if(child.material&&child.material.color)child.material.color.setHex(color)});
 playerHomePlacementMarker.visible=true;
}
function beginPlayerHomePlacement(object){
 playerHomePlacement=object;playerHomePlacementYaw=object.rotation.y;playerHomePlacementLocked=false;
 setPlayerHomePlacementHighlight(object,true);ensurePlayerHomePlacementMarker(object);
 const forward=new THREE.Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y));
 object.position.set(player.position.x+forward.x*3,0,player.position.z+forward.z*3);
 playerHomePlacementMarker.position.copy(object.position);playerHomePlacementMarker.position.y=.01;
 playerHomePlacementValid=playerHomePlacementIsClear(object);updatePlayerHomePlacementMarker(playerHomePlacementValid);
}
function updatePlayerHomePlacementPreview(){
 if(!playerHomePlacement||!playerHomeRoot)return;
 if(!playerHomePlacementLocked){const forward=new THREE.Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y));playerHomePlacement.position.set(THREE.MathUtils.clamp(player.position.x+forward.x*3,-24,24),0,THREE.MathUtils.clamp(player.position.z+forward.z*3,-24,24));}
 playerHomePlacement.rotation.y=playerHomePlacementYaw;
 if(playerHomePlacementMarker){playerHomePlacementMarker.position.set(playerHomePlacement.position.x,.01,playerHomePlacement.position.z)}
 playerHomePlacementValid=playerHomePlacementIsClear(playerHomePlacement);updatePlayerHomePlacementMarker(playerHomePlacementValid);
}
function confirmPlayerHomePlacement(point){
 if(!playerHomePlacement)return false;const p=playerHomePlacement;
 p.position.set(THREE.MathUtils.clamp(point.x,-24,24),0,THREE.MathUtils.clamp(point.z,-24,24));p.rotation.y=playerHomePlacementYaw;playerHomePlacementLocked=true;
 playerHomePlacementValid=playerHomePlacementIsClear(p);updatePlayerHomePlacementMarker(playerHomePlacementValid);
 if(!playerHomePlacementValid){toastMsg('PLACEMENT BLOCKED · KEEP CLEAR OF OTHER OBJECTS');playUiTone(180);return false}
 if(p.parent!==playerHomeRoot)playerHomeRoot.add(p);if(!playerHomePlacedObjects.includes(p))playerHomePlacedObjects.push(p);
 setPlayerHomePlacementHighlight(p,false);if(playerHomePlacementMarker){playerHomeRoot.remove(playerHomePlacementMarker);playerHomePlacementMarker=null}
 playerHomePlacement=null;playerHomePlacementLocked=false;savePlayerHomePlacements();toastMsg('ITEM PLACED · CLEARANCE CHECK PASSED');playSfx('reward');updatePlayerHomeActionPrompt();return true
}
function updatePlayerHomeActionPrompt(){
  if(!playerHomeMode)return;
  const nearReturn=player.position.distanceTo(playerHomeReturnPoint)<3.2;
  const nearShop=playerHomeShopTerminal&&player.position.distanceTo(playerHomeShopTerminal.position)<3.1;
  setTextIfChanged(actionBtn,nearReturn?'RETURN TO TEST ROOM':nearShop?'OPEN HOME SHOP':playerHomePlacement?'ROTATE SELECTED ITEM':'PLAYER HOME · BUILD & EXPLORE');
  setTextIfChanged(objective,nearReturn?'TEST ROOM TRANSPORTER · Step onto the glowing pad to return.':nearShop?'HOME COMPUTER · Buy furniture, pets and available machines, then place them anywhere on the grass.':playerHomePlacement?(playerHomePlacementValid?'BUILD MODE · GREEN = CLEAR · Tap to place.':'BUILD MODE · RED = BLOCKED · Move to clear ground.') :'PLAYER HOME · Explore, build and arrange your own space.');
}
function buildEarthCity(){
  cityWorldRoot=new THREE.Group();scene.add(cityWorldRoot);cityCars=[];cityPedestrians=[];cityStreetLights=[];cityLightsNightState=null;
  const mat=(color,roughness=.85,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
  const asphalt=mat(0x252d35,.98),sidewalk=mat(0x858d91,.94),curb=mat(0xb9bfc0,.88),buildingA=mat(0x777f87,.9),buildingB=mat(0xb4a99b,.86),buildingC=mat(0x536875,.8),glass=mat(0x17394d,.16,.55,{envMapIntensity:1.1}),windowLit=mat(0xffdca0,.3,0,{emissive:0xffbd68,emissiveIntensity:.42}),line=mat(0xd8d9d4,.8),grass=mat(0x405b42,.96),lampMetal=mat(0x202a31,.36,.78),concrete=mat(0x555d63,.92),signMat=mat(0x18252d,.45,.25);
  const addBox=(w,h,d,material,x,y,z,parent=cityWorldRoot)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh};
  addBox(48,.5,155,grass,0,-.48,-55);
  addBox(13.2,.16,155,asphalt,0,-.12,-55);
  // Slightly varied asphalt panels, patched seams and reflective lane paint.
  for(let z=8;z>-132;z-=16)addBox(12.9,.012,.045,mat(0x39434a,.98),0,-.035,z);
  for(const side of [-1,1]){
    addBox(4.2,.24,155,sidewalk,side*8.55,-.015,-55);
    addBox(.3,.32,155,curb,side*6.48,.015,-55);
    addBox(.13,.02,155,line,side*6.3,.055,-55);
    for(let i=0;i<14;i++){
      const z=8-i*9.5,h=10+(i%4)*2.2,w=5.6+(i%3)*1.0,x=side*(14.7+(i%2)*1.5);
      const facade=[buildingA,buildingB,buildingC][i%3];
      const b=addBox(w,h,7.6,facade,x,h/2-.2,z);
      // Recessed dark window bays, individual glass panes, mullions and subtle lit interiors.
      const floors=Math.floor((h-1.4)/2.35),frontZ=z+3.84;
      for(let row=0;row<floors;row++)for(let col=0;col<3;col++){
        const wx=x+(col-1)*1.58,wy=1.55+row*2.35;
        addBox(1.22,1.62,.075,concrete,wx,wy,frontZ-.025);
        const pane=(i+row+col)%5===0?windowLit:glass;
        addBox(1.04,1.42,.045,pane,wx,wy,frontZ+.025);
        addBox(.055,1.48,.07,lampMetal,wx,wy,frontZ+.06);
        addBox(1.08,.055,.07,lampMetal,wx,wy,frontZ+.06);
      }
      // Ground-floor storefronts with canopy, glazing and a clean sign band.
      const shopY=1.35;
      addBox(w-.5,2.45,.12,glass,x,shopY,z+3.91);
      addBox(w-.25,.28,.28,signMat,x,2.92,z+4.05);
      addBox(w-.1,.12,.35,mat(0x303b42,.55,.4),x,3.12,z+4.05);
      addBox(.09,2.6,.16,curb,x-w/2+.18,1.35,z+4.02);
      addBox(.09,2.6,.16,curb,x+w/2-.18,1.35,z+4.02);
      // Roof parapet, HVAC units and vertical architectural fins.
      addBox(w+.12,.38,7.8,concrete,x,h+.0,z);
      for(let unit=0;unit<2;unit++)addBox(1.05,.62,.85,lampMetal,x+(unit?1.35:-1.35),h+.42,z-.8);
      for(let fin=-1;fin<=1;fin++)addBox(.12,h-.5,.16,mat(0x424b52,.65,.35),x+fin*(w/2-.22),h/2,z+3.94);
      if(i%3===0){
        const awning=addBox(w-.3,.16,1.05,mat(i%2?0x9b4e3e:0x335b6c,.65),x,3.25,z+4.35);
        awning.rotation.x=-.08;
      }
      if(i%2===0){
        const trunk=addBox(.28,2.15,.28,mat(0x59412f),side*10.9,1.05,-5-i*9.5);
        const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,2),mat(0x355a3b,.98));crown.position.set(side*10.9,3.05,-5-i*9.5);crown.scale.set(1,1.12,.92);crown.castShadow=true;cityWorldRoot.add(crown);
        const planter=addBox(1.35,.38,1.35,concrete,side*10.9,.19,-5-i*9.5);
      }
      if(i%4===0){
        addBox(.14,5.4,.14,lampMetal,side*6.12,2.7,z-3);
        addBox(1.12,.13,.16,lampMetal,side*6.55,5.22,z-3);
        const bulb=new THREE.PointLight(0xffdba0,.65,10);bulb.position.set(side*6.95,4.98,z-3);cityWorldRoot.add(bulb);cityStreetLights.push(bulb);
      }
      // Utility cabinets and street-side bollards add scale to the sidewalk.
      if(i%3===1){addBox(.75,1.05,.55,mat(0x46545b,.6,.45),side*6.95,.55,z-2);for(let k=0;k<3;k++)addBox(.11,.85,.11,lampMetal,side*7.65,.42,z-3+k*.65)}
    }
  }
  // Road markings, crosswalk, stop line and raised central reflectors.
  for(let z=10;z>-130;z-=8)addBox(.12,.025,3.8,line,0,.12,z);
  for(let i=0;i<7;i++)addBox(1.45,.035,4.2,line,-4.4+i*1.47,.14,5);
  addBox(12.8,.035,.18,mat(0xe9e4d4),0,.14,7.7);
  // Detailed low-profile traffic cars with glass cabins, bumpers and wheel hubs.
  const carColors=[0x9f3434,0x2b6386,0xbfc4c5,0x20272d,0x9b783d,0x426b50];
  for(let i=0;i<6;i++){
    const car=new THREE.Group(),bodyMat=mat(carColors[i],.28,.62),wheelMat=mat(0x11171c,.88),trim=mat(0x30383e,.4,.72);
    addBox(2.05,.68,4.05,bodyMat,0,.65,0,car);
    addBox(1.7,.72,1.95,glass,0,1.28,-.12,car);
    addBox(2.08,.16,.12,trim,0,.38,-1.98,car);addBox(2.08,.16,.12,trim,0,.38,1.98,car);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,16),wheelMat);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.38,z);car.add(wheel);
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.215,12),mat(0x9ba5aa,.28,.85));hub.rotation.z=Math.PI/2;hub.position.set(x*1.015,.38,z);car.add(hub);
    }
    for(const x of [-.72,.72]){addBox(.32,.16,.06,mat(0xffe6a6,.28,0,{emissive:0xffd477,emissiveIntensity:.5}),x,.72,-2.04,car);addBox(.32,.16,.06,mat(0xd33b32,.3,0,{emissive:0x7b1714,emissiveIntensity:.35}),x,.72,2.04,car)}
    car.position.set(i%2===0?-2.35:2.35,.0,-8-Math.floor(i/2)*34-(i%2)*15);car.userData.speed=i%2===0?-7.2:6.4;car.rotation.y=i%2===0?Math.PI:0;cityWorldRoot.add(car);cityCars.push(car);
  }
  // Pedestrians use the game's character model and retain their existing schedules and interactions.
  const residents=[['Maya','curious'],['Jordan','cautious'],['Alex','upbeat'],['Sam','observant'],['Riley','neighborly'],['Casey','energetic'],['Taylor','thoughtful'],['Morgan','bold'],['Avery','curious'],['Drew','relaxed']];
  for(let i=0;i<10;i++){
    const npc=makePerson([0x34495e,0x8b4b3d,0x42634b,0x6a6388,0x9a7a45][i%5]);
    scene.remove(npc);cityWorldRoot.add(npc);npc.scale.setScalar(.82);
    npc.position.set(i%2===0?-8.5:8.5,.12,-5-Math.floor(i/2)*13);
    npc.userData.npcId='earth-city-resident-'+(i+1);npc.userData.npcName=residents[i][0];npc.userData.personality=residents[i][1];npc.userData.scheduleOffset=i%3;
    npc.userData.cityDirection=i%3===0?-1:1;npc.userData.citySpeed=.65+(i%4)*.12;cityPedestrians.push(npc);
  }
  const returnPad=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.55,.22,36),mat(0x17232d,.25,.8));returnPad.position.copy(cityReturnPoint);returnPad.position.y=.12;cityWorldRoot.add(returnPad);
  const returnRing=new THREE.Mesh(new THREE.TorusGeometry(1.28,.065,10,48),mat(0x55e9ff,.2,.5));returnRing.rotation.x=Math.PI/2;returnRing.position.set(cityReturnPoint.x,.27,cityReturnPoint.z);cityWorldRoot.add(returnRing);
  const returnTextCanvas=document.createElement('canvas');returnTextCanvas.width=512;returnTextCanvas.height=96;const returnCtx=returnTextCanvas.getContext('2d');returnCtx.fillStyle='#07131e';returnCtx.fillRect(0,0,512,96);returnCtx.fillStyle='#ffffff';returnCtx.font='bold 38px Arial';returnCtx.textAlign='center';returnCtx.textBaseline='middle';returnCtx.fillText('HOME BASE',256,48);
  const returnText=new THREE.Mesh(new THREE.PlaneGeometry(2.5,.48),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(returnTextCanvas),transparent:true,side:THREE.DoubleSide}));returnText.position.set(cityReturnPoint.x,2.5,cityReturnPoint.z);cityWorldRoot.add(returnText);
}
function enterEarthCity(){
  if(cityWorldMode)return;
  cityWorldMode=true;outside=true;skyBaseMode=false;missionActive=false;seated=false;layingDown=false;restingFurniture=null;attackHeld=false;
  controls.classList.remove('sky-mode');controls.classList.add('outside-mode');gameRoot.classList.add('mission-hud');
  homeBaseObjects.forEach(object=>object.visible=false);if(houseDog)houseDog.visible=false;
  scene.background=new THREE.Color(0x9bb9ca);scene.fog=new THREE.Fog(0x9bb9ca,65,190);
  buildEarthCity();player.position.set(9.2,.12,9.5);yaw=0;player.rotation.y=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='EXPLORE CITY';getUpBtn.style.display='none';
  objective.textContent='EARTH · CITY STREET  |  Walk the sidewalks, watch the traffic and explore the neighborhood.';
  toastMsg('ARRIVED ON EARTH · CITY DISTRICT');playSfx('travel');
}
function returnFromEarthCity(){
  if(!cityWorldMode)return;
  if(cityWorldRoot){scene.remove(cityWorldRoot);disposeObject3D(cityWorldRoot)}cityWorldRoot=null;cityCars=[];cityPedestrians=[];cityStreetLights=[];cityLightsNightState=null;
  cityWorldMode=false;outside=false;skyBaseMode=false;missionActive=false;homeBaseObjects.forEach(object=>object.visible=true);refreshHomeLevelUnlocks();
  controls.classList.remove('outside-mode','sky-mode');gameRoot.classList.remove('mission-hud');
  scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);
  player.position.set(0,0,-15.2);yaw=0;player.rotation.y=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='USE SECTOR TRANSPORTER';
  updateHud();updateRoomActionPrompt();objective.textContent='HOME BASE · Welcome back. Your transporter is ready for another destination.';
  toastMsg('RETURNED TO HOME BASE');playSfx('travel');if(partnerType&&playerLevel>=80)beginPartnerWelcome();else if(partnerType)toastMsg('PARTNER IS RESTING · LEVEL 80 UNLOCKS GREETINGS');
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
  if(houseDog.userData.legs){const l=houseDog.userData.legs;l[0].rotation.x=stride;l[1].rotation.x=-stride;l[2].rotation.x=-stride;l[3].rotation.x=stride;}
  if(houseDog.userData.tail)houseDog.userData.tail.rotation.z=Math.sin(houseDogClock*1.7)*.32;
  if(houseDog.userData.head)houseDog.userData.head.rotation.x=Math.sin(houseDogClock*.65)*.035;
}
function updateEarthCity(dt){
  if(!cityWorldMode)return;
  const hour=dayClockHours,night=hour<6.5||hour>=19.5,commute=hour>=7&&hour<10,evening=hour>=16&&hour<19;
  const blend=night?1:THREE.MathUtils.clamp((hour-17)/2.5,0,1)+THREE.MathUtils.clamp((6.5-hour)/2,0,1);
  cityBackgroundColor.copy(cityDayColor).lerp(cityNightColor,Math.min(1,blend));if(scene.background&&scene.background.isColor)scene.background.copy(cityBackgroundColor);else scene.background=cityBackgroundColor.clone();if(scene.fog)scene.fog.color.copy(cityBackgroundColor);if(cityLightsNightState!==night){cityStreetLights.forEach(light=>light.intensity=night?1.65:.12);cityLightsNightState=night;}
  for(const car of cityCars){const trafficFactor=commute||evening?1.22:hour>=11&&hour<15?.82:1;car.position.z+=car.userData.speed*trafficFactor*dt;if(car.userData.speed<0&&car.position.z<-132)car.position.z=12;if(car.userData.speed>0&&car.position.z>14)car.position.z=-132;}
  for(const npc of cityPedestrians){const offset=npc.userData.scheduleOffset||0,workHours=hour>=8+offset&&hour<17+offset,eveningWalk=hour>=17&&hour<21,active=workHours||eveningWalk||hour>=7&&hour<8;const pace=commute?1.25:evening?1.12:night?.28:1;npc.userData.citySpeed=(.55+offset*.1)*pace;if(active){npc.position.z+=npc.userData.cityDirection*npc.userData.citySpeed*dt;if(npc.position.z<-132){npc.position.z=10;npc.userData.cityDirection=1}else if(npc.position.z>12){npc.position.z=-132;npc.userData.cityDirection=-1}}npc.rotation.y=npc.userData.cityDirection>0?Math.PI:0;npc.userData.walkPhase=(npc.userData.walkPhase||0)+dt*(active?5:1.2);const stride=active?Math.sin(npc.userData.walkPhase)*.38:0;npc.userData.leftLeg.rotation.x=stride;npc.userData.rightLeg.rotation.x=-stride;npc.userData.leftArm.rotation.x=-stride*.58;npc.userData.rightArm.rotation.x=stride*.58;}
}
function updateCityActionPrompt(){
  if(!cityWorldMode)return;
  const nearReturn=player.position.distanceTo(cityReturnPoint)<3.2,npc=nearestCityNpc();
  setTextIfChanged(actionBtn,nearReturn?'RETURN TO HOME BASE':npc?'TALK TO '+npc.userData.npcName:'EXPLORE CITY');
  setTextIfChanged(objective,nearReturn?'HOME BASE TRANSPORTER · Step onto the pad and return home.':npc?'CITY RESIDENT · Talk to '+npc.userData.npcName+'. They can remember your conversations.':'EARTH · CITY STREET  |  Traffic, pedestrians and the neighborhood follow a daily rhythm.');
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
  skyDeckObjects.forEach(object=>{scene.remove(object);disposeObject3D(object)});skyDeckObjects=[];
  homeBaseObjects.forEach(object=>scene.remove(object));homeBaseObjects=[];
  jumpingToMission=false;skyBaseMode=false;missionActive=true;controls.classList.remove('sky-mode');controls.classList.add('outside-mode');
  scene.background=new THREE.Color(0xf0a06f);scene.fog=new THREE.Fog(0xd58b69,28,100);buildOutside();player.position.set(0,0,-1);yaw=0;
  actionBtn.style.display='inline-block';actionBtn.textContent='EXPLORE';objective.textContent='MISSION WORLD  ·  The ruined road stretches into the dark. Stay alert.';toastMsg('MISSION STARTED');
}
function updateSkyActionPrompt(){
  if(!skyBaseMode||jumpingToMission)return;const atEdge=player.position.z<-26.2;const nearEntrance=player.position.z>-19.2;setTextIfChanged(actionBtn,atEdge?'JUMP TO MISSION':(nearEntrance?'ENTER HOUSE':'WALK TO EDGE'));
  setTextIfChanged(objective,atEdge?'THE EDGE IS AHEAD  ·  Jump to launch your mission.':(nearEntrance?'OPEN ENTRANCE  ·  Walk forward to go back inside.':'SKY BASE  ·  Walk toward the open entrance to return home, or visit the glowing edge for missions.'));
}
function buildOutside(){
  scene.background=new THREE.Color(0xf0a06f);scene.fog=new THREE.Fog(0xd58b69,28,100);
  box(42,.5,100,new THREE.MeshStandardMaterial({color:0x56564b,roughness:.96}),0,-.3,-48);
  // Sun-warmed ruins and a hazy coastal sunset frame the road.
  for(let side of [-1,1]){
    for(let i=0;i<12;i++){let z=-8-i*5;let h=2.5+Math.sin(i*3)*1.2;box(1.8,h,2.4,mats.darkStone,side*(8+Math.random()*3),h/2,z);if(i%3===0)box(2.2,.3,2.7,mats.stone,side*9.5,h+.1,z)}
    for(let i=0;i<18;i++){let z=-6-i*4;const trunk=cylinder(.15,.28,3.5,mats.wood,side*(10+Math.random()*4),1.5,z,worldDetailSegments);trunk.rotation.z=(Math.random()-.5)*.3;const crown=sphere(1.7,new THREE.MeshStandardMaterial({color:0x17221d,roughness:.96}),trunk.position.x,3.4,z);crown.scale.set(1,1.4,1)}
  }
  const sunsetSun=sphere(5,new THREE.MeshBasicMaterial({color:0xffd19a}),-19,17,-62);sunsetSun.material.transparent=true;sunsetSun.material.opacity=.92;
  const haze=new THREE.Mesh(new THREE.PlaneGeometry(150,45),new THREE.MeshBasicMaterial({color:0xe89b75,transparent:true,opacity:.16,depthWrite:false}));haze.position.set(0,10,-78);scene.add(haze);
  const fire=new THREE.PointLight(0xffa36b,2.6,22);fire.position.set(3,3,-28);scene.add(fire);
  for(let i=0;i<7;i++){const torch=cylinder(.07,.1,2,mats.wood,(i%2?1:-1)*5,1,-15-i*7);sphere(.18,mats.flame,torch.position.x,2.1,torch.position.z)}
}

function buildCombatWorld(id){
 if(combatWorldRoot)scene.remove(combatWorldRoot);combatWorldRoot=new THREE.Group();scene.add(combatWorldRoot);const r=combatWorldRoot;
 if(id==='homebase_boss'){
  // Duplicate the complete home-base scene as a separate combat destination.
  // Clone only the home-base objects so the live home remains untouched.
  scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);
  homeBaseObjects.forEach(source=>{if(['Home Base Living World TV','Partner Futuristic Kitchen','TV Level Lock Plaque','Kitchen Level Lock Plaque'].includes(source.name))return;const copy=source.clone(true);copy.visible=true;r.add(copy)});
  combatReturnPoint.set(0,0,3.5);
  bossRoomBreached=false;
  // Countdown blast is deliberately confined to the centered entrance wall.
  const padMat=new THREE.MeshStandardMaterial({color:0x142631,metalness:.8,roughness:.3});
  const ringMat=new THREE.MeshStandardMaterial({color:0x57eaff,emissive:0x087f9d,emissiveIntensity:1.2,metalness:.55,roughness:.2});
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.75,.24,36),padMat);pad.position.set(0,.05,3.5);r.add(pad);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.38,.075,10,48),ringMat);ring.rotation.x=Math.PI/2;ring.position.set(0,.22,3.5);r.add(ring);
  const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#06121d';x.fillRect(0,0,512,128);x.fillStyle='#9af2ff';x.font='bold 40px Arial';x.textAlign='center';x.fillText('RETURN HOME',256,78);
  const label=new THREE.Mesh(new THREE.PlaneGeometry(3.5,.85),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));label.position.set(0,2.7,5.7);r.add(label);
  return;
 }
 const mat=(c,q=.85,mt=0,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:q,metalness:mt,emissive:e,emissiveIntensity:1});
 const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;r.add(o);return o};
 const ball=(rad,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(rad,14,10),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;r.add(o);return o};
 const wall=mat(0x303a43,.55,.75),glow=id==='mars'?mat(0xe77a3d,.4,.5,0x59200d):id==='neptune'?mat(0x72e8ff,.25,.4,0x167caa):mat(0xffc34e,.4,.5,0x6d3900);
 box(46,.7,132,id==='mars'?mat(0x8d3928):id==='neptune'?mat(0x9fcbdc,.7,.12):mat(0x4b5359,.95,.18),0,-.45,-55);
 box(.8,5,132,wall,-23,2,-55);box(.8,5,132,wall,23,2,-55);box(46,5,.8,wall,0,2,-121);
 if(id==='mars'){
  scene.background=new THREE.Color(0xc65d39);scene.fog=new THREE.Fog(0xa9472f,32,145);const sand=mat(0xb95636),rock=mat(0x542b27),lava=mat(0xff6a32,.4,.1,0xff3100);
  for(let i=0;i<22;i++){let side=i%2?1:-1,z=-5-Math.floor(i/2)*10,x=side*(10+(i%3)*2);ball(1.8,sand,x,-.2,z,1.8,.48,2.7);ball(.9,rock,x-side*1.2,.3,z-1.1,1.4,.8,1.1)}
  for(let i=0;i<5;i++){let x=(i%2?1:-1)*(7+(i%3)*3),z=-18-i*19;box(4,3.8,5,wall,x,1.9,z);box(4.3,.22,5,glow,x,3.85,z);box(.4,5,.4,wall,x,6,z);ball(.4,lava,x,8.7,z,.8,1.2,.8)}
  for(let i=0;i<5;i++)box(5,.2,1,lava,(i%2?1:-1)*4,.02,-24-i*19);
 }else if(id==='neptune'){
  scene.background=new THREE.Color(0x123b67);scene.fog=new THREE.Fog(0x397da4,22,115);const ice=mat(0xc5f3ff,.24,.18),deep=mat(0x397b9c,.28,.25),crystal=mat(0x66dfff,.18,.35,0x1b9dcc);
  for(let i=0;i<24;i++){let side=i%2?1:-1,z=-4-Math.floor(i/2)*9.5,x=side*(8+(i%4)*2);const spike=new THREE.Mesh(new THREE.ConeGeometry(.9,4+(i%4),worldDetailSegments),i%3===0?crystal:ice);spike.position.set(x,1.6,z);spike.castShadow=true;r.add(spike);box(3,.25,2,deep,x,-.1,z+2)}
  for(let i=0;i<7;i++){let x=(i%2?1:-1)*(5+(i%3)*4),z=-16-i*14;box(3.5,4.5,3.5,deep,x,2.25,z);box(3.7,.18,3.7,crystal,x,4.55,z);box(.16,4.2,.16,ice,x-1.4,2.1,z-1.4)}
  const aurora=new THREE.PointLight(0x51cfff,3.5,65);aurora.position.set(0,12,-45);r.add(aurora);
 }else{
  scene.background=new THREE.Color(0x202a35);scene.fog=new THREE.Fog(0x303943,35,135);const cargo=mat(0x80533a,.75,.45),lamp=mat(0xffdf9b,.3,.1,0xffb33b);
  box(45,.2,130,mat(0x596168,.95),0,-.05,-55);box(45,10,.5,wall,0,5,-120);box(.5,10,130,wall,-22.5,5,-55);box(.5,10,130,wall,22.5,5,-55);
  for(let side of [-1,1])for(let i=0;i<6;i++){let z=-8-i*17,x=side*(12+(i%2)*2);box(5,4.5,7,cargo,x,2.25,z);box(5.15,.18,7.15,glow,x,4.58,z);for(let k=0;k<4;k++)box(.12,4.1,.12,wall,x-2.1+k*1.4,2.25,z-3.56)}
  for(let z=-12;z>-115;z-=24){box(38,.18,.35,wall,0,9.2,z);for(let x of [-13,0,13])box(2.2,.12,1.1,lamp,x,8.95,z)}
  for(let i=0;i<7;i++)box(2.2,1.8,2.2,cargo,(i%2?1:-1)*(3+(i%3)),.9,-13-i*13);
 }
 const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.75,.24,36),mat(0x142631,.3,.8));pad.position.set(0,.05,3.5);r.add(pad);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.38,.075,10,48),mat(0x57eaff,.2,.55,0x087f9d));ring.rotation.x=Math.PI/2;ring.position.set(0,.22,3.5);r.add(ring);
 const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#06121d';x.fillRect(0,0,512,128);x.fillStyle='#9af2ff';x.font='bold 40px Arial';x.textAlign='center';x.fillText('RETURN HOME',256,78);
 const label=new THREE.Mesh(new THREE.PlaneGeometry(3.5,.85),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));label.position.set(0,2.7,5.7);r.add(label);
}
function enterCombatWorld(id){
 if(combatWorldMode)return;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null;partnerWelcomeActive=false;partnerHeart=null;partnerGreetingSprite=null}activeCombatWorld=id;combatWorldMode=true;if(id==='homebase_boss'){bossRoomCountdownUntil=performance.now()+60000;bossRoomBreached=false;if(bossRoomTimerEl){bossRoomTimerEl.style.display='block';bossRoomTimerEl.classList.remove('breach');bossRoomTimerEl.innerHTML='WALL BREACH IN <strong>01:00</strong>'}}else{bossRoomCountdownUntil=0;if(bossRoomTimerEl)bossRoomTimerEl.style.display='none'}cityWorldMode=false;outside=true;skyBaseMode=false;missionActive=true;seated=false;layingDown=false;restingFurniture=null;attackHeld=false;gameTime=0;health=maxHealth;ammo=maxAmmo;
 homeBaseObjects.forEach(o=>o.visible=false);if(houseDog)houseDog.visible=false;const walletHud=document.querySelector('.hudRight');if(walletHud&&phoneButton){phoneButton.querySelector('span:last-child').textContent='PHONE';phoneButton.setAttribute('aria-label','Open player phone');phoneButton.classList.add('combat-settings');walletHud.appendChild(phoneButton)}controls.classList.remove('sky-mode');controls.classList.add('outside-mode');gameRoot.classList.add('mission-hud');
 buildCombatWorld(id);runtimeSystems.worldStreaming.enter(id,combatWorldRoot);equippedCombatWeapon='assaultRifle';attackBtn.textContent='SHOOT';maxAmmo=combatWeaponStats.assaultRifle.ammo;ammo=maxAmmo;player.position.set(0,.12,4.5);yaw=0;player.rotation.y=0;applyCombatWeaponPose();actionBtn.style.display='inline-block';actionBtn.textContent='EXPLORE';getUpBtn.style.display='none';
 const name=id==='mars'?'MARS · RED DUNES':id==='neptune'?'NEPTUNE · FROZEN FRONTIER':id==='homebase_boss'?'BOSS 1 ROOM':'ABANDONED WAREHOUSE';objective.textContent=name+' | Clear enemy waves, collect rewards and find the glowing return pad.';toastMsg('DEPLOYED TO '+name);playSfx('travel');
}
function returnFromCombatWorld(){
 if(!combatWorldMode)return;bossRoomCountdownUntil=0;if(bossRoomTimerEl){bossRoomTimerEl.style.display='none';bossRoomTimerEl.classList.remove('breach')}if(combatWorldRoot){scene.remove(combatWorldRoot);if(activeCombatWorld==='homebase_boss'){const protectedMaterials=new Set(sharedSceneMaterials),protectedGeometries=new Set();homeBaseObjects.forEach(source=>source.traverse(object=>{if(object.geometry)protectedGeometries.add(object.geometry);if(object.material)for(const material of (Array.isArray(object.material)?object.material:[object.material]))protectedMaterials.add(material)}));disposeObject3D(combatWorldRoot,protectedMaterials,protectedGeometries)}else disposeObject3D(combatWorldRoot,new Set())}combatWorldRoot=null;runtimeSystems.worldStreaming.leave(activeCombatWorld);combatWorldMode=false;activeCombatWorld='';missionActive=false;outside=false;skyBaseMode=false;attackHeld=false;
 for(const e of enemies){scene.remove(e);disposeObject3D(e)}enemies.length=0;for(const p of projectiles){scene.remove(p.mesh);disposeObject3D(p.mesh,new Set())}projectiles.length=0;homeBaseObjects.forEach(o=>o.visible=true);refreshHomeLevelUnlocks();
 controls.classList.remove('outside-mode','sky-mode');gameRoot.classList.remove('mission-hud');if(phoneButton){phoneButton.classList.remove('combat-settings');phoneButton.querySelector('span:last-child').textContent='PHONE';phoneButton.setAttribute('aria-label','Open player phone');gameRoot.appendChild(phoneButton)}scene.background=new THREE.Color(0x83bfe4);scene.fog=new THREE.Fog(0x83bfe4,38,125);player.position.set(0,.12,-14.8);yaw=0;player.rotation.y=0;applyCombatWeaponPose();ammo=maxAmmo;actionBtn.style.display='inline-block';actionBtn.textContent='USE SECTOR TRANSPORTER';updateHud();updateRoomActionPrompt();objective.textContent='HOME BASE · Your combat destinations are ready at the transporter.';toastMsg('RETURNED TO HOME BASE');playSfx('travel');if(partnerType&&playerLevel>=80)beginPartnerWelcome();else if(partnerType)toastMsg('PARTNER IS RESTING · LEVEL 80 UNLOCKS GREETINGS');
}
function updateCombatActionPrompt(){if(!combatWorldMode)return;const near=player.position.distanceTo(combatReturnPoint)<3.2;setTextIfChanged(actionBtn,near?'RETURN TO HOME BASE':'EXPLORE / FIGHT');setTextIfChanged(objective,near?'HOME BASE TRANSPORTER · Step onto the glowing pad and return.':(activeCombatWorld==='mars'?'MARS · RED DUNES':activeCombatWorld==='neptune'?'NEPTUNE · FROZEN FRONTIER':activeCombatWorld==='homebase_boss'?'BOSS 1 ROOM':'ABANDONED WAREHOUSE')+' | Defeat enemies to earn RAM, money and XP. Return pad is near the entrance.');}

function spawnEnemy(big=false){const g=new THREE.Group();const material=new THREE.MeshStandardMaterial({color:big?0x512b2b:0x493b32,roughness:1});const body=new THREE.Mesh(new THREE.CapsuleGeometry(big? .52:.32,big? .8:.45,4,8),material);body.position.y=big?1.25:1;body.castShadow=true;g.add(body);const head=sphere(big? .3:.2,mats.skin,0,big?2.1:1.75,0);g.add(head);const eye=sphere(.055,new THREE.MeshBasicMaterial({color:0xe14b2e}),-.09,big?2.15:1.8,-.18);g.add(eye);const eye2=eye.clone();eye2.position.x=.09;g.add(eye2);scene.add(g);g.position.set((Math.random()-.5)*(activeCombatWorld==='homebase_boss'?8:12),0,activeCombatWorld==='homebase_boss'?-22-Math.random()*2:-28-Math.random()*12);g.userData={hp:big?5:2,big,speed:big?1.15:1.8};enemies.push(g)}
function shoot(){if(equippedCombatWeapon==='knife'){knifeStrike();return}if(ammo<=0){if(!reloadUntil){reloadUntil=performance.now()+1450;playSfx('reload')}return}ammo--;updateHud();playWeaponSfx(equippedCombatWeapon);const origin=player.position.clone().add(new THREE.Vector3(0,1.4,0));const direction=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));const spread=equippedCombatWeapon==='machineGun'?.032:equippedCombatWeapon==='pistol'?.006:.014;direction.x+=(Math.random()-.5)*spread;direction.z+=(Math.random()-.5)*spread;direction.normalize();const fast=equippedCombatWeapon==='pistol'?34:equippedCombatWeapon==='machineGun'?38:36;const mesh=new THREE.Mesh(new THREE.SphereGeometry(equippedCombatWeapon==='machineGun'?.055:.065,8,7),new THREE.MeshBasicMaterial({color:equippedCombatWeapon==='pistol'?0xffe7b2:0xffc86b}));mesh.position.copy(origin);scene.add(mesh);projectiles.push({mesh,velocity:direction.multiplyScalar(fast),life:1.65});const recoil=equippedCombatWeapon==='machineGun'?.026:equippedCombatWeapon==='pistol'?.018:.022;cameraPitch=THREE.MathUtils.clamp(cameraPitch+recoil,-.55,.55)}
function knifeStrike(){const fx=Math.sin(yaw),fz=-Math.cos(yaw);let hit=null,best=2.35;for(const enemy of enemies){const dx=enemy.position.x-player.position.x,dz=enemy.position.z-player.position.z,distance=Math.hypot(dx,dz);if(distance<best&&distance>0&&(fx*dx+fz*dz)/distance>.15){best=distance;hit=enemy}}if(hit){hit.userData.hp-=2;if(hit.userData.hp<=0){scene.remove(hit);disposeObject3D(hit);enemies.splice(enemies.indexOf(hit),1);kills++;coins+=10;ram+=5;scrap+=hit.userData.big?3:1;gainPlayerXp(25);toastMsg('KNIFE TAKEDOWN · +5 RAM · +$10')}else toastMsg('KNIFE HIT')}else toastMsg('KNIFE SWING');playUiTone(260);updateHud()}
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
  if(leveled){grantLevelUnlocks(playerLevel,false);toastMsg('LEVEL UP · LEVEL '+playerLevel);playSfx('reward');if(playerLevel===30)toastMsg('LEVEL 30 REACHED · DIRTBIKE WORKSHOP UNLOCKED')}
  refreshBikeUnlockSign();refreshHomeLevelUnlocks();
  const unlockGridNow=document.getElementById('unlockGrid');if(unlockGridNow&&!document.getElementById('unlocksView').hidden)renderUnlocks(activeUnlockCategory);
  if(leveled&&playerLevel===50)toastMsg('LEVEL 50 · PARTNER BED TIME UNLOCKED');
  if(leveled&&playerLevel===60)toastMsg('LEVEL 60 · TV + FUTURISTIC KITCHEN UNLOCKED');
  if(leveled&&playerLevel===80)toastMsg('LEVEL 80 · PARTNER HOME GREETINGS UNLOCKED');
  if(leveled&&playerLevel===100)toastMsg('LEVEL 100 · BLUUNBI HOVERBOARD UNLOCKED');
}
function updateHud(){
  // Developer test profile: RAM and cash remain unlimited, including after purchases/upgrades.
  coins=unlimitedCurrency;ram=unlimitedCurrency;
  const set=(id,value)=>{const el=document.getElementById(id);if(el)el.style.width=Math.max(0,Math.min(100,value))+'%'};
  set('healthFill',health/maxHealth*100);set('ammoFill',ammo/maxAmmo*100);
  const hp=document.getElementById('healthValue'),ap=document.getElementById('ammoValue');
  if(hp)hp.textContent=Math.ceil(health);if(ap)ap.textContent=equippedCombatWeapon==='knife'?'MELEE':ammo+'/'+maxAmmo;
  const money=document.getElementById('moneyValue'),ramEl=document.getElementById('ramValue');
  if(money)money.textContent='$'+coins.toLocaleString('en-US');if(ramEl)ramEl.textContent=ram.toLocaleString('en-US');
  if(stats)stats.textContent='LEVEL '+playerLevel+' · XP '+playerXp+'/100 · KILLS '+kills+' · MONEY $'+coins+' · RAM '+ram;
}
let seated=true,layingDown=false,restingFurniture=null;
function startGame(){
  if(started)return;
  const startButton=document.getElementById('startGameButton');
  try{
    if(!worldBuilt){buildHouse();worldBuilt=true;}
    grantLevelUnlocks(playerLevel,false);restoreUnlockedHomeItems();
    player.visible=true;
    // Begin seated at the permanent workstation chair, directly facing the three monitors.
    restingFurniture=restFurniture.find(item=>item.name==='Workstation Chair')||null;
    seated=Boolean(restingFurniture);layingDown=false;
    player.position.set(restingFurniture?.position.x??0,.12,restingFurniture?.position.z??6.0);
    player.rotation.set(0,0,0);yaw=0;
    started=true;
    gameRoot.classList.add('started');
    gameRoot.classList.remove('prestart','mission-hud');
    document.getElementById('startScreen').classList.add('hidden');
    controls.classList.remove('hidden');
    getUpBtn.style.display=seated?'inline-block':'none';
    actionBtn.style.display=seated?'none':'inline-block';
    updateRoomActionPrompt();
    objective.textContent='TEST ROOM · This room is your machine-testing space. Use the transporter to visit Player Home for regular gameplay.';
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
  // While seated, joystick/keyboard movement is ignored. Only the GET UP
  // action button is allowed to release the player from the chair.
  const v=seated?new THREE.Vector3():forward.clone().multiplyScalar(-moveY).add(right.multiplyScalar(moveX));
  const inputAmount=seated?0:Math.min(1,v.length());
  if(v.lengthSq()>1)v.normalize();
  const bikeBonus=bikeBuild.frame&&bikeBuild.engine&&bikeBuild.wheels?1.65:1;const speed=(combatWorldMode?4.4:3.2)*moveSpeedMultiplier*bikeBonus*(isHoverboarding?2.15:1);energy=maxEnergy;
  const previousX=player.position.x,previousZ=player.position.z;
  if(!seated){player.position.addScaledVector(v,speed*dt);if(dodgeVelocity.lengthSq()>.01){player.position.addScaledVector(dodgeVelocity,dt);dodgeVelocity.multiplyScalar(Math.exp(-dt*8.2))}else dodgeVelocity.set(0,0,0);dodgeTime=Math.max(0,dodgeTime-dt);if(dodgeTime<=0)dodgeWindGroup.visible=false}
  if(inputAmount>.12&&!isHoverboarding){sfxStepTimer-=dt;if(sfxStepTimer<=0){playSfx('footstep');sfxStepTimer=.39}}else sfxStepTimer=0;
  // Solid furniture collision in the starting room. Resolve axes separately
  // so the player can slide along the edges of the desk and bed.
  if(!outside&&!seated){
    const bodyRadius=.42;
    const solidFurniture=[
      {minX:-2.58,maxX:2.58,minZ:1.25,maxZ:3.08},
      // Bed frame and mattress footprint.
      {minX:-3.7,maxX:-.7,minZ:12.35,maxZ:16.35},
      // Wardrobe cabinet, including its side panels and projecting frame.
      {minX:.75,maxX:4.55,minZ:14.75,maxZ:16.65},
      // The transporter pad remains walkable so players can step onto it.
      // The shooting-range gate blocks the full entrance until Level 80.
      ...(!shootingRangeUnlocked?[{minX:15.75,maxX:16.55,minZ:6,maxZ:14}]:[]),

      // Shooting-range corridor side walls and far target wall.
      {minX:16,maxX:30,minZ:5.55,maxZ:6.45},
      {minX:16,maxX:30,minZ:13.55,maxZ:14.45},
      {minX:29.55,maxX:30.45,minZ:6,maxZ:14}
    ];
    for(const obstacle of solidFurniture){
      const inside=(x,z)=>x>obstacle.minX-bodyRadius&&x<obstacle.maxX+bodyRadius&&z>obstacle.minZ-bodyRadius&&z<obstacle.maxZ+bodyRadius;
      if(inside(player.position.x,previousZ))player.position.x=previousX;
      if(inside(player.position.x,player.position.z))player.position.z=previousZ;
    }
  }
  // Combat-world perimeter and wall collision. Boss 1's front wall opens only after the blast.
  if(combatWorldMode&&!seated){
    if(activeCombatWorld==='homebase_boss'){
      player.position.x=THREE.MathUtils.clamp(player.position.x,-15.2,15.2);
      player.position.z=THREE.MathUtils.clamp(player.position.z,-17.55,17.2);
      if(!bossRoomBreached&&player.position.z<-17.35)player.position.z=previousZ;
      else if(bossRoomBreached&&player.position.z<-17.35&&Math.abs(player.position.x)>5.15)player.position.z=previousZ;
    }else{
      player.position.x=THREE.MathUtils.clamp(player.position.x,-21.7,21.7);
      player.position.z=THREE.MathUtils.clamp(player.position.z,-119.5,12.5);
    }
  }else if(!outside&&!seated){
    player.position.x=THREE.MathUtils.clamp(player.position.x,-15.2,15.2);
    player.position.z=Math.min(player.position.z,17.1);
    // Preserve the centered home entrance so the player can still walk outside.
    if(player.position.z<-17.1&&Math.abs(player.position.x)>5.15)player.position.z=previousZ;
  }
  // Keep the camera behind the character and make the entire character face
  // exactly where the camera is aimed, whether standing or seated. This turns
  // the torso, glasses, eyes and head together toward doors and other targets.
  const angleDiff=Math.atan2(Math.sin(yaw-player.rotation.y),Math.cos(yaw-player.rotation.y));
  const turnAmount=Math.min(1,Math.abs(angleDiff)*2.2);
  player.rotation.y+=angleDiff*Math.min(1,dt*24);
  // Keep the seat and its base directly aligned with the seated character's turn.
  
  if(skyBaseMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-10.5,10.5);player.position.z=THREE.MathUtils.clamp(player.position.z,-27.4,-7.8)}else if(playerHomeMode){player.position.x=THREE.MathUtils.clamp(player.position.x,-26,26);player.position.z=THREE.MathUtils.clamp(player.position.z,-26,26)}else if(!outside){player.position.x=THREE.MathUtils.clamp(player.position.x,-15.25,29.15);player.position.z=THREE.MathUtils.clamp(player.position.z,-17.25,17.25)}else{player.position.z=Math.min(5,player.position.z+0);if(player.position.z<-65)player.position.z=-65}
  const rig=player.userData;
  if(rig.headPivot){const headPitchTarget=THREE.MathUtils.clamp(cameraPitch*.42,-.24,.24);rig.headPivot.rotation.x+=(headPitchTarget-rig.headPivot.rotation.x)*Math.min(1,dt*9);}
  if(seated){
    setSeatedPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;}
    player.position.y=.12;
  }else if(layingDown){
    setLyingPose();
    if(restingFurniture){player.position.x=restingFurniture.position.x;player.position.z=restingFurniture.position.z;player.rotation.y=restingFurniture.rotation;}
    player.position.y=1.16;player.position.x=restingFurniture.position.x-.58;player.position.z=restingFurniture.position.z-1.0;
  }else if(isHoverboarding&&inputAmount>.04){
    // Balanced hoverboard stance: knees flex slightly and arms stabilize while gliding.
    hoverboardBob+=dt*9;rig.leftLeg.rotation.x=.28+Math.sin(hoverboardBob)*.035;rig.rightLeg.rotation.x=.28-Math.sin(hoverboardBob)*.035;
    rig.leftArm.rotation.x=-.12;rig.rightArm.rotation.x=-.12;rig.leftArm.rotation.z=.16;rig.rightArm.rotation.z=-.16;
    player.rotation.x+=(moveY*.025-player.rotation.x)*Math.min(1,dt*6);player.rotation.z+=(-moveX*.09-player.rotation.z)*Math.min(1,dt*7);
    player.position.y=.12+Math.sin(hoverboardBob)*.025;hoverboardRig.position.y=.055+Math.sin(hoverboardBob*1.5)*.025;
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
  // A fast lateral sling keeps the torso upright; limbs counter-swing while a wind burst wraps around the movement.
  if(!seated&&dodgeTime>0){const progress=1-dodgeTime/dodgeDuration;const blend=Math.sin(Math.PI*THREE.MathUtils.clamp(progress,0,1));const side=dodgeSide;rig.leftLeg.rotation.z+=-side*.22*blend;rig.rightLeg.rotation.z+=side*.16*blend;rig.leftLeg.rotation.x+=-.58*blend;rig.rightLeg.rotation.x+=.48*blend;rig.leftArm.rotation.z+=side*.16*blend;rig.rightArm.rotation.z-=side*.16*blend;rig.leftArm.rotation.x-=.12*blend;rig.rightArm.rotation.x-=.12*blend;player.position.y+=.035*blend;dodgeWindGroup.visible=true;dodgeWindGroup.rotation.y=side*.22*blend;dodgeWindGroup.rotation.z=-side*.18*blend;dodgeWindGroup.scale.set(1+blend*.35,1+blend*.12,1+blend*.75);dodgeWindMaterial.opacity=.18+blend*.62;dodgeWindAccent.opacity=.12+blend*.5;}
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
function updateEnemies(dt){if(!missionActive)return;if(activeCombatWorld==='homebase_boss'&&!bossRoomBreached)return;if(gameTime>4&&enemies.length<8&&Math.random()<dt*.35)spawnEnemy(kills%5===4);for(let i=enemies.length-1;i>=0;i--){const e=enemies[i],dx=player.position.x-e.position.x,dz=player.position.z-e.position.z,dist=Math.hypot(dx,dz);if(dist>1.45){e.position.x+=dx/dist*e.userData.speed*dt;e.position.z+=dz/dist*e.userData.speed*dt}else{const previousHealth=Math.ceil(health);health-=dt*5;if(Math.ceil(health)!==previousHealth)updateHud();if(health<=0){health=maxHealth;kills=Math.max(0,kills-1);e.position.z-=5;updateHud();toastMsg('YOU RECOVERED')}}e.lookAt(player.position.x,0,player.position.z);if(e.position.z>player.position.z+13){scene.remove(e);disposeObject3D(e);enemies.splice(i,1)}}}
function updateShots(dt){for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;let hit=false;for(let j=enemies.length-1;j>=0;j--){const e=enemies[j],dx=p.mesh.position.x-e.position.x,dy=p.mesh.position.y-(e.position.y+1),dz=p.mesh.position.z-e.position.z;if(dx*dx+dy*dy+dz*dz<.7225){e.userData.hp--;hit=true;if(e.userData.hp<=0){scene.remove(e);disposeObject3D(e);enemies.splice(j,1);kills++;coins+=10;ram+=5;scrap+=e.userData.big?3:1;gainPlayerXp(25);updateHud();toastMsg('+'+(e.userData.big?3:1)+' SCRAP · +5 RAM · +$10 · +25 XP')}break}}if(hit||p.life<=0){scene.remove(p.mesh);disposeObject3D(p.mesh,new Set());projectiles.splice(i,1)}}}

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
#desktopContent{font-size:14px;line-height:1.5;color:#d1dcdf;max-height:calc(84vh - 132px);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding-right:5px}
#desktopPanel{display:flex;flex-direction:column;min-height:0;max-height:calc(100dvh - 24px);overflow:hidden}
#desktopTop,#desktopTabs{flex:0 0 auto}
#desktopContent{flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;scrollbar-gutter:stable}
#desktopContent *{touch-action:pan-y}
#desktopContent button,#desktopContent input{touch-action:manipulation}
@media(max-height:560px){#desktopUI{padding:6px}#desktopPanel{max-height:calc(100dvh - 12px);padding:12px}#desktopContent{min-height:0}}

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
{name:'Field Jacket',price:35,description:'A rugged outfit for the road.',category:'Gear',machine:'gear',level:1,machineLevel:1},
{name:'Explorer Boots',price:25,description:'Built for long journeys.',category:'Gear',machine:'gear',level:13,machineLevel:1},
{name:'Silver Emblem',price:50,description:'A new look for your gear.',category:'Gear',machine:'gear',level:26,machineLevel:2},
{name:'Luxury Gaming Chair',price:120,description:'A premium padded chair for your setup.',category:'Chairs',kind:'chair',machine:'home',level:38,machineLevel:3},
{name:'Red Racing Chair',price:95,description:'A bold racing-style seat.',category:'Chairs',kind:'chair',machine:'home',level:51,machineLevel:4},
{name:'Gold Executive Chair',price:160,description:'A high-end executive chair.',category:'Chairs',kind:'chair',machine:'home',level:63,machineLevel:5},
{name:'Modern Sofa',price:140,description:'A comfortable sofa for your home base.',category:'Furniture',kind:'sofa',machine:'home',level:76,machineLevel:6},
{name:'Coffee Table',price:65,description:'A stylish table for your room.',category:'Furniture',kind:'table',machine:'home',level:88,machineLevel:6},
{name:'Designer Floor Lamp',price:55,description:'Warm lighting for your space.',category:'Furniture',kind:'lamp',machine:'home',level:101,machineLevel:7},
{name:'Indoor Plant',price:40,description:'Add a little greenery to the room.',category:'Furniture',kind:'plant',machine:'home',level:114,machineLevel:8},
{name:'Friendly Dog',price:180,description:'A loyal companion for your base.',category:'Pets',kind:'dog',machine:'pet',level:126,machineLevel:9},
{name:'Playful Cat',price:150,description:'A curious companion for your room.',category:'Pets',kind:'cat',machine:'pet',level:139,machineLevel:10},
{name:'Pet Rabbit',price:110,description:'A small, fluffy friend for your room.',category:'Pets',kind:'rabbit',machine:'pet',level:151,machineLevel:11},
{name:'Cozy Bedroom Bed',price:190,description:'A comfortable bed you can lie down on.',category:'Furniture',kind:'bed',machine:'home',level:165,machineLevel:11}
];
let shopCategory='All';
const stationLevels={weapon:DEVELOPER_TEST_MODE?DEVELOPER_TEST_MACHINE_LEVEL:0,gear:DEVELOPER_TEST_MODE?DEVELOPER_TEST_MACHINE_LEVEL:0,pet:DEVELOPER_TEST_MODE?DEVELOPER_TEST_MACHINE_LEVEL:0,home:DEVELOPER_TEST_MODE?DEVELOPER_TEST_MACHINE_LEVEL:0};
const weaponBlueprints=[
 {family:'PISTOL',name:'Glock 19',level:5,ram:100,type:'pistol'},
 {family:'PISTOL',name:'Glock 17',level:7,ram:175,type:'pistol'},
 {family:'PISTOL',name:'Desert Eagle',level:9,ram:250,type:'pistol'},
 {family:'PISTOL',name:'Beretta 92',level:12,ram:350,type:'pistol'},
 {family:'PISTOL',name:'1911',level:16,ram:500,type:'pistol'},
 {family:'MACHINE GUN',name:'Mini MAC',level:10,ram:600,type:'machine'},
 {family:'MACHINE GUN',name:'MAC-10',level:15,ram:800,type:'machine'},
 {family:'MACHINE GUN',name:'MP5',level:20,ram:1000,type:'machine'},
 {family:'MACHINE GUN',name:'Uzi',level:25,ram:1250,type:'machine'},
 {family:'MACHINE GUN',name:'Vector',level:29,ram:1500,type:'machine'},
 {family:'AUTOMATIC',name:'AK-47',level:30,ram:1800,type:'automatic'},
 {family:'AUTOMATIC',name:'M4A1',level:38,ram:2200,type:'automatic'},
 {family:'AUTOMATIC',name:'AK-74',level:46,ram:2600,type:'automatic'},
 {family:'AUTOMATIC',name:'SCAR-L',level:54,ram:3000,type:'automatic'},
 {family:'AUTOMATIC',name:'FAMAS',level:59,ram:3500,type:'automatic'},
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
 pet:{title:'COMPANION POD',subtitle:'Train your companion and improve its abilities.',label:'Companion training',cost:50,levelKey:'pet',detail:'Each upgrade improves your pet companion.'},home:{title:'HOME FABRICATOR',subtitle:'Unlock furniture, decorations and personal-home equipment.',label:'Build catalogue',cost:55,levelKey:'home',detail:'Each upgrade unlocks higher-tier home items.'}
};
function placePurchasedItem(item){
if(!item.kind)return;
if(playerHomeMode){const g=createPurchasedItemObject(item);playerHomeRoot.add(g);beginPlayerHomePlacement(g);toastMsg('BUILD MODE · ITEM FOLLOWS YOU · TAP CLEAR GROUND TO PLACE');return g;}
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
function playWeaponSfx(weapon='assaultRifle'){if(audioVolume<=0)return;try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const ctx=audioContext,now=ctx.currentTime;const profiles={assaultRifle:{low:78,high:1450,duration:.105,volume:.22},machineGun:{low:112,high:2100,duration:.072,volume:.18},pistol:{low:132,high:1750,duration:.095,volume:.2}};const p=profiles[weapon]||profiles.assaultRifle;const length=Math.max(1,Math.floor(ctx.sampleRate*p.duration));const buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++){const fade=1-i/length;data[i]=(Math.random()*2-1)*fade*fade}const noise=ctx.createBufferSource();noise.buffer=buffer;const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.setValueAtTime(p.high,now);filter.Q.value=.72;const noiseGain=ctx.createGain();noiseGain.gain.setValueAtTime(p.volume*audioVolume,now);noiseGain.gain.exponentialRampToValueAtTime(.001,now+p.duration);noise.connect(filter);filter.connect(noiseGain);noiseGain.connect(ctx.destination);noise.start(now);noise.stop(now+p.duration);const body=ctx.createOscillator(),bodyGain=ctx.createGain();body.type='triangle';body.frequency.setValueAtTime(p.low,now);body.frequency.exponentialRampToValueAtTime(Math.max(38,p.low*.48),now+.085);bodyGain.gain.setValueAtTime(.13*audioVolume,now);bodyGain.gain.exponentialRampToValueAtTime(.001,now+.09);body.connect(bodyGain);bodyGain.connect(ctx.destination);body.start(now);body.stop(now+.1)}catch(_){}}
function playSfx(kind='interact'){
  if(audioVolume<=0)return;
  try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const now=audioContext.currentTime;
    const presets={footstep:[105,.045,'triangle',.018],dodge:[185,.16,'sawtooth',.035],reload:[720,.055,'square',.025],interact:[540,.11,'sine',.045],reward:[880,.22,'sine',.055],travel:[310,.34,'sawtooth',.035],menu:[620,.075,'triangle',.025]};
    const [frequency,duration,wave,volume]=presets[kind]||presets.interact;const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=wave;osc.frequency.setValueAtTime(frequency,now);if(kind==='travel')osc.frequency.exponentialRampToValueAtTime(920,now+duration);if(kind==='reward')osc.frequency.exponentialRampToValueAtTime(1320,now+duration);gain.gain.setValueAtTime(volume*audioVolume,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+duration+.015);
  }catch(_){}
}
function syncMenuScrollState(){const open=!!(phonePanel?.classList.contains('open')||worldSelector?.classList.contains('open')||desktop?.classList.contains('open'));gameRoot.classList.toggle('menu-scroll-open',open)}
function openWorldSelector(){if(worldSelector){worldSelector.classList.add('open');syncMenuScrollState();playSfx('menu')}}
function closeWorldSelector(){if(worldSelector)worldSelector.classList.remove('open');syncMenuScrollState();playSfx('menu')}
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
function spawnPartnerOnBed(standing=false){
 if(partnerFigure||!partnerType)return;
 const g=new THREE.Group();
 const outfit=new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x9b5a9c:0x3d7198,roughness:.8}),skinMat=new THREE.MeshStandardMaterial({color:0xb98263,roughness:.9}),hairMat=new THREE.MeshStandardMaterial({color:partnerType==='girlfriend'?0x30201d:0x211a17,roughness:.9});
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.55,5,10),outfit);torso.position.y=standing?1.02:.08;if(!standing)torso.rotation.z=Math.PI/2;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.2,14,12),skinMat);head.position.set(0,standing?1.82:.16,0);if(!standing)head.position.set(-.53,.16,-.02);g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.21,12,10),hairMat);hair.position.set(0,standing?1.94:.28,.025);if(!standing)hair.position.set(-.57,.28,.02);g.add(hair);
 if(standing){for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.42,4,8),outfit);arm.position.set(side*.37,1.12,0);arm.rotation.z=side*.12;g.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.48,4,8),new THREE.MeshStandardMaterial({color:0x252b35,roughness:.9}));leg.position.set(side*.13,.42,0);g.add(leg)}g.position.set(5.15,0,5.8)}else{g.position.set(5.15,.94,5.8);g.rotation.y=Math.PI/2}
 scene.add(g);partnerFigure=g;
}
function beginPartnerWelcome(){if(!partnerType||!partnerFigure&&outside)return;if(partnerFigure)scene.remove(partnerFigure);partnerFigure=null;partnerWelcomeActive=true;partnerWelcomeDone=false;partnerHeart=null;partnerGreetingSprite=null;spawnPartnerOnBed(true);partnerFigure.position.set(2.4,0,-14.8);partnerFigure.userData.welcomeMode=true;partnerFigure.userData.walkPhase=0;partnerFigure.userData.target=new THREE.Vector3(player.position.x,0,player.position.z);toastMsg((partnerType==='girlfriend'?'SHE':'HE')+' IS COMING TO GREET YOU');}
function makePartnerGreeting(){if(!partnerFigure)return;const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#111827';ctx.strokeStyle='#ff9bc9';ctx.lineWidth=7;ctx.beginPath();ctx.roundRect(8,8,496,112,24);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('HOW WAS YOUR TRIP?',256,66);const texture=new THREE.CanvasTexture(canvas);partnerGreetingSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));partnerGreetingSprite.scale.set(3.1,.78,1);partnerGreetingSprite.position.set(0,2.65,0);partnerFigure.add(partnerGreetingSprite);}
function makePartnerHeart(){if(!partnerFigure)return;const shape=new THREE.Shape();shape.moveTo(0,-.18);shape.bezierCurveTo(-.55,.22,-.55,.68,0,.58);shape.bezierCurveTo(.55,.68,.55,.22,0,-.18);const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color:0xff4f91,side:THREE.DoubleSide,transparent:true,opacity:1,depthWrite:false}));mesh.position.set(0,2.2,-.25);mesh.scale.set(.62,.62,.62);partnerFigure.add(mesh);partnerHeart=mesh;partnerHeart.userData.life=1.7;}
function updatePartnerWelcome(dt){if(!partnerWelcomeActive||!partnerFigure)return;if(!partnerWelcomeDone){const target=player.position.clone();target.y=0;const delta=target.sub(partnerFigure.position);delta.y=0;const distance=delta.length();if(distance>.58){delta.normalize();partnerFigure.position.addScaledVector(delta,Math.min(distance-.5,2.2*dt));partnerFigure.rotation.y=Math.atan2(delta.x,delta.z);partnerFigure.userData.walkPhase=(partnerFigure.userData.walkPhase||0)+dt*10;partnerFigure.position.y=Math.abs(Math.sin(partnerFigure.userData.walkPhase))*.055;}else{partnerWelcomeDone=true;partnerFigure.position.y=0;partnerFigure.lookAt(player.position.x,0,player.position.z);makePartnerGreeting();makePartnerHeart();relationshipPoints=Math.min(120,relationshipPoints+1);relationshipLevel=relationshipPoints;health=Math.min(maxHealth,health+20);saveRelationship();updateHud();toastMsg('WELCOME HOME · +20 HEALTH · LOVE LEVEL '+relationshipLevel+'/120');playSfx('reward');}}if(partnerHeart){partnerHeart.userData.life-=dt;partnerHeart.position.y+=dt*.55;partnerHeart.material.opacity=Math.max(0,partnerHeart.userData.life/1.7);partnerHeart.scale.multiplyScalar(1+dt*.22);if(partnerHeart.userData.life<=0){partnerFigure.remove(partnerHeart);partnerHeart.geometry.dispose();partnerHeart.material.dispose();partnerHeart=null;}}}
function showDesktop(tab){
  desktopTab=tab;desktop.classList.add('open');syncMenuScrollState();desktop.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',Number(b.dataset.tab)===tab));
  const names=['SHOP','MY UNIVERSE','SETTINGS'];desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / '+names[tab];
  if(tab===0){
    const categories=['All','Chairs','Furniture','Pets','Gear'];
    const visible=shopCatalog.filter(it=>(shopCategory==='All'||it.category===shopCategory));
    desktopContent.innerHTML='<div class="desktopRow"><strong>HOME & GEAR SHOP</strong><span>MONEY: '+coins+'</span></div><p>Buy chairs, furniture, pets and gear for your home base.</p><div id="shopCategories" class="desktopTabs">'+categories.map(cat=>'<button data-category="'+cat+'" class="'+(shopCategory===cat?'active':'')+'">'+cat+'</button>').join('')+'</div>'+visible.map(it=>{const machineLevel=stationLevels[it.machine]||0;const unlocked=playerLevel>=it.level&&machineLevel>=it.machineLevel;const lockReason=playerLevel<it.level?'PLAYER LEVEL '+it.level+' REQUIRED':it.machine.toUpperCase()+' MACHINE LEVEL '+it.machineLevel+' REQUIRED';return '<div class="desktopCard"><div class="desktopRow"><div><strong>'+it.name+'</strong><div>'+it.description+'</div><div class="desktopHint">'+it.category+' · PLAYER LVL '+it.level+' · '+it.machine.toUpperCase()+' LVL '+it.machineLevel+'</div></div><button class="desktopAction" data-buy="'+shopCatalog.indexOf(it)+'" '+(ownedItems.includes(it.name)||!unlocked?'disabled':'')+'>'+(ownedItems.includes(it.name)?'OWNED':!unlocked?'LOCKED · '+lockReason:'BUY · '+it.price+' MONEY')+'</button></div></div>'}).join('')+'<div class="desktopHint">Furniture and pets appear in your home base after purchase. Your owned items are listed in MY UNIVERSE.</div>';
    desktopContent.querySelectorAll('[data-category]').forEach(btn=>btn.addEventListener('click',()=>{shopCategory=btn.dataset.category;showDesktop(0)}));
    desktopContent.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const it=shopCatalog[Number(btn.dataset.buy)];if(playerLevel<it.level||(stationLevels[it.machine]||0)<it.machineLevel){toastMsg('LOCKED · REACH PLAYER LEVEL '+it.level+' AND UPGRADE THE '+it.machine.toUpperCase()+' MACHINE TO LEVEL '+it.machineLevel);playUiTone(180);return}if(coins<it.price){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=it.price;ownedItems.push(it.name);placePurchasedItem(it);saveUnlockInventory();updateHud();playUiTone(720);playSfx('reward');showDesktop(0)}));
  }else if(tab===1){
const rc=100*homeLevel,mc=250*homeLevel,rel=partnerType?(relationshipPoints>=120?'LOVE LEVEL MAXED · 120/120':'Love support · '+relationshipPoints+'/120'):'Choose a partner to begin building a relationship.';
desktopContent.innerHTML='<div class="desktopCard"><strong>PLAYER DEVELOPMENT</strong><p>Track your character growth and home-base progress.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>LEVEL XP</span><strong>'+playerXp+'/100</strong></div><div class="desktopRow"><span>Enemies defeated</span><strong>'+kills+'</strong></div><div class="desktopRow"><span>Money</span><strong>$'+coins+'</strong></div><div class="desktopRow"><span>RAM collected</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>Collection items</span><strong>'+ownedItems.length+'</strong></div></div><div class="desktopCard"><strong>HOME LEVEL '+homeLevel+'</strong><p>Upgrade your home to unlock a more luxurious lifestyle and future rooms.</p><div class="desktopRow"><span>Upgrade cost</span><strong>'+rc+' RAM + $'+mc+'</strong></div><button class="desktopAction" id="upgradeHome">UPGRADE HOME</button></div><div class="desktopCard"><strong>RELATIONSHIPS</strong><p>Build an adult relationship through quality time at home. At 100 relationship points, your partner can relax with you on your bed.</p><p><strong>'+rel+'</strong></p>'+(partnerType?'<div class="desktopRow"><span>Love support level</span><strong>'+relationshipPoints+'/120</strong></div><button class="desktopAction" id="qualityTime">SPEND QUALITY TIME · +10 POINTS</button>':'<button class="desktopAction" id="chooseGirlfriend">MEET A GIRLFRIEND</button><button class="desktopAction" id="chooseBoyfriend">MEET A BOYFRIEND</button>')+'</div><div class="desktopCard"><strong>YOUR COLLECTION</strong><p>'+(ownedItems.length?ownedItems.join(' · '):'Your collection is empty. Visit the Shop to get started.')+'</p></div>';
desktopContent.querySelector('#upgradeHome').addEventListener('click',()=>{if(ram<rc||coins<mc){toastMsg('NOT ENOUGH RAM OR MONEY');return}ram-=rc;coins-=mc;homeLevel++;updateHud();playUiTone(760);showDesktop(1);toastMsg('HOME UPGRADED TO LEVEL '+homeLevel)});
const gf=desktopContent.querySelector('#chooseGirlfriend'),bf=desktopContent.querySelector('#chooseBoyfriend');
if(gf)gf.addEventListener('click',()=>{partnerType='girlfriend';relationshipPoints=10;relationshipLevel=10;saveRelationship();refreshHomeLevelUnlocks();showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
if(bf)bf.addEventListener('click',()=>{partnerType='boyfriend';relationshipPoints=10;relationshipLevel=10;saveRelationship();refreshHomeLevelUnlocks();showDesktop(1);toastMsg('YOU STARTED A NEW RELATIONSHIP')});
const qt=desktopContent.querySelector('#qualityTime');if(qt)qt.addEventListener('click',()=>{relationshipPoints=Math.min(120,relationshipPoints+10);relationshipLevel=relationshipPoints;saveRelationship();showDesktop(1);toastMsg(relationshipPoints>=120?'LOVE SUPPORT MAXED · LEVEL 120':'LOVE SUPPORT +10')});

  }else{
    desktopContent.innerHTML='<div class="desktopCard"><strong>CONTROLS</strong><p>Move with the left joystick. Drag the open game view to rotate the camera. On a computer, use WASD or the arrow keys. Hold ATTACK to fight.</p><label for="sensitivityRange">Camera sensitivity <strong id="sensitivityValue">'+Math.round(cameraSensitivity*100)+'%</strong></label><input id="sensitivityRange" type="range" min="40" max="180" value="'+Math.round(cameraSensitivity*100)+'"></div><div class="desktopCard"><strong>AUDIO</strong><label for="audioRange">Interface sound volume <strong id="audioValue">'+Math.round(audioVolume*100)+'%</strong></label><input id="audioRange" type="range" min="0" max="100" value="'+Math.round(audioVolume*100)+'"><p class="desktopHint">Controls the desktop interface sounds. Game music and environmental audio can be added separately.</p></div><div class="desktopCard"><strong>MOVEMENT</strong><label for="speedRange">Movement speed <strong id="speedValue">'+moveSpeedMultiplier.toFixed(1)+'×</strong></label><input id="speedRange" type="range" min="50" max="1000" value="'+Math.round(moveSpeedMultiplier*100)+'"></div>';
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

  if(kind==='droneBuilder'){
    desktop.querySelector('#desktopTitle').textContent='BLUUNBI ROOM / DRONE BUILDER';
    desktopContent.innerHTML='<div class="desktopCard"><strong>DRONE FABRICATION BAY ONLINE</strong><p>Design personal drones that can accompany you beyond the home base. This station is installed and interactive; drone assembly and deployment are the next gameplay system to build.</p><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div><div class="desktopRow"><span>BUILDER STATUS</span><strong>ONLINE</strong></div></div><div class="desktopCard"><strong>DRONE BLUEPRINTS</strong><div class="desktopRow"><span>SCOUT DRONE</span><strong>RECON</strong></div><p>Follows the player and scans nearby areas for useful items and threats.</p><div class="desktopRow"><span>SUPPORT DRONE</span><strong>ASSIST</strong></div><p>Provides support and helps maintain the player between encounters.</p><div class="desktopRow"><span>COMBAT DRONE</span><strong>DEFENSE</strong></div><p>Follows the player into combat worlds and assists during battles.</p></div><div class="desktopHint">Blueprints are previews only for now. No RAM is charged and no drone is spawned until the crafting and companion systems are implemented.</div>';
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
    const weaponRender=(weapon)=>{
      const family=weapon.family, pistol=family==='PISTOL', compact=family==='MACHINE GUN', launcher=family==='BAZOOKA';
      const body=launcher
        ? '<path d="M48 43H260V68H48Z"/><path d="M252 35L298 55L252 76Z"/><path d="M70 42V31H232V42Z"/><path d="M88 68L76 91H103L118 68Z"/><path d="M151 68V88H174V68Z"/>'
        : pistol
        ? '<path d="M55 43H215L235 56H173L164 75H143L148 56H55Z"/><path d="M145 74L153 111H184L177 74Z"/><path d="M74 43V32H174V43Z"/>'
        : compact
        ? '<path d="M35 43H257V67H35Z"/><path d="M250 39H294V62H250Z"/><path d="M90 65L78 103H108L124 65Z"/><path d="M150 65V91H172V65Z"/><path d="M43 42L18 30V55H43Z"/>'
        : '<path d="M25 43H238L270 54H300V67H258L235 77H25Z"/><path d="M77 42V29H151V42Z"/><path d="M112 75L98 111H130L146 75Z"/><path d="M174 75V96H197V75Z"/><path d="M35 42L12 32V56H35Z"/>';
      const detail=pistol?'<path d="M82 38H184M112 48H206M153 56L159 69M162 82L169 102M184 39V47"/>':'<path d="M52 39H231M72 33H210M83 48H220M103 57H238M135 28V38M188 28V38M226 44V60M58 48V62M92 77L85 96M165 78V91"/>';
      return '<svg class="weaponRender" viewBox="0 0 320 120" role="img" aria-label="'+weapon.name+' futuristic weapon render"><defs><linearGradient id="gunMetal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e5f2f7"/><stop offset=".25" stop-color="#607987"/><stop offset=".58" stop-color="#263744"/><stop offset="1" stop-color="#101923"/></linearGradient><linearGradient id="gunGlow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a5fbff"/><stop offset="1" stop-color="#20a9e9"/></linearGradient></defs><ellipse cx="160" cy="105" rx="132" ry="7" fill="#1bbde9" opacity=".16"/><g stroke="#07121b" stroke-width="3" stroke-linejoin="round"><g fill="url(#gunMetal)">'+body+'</g><path d="M40 38H'+(pistol?'198':'240')+'" stroke="#c9e8f1" stroke-width="5"/><path d="M'+(pistol?'85':'42')+' 49H'+(pistol?'207':'278')+'" stroke="#101923" stroke-width="5"/><path d="M'+(pistol?'154':'112')+' 77l8 25h12l-7-25" fill="#17232d"/><path d="M'+(pistol?'80':'65')+' 36h'+(pistol?'75':'165')+'" stroke="url(#gunGlow)" stroke-width="4"/><path d="M'+(pistol?'192':'214')+' 45h'+(pistol?'22':'42')+'" stroke="#a5fbff" stroke-width="3"/><path d="M'+(pistol?'122':'145')+' 31v-9h'+(pistol?'30':'45')+'v9" fill="#263b49"/><path d="M'+(pistol?'110':'126')+' 55h'+(pistol?'25':'55')+'" stroke="#8cecff" stroke-width="3"/>'+detail+'</g><path d="M18 114H302" stroke="#37c9f5" stroke-opacity=".35"/><circle cx="48" cy="53" r="4" fill="#a4f8ff"/><circle cx="258" cy="53" r="3" fill="#a4f8ff"/></svg>';
    };
    desktopContent.innerHTML='<div class="desktopCard"><strong>WEAPON BLUEPRINT ARCHIVE</strong><p>Browse all twenty futuristic weapon designs. Each weapon is shown as a detailed render-style preview; unlocking and equipping the full collection will be connected in a later weapon-system update.</p><div class="desktopRow"><span>PLAYER LEVEL</span><strong>'+playerLevel+'</strong></div><div class="desktopRow"><span>AVAILABLE RAM</span><strong>'+ram+'</strong></div></div>'+groups.map(group=>'<div class="desktopCard weaponFamily"><strong>'+group+' SERIES</strong><div class="desktopHint">Five designs · swipe or scroll to browse</div>'+weaponBlueprints.filter(w=>w.family===group).map(w=>'<div class="weaponArchiveRow"><div class="weaponArt">'+weaponRender(w)+'</div><div class="weaponDetails"><strong>'+w.name+'</strong><span>LEVEL '+w.level+'</span></div><strong class="weaponPrice">'+w.ram+' RAM · LOCKED</strong></div>').join('')+'</div>').join('')+'<div class="desktopHint">The archive previews the long-term weapon path. These are display previews, not yet individually equippable from this screen.</div>';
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
    desktopContent.insertAdjacentHTML('beforeend',playerLevel>=100
      ? '<div class="desktopCard"><strong>LEVEL 100 · BLUUNBI HOVERBOARD</strong><p>Your anti-gravity board is unlocked. Stand on the deck and glide around the home base and outdoor areas at high speed.</p><div class="desktopHint">Ride speed: 2.15× walking speed · Use the on-screen action button to dismount.</div><button class="desktopAction" id="hoverboardRideButton">'+(isHoverboarding?'DISMOUNT HOVERBOARD':'RIDE HOVERBOARD')+'</button></div>'
      : '<div class="desktopCard"><strong>LOCKED VEHICLE · HOVERBOARD</strong><p>A futuristic anti-gravity board is waiting in this workshop. Reach PLAYER LEVEL 100 to unlock riding.</p><div class="desktopHint">UNLOCK REQUIREMENT · LEVEL 100 · CURRENT LEVEL '+playerLevel+'</div></div>');
    const hoverRideButton=desktopContent.querySelector('#hoverboardRideButton');
    if(hoverRideButton)hoverRideButton.addEventListener('click',()=>{
      if(playerLevel<100){toastMsg('HOVERBOARD LOCKED · REACH LEVEL 100');playUiTone(180);return;}
      if(seated||layingDown){toastMsg('STAND UP BEFORE RIDING');return;}
      isHoverboarding=!isHoverboarding;hoverboardRig.visible=isHoverboarding;
      if(isHoverboarding){player.position.y=.12;player.rotation.x=0;player.rotation.z=0;toastMsg('HOVERBOARD READY · GLIDE!');}
      else{player.position.y=.12;toastMsg('HOVERBOARD DISMOUNTED');}
      updateRoomActionPrompt();showStation('bike');
    });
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
  desktopContent.querySelector('#stationUpgrade').addEventListener('click',()=>{if(level>=11){toastMsg('MACHINE MAX LEVEL 11');return}const requiredPlayerLevel=Math.min(165,(level+1)*15);if(playerLevel<requiredPlayerLevel){toastMsg('REACH PLAYER LEVEL '+requiredPlayerLevel+' TO UPGRADE THIS MACHINE');return}if(coins<cost){toastMsg('NOT ENOUGH MONEY');playUiTone(180);return}coins-=cost;stationLevels[info.levelKey]++;updateHud();playUiTone(760);showStation(kind);toastMsg(info.title+' UPGRADED')});
}
desktop.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{playUiTone();showDesktop(Number(b.dataset.tab))}));
desktop.querySelector('#desktopClose').addEventListener('click',()=>{desktop.classList.remove('open');syncMenuScrollState();desktop.querySelector('#desktopTabs').style.display='flex';playUiTone(420)});
document.getElementById('travelPlayerHome').addEventListener('click',()=>{closeWorldSelector();enterPlayerHome()});
document.getElementById('travelEarthCity').addEventListener('click',()=>{closeWorldSelector();enterEarthCity()});
document.getElementById('travelMars').addEventListener('click',()=>{closeWorldSelector();enterCombatWorld('mars')});
document.getElementById('travelNeptune').addEventListener('click',()=>{closeWorldSelector();enterCombatWorld('neptune')});
document.getElementById('travelWarehouse').addEventListener('click',()=>{closeWorldSelector();enterCombatWorld('warehouse')});
document.getElementById('travelHomeBaseBoss').addEventListener('click',()=>{closeWorldSelector();enterCombatWorld('homebase_boss')});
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
  player.position.copy(checkpoint.position);player.rotation.copy(checkpoint.rotation);yaw=checkpoint.yaw;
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



const manualData={
 'OVERVIEW':[
  ['WELCOME TO BLUUNBI ROOM','Your home base is the hub for preparing, collecting gear, improving your character and travelling to separate worlds. Walk up to stations and use the on-screen interaction prompt.'],
  ['HOW TO USE THIS GUIDE','Choose any category below to see what the current game build contains. Some entries describe working features; entries marked planned or preview are not yet fully playable.']
 ],
 'WEAPONS':[
  ['AK','Your primary automatic combat weapon with a solid AK-inspired game model. Standard magazine: 30 rounds.'],
  ['GLOCK 19','A compact sidearm carried at the hip when not equipped. Standard magazine: 15 rounds.'],
  ['MINI MAC','A compact automatic weapon carried on the left side of the back when holstered. Standard magazine: 32 rounds.'],
  ['KNIFE','Close-range melee weapon. The SHOOT control changes to SLASH while it is equipped.'],
  ['WEAPON BLUEPRINT ARCHIVE','The home-base display contains 20 blueprint previews across Pistol, Machine Gun, Automatic and Bazooka families. The archive currently presents locked designs and their level/RAM requirements; these are previews, not all selectable combat weapons.']
 ],
 'COMPANIONS':[
  ['COMPANION POD','Home-base station for companion training and upgrades.'],
  ['DRONE BUILDER','A fabrication bay for designing personal drones. The station is installed; full drone assembly and deployment are still marked as future functionality.'],
  ['HOME COMPANION DOG','A small dog prototype roams the home base.'],
  ['SHOP PETS','Friendly Dog, Playful Cat and Pet Rabbit appear in the shop catalogue as purchasable companion options. Availability and behaviour may depend on the current shop implementation.']
 ],
 'MACHINES':[
  ['WEAPON FORGE','Upgrade weapon damage at the home-base station.'],
  ['GEAR ARMOR','Improve your armor rating and protection.'],
  ['FABRICATOR','Craft useful equipment.'],
  ['CUSTOMIZE GUNS WORKSHOP','A dedicated wrist-gun forge. Choose a frame such as Pulse Cuff, Arc Caster or Nova Bracer.'],
  ['COMPANION POD','Train and upgrade pets and companions.'],
  ['DRONE BUILDER','Drone design and fabrication station.'],
  ['DIRTBIKE WORKSHOP','Build and repair your dirtbike.'],
  ['SECTOR TRANSPORTER','Open the destination selector and deploy to another world.'],
  ['SHOOTING RANGE GATE','The shooting range unlocks at player Level 80.'],
  ['WARDROBE','Change character gear and outfits.'],
  ['HOME BASE BED','Lie down and rest. Chairs and beds also support their respective sit/lie interactions where available.']
 ],
 'GEAR & ITEMS':[
  ['CHARACTER GEAR','The shop catalogue includes Field Jacket, Explorer Boots and Silver Emblem.'],
  ['CHAIRS','Luxury Gaming Chair, Red Racing Chair and Gold Executive Chair are listed in the shop.'],
  ['FURNITURE','Modern Sofa, Coffee Table, Designer Floor Lamp, Indoor Plant and Cozy Bedroom Bed are listed in the shop.'],
  ['RAM','The primary progression currency used by station upgrades and shop purchases. Check the player development screen for progress.']
 ],
 'WORLDS':[
  ['HOME BASE','Your central room and preparation area. Return here to use machines, change gear and access the transporter.'],
  ['EARTH · CITY DISTRICT','Street environment with traffic and residents.'],
  ['MARS · RED DUNES','Rocky desert environment with mining outposts and enemy waves.'],
  ['NEPTUNE · FROZEN FRONTIER','Ice fields, frozen towers and crystals.'],
  ['ABANDONED WAREHOUSE','Industrial halls, cargo stacks and close-combat layout.'],
  ['BOSS 1 ROOM','A duplicate home-base arena with a one-minute countdown. The front wall breaches at zero; enemies are intended to enter through the opening.']
 ],
 'CONTROLS':[
  ['MOVE','Use the on-screen movement stick to walk. Look controls rotate the camera.'],
  ['COMBAT','In combat zones, the SHOOT button fires the equipped weapon. Use the two DODGE buttons to evade sideways.'],
  ['SWITCH WEAPON','Tap the small ⇄ button above SHOOT to cycle Assault Rifle → Knife → Pistol → Machine Gun.'],
  ['INTERACT','Walk close to an interactive station, chair, bed or transporter and use the action prompt when it appears.'],
  ['PHONE','Open the in-game phone for this manual, player development, settings and game recovery.']
 ],
 'PROGRESSION':[
  ['PLAYER DEVELOPMENT','Track level, experience, collection and home growth from the phone.'],
  ['STATION UPGRADES','Weapon Forge, Gear Armor and Companion Pod upgrades improve their associated systems.'],
  ['LEVEL GATES','Some content is locked behind player level requirements, including the Level 80 shooting range.'],
  ['SAVE & RECOVERY','The phone recovery tool returns the player to a recent safe position while preserving current progression.']
 ]
};
let activeManualCategory='OVERVIEW';
const manualCategories=document.getElementById('manualCategories'),manualEntries=document.getElementById('manualEntries');
function renderManual(category){
 activeManualCategory=category;
 manualCategories.innerHTML=Object.keys(manualData).map(name=>'<button type="button" class="manualCategory'+(name===category?' active':'')+'" data-manual-category="'+name+'">'+name+'</button>').join('');
 manualEntries.innerHTML=manualData[category].map(entry=>'<article class="manualEntry"><strong>'+entry[0]+'</strong><p>'+entry[1]+'</p></article>').join('')+'<p class="manualNote">BLUUNBI FIELD GUIDE · Content reflects features and previews found in this game build. Planned features are identified as such and are not presented as finished gameplay.</p>';
 manualCategories.querySelectorAll('[data-manual-category]').forEach(button=>button.addEventListener('click',()=>{renderManual(button.dataset.manualCategory);playUiTone(620)}));
}
renderManual('OVERVIEW');

const unlockMilestones={"0":["Starter Loadout","STARTER","🎒","Starter room, basic sidearm and essentials."],"1":["Field Basics","TRAINING","🎯","Movement and first combat practice."],"5":["Compact Pistol","WEAPONS","🔫","Easy-to-use sidearm."],"10":["Utility Knife","WEAPONS","🗡️","Close-range backup weapon."],"15":["Starter Room Decor","HOME","🪴","Personal-room decoration set."],"20":["Assault Rifle","WEAPONS","🔰","Stronger primary weapon."],"25":["Companion Pod Access","MACHINES","🧬","Companion system access."],"30":["Street Bike","BIKES","🏍️","First ride collection reward."],"35":["Armor Gear Wall","MACHINES","🛡️","Armor and gear station."],"40":["Drone Builder","MACHINES","🛸","Drone construction station."],"45":["Machine Gun","WEAPONS","💥","Heavy automatic weapon."],"50":["Partner Bed Visits","COMPANIONS","💜","Partner bedroom visits."],"55":["Advanced Pistol Skin","WEAPONS","🔫","Premium sidearm finish."],"60":["Futuristic Kitchen + TV","HOME","🍳","Home kitchen and entertainment setup."],"65":["Desert Runner Bike","BIKES","🏜️","Specialized off-road ride."],"70":["Recon Drone","COMPANIONS","🛰️","High-tier scouting companion preview."],"75":["Heavy Armor Set","GEAR","🦾","Reinforced combat armor collection."],"80":["Shooting Range","TRAINING","🎯","Dedicated shooting-range area."],"85":["Neptune Combat Sector","WORLDS","🪐","Deep-space destination preview."],"90":["Elite Assault Rifle","WEAPONS","⚡","High-tier rifle variant."],"95":["Combat Companion","COMPANIONS","🐺","Rare combat companion preview."],"100":["Luxury Superbike","BIKES","🏍️","High-performance bike reward."],"105":["Advanced Drone Bay","MACHINES","🤖","Expanded drone construction upgrade."],"110":["Mars Warzone","WORLDS","🔴","Planetary combat destination preview."],"115":["Legendary Armor","GEAR","🛡️","Rare armor reward."],"120":["Exotic Weapon Finish","WEAPONS","✨","Rare weapon cosmetic."],"125":["Elite Companion Pod","COMPANIONS","🐾","Premium companion tier."],"130":["Orbital Bike","BIKES","🚀","Futuristic vehicle preview."],"135":["Command Room Upgrade","HOME","🏠","High-tier home-base upgrade preview."],"140":["Boss Sector Access","WORLDS","👾","Late-game boss destination preview."],"145":["Mythic Bike","BIKES","🏍️","Extremely rare top-tier bike preview."],"150":["Legendary Companion","COMPANIONS","🐉","Extremely rare companion reward."],"155":["Mythic Machine Gun","WEAPONS","💀","Top-tier heavy weapon preview."],"160":["Celestial Bike","BIKES","🌌","One of the rarest rides."],"165":["BLUUNBI Founder Relic","LEGENDARY","👑","Ultimate level-cap prestige trophy."]};
const unlockFiller=[["RAM Cache","CURRENCY","💠","Progression currency reward."],["Weapon Finish","WEAPONS","🎨","Weapon appearance reward."],["Room Accent Pack","HOME","🛋️","Home-base decoration reward."],["Combat Patch","GEAR","🎖️","Gear appearance reward."],["Companion Accessory","COMPANIONS","🐾","Companion customization reward."],["Bike Paint Finish","BIKES","🎨","Vehicle appearance reward."],["Machine Upgrade Part","MACHINES","⚙️","Machine customization reward."],["World Supply Cache","WORLDS","📦","Mission supply reward."],["Training Badge","TRAINING","🏅","Combat progression badge."]],unlockCategories=["ALL","WEAPONS","COMPANIONS","BIKES","MACHINES","GEAR","HOME","WORLDS","TRAINING","LEGENDARY"];
const unlockCatalog=Array.from({length:166},(_,level)=>{const m=unlockMilestones[level];if(m)return{level,name:m[0],category:m[1],icon:m[2],description:m[3]};const r=unlockFiller[(level*7+Math.floor(level/3))%unlockFiller.length];return{level,name:r[0]+' '+String(level).padStart(3,'0'),category:r[1],icon:r[2],description:r[3]};});
const unlockItemNames={
0:'Field Jacket',1:'Training Badge · Level 1',5:'Compact Pistol',10:'Utility Knife',15:'Indoor Plant',20:'Assault Rifle',25:'Companion Pod Access',30:'Street Bike',35:'Armor Gear Wall',40:'Drone Builder',45:'Machine Gun',50:'Partner Bed Visits',55:'Advanced Pistol Skin',60:'Futuristic Kitchen + TV',65:'Desert Runner Bike',70:'Recon Drone',75:'Heavy Armor Set',80:'Shooting Range',85:'Neptune Combat Sector',90:'Elite Assault Rifle',95:'Friendly Dog',100:'Luxury Superbike',105:'Advanced Drone Bay',110:'Mars Warzone',115:'Legendary Armor',120:'Exotic Weapon Finish',125:'Playful Cat',130:'Orbital Bike',135:'Command Room Upgrade',140:'Boss Sector Access',145:'Mythic Bike',150:'Pet Rabbit',155:'Mythic Machine Gun',160:'Celestial Bike',165:'BLUUNBI Founder Relic'
};
const grantedUnlockLevels=new Set();
const placedUnlockObjects=new Set();
try{
 const savedOwned=JSON.parse(localStorage.getItem('bluunbi_owned_items')||'[]');
 if(Array.isArray(savedOwned))savedOwned.forEach(n=>{if(typeof n==='string'&&!ownedItems.includes(n))ownedItems.push(n)});
 const savedUnlocks=JSON.parse(localStorage.getItem('bluunbi_unlock_levels')||'[]');
 if(Array.isArray(savedUnlocks))savedUnlocks.forEach(n=>{if(Number.isInteger(n)&&n>=0&&n<=165)grantedUnlockLevels.add(n)});
}catch(_){}
function saveUnlockInventory(){
 try{localStorage.setItem('bluunbi_owned_items',JSON.stringify(ownedItems));localStorage.setItem('bluunbi_unlock_levels',JSON.stringify([...grantedUnlockLevels]));}catch(_){}
}
function grantLevelUnlocks(targetLevel,showToast=true){
 const cap=Math.max(0,Math.min(165,Number(targetLevel)||0));
 const newlyGranted=[];
 for(const reward of unlockCatalog){
  if(reward.level>cap||grantedUnlockLevels.has(reward.level))continue;
  grantedUnlockLevels.add(reward.level);
  const itemName=unlockItemNames[reward.level]||reward.name;
  if(!ownedItems.includes(itemName))ownedItems.push(itemName);
  const shopItem=shopCatalog.find(item=>item.name===itemName);
  if(shopItem&&shopItem.kind&&worldBuilt&&!placedUnlockObjects.has(itemName)){
   placePurchasedItem(shopItem);placedUnlockObjects.add(itemName);
  }
  newlyGranted.push({level:reward.level,name:itemName});
 }
 if(newlyGranted.length)saveUnlockInventory();
 if(showToast&&newlyGranted.length){
  const latest=newlyGranted[newlyGranted.length-1];
  toastMsg('LEVEL REWARD · '+latest.name+' ADDED TO MY UNIVERSE');
  playSfx('reward');
 }
 return newlyGranted;
}
function restoreUnlockedHomeItems(){
 for(const name of ownedItems){
  const item=shopCatalog.find(entry=>entry.name===name);
  if(item&&item.kind&&!placedUnlockObjects.has(name)){placePurchasedItem(item);placedUnlockObjects.add(name);}
 }
}

let activeUnlockCategory='ALL';
function renderUnlocks(category=activeUnlockCategory){activeUnlockCategory=category;const level=Math.max(0,Math.min(165,Number(playerLevel)||0)),filters=document.getElementById('unlockFilters'),grid=document.getElementById('unlockGrid');if(!filters||!grid)return;filters.innerHTML=unlockCategories.map(n=>'<button type="button" class="unlockFilter'+(n===category?' active':'')+'" data-unlock-filter="'+n+'">'+n+'</button>').join('');document.getElementById('unlockProgressText').textContent='LEVEL '+level+' / 165 · '+Math.round(level/165*100)+'%';document.getElementById('unlockProgressFill').style.width=(level/165*100)+'%';grid.innerHTML=unlockCatalog.filter(x=>category==='ALL'||x.category===category).map(x=>{const yes=grantedUnlockLevels.has(x.level)||level>=x.level;return '<article class="unlockCard '+(yes?'unlocked':'locked')+'"><div class="unlockArt">'+(yes?x.icon:'🔒')+'</div><span class="unlockLevel">LVL '+x.level+'</span><span class="unlockState">'+(yes?'UNLOCKED':'LOCKED')+'</span><div class="unlockName">'+x.name+'</div><div class="unlockMeta">'+x.category+' · '+(yes?'Available':'Unlock at level '+x.level)+'</div><div class="unlockMeta">'+x.description+'</div></article>';}).join('')||'<p class="unlockEmpty">No rewards in this category yet.</p>';filters.querySelectorAll('[data-unlock-filter]').forEach(b=>b.addEventListener('click',()=>{renderUnlocks(b.dataset.unlockFilter);playUiTone(620)}));}
document.getElementById('phoneUnlocks').addEventListener('click',()=>{['phoneTitle','phoneSubtitle','phoneDevelopment','phoneManual','phoneUnlocks','phoneSettings','phoneRecover','phoneSafeNote'].forEach(id=>document.getElementById(id).style.display='none');document.getElementById('manualView').hidden=true;document.getElementById('unlocksView').hidden=false;renderUnlocks('ALL');playUiTone(700);});
document.getElementById('unlocksBack').addEventListener('click',()=>{document.getElementById('unlocksView').hidden=true;['phoneTitle','phoneSubtitle','phoneDevelopment','phoneManual','phoneUnlocks','phoneSettings','phoneRecover','phoneSafeNote'].forEach(id=>document.getElementById(id).style.display='');playUiTone(500);});

document.getElementById('phoneManual').addEventListener('click',()=>{
 document.getElementById('phoneTitle').style.display='none';
 document.getElementById('phoneSubtitle').style.display='none';
 document.getElementById('phoneDevelopment').style.display='none';
 document.getElementById('phoneManual').style.display='none';
 document.getElementById('phoneSettings').style.display='none';
 document.getElementById('phoneRecover').style.display='none';
 document.getElementById('phoneSafeNote').style.display='none';
 document.getElementById('manualView').hidden=false;
 renderManual(activeManualCategory);
 playUiTone(700);
});
document.getElementById('manualBack').addEventListener('click',()=>{
 document.getElementById('manualView').hidden=true;
 ['phoneTitle','phoneSubtitle','phoneDevelopment','phoneManual','phoneSettings','phoneRecover','phoneSafeNote'].forEach(id=>document.getElementById(id).style.display='');
 playUiTone(500);
});

phoneButton.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();phonePanel.classList.add('open');syncMenuScrollState();playUiTone(520)});
document.getElementById('phoneClose').addEventListener('click',()=>{phonePanel.classList.remove('open');syncMenuScrollState();playUiTone(420)});
phonePanel.addEventListener('click',e=>{if(e.target===phonePanel){phonePanel.classList.remove('open');syncMenuScrollState()}});
document.getElementById('phoneSettings').addEventListener('click',()=>{phonePanel.classList.remove('open');syncMenuScrollState();showDesktop(2);playUiTone(620)});
document.getElementById('phoneDevelopment').addEventListener('click',()=>{phonePanel.classList.remove('open');syncMenuScrollState();showDesktop(1);playUiTone(620)});
document.getElementById('phoneRecover').addEventListener('click',recoverToSafeCheckpoint);


let previous=performance.now(),lastPreviewUpdate=0;
// Sustained-play performance governor: gently adjusts render resolution only when frame time stays high.
const baseRenderPixelRatio=renderer.getPixelRatio(),minimumRenderPixelRatio=isTouchDevice?.85:1.0;
let renderFrameAverage=16.7,lastQualityAdjust=previous,slowFrameSince=0,stableFrameSince=0;
function updateRenderQuality(now,frameMs){
  renderFrameAverage=renderFrameAverage*.9+frameMs*.1;
  if(now-lastQualityAdjust<1800)return;
  const current=renderer.getPixelRatio();
  if(renderFrameAverage>24){if(!slowFrameSince)slowFrameSince=now;stableFrameSince=0;if(now-slowFrameSince>2200&&current>minimumRenderPixelRatio){renderer.setPixelRatio(Math.max(minimumRenderPixelRatio,Math.round((current-.1)*100)/100));lastQualityAdjust=now;slowFrameSince=now;}}
  else if(renderFrameAverage<17.5){slowFrameSince=0;if(!stableFrameSince)stableFrameSince=now;if(now-stableFrameSince>8000&&current<baseRenderPixelRatio){renderer.setPixelRatio(Math.min(baseRenderPixelRatio,Math.round((current+.05)*100)/100));lastQualityAdjust=now;stableFrameSince=now;}}
  else{slowFrameSince=0;stableFrameSince=0;}
}
const cameraOffsetScratch=new THREE.Vector3(),desiredCameraScratch=new THREE.Vector3(),cameraLookScratch=new THREE.Vector3();
function animate(now){requestAnimationFrame(animate);if(playerHomeMode&&playerHomePlacement)updatePlayerHomePlacementPreview();const frameMs=Math.min(100,Math.max(0,now-previous));const dt=Math.min(frameMs/1000,.033);previous=now;updateRenderQuality(now,frameMs);runtimeSystems.tick(now,()=>{if(combatWorldMode||missionActive||outside||skyBaseMode)return null;return {playerLevel,playerXp,coins,ram,health,ammo,kills,yaw,position:{x:player.position.x,y:player.position.y,z:player.position.z},homeLevel,relationshipPoints,partnerType}});
  // One complete in-game day lasts 24 real minutes: one game hour per real minute.
  dayClockHours=(dayClockHours+dt/60)%24;const hour=dayClockHours;const daylight=THREE.MathUtils.clamp((Math.sin((hour-6)*Math.PI/12)+.12)/1.12,0,1);moon.intensity=.22+daylight*1.8;hemisphereLight.intensity=.35+daylight*1.35;
  const hh=Math.floor(hour),mm=Math.floor((hour-hh)*60),minuteKey=hh*60+mm,clockText=(hh%12||12).toString().padStart(2,'0')+':'+mm.toString().padStart(2,'0')+(hh<12?' AM':' PM');
  if(minuteKey!==lastDisplayedMinute){for(const w of dayCycleWindows){w.clockCtx.clearRect(0,0,512,128);w.clockCtx.fillStyle='#07131e';w.clockCtx.fillRect(0,0,512,128);w.clockCtx.fillStyle='#f4f8ff';w.clockCtx.font='bold 58px Arial';w.clockCtx.textAlign='center';w.clockCtx.textBaseline='middle';w.clockCtx.fillText(clockText,256,64);w.clockTexture.needsUpdate=true}lastDisplayedMinute=minuteKey;}
  if(combatWorldMode&&activeCombatWorld==='homebase_boss'&&!bossRoomBreached&&bossRoomCountdownUntil){
    const remaining=Math.max(0,Math.ceil((bossRoomCountdownUntil-now)/1000));
    if(bossRoomTimerEl)bossRoomTimerEl.innerHTML='WALL BREACH IN <strong>00:'+String(remaining).padStart(2,'0')+'</strong>';
    if(remaining===0){
      bossRoomBreached=true;bossRoomCountdownUntil=0;
      if(bossRoomTimerEl){bossRoomTimerEl.classList.add('breach');bossRoomTimerEl.innerHTML='WALL BREACHED <strong>!!</strong>'}
      const wallZ=-18;
      // Remove the original full-width front-wall slab and rebuild its two side sections.
      const wallMat=new THREE.MeshStandardMaterial({color:0xf1f3f5,metalness:.12,roughness:.42});
      combatWorldRoot.updateMatrixWorld(true);
      combatWorldRoot.traverse(o=>{
        if(!o.isMesh||!o.geometry)return;
        const p=o.position;
        const isMainFrontSlab=o.geometry.type==='BoxGeometry'&&Math.abs(p.x)<.01&&Math.abs(p.y-4.25)<.05&&Math.abs(p.z-wallZ)<.05&&Math.abs(o.geometry.parameters.width-32)<.1&&Math.abs(o.geometry.parameters.height-9)<.1;
        if(isMainFrontSlab)o.visible=false;
        // Clear the centered doorway and its surround to create a wide, walk-through breach.
        const isNearFront=Math.abs(p.z-wallZ)<1.05;
        const inOpening=Math.abs(p.x)<5.15&&p.y<7.25&&p.y>-.2;
        if(isNearFront&&inOpening)o.visible=false;
      });
      const makeWall=(w,x)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,9,.5),wallMat);m.position.set(x,4.25,wallZ);m.castShadow=true;m.receiveShadow=true;combatWorldRoot.add(m)};
      makeWall(10.5,-10.75);makeWall(10.5,10.75);
      const lintel=new THREE.Mesh(new THREE.BoxGeometry(32,1.7,.5),wallMat);lintel.position.set(0,8.15,wallZ);combatWorldRoot.add(lintel);
      // Burst of glowing fragments and smoke at the opening; decorative only.
      const debrisMat=new THREE.MeshStandardMaterial({color:0xff8a55,emissive:0x7a210c,emissiveIntensity:1.1,roughness:.65});
      const smokeMat=new THREE.MeshBasicMaterial({color:0x343b42,transparent:true,opacity:.55});
      const smoke=new THREE.Mesh(new THREE.SphereGeometry(2.3,12,10),smokeMat);smoke.position.set(0,3.1,wallZ-.8);smoke.scale.set(2.1,1.3,.35);combatWorldRoot.add(smoke);
      for(let n=0;n<34;n++){const shard=new THREE.Mesh(new THREE.BoxGeometry(.12+Math.random()*.28,.12+Math.random()*.25,.12+Math.random()*.2),debrisMat);shard.position.set((Math.random()-.5)*7,1+Math.random()*5,wallZ+(Math.random()-.5)*1.3);shard.userData.blastVelocity=new THREE.Vector3((Math.random()-.5)*8,2+Math.random()*7,(Math.random()-.5)*7);combatWorldRoot.add(shard)}
      toastMsg('BREACH! THE FRONT WALL HAS EXPLODED');
      playSfx('travel');
    }
  }
  if(bossRoomBreached&&activeCombatWorld==='homebase_boss'&&combatWorldRoot){
    const smoke=combatWorldRoot.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='SphereGeometry'&&o.material&&o.material.transparent);
    if(smoke){smoke.material.opacity=Math.max(0,smoke.material.opacity-dt*.12);smoke.scale.multiplyScalar(1+dt*.08)}
    combatWorldRoot.children.forEach(o=>{if(o.userData&&o.userData.blastVelocity){o.position.addScaledVector(o.userData.blastVelocity,dt);o.userData.blastVelocity.y-=18*dt;o.rotation.x+=dt*3;o.rotation.z+=dt*2}});
  }
  if(reloadUntil&&now>=reloadUntil){ammo=maxAmmo;reloadUntil=0;toastMsg('AMMO RELOADED');playSfx('reload');updateHud()}if(transporterPulseLight){const pulse=1+Math.sin(now*.0024)*.16;transporterPulseLight.intensity=5.2*pulse;transporterPulseMaterials.forEach(mat=>mat.emissiveIntensity=1.75+Math.sin(now*.0024)*.42)}if(started){if(!outside){if(now-lastPreviewUpdate>=420){updateLivingWorldPreview(now);lastPreviewUpdate=now}updateWorkshopVent(dt,now)}if(!outside){yaw=THREE.MathUtils.euclideanModulo(yaw-cameraMoveX*dt*2.35*cameraSensitivity+Math.PI,Math.PI*2)-Math.PI;cameraPitch=THREE.MathUtils.clamp(cameraPitch-cameraMoveY*dt*1.25,-.55,.55)}gameTime+=dt;updateHouseDog(dt);updatePartnerWelcome(dt);if(cityWorldMode)updateEarthCity(dt);if(jumpingToMission){const t=Math.min(1,(now-jumpStartedAt)/1550);player.position.x=jumpOrigin.x;player.position.z=jumpOrigin.z-5.2*t;player.position.y=Math.sin(Math.PI*t)*5.8;if(t>=1)launchMissionWorld()}else{movePerson(player,dt);applyCombatWeaponPose();if(!outside&&!seated&&!layingDown&&player.position.z<=-17.15)enterOutside();else if(skyBaseMode&&!jumpingToMission&&player.position.z>-16.85)returnToHomeBase()}updateEnemies(dt);updateShots(dt);if(playerHomeMode)updatePlayerHomeActionPrompt();else if(cityWorldMode)updateCityActionPrompt();else if(combatWorldMode)updateCombatActionPrompt();else if(!outside)updateRoomActionPrompt();else if(skyBaseMode)updateSkyActionPrompt();if(missionActive&&attackHeld&&now-lastShot>(combatWorldMode?combatWeaponStats[equippedCombatWeapon].rate:650)){shoot();lastShot=now}if(Math.floor(now/250)!==Math.floor((now-dt*1000)/250))updateHud();fireTime+=dt;fireLight.intensity=3.5+Math.sin(now*.012)*.45}
  cameraOffsetScratch.set(Math.sin(yaw)*5,3.2+cameraPitch*2.0,Math.cos(yaw)*5.5);const desired=desiredCameraScratch.copy(player.position).add(cameraOffsetScratch);
  // Keep the indoor follow camera inside the room instead of letting it pass through walls.
  if(!outside){desired.x=THREE.MathUtils.clamp(desired.x,-15.25,29.15);desired.z=THREE.MathUtils.clamp(desired.z,-17.25,17.25);}else if(skyBaseMode){desired.x=THREE.MathUtils.clamp(desired.x,-11,11);desired.z=THREE.MathUtils.clamp(desired.z,-29,-6);}
  camera.position.lerp(desired,1-Math.exp(-dt*8.5));
  if(!outside){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-15.25,29.15);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-17.25,17.25);}else if(skyBaseMode){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11,11);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-29,-6);}
  const cameraLookHeight=seated?1.72:1.35;cameraLookScratch.set(-Math.sin(yaw)*2,cameraLookHeight+cameraPitch*2.2,-Math.cos(yaw)*2).add(player.position);camera.lookAt(cameraLookScratch);captureRecoverySnapshot(now);renderer.render(scene,camera)}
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
  if(isHoverboarding){setTextIfChanged(actionBtn,'DISMOUNT HOVERBOARD');setDisplayIfChanged(actionBtn,'inline-block');return;}
  const rest=nearestRestSpot();const item=nearestRoomInteractable();
  const canInteract=!!(rest||item);
  setTextIfChanged(actionBtn,rest?(rest.kind==='bed'?'LAY DOWN':'SIT DOWN'):(item?(item.station==='transporter'?'TRAVEL TO OTHER WORLDS':item.station==='rangeGate'&&playerLevel<80?'LOCKED · LEVEL 80 REQUIRED':item.station==='rangeGate'?'OPEN SHOOTING RANGE':item.station==='bike'&&playerLevel<30?'LOCKED · LEVEL 30 REQUIRED':'USE '+item.name):''));
  setDisplayIfChanged(actionBtn,canInteract&&!seated&&!layingDown?'inline-block':'none');
}
getUpBtn.addEventListener('click',()=>{if(!started||outside||(!seated&&!layingDown))return;seated=false;layingDown=false;restingFurniture=null;if(partnerFigure){scene.remove(partnerFigure);partnerFigure=null}getUpBtn.style.display='none';actionBtn.style.display='inline-block';updateRoomActionPrompt();objective.textContent='You are standing in your room. Walk to the doorway to explore outside.';toastMsg('YOU GOT UP')});
actionBtn.addEventListener('click',()=>{if(!started){startGame();return;}if(isHoverboarding){isHoverboarding=false;hoverboardRig.visible=false;player.position.y=.12;toastMsg('HOVERBOARD DISMOUNTED');updateRoomActionPrompt();return;}if(!outside){
  const rest=nearestRestSpot();
  if(rest){restingFurniture=rest;seated=rest.kind==='chair';layingDown=rest.kind==='bed';if(seated)setSeatedPose();else setLyingPose();player.position.set(rest.position.x-.58,rest.kind==='bed'? 1.16:.12,rest.kind==='bed'?rest.position.z-1.0:rest.position.z);player.rotation.y=rest.rotation;if(rest.kind==='bed'&&partnerType&&playerLevel>=50)spawnPartnerOnBed();getUpBtn.textContent=rest.kind==='bed'?'GET UP':'STAND UP';getUpBtn.style.display='inline-block';actionBtn.style.display='none';objective.textContent=rest.kind==='bed'?(partnerType&&playerLevel>=50?'You are relaxing together. Press GET UP when ready.':'You are resting on the bed. Press GET UP when ready.'):'You are sitting down. Press STAND UP when you are ready.';toastMsg(rest.kind==='bed'?(partnerType&&playerLevel>=50?'RELAXING TOGETHER':'YOU LIE DOWN'):'YOU SAT DOWN');return}
  const item=nearestRoomInteractable();
  if(item){if(item.station==='transporter'){openWorldSelector();playSfx('interact');return}if(item.station==='rangeGate'){if(playerLevel<80){toastMsg('SHOOTING RANGE LOCKED · REACH LEVEL 80');playUiTone(180);return}if(shootingRangeGate){scene.remove(shootingRangeGate);shootingRangeGate=null}shootingRangeUnlocked=true;const gateIndex=roomInteractables.findIndex(interactable=>interactable.station==='rangeGate');if(gateIndex!==-1)roomInteractables.splice(gateIndex,1);toastMsg('SHOOTING RANGE UNLOCKED');playSfx('reward');updateRoomActionPrompt();return}if(item.station==='bike'&&playerLevel<30){toastMsg('DIRTBIKE WORKSHOP LOCKED · REACH LEVEL 30');playUiTone(180);return}if(item.station){showStation(item.station);playUiTone(680);playSfx('interact')}else toastMsg(item.message);return}
  toastMsg('Walk up to an object or station to interact. The house exit is temporarily disabled.');
}else if(playerHomeMode){if(player.position.distanceTo(playerHomeReturnPoint)<3.2)returnFromPlayerHome();else if(playerHomeShopTerminal&&player.position.distanceTo(playerHomeShopTerminal.position)<3.1){showDesktop(0);playSfx('interact')}else if(playerHomePlacement){playerHomePlacementYaw+=Math.PI/4;playerHomePlacement.rotation.y=playerHomePlacementYaw;updatePlayerHomePlacementPreview();toastMsg('ITEM ROTATED · GREEN MEANS CLEAR, RED MEANS BLOCKED');}else toastMsg('WALK TO THE HOME COMPUTER TO SHOP, OR TAP A PLACED ITEM TO MOVE IT')}else if(cityWorldMode){const npc=nearestCityNpc();if(npc)interactWithCityNpc(npc);else if(player.position.distanceTo(cityReturnPoint)<3.2)returnFromEarthCity();else toastMsg('WALK UP TO A RESIDENT OR THE HOME BASE PAD')}else if(combatWorldMode){if(player.position.distanceTo(combatReturnPoint)<3.2)returnFromCombatWorld();else toastMsg('FIND THE GLOWING RETURN PAD NEAR THE STAGE ENTRANCE')}else if(skyBaseMode){if(player.position.z<-26.2)startMissionJump();else toastMsg('WALK TO THE GLOWING EDGE BEFORE JUMPING')}else{toastMsg('FOLLOW THE ROAD INTO THE RUINS')}});attackBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();attackHeld=true;if(attackBtn.setPointerCapture)attackBtn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>attackBtn.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();attackHeld=false}));attackBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
const dodgeLeftBtn=document.getElementById('dodgeLeft'),dodgeRightBtn=document.getElementById('dodgeRight');
[[dodgeLeftBtn,-1],[dodgeRightBtn,1]].forEach(([button,side])=>{button.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dodge(side)});button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()})});
const combatWeaponOrder=['assaultRifle','knife','pistol','machineGun'];
const weaponSwitchBtn=document.getElementById('weaponSwitchBtn');
if(weaponSwitchBtn)weaponSwitchBtn.addEventListener('click',e=>{
 e.preventDefault();e.stopPropagation();
 if(!combatWorldMode)return;
 const current=Math.max(0,combatWeaponOrder.indexOf(equippedCombatWeapon));
 selectCombatWeapon(combatWeaponOrder[(current+1)%combatWeaponOrder.length]);
});

const runtimeSystems=createRuntimeSystems({renderer});
let stickPointer=null;function setStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy)||1;if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform='translate('+dx+'px,'+dy+'px)';moveX=dx/max;moveY=dy/max}
stickArea.addEventListener('pointerdown',e=>{if(stickPointer!==null)return;e.preventDefault();e.stopPropagation();stickPointer=e.pointerId;try{stickArea.setPointerCapture(e.pointerId)}catch(_){}setStick(e)});stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer){e.preventDefault();setStick(e)}});function resetStick(e){if(e&&e.pointerId!==undefined&&e.pointerId!==stickPointer)return;stickPointer=null;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}['pointerup','pointercancel','lostpointercapture'].forEach(ev=>stickArea.addEventListener(ev,resetStick));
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
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>cameraStickArea.addEventListener(ev,resetCameraStick));

// Tap one of the three visible monitor displays while seated to open its desktop app.
const monitorRaycaster=new THREE.Raycaster(),monitorPointer=new THREE.Vector2();
let playerHomePointerDown=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(playerHomeMode&&!desktop.classList.contains('open'))playerHomePointerDown={x:e.clientX,y:e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{
 if(!playerHomeMode||!playerHomePointerDown||desktop.classList.contains('open')){playerHomePointerDown=null;return}
 const down=playerHomePointerDown;playerHomePointerDown=null;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>12)return;
 const rect=renderer.domElement.getBoundingClientRect();playerHomePointer.x=((e.clientX-rect.left)/rect.width)*2-1;playerHomePointer.y=-((e.clientY-rect.top)/rect.height)*2+1;playerHomeRaycaster.setFromCamera(playerHomePointer,camera);
 if(playerHomePlacement){const point=new THREE.Vector3();if(playerHomeRaycaster.ray.intersectPlane(playerHomeGroundPlane,point)&&Math.abs(point.x)<27&&Math.abs(point.z)<27)confirmPlayerHomePlacement(point);return}
 const hit=playerHomeRaycaster.intersectObjects([...playerHomePlacedObjects,playerHomeShopTerminal].filter(Boolean),true)[0];if(!hit)return;let root=hit.object;while(root.parent&&root.parent!==playerHomeRoot)root=root.parent;
 if(root===playerHomeShopTerminal){if(player.position.distanceTo(root.position)<5){showDesktop(0);playSfx('interact')}else toastMsg('WALK CLOSER TO THE HOME COMPUTER');return}
 if(root.userData&&root.userData.placeable){if(player.position.distanceTo(root.position)>5){toastMsg('WALK CLOSER TO MOVE THIS ITEM');return}beginPlayerHomePlacement(root);toastMsg('MOVE MODE · ITEM FOLLOWS YOU · TAP CLEAR GROUND TO PLACE');playSfx('interact')}
});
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
  const dx=THREE.MathUtils.clamp(e.clientX-lastTouch.x,-36,36);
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
document.getElementById('gameRoot').addEventListener('touchmove',e=>{if(!e.target.closest('#phoneScreen,#desktopContent,#worldSelectorCard,[data-scrollable-menu]'))e.preventDefault()},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){endCameraDrag({});attackHeld=false;resetStick();resetCameraStick()}});
window.addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')moveY=-1;if(e.key==='s'||e.key==='ArrowDown')moveY=1;if(e.key==='a'||e.key==='ArrowLeft')moveX=-1;if(e.key==='d'||e.key==='ArrowRight')moveX=1;if(e.key===' ')attackHeld=true});window.addEventListener('keyup',e=>{if(['w','s','ArrowUp','ArrowDown'].includes(e.key))moveY=0;if(['a','d','ArrowLeft','ArrowRight'].includes(e.key))moveX=0;if(e.key===' ')attackHeld=false});
// Ignore small mobile browser-chrome height changes; resize only for a real viewport/orientation change.
let stableGameViewport={width:Math.round(document.documentElement.clientWidth||window.innerWidth),height:Math.round(document.documentElement.clientHeight||window.innerHeight)};
let gameViewportResizeTimer=0;
function syncGameViewport(force=false){
  const width=Math.round(document.documentElement.clientWidth||window.innerWidth);
  const height=Math.round(document.documentElement.clientHeight||window.innerHeight);
  if(width<1||height<1)return;
  const widthChange=Math.abs(width-stableGameViewport.width)/Math.max(1,stableGameViewport.width);
  const oldAspect=stableGameViewport.width/Math.max(1,stableGameViewport.height);
  const newAspect=width/height;
  const aspectChange=Math.abs(newAspect-oldAspect)/Math.max(.01,oldAspect);
  // Browser address-bar expansion/collapse usually changes height only; preserve the game viewport.
  if(!force&&widthChange<.08&&aspectChange<.12)return;
  stableGameViewport={width,height};
  runtimeSystems.graphicsManager.resize(camera,width,height);
}
window.addEventListener('resize',()=>{
  window.clearTimeout(gameViewportResizeTimer);
  gameViewportResizeTimer=window.setTimeout(()=>syncGameViewport(false),180);
},{passive:true});
window.addEventListener('orientationchange',()=>window.setTimeout(()=>syncGameViewport(true),350),{passive:true});
const restoredState=runtimeSystems.saveSystem.restore();
if(restoredState){
  if(!DEVELOPER_TEST_MODE&&Number.isFinite(restoredState.playerLevel))playerLevel=THREE.MathUtils.clamp(restoredState.playerLevel,1,playerLevelCeiling);
  if(Number.isFinite(restoredState.playerXp))playerXp=Math.max(0,restoredState.playerXp);
  if(!DEVELOPER_TEST_MODE&&Number.isFinite(restoredState.coins))coins=Math.max(0,restoredState.coins);
  if(!DEVELOPER_TEST_MODE&&Number.isFinite(restoredState.ram))ram=Math.max(0,restoredState.ram);
  if(Number.isFinite(restoredState.health))health=THREE.MathUtils.clamp(restoredState.health,1,maxHealth);
  if(Number.isFinite(restoredState.ammo))ammo=Math.max(0,restoredState.ammo);
  if(Number.isFinite(restoredState.kills))kills=Math.max(0,restoredState.kills);
  if(Number.isFinite(restoredState.yaw))yaw=restoredState.yaw;
  if(restoredState.position&&[restoredState.position.x,restoredState.position.y,restoredState.position.z].every(Number.isFinite))player.position.set(THREE.MathUtils.clamp(restoredState.position.x,-13,13),0,THREE.MathUtils.clamp(restoredState.position.z,-16,16));
  if(Number.isFinite(restoredState.homeLevel))homeLevel=Math.max(1,restoredState.homeLevel);
  if(Number.isFinite(restoredState.relationshipPoints))relationshipPoints=THREE.MathUtils.clamp(restoredState.relationshipPoints,0,120);
  if(restoredState.partnerType==='girlfriend'||restoredState.partnerType==='boyfriend')partnerType=restoredState.partnerType;
  refreshHomeLevelUnlocks();
}
updateHud();requestAnimationFrame(animate);
