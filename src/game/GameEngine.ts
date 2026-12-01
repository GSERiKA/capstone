import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundFx } from '../audio/soundEffects';
import {
  BuildNode,
  EnemyInstance,
  EnemyType,
  FloatingText,
  PlacedTower,
  Projectile,
  RoyalSpellType,
  TargetPriority,
  TowerType,
  WaveDefinition,
} from '../types/game';
import {
  BUILD_NODES_DATA,
  ENEMY_CONFIGS,
  GAME_WAVES,
  getEndlessWave,
  PATH_WAYPOINTS,
  ROYAL_SPELLS,
  TOWER_CONFIGS,
} from './gameData';
import {
  createEnemyModel,
  createImperialCity,
  createProceduralTextures,
  createScenery,
  createTowerModel,
  GameMaterials,
} from './proceduralModels';

// Pre-allocated math objects to avoid garbage collection inside 60fps tick
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();

// Particle structure for pooled VFX
interface Particle {
  active: boolean;
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scaleGrowth: number;
}

export class GameEngine {
  private container: HTMLDivElement;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private materials!: GameMaterials;
  private isSoftwareGl: boolean = false;
  private frameId: number = 0;
  private clock = new THREE.Clock();

  // Camera control state
  public cameraTarget = new THREE.Vector3(14, 2, -12);
  public cameraRadius = 64;
  public cameraTheta = Math.PI * 0.34; // Azimuth
  public cameraPhi = Math.PI * 0.31;   // Elevation
  private isDragging = false;
  private lastMouseX = 0;
  private lastMouseY = 0;

  // Shake & Hitstop
  private screenShake = 0;
  private hitstopTimer = 0;
  public gameSpeed = 1;
  public isPaused = false;
  public isTitleMode = true;

  // Gameplay state
  public gold = 888888;
  public castleHp = 1000;
  public maxCastleHp = 1000;
  public currentWaveIndex = 0;
  public waveInProgress = false;
  public waveTimeElapsed = 0;
  public totalKills = 0;
  public score = 0;

  // Royal spells cooldown
  public spellCooldowns: Record<RoyalSpellType, number> = {
    meteor: 0,
    blizzard: 0,
    aegis: 0,
  };
  public aegisBuffTimer = 0;

  // Active entities
  public placedTowers: Map<string, PlacedTower> = new Map();
  public towerMeshes: Map<string, THREE.Group> = new Map();
  public enemies: EnemyInstance[] = [];
  public enemyMeshes: Map<string, THREE.Group> = new Map();
  public projectiles: Projectile[] = [];
  public projectileMeshes: Map<string, THREE.Object3D> = new Map();
  public floatingTexts: FloatingText[] = [];

  // Build nodes & selection
  public buildNodes: BuildNode[] = [];
  private nodeMeshes: Map<string, THREE.Mesh> = new Map();
  public selectedNodeId: string | null = null;
  public selectedTowerId: string | null = null;
  public targetingMeteor: boolean = false;

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private mouseVec = new THREE.Vector2();

  // Particle pool
  private particlePool: Particle[] = [];
  private particleGroup!: THREE.Group;

  // Wave spawn queue
  private spawnQueue: Array<{ type: EnemyType; spawnTime: number }> = [];

  // Scene references for animation
  private castleGroup!: THREE.Group;
  private pathLineMesh!: THREE.Line;
  private rangeIndicatorMesh!: THREE.Mesh;
  private meteorTargetMesh!: THREE.Mesh;

  // Battle alert banner (tower under siege / destroyed)
  public battleAlert: { message: string; severity: 'warning' | 'danger' | 'info' } | null = null;
  private battleAlertTimer = 0;

  // React callbacks
  public onStateUpdate?: () => void;
  public onWaveComplete?: (waveNum: number, reward: number) => void;
  public onGameOver?: () => void;
  public onVictory?: () => void;

  constructor(container: HTMLDivElement) {
    this.container = container;
    this.init();
  }

  private init() {
    // 1. Detect software WebGL as per Three.js skill
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      this.isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } else {
      this.isSoftwareGl = true;
    }

    // 2. Setup WebGLRenderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.container.appendChild(this.renderer.domElement);

    // 3. Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a); // Deep twilight slate
    this.scene.fog = new THREE.FogExp2(0x0f172a, 0.0075);

    this.camera = new THREE.PerspectiveCamera(
      45,
      this.container.clientWidth / this.container.clientHeight,
      0.5,
      360
    );
    this.updateCameraPosition();

