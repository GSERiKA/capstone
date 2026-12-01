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

  // 5. Weathered Cast-Steel Tank Armor Texture (Chipped paint, grime & subtle rust)
  const slugCanvas = document.createElement('canvas');
  slugCanvas.width = 256;
  slugCanvas.height = 256;
  const tctx = slugCanvas.getContext('2d')!;
  tctx.fillStyle = '#999789'; // Warm weathered cast-steel grey-olive
  tctx.fillRect(0, 0, 256, 256);

  // Mottled grime & cast metal pitting
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 5;
    const pick = Math.random();
    if (pick < 0.45) {
      tctx.fillStyle = 'rgba(52, 50, 44, 0.28)'; // dark grime
    } else if (pick < 0.78) {
      tctx.fillStyle = 'rgba(182, 180, 166, 0.26)'; // scratched highlight
    } else {
      tctx.fillStyle = 'rgba(118, 72, 42, 0.34)'; // weathered rust spot
    }
    tctx.beginPath();
    tctx.arc(x, y, r, 0, Math.PI * 2);
    tctx.fill();
  }

  // Welded panel seams & corner rivets
  tctx.strokeStyle = 'rgba(35, 34, 30, 0.55)';
  tctx.lineWidth = 2;
  tctx.strokeRect(4, 4, 248, 248);
  tctx.beginPath();
  tctx.moveTo(0, 128);
  tctx.lineTo(256, 128);
  tctx.moveTo(128, 0);
  tctx.lineTo(128, 256);
  tctx.stroke();

  tctx.fillStyle = '#3f3d36';
  for (let p = 18; p <= 238; p += 36) {
    tctx.beginPath();
    tctx.arc(p, 14, 2.5, 0, Math.PI * 2);
    tctx.arc(p, 242, 2.5, 0, Math.PI * 2);
    tctx.fill();
  }

  const slugArmorTexture = new THREE.CanvasTexture(slugCanvas);
  slugArmorTexture.wrapS = THREE.RepeatWrapping;
  slugArmorTexture.wrapT = THREE.RepeatWrapping;
  slugArmorTexture.colorSpace = THREE.SRGBColorSpace;

  // 6. Mini Rear Pennant Flag Texture (Red / Yellow / Green tactical stripes)
  const flagCanvas = document.createElement('canvas');
  flagCanvas.width = 64;
  flagCanvas.height = 64;
  const fctx = flagCanvas.getContext('2d')!;
  fctx.fillStyle = '#dc2626';
  fctx.fillRect(0, 0, 64, 64);
  fctx.fillStyle = '#facc15';
  fctx.fillRect(0, 16, 64, 14);
  fctx.fillRect(0, 42, 64, 10);
  fctx.fillStyle = '#15803d';
  fctx.beginPath();
  fctx.moveTo(0, 0);
  fctx.lineTo(26, 0);
  fctx.lineTo(0, 26);
  fctx.closePath();
  fctx.fill();
  const slugFlagTexture = new THREE.CanvasTexture(flagCanvas);
  slugFlagTexture.colorSpace = THREE.SRGBColorSpace;

  return {
    stoneTexture,
    bannerTexture,
    camoTexture,
    groundTexture,
    slugArmorTexture,
    slugFlagTexture,
  };
}

