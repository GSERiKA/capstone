import * as THREE from 'three';
import { EnemyType, TowerType } from '../types/game';

// Procedural Canvas Textures
export function createProceduralTextures() {
  // 1. Cobblestone Stone Texture
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 512;
  stoneCanvas.height = 512;
  const sctx = stoneCanvas.getContext('2d')!;
  sctx.fillStyle = '#6b7280';
  sctx.fillRect(0, 0, 512, 512);

  // Draw stone blocks
  sctx.strokeStyle = '#374151';
  sctx.lineWidth = 4;
  const rows = 16;
  const cols = 8;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw / 2);
    for (let c = -1; c <= cols + 1; c++) {
      const x = c * cw + offset;
      const y = r * rh;
      const shade = 100 + Math.floor(Math.sin(r * 3 + c * 7) * 20 + Math.random() * 15);
      sctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
      sctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      sctx.strokeRect(x + 2, y + 2, cw - 4, rh - 4);
    }
  }
  const stoneTexture = new THREE.CanvasTexture(stoneCanvas);
  stoneTexture.wrapS = THREE.RepeatWrapping;
  stoneTexture.wrapT = THREE.RepeatWrapping;
  stoneTexture.repeat.set(4, 4);
  stoneTexture.colorSpace = THREE.SRGBColorSpace;

  // 2. Royal Crest Banner Texture (Red & Gold Lion / Crown)
  const bannerCanvas = document.createElement('canvas');
  bannerCanvas.width = 256;
  bannerCanvas.height = 512;
  const bctx = bannerCanvas.getContext('2d')!;
  bctx.fillStyle = '#991b1b'; // Royal deep crimson
  bctx.fillRect(0, 0, 256, 512);

  // Gold border
  bctx.strokeStyle = '#f59e0b';
  bctx.lineWidth = 12;
  bctx.strokeRect(12, 12, 232, 488);

  // Gold Crown / Royal Crest
  bctx.fillStyle = '#fbbf24';
  bctx.beginPath();
  // Crown base
  bctx.fillRect(68, 200, 120, 20);
  // Crown points
  bctx.moveTo(68, 200);
  bctx.lineTo(60, 130);
  bctx.lineTo(95, 165);
  bctx.lineTo(128, 110);
  bctx.lineTo(161, 165);
  bctx.lineTo(196, 130);
  bctx.lineTo(188, 200);
  bctx.closePath();
  bctx.fill();

  // Royal Jewels on crown
  bctx.fillStyle = '#ef4444';
  bctx.beginPath();
  bctx.arc(128, 185, 8, 0, Math.PI * 2);
  bctx.fill();

  const bannerTexture = new THREE.CanvasTexture(bannerCanvas);
  bannerTexture.colorSpace = THREE.SRGBColorSpace;

  // 3. Modern Military Camo Texture for Goblin/Orc gear
  const camoCanvas = document.createElement('canvas');
  camoCanvas.width = 256;
  camoCanvas.height = 256;
  const cctx = camoCanvas.getContext('2d')!;
  cctx.fillStyle = '#3f4838'; // Olive drab base
  cctx.fillRect(0, 0, 256, 256);

  const colors = ['#272c21', '#5a634e', '#1c1f17', '#6f7962'];
  for (let i = 0; i < 40; i++) {
    cctx.fillStyle = colors[i % colors.length];
    cctx.beginPath();
    const cx = Math.random() * 256;
    const cy = Math.random() * 256;
    const rad = 15 + Math.random() * 30;
    cctx.arc(cx, cy, rad, 0, Math.PI * 2);
    cctx.fill();
  }
  const camoTexture = new THREE.CanvasTexture(camoCanvas);
  camoTexture.wrapS = THREE.RepeatWrapping;
  camoTexture.wrapT = THREE.RepeatWrapping;
  camoTexture.repeat.set(2, 2);
  camoTexture.colorSpace = THREE.SRGBColorSpace;

  // 4. Ground Terrain Texture
  const groundCanvas = document.createElement('canvas');
  groundCanvas.width = 512;
  groundCanvas.height = 512;
  const gctx = groundCanvas.getContext('2d')!;
  gctx.fillStyle = '#2d4a22'; // Lush grass
  gctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) {
    const gx = Math.random() * 512;
    const gy = Math.random() * 512;
    gctx.fillStyle = Math.random() > 0.5 ? '#365829' : '#233c1a';
    gctx.fillRect(gx, gy, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  const groundTexture = new THREE.CanvasTexture(groundCanvas);
  groundTexture.wrapS = THREE.RepeatWrapping;
  groundTexture.wrapT = THREE.RepeatWrapping;
  groundTexture.repeat.set(16, 16);
  groundTexture.colorSpace = THREE.SRGBColorSpace;

  return {
    stoneTexture,
    bannerTexture,
    camoTexture,
    groundTexture,
  };
}

// Global material cache
export class GameMaterials {
  public stoneMat: THREE.MeshStandardMaterial;
  public darkStoneMat: THREE.MeshStandardMaterial;
  public woodMat: THREE.MeshStandardMaterial;
  public goldMat: THREE.MeshStandardMaterial;
  public steelMat: THREE.MeshStandardMaterial;
  public darkMetalMat: THREE.MeshStandardMaterial;
  public royalRedMat: THREE.MeshStandardMaterial;
  public bannerMat: THREE.MeshStandardMaterial;
  public waterMat: THREE.MeshStandardMaterial;
  public groundMat: THREE.MeshStandardMaterial;
  public pathMat: THREE.MeshStandardMaterial;
  public crystalMat: THREE.MeshStandardMaterial;
  public orcSkinMat: THREE.MeshStandardMaterial;
  public goblinSkinMat: THREE.MeshStandardMaterial;
  public camoMat: THREE.MeshStandardMaterial;
  public tireMat: THREE.MeshStandardMaterial;

  constructor(textures: ReturnType<typeof createProceduralTextures>) {
    this.stoneMat = new THREE.MeshStandardMaterial({
      map: textures.stoneTexture,
      roughness: 0.85,
      metalness: 0.05,
    });
    this.darkStoneMat = new THREE.MeshStandardMaterial({
      color: 0x374151,
      roughness: 0.9,
      metalness: 0.1,
    });
    this.woodMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.75,
      metalness: 0.05,
    });
    this.goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.25,
      metalness: 0.85,
    });
    this.steelMat = new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      roughness: 0.35,
      metalness: 0.75,
    });
    this.darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.45,
      metalness: 0.85,
    });
    this.royalRedMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.5,
      metalness: 0.1,
    });
    this.bannerMat = new THREE.MeshStandardMaterial({
      map: textures.bannerTexture,
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    this.waterMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.1,
      metalness: 0.2,
      transparent: true,
      opacity: 0.78,
    });
    this.groundMat = new THREE.MeshStandardMaterial({
      map: textures.groundTexture,
      roughness: 0.95,
      metalness: 0.0,
    });
    this.pathMat = new THREE.MeshStandardMaterial({
      color: 0x78716c,
      roughness: 0.9,
      metalness: 0.05,
    });
    this.crystalMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.15,
      metalness: 0.4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
    });
    this.orcSkinMat = new THREE.MeshStandardMaterial({
      color: 0x3f6212, // Dark olive green
      roughness: 0.8,
      metalness: 0.05,
    });
    this.goblinSkinMat = new THREE.MeshStandardMaterial({
      color: 0x65a30d, // Lime goblin green
      roughness: 0.75,
      metalness: 0.05,
    });
    this.camoMat = new THREE.MeshStandardMaterial({
      map: textures.camoTexture,
      roughness: 0.7,
      metalness: 0.15,
    });
    this.tireMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.9,
      metalness: 0.05,
    });
  }
}