    // 4. Procedural Studio Environment Reflection
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    } catch {
      // Fallback
    }

    // 5. Materials & Textures
    const textures = createProceduralTextures();
    this.materials = new GameMaterials(textures);

    // 6. Lights
    this.setupLighting();

    // 7. World Environment & Castle
    this.setupWorld();

    // 8. Build Nodes
    this.setupBuildNodes();

    // 9. Particle Pool
    this.setupParticlePool();

    // 10. Indicators (Range circle & Meteor reticle)
    this.setupIndicators();

    // 11. Event Listeners
    this.setupEventListeners();

    // 12. Start Loop
    this.clock.start();
    this.startLoop();
  }

  private setupLighting() {
    // Key light (Warm sunlight casting soft shadows across valley & Imperial City)
    const keyLight = new THREE.DirectionalLight(0xffedd5, 1.85);
    keyLight.position.set(-28, 52, 28);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 160;
    const d = 68;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    // Hemisphere light (Warm sky to cool ground)
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x14532d, 0.95);
    this.scene.add(hemiLight);

    // Subtle blue rim light from the north
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(35, 30, -45);
    this.scene.add(rimLight);
  }

  private setupWorld() {
    // 1. Vast Terrain Ground extending beyond the Imperial City perimeter
    const terrainGeom = new THREE.PlaneGeometry(240, 240, 48, 48);
    // Add gentle rolling hills outside the flat battle valley & Imperial City plateau
    const pos = terrainGeom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const planeY = pos.getY(i);
      const worldZ = -planeY; // plane rotated -PI/2 around X maps local +Y -> world -Z

      // Keep Imperial Walled City & immediate battle ground level so structures sit flush
      const insideCity = x >= 8 && x <= 54 && worldZ <= 2 && worldZ >= -44;
      const insideBattlefield = x >= -36 && x <= 32 && worldZ >= -22 && worldZ <= 26;
      let elev = 0;
      if (!insideCity && !insideBattlefield) {
        elev = Math.sin(x * 0.05) * Math.cos(planeY * 0.05) * 1.8;
      }
      pos.setZ(i, elev);
    }
    terrainGeom.computeVertexNormals();

    const terrainMesh = new THREE.Mesh(terrainGeom, this.materials.groundMat);
    terrainMesh.rotation.x = -Math.PI / 2;
    terrainMesh.position.y = -0.05;
    terrainMesh.receiveShadow = true;
    this.scene.add(terrainMesh);

    // 2. Winding Stone Road Path
    const curvePoints = PATH_WAYPOINTS.map((p) => new THREE.Vector3(p.x, p.y + 0.02, p.z));
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const pathGeom = new THREE.TubeGeometry(curve, 64, 2.2, 8, false);
    // Flatten tube into a ribbon road
    pathGeom.scale(1, 0.04, 1);
    const roadMesh = new THREE.Mesh(pathGeom, this.materials.pathMat);
    roadMesh.receiveShadow = true;
    this.scene.add(roadMesh);

    // Glowing path center line
    const lineGeom = new THREE.BufferGeometry().setFromPoints(curve.getPoints(80));
    this.pathLineMesh = new THREE.Line(
      lineGeom,
      new THREE.LineBasicMaterial({ color: 0xf59e0b, opacity: 0.4, transparent: true })
    );
    this.pathLineMesh.position.y = 0.1;
    this.scene.add(this.pathLineMesh);

    // 3. Expanded Imperial Walled Village & Inner Citadel
    this.castleGroup = createImperialCity(this.materials);
    this.castleGroup.position.set(22, 0, -4);
    this.castleGroup.rotation.y = 0;
    this.scene.add(this.castleGroup);

    // 4. Scenery (Trees, Rocks, Moat)
    const scenery = createScenery(this.materials);
    this.scene.add(scenery);
  }

  private setupBuildNodes() {
    this.buildNodes = BUILD_NODES_DATA.map((d) => ({
      id: d.id,
      x: d.x,
      y: d.y,
      z: d.z,
      towerId: null,
    }));

    const nodeGeom = new THREE.CylinderGeometry(1.6, 1.8, 0.35, 12);

    this.buildNodes.forEach((node) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.7,
        metalness: 0.2,
      });
      const mesh = new THREE.Mesh(nodeGeom, mat);
      mesh.position.set(node.x, node.y, node.z);
      mesh.receiveShadow = true;
      mesh.userData = { isBuildNode: true, nodeId: node.id };

      // Inner rune ring
      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(0.8, 1.2, 12),
        new THREE.MeshBasicMaterial({ color: 0x94a3b8, side: THREE.DoubleSide })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.2;
      mesh.add(innerRing);

      this.scene.add(mesh);
      this.nodeMeshes.set(node.id, mesh);
    });
  }

  private setupIndicators() {
    // 1. Tower Range Indicator (Flat circular ring on ground)
    const rangeGeom = new THREE.RingGeometry(0.2, 10, 32);
    const rangeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    this.rangeIndicatorMesh = new THREE.Mesh(rangeGeom, rangeMat);
    this.rangeIndicatorMesh.rotation.x = -Math.PI / 2;
    this.rangeIndicatorMesh.position.y = 0.15;
    this.rangeIndicatorMesh.visible = false;
    this.scene.add(this.rangeIndicatorMesh);

    // 2. Meteor Reticle Target
    const meteorGeom = new THREE.RingGeometry(2.0, 5.0, 24);
    const meteorMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    });
    this.meteorTargetMesh = new THREE.Mesh(meteorGeom, meteorMat);
    this.meteorTargetMesh.rotation.x = -Math.PI / 2;
    this.meteorTargetMesh.position.y = 0.2;
    this.meteorTargetMesh.visible = false;
    this.scene.add(this.meteorTargetMesh);
  }

  private setupParticlePool() {
    this.particleGroup = new THREE.Group();
    this.particleGroup.name = 'ParticleGroup';
    this.scene.add(this.particleGroup);

    const partGeom = new THREE.DodecahedronGeometry(0.25, 0);
    const count = 180;

    for (let i = 0; i < count; i++) {
      const partMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(partGeom, partMat);
      mesh.visible = false;
      this.particleGroup.add(mesh);

      this.particlePool.push({
        active: false,
        mesh,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1.0,
        scaleGrowth: 1.0,
      });
    }
  }

  public spawnParticles(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count: number = 8,
    speedMultiplier: number = 1.0,
    size: number = 0.35
  ) {
    let spawned = 0;
    for (const p of this.particlePool) {
      if (!p.active) {
        p.active = true;
        p.mesh.visible = true;
        p.mesh.position.set(x, y, z);
        p.mesh.scale.setScalar(size);
        (p.mesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.95;

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const spd = (1.5 + Math.random() * 4.0) * speedMultiplier;

        p.vx = Math.sin(phi) * Math.cos(theta) * spd;
        p.vy = Math.cos(phi) * spd + 1.5;
        p.vz = Math.sin(phi) * Math.sin(theta) * spd;
        p.life = 0;
        p.maxLife = 0.4 + Math.random() * 0.4;
        p.scaleGrowth = -0.5;

        spawned++;
        if (spawned >= count) break;
      }
    }
  }

  public addFloatingText(x: number, y: number, z: number, text: string, color: string = '#ffffff') {
    this.floatingTexts.push({
      id: Math.random().toString(),
      x,
      y: y + 1.2,
      z,
      text,
      color,
      alpha: 1.0,
      duration: 1.2,
      elapsed: 0,
    });
    if (this.floatingTexts.length > 25) {
      this.floatingTexts.shift();
    }
  }

  private triggerBattleAlert(
    message: string,
    severity: 'warning' | 'danger' | 'info' = 'warning',
    duration: number = 3.5
  ) {
    // Do not overwrite an active danger alert with a softer warning
    if (this.battleAlert?.severity === 'danger' && severity === 'warning' && this.battleAlertTimer > 0.8) {
      return;
    }
    this.battleAlert = { message, severity };
    this.battleAlertTimer = duration;
    this.onStateUpdate?.();
  }

  private attachHpBar(parent: THREE.Group, yOffset: number, width: number, alwaysVisible: boolean) {
    const barGroup = new THREE.Group();
    barGroup.name = 'HpBarGroup';
    barGroup.position.set(0, yOffset, 0);
    barGroup.visible = alwaysVisible;

    const bgMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width + 0.16, 0.34),
      new THREE.MeshBasicMaterial({ color: 0x0c0a09, side: THREE.DoubleSide })
    );
    barGroup.add(bgMesh);

    const fillGeom = new THREE.PlaneGeometry(width, 0.22);
    // Anchor fill bar on the left edge so scaling X shrinks toward the left
    fillGeom.translate(width / 2, 0, 0);
    const fillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide });
    const fillMesh = new THREE.Mesh(fillGeom, fillMat);
    fillMesh.name = 'HpBarFill';
    fillMesh.position.set(-width / 2, 0, 0.02);
    barGroup.add(fillMesh);

    parent.add(barGroup);
  }

  private updateHpBar(parent: THREE.Group, ratio: number, alwaysVisible: boolean) {
    const barGroup = parent.getObjectByName('HpBarGroup');
    if (!barGroup) return;

    const clamped = Math.max(0, Math.min(1, ratio));
    barGroup.visible = alwaysVisible || clamped < 0.999;
    if (!barGroup.visible) return;

    barGroup.lookAt(this.camera.position);

    const fillMesh = barGroup.getObjectByName('HpBarFill') as THREE.Mesh | undefined;
    if (fillMesh) {
      fillMesh.scale.x = Math.max(0.001, clamped);
      const mat = fillMesh.material as THREE.MeshBasicMaterial;
      if (clamped > 0.55) {
        mat.color.setHex(0x22c55e);
      } else if (clamped > 0.28) {
        mat.color.setHex(0xf59e0b);
      } else {
        mat.color.setHex(0xef4444);
      }
    }
  }

  private attachTankAuraRing(parent: THREE.Group, auraRadius: number, modelScale: number) {
    const localRadius = auraRadius / Math.max(0.1, modelScale);
    const ringGroup = new THREE.Group();
    ringGroup.name = 'TankAuraRing';
    ringGroup.position.y = 0.14;

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(localRadius - 0.22, localRadius, 40),
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    outerRing.rotation.x = -Math.PI / 2;
    ringGroup.add(outerRing);

    const innerFill = new THREE.Mesh(
      new THREE.CircleGeometry(localRadius, 40),
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
      })
    );
    innerFill.rotation.x = -Math.PI / 2;
    ringGroup.add(innerFill);

    parent.add(ringGroup);
  }

  // --- Controls & Raycasting ---
  private setupEventListeners() {
    const el = this.renderer.domElement;

    el.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this.isDragging = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });

    window.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      this.mouseVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.targetingMeteor) {
        this.raycastGroundForMeteor();
      }

      if (this.isDragging) {
        const dx = e.clientX - this.lastMouseX;
        const dy = e.clientY - this.lastMouseY;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;

        this.cameraTheta -= dx * 0.006;
        this.cameraPhi = Math.max(0.01, Math.min(Math.PI * 0.44, this.cameraPhi + dy * 0.005));
        this.updateCameraPosition();
      }
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.cameraRadius = Math.max(22, Math.min(125, this.cameraRadius + e.deltaY * 0.05));
      this.updateCameraPosition();
    }, { passive: false });

    el.addEventListener('click', (e) => {
      // If was dragging significantly, ignore click
      this.handleCanvasClick(e);
    });

    window.addEventListener('resize', () => {
      if (!this.container) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  private raycastGroundForMeteor() {
    this.raycaster.setFromCamera(this.mouseVec, this.camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const target = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(plane, target)) {
      this.meteorTargetMesh.position.set(target.x, 0.2, target.z);
      this.meteorTargetMesh.visible = true;
    }
  }

  private handleCanvasClick(e: MouseEvent) {
    if (this.targetingMeteor) {
      this.raycaster.setFromCamera(this.mouseVec, this.camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const target = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(plane, target)) {
        this.executeMeteor(target.x, target.z);
      }
      this.targetingMeteor = false;
      this.meteorTargetMesh.visible = false;
      return;
    }

    this.raycaster.setFromCamera(this.mouseVec, this.camera);

    // Check build nodes
    const nodeHits = this.raycaster.intersectObjects(Array.from(this.nodeMeshes.values()), true);
    if (nodeHits.length > 0) {
      let topObj: THREE.Object3D | null = nodeHits[0].object;
      while (topObj && !topObj.userData?.isBuildNode) {
        topObj = topObj.parent;
      }
      if (topObj && topObj.userData?.nodeId) {
        const nodeId = topObj.userData.nodeId;
        const node = this.buildNodes.find((n) => n.id === nodeId);
        if (node) {
          if (node.towerId) {
            this.selectTower(node.towerId);
          } else {
            this.selectNode(node.id);
          }
          return;
        }
      }
    }

    // Check towers directly
    const towerHits = this.raycaster.intersectObjects(Array.from(this.towerMeshes.values()), true);
    if (towerHits.length > 0) {
      for (const [id, group] of this.towerMeshes.entries()) {
        if (group === towerHits[0].object || group.getObjectById(towerHits[0].object.id)) {
          this.selectTower(id);
          return;
        }
      }
    }

    // Clicked empty ground: deselect
    this.deselectAll();
  }

  public selectNode(nodeId: string) {
    this.selectedNodeId = nodeId;
    this.selectedTowerId = null;
    this.rangeIndicatorMesh.visible = false;
    soundFx.playCoinPing();
    this.onStateUpdate?.();
  }

  public selectTower(towerId: string) {
    const tower = this.placedTowers.get(towerId);
    if (!tower) return;

    this.selectedTowerId = towerId;
    this.selectedNodeId = tower.nodeId;

    // Show range ring
    const radius = tower.currentStats.range;
    this.rangeIndicatorMesh.geometry.dispose();
    this.rangeIndicatorMesh.geometry = new THREE.RingGeometry(radius - 0.2, radius, 36);
    this.rangeIndicatorMesh.position.set(tower.x, 0.2, tower.z);
    this.rangeIndicatorMesh.visible = true;

    soundFx.playCoinPing();
    this.onStateUpdate?.();
  }

  public deselectAll() {
    this.selectedNodeId = null;
    this.selectedTowerId = null;
    this.rangeIndicatorMesh.visible = false;
    this.onStateUpdate?.();
  }

  public setTopDownCamera() {
    this.cameraTarget.set(6, 0, -5);
    this.cameraRadius = 78;
    this.cameraTheta = Math.PI * 0.5;
    this.cameraPhi = 0.02; // Directly overhead from the ceiling looking down across battlefield & Imperial City
    this.updateCameraPosition();
  }

  public updateCameraPosition() {
    const x = this.cameraTarget.x + this.cameraRadius * Math.sin(this.cameraPhi) * Math.cos(this.cameraTheta);
    const y = this.cameraTarget.y + this.cameraRadius * Math.cos(this.cameraPhi);
    const z = this.cameraTarget.z + this.cameraRadius * Math.sin(this.cameraPhi) * Math.sin(this.cameraTheta);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.cameraTarget);
  }

  // --- Tower Construction & Management ---
  public buildTower(type: TowerType): boolean {
    if (!this.selectedNodeId) return false;
    const node = this.buildNodes.find((n) => n.id === this.selectedNodeId);
    if (!node || node.towerId) return false;

    const stats = TOWER_CONFIGS[type];
    if (this.gold < stats.cost) {
      soundFx.playGateHit();
      this.addFloatingText(node.x, node.y + 2, node.z, '골드 부족!', '#ef4444');
      return false;
    }

    this.gold -= stats.cost;
    const towerId = `tower_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const newTower: PlacedTower = {
      id: towerId,
      nodeId: node.id,
      type,
      level: 1,
      x: node.x,
      y: node.y,
      z: node.z,
      rotation: 0,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      hitFlashTimer: 0,
      currentStats: { ...stats },
      totalInvested: stats.cost,
      kills: 0,
      damageDealt: 0,
      priority: 'first',
      lastFiredTime: 0,
      currentTargetId: null,
    };

    node.towerId = towerId;
    this.placedTowers.set(towerId, newTower);

    // Create 3D Model + World-space HP Bar
    const model = createTowerModel(type, 1, this.materials);
    model.position.set(node.x, node.y, node.z);
    this.attachHpBar(model, 7.2, 3.0, false);
    this.scene.add(model);
    this.towerMeshes.set(towerId, model);

    // Visual & audio feedback
    soundFx.playBuildClank();
    this.spawnParticles(node.x, node.y + 1, node.z, 0xf59e0b, 16, 1.2);
    this.addFloatingText(node.x, node.y + 2.5, node.z, `+ ${stats.name}`, stats.color);

    this.selectTower(towerId);
    this.onStateUpdate?.();
    return true;
  }

  public upgradeTower(towerId: string): boolean {
    const tower = this.placedTowers.get(towerId);
    if (!tower) return false;

    const upgradeCost = Math.floor(tower.currentStats.cost * (1 + tower.level * 0.75));
    if (this.gold < upgradeCost) {
      soundFx.playGateHit();
      this.addFloatingText(tower.x, tower.y + 2, tower.z, '골드 부족!', '#ef4444');
      return false;
    }

    this.gold -= upgradeCost;
    tower.totalInvested += upgradeCost;
    tower.level += 1;

    // Boost stats by 35% damage, 12% range, 35% maxHp and restore durability
    tower.currentStats.damage = Math.floor(tower.currentStats.damage * 1.35);
    tower.currentStats.range = +(tower.currentStats.range * 1.12).toFixed(1);
    tower.currentStats.fireRate = +(tower.currentStats.fireRate * 1.1).toFixed(2);
    tower.maxHp = Math.floor(tower.maxHp * 1.35);
    tower.currentStats.maxHp = tower.maxHp;
    tower.hp = tower.maxHp;

    // Rebuild mesh with upgraded gold tier ring
    const oldMesh = this.towerMeshes.get(towerId);
    if (oldMesh) {
      this.scene.remove(oldMesh);
    }
    const newMesh = createTowerModel(tower.type, tower.level, this.materials);
    newMesh.position.set(tower.x, tower.y, tower.z);
    this.attachHpBar(newMesh, 7.2, 3.0, false);
    this.scene.add(newMesh);
    this.towerMeshes.set(towerId, newMesh);

    soundFx.playBuildClank();
    this.spawnParticles(tower.x, tower.y + 2, tower.z, 0xf59e0b, 24, 1.5);
    this.addFloatingText(tower.x, tower.y + 3.0, tower.z, `LEVEL ${tower.level} 강화!`, '#fbbf24');

    this.selectTower(towerId);
    this.onStateUpdate?.();
    return true;
  }

  public getRepairCost(towerId: string): number {
    const tower = this.placedTowers.get(towerId);
    if (!tower || tower.hp >= tower.maxHp) return 0;
    const missingRatio = (tower.maxHp - tower.hp) / tower.maxHp;
    return Math.max(15, Math.ceil(missingRatio * tower.currentStats.cost * 0.45));
  }

  public repairTower(towerId: string): boolean {
    const tower = this.placedTowers.get(towerId);
    if (!tower || tower.hp >= tower.maxHp) return false;

    const cost = this.getRepairCost(towerId);
    if (this.gold < cost) {
      soundFx.playGateHit();
      this.addFloatingText(tower.x, tower.y + 2, tower.z, '골드 부족!', '#ef4444');
      return false;
    }

    this.gold -= cost;
    tower.hp = tower.maxHp;
    const mesh = this.towerMeshes.get(towerId);
    if (mesh) {
      this.updateHpBar(mesh, 1, false);
    }

    soundFx.playBuildClank();
    this.spawnParticles(tower.x, tower.y + 2.2, tower.z, 0x34d399, 20, 1.3);
    this.addFloatingText(tower.x, tower.y + 3.0, tower.z, '내구도 완전 수리!', '#34d399');
    this.onStateUpdate?.();
    return true;
  }

  private damageTower(towerId: string, amount: number, attackerName?: string) {
    const tower = this.placedTowers.get(towerId);
    if (!tower) return;

    const prevRatio = tower.hp / tower.maxHp;
    tower.hp = Math.max(0, tower.hp - amount);
    tower.hitFlashTimer = 0.16;

    this.spawnParticles(tower.x, tower.y + 2.5, tower.z, 0xf97316, 10, 1.1, 0.3);
    this.addFloatingText(tower.x, tower.y + 4.5, tower.z, `-${amount}`, '#f87171');

    if (tower.hp <= 0) {
      this.destroyTower(tower, attackerName);
      return;
    }

    const nextRatio = tower.hp / tower.maxHp;
    if (prevRatio >= 0.5 && nextRatio < 0.5) {
      this.triggerBattleAlert(
        `⚠️ ${attackerName || '적 탱커'}이(가) ${tower.currentStats.name}을(를) 파괴하려 합니다!`,
        'warning',
        3.0
      );
    }

    if (this.selectedTowerId === tower.id) {
      this.onStateUpdate?.();
    }
  }

  private destroyTower(tower: PlacedTower, attackerName?: string) {
    const node = this.buildNodes.find((n) => n.id === tower.nodeId);
    if (node) {
      node.towerId = null;
    }

    const mesh = this.towerMeshes.get(tower.id);
    if (mesh) {
      this.scene.remove(mesh);
      this.towerMeshes.delete(tower.id);
    }
    this.placedTowers.delete(tower.id);

    // Clear enemy locks on this tower so tanks advance immediately
    this.enemies.forEach((e) => {
      if (e.targetTowerId === tower.id) {
        e.targetTowerId = null;
        e.isSiegingTower = false;
      }
    });

    if (this.selectedTowerId === tower.id) {
      this.selectedTowerId = null;
      this.selectedNodeId = null;
      this.rangeIndicatorMesh.visible = false;
    }

    soundFx.playExplosion(true);
    soundFx.playGateHit();
    this.screenShake = Math.max(this.screenShake, 0.55);
    this.spawnParticles(tower.x, tower.y + 1.8, tower.z, 0xef4444, 34, 2.2, 0.48);
    this.spawnParticles(tower.x, tower.y + 1.2, tower.z, 0x57534e, 20, 1.4, 0.42);
    this.addFloatingText(tower.x, tower.y + 3.5, tower.z, '💥 타워 파괴됨!', '#ef4444');
    this.triggerBattleAlert(
      `💥 ${attackerName || '적 탱커'}이(가) ${tower.currentStats.name}을(를) 파괴했습니다! 적군이 돌파 중입니다!`,
      'danger',
      4.0
    );
    this.onStateUpdate?.();
  }

  public sellTower(towerId: string): boolean {
    const tower = this.placedTowers.get(towerId);
    if (!tower) return false;

    const refund = Math.floor(tower.totalInvested * 0.75);
    this.gold += refund;

    const node = this.buildNodes.find((n) => n.id === tower.nodeId);
    if (node) {
      node.towerId = null;
    }

    const mesh = this.towerMeshes.get(towerId);
    if (mesh) {
      this.scene.remove(mesh);
      this.towerMeshes.delete(towerId);
    }
    this.placedTowers.delete(towerId);

    soundFx.playCoinPing();
    this.spawnParticles(tower.x, tower.y + 1, tower.z, 0x94a3b8, 12, 1.0);
    this.addFloatingText(tower.x, tower.y + 2, tower.z, `+${refund}G 판매`, '#38bdf8');

    this.deselectAll();
    return true;
  }

  public setTowerPriority(towerId: string, priority: TargetPriority) {
    const tower = this.placedTowers.get(towerId);
    if (tower) {
      tower.priority = priority;
      this.onStateUpdate?.();
    }
  }

  // --- Wave Management ---
  public startNextWave() {
    if (this.waveInProgress) return;

    this.currentWaveIndex++;
    this.waveInProgress = true;
    this.waveTimeElapsed = 0;

    let waveDef: WaveDefinition;
    if (this.currentWaveIndex <= GAME_WAVES.length) {
      waveDef = GAME_WAVES[this.currentWaveIndex - 1];
    } else {
      waveDef = getEndlessWave(this.currentWaveIndex);
    }

    // Build spawn queue
    this.spawnQueue = [];
    let currentDelay = 0.5;

    waveDef.groups.forEach((g) => {
      currentDelay += g.delayBefore;
      for (let i = 0; i < g.count; i++) {
        this.spawnQueue.push({
          type: g.type,
          spawnTime: currentDelay + i * g.interval,
        });
      }
      currentDelay += g.count * g.interval;
    });

    soundFx.playWarHorn();
    this.screenShake = 0.4;
    this.addFloatingText(0, 15, 0, `제${this.currentWaveIndex}파 공격 개시!`, '#ef4444');
    this.onStateUpdate?.();
  }

  private spawnEnemy(type: EnemyType) {
    const baseStats = ENEMY_CONFIGS[type];
    const id = `enemy_${Date.now()}_${Math.random()}`;

    // Wave health multiplier
    const waveHpMult = 1 + (this.currentWaveIndex - 1) * 0.12;
    const maxHp = Math.floor(baseStats.maxHp * waveHpMult);

    const enemy: EnemyInstance = {
      id,
      type,
      stats: { ...baseStats },
      hp: maxHp,
      maxHp,
      pathProgress: 0,
      x: PATH_WAYPOINTS[0].x,
      y: PATH_WAYPOINTS[0].y,
      z: PATH_WAYPOINTS[0].z,
      rotation: 0,
      speedMultiplier: 1.0,
      frozenTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      attackCooldown: 0.4,
      hitFlashTimer: 0,
      targetTowerId: null,
      isSiegingTower: false,
      vanguardSpeedBoost: 0,
      vanguardDamageReduction: 0,
      isDead: false,
    };

    const mesh = createEnemyModel(type, this.materials);
    mesh.position.set(enemy.x, enemy.y, enemy.z);
    mesh.scale.setScalar(baseStats.scale);

    // Attach 3D HP bar (always visible for tanks/bosses, on-damage for regular units)
    const barY = type === 'metal_slug_tank' ? 3.25 : baseStats.isTank ? 2.6 : 2.1;
    const barW = type === 'metal_slug_tank' ? 2.6 : baseStats.isTank ? 2.2 : 1.5;
    this.attachHpBar(mesh, barY, barW, Boolean(baseStats.isTank));

    // Attach glowing Vanguard Escort Aura ring to tank enemies
    if (baseStats.isTank && baseStats.auraRadius) {
      this.attachTankAuraRing(mesh, baseStats.auraRadius, baseStats.scale);
    }

    this.scene.add(mesh);
    this.enemyMeshes.set(id, mesh);

    this.enemies.push(enemy);
  }

  // --- Royal Decrees (Active God Spells) ---
  public activateSpell(spellId: RoyalSpellType) {
    if (this.spellCooldowns[spellId] > 0) return;

    if (spellId === 'meteor') {
      this.targetingMeteor = true;
      this.meteorTargetMesh.visible = true;
      soundFx.playRoyalSpell();
    } else if (spellId === 'blizzard') {
      this.executeBlizzard();
    } else if (spellId === 'aegis') {
      this.executeAegis();
    }
  }

  private executeMeteor(targetX: number, targetZ: number) {
    const spell = ROYAL_SPELLS.find((s) => s.id === 'meteor')!;
    this.spellCooldowns.meteor = spell.cooldown;

    soundFx.playRoyalSpell();

    // Spawn falling celestial meteor projectile from sky
    const pId = `proj_meteor_${Date.now()}`;
    this.projectiles.push({
      id: pId,
      type: 'boulder',
      startX: targetX - 12,
      startY: 45,
      startZ: targetZ - 12,
      targetX,
      targetY: 0,
      targetZ,
      progress: 0,
      duration: 0.9,
      damage: 650,
      splashRadius: 9.0,
      color: '#f97316',
    });

    const meteorMesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(2.2),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xef4444,
        emissiveIntensity: 1.5,
      })
    );
    meteorMesh.position.set(targetX - 12, 45, targetZ - 12);
    this.scene.add(meteorMesh);
    this.projectileMeshes.set(pId, meteorMesh);

    this.onStateUpdate?.();
  }

  private executeBlizzard() {
    const spell = ROYAL_SPELLS.find((s) => s.id === 'blizzard')!;
    this.spellCooldowns.blizzard = spell.cooldown;

    soundFx.playRoyalSpell();
    soundFx.playLightning();

    // Freeze every active enemy for 5 seconds
    this.enemies.forEach((e) => {
      e.frozenTimer = 5.0;
      this.spawnParticles(e.x, e.y + 1, e.z, 0x38bdf8, 12, 1.2);
    });

    this.screenShake = 0.5;
    this.addFloatingText(0, 12, 0, '❄️ 혹한의 서리 칙령 발동! (적군 동결)', '#38bdf8');
    this.onStateUpdate?.();
  }

  private executeAegis() {
    const spell = ROYAL_SPELLS.find((s) => s.id === 'aegis')!;
    this.spellCooldowns.aegis = spell.cooldown;

    soundFx.playRoyalSpell();
    soundFx.playVictory();

    // Restore 250 castle gate HP + repair all standing towers by 45%
    this.castleHp = Math.min(this.maxCastleHp, this.castleHp + 250);
    this.aegisBuffTimer = 8.0; // 8 seconds buff

    this.placedTowers.forEach((tower) => {
      if (tower.hp < tower.maxHp) {
        tower.hp = Math.min(tower.maxHp, Math.ceil(tower.hp + tower.maxHp * 0.45));
        this.spawnParticles(tower.x, tower.y + 2.5, tower.z, 0xfacc15, 14, 1.3);
      }
    });

    this.spawnParticles(22, 5, -4, 0xfacc15, 40, 2.0);
    this.addFloatingText(22, 12, -4, '👑 국왕의 가호! (성문+250 / 타워 수복 / 공속 +60%)', '#facc15');
    this.onStateUpdate?.();
  }

  // --- Main Simulation Loop (60fps clamped) ---
  private startLoop() {
    const tick = () => {
      const rawDt = this.clock.getDelta();
      const dt = Math.min(rawDt, 0.05) * this.gameSpeed;

      if (!this.isPaused) {
        if (this.hitstopTimer > 0) {
          this.hitstopTimer -= rawDt;
        } else {
          this.updateSimulation(dt);
        }
      }

      // Camera shake decay
      if (this.screenShake > 0) {
        this.camera.position.x += (Math.random() - 0.5) * this.screenShake;
        this.camera.position.y += (Math.random() - 0.5) * this.screenShake;
        this.screenShake = Math.max(0, this.screenShake - dt * 2.5);
      }

      // Title screen cinematic slow camera pan
      if (this.isTitleMode) {
        this.cameraTheta += 0.002;
        this.updateCameraPosition();
      }

      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateSimulation(dt: number) {
    // 1. Spells Cooldowns & Buffs
    (Object.keys(this.spellCooldowns) as RoyalSpellType[]).forEach((s) => {
      if (this.spellCooldowns[s] > 0) {
        this.spellCooldowns[s] = Math.max(0, this.spellCooldowns[s] - dt);
      }
    });

    if (this.aegisBuffTimer > 0) {
      this.aegisBuffTimer -= dt;
    }

    if (this.battleAlertTimer > 0) {
      this.battleAlertTimer -= dt;
      if (this.battleAlertTimer <= 0) {
        this.battleAlert = null;
        this.onStateUpdate?.();
      }
    }

    // 2. Wave Spawner
    if (this.waveInProgress) {
      this.waveTimeElapsed += dt;

      while (this.spawnQueue.length > 0 && this.spawnQueue[0].spawnTime <= this.waveTimeElapsed) {
        const item = this.spawnQueue.shift()!;
        this.spawnEnemy(item.type);
      }

      // Check wave completion
      if (this.spawnQueue.length === 0 && this.enemies.length === 0) {
        this.waveInProgress = false;
        let reward = 100;
        if (this.currentWaveIndex <= GAME_WAVES.length) {
          reward = GAME_WAVES[this.currentWaveIndex - 1].rewardGold;
        } else {
          reward = getEndlessWave(this.currentWaveIndex).rewardGold;
        }

        this.gold += reward;
        soundFx.playVictory();
        this.addFloatingText(0, 10, 0, `제${this.currentWaveIndex}파 방어 성공! (+${reward}G)`, '#34d399');
        this.onWaveComplete?.(this.currentWaveIndex, reward);
        this.onStateUpdate?.();

        // Check overall victory on wave 10
        if (this.currentWaveIndex === 10) {
          this.onVictory?.();
        }
      }
    }

    // 3. Enemy Movement & Status
    this.updateEnemies(dt);

    // 4. Tower Targeting & Shooting
    this.updateTowers(dt);

    // 5. Projectiles
    this.updateProjectiles(dt);

    // 6. Particles
    this.updateParticles(dt);

    // 7. Floating Texts
    this.updateFloatingTexts(dt);

    // 8. Idle Animations (King waving sword, crystal spinning)
    this.updateIdleVFX(dt);
  }

  private updateEnemies(dt: number) {
    const totalWaypoints = PATH_WAYPOINTS.length;
    const elapsed = this.clock.getElapsedTime();

    // Pass 1: Compute Tank Vanguard Escort Aura (speed boost + shield for nearby non-tank allies)
    const livingTanks: EnemyInstance[] = [];
    for (const e of this.enemies) {
      e.vanguardSpeedBoost = 0;
      e.vanguardDamageReduction = 0;
      if (!e.isDead && e.stats.isTank && e.stats.auraRadius) {
        livingTanks.push(e);
      }
    }

    if (livingTanks.length > 0) {
      for (const ally of this.enemies) {
        if (ally.isDead || ally.stats.isTank) continue;
        for (const tank of livingTanks) {
          const dx = ally.x - tank.x;
          const dz = ally.z - tank.z;
          const dist = Math.sqrt(dx * dx + dz * dz);
          if (dist <= (tank.stats.auraRadius || 0)) {
            ally.vanguardSpeedBoost = Math.max(ally.vanguardSpeedBoost, tank.stats.auraSpeedBoost || 0);
            ally.vanguardDamageReduction = Math.max(
              ally.vanguardDamageReduction,
              tank.stats.auraDamageReduction || 0
            );
          }
        }
        // Subtle orange vanguard haste sparks trailing behind escorted allies
        if (ally.vanguardSpeedBoost > 0 && Math.random() < 0.14) {
          this.spawnParticles(ally.x, ally.y + 0.5, ally.z, 0xf97316, 1, 0.35, 0.18);
        }
      }
    }

    // Pass 2: Movement, Tank Tower-Siege Attacks, Status Effects, and 3D Visual Sync
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const mesh = this.enemyMeshes.get(e.id);

      if (e.isDead) {
        if (mesh) {
          this.scene.remove(mesh);
          this.enemyMeshes.delete(e.id);
        }
        this.enemies.splice(i, 1);
        continue;
      }

      // Freeze status
      let currentSpeed = e.stats.speed * (1 + e.vanguardSpeedBoost);
      if (e.frozenTimer > 0) {
        e.frozenTimer -= dt;
        currentSpeed *= 0.15; // heavily slowed/frozen
      }

      // Burn status
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        const burnDmg = e.burnDps * dt;
        e.hp -= burnDmg;
        if (Math.random() < 0.2) {
          this.spawnParticles(e.x, e.y + 0.8, e.z, 0xef4444, 1, 0.4, 0.2);
        }
      }

      // Tank Tower-Breaker AI: detect & siege nearby player towers to clear the path for allies!
      let siegeTargetTower: PlacedTower | null = null;
      if (e.stats.isTank && e.stats.towerAttackRange && e.stats.towerAttackDamage) {
        const range = e.stats.towerAttackRange;

        // Keep attacking locked tower if still alive and in range
        if (e.targetTowerId) {
          const locked = this.placedTowers.get(e.targetTowerId);
          if (locked) {
            const dx = locked.x - e.x;
            const dz = locked.z - e.z;
            if (Math.sqrt(dx * dx + dz * dz) <= range + 0.8) {
              siegeTargetTower = locked;
            }
          }
        }

        // Otherwise acquire closest tower within siege range
        if (!siegeTargetTower) {
          let bestDist = Infinity;
          for (const [, tower] of this.placedTowers.entries()) {
            const dx = tower.x - e.x;
            const dz = tower.z - e.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist <= range && dist < bestDist) {
              bestDist = dist;
              siegeTargetTower = tower;
            }
          }
        }

        if (siegeTargetTower) {
          e.targetTowerId = siegeTargetTower.id;
          e.isSiegingTower = true;

          // Halt (or slow-crawl for boss) while hammering the blocking tower
          if (e.stats.haltsWhileSieging) {
            currentSpeed = 0;
          } else {
            currentSpeed *= 0.42;
          }

          // Fire siege weapons at tower if not frozen
          if (e.frozenTimer <= 0) {
            e.attackCooldown -= dt;
            if (e.attackCooldown <= 0) {
              e.attackCooldown = e.stats.towerAttackInterval || 1.2;
              this.fireEnemyAtTower(e, siegeTargetTower);
            }
          }
        } else {
          e.targetTowerId = null;
          e.isSiegingTower = false;
        }
      }

      // Advance along path
      const pathDist = currentSpeed * dt * 0.018;
      e.pathProgress = Math.min(1.0, e.pathProgress + pathDist);

      // Interpolate position along waypoints
      const floatIndex = e.pathProgress * (totalWaypoints - 1);
      const segIndex = Math.min(Math.floor(floatIndex), totalWaypoints - 2);
      const segFraction = floatIndex - segIndex;

      const p0 = PATH_WAYPOINTS[segIndex];
      const p1 = PATH_WAYPOINTS[segIndex + 1];

      e.x = p0.x + (p1.x - p0.x) * segFraction;
      e.z = p0.z + (p1.z - p0.z) * segFraction;
      e.y = e.stats.isFlying ? 3.5 : p0.y;

      const pathAngle = Math.atan2(p1.x - p0.x, p1.z - p0.z);

      // Rotate toward tower while sieging (except metal_slug_tank whose hull stays on road while dome turret swivels!)
      const angle =
        siegeTargetTower && e.type !== 'metal_slug_tank'
          ? Math.atan2(siegeTargetTower.x - e.x, siegeTargetTower.z - e.z)
          : pathAngle;
      e.rotation = angle;

      if (mesh) {
        mesh.position.set(e.x, e.y, e.z);
        mesh.rotation.y = angle;

        // Animate drone rotors
        if (e.type === 'tactical_drone') {
          for (let r = 0; r < 4; r++) {
            const rotor = mesh.getObjectByName(`DroneRotor_${r}`);
            if (rotor) rotor.rotation.y += 0.5;
          }
        }

        // Animate Metal Slug SV-X Tank: rolling wheels, diesel suspension chug, independent dome turret & cannon recoil recovery
        if (e.type === 'metal_slug_tank') {
          if (currentSpeed > 0.05) {
            const wheelSpin = currentSpeed * dt * 2.2;
            for (let w = 0; w < 4; w++) {
              const wheel = mesh.getObjectByName(`TankWheel_${w}`);
              if (wheel) wheel.rotation.x += wheelSpin;
            }
          }

          const tankBody = mesh.getObjectByName('TankBody');
          if (tankBody) {
            const chugFreq = currentSpeed > 0.05 ? 16 : 8;
            const chugAmp = currentSpeed > 0.05 ? 0.045 : 0.018;
            tankBody.position.y = Math.sin(elapsed * chugFreq) * chugAmp;
            tankBody.rotation.x = THREE.MathUtils.damp(
              tankBody.rotation.x,
              currentSpeed > 0.05 ? Math.cos(elapsed * 10) * 0.025 : 0,
              10,
              dt
            );
          }

          const turret = mesh.getObjectByName('TankTurret');
          if (turret) {
            let desiredLocalYaw = 0;
            if (siegeTargetTower) {
              const worldAim = Math.atan2(siegeTargetTower.x - e.x, siegeTargetTower.z - e.z);
              desiredLocalYaw = worldAim - pathAngle;
            }
            // Shortest angular delta wrap to [-PI, PI]
            let diff = desiredLocalYaw - turret.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            turret.rotation.y += diff * Math.min(1, dt * 8);
          }

          const cannon = mesh.getObjectByName('TankCannon');
          if (cannon) {
            cannon.position.z = THREE.MathUtils.damp(cannon.position.z, 0.42, 10, dt);
          }
        }

        // Update 3D HP bar
        this.updateHpBar(mesh, e.hp / e.maxHp, Boolean(e.stats.isTank));

        // Gently pulse tank vanguard aura ring (stronger when actively sieging a tower)
        const auraRing = mesh.getObjectByName('TankAuraRing');
        if (auraRing) {
          const pulse = e.isSiegingTower
            ? 1.0 + Math.sin(elapsed * 6.5) * 0.05
            : 1.0 + Math.sin(elapsed * 3.0) * 0.025;
          auraRing.scale.set(pulse, 1, pulse);
        }
      }

      // Reached the Castle Gate!
      if (e.pathProgress >= 0.99) {
        const dmg = e.stats.damageToGate;
        this.castleHp = Math.max(0, this.castleHp - dmg);
        soundFx.playGateHit();
        this.screenShake = 0.5;
        this.spawnParticles(e.x, e.y + 1, e.z, 0xef4444, 20, 1.8);
        this.addFloatingText(e.x, e.y + 2, e.z, `성문 피해 -${dmg}!`, '#ef4444');

        e.isDead = true;
        this.onStateUpdate?.();

        // Check Castle Defeat
        if (this.castleHp <= 0) {
          this.triggerGameOver();
          return;
        }
      }

      // Check death from damage
      if (e.hp <= 0 && !e.isDead) {
        this.killEnemy(e);
      }
    }
  }

  private fireEnemyAtTower(enemy: EnemyInstance, tower: PlacedTower) {
    const projType = enemy.stats.towerProjectileType || 'enemy_bullet';
    const damage = enemy.stats.towerAttackDamage || 55;
    const pId = `eproj_${Date.now()}_${Math.random()}`;
    const isMetalSlug = enemy.type === 'metal_slug_tank';

    // Aim direction for muzzle offset
    const aimAngle = Math.atan2(tower.x - enemy.x, tower.z - enemy.z);
    const muzzleDist = isMetalSlug ? 2.1 * enemy.stats.scale : 0;
    const startX = enemy.x + Math.sin(aimAngle) * muzzleDist;
    const startZ = enemy.z + Math.cos(aimAngle) * muzzleDist;
    const startY = isMetalSlug ? enemy.y + 2.18 * enemy.stats.scale : enemy.y + 1.5 * enemy.stats.scale;

    if (isMetalSlug) {
      // Trigger punchy cannon barrel recoil & suspension kick!
      const enemyMesh = this.enemyMeshes.get(enemy.id);
      if (enemyMesh) {
        const cannon = enemyMesh.getObjectByName('TankCannon');
        if (cannon) cannon.position.z = 0.08;
        const body = enemyMesh.getObjectByName('TankBody');
        if (body) body.rotation.x = -0.14;
      }
      soundFx.playCatapultLaunch();
      this.screenShake = Math.max(this.screenShake, 0.14);
    }

    if (projType === 'enemy_rocket') {
      soundFx.playRpgLaunch();
      this.projectiles.push({
        id: pId,
        type: 'enemy_rocket',
        startX,
        startY,
        startZ,
        targetX: tower.x,
        targetY: tower.y + 2.8,
        targetZ: tower.z,
        progress: 0,
        duration: isMetalSlug ? 0.36 : 0.42,
        damage,
        splashRadius: 0,
        targetTowerId: tower.id,
        isEnemyProjectile: true,
        sourceEnemyName: enemy.stats.name,
        color: '#ef4444',
      });

      const rocketGroup = new THREE.Group();
      if (isMetalSlug) {
        // Chunky glowing Metal Slug Heavy Tank Cannon Shell
        const shellBody = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 10, 10),
          new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.5 })
        );
        shellBody.scale.set(0.85, 0.85, 1.45);
        rocketGroup.add(shellBody);
      } else {
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.95, 6),
          new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.7, roughness: 0.3 })
        );
        body.rotation.x = Math.PI / 2;
        rocketGroup.add(body);
        const warhead = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.38, 6),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.9 })
        );
        warhead.rotation.x = Math.PI / 2;
        warhead.position.z = 0.58;
        rocketGroup.add(warhead);
      }
      rocketGroup.position.set(startX, startY, startZ);
      this.scene.add(rocketGroup);
      this.projectileMeshes.set(pId, rocketGroup);
    } else {
      soundFx.playRifleShot();
      this.projectiles.push({
        id: pId,
        type: 'enemy_bullet',
        startX,
        startY,
        startZ,
        targetX: tower.x + (Math.random() - 0.5) * 0.6,
        targetY: tower.y + 2.4 + Math.random() * 0.8,
        targetZ: tower.z + (Math.random() - 0.5) * 0.6,
        progress: 0,
        duration: 0.2,
        damage,
        splashRadius: 0,
        targetTowerId: tower.id,
        isEnemyProjectile: true,
        sourceEnemyName: enemy.stats.name,
        color: '#f97316',
      });

      const tracer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 1.35, 5),
        new THREE.MeshBasicMaterial({ color: 0xfb923c })
      );
      tracer.position.set(startX, startY, startZ);
      this.scene.add(tracer);
      this.projectileMeshes.set(pId, tracer);
    }

    // Muzzle flash particles at the tank barrel tip
    this.spawnParticles(startX, startY, startZ, 0xf97316, isMetalSlug ? 12 : 4, isMetalSlug ? 1.1 : 0.6, isMetalSlug ? 0.34 : 0.22);
  }

  private killEnemy(e: EnemyInstance) {
    e.isDead = true;
    this.gold += e.stats.bounty;
    this.totalKills++;
    this.score += e.stats.bounty * 10;

    soundFx.playCoinPing();
    soundFx.playExplosion(e.stats.category === 'boss' || Boolean(e.stats.isTank));

    this.spawnParticles(e.x, e.y + 0.8, e.z, 0x22c55e, 16, 1.4);
    this.addFloatingText(e.x, e.y + 1.8, e.z, `+${e.stats.bounty}G`, '#fbbf24');
    this.onStateUpdate?.();
  }

  private updateTowers(dt: number) {
    const now = this.clock.getElapsedTime();
    const fireRateBuff = this.aegisBuffTimer > 0 ? 1.6 : 1.0;

    for (const [, tower] of this.placedTowers.entries()) {
      const mesh = this.towerMeshes.get(tower.id);
      const stats = tower.currentStats;
      const cooldown = 1.0 / (stats.fireRate * fireRateBuff);

      // Update tower 3D HP bar & damage smoke VFX
      if (mesh) {
        this.updateHpBar(mesh, tower.hp / tower.maxHp, false);
        if (tower.hitFlashTimer > 0) {
          tower.hitFlashTimer = Math.max(0, tower.hitFlashTimer - dt);
        }
        if (tower.hp < tower.maxHp * 0.55 && Math.random() < 0.14) {
          this.spawnParticles(tower.x, tower.y + 3.2, tower.z, 0x57534e, 1, 0.35, 0.32);
        }
      }

      // Find targets within range
      const inRangeEnemies: EnemyInstance[] = [];
      for (const e of this.enemies) {
        if (e.isDead) continue;
        const dx = e.x - tower.x;
        const dz = e.z - tower.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= stats.range) {
          inRangeEnemies.push(e);
        }
      }

      if (inRangeEnemies.length === 0) {
        tower.currentTargetId = null;
        continue;
      }

      // Sort by targeting priority (with Tank Taunt: tanks actively sieging this tower draw default 'first' aggro!)
      inRangeEnemies.sort((a, b) => {
        if (tower.priority === 'first') {
          const aTaunt = a.stats.isTank && a.targetTowerId === tower.id ? 1 : 0;
          const bTaunt = b.stats.isTank && b.targetTowerId === tower.id ? 1 : 0;
          if (aTaunt !== bTaunt) return bTaunt - aTaunt;
          return b.pathProgress - a.pathProgress;
        }
        if (tower.priority === 'last') return a.pathProgress - b.pathProgress;
        if (tower.priority === 'strongest') return b.hp - a.hp;
        if (tower.priority === 'weakest') return a.hp - b.hp;
        return 0;
      });

      const target = inRangeEnemies[0];
      tower.currentTargetId = target.id;

      // Rotate turret head towards target
      if (mesh) {
        const head = mesh.getObjectByName('TurretHead') || mesh;
        const dx = target.x - tower.x;
        const dz = target.z - tower.z;
        const targetAngle = Math.atan2(dx, dz);
        head.rotation.y = targetAngle;
      }

      // Check firing cooldown
      if (now - tower.lastFiredTime >= cooldown) {
        tower.lastFiredTime = now;
        this.fireTower(tower, target, inRangeEnemies);
      }
    }
  }

  private fireTower(tower: PlacedTower, target: EnemyInstance, inRangeEnemies: EnemyInstance[]) {
    const stats = tower.currentStats;
    const pId = `proj_${Date.now()}_${Math.random()}`;

    if (tower.type === 'crossbow') {
      soundFx.playArrowShoot();
      this.projectiles.push({
        id: pId,
        type: 'arrow',
        startX: tower.x,
        startY: tower.y + 4.5,
        startZ: tower.z,
        targetX: target.x,
        targetY: target.y + 0.8,
        targetZ: target.z,
        progress: 0,
        duration: 0.22,
        damage: stats.damage,
        splashRadius: 0,
        targetEnemyId: target.id,
        color: '#f59e0b',
      });

      const arrowMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 1.2, 4),
        this.materials.steelMat
      );
      this.scene.add(arrowMesh);
      this.projectileMeshes.set(pId, arrowMesh);
    } else if (tower.type === 'arcane') {
      soundFx.playArcaneZap();
      this.projectiles.push({
        id: pId,
        type: 'arcane_beam',
        startX: tower.x,
        startY: tower.y + 5.8,
        startZ: tower.z,
        targetX: target.x,
        targetY: target.y + 1.0,
        targetZ: target.z,
        progress: 0,
        duration: 0.18,
        damage: stats.damage,
        splashRadius: 0,
        targetEnemyId: target.id,
        color: '#38bdf8',
      });

      // Slow target
      if (stats.slowPercent) {
        target.frozenTimer = Math.max(target.frozenTimer, stats.slowDuration || 2.0);
      }

      // Arcane beam line
      const beamGeom = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(tower.x, tower.y + 5.8, tower.z),
        new THREE.Vector3(target.x, target.y + 1.0, target.z),
      ]);
      const beamMesh = new THREE.Line(
        beamGeom,
        new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 3 })
      );
      this.scene.add(beamMesh);
      this.projectileMeshes.set(pId, beamMesh);
    } else if (tower.type === 'catapult') {
      soundFx.playCatapultLaunch();
      this.projectiles.push({
        id: pId,
        type: 'boulder',
        startX: tower.x,
        startY: tower.y + 4.0,
        startZ: tower.z,
        targetX: target.x,
        targetY: target.y,
        targetZ: target.z,
        progress: 0,
        duration: 0.65,
        damage: stats.damage,
        splashRadius: stats.splashRadius,
        color: '#ef4444',
      });

      const boulder = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.55),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.8 })
      );
      this.scene.add(boulder);
      this.projectileMeshes.set(pId, boulder);
    } else if (tower.type === 'thunder') {
      soundFx.playLightning();
      const chainTargets = inRangeEnemies.slice(0, stats.chainCount || 4).map((e) => ({
        x: e.x,
        y: e.y + 0.8,
        z: e.z,
        id: e.id,
      }));

      this.projectiles.push({
        id: pId,
        type: 'lightning',
        startX: tower.x,
        startY: tower.y + 5.7,
        startZ: tower.z,
        targetX: target.x,
        targetY: target.y + 0.8,
        targetZ: target.z,
        progress: 0,
        duration: 0.15,
        damage: stats.damage,
        splashRadius: 0,
        chainTargets,
        color: '#a855f7',
      });

      // Chain lightning jagged lines
      const pts = [new THREE.Vector3(tower.x, tower.y + 5.7, tower.z)];
      chainTargets.forEach((ct) => pts.push(new THREE.Vector3(ct.x, ct.y, ct.z)));
      const lightningLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0xc084fc, linewidth: 2 })
      );
      this.scene.add(lightningLine);
      this.projectileMeshes.set(pId, lightningLine);
    } else if (tower.type === 'paladin') {
      // Paladin Bastion Holy Shockwave
      soundFx.playExplosion(false);
      this.spawnParticles(tower.x, tower.y + 1, tower.z, 0xfacc15, 20, 1.2);
      inRangeEnemies.forEach((e) => {
        const netDmg = Math.max(1, Math.floor(stats.damage * (1 - e.stats.armor) * (1 - e.vanguardDamageReduction)));
        e.hp -= netDmg;
        this.addFloatingText(e.x, e.y + 1.2, e.z, `-${netDmg}`, '#facc15');
        tower.damageDealt += netDmg;
      });
    } else if (tower.type === 'railgun') {
      // Modern EM Railgun Hyper-Velocity Slug
      soundFx.playRpgLaunch();
      soundFx.playArcaneZap();
      this.screenShake = Math.max(this.screenShake, 0.22);

      this.projectiles.push({
        id: pId,
        type: 'railgun_slug',
        startX: tower.x,
        startY: tower.y + 3.3,
        startZ: tower.z,
        targetX: target.x,
        targetY: target.y + 0.9,
        targetZ: target.z,
        progress: 0,
        duration: 0.12,
        damage: stats.damage,
        splashRadius: stats.splashRadius,
        targetEnemyId: target.id,
        color: '#06b6d4',
      });

      const railBeamGeom = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(tower.x, tower.y + 3.3, tower.z),
        new THREE.Vector3(target.x, target.y + 0.9, target.z),
      ]);
      const railBeam = new THREE.Line(
        railBeamGeom,
        new THREE.LineBasicMaterial({ color: 0x22d3ee, linewidth: 4 })
      );
      this.scene.add(railBeam);
      this.projectileMeshes.set(pId, railBeam);
    } else if (tower.type === 'tesla_coil') {
      // Modern High-Voltage Tesla Coil Discharge
      soundFx.playLightning();
      const chainTargets = inRangeEnemies.slice(0, stats.chainCount || 6).map((e) => {
        if (stats.slowDuration) {
          e.frozenTimer = Math.max(e.frozenTimer, stats.slowDuration);
        }
        return {
          x: e.x,
          y: e.y + 1.0,
          z: e.z,
          id: e.id,
        };
      });

      this.projectiles.push({
        id: pId,
        type: 'lightning',
        startX: tower.x,
        startY: tower.y + 6.2,
        startZ: tower.z,
        targetX: target.x,
        targetY: target.y + 1.0,
        targetZ: target.z,
        progress: 0,
        duration: 0.16,
        damage: stats.damage,
        splashRadius: 0,
        chainTargets,
        color: '#38bdf8',
      });

      const pts = [new THREE.Vector3(tower.x, tower.y + 6.2, tower.z)];
      chainTargets.forEach((ct) => pts.push(new THREE.Vector3(ct.x, ct.y, ct.z)));
      const arcLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 3 })
      );
      this.scene.add(arcLine);
      this.projectileMeshes.set(pId, arcLine);
    } else if (tower.type === 'sam_battery') {
      // Modern SAM Homing Missile Battery
      soundFx.playRpgLaunch();
      const isAir = target.stats.isFlying;
      const effectiveDamage = isAir
        ? Math.floor(stats.damage * (stats.antiAirBonus || 2.0))
        : stats.damage;

      this.projectiles.push({
        id: pId,
        type: 'sam_missile',
        startX: tower.x,
        startY: tower.y + 4.2,
        startZ: tower.z,
        targetX: target.x,
        targetY: target.y + 0.8,
        targetZ: target.z,
        progress: 0,
        duration: 0.38,
        damage: effectiveDamage,
        splashRadius: stats.splashRadius,
        targetEnemyId: target.id,
        color: '#10b981',
      });

      const missileGroup = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.9, 6),
        this.materials.steelMat
      );
      body.rotation.x = Math.PI / 2;
      missileGroup.add(body);
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.35, 6),
        this.materials.royalRedMat
      );
      tip.rotation.x = Math.PI / 2;
      tip.position.z = 0.55;
      missileGroup.add(tip);
      this.scene.add(missileGroup);
      this.projectileMeshes.set(pId, missileGroup);
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const mesh = this.projectileMeshes.get(p.id);

      p.progress += dt / p.duration;

      if (p.progress >= 1.0) {
        // Projectile impact!
        this.handleProjectileImpact(p);

        if (mesh) {
          this.scene.remove(mesh);
          this.projectileMeshes.delete(p.id);
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      // Parabolic ballistic arc for catapult boulders & meteors
      if (mesh) {
        const t = p.progress;
        const curX = p.startX + (p.targetX - p.startX) * t;
        const curZ = p.startZ + (p.targetZ - p.startZ) * t;
        let curY = p.startY + (p.targetY - p.startY) * t;

        if (p.type === 'boulder') {
          // Arc upward
          const arcHeight = 12 * Math.sin(t * Math.PI);
          curY += arcHeight;
          mesh.rotation.x += 0.2;
          mesh.rotation.y += 0.2;
        } else if (p.type === 'sam_missile') {
          const arcHeight = 5.5 * Math.sin(t * Math.PI);
          curY += arcHeight;
          mesh.lookAt(p.targetX, p.targetY, p.targetZ);
          if (Math.random() < 0.5) {
            this.spawnParticles(curX, curY, curZ, 0x94a3b8, 1, 0.3, 0.18);
          }
        } else if (p.type === 'enemy_rocket') {
          const arcHeight = 2.6 * Math.sin(t * Math.PI);
          curY += arcHeight;
          mesh.lookAt(p.targetX, p.targetY, p.targetZ);
          if (Math.random() < 0.65) {
            this.spawnParticles(curX, curY, curZ, 0xf97316, 1, 0.3, 0.2);
          }
        } else if (p.type === 'arrow' || p.type === 'enemy_bullet') {
          // Look towards flight vector
          mesh.lookAt(p.targetX, p.targetY, p.targetZ);
          mesh.rotateX(Math.PI / 2);
        }

        if (p.type !== 'arcane_beam' && p.type !== 'lightning' && p.type !== 'railgun_slug') {
          mesh.position.set(curX, curY, curZ);
        }
      }
    }
  }

  private handleProjectileImpact(p: Projectile) {
    if (p.type === 'enemy_bullet' || p.type === 'enemy_rocket') {
      if (p.type === 'enemy_rocket') {
        soundFx.playExplosion(false);
        this.screenShake = Math.max(this.screenShake, 0.18);
      }
      if (p.targetTowerId) {
        this.damageTower(p.targetTowerId, p.damage, p.sourceEnemyName);
      }
      return;
    }

    if (p.type === 'arrow') {
      soundFx.playArrowShoot();
      if (p.targetEnemyId) {
        const e = this.enemies.find((target) => target.id === p.targetEnemyId);
        if (e && !e.isDead) {
          const netDmg = Math.max(1, Math.floor(p.damage * (1 - e.stats.armor) * (1 - e.vanguardDamageReduction)));
          e.hp -= netDmg;
          this.spawnParticles(p.targetX, p.targetY, p.targetZ, 0xf59e0b, 6, 0.8, 0.2);
          this.addFloatingText(p.targetX, p.targetY + 0.6, p.targetZ, `-${netDmg}`, '#f59e0b');
        }
      }
    } else if (p.type === 'arcane_beam') {
      if (p.targetEnemyId) {
        const e = this.enemies.find((target) => target.id === p.targetEnemyId);
        if (e && !e.isDead) {
          const netDmg = Math.max(1, Math.floor(p.damage * (1 - e.vanguardDamageReduction)));
          e.hp -= netDmg;
          this.spawnParticles(p.targetX, p.targetY, p.targetZ, 0x38bdf8, 8, 1.0, 0.25);
          this.addFloatingText(p.targetX, p.targetY + 0.8, p.targetZ, `-${netDmg} ❄️`, '#38bdf8');
        }
      }
    } else if (p.type === 'railgun_slug') {
      soundFx.playExplosion(false);
      this.spawnParticles(p.targetX, p.targetY, p.targetZ, 0x06b6d4, 22, 1.8, 0.35);
      // 100% Armor-Piercing Railgun Direct + Splash
      this.enemies.forEach((e) => {
        if (e.isDead) return;
        const dx = e.x - p.targetX;
        const dz = e.z - p.targetZ;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (e.id === p.targetEnemyId || dist <= p.splashRadius) {
          e.hp -= p.damage;
          this.addFloatingText(e.x, e.y + 1.2, e.z, `-${p.damage} 관통!`, '#22d3ee');
        }
      });
    } else if (p.type === 'sam_missile') {
      soundFx.playExplosion(false);
      this.screenShake = Math.max(this.screenShake, 0.28);
      this.spawnParticles(p.targetX, p.targetY, p.targetZ, 0x10b981, 24, 1.6, 0.38);
      this.enemies.forEach((e) => {
        if (e.isDead) return;
        const dx = e.x - p.targetX;
        const dz = e.z - p.targetZ;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= p.splashRadius) {
          const falloff = 1 - (dist / p.splashRadius) * 0.4;
          const dmg = Math.max(
            1,
            Math.floor(p.damage * falloff * (1 - e.stats.armor * 0.5) * (1 - e.vanguardDamageReduction))
          );
          e.hp -= dmg;
          this.addFloatingText(e.x, e.y + 1.2, e.z, `-${dmg} 🚀`, '#34d399');
        }
      });
    } else if (p.type === 'lightning') {
      soundFx.playLightning();
      if (p.chainTargets) {
        p.chainTargets.forEach((ct) => {
          const e = this.enemies.find((target) => target.id === ct.id);
          if (e && !e.isDead) {
            const netDmg = Math.max(1, Math.floor(p.damage * (1 - e.vanguardDamageReduction)));
            e.hp -= netDmg;
            this.spawnParticles(ct.x, ct.y, ct.z, 0x38bdf8, 8, 1.0, 0.25);
            this.addFloatingText(ct.x, ct.y + 0.8, ct.z, `-${netDmg} ⚡`, p.color || '#a855f7');
          }
        });
      }
    } else if (p.type === 'boulder') {
      soundFx.playExplosion(p.damage > 300);
      this.screenShake = p.damage > 300 ? 0.8 : 0.35;
      this.hitstopTimer = p.damage > 300 ? 0.08 : 0.04;

      this.spawnParticles(p.targetX, p.targetY + 0.5, p.targetZ, 0xef4444, 30, 2.0, 0.45);

      // Splash damage
      this.enemies.forEach((e) => {
        if (e.isDead) return;
        const dx = e.x - p.targetX;
        const dz = e.z - p.targetZ;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= p.splashRadius) {
          const falloff = 1 - dist / p.splashRadius;
          const dmg = Math.max(1, Math.floor(p.damage * falloff * (1 - e.vanguardDamageReduction)));
          e.hp -= dmg;
          e.burnTimer = 3.0;
          e.burnDps = 25;
          this.addFloatingText(e.x, e.y + 1.2, e.z, `-${dmg} 💥`, '#ef4444');
        }
      });
    }
  }

  private updateParticles(dt: number) {
    for (const p of this.particlePool) {
      if (p.active) {
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }

        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.vy -= 9.8 * dt * 0.5; // gravity

        const lifeRatio = 1.0 - p.life / p.maxLife;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = lifeRatio;
      }
    }
  }

  private updateFloatingTexts(dt: number) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.elapsed += dt;
      ft.y += dt * 1.5;
      ft.alpha = Math.max(0, 1.0 - ft.elapsed / ft.duration);
      if (ft.elapsed >= ft.duration) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private updateIdleVFX(dt: number) {
    const elapsed = this.clock.getElapsedTime();

    // Emperor/King sword waving on the inner citadel balcony
    const kingSword = this.castleGroup.getObjectByName('KingSword');
    if (kingSword) {
      kingSword.rotation.z = -0.4 + Math.sin(elapsed * 3) * 0.3;
    }

    // Imperial village windmill sails gently rotating
    const windmillBlades = this.castleGroup.getObjectByName('WindmillBlades');
    if (windmillBlades) {
      windmillBlades.rotation.z -= dt * 0.9;
    }

    // Central plaza fountain golden sun crest spinning
    const fountainCrest = this.castleGroup.getObjectByName('FountainCrest');
    if (fountainCrest) {
      fountainCrest.rotation.y += dt * 1.1;
    }

    // Arcane crystals floating & spinning
    this.towerMeshes.forEach((group) => {
      const crystal = group.getObjectByName('ArcaneCrystal');
      if (crystal) {
        crystal.rotation.y += dt * 1.5;
        crystal.position.y = 5.8 + Math.sin(elapsed * 2.5) * 0.2;
      }
      for (let s = 0; s < 3; s++) {
        const shard = group.getObjectByName(`OrbitShard_${s}`);
        if (shard) {
          const angle = (s * Math.PI * 2) / 3 + elapsed * 2;
          shard.position.set(Math.cos(angle) * 1.6, 5.8 + Math.sin(angle) * 0.3, Math.sin(angle) * 1.6);
        }
      }
    });
  }

  private triggerGameOver() {
    this.isPaused = true;
    soundFx.playDefeat();
    this.onGameOver?.();
  }

  public restartGame() {
    // Reset state
    this.gold = 888888;
    this.castleHp = this.maxCastleHp;
    this.currentWaveIndex = 0;
    this.waveInProgress = false;
    this.waveTimeElapsed = 0;
    this.totalKills = 0;
    this.score = 0;
    this.isPaused = false;
    this.isTitleMode = false;
    this.battleAlert = null;
    this.battleAlertTimer = 0;

    // Clear towers
    this.placedTowers.forEach((_, id) => {
      const mesh = this.towerMeshes.get(id);
      if (mesh) this.scene.remove(mesh);
    });
    this.placedTowers.clear();
    this.towerMeshes.clear();
    this.buildNodes.forEach((n) => (n.towerId = null));

    // Clear enemies
    this.enemies.forEach((e) => {
      const mesh = this.enemyMeshes.get(e.id);
      if (mesh) this.scene.remove(mesh);
    });
    this.enemies = [];
    this.enemyMeshes.clear();
    this.spawnQueue = [];

    // Clear projectiles
    this.projectiles.forEach((p) => {
      const mesh = this.projectileMeshes.get(p.id);
      if (mesh) this.scene.remove(mesh);
    });
    this.projectiles = [];
    this.projectileMeshes.clear();

    this.setTopDownCamera();
    this.deselectAll();
    this.onStateUpdate?.();
  }

  public destroy() {
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
    }
    this.renderer.dispose();
  }
}