// Global material cache
export class GameMaterials {
  public stoneMat: THREE.MeshStandardMaterial;
  public darkStoneMat: THREE.MeshStandardMaterial;
  public woodMat: THREE.MeshStandardMaterial;
  public darkTimberMat: THREE.MeshStandardMaterial;
  public plasterMat: THREE.MeshStandardMaterial;
  public terracottaMat: THREE.MeshStandardMaterial;
  public slateRoofMat: THREE.MeshStandardMaterial;
  public windowGlowMat: THREE.MeshStandardMaterial;
  public canvasWhiteMat: THREE.MeshStandardMaterial;
  public emberMat: THREE.MeshStandardMaterial;
  public cobblePlazaMat: THREE.MeshStandardMaterial;
  public goldMat: THREE.MeshStandardMaterial;
  public steelMat: THREE.MeshStandardMaterial;
  public darkMetalMat: THREE.MeshStandardMaterial;
  public royalRedMat: THREE.MeshStandardMaterial;
  public royalBlueMat: THREE.MeshStandardMaterial;
  public bannerMat: THREE.MeshStandardMaterial;
  public waterMat: THREE.MeshStandardMaterial;
  public groundMat: THREE.MeshStandardMaterial;
  public pathMat: THREE.MeshStandardMaterial;
  public crystalMat: THREE.MeshStandardMaterial;
  public orcSkinMat: THREE.MeshStandardMaterial;
  public goblinSkinMat: THREE.MeshStandardMaterial;
  public camoMat: THREE.MeshStandardMaterial;
  public tireMat: THREE.MeshStandardMaterial;
  public slugArmorMat: THREE.MeshStandardMaterial;
  public slugDarkTrimMat: THREE.MeshStandardMaterial;
  public slugTreadMat: THREE.MeshStandardMaterial;
  public slugSpringMat: THREE.MeshStandardMaterial;
  public slugRustMat: THREE.MeshStandardMaterial;
  public slugFlagMat: THREE.MeshStandardMaterial;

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
    this.darkTimberMat = new THREE.MeshStandardMaterial({
      color: 0x451a03,
      roughness: 0.82,
      metalness: 0.04,
    });
    this.plasterMat = new THREE.MeshStandardMaterial({
      color: 0xe7dcc8,
      roughness: 0.92,
      metalness: 0.0,
    });
    this.terracottaMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.78,
      metalness: 0.05,
    });
    this.slateRoofMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.72,
      metalness: 0.12,
    });
    this.windowGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      roughness: 0.2,
      metalness: 0.1,
    });
    this.canvasWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf5f5f4,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    this.emberMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.6,
      roughness: 0.4,
    });
    const plazaTex = textures.stoneTexture.clone();
    plazaTex.needsUpdate = true;
    plazaTex.repeat.set(10, 10);
    this.cobblePlazaMat = new THREE.MeshStandardMaterial({
      map: plazaTex,
      color: 0xb5afa6,
      roughness: 0.92,
      metalness: 0.04,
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
    this.royalBlueMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.55,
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
    this.slugArmorMat = new THREE.MeshStandardMaterial({
      map: textures.slugArmorTexture,
      roughness: 0.62,
      metalness: 0.42,
    });
    this.slugDarkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x2c2d2a,
      roughness: 0.36,
      metalness: 0.78,
    });
    this.slugTreadMat = new THREE.MeshStandardMaterial({
      color: 0x252623,
      roughness: 0.92,
      metalness: 0.12,
    });
    this.slugSpringMat = new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      roughness: 0.2,
      metalness: 0.92,
    });
    this.slugRustMat = new THREE.MeshStandardMaterial({
      color: 0x6b442a,
      roughness: 0.85,
      metalness: 0.3,
    });
    this.slugFlagMat = new THREE.MeshStandardMaterial({
      map: textures.slugFlagTexture,
      roughness: 0.65,
      metalness: 0.05,
      side: THREE.DoubleSide,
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

// Helper: Composite Medieval Half-Timbered Village House (grounded at bottom-center)
function createVillageHouse(
  m: GameMaterials,
  opts: { width: number; depth: number; stories: 1 | 2; roofStyle: 'terracotta' | 'slate' | 'red' }
): THREE.Group {
  const house = new THREE.Group();
  const { width, depth, stories, roofStyle } = opts;
  const stoneH = 1.25;
  const upperH = stories === 2 ? 1.85 : 0.9;
  const totalWallH = stoneH + upperH;

  // Stone Foundation & Ground Floor
  const base = new THREE.Mesh(new THREE.BoxGeometry(width, stoneH, depth), m.stoneMat);
  base.position.y = stoneH / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  house.add(base);

  // Upper Plaster Half-Timbered Story (slightly jetted outward on 2-story townhouses)
  const overhang = stories === 2 ? 0.25 : 0.04;
  const upper = new THREE.Mesh(
    new THREE.BoxGeometry(width + overhang, upperH, depth + overhang),
    m.plasterMat
  );
  upper.position.y = stoneH + upperH / 2;
  upper.castShadow = true;
  upper.receiveShadow = true;
  house.add(upper);

  // Horizontal Timber Belt & Corner Posts
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(width + overhang + 0.12, 0.16, depth + overhang + 0.12),
    m.darkTimberMat
  );
  belt.position.y = stoneH;
  house.add(belt);

  const cornerX = (width + overhang) / 2;
  const cornerZ = (depth + overhang) / 2;
  [
    [-cornerX, -cornerZ],
    [cornerX, -cornerZ],
    [-cornerX, cornerZ],
    [cornerX, cornerZ],
  ].forEach(([cx, cz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, upperH, 0.18), m.darkTimberMat);
    post.position.set(cx, stoneH + upperH / 2, cz);
    house.add(post);
  });

  // Pitched Gable Roof (2 angled slabs + ridge beam)
  const roofMat =
    roofStyle === 'terracotta' ? m.terracottaMat : roofStyle === 'slate' ? m.slateRoofMat : m.royalRedMat;
  const roofHeight = 1.55;
  const halfSpan = (depth + overhang + 0.7) / 2;
  const slopeLen = Math.sqrt(halfSpan * halfSpan + roofHeight * roofHeight);
  const slopeAngle = Math.atan2(roofHeight, halfSpan);
  const roofWidth = width + overhang + 0.65;

  const leftSlope = new THREE.Mesh(new THREE.BoxGeometry(roofWidth, 0.2, slopeLen), roofMat);
  leftSlope.position.set(0, totalWallH + roofHeight / 2 - 0.05, -halfSpan / 2);
  leftSlope.rotation.x = -slopeAngle;
  leftSlope.castShadow = true;
  house.add(leftSlope);

  const rightSlope = new THREE.Mesh(new THREE.BoxGeometry(roofWidth, 0.2, slopeLen), roofMat);
  rightSlope.position.set(0, totalWallH + roofHeight / 2 - 0.05, halfSpan / 2);
  rightSlope.rotation.x = slopeAngle;
  rightSlope.castShadow = true;
  house.add(rightSlope);

  // Ridge Beam
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(roofWidth + 0.1, 0.22, 0.22), m.darkTimberMat);
  ridge.position.set(0, totalWallH + roofHeight - 0.05, 0);
  house.add(ridge);

  // Gable End Triangles (approximated with stepped plaster cap)
  const gableFill = new THREE.Mesh(
    new THREE.ConeGeometry(halfSpan * 0.72, roofHeight, 4),
    m.plasterMat
  );
  gableFill.scale.set((width + overhang) / (halfSpan * 1.44), 0.92, 0.92);
  gableFill.rotation.y = Math.PI / 4;
  gableFill.position.set(0, totalWallH + roofHeight * 0.45, 0);
  house.add(gableFill);

  // Stone Chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.4, 0.55), m.darkStoneMat);
  chimney.position.set(width * 0.28, totalWallH + roofHeight * 0.75, -depth * 0.18);
  chimney.castShadow = true;
  house.add(chimney);

  // Wooden Front Door
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.05, 0.12), m.darkTimberMat);
  door.position.set(0, 0.52, depth / 2 + 0.02);
  house.add(door);

  // Warm Glowing Mullioned Windows (front + back)
  const winOffsets = width >= 3.4 ? [-0.95, 0.95] : [0];
  winOffsets.forEach((wx) => {
    const winF = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.62, 0.12), m.windowGlowMat);
    winF.position.set(wx, stoneH + upperH * 0.52, (depth + overhang) / 2 + 0.02);
    house.add(winF);

    const winB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.62, 0.12), m.windowGlowMat);
    winB.position.set(wx, stoneH + upperH * 0.52, -(depth + overhang) / 2 - 0.02);
    house.add(winB);
  });

  return house;
}