// 1. Medieval Castle Keep & King Model
export function createCastleKeep(m: GameMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CastleKeep';

  // Base hill / terrace
  const baseGeom = new THREE.CylinderGeometry(14, 16, 2.5, 12);
  const baseMesh = new THREE.Mesh(baseGeom, m.darkStoneMat);
  baseMesh.position.y = 1.25;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Main Castle Keep Citadel (Primary silhouette)
  const keepGeom = new THREE.BoxGeometry(14, 10, 12);
  const keepMesh = new THREE.Mesh(keepGeom, m.stoneMat);
  keepMesh.position.set(0, 7.5, 0);
  keepMesh.castShadow = true;
  keepMesh.receiveShadow = true;
  group.add(keepMesh);

  // Central Grand Throne Tower (High tower)
  const towerGeom = new THREE.CylinderGeometry(3.5, 4.0, 15, 10);
  const towerMesh = new THREE.Mesh(towerGeom, m.stoneMat);
  towerMesh.position.set(0, 15, -1);
  towerMesh.castShadow = true;
  group.add(towerMesh);

  // Throne Tower Conical Roof
  const roofGeom = new THREE.ConeGeometry(4.8, 6, 10);
  const roofMesh = new THREE.Mesh(roofGeom, m.royalRedMat);
  roofMesh.position.set(0, 25.5, -1);
  roofMesh.castShadow = true;
  group.add(roofMesh);

  // Golden Spire Cross / Crown on top
  const crownGeom = new THREE.TorusGeometry(0.7, 0.2, 8, 16);
  const crownMesh = new THREE.Mesh(crownGeom, m.goldMat);
  crownMesh.rotation.x = Math.PI / 2;
  crownMesh.position.set(0, 29, -1);
  group.add(crownMesh);

  // 4 Corner Bastion Turrets
  const cornerOffsets = [
    [-6.5, 5],
    [6.5, 5],
    [-6.5, -5],
    [6.5, -5],
  ];
  cornerOffsets.forEach(([cx, cz]) => {
    const tGeom = new THREE.CylinderGeometry(2, 2.3, 12, 8);
    const tMesh = new THREE.Mesh(tGeom, m.stoneMat);
    tMesh.position.set(cx, 8.5, cz);
    tMesh.castShadow = true;
    group.add(tMesh);

    const rGeom = new THREE.ConeGeometry(2.6, 4, 8);
    const rMesh = new THREE.Mesh(rGeom, m.royalRedMat);
    rMesh.position.set(cx, 16.5, cz);
    rMesh.castShadow = true;
    group.add(rMesh);

    // Small gold finial
    const finGeom = new THREE.SphereGeometry(0.35, 6, 6);
    const finMesh = new THREE.Mesh(finGeom, m.goldMat);
    finMesh.position.set(cx, 18.7, cz);
    group.add(finMesh);
  });

  // Castle Gate Entrance Arch & Iron Portcullis
  const gateFrameGeom = new THREE.BoxGeometry(6, 6, 2.5);
  const gateFrame = new THREE.Mesh(gateFrameGeom, m.darkStoneMat);
  gateFrame.position.set(0, 4.5, 6.2);
  group.add(gateFrame);

  // Gate door opening (dark inner)
  const gateDoorGeom = new THREE.BoxGeometry(4, 5, 0.5);
  const gateDoor = new THREE.Mesh(gateDoorGeom, m.darkMetalMat);
  gateDoor.position.set(0, 4, 7.3);
  gateDoor.name = 'CastleGateDoor';
  group.add(gateDoor);

  // Portcullis iron bars
  const barGeom = new THREE.CylinderGeometry(0.08, 0.08, 4.8, 4);
  for (let b = -1.6; b <= 1.6; b += 0.4) {
    const bar = new THREE.Mesh(barGeom, m.steelMat);
    bar.position.set(b, 4, 7.5);
    group.add(bar);
  }

  // Drawbridge Ramp
  const bridgeGeom = new THREE.BoxGeometry(4.4, 0.4, 5);
  const bridge = new THREE.Mesh(bridgeGeom, m.woodMat);
  bridge.position.set(0, 2.3, 9.5);
  bridge.rotation.x = 0.08;
  bridge.receiveShadow = true;
  group.add(bridge);

  // Drawbridge Heavy Iron Chains
  const chainGeom = new THREE.CylinderGeometry(0.05, 0.05, 5.5, 4);
  const leftChain = new THREE.Mesh(chainGeom, m.darkMetalMat);
  leftChain.position.set(-2, 4.5, 9);
  leftChain.rotation.x = -0.7;
  group.add(leftChain);

  const rightChain = new THREE.Mesh(chainGeom, m.darkMetalMat);
  rightChain.position.set(2, 4.5, 9);
  rightChain.rotation.x = -0.7;
  group.add(rightChain);

  // Royal Crest Banners hanging on walls
  const bannerGeom = new THREE.PlaneGeometry(1.6, 4.5);
  const bannerLeft = new THREE.Mesh(bannerGeom, m.bannerMat);
  bannerLeft.position.set(-3.5, 8.5, 6.1);
  group.add(bannerLeft);

  const bannerRight = new THREE.Mesh(bannerGeom, m.bannerMat);
  bannerRight.position.set(3.5, 8.5, 6.1);
  group.add(bannerRight);

  // Wall Crenellations / Battlements
  for (let i = -6; i <= 6; i += 1.8) {
    const cGeom = new THREE.BoxGeometry(1.0, 1.2, 0.8);
    const cren = new THREE.Mesh(cGeom, m.stoneMat);
    cren.position.set(i, 13, 6.1);
    group.add(cren);
  }

  // --- THE KING HIMSELF on the High Balcony! ---
  const kingGroup = new THREE.Group();
  kingGroup.name = 'KingCharacter';
  kingGroup.position.set(0, 13.5, 5.5);

  // Royal Robe (Lower body)
  const robeGeom = new THREE.CylinderGeometry(0.65, 0.9, 1.6, 8);
  const robeMesh = new THREE.Mesh(robeGeom, m.royalRedMat);
  robeMesh.position.y = 0.8;
  kingGroup.add(robeMesh);

  // Ermine fur trim
  const furGeom = new THREE.TorusGeometry(0.8, 0.15, 6, 12);
  const furMesh = new THREE.Mesh(furGeom, m.steelMat);
  furMesh.rotation.x = Math.PI / 2;
  furMesh.position.y = 0.15;
  kingGroup.add(furMesh);

  // King Torso / Royal Tunic
  const torsoGeom = new THREE.BoxGeometry(1.1, 1.1, 0.7);
  const torsoMesh = new THREE.Mesh(torsoGeom, m.royalRedMat);
  torsoMesh.position.y = 1.9;
  kingGroup.add(torsoMesh);

  // Golden Royal Medallion
  const medGeom = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 8);
  const medMesh = new THREE.Mesh(medGeom, m.goldMat);
  medMesh.rotation.x = Math.PI / 2;
  medMesh.position.set(0, 2.0, 0.38);
  kingGroup.add(medMesh);

  // King Head
  const headGeom = new THREE.SphereGeometry(0.4, 8, 8);
  const headMesh = new THREE.Mesh(headGeom, m.goblinSkinMat);
  // King has human skin tone
  headMesh.material = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.6 });
  headMesh.position.y = 2.75;
  kingGroup.add(headMesh);

  // King Golden Crown
  const crownBaseGeom = new THREE.CylinderGeometry(0.45, 0.42, 0.3, 8);
  const crownBase = new THREE.Mesh(crownBaseGeom, m.goldMat);
  crownBase.position.y = 3.05;
  kingGroup.add(crownBase);

  // King's Royal Sword & Sceptre in hand
  const swordBlade = new THREE.CylinderGeometry(0.06, 0.08, 1.8, 6);
  const swordMesh = new THREE.Mesh(swordBlade, m.steelMat);
  swordMesh.position.set(0.9, 2.1, 0.4);
  swordMesh.rotation.z = -0.4;
  swordMesh.name = 'KingSword';
  kingGroup.add(swordMesh);

  const hiltGeom = new THREE.BoxGeometry(0.4, 0.08, 0.12);
  const hiltMesh = new THREE.Mesh(hiltGeom, m.goldMat);
  hiltMesh.position.set(0.9, 1.4, 0.4);
  kingGroup.add(hiltMesh);

  group.add(kingGroup);

  // Royal Guard Knights flanking the battlements
  [-3.8, 3.8].forEach((gx) => {
    const guard = new THREE.Group();
    guard.position.set(gx, 13.2, 5.5);

    // Armor body
    const gBody = new THREE.CylinderGeometry(0.5, 0.6, 1.8, 6);
    const gMesh = new THREE.Mesh(gBody, m.steelMat);
    gMesh.position.y = 0.9;
    guard.add(gMesh);

    // Steel helmet
    const gHelm = new THREE.SphereGeometry(0.35, 6, 6);
    const gHelmMesh = new THREE.Mesh(gHelm, m.steelMat);
    gHelmMesh.position.y = 2.0;
    guard.add(gHelmMesh);

    // Halberd / spear
    const spearPole = new THREE.CylinderGeometry(0.05, 0.05, 3.2, 4);
    const poleMesh = new THREE.Mesh(spearPole, m.woodMat);
    poleMesh.position.set(0.6, 1.6, 0);
    guard.add(poleMesh);

    const spearTip = new THREE.ConeGeometry(0.18, 0.6, 4);
    const tipMesh = new THREE.Mesh(spearTip, m.steelMat);
    tipMesh.position.set(0.6, 3.4, 0);
    guard.add(tipMesh);

    group.add(guard);
  });

  return group;
}

// 2. Procedural Tower Models (3-12 parts each, grounded at bottom-center)
export function createTowerModel(type: TowerType, level: number, m: GameMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = `Tower_${type}_L${level}`;

  // Common Tiered Stone Plinth Base
  const baseGeom = new THREE.CylinderGeometry(1.6, 1.9, 0.8, 8);
  const baseMesh = new THREE.Mesh(baseGeom, m.stoneMat);
  baseMesh.position.y = 0.4;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Level indicator ring around base
  const ringGeom = new THREE.TorusGeometry(1.8, 0.1, 6, 16);
  const ringMesh = new THREE.Mesh(ringGeom, level > 1 ? m.goldMat : m.darkMetalMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.2;
  group.add(ringMesh);

  if (type === 'crossbow') {
    // 1. Crossbow Spire: Stone pillar + wooden platform + rotating arbalest ballista
    const shaftGeom = new THREE.CylinderGeometry(1.2, 1.4, 3.2, 8);
    const shaftMesh = new THREE.Mesh(shaftGeom, m.stoneMat);
    shaftMesh.position.y = 2.4;
    shaftMesh.castShadow = true;
    group.add(shaftMesh);

    // Wooden deck with crenellations
    const deckGeom = new THREE.CylinderGeometry(1.7, 1.5, 0.4, 8);
    const deckMesh = new THREE.Mesh(deckGeom, m.woodMat);
    deckMesh.position.y = 4.1;
    group.add(deckMesh);

    // Rotating Ballista Turret Head
    const turretHead = new THREE.Group();
    turretHead.name = 'TurretHead';
    turretHead.position.y = 4.5;

    // Turntable mount
    const mountGeom = new THREE.BoxGeometry(0.6, 0.5, 0.6);
    const mountMesh = new THREE.Mesh(mountGeom, m.steelMat);
    turretHead.add(mountMesh);

    // Crossbow Stock
    const stockGeom = new THREE.BoxGeometry(0.3, 0.3, 2.2);
    const stockMesh = new THREE.Mesh(stockGeom, m.woodMat);
    stockMesh.position.set(0, 0.3, 0.4);
    turretHead.add(stockMesh);

    // Twin Spring Bow Limbs
    const bowGeom = new THREE.BoxGeometry(2.4, 0.15, 0.2);
    const bowMesh = new THREE.Mesh(bowGeom, m.steelMat);
    bowMesh.position.set(0, 0.3, 1.2);
    turretHead.add(bowMesh);

    // Steel Bolt in groove
    const boltGeom = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 4);
    const boltMesh = new THREE.Mesh(boltGeom, m.goldMat);
    boltMesh.rotation.x = Math.PI / 2;
    boltMesh.position.set(0, 0.4, 0.6);
    turretHead.add(boltMesh);

    group.add(turretHead);
  } else if (type === 'arcane') {
    // 2. Arcane Focus Spire: Ornate spiral pillar with levitating crystal and orbiters
    const spireGeom = new THREE.CylinderGeometry(0.8, 1.3, 4.2, 6);
    const spireMesh = new THREE.Mesh(spireGeom, m.darkStoneMat);
    spireMesh.position.y = 2.8;
    spireMesh.castShadow = true;
    group.add(spireMesh);

    // Gold rune rings wrapping pillar
    for (let r = 1; r <= 3; r++) {
      const runeRing = new THREE.Mesh(new THREE.TorusGeometry(1.1 - r * 0.1, 0.08, 6, 12), m.goldMat);
      runeRing.rotation.x = Math.PI / 2;
      runeRing.position.y = 1.5 + r * 1.0;
      group.add(runeRing);
    }

    // Levitating Arcane Sapphire Core
    const crystalGeom = new THREE.OctahedronGeometry(1.1, 0);
    const crystalMesh = new THREE.Mesh(crystalGeom, m.crystalMat);
    crystalMesh.name = 'ArcaneCrystal';
    crystalMesh.position.y = 5.8;
    group.add(crystalMesh);

    // 3 Orbiting focus shards
    for (let s = 0; s < 3; s++) {
      const angle = (s * Math.PI * 2) / 3;
      const shardGeom = new THREE.ConeGeometry(0.25, 0.8, 4);
      const shardMesh = new THREE.Mesh(shardGeom, m.goldMat);
      shardMesh.position.set(Math.cos(angle) * 1.6, 5.8 + Math.sin(angle) * 0.3, Math.sin(angle) * 1.6);
      shardMesh.name = `OrbitShard_${s}`;
      group.add(shardMesh);
    }
  } else if (type === 'catapult') {
    // 3. Alchemical Trebuchet / Catapult: Oak timber A-frame, iron counterweight, throwing arm
    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.2, 0.3), m.woodMat);
    frameLeft.position.set(-1.0, 2.0, 0);
    frameLeft.rotation.z = -0.2;
    group.add(frameLeft);

    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.2, 0.3), m.woodMat);
    frameRight.position.set(1.0, 2.0, 0);
    frameRight.rotation.z = 0.2;
    group.add(frameRight);

    // Cross brace
    const crossBrace = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 0.3), m.woodMat);
    crossBrace.position.set(0, 1.6, 0);
    group.add(crossBrace);

    // Pivot axle
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.4, 8), m.steelMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, 3.2, 0);
    group.add(axle);

    // Throwing Arm (Rotates around axle)
    const armGroup = new THREE.Group();
    armGroup.name = 'CatapultArm';
    armGroup.position.set(0, 3.2, 0);

    const armBeam = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 4.5), m.woodMat);
    armBeam.position.set(0, 0, 0.8);
    armGroup.add(armBeam);

    // Heavy iron counterweight box
    const weightBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.0), m.darkMetalMat);
    weightBox.position.set(0, -0.6, -1.2);
    armGroup.add(weightBox);

    // Sling basket with glowing incendiary boulder
    const basket = new THREE.Mesh(new THREE.SphereGeometry(0.4, 6, 6), m.woodMat);
    basket.position.set(0, 0.4, 3.0);
    armGroup.add(basket);

    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.38),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.8 })
    );
    rock.position.set(0, 0.7, 3.0);
    armGroup.add(rock);

    group.add(armGroup);
  } else if (type === 'thunder') {
    // 4. Thunder Rune Obelisk: Dark rune pillar with Tesla coils and glowing crystal
    const obeliskGeom = new THREE.CylinderGeometry(0.6, 1.2, 4.8, 4);
    const obeliskMesh = new THREE.Mesh(obeliskGeom, m.darkMetalMat);
    obeliskMesh.position.y = 3.0;
    obeliskMesh.castShadow = true;
    group.add(obeliskMesh);

    // Copper Tesla coil rings
    for (let c = 0; c < 4; c++) {
      const coil = new THREE.Mesh(
        new THREE.TorusGeometry(1.0 - c * 0.12, 0.07, 6, 16),
        new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 })
      );
      coil.rotation.x = Math.PI / 2;
      coil.position.y = 1.8 + c * 0.8;
      group.add(coil);
    }

    // Top Sparking Sphere
    const sparkSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 1.0 })
    );
    sparkSphere.name = 'ThunderCore';
    sparkSphere.position.y = 5.7;
    group.add(sparkSphere);
  } else if (type === 'paladin') {
    // 5. Paladin Bastion: Fortified stone redoubt with standing paladins
    const wallGeom = new THREE.CylinderGeometry(1.6, 1.8, 1.8, 6);
    const wallMesh = new THREE.Mesh(wallGeom, m.stoneMat);
    wallMesh.position.y = 1.6;
    group.add(wallMesh);

    // Holy banner
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.0, 4), m.steelMat);
    pole.position.set(0, 3.0, 0);
    group.add(pole);

    const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), m.bannerMat);
    banner.position.set(0.6, 3.5, 0);
    banner.rotation.y = Math.PI / 2;
    group.add(banner);

    // Paladin on watch with golden shield
    const paladin = new THREE.Group();
    paladin.position.set(0, 2.7, 0.5);

    const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 1.2, 6), m.steelMat);
    paladin.add(pBody);

    const pShield = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.15), m.goldMat);
    pShield.position.set(0, 0, 0.4);
    paladin.add(pShield);

    group.add(paladin);
  } else if (type === 'railgun') {
    // 6. Modern EM Railgun Turret: Armored pedestal + rotating twin electromagnetic rail barrel + glowing cyan core
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 2.2, 8), m.darkMetalMat);
    pedestal.position.y = 1.8;
    pedestal.castShadow = true;
    group.add(pedestal);

    // Rotating Turret Head
    const turretHead = new THREE.Group();
    turretHead.name = 'TurretHead';
    turretHead.position.y = 3.2;

    // Armored Breech Housing
    const breech = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 2.2), m.darkMetalMat);
    breech.castShadow = true;
    turretHead.add(breech);

    // Side Capacitor Banks
    [-0.95, 0.95].forEach((cx) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.8, 8), m.steelMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(cx, 0, -0.2);
      turretHead.add(cap);
    });

    // Twin Parallel Accelerator Rails
    const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
    [-0.28, 0.28].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.35, 3.6), railMat);
      rail.position.set(rx, 0.05, 1.9);
      rail.castShadow = true;
      turretHead.add(rail);
    });

    // Glowing Cyan Plasma Conduit between rails
    const plasmaMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.5,
    });
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 3.4), plasmaMat);
    core.position.set(0, 0.05, 1.8);
    turretHead.add(core);

    group.add(turretHead);
  } else if (type === 'tesla_coil') {
    // 7. Modern High-Voltage Tesla Spire: Industrial transformer bunker + multi-stage porcelain insulator + dual corona rings
    const bunker = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.4, 2.3), m.darkMetalMat);
    bunker.position.y = 1.4;
    bunker.castShadow = true;
    group.add(bunker);

    // Central High-Voltage Insulator Column
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 3.6, 12), m.steelMat);
    column.position.y = 3.8;
    column.castShadow = true;
    group.add(column);

    // Glowing Electric Coil Rings
    const arcMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.4,
      metalness: 0.8,
      roughness: 0.2,
    });
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95 - i * 0.06, 0.08, 8, 20), arcMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 2.5 + i * 0.75;
      group.add(ring);
    }

    // Top Corona Discharge Toroid + Plasma Sphere
    const topToroid = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.22, 10, 24), m.steelMat);
    topToroid.rotation.x = Math.PI / 2;
    topToroid.position.y = 5.6;
    group.add(topToroid);

    const plasmaOrb = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 12), arcMat);
    plasmaOrb.name = 'ArcaneCrystal';
    plasmaOrb.position.y = 6.2;
    group.add(plasmaOrb);
  } else if (type === 'sam_battery') {
    // 8. Modern SAM Anti-Air Missile Battery: Armored mount + rotating 4-cell launcher + radar dish
    const mountBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.65, 1.8, 8), m.camoMat);
    mountBase.position.y = 1.6;
    mountBase.castShadow = true;
    group.add(mountBase);

    const turretHead = new THREE.Group();
    turretHead.name = 'TurretHead';
    turretHead.position.y = 2.9;

    // Turret Swivel Yoke
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4), m.darkMetalMat);
    turretHead.add(yoke);

    // Angled 4-Cell Missile Pod
    const podGroup = new THREE.Group();
    podGroup.position.set(0, 0.7, 0.1);
    podGroup.rotation.x = -0.38; // Angled skyward

    const podBox = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 2.3), m.camoMat);
    podBox.castShadow = true;
    podGroup.add(podBox);

    // 4 Visible Missile Warhead Cones inside cells
    const warheadOffsets = [
      [-0.42, 0.3],
      [0.42, 0.3],
      [-0.42, -0.3],
      [0.42, -0.3],
    ];
    warheadOffsets.forEach(([wx, wy]) => {
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 8), m.royalRedMat);
      nose.rotation.x = Math.PI / 2;
      nose.position.set(wx, wy, 1.25);
      podGroup.add(nose);
    });

    turretHead.add(podGroup);

    // Top Tracking Radar Dish
    const radarDish = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.15, 0.25, 12), m.steelMat);
    radarDish.rotation.x = Math.PI / 3;
    radarDish.position.set(0, 1.65, -0.5);
    turretHead.add(radarDish);

    group.add(turretHead);
  }

  return group;
}