// Helper: Medieval Market Stall with striped awning & supply crates
function createMarketStall(m: GameMaterials, canopyMat: THREE.MeshStandardMaterial): THREE.Group {
  const stall = new THREE.Group();

  // Counter & Crates
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 1.1), m.woodMat);
  counter.position.set(0, 0.425, 0);
  counter.castShadow = true;
  stall.add(counter);

  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.65), m.darkTimberMat);
  crate.position.set(-0.7, 1.1, 0.05);
  stall.add(crate);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.75, 8), m.woodMat);
  barrel.position.set(1.5, 0.375, 0.15);
  stall.add(barrel);

  // 4 Timber Canopy Posts
  [
    [-1.15, -0.5],
    [1.15, -0.5],
    [-1.15, 0.5],
    [1.15, 0.5],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 5), m.darkTimberMat);
    post.position.set(px, 1.1, pz);
    stall.add(post);
  });

  // Slanted Striped Awning Roof
  const roofPrimary = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 1.65), canopyMat);
  roofPrimary.position.set(0, 2.22, 0);
  roofPrimary.rotation.x = 0.18;
  roofPrimary.castShadow = true;
  stall.add(roofPrimary);

  const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 1.68), m.canvasWhiteMat);
  roofStripe.position.set(0, 2.23, 0);
  roofStripe.rotation.x = 0.18;
  stall.add(roofStripe);

  return stall;
}

// Helper: Imperial Central Fountain
function createImperialFountain(m: GameMaterials): THREE.Group {
  const fountain = new THREE.Group();

  // Outer Octagonal Stone Basin
  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 0.85, 10), m.stoneMat);
  basinOuter.position.y = 0.425;
  basinOuter.receiveShadow = true;
  basinOuter.castShadow = true;
  fountain.add(basinOuter);

  // Shimmering Water Pool
  const waterDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.15, 10), m.waterMat);
  waterDisc.position.y = 0.82;
  fountain.add(waterDisc);

  // Central Pedestal & Upper Tier Basin
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 2.4, 8), m.stoneMat);
  pillar.position.y = 1.4;
  pillar.castShadow = true;
  fountain.add(pillar);

  const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.45, 0.45, 10), m.stoneMat);
  upperBowl.position.y = 2.05;
  fountain.add(upperBowl);

  // Golden Imperial Sun Finial
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), m.goldMat);
  orb.position.y = 3.15;
  orb.name = 'FountainCrest';
  fountain.add(orb);

  return fountain;
}

// Helper: Imperial Windmill with animated sails
function createImperialWindmill(m: GameMaterials): THREE.Group {
  const mill = new THREE.Group();

  const stoneBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.1, 2.2, 8), m.stoneMat);
  stoneBase.position.y = 1.1;
  stoneBase.castShadow = true;
  mill.add(stoneBase);

  const towerBody = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.5, 4.0, 8), m.plasterMat);
  towerBody.position.y = 4.2;
  towerBody.castShadow = true;
  mill.add(towerBody);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.0, 8), m.slateRoofMat);
  cap.position.y = 7.2;
  cap.castShadow = true;
  mill.add(cap);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.2), m.darkTimberMat);
  door.position.set(0, 0.6, 1.9);
  mill.add(door);

  // Rotating 4-Blade Sails Hub
  const hub = new THREE.Group();
  hub.name = 'WindmillBlades';
  hub.position.set(0, 5.7, 1.35);

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.7, 8), m.darkTimberMat);
  axle.rotation.x = Math.PI / 2;
  hub.add(axle);

  for (let i = 0; i < 4; i++) {
    const armGroup = new THREE.Group();
    armGroup.rotation.z = (i * Math.PI) / 2;

    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.6, 0.1), m.darkTimberMat);
    spar.position.y = 1.8;
    armGroup.add(spar);

    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.8, 0.04), m.canvasWhiteMat);
    sail.position.set(0.48, 2.0, 0.05);
    armGroup.add(sail);

    hub.add(armGroup);
  }
  mill.add(hub);

  return mill;
}

// Helper: Imperial Cathedral / Town Chapel
function createImperialCathedral(m: GameMaterials): THREE.Group {
  const chapel = new THREE.Group();

  // Main Nave
  const nave = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.8, 7.2), m.stoneMat);
  nave.position.set(0, 1.9, 0);
  nave.castShadow = true;
  nave.receiveShadow = true;
  chapel.add(nave);

  // Pitched Slate Roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.6, 4), m.slateRoofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(0.88, 1.0, 1.35);
  roof.position.set(0, 5.05, 0);
  roof.castShadow = true;
  chapel.add(roof);

  // Front Bell Spire Tower
  const belfry = new THREE.Mesh(new THREE.BoxGeometry(2.4, 7.6, 2.4), m.stoneMat);
  belfry.position.set(0, 3.8, 3.1);
  belfry.castShadow = true;
  chapel.add(belfry);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.75, 4.4, 4), m.royalRedMat);
  spire.rotation.y = Math.PI / 4;
  spire.position.set(0, 9.8, 3.1);
  spire.castShadow = true;
  chapel.add(spire);

  // Golden Finial Cross
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.3, 0.14), m.goldMat);
  crossV.position.set(0, 12.4, 3.1);
  chapel.add(crossV);

  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.14), m.goldMat);
  crossH.position.set(0, 12.6, 3.1);
  chapel.add(crossH);

  // Glowing Rose Window & Arched Portal
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.18, 12), m.windowGlowMat);
  rose.rotation.x = Math.PI / 2;
  rose.position.set(0, 4.2, 4.32);
  chapel.add(rose);

  const portal = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.9, 0.2), m.darkTimberMat);
  portal.position.set(0, 0.95, 4.3);
  chapel.add(portal);

  return chapel;
}

// Helper: Blacksmith Forge & Glowing Hearth
function createBlacksmithForge(m: GameMaterials): THREE.Group {
  const forge = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.25, 3.0), m.darkStoneMat);
  floor.position.y = 0.125;
  forge.add(floor);

  const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.2), m.stoneMat);
  hearth.position.set(-0.9, 0.9, -0.7);
  hearth.castShadow = true;
  forge.add(hearth);

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 2.8, 6), m.darkStoneMat);
  chimney.position.set(-0.9, 3.0, -0.7);
  forge.add(chimney);

  const embers = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), m.emberMat);
  embers.position.set(-0.85, 1.15, 0.0);
  forge.add(embers);

  // Anvil
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.4), m.darkMetalMat);
  anvil.position.set(0.6, 0.5, 0.4);
  forge.add(anvil);

  // Timber Posts + Slanted Roof
  [
    [-1.5, 1.2],
    [1.5, 1.2],
    [1.5, -1.2],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.18), m.darkTimberMat);
    post.position.set(px, 1.3, pz);
    forge.add(post);
  });

  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 3.3), m.terracottaMat);
  roof.position.set(0, 2.6, 0);
  roof.rotation.x = 0.12;
  roof.castShadow = true;
  forge.add(roof);

  return forge;
}