// 3. Procedural Modernized Goblin & Orc Enemy Models (3-12 parts each!)
export function createEnemyModel(type: EnemyType, m: GameMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = `Enemy_${type}`;

  if (type === 'goblin_raider') {
    // 1. Goblin Raider: Green goblin with tactical helmet, web vest & AK-47 assault rifle
    // Legs
    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 4), m.camoMat);
    leftLeg.position.set(-0.25, 0.3, 0);
    group.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 4), m.camoMat);
    rightLeg.position.set(0.25, 0.3, 0);
    group.add(rightLeg);

    // Torso with tactical vest
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.7, 0.4), m.camoMat);
    torso.position.y = 0.9;
    torso.castShadow = true;
    group.add(torso);

    // Goblin Head (green skin, pointed ears)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 6), m.goblinSkinMat);
    head.position.set(0, 1.45, 0);
    head.castShadow = true;
    group.add(head);

    // Goblin pointed ears
    const leftEar = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 4), m.goblinSkinMat);
    leftEar.position.set(-0.4, 1.5, 0);
    leftEar.rotation.z = 1.2;
    group.add(leftEar);

    const rightEar = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 4), m.goblinSkinMat);
    rightEar.position.set(0.4, 1.5, 0);
    rightEar.rotation.z = -1.2;
    group.add(rightEar);

    // Kevlar Military Helmet
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.38, 6, 6, 0, Math.PI * 2, 0, Math.PI / 2), m.darkMetalMat);
    helmet.position.set(0, 1.55, 0);
    group.add(helmet);

    // Modern Assault Rifle (AK-47 style)
    const rifle = new THREE.Group();
    rifle.name = 'Weapon';
    rifle.position.set(0.35, 0.9, 0.4);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 4), m.darkMetalMat);
    barrel.rotation.x = Math.PI / 2;
    rifle.add(barrel);

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.15), m.darkMetalMat);
    mag.position.set(0, -0.2, 0.1);
    rifle.add(mag);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.3), m.woodMat);
    stock.position.set(0, 0, -0.4);
    rifle.add(stock);

    group.add(rifle);
  } else if (type === 'goblin_suicide') {
    // 2. Goblin Suicide Bomber: Fast runner with red C4 bundle & spark fuse
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.4), m.goblinSkinMat);
    torso.position.y = 0.8;
    torso.rotation.x = 0.3; // Leaning forward in dead sprint
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), m.goblinSkinMat);
    head.position.set(0, 1.25, 0.2);
    group.add(head);

    // C4 Explosive Pack strapped to chest (Bright red with timer)
    const c4Pack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.3), m.royalRedMat);
    c4Pack.position.set(0, 0.85, 0.35);
    group.add(c4Pack);

    // Dynamite sticks strapped to back
    const dynamite = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 4), m.royalRedMat);
    dynamite.rotation.z = Math.PI / 2;
    dynamite.position.set(0, 0.9, -0.25);
    group.add(dynamite);

    // Twin Rocket Thruster on heels
    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.4, 4), m.steelMat);
    thruster.position.set(0, 0.4, -0.3);
    thruster.rotation.x = 0.4;
    group.add(thruster);
  } else if (type === 'tactical_drone') {
    // 3. Tactical Drone: Sleek quadcopter with 4 rotors and camera gimbal
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.8), m.darkMetalMat);
    chassis.position.y = 3.5; // Flying height!
    group.add(chassis);

    // 4 Quad arms
    const armCoords = [
      [-0.7, 0.7],
      [0.7, 0.7],
      [-0.7, -0.7],
      [0.7, -0.7],
    ];
    armCoords.forEach(([ax, az], i) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 4), m.steelMat);
      arm.position.set(ax * 0.5, 3.5, az * 0.5);
      arm.rotation.z = Math.PI / 2;
      group.add(arm);

      // Motor pod
      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 6), m.darkMetalMat);
      motor.position.set(ax, 3.55, az);
      group.add(motor);

      // Spinning rotor blade
      const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.02, 0.08), m.steelMat);
      rotor.position.set(ax, 3.66, az);
      rotor.name = `DroneRotor_${i}`;
      group.add(rotor);
    });

    // Hanging gimbal camera with glowing targeting eye
    const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), m.steelMat);
    gimbal.position.set(0, 3.3, 0.2);
    group.add(gimbal);

    const laserEye = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 4, 4),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 })
    );
    laserEye.position.set(0, 3.25, 0.35);
    group.add(laserEye);

    // Underbelly Mortar Bomb
    const bomb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.5, 6), m.darkMetalMat);
    bomb.rotation.x = Math.PI / 2;
    bomb.position.set(0, 3.2, -0.1);
    group.add(bomb);
  } else if (type === 'orc_rpg') {
    // 4. Orc RPG Rocket Gunner: Muscular green orc carrying shoulder RPG-7
    // Legs in camo pants
    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 1.0, 6), m.camoMat);
    leftLeg.position.set(-0.4, 0.5, 0);
    group.add(leftLeg);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 1.0, 6), m.camoMat);
    rightLeg.position.set(0.4, 0.5, 0);
    group.add(rightLeg);

    // Heavy Orc Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 0.7), m.orcSkinMat);
    torso.position.y = 1.45;
    torso.castShadow = true;
    group.add(torso);

    // Kevlar Plate Carrier Vest
    const vest = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.8, 0.8), m.camoMat);
    vest.position.y = 1.45;
    group.add(vest);

    // Orc Head with tusks & ballistic goggles
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), m.orcSkinMat);
    head.position.set(0, 2.25, 0.1);
    group.add(head);

    // Tusks
    const tuskL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 4), m.steelMat);
    tuskL.position.set(-0.2, 2.1, 0.45);
    tuskL.rotation.x = -0.5;
    group.add(tuskL);
    const tuskR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 4), m.steelMat);
    tuskR.position.set(0.2, 2.1, 0.45);
    tuskR.rotation.x = -0.5;
    group.add(tuskR);

    // Tactical Goggles
    const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.25), m.darkMetalMat);
    goggles.position.set(0, 2.35, 0.4);
    group.add(goggles);

    // RPG-7 Rocket Launcher on shoulder
    const rpg = new THREE.Group();
    rpg.name = 'Weapon';
    rpg.position.set(0.55, 1.9, 0.2);

    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 8), m.darkStoneMat);
    tube.rotation.x = Math.PI / 2;
    rpg.add(tube);

    // Conical warhead tip
    const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 8), m.camoMat);
    warhead.rotation.x = Math.PI / 2;
    warhead.position.set(0, 0, 1.3);
    rpg.add(warhead);

    group.add(rpg);
  } else if (type === 'orc_juggernaut') {
    // 5. Orc Minigun Juggernaut: Huge heavy armored orc with 6-barrel minigun
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 1.1), m.darkMetalMat);
    torso.position.y = 1.6;
    torso.castShadow = true;
    group.add(torso);

    // Heavy shoulder pauldrons
    const pauldronL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.9), m.steelMat);
    pauldronL.position.set(-1.1, 2.2, 0);
    group.add(pauldronL);

    const pauldronR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.9), m.steelMat);
    pauldronR.position.set(1.1, 2.2, 0);
    group.add(pauldronR);

    // Welding visor helmet
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), m.darkMetalMat);
    helm.position.set(0, 2.6, 0.1);
    group.add(helm);

    const visorSlit = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.12, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.0 })
    );
    visorSlit.position.set(0, 2.65, 0.52);
    group.add(visorSlit);

    // Massive 6-Barrel Gatling Gun
    const minigun = new THREE.Group();
    minigun.name = 'Minigun';
    minigun.position.set(0.7, 1.3, 0.8);

    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 8), m.darkMetalMat);
    housing.rotation.x = Math.PI / 2;
    minigun.add(housing);

    // Rotating 6 barrels
    const barrelsGroup = new THREE.Group();
    barrelsGroup.name = 'Barrels';
    for (let b = 0; b < 6; b++) {
      const bAngle = (b * Math.PI * 2) / 6;
      const bMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 4), m.steelMat);
      bMesh.rotation.x = Math.PI / 2;
      bMesh.position.set(Math.cos(bAngle) * 0.18, Math.sin(bAngle) * 0.18, 0.9);
      barrelsGroup.add(bMesh);
    }
    minigun.add(barrelsGroup);

    // Ammo drum & belt
    const ammoDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.5, 8), m.darkStoneMat);
    ammoDrum.position.set(-0.4, -0.4, 0);
    minigun.add(ammoDrum);

    group.add(minigun);
  } else if (type === 'orc_technical') {
    // 6. Orc Armored Technical Truck: Military pickup truck with mounted heavy machine gun
    // Truck Chassis / Body
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 3.6), m.camoMat);
    chassis.position.y = 1.0;
    chassis.castShadow = true;
    group.add(chassis);

    // Armored Cab / Windshield
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 1.6), m.darkMetalMat);
    cab.position.set(0, 1.7, 0.3);
    group.add(cab);

    // Slitted armor plates over windshield
    const louvers = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.1), m.steelMat);
    louvers.position.set(0, 1.6, 1.15);
    group.add(louvers);

    // 4 Heavy all-terrain tires
    const tirePositions = [
      [-1.1, 0.5, 1.1],
      [1.1, 0.5, 1.1],
      [-1.1, 0.5, -1.1],
      [1.1, 0.5, -1.1],
    ];
    tirePositions.forEach(([tx, ty, tz], i) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 10), m.tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(tx, ty, tz);
      tire.name = `Tire_${i}`;
      group.add(tire);
    });

    // Rear bed mounted .50 cal machine gun turret
    const gunMount = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.8, 6), m.darkMetalMat);
    gunMount.position.set(0, 1.6, -0.9);
    group.add(gunMount);

    const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 6), m.steelMat);
    gunBarrel.rotation.x = Math.PI / 2;
    gunBarrel.position.set(0, 2.0, -0.4);
    group.add(gunBarrel);
  } else {
    // 7. Cyborg Orc Warlord 'Ironclaw' (Boss)
    // Giant muscular cybernetic body
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 1.4), m.orcSkinMat);
    torso.position.y = 2.4;
    torso.castShadow = true;
    group.add(torso);

    // Exoskeleton Cybernetic Chest Plate
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.6, 1.5), m.darkMetalMat);
    chestPlate.position.y = 2.5;
    group.add(chestPlate);

    // Left Arm: Giant Hydraulic Power Claw
    const clawArm = new THREE.Group();
    clawArm.name = 'IronClaw';
    clawArm.position.set(-1.6, 2.2, 0.6);

    const clawUpper = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.8), m.steelMat);
    clawArm.add(clawUpper);

    // 3 Sharp Pincer Blades
    for (let c = -1; c <= 1; c++) {
      const pincer = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.0, 4), m.steelMat);
      pincer.rotation.x = Math.PI / 2;
      pincer.position.set(c * 0.3, -0.9, 0.5);
      clawArm.add(pincer);
    }
    group.add(clawArm);

    // Right Arm: Missile Pod Launcher
    const pod = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.8), m.darkMetalMat);
    pod.position.set(1.6, 2.8, 0.4);
    group.add(pod);

    // 4 Red Missile Tips inside pod
    for (let my = -0.25; my <= 0.25; my += 0.5) {
      for (let mx = -0.25; mx <= 0.25; mx += 0.5) {
        const mTip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 4), m.royalRedMat);
        mTip.rotation.x = Math.PI / 2;
        mTip.position.set(1.6 + mx, 2.8 + my, 1.35);
        group.add(mTip);
      }
    }

    // Cybernetic Orc Head with Horns & Glowing Red Eye Lens
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), m.orcSkinMat);
    head.position.set(0, 3.8, 0.2);
    group.add(head);

    const cyberEye = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff0000, emissiveIntensity: 2.0 })
    );
    cyberEye.position.set(-0.3, 3.9, 0.78);
    group.add(cyberEye);

    // Mechanical Back Spikes & Exhaust pipes
    for (let ep = -0.6; ep <= 0.6; ep += 1.2) {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.6, 6), m.darkMetalMat);
      exhaust.position.set(ep, 3.2, -0.9);
      exhaust.rotation.x = -0.3;
      group.add(exhaust);
    }
  }

  return group;
}

// 4. Stylized Medieval Scenery: Pine Trees, Rocks, Barricades, Moat Water
export function createScenery(m: GameMaterials): THREE.Group {
  const scenery = new THREE.Group();
  scenery.name = 'Scenery';

  // Pine tree prototype
  const treePositions = [
    [-28, 6], [-26, -4], [-22, -14], [-30, -12],
    [-10, -18], [-12, 22], [-4, 18], [-2, 24],
    [8, 22], [14, 26], [6, -18], [12, -16],
    [-6, 4], [2, 1], [-20, 2],
  ];

  treePositions.forEach(([tx, tz], idx) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 1.8, 5), m.woodMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    tree.add(trunk);

    const foliageColors = [0x166534, 0x15803d, 0x14532d];
    for (let layer = 0; layer < 3; layer++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(2.2 - layer * 0.5, 2.2, 6),
        new THREE.MeshStandardMaterial({
          color: foliageColors[(idx + layer) % 3],
          roughness: 0.9,
        })
      );
      cone.position.y = 2.2 + layer * 1.3;
      cone.castShadow = true;
      tree.add(cone);
    }
    scenery.add(tree);
  });

  // Rocks & Boulders scattered along ridges
  const rockPositions = [
    [-18, 14], [-12, -8], [-2, -14], [8, -6],
    [16, -12], [-24, 20], [-8, 20], [18, 20],
  ];
  rockPositions.forEach(([rx, rz]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + Math.random() * 0.8), m.darkStoneMat);
    rock.position.set(rx, 0.6, rz);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    scenery.add(rock);
  });

  // Moat Water plane in front of castle
  const moatGeom = new THREE.PlaneGeometry(12, 34);
  const moat = new THREE.Mesh(moatGeom, m.waterMat);
  moat.rotation.x = -Math.PI / 2;
  moat.position.set(16, 0.05, 4);
  scenery.add(moat);

  // Stone Bridge over moat
  const bridgePillarL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 6), m.stoneMat);
  bridgePillarL.position.set(15, 0.75, 12);
  scenery.add(bridgePillarL);

  const bridgePillarR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 6), m.stoneMat);
  bridgePillarR.position.set(19, 0.75, 12);
  scenery.add(bridgePillarR);

  return scenery;
}