// Helper: Village Stone Well & Street Lamp
function createVillageWell(m: GameMaterials): THREE.Group {
  const well = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.8, 8), m.stoneMat);
  base.position.y = 0.4;
  well.add(base);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.1, 8), m.waterMat);
  water.position.y = 0.78;
  well.add(water);
  [-0.7, 0.7].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), m.darkTimberMat);
    post.position.set(px, 1.35, 0);
    well.add(post);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.85, 4), m.terracottaMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.35;
  well.add(roof);
  return well;
}

function createStreetLamp(m: GameMaterials): THREE.Group {
  const lamp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.8, 6), m.darkMetalMat);
  pole.position.y = 1.4;
  lamp.add(pole);
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), m.windowGlowMat);
  lantern.position.y = 2.95;
  lamp.add(lantern);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.25, 6), m.darkMetalMat);
  cap.position.y = 3.22;
  lamp.add(cap);
  return lamp;
}

// Helper: Fortified Curtain Wall Segment with battlements, buttresses & banners
function createCurtainWallSegment(
  m: GameMaterials,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  addBanners: boolean = true
): THREE.Group {
  const seg = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dx, dz);

  seg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
  seg.rotation.y = angle;

  const wallH = 5.4;
  const wallT = 2.0;

  // Main Stone Wall Body (aligned along local Z of length)
  const body = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, length), m.stoneMat);
  body.position.y = wallH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  seg.add(body);

  // Upper Stone Cornice Parapet
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(wallT + 0.45, 0.45, length), m.darkStoneMat);
  cornice.position.y = wallH + 0.15;
  seg.add(cornice);

  // Crenellations along both outer & inner lips
  const crenCount = Math.max(2, Math.floor(length / 2.2));
  const step = length / crenCount;
  for (let i = 0; i < crenCount; i++) {
    const cz = -length / 2 + step * (i + 0.5);
    const merlonA = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.0, 1.15), m.stoneMat);
    merlonA.position.set(wallT / 2 - 0.1, wallH + 0.75, cz);
    merlonA.castShadow = true;
    seg.add(merlonA);

    const merlonB = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 1.15), m.stoneMat);
    merlonB.position.set(-wallT / 2 + 0.1, wallH + 0.65, cz);
    seg.add(merlonB);
  }

  // Vertical Buttresses + Banners
  const buttressCount = Math.max(1, Math.floor(length / 6.5));
  for (let b = 1; b <= buttressCount; b++) {
    const bz = -length / 2 + (length / (buttressCount + 1)) * b;
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(wallT + 0.65, wallH * 0.85, 0.9), m.darkStoneMat);
    buttress.position.set(0, (wallH * 0.85) / 2, bz);
    seg.add(buttress);

    if (addBanners) {
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.8), m.bannerMat);
      banner.position.set(wallT / 2 + 0.36, wallH * 0.6, bz);
      banner.rotation.y = Math.PI / 2;
      seg.add(banner);
    }
  }

  return seg;
}

// Helper: Wall Perimeter Bastion Watchtower
function createWallBastionTower(m: GameMaterials, height: number = 8.4): THREE.Group {
  const tower = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.65, 1.2, 8), m.darkStoneMat);
  plinth.position.y = 0.6;
  plinth.receiveShadow = true;
  tower.add(plinth);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.3, height, 8), m.stoneMat);
  shaft.position.y = 1.2 + height / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  tower.add(shaft);

  // Upper Machicolation Collar
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.1, 1.1, 8), m.darkTimberMat);
  gallery.position.y = 1.2 + height + 0.35;
  tower.add(gallery);

  // Conical Imperial Crimson Roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.75, 3.8, 8), m.royalRedMat);
  roof.position.y = 1.2 + height + 2.7;
  roof.castShadow = true;
  tower.add(roof);

  // Gold Spire Finial
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), m.goldMat);
  finial.position.y = 1.2 + height + 4.7;
  tower.add(finial);

  return tower;
}

// 1B. EXPANDED IMPERIAL WALLED CITY & VILLAGE (확장된 제국 성곽 마을 + 황성 본성)
// Anchored so local (0, 0, 0) is the South Grand Imperial Gatehouse facing +Z towards the approaching enemy path!
export function createImperialCity(m: GameMaterials): THREE.Group {
  const city = new THREE.Group();
  city.name = 'ImperialCity';

  // Enclosure bounds: Local X [-10, +26] (36m wide), Local Z [0, -34] (34m deep)
  const minX = -10;
  const maxX = 26;
  const southZ = 0;
  const northZ = -34;

  // 1. Cobblestone Walled City Ground Plaza Terrace
  const plazaFloor = new THREE.Mesh(new THREE.BoxGeometry(maxX - minX, 0.14, southZ - northZ), m.cobblePlazaMat);
  plazaFloor.position.set((minX + maxX) / 2, 0.05, (southZ + northZ) / 2);
  plazaFloor.receiveShadow = true;
  city.add(plazaFloor);

  // Paved Imperial Boulevard & Cross Streets (slight Y offset >= 0.03 to prevent Z-fighting)
  const mainAve = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 12.0), m.pathMat);
  mainAve.position.set(0, 0.12, -5.8);
  mainAve.receiveShadow = true;
  city.add(mainAve);

  const eastWestRoad = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.08, 2.8), m.pathMat);
  eastWestRoad.position.set(6.5, 0.12, -9.5);
  eastWestRoad.receiveShadow = true;
  city.add(eastWestRoad);

  const palaceApproach = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 10.0), m.pathMat);
  palaceApproach.position.set(11.5, 0.12, -13.5);
  palaceApproach.receiveShadow = true;
  city.add(palaceApproach);

  // Central Circular Plaza Ring
  const plazaCircle = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.5, 0.09, 20), m.pathMat);
  plazaCircle.position.set(5.2, 0.12, -9.5);
  plazaCircle.receiveShadow = true;
  city.add(plazaCircle);

  // 2. GRAND IMPERIAL GATEHOUSE at local (0, 0, 0) facing +Z
  const gatehouse = new THREE.Group();
  gatehouse.name = 'ImperialGatehouse';

  // Twin Gatehouse Towers
  [-3.4, 3.4].forEach((gx) => {
    const gt = createWallBastionTower(m, 9.2);
    gt.position.set(gx, 0, 0.3);
    gatehouse.add(gt);
  });

  // Gate Arch Bridge & Battlements
  const gateArch = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 3.2), m.stoneMat);
  gateArch.position.set(0, 6.2, 0);
  gateArch.castShadow = true;
  gatehouse.add(gateArch);

  for (let i = -2.6; i <= 2.6; i += 1.3) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.65), m.stoneMat);
    merlon.position.set(i, 8.3, 1.35);
    gatehouse.add(merlon);
  }

  // Dark Gate Door & Iron Portcullis Bars
  const gateDoor = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.6, 0.5), m.darkMetalMat);
  gateDoor.position.set(0, 2.3, 0.8);
  gateDoor.name = 'CastleGateDoor';
  gatehouse.add(gateDoor);

  const barGeom = new THREE.CylinderGeometry(0.07, 0.07, 4.4, 4);
  for (let b = -1.5; b <= 1.5; b += 0.38) {
    const bar = new THREE.Mesh(barGeom, m.steelMat);
    bar.position.set(b, 2.3, 1.15);
    gatehouse.add(bar);
  }

  // Drawbridge Ramp & Iron Chains
  const drawbridge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 3.6), m.woodMat);
  drawbridge.position.set(0, 0.22, 2.7);
  drawbridge.receiveShadow = true;
  gatehouse.add(drawbridge);

  [-1.9, 1.9].forEach((cx) => {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.8, 4), m.darkMetalMat);
    chain.position.set(cx, 2.4, 2.4);
    chain.rotation.x = -0.65;
    gatehouse.add(chain);
  });

  // Hanging Imperial Banners & Flaming Gate Braziers
  [-2.1, 2.1].forEach((bx) => {
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.4), m.bannerMat);
    banner.position.set(bx, 6.0, 1.72);
    gatehouse.add(banner);

    const brazierStand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.1, 6), m.darkMetalMat);
    brazierStand.position.set(bx * 1.4, 0.55, 2.8);
    gatehouse.add(brazierStand);

    const flame = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), m.emberMat);
    flame.position.set(bx * 1.4, 1.35, 2.8);
    gatehouse.add(flame);
  });

  city.add(gatehouse);

  // 3. EXPANDED FORTIFIED CURTAIN WALLS enclosing the entire village
  city.add(createCurtainWallSegment(m, minX, southZ, -3.4, southZ, true));
  city.add(createCurtainWallSegment(m, 3.4, southZ, maxX, southZ, true));
  city.add(createCurtainWallSegment(m, minX, southZ, minX, northZ, true));
  city.add(createCurtainWallSegment(m, maxX, southZ, maxX, northZ, true));
  city.add(createCurtainWallSegment(m, minX, northZ, maxX, northZ, false));

  // 7 Perimeter Corner & Midpoint Bastion Watchtowers
  const towerCoords: Array<[number, number, number]> = [
    [minX, southZ, 8.6],
    [maxX, southZ, 8.6],
    [minX, northZ, 8.6],
    [maxX, northZ, 8.6],
    [14.8, southZ, 7.6],
    [minX, -17, 7.6],
    [maxX, -17, 7.6],
    [8, northZ, 7.6],
  ];
  towerCoords.forEach(([tx, tz, th]) => {
    const bt = createWallBastionTower(m, th);
    bt.position.set(tx, 0, tz);
    city.add(bt);
  });

  // 4. INNER IMPERIAL CITADEL (Preserved Original Castle Keep + Emperor/King!)
  const innerCitadel = createCastleKeep(m);
  innerCitadel.scale.setScalar(0.74);
  innerCitadel.position.set(12.0, 0.1, -23.5);
  innerCitadel.rotation.y = -0.18;
  city.add(innerCitadel);

  // 5. CENTRAL IMPERIAL FOUNTAIN PLAZA & STREETLAMPS
  const fountain = createImperialFountain(m);
  fountain.position.set(5.2, 0.14, -9.5);
  city.add(fountain);

  [
    [1.8, -6.5],
    [8.6, -6.5],
    [1.8, -12.5],
    [8.6, -12.5],
    [-2.4, -3.0],
    [2.4, -3.0],
  ].forEach(([lx, lz]) => {
    const lamp = createStreetLamp(m);
    lamp.position.set(lx, 0.14, lz);
    city.add(lamp);
  });

  // 6. BUSTLING MEDIEVAL VILLAGE HOUSES (10 varied half-timbered houses along streets)
  const houseSpecs: Array<{
    x: number;
    z: number;
    rotY: number;
    width: number;
    depth: number;
    stories: 1 | 2;
    roofStyle: 'terracotta' | 'slate' | 'red';
  }> = [
    // West Residential Quarter
    { x: -6.2, z: -5.2, rotY: Math.PI / 2, width: 3.4, depth: 2.8, stories: 2, roofStyle: 'terracotta' },
    { x: -6.2, z: -11.0, rotY: Math.PI / 2, width: 3.0, depth: 2.6, stories: 1, roofStyle: 'slate' },
    { x: -6.0, z: -16.5, rotY: Math.PI / 2, width: 3.6, depth: 2.9, stories: 2, roofStyle: 'red' },
    { x: -1.4, z: -16.2, rotY: 0, width: 3.1, depth: 2.5, stories: 1, roofStyle: 'terracotta' },
    { x: -1.6, z: -22.2, rotY: -Math.PI / 2, width: 3.4, depth: 2.6, stories: 2, roofStyle: 'slate' },
    // South-East Merchant & Residential Quarter
    { x: 14.5, z: -4.2, rotY: 0, width: 3.6, depth: 2.8, stories: 2, roofStyle: 'red' },
    { x: 19.6, z: -4.2, rotY: 0, width: 3.2, depth: 2.6, stories: 1, roofStyle: 'terracotta' },
    { x: 14.2, z: -12.8, rotY: Math.PI, width: 3.6, depth: 2.7, stories: 2, roofStyle: 'terracotta' },
    { x: 22.8, z: -15.5, rotY: -Math.PI / 2, width: 3.2, depth: 2.5, stories: 1, roofStyle: 'slate' },
    { x: 0.4, z: -29.5, rotY: 0, width: 3.6, depth: 2.8, stories: 2, roofStyle: 'terracotta' },
  ];

  houseSpecs.forEach((spec) => {
    const house = createVillageHouse(m, spec);
    house.position.set(spec.x, 0.14, spec.z);
    house.rotation.y = spec.rotY;
    city.add(house);
  });

  // 7. MARKET STALLS lining the Imperial Plaza & Avenue
  const stallSpecs: Array<{ x: number; z: number; rotY: number; blue: boolean }> = [
    { x: 7.4, z: -4.2, rotY: 0, blue: false },
    { x: 10.6, z: -4.2, rotY: 0, blue: true },
    { x: 9.8, z: -12.6, rotY: Math.PI, blue: false },
    { x: 3.2, z: -4.2, rotY: Math.PI / 2, blue: true },
  ];
  stallSpecs.forEach((s) => {
    const stall = createMarketStall(m, s.blue ? m.royalBlueMat : m.royalRedMat);
    stall.position.set(s.x, 0.14, s.z);
    stall.rotation.y = s.rotY;
    city.add(stall);
  });

  // 8. IMPERIAL CATHEDRAL (East Quarter)
  const cathedral = createImperialCathedral(m);
  cathedral.position.set(20.6, 0.14, -9.8);
  cathedral.rotation.y = -Math.PI / 2;
  city.add(cathedral);

  // 9. IMPERIAL WINDMILL (North-West Grain Corner)
  const windmill = createImperialWindmill(m);
  windmill.position.set(-5.6, 0.14, -27.8);
  windmill.rotation.y = 0.55;
  city.add(windmill);

  // 10. BLACKSMITH FORGE & VILLAGE WELL
  const forge = createBlacksmithForge(m);
  forge.position.set(-6.0, 0.14, -21.8);
  forge.rotation.y = Math.PI / 2;
  city.add(forge);

  const well = createVillageWell(m);
  well.position.set(-1.2, 0.14, -12.2);
  city.add(well);

  // 11. Ornamental Town Courtyard Trees inside the walls
  const townTreeCoords: Array<[number, number]> = [
    [-2.8, -30.5],
    [-8.0, -30.8],
    [23.2, -3.5],
    [23.5, -20.5],
    [23.5, -30.5],
    [-7.8, -8.0],
  ];
  townTreeCoords.forEach(([tx, tz], idx) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0.14, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.2, 5), m.woodMat);
    trunk.position.y = 0.6;
    tree.add(trunk);
    const foliage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.05, 0),
      new THREE.MeshStandardMaterial({
        color: idx % 2 === 0 ? 0x15803d : 0x166534,
        roughness: 0.9,
      })
    );
    foliage.position.y = 1.8;
    foliage.castShadow = true;
    tree.add(foliage);
    city.add(tree);
  });

  return city;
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
  } else if (type === 'metal_slug_tank') {
    // 7. Metal Slug SV-001 Style Heavy Mini-Tank (Multi-part composite: asymmetrical tracks, coil springs, louvered pods, dome turret & perforated cannon)

    // --- A. TWIN ASYMMETRICAL CATERPILLAR TRACK ASSEMBLIES (Left & Right) ---
    // Build a continuous sloped-wedge track belt profile in 2D (local X -> world Z, local Y -> world Y)
    const frontZ = 0.74;
    const frontY = 0.62;
    const frontR = 0.62;
    const rearZ = -0.94;
    const rearY = 0.44;
    const rearR = 0.44;

    const trackShape = new THREE.Shape();
    trackShape.moveTo(rearZ, 0.0);
    trackShape.lineTo(frontZ, 0.0);
    trackShape.absarc(frontZ, frontY, frontR, -Math.PI / 2, Math.PI * 0.62, false);
    trackShape.absarc(rearZ, rearY, rearR, Math.PI * 0.46, Math.PI * 1.5, false);
    trackShape.closePath();

    const trackExtrudeGeom = new THREE.ExtrudeGeometry(trackShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    // Rotate so 2D X -> +Z (forward), 2D Y -> +Y (up), extrude depth centered along X
    trackExtrudeGeom.rotateY(-Math.PI / 2);
    trackExtrudeGeom.translate(0.28, 0, 0);

    const sideSigns = [-1, 1];
    sideSigns.forEach((side, sideIdx) => {
      const tx = side * 0.94;

      // Main rubber-steel caterpillar belt
      const trackBelt = new THREE.Mesh(trackExtrudeGeom, m.slugTreadMat);
      trackBelt.position.set(tx, 0, 0);
      trackBelt.castShadow = true;
      trackBelt.receiveShadow = true;
      group.add(trackBelt);

      // Sculpted chunky tread cleats wrapping front arc, bottom & top runs
      for (let c = 0; c < 11; c++) {
        const theta = -Math.PI * 0.45 + (c / 10) * Math.PI * 1.1;
        const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 0.14), m.slugDarkTrimMat);
        cleat.position.set(
          tx,
          frontY + Math.sin(theta) * (frontR + 0.03),
          frontZ + Math.cos(theta) * (frontR + 0.03)
        );
        cleat.rotation.x = -theta;
        group.add(cleat);
      }
      for (let c = 0; c < 6; c++) {
        const theta = Math.PI * 0.55 + (c / 5) * Math.PI * 0.95;
        const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.13), m.slugDarkTrimMat);
        cleat.position.set(
          tx,
          rearY + Math.sin(theta) * (rearR + 0.03),
          rearZ + Math.cos(theta) * (rearR + 0.03)
        );
        cleat.rotation.x = -theta;
        group.add(cleat);
      }

      // Giant Front Drive Wheel (with recessed armored rim & hub)
      const frontWheelGroup = new THREE.Group();
      frontWheelGroup.name = `TankWheel_${sideIdx * 2}`;
      frontWheelGroup.position.set(tx, frontY, frontZ);

      const fRim = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.64, 16), m.slugDarkTrimMat);
      fRim.rotation.z = Math.PI / 2;
      frontWheelGroup.add(fRim);

      const fHub = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.68, 14), m.slugArmorMat);
      fHub.rotation.z = Math.PI / 2;
      frontWheelGroup.add(fHub);

      // Lug bolts on outer face of big front wheel
      for (let b = 0; b < 6; b++) {
        const ba = (b * Math.PI * 2) / 6;
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 6), m.slugDarkTrimMat);
        bolt.rotation.z = Math.PI / 2;
        bolt.position.set(side * 0.34, Math.sin(ba) * 0.22, Math.cos(ba) * 0.22);
        frontWheelGroup.add(bolt);
      }
      group.add(frontWheelGroup);

      // Smaller Rear Idler Wheel
      const rearWheelGroup = new THREE.Group();
      rearWheelGroup.name = `TankWheel_${sideIdx * 2 + 1}`;
      rearWheelGroup.position.set(tx, rearY, rearZ);

      const rRim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.64, 14), m.slugDarkTrimMat);
      rRim.rotation.z = Math.PI / 2;
      rearWheelGroup.add(rRim);

      const rHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.68, 12), m.slugArmorMat);
      rHub.rotation.z = Math.PI / 2;
      rearWheelGroup.add(rHub);
      group.add(rearWheelGroup);

      // 3 Small Lower Road Rollers between front & rear wheels
      const rollerZs = [-0.46, -0.14, 0.16];
      rollerZs.forEach((rz) => {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.65, 10), m.slugDarkTrimMat);
        roller.rotation.z = Math.PI / 2;
        roller.position.set(tx, 0.21, rz);
        group.add(roller);

        const rCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.69, 8), m.slugArmorMat);
        rCap.rotation.z = Math.PI / 2;
        rCap.position.set(tx, 0.21, rz);
        group.add(rCap);
      });

      // Exposed Bright Silver Coil Suspension Spring visible above the road rollers!
      const springGroup = new THREE.Group();
      springGroup.position.set(tx + side * 0.05, 0.56, -0.22);
      const springCore = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.44, 8), m.slugDarkTrimMat);
      springGroup.add(springCore);
      for (let s = 0; s < 5; s++) {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 6, 12), m.slugSpringMat);
        coil.rotation.x = Math.PI / 2;
        coil.position.y = -0.16 + s * 0.08;
        springGroup.add(coil);
      }
      group.add(springGroup);
    });

    // --- B. CHUNKY ARMORED HULL & FENDERS (TankBody group for engine suspension bounce) ---
    const bodyGroup = new THREE.Group();
    bodyGroup.name = 'TankBody';
    group.add(bodyGroup);

    // Curved Over-Track Front & Rear Wheel-Arch Fenders
    const frontFenderGeom = new THREE.CylinderGeometry(
      0.74,
      0.74,
      0.72,
      14,
      1,
      true,
      -Math.PI * 0.12,
      Math.PI * 0.72
    );
    frontFenderGeom.rotateZ(Math.PI / 2);

    const rearFenderGeom = new THREE.CylinderGeometry(
      0.54,
      0.54,
      0.70,
      12,
      1,
      true,
      Math.PI * 0.35,
      Math.PI * 0.65
    );
    rearFenderGeom.rotateZ(Math.PI / 2);

    const fenderMat = m.slugArmorMat.clone();
    fenderMat.side = THREE.DoubleSide;

    sideSigns.forEach((side) => {
      const tx = side * 0.94;

      const fFender = new THREE.Mesh(frontFenderGeom, fenderMat);
      fFender.position.set(tx, frontY + 0.04, frontZ);
      fFender.castShadow = true;
      bodyGroup.add(fFender);

      const rFender = new THREE.Mesh(rearFenderGeom, fenderMat);
      rFender.position.set(tx, rearY + 0.04, rearZ);
      rFender.castShadow = true;
      bodyGroup.add(rFender);

      // Iconic Side Louvered Engine/Vulcan Armor Box
      const sidePod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.92), m.slugArmorMat);
      sidePod.position.set(side * 1.12, 0.98, -0.32);
      sidePod.castShadow = true;
      bodyGroup.add(sidePod);

      // 4 Horizontal Cooling Louver Ribs on outer face of side pod
      for (let l = 0; l < 4; l++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.62), m.slugDarkTrimMat);
        louver.position.set(side * 1.34, 0.82 + l * 0.11, -0.32);
        bodyGroup.add(louver);
      }
    });

    // Lower & Mid Central Armored Chassis
    const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.76, 2.22), m.slugArmorMat);
    lowerHull.position.set(0, 0.92, -0.04);
    lowerHull.castShadow = true;
    lowerHull.receiveShadow = true;
    bodyGroup.add(lowerHull);

    // Front Glacis Sloped Nose Plate + Center Hatch
    const nosePlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.34), m.slugArmorMat);
    nosePlate.position.set(0, 0.94, 1.14);
    nosePlate.rotation.x = -0.18;
    nosePlate.castShadow = true;
    bodyGroup.add(nosePlate);

    // Twin Vertical Lower Nose Tow Bars + Rust Trim
    sideSigns.forEach((side) => {
      const towBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 6), m.slugRustMat);
      towBar.position.set(side * 0.36, 0.88, 1.24);
      bodyGroup.add(towBar);

      // Dual Horizontal Front Corner Bumper / Headlight Guards (iconic SV-001 detail)
      const guardTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 4, 6), m.slugArmorMat);
      guardTop.rotation.z = Math.PI / 2;
      guardTop.position.set(side * 0.56, 1.32, 1.12);
      bodyGroup.add(guardTop);

      const guardBot = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 4, 6), m.slugRustMat);
      guardBot.rotation.z = Math.PI / 2;
      guardBot.position.set(side * 0.56, 1.18, 1.14);
      bodyGroup.add(guardBot);
    });

    // Stepped Upper Hull Deck
    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.34, 1.56), m.slugArmorMat);
    upperDeck.position.set(0, 1.44, -0.06);
    upperDeck.castShadow = true;
    bodyGroup.add(upperDeck);

    // Side Storage Rails & Handrails on Upper Deck
    sideSigns.forEach((side) => {
      const railBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.56), m.slugArmorMat);
      railBox.position.set(side * 0.68, 1.46, 0.34);
      bodyGroup.add(railBox);

      const grabBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.46, 6), m.slugDarkTrimMat);
      grabBar.rotation.x = Math.PI / 2;
      grabBar.position.set(side * 0.58, 1.64, 0.08);
      bodyGroup.add(grabBar);
    });

    // Rear Engine Deck Exhaust Pipes
    sideSigns.forEach((side) => {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.42, 8), m.slugRustMat);
      exhaust.rotation.x = -0.5;
      exhaust.position.set(side * 0.44, 1.32, -1.24);
      bodyGroup.add(exhaust);
    });

    // Cute Rear Mini Battle Pennant Flag (matching the exact tiny rear flag in reference!)
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.58, 6), m.slugDarkTrimMat);
    flagPole.position.set(-0.56, 1.82, -0.82);
    bodyGroup.add(flagPole);

    const flagCloth = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.22), m.slugFlagMat);
    flagCloth.position.set(-0.56, 1.98, -0.96);
    flagCloth.rotation.y = Math.PI / 2;
    bodyGroup.add(flagCloth);

    // --- C. ICONIC SPHERICAL DOME TURRET & PERFORATED STUBBY CANNON (Rotates Independently!) ---
    const turretGroup = new THREE.Group();
    turretGroup.name = 'TankTurret';
    turretGroup.position.set(0, 1.62, 0.04);
    bodyGroup.add(turretGroup);

    // Turret Ring Collar
    const turretCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.22, 16), m.slugDarkTrimMat);
    turretCollar.position.y = 0.08;
    turretGroup.add(turretCollar);

    // Bulbous Spherical Cast-Steel Dome
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 18, 14), m.slugArmorMat);
    dome.scale.set(0.95, 0.92, 1.04);
    dome.position.set(0, 0.54, -0.02);
    dome.castShadow = true;
    turretGroup.add(dome);

    // Top Commander Hatch Ring & Cap
    const topHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.1, 12), m.slugArmorMat);
    topHatch.position.set(0, 1.12, -0.05);
    turretGroup.add(topHatch);

    // Twin Circular Side Ear-Hatches with Embossed X-Cross Bolts (Iconic SV-001 signature!)
    sideSigns.forEach((side) => {
      const earBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.16, 16), m.slugArmorMat);
      earBase.rotation.z = Math.PI / 2;
      earBase.position.set(side * 0.56, 0.52, -0.04);
      turretGroup.add(earBase);

      const earRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 16), m.slugDarkTrimMat);
      earRim.rotation.y = Math.PI / 2;
      earRim.position.set(side * 0.65, 0.52, -0.04);
      turretGroup.add(earRim);

      // Embossed X-cross screw head inside each side ear hatch
      const xBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.07), m.slugDarkTrimMat);
      xBar1.position.set(side * 0.65, 0.52, -0.04);
      xBar1.rotation.x = Math.PI / 4;
      turretGroup.add(xBar1);

      const xBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.07), m.slugDarkTrimMat);
      xBar2.position.set(side * 0.65, 0.52, -0.04);
      xBar2.rotation.x = -Math.PI / 4;
      turretGroup.add(xBar2);
    });

    // Curved Rear Turret Roll-Bar / Grab Hoop
    const rollBar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 8, 18, Math.PI * 0.92), m.slugDarkTrimMat);
    rollBar.position.set(0, 0.58, -0.22);
    rollBar.rotation.y = Math.PI / 2;
    rollBar.rotation.z = -Math.PI * 0.18;
    turretGroup.add(rollBar);

    // Cannon Assembly (TankCannon group for recoil kickback animation!)
    const cannonGroup = new THREE.Group();
    cannonGroup.name = 'TankCannon';
    cannonGroup.position.set(0, 0.54, 0.42);
    turretGroup.add(cannonGroup);

    // Tapered Perforated Barrel Shroud / Cooling Mantlet
    const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.36, 0.58, 14), m.slugArmorMat);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.z = 0.24;
    shroud.castShadow = true;
    cannonGroup.add(shroud);

    // Dark Circular Cooling Holes ringed around the perforated shroud
    for (let h = 0; h < 6; h++) {
      const ha = (h * Math.PI * 2) / 6;
      const holeFront = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 8), m.slugTreadMat);
      holeFront.position.set(Math.cos(ha) * 0.28, Math.sin(ha) * 0.28, 0.34);
      holeFront.rotation.z = ha - Math.PI / 2;
      cannonGroup.add(holeFront);

      const ha2 = ha + Math.PI / 6;
      const holeRear = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.06, 8), m.slugTreadMat);
      holeRear.position.set(Math.cos(ha2) * 0.32, Math.sin(ha2) * 0.32, 0.14);
      holeRear.rotation.z = ha2 - Math.PI / 2;
      cannonGroup.add(holeRear);
    }

    // Thick Stubby Heavy Cannon Barrel
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.20, 0.94, 14), m.slugArmorMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = 0.92;
    barrel.castShadow = true;
    cannonGroup.add(barrel);

    // Mid-Barrel Dark Collar Ring
    const barrelBand = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.1, 14), m.slugDarkTrimMat);
    barrelBand.rotation.x = Math.PI / 2;
    barrelBand.position.z = 0.94;
    cannonGroup.add(barrelBand);

    // Reinforced Muzzle Ring & Dark Hollow Bore
    const muzzleRim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 14), m.slugDarkTrimMat);
    muzzleRim.position.z = 1.38;
    cannonGroup.add(muzzleRim);

    const bore = new THREE.Mesh(new THREE.CircleGeometry(0.145, 12), m.slugTreadMat);
    bore.position.z = 1.40;
    cannonGroup.add(bore);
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

  // Pine trees framing the outer battle valley and Imperial City perimeter
  const treePositions = [
    [-28, 6], [-26, -4], [-22, -14], [-30, -12],
    [-10, -18], [-12, 22], [-4, 18], [-2, 24],
    [8, 22], [14, 26], [6, -18], [6, -24],
    [-6, 4], [2, 1], [-20, 2],
    // Outer trees framing the expanded Imperial City perimeter
    [53, -8], [54, -22], [52, -34], [38, -44],
    [22, -44], [10, -40], [36, 4], [44, 6],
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

  // Rocks & Boulders scattered along ridges outside the city walls
  const rockPositions = [
    [-18, 14], [-12, -8], [-2, -14], [8, -6],
    [8, -14], [-24, 20], [-8, 20], [18, 20],
    [52, -14], [44, -42],
  ];
  rockPositions.forEach(([rx, rz]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + Math.random() * 0.8), m.darkStoneMat);
    rock.position.set(rx, 0.6, rz);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    scenery.add(rock);
  });

  // Moat Water River flowing under the stone bridge in front of the Imperial City
  const moatGeom = new THREE.PlaneGeometry(8, 24);
  const moat = new THREE.Mesh(moatGeom, m.waterMat);
  moat.rotation.x = -Math.PI / 2;
  moat.position.set(16, 0.05, 12);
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
