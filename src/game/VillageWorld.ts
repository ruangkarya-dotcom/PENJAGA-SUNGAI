import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createRobloxCharacter, CharacterModel, WargaVariantConfig } from './characterFactory';
import { TrashItem, SapuSapuSpot, LeaderboardEntry, WeatherType, GraphicsQuality } from '../types/game';
import { WORLD_LOCATIONS, EMPANG_BOUNDS, EMPANG_QUOTE, INITIAL_LEADERBOARD } from './constants';
import { sound } from './soundSystem';

// Pre-allocated scratch math helpers (zero per-frame GC allocations)
const _sunDir = new THREE.Vector3();
const _sunUp = new THREE.Vector3(0, 1, 0);
const _sunQuat = new THREE.Quaternion();
const _rayColor = new THREE.Color();
const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();
const _tmpColorC = new THREE.Color();
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _dummyMatrixObj = new THREE.Object3D();

interface QualityConfig {
  maxDpr: number;
  shadows: boolean;
  shadowMapSize: number;
  shadowBounds: number;
  shadowSoft: boolean;
  cameraFar: number;
  fogDensity: number;
  foliageRatio: number;
  particleRatio: number;
  treeDetailDistSq: number;
  treeSwayDistSq: number;
  palmFrondSway: boolean;
  pooledLights: number;
  enableBump: boolean;
  enableAtmosphereFX: boolean;
  envIntensityMult: number;
  cloudRatio: number;
  cloudHighDetail: boolean;
}

const QUALITY_PRESETS: Record<GraphicsQuality, QualityConfig> = {
  low: {
    maxDpr: 1.0,
    shadows: false,
    shadowMapSize: 512,
    shadowBounds: 36,
    shadowSoft: false,
    cameraFar: 145,
    fogDensity: 0.0145,
    foliageRatio: 0.35,
    particleRatio: 0.30,
    treeDetailDistSq: 20 * 20,
    treeSwayDistSq: 22 * 22,
    palmFrondSway: false,
    pooledLights: 0,
    enableBump: false,
    enableAtmosphereFX: false,
    envIntensityMult: 0.85,
    cloudRatio: 0.42,
    cloudHighDetail: false,
  },
  medium: {
    maxDpr: 1.35,
    shadows: true,
    shadowMapSize: 1024,
    shadowBounds: 48,
    shadowSoft: false,
    cameraFar: 195,
    fogDensity: 0.0128,
    foliageRatio: 0.65,
    particleRatio: 0.60,
    treeDetailDistSq: 34 * 34,
    treeSwayDistSq: 34 * 34,
    palmFrondSway: false,
    pooledLights: 2,
    enableBump: true,
    enableAtmosphereFX: true,
    envIntensityMult: 0.95,
    cloudRatio: 0.68,
    cloudHighDetail: true,
  },
  high: {
    maxDpr: 1.75,
    shadows: true,
    shadowMapSize: 2048,
    shadowBounds: 60,
    shadowSoft: true,
    cameraFar: 255,
    fogDensity: 0.012,
    foliageRatio: 0.90,
    particleRatio: 0.85,
    treeDetailDistSq: 52 * 52,
    treeSwayDistSq: 48 * 48,
    palmFrondSway: true,
    pooledLights: 3,
    enableBump: true,
    enableAtmosphereFX: true,
    envIntensityMult: 1.0,
    cloudRatio: 0.90,
    cloudHighDetail: true,
  },
  ultra: {
    maxDpr: 2.0,
    shadows: true,
    shadowMapSize: 2048,
    shadowBounds: 72,
    shadowSoft: true,
    cameraFar: 320,
    fogDensity: 0.011,
    foliageRatio: 1.0,
    particleRatio: 1.0,
    treeDetailDistSq: 85 * 85,
    treeSwayDistSq: 70 * 70,
    palmFrondSway: true,
    pooledLights: 3,
    enableBump: true,
    enableAtmosphereFX: true,
    envIntensityMult: 1.0,
    cloudRatio: 1.0,
    cloudHighDetail: true,
  },
};

const STATIC_COLLISION_BOXES = [
  // Rumah Sal (x: 0, z: -12, w: 6, d: 5)
  { minX: -3.5, maxX: 3.5, minZ: -15, maxZ: -9 },
  // Rumah Pak RT (x: 28, z: -10, w: 8.5, d: 6.5)
  { minX: 23, maxX: 33, minZ: -14, maxZ: -6 },
  // Rumah Cluster Warga B (x: 42, z: -12)
  { minX: 38, maxX: 46, minZ: -15, maxZ: -9 },
  // Pos Jaga / Pusat Daur Ulang Sungai (x: -33, z: 16, w: 6.6, d: 4.4 - clear of roadRiver)
  { minX: -36.5, maxX: -29.5, minZ: 13.5, maxZ: 18.5 },
  // Warung Bu Tejo (x: -14, z: -8, w: 5.2, d: 4.2)
  { minX: -17, maxX: -11, minZ: -10.5, maxZ: -5.5 },
  // Saung / Gazebo Pos Ronda Tempat Raim Duduk (Solid platform & tiang)
  { minX: 10.1, maxX: 13.9, minZ: 8.1, maxZ: 11.9 },
  // Neighbor houses / Toilet Umum (x: -30)
  { minX: -34, maxX: -26, minZ: -15, maxZ: -9 },
  // Paviliun Pusat Advokasi & Papan Informasi Isu Alam di antara Rumah Sal & Pak RT (x: 14, z: -12)
  { minX: 9.8, maxX: 18.2, minZ: -14.2, maxZ: -9.8 },
  // Tiang Lampu Penerangan Papan Pengumuman (Kiri & Kanan Depan)
  { minX: 9.0, maxX: 10.0, minZ: -9.8, maxZ: -8.8 },
  { minX: 18.0, maxX: 19.0, minZ: -9.8, maxZ: -8.8 },
  // Tanggul Utara (z = 19.4)
  { minX: -72.0, maxX: -28.2, minZ: 19.0, maxZ: 19.8 },
  { minX: -21.8, maxX: -15.2, minZ: 19.0, maxZ: 19.8 },
  { minX: -10.8, maxX: 10.8, minZ: 19.0, maxZ: 19.8 },
  { minX: 15.2, maxX: 21.8, minZ: 19.0, maxZ: 19.8 },
  { minX: 28.2, maxX: 88.0, minZ: 19.0, maxZ: 19.8 },
  // Tanggul Selatan (z = 30.6)
  { minX: -72.0, maxX: -28.2, minZ: 30.2, maxZ: 31.0 },
  { minX: -21.8, maxX: 21.8, minZ: 30.2, maxZ: 31.0 },
  { minX: 28.2, maxX: 88.0, minZ: 30.2, maxZ: 31.0 },
  // Tembok Keliling Tinggi
  { minX: -74.0, maxX: 90.0, minZ: -28.0, maxZ: -24.6 },
  { minX: -74.0, maxX: 90.0, minZ: 98.6, maxZ: 102.0 },
  { minX: -74.0, maxX: -70.4, minZ: -28.0, maxZ: 102.0 },
  { minX: 86.4, maxX: 90.0, minZ: -28.0, maxZ: 102.0 },
  // Jembatan Solid Railings
  { minX: -28.2, maxX: -27.2, minZ: 19.4, maxZ: 30.6 },
  { minX: -22.8, maxX: -21.8, minZ: 19.4, maxZ: 30.6 },
  { minX: 21.8, maxX: 22.8, minZ: 19.4, maxZ: 30.6 },
  { minX: 27.2, maxX: 28.2, minZ: 19.4, maxZ: 30.6 },
  // Kebun Sayur Warga Solid Fences & Gate
  { minX: -56.5, maxX: -44.0, minZ: 45.4, maxZ: 46.8 },
  { minX: -40.0, maxX: -27.5, minZ: 45.4, maxZ: 46.8 },
  { minX: -44.6, maxX: -43.6, minZ: 45.2, maxZ: 47.0 },
  { minX: -40.4, maxX: -39.4, minZ: 45.2, maxZ: 47.0 },
  { minX: -56.5, maxX: -27.5, minZ: 69.2, maxZ: 70.6 },
  { minX: -56.5, maxX: -55.1, minZ: 45.4, maxZ: 70.6 },
  { minX: -28.9, maxX: -27.5, minZ: 45.4, maxZ: 70.6 },
  { minX: -42.5, maxX: -41.5, minZ: 57.5, maxZ: 58.5 },
  // Taman Senja Solid Walls & Fences
  { minX: 45.4, maxX: 78.6, minZ: -14.6, maxZ: -13.4 },
  { minX: 45.4, maxX: 78.6, minZ: 13.4, maxZ: 14.6 },
  { minX: 77.4, maxX: 78.6, minZ: -14.6, maxZ: 14.6 },
  { minX: 45.4, maxX: 46.6, minZ: -14.6, maxZ: -2.0 },
  { minX: 45.4, maxX: 46.6, minZ: 2.0, maxZ: 14.6 },
  { minX: 45.4, maxX: 46.6, minZ: -2.8, maxZ: -1.9 },
  { minX: 45.4, maxX: 46.6, minZ: 1.9, maxZ: 2.8 },
  { minX: 56.4, maxX: 59.6, minZ: -3.4, maxZ: -2.1 },
  { minX: 64.4, maxX: 67.6, minZ: 2.1, maxZ: 3.4 },
  // Mushola Al-Barokah Walls & Interior Furniture
  { minX: -54.8, maxX: -53.6, minZ: -5.5, maxZ: 5.5 },
  { minX: -54.0, maxX: -43.8, minZ: -5.6, maxZ: -4.7 },
  { minX: -54.0, maxX: -43.8, minZ: 4.7, maxZ: 5.6 },
  { minX: -44.5, maxX: -43.6, minZ: -5.5, maxZ: -1.3 },
  { minX: -44.5, maxX: -43.6, minZ: 1.3, maxZ: 5.5 },
  { minX: -45.5, maxX: -44.1, minZ: 2.6, maxZ: 4.4 },
  { minX: -53.6, maxX: -52.4, minZ: -0.9, maxZ: 0.9 },
  { minX: -48.0, maxX: -43.0, minZ: -12.0, maxZ: -6.5 },
  { minX: -43.0, maxX: -42.0, minZ: -4.8, maxZ: -2.8 },
  { minX: -43.0, maxX: -42.0, minZ: 2.8, maxZ: 4.8 },
  // Mushola Solid Decorations
  { minX: -42.6, maxX: -40.4, minZ: -5.8, maxZ: -3.8 },
  { minX: -42.6, maxX: -40.4, minZ: 3.8, maxZ: 5.8 },
  { minX: -43.6, maxX: -41.4, minZ: -12.5, maxZ: -10.7 },
  { minX: -47.5, maxX: -46.5, minZ: 4.0, maxZ: 5.0 },
  { minX: -50.0, maxX: -49.0, minZ: 4.0, maxZ: 5.0 },
  { minX: -52.5, maxX: -51.5, minZ: 4.0, maxZ: 5.0 },
  { minX: -38.2, maxX: -36.8, minZ: -10.2, maxZ: -8.8 },
  { minX: -38.2, maxX: -36.8, minZ: 8.8, maxZ: 10.2 },
  { minX: -40.6, maxX: -39.8, minZ: -3.6, maxZ: -2.8 },
  { minX: -40.6, maxX: -39.8, minZ: 2.8, maxZ: 3.6 },
  { minX: -38.4, maxX: -37.6, minZ: -5.4, maxZ: -4.6 },
  { minX: -38.4, maxX: -37.6, minZ: 4.6, maxZ: 5.4 },
  { minX: -54.4, maxX: -53.6, minZ: -11.4, maxZ: -10.6 },
  { minX: -54.4, maxX: -53.6, minZ: 10.6, maxZ: 11.4 },
  { minX: -36.5, maxX: -35.5, minZ: -3.6, maxZ: -2.8 },
  { minX: -36.5, maxX: -35.5, minZ: 2.8, maxZ: 3.6 },
  // Pos Pengetahuan & Leaderboard Solid Obstacles
  { minX: -3.3, maxX: -0.7, minZ: 11.5, maxZ: 12.6 },
  { minX: 1.8, maxX: 5.2, minZ: 11.4, maxZ: 12.6 },
  // Street Lamps (PJU) Solid Bases
  { minX: -29.6, maxX: -28.8, minZ: 3.75, maxZ: 4.55 },
  { minX: -13.4, maxX: -12.6, minZ: 3.75, maxZ: 4.55 },
  { minX: 5.6, maxX: 6.4, minZ: 3.75, maxZ: 4.55 },
  { minX: 16.1, maxX: 16.9, minZ: 3.75, maxZ: 4.55 },
  { minX: 28.2, maxX: 29.0, minZ: 3.75, maxZ: 4.55 },
  { minX: 37.6, maxX: 38.4, minZ: 3.75, maxZ: 4.55 },
  { minX: -21.4, maxX: -20.6, minZ: 8.6, maxZ: 9.4 },
  { minX: -21.4, maxX: -20.6, minZ: 15.6, maxZ: 16.4 },
  { minX: 28.1, maxX: 28.9, minZ: 8.6, maxZ: 9.4 },
  { minX: 28.1, maxX: 28.9, minZ: 15.6, maxZ: 16.4 },
  { minX: 28.1, maxX: 28.9, minZ: 35.6, maxZ: 36.4 },
  { minX: 28.1, maxX: 28.9, minZ: 47.6, maxZ: 48.4 },
  // Trees & Palm Trees Solid Trunks
  { minX: -10.4, maxX: -9.6, minZ: -14.4, maxZ: -13.6 },
  { minX: -2.4, maxX: -1.6, minZ: -18.4, maxZ: -17.6 },
  { minX: 7.6, maxX: 8.4, minZ: -16.4, maxZ: -15.6 },
  { minX: 21.6, maxX: 22.4, minZ: -18.4, maxZ: -17.6 },
  { minX: 37.6, maxX: 38.4, minZ: -16.4, maxZ: -15.6 },
  { minX: -10.4, maxX: -9.6, minZ: 14.8, maxZ: 15.6 },
  { minX: 3.6, maxX: 4.4, minZ: 14.8, maxZ: 15.6 },
  { minX: 13.6, maxX: 14.4, minZ: 14.8, maxZ: 15.6 },
  // Kebun Warga Raised Garden Beds Solid Frames
  { minX: -51.8, maxX: -44.2, minZ: 49.0, maxZ: 56.0 },
  { minX: -45.8, maxX: -38.2, minZ: 49.0, maxZ: 56.0 },
  { minX: -39.8, maxX: -32.2, minZ: 49.0, maxZ: 56.0 },
  { minX: -51.8, maxX: -44.2, minZ: 60.0, maxZ: 67.0 },
  { minX: -45.8, maxX: -38.2, minZ: 60.0, maxZ: 67.0 },
  { minX: -39.8, maxX: -32.2, minZ: 60.0, maxZ: 67.0 },
  // Empang Dock & Petuah Sign Board
  { minX: 19.8, maxX: 24.2, minZ: 61.3, maxZ: 66.7 },
  { minX: 20.8, maxX: 23.2, minZ: 33.6, maxZ: 34.4 },
];

export interface RoamingNpc {
  id: string;
  name: string;
  role: string;
  greeting: string;
  avatarIcon: string;
  avatarColor: string;
  model: CharacterModel;
  waypoints: { x: number; z: number; pauseSec?: number }[];
  waypointIndex: number;
  pos: THREE.Vector3;
  rotY: number;
  speed: number;
  pauseTimer: number;
  animOffset: number;
}

export interface GardenPest {
  id: string;
  name: string;
  type: 'belalang' | 'ulat' | 'kepik' | 'siput' | 'wereng';
  x: number;
  y: number;
  z: number;
  mesh: THREE.Group;
  plantName: string;
  isCleared: boolean;
  baseY: number;
  animOffset: number;
  speed: number;
}

export class VillageWorld {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;

  // Characters
  public player: CharacterModel;
  public pakRT: CharacterModel;
  public bas: CharacterModel;
  public senja: CharacterModel;
  public raim: CharacterModel;
  public anindya!: CharacterModel;
  public buTejo!: CharacterModel;
  public hana!: CharacterModel;
  public kunti: CharacterModel;
  public npcs: { id: string; name: string; model: CharacterModel; pos: THREE.Vector3 }[] = [];
  public leaderboardCanvasTexture!: THREE.CanvasTexture;

  // Environment lighting & device profiles
  public isSoftwareGl: boolean = false;
  public isMobileDevice: boolean = false;
  public currentQuality: GraphicsQuality = 'high';
  private qualityConfig: QualityConfig = QUALITY_PRESETS.high;
  public sunLight: THREE.DirectionalLight;
  public fillLight!: THREE.DirectionalLight;
  public ambientLight: THREE.AmbientLight;
  public moonLight: THREE.DirectionalLight;
  public hemiLight!: THREE.HemisphereLight;
  public villageGrassTexture?: THREE.CanvasTexture;
  public villageGrassBumpTexture?: THREE.CanvasTexture;
  private groundMatRef: THREE.MeshStandardMaterial | null = null;
  public roamingNpcs: RoamingNpc[] = [];
  private sunDiscGroup: THREE.Group | null = null;
  private sunCoreMat: THREE.MeshBasicMaterial | null = null;
  private sunHaloSprite: THREE.Sprite | null = null;
  private sunHaloTexture: THREE.CanvasTexture | null = null;
  private sunAuraSprite: THREE.Sprite | null = null;
  private sunAuraTexture: THREE.CanvasTexture | null = null;
  private moonMesh: THREE.Mesh | null = null;
  private cumulusCloudMesh: THREE.InstancedMesh | null = null;
  private cumulusCloudMat: THREE.ShaderMaterial | null = null;
  private cumulusFullCount: number = 0;
  private skyVeilMesh: THREE.Mesh | null = null;
  private skyVeilMat: THREE.ShaderMaterial | null = null;
  private cloudWindDrift: number = 0;
  private currentCloudWeatherScale: number = 0.65;
  private currentCloudVeilCoverage: number = 0.28;
  private currentStormFactor: number = 0.0;
  private lightPool: THREE.PointLight[] = [];
  public streetLights: {
    x: number;
    y: number;
    z: number;
    color: number;
    distance: number;
    decay: number;
    alwaysOn?: boolean;
    dayPointIntensity?: number;
    mesh?: THREE.Mesh;
    groundPool?: THREE.Mesh;
    nightPointIntensity?: number;
    nightEmissiveIntensity?: number;
  }[] = [];
  public nightMaterials: {
    material: THREE.MeshStandardMaterial;
    nightEmissiveIntensity: number;
    dayEmissiveIntensity?: number;
  }[] = [];

  public registerNightLamp(params: {
    x?: number;
    y?: number;
    z?: number;
    color?: number;
    distance?: number;
    decay?: number;
    alwaysOn?: boolean;
    dayPointIntensity?: number;
    pointLight?: THREE.PointLight;
    spotLight?: THREE.SpotLight;
    mesh?: THREE.Mesh;
    groundPool?: THREE.Mesh;
    nightPointIntensity?: number;
    nightSpotIntensity?: number;
    nightEmissiveIntensity?: number;
  }) {
    const px = params.x ?? (params.pointLight ? params.pointLight.position.x : 0);
    const py = params.y ?? (params.pointLight ? params.pointLight.position.y : 2.5);
    const pz = params.z ?? (params.pointLight ? params.pointLight.position.z : 0);
    this.streetLights.push({
      x: px,
      y: py,
      z: pz,
      color: params.color ?? (params.pointLight ? params.pointLight.color.getHex() : 0xFDE047),
      distance: params.distance ?? (params.pointLight ? params.pointLight.distance : 12),
      decay: params.decay ?? (params.pointLight ? params.pointLight.decay : 1.5),
      alwaysOn: params.alwaysOn ?? false,
      dayPointIntensity: params.dayPointIntensity ?? 0,
      mesh: params.mesh,
      groundPool: params.groundPool,
      nightPointIntensity: params.nightPointIntensity ?? (params.pointLight ? params.pointLight.intensity : 1.8),
      nightEmissiveIntensity: params.nightEmissiveIntensity ?? (params.mesh ? ((params.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity || 1.4) : 1.4),
    });
    if (params.mesh && (params.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity !== undefined) {
      (params.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
    }
  }

  public registerNightMaterial(material: THREE.MeshStandardMaterial, nightEmissiveIntensity: number, dayEmissiveIntensity: number = 0) {
    this.nightMaterials.push({ material, nightEmissiveIntensity, dayEmissiveIntensity });
    material.emissiveIntensity = dayEmissiveIntensity;
  }

  // Clouds, water, and garden pests
  private clouds: THREE.Group;
  private riverWaterMeshes: THREE.Mesh[] = [];
  private empangWaterMesh: THREE.Mesh | null = null;
  private trashMeshes: Map<string, THREE.Group> = new Map();
  private sapuSapuMeshes: Map<string, THREE.Group> = new Map();
  private gardenPests: Map<string, GardenPest> = new Map();
  public pestsClearedTotal: number = 0;
  public onPestCleared?: (pest: GardenPest, totalCleared: number) => void;
  private activePickupAnimations: { mesh: THREE.Object3D; startPos: THREE.Vector3; progress: number; duration: number; onComplete?: () => void }[] = [];

  // Dynamic River Water Flow & Particle Effects
  private riverWaterTexture: THREE.CanvasTexture | null = null;
  private waterFoamPoints: THREE.Points | null = null;
  private waterFoamPositions: Float32Array | null = null;
  private waterFoamSpeeds: Float32Array | null = null;
  private waterFoamOffsets: Float32Array | null = null;
  private waterRipplePool: { mesh: THREE.Mesh; scale: number; maxScale: number; speed: number; baseOpacity: number; active: boolean }[] = [];
  private nextRippleIndex: number = 0;
  private stairBaseRipples: { mesh: THREE.Mesh; scale: number; maxScale: number; speed: number; baseOpacity: number }[] = [];

  // Dynamic Footstep Water Splash System
  private waterStepSplashPoints: THREE.Points | null = null;
  private waterStepSplashPositions: Float32Array | null = null;
  private waterStepSplashVelocities: Float32Array | null = null;
  private waterStepSplashLifetimes: Float32Array | null = null;
  private waterStepSplashMaxLifetimes: Float32Array | null = null;
  private waterStepSplashIndex: number = 0;
  private lastWaterStepTime: number = 0;

  // Dynamic Environmental Weather System (Cerah, Berawan, Mendung, Hujan, Pasca Hujan)
  public currentWeather: WeatherType = 'cerah';
  private weatherTimer: number = 0;
  private weatherIntervalDuration: number = 75.0; // Random weather transition every ~75 seconds
  private rainPoints: THREE.Points | null = null;
  private rainPositions: Float32Array | null = null;
  private rainVelocities: Float32Array | null = null;
  public onWeatherChange?: (weather: WeatherType) => void;

  // Smooth gradual weather & lighting transitions
  private currentSkyColor: THREE.Color = new THREE.Color(0x60A5FA);
  private targetSkyColor: THREE.Color = new THREE.Color(0x60A5FA);
  private currentFogColor: THREE.Color = new THREE.Color(0x60A5FA);
  private targetFogColor: THREE.Color = new THREE.Color(0x60A5FA);
  private currentSunIntensity: number = 1.4;
  private targetSunIntensity: number = 1.4;
  private currentSunColor: THREE.Color = new THREE.Color(0xFFFFFF);
  private targetSunColor: THREE.Color = new THREE.Color(0xFFFFFF);
  private currentAmbientIntensity: number = 0.35;
  private targetAmbientIntensity: number = 0.35;
  private currentAmbientColor: THREE.Color = new THREE.Color(0xFFFFFF);
  private targetAmbientColor: THREE.Color = new THREE.Color(0xFFFFFF);
  private currentHemiSkyColor: THREE.Color = new THREE.Color(0xBAE6FD);
  private targetHemiSkyColor: THREE.Color = new THREE.Color(0xBAE6FD);
  private currentHemiGroundColor: THREE.Color = new THREE.Color(0x14532D);
  private targetHemiGroundColor: THREE.Color = new THREE.Color(0x14532D);
  private currentHemiIntensity: number = 0.35;
  private targetHemiIntensity: number = 0.35;
  private currentWindStrength: number = 1.0;
  private targetWindStrength: number = 1.0;
  private currentGroundWetness: number = 0.0;
  private targetGroundWetness: number = 0.0;
  private currentRainIntensity: number = 0.0;
  private targetRainIntensity: number = 0.0;
  private currentFillColor: THREE.Color = new THREE.Color(0x93C5FD);
  private targetFillColor: THREE.Color = new THREE.Color(0x93C5FD);
  private currentFillIntensity: number = 0.42;
  private targetFillIntensity: number = 0.42;
  private currentMoonIntensity: number = 0.0;
  private targetMoonIntensity: number = 0.0;
  private currentEnvIntensity: number = 0.65;
  private targetEnvIntensity: number = 0.65;
  private currentExposure: number = 1.04;
  private targetExposure: number = 1.04;
  private currentSunDir: THREE.Vector3 = new THREE.Vector3(0.3, 0.85, 0.35).normalize();

  // Living Foliage & Wind Shader Uniforms
  private foliageUniformsList: {
    uTime: { value: number };
    uWindStrength: { value: number };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
  }[] = [];
  private animatedTreeCanopies: { mesh: THREE.Object3D; baseRotX: number; baseRotZ: number; freq: number; phase: number; amp: number; worldX: number; worldZ: number; isFrond?: boolean }[] = [];
  private treeLodEntries: { x: number; z: number; detailNodes: THREE.Object3D[] }[] = [];
  private instancedFoliageBatches: { mesh: THREE.InstancedMesh; fullCount: number }[] = [];
  private particlePointsBatches: { points: THREE.Points; fullCount: number }[] = [];
  private lastShadowFollowX: number = -9999;
  private lastShadowFollowZ: number = -9999;
  private lastLodUpdateMs: number = 0;

  // Falling Dry Leaves Particle System
  private fallingLeavesPoints: THREE.Points | null = null;
  private fallingLeavesPositions: Float32Array | null = null;
  private fallingLeavesVelocities: Float32Array | null = null;
  private fallingLeavesPhases: Float32Array | null = null;

  // Living Creatures (Butterflies, Dragonflies, Birds)
  private butterflies: { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh; centerX: number; centerZ: number; radius: number; speed: number; phase: number }[] = [];
  private dragonflies: { group: THREE.Group; wings: THREE.Mesh[]; centerX: number; centerZ: number; speed: number; phase: number }[] = [];
  private flockOfBirds: { group: THREE.Group; leftWing: THREE.Mesh; rightWing: THREE.Mesh; offset: THREE.Vector3 }[] = [];
  private birdFlockRoot: THREE.Group | null = null;

  // River Mist & Wet Ground Puddle Decals
  private riverMistGroup: THREE.Group | null = null;
  private riverMistPlanes: { mesh: THREE.Mesh; speed: number; baseAlpha: number }[] = [];
  private groundPuddles: THREE.Mesh[] = [];
  private asphaltRoadMaterials: THREE.MeshStandardMaterial[] = [];

  // Atmospheric God Rays (Volumetric Sunbeams)
  private godRaysGroup: THREE.Group | null = null;
  private godRaysMeshes: THREE.Mesh[] = [];
  private godRayTexture: THREE.CanvasTexture | null = null;
  private currentGodRaysOpacity: number = 0;
  private targetGodRaysOpacity: number = 0;

  // Cached procedural textures & tree asset library
  private riverBedTexture: THREE.CanvasTexture | null = null;
  private terracottaRoofTexture: THREE.CanvasTexture | null = null;
  private teakWoodGrainTexture: THREE.CanvasTexture | null = null;
  private plasterWallTexture: THREE.CanvasTexture | null = null;
  private stoneMasonryTexture: THREE.CanvasTexture | null = null;
  private watermelonRindTexture: THREE.CanvasTexture | null = null;
  private floraGeoCache: Map<string, THREE.BufferGeometry> = new Map();
  private treeAssets?: {
    barkTex: THREE.CanvasTexture;
    barkBump: THREE.CanvasTexture;
    barkMat: THREE.MeshStandardMaterial;
    darkBarkMat: THREE.MeshStandardMaterial;
    palmBarkTex: THREE.CanvasTexture;
    palmBarkBump: THREE.CanvasTexture;
    palmBarkMat: THREE.MeshStandardMaterial;
    leafAlphaTex: THREE.CanvasTexture;
    needleAlphaTex: THREE.CanvasTexture;
    palmFrondTex: THREE.CanvasTexture;
    palmFrondMat: THREE.MeshStandardMaterial;
    palmCrownMat: THREE.MeshStandardMaterial;
    coconutGreenMat: THREE.MeshStandardMaterial;
    coconutBrownMat: THREE.MeshStandardMaterial;
    canopySurfaceTex: THREE.CanvasTexture;
    canopySurfaceBump: THREE.CanvasTexture;
    hardwoodTrunkGeos: { geo: THREE.BufferGeometry; topOffset: THREE.Vector3 }[];
    pineTrunkGeo: THREE.BufferGeometry;
    rootButtressGeo: THREE.CylinderGeometry;
    branchGeo: THREE.CylinderGeometry;
    twigGeo: THREE.CylinderGeometry;
    aerialRootGeo: THREE.CylinderGeometry;
    organicClusterGeos: THREE.BufferGeometry[];
    leafCardGeo: THREE.BufferGeometry;
    pineLayerConeGeos: THREE.BufferGeometry[];
    pineSprigCardGeo: THREE.BufferGeometry;
    palmTrunkVariants: { geo: THREE.BufferGeometry; topOffset: THREE.Vector3 }[];
    palmFrondGeo: THREE.BufferGeometry;
    coconutGeo: THREE.SphereGeometry;
    crownShaftGeo: THREE.CylinderGeometry;
    petalScatterGeo: THREE.CircleGeometry;
    broadleafMatCache: Map<number, { coreMat: THREE.MeshStandardMaterial; midMat: THREE.MeshStandardMaterial; topMat: THREE.MeshStandardMaterial; cardMat: THREE.MeshStandardMaterial }>;
    pineMatCache: Map<number, { coreMat: THREE.MeshStandardMaterial; midMat: THREE.MeshStandardMaterial; cardMat: THREE.MeshStandardMaterial }>;
    flowerMatCache: Map<number, { leafCoreMat: THREE.MeshStandardMaterial; flowerCoreMat: THREE.MeshStandardMaterial; flowerTopMat: THREE.MeshStandardMaterial; flowerCardMat: THREE.MeshStandardMaterial; petalDiscMat: THREE.MeshStandardMaterial }>;
  };

  // Ambient Environmental Particles (Floating Sakura/Rose Petals, Sunlit Pollen Motes & Night Fireflies)
  private ambientPollenPoints: THREE.Points | null = null;
  private ambientPollenPositions: Float32Array | null = null;
  private ambientPollenColors: Float32Array | null = null;
  private ambientPollenSpeeds: Float32Array | null = null;
  private ambientPollenOffsets: Float32Array | null = null;
  private ambientPollenTypes: Uint8Array | null = null;

  // Dialogue focus tracking
  public isDialogFocus: boolean = false;
  public dialogTargetPos: THREE.Vector3 = new THREE.Vector3();

  // Mission Guide Trail & Destination Beacon
  private guideTrailGroup: THREE.Group = new THREE.Group();
  private guideTarget: { x: number; z: number; label?: string } | null = null;
  private guideDots: { mesh: THREE.Mesh; baseScale: number; offset: number }[] = [];
  private destinationBeacon: THREE.Group = new THREE.Group();
  private beaconRings: THREE.Mesh[] = [];

  // Player position & control (Sal starts on the front yard path facing the street)
  public playerPosition: THREE.Vector3 = new THREE.Vector3(WORLD_LOCATIONS.RUMAH_SAL.x, 0, WORLD_LOCATIONS.RUMAH_SAL.z + 8.5);
  public playerRotationY: number = 0;
  public targetPlayerRotationY: number = 0;
  public playerVelocity: THREE.Vector2 = new THREE.Vector2(0, 0);
  public currentSpeedRatio: number = 0;
  public isMoving: boolean = false;
  public isRunning: boolean = false;
  public isFishing: boolean = false;
  public isCleaning: boolean = false;
  public isJumping: boolean = false;
  public currentWudhuStep: number = 0;

  // Camera Orbit & Perspective (First-Person vs Third-Person)
  public isFirstPerson: boolean = true; // Default: Sudut Pandang Orang Pertama (First-Person)
  public cameraYaw: number = 0;
  public cameraPitch: number = 0.15;
  public cameraDistance: number = 5.5;
  private currentLookTarget: THREE.Vector3 = new THREE.Vector3(0, 1.2, 0);
  private isCameraInitialized: boolean = false;

  public setFirstPerson(enabled: boolean) {
    this.isFirstPerson = enabled;
    if (this.player && this.player.root) {
      this.player.root.visible = !enabled;
    }
  }

  public togglePerspective(): boolean {
    this.setFirstPerson(!this.isFirstPerson);
    return this.isFirstPerson;
  }

  public setQuality(quality: GraphicsQuality = 'high') {
    const resolved: GraphicsQuality = this.isSoftwareGl && (quality === 'high' || quality === 'ultra')
      ? 'medium'
      : quality;
    this.currentQuality = resolved;
    const cfg = QUALITY_PRESETS[resolved];
    this.qualityConfig = cfg;

    // 1. DPR & Renderer Shadows
    const dpr = Math.min(window.devicePixelRatio || 1, cfg.maxDpr);
    this.renderer.setPixelRatio(dpr);
    this.renderer.shadowMap.enabled = cfg.shadows && !this.isSoftwareGl;
    this.renderer.shadowMap.type = cfg.shadowSoft && !this.isMobileDevice
      ? THREE.PCFSoftShadowMap
      : THREE.PCFShadowMap;

    // 2. Directional Sun Shadow Camera Bounds & Resolution
    const enableShadows = cfg.shadows && !this.isSoftwareGl;
    this.sunLight.castShadow = enableShadows;
    if (enableShadows) {
      if (this.sunLight.shadow.mapSize.width !== cfg.shadowMapSize) {
        this.sunLight.shadow.mapSize.width = cfg.shadowMapSize;
        this.sunLight.shadow.mapSize.height = cfg.shadowMapSize;
        if (this.sunLight.shadow.map) {
          this.sunLight.shadow.map.dispose();
          this.sunLight.shadow.map = null;
        }
      }
      this.sunLight.shadow.camera.left = -cfg.shadowBounds;
      this.sunLight.shadow.camera.right = cfg.shadowBounds;
      this.sunLight.shadow.camera.top = cfg.shadowBounds;
      this.sunLight.shadow.camera.bottom = -cfg.shadowBounds;
      this.sunLight.shadow.camera.updateProjectionMatrix();
    }

    // 3. Camera Far Plane & Fog Density
    this.camera.far = cfg.cameraFar;
    this.camera.updateProjectionMatrix();
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.density = cfg.fogDensity;
    }

    // 4. Instanced Foliage Count Scaling (Zero Geometry Rebuild!)
    for (const batch of this.instancedFoliageBatches) {
      batch.mesh.count = Math.max(1, Math.round(batch.fullCount * cfg.foliageRatio));
    }

    // 5. Particle Draw Range Scaling & Realistic Cloud Count/Detail Scaling
    for (const pBatch of this.particlePointsBatches) {
      pBatch.points.geometry.setDrawRange(0, Math.max(1, Math.round(pBatch.fullCount * cfg.particleRatio)));
    }
    if (this.cumulusCloudMesh && this.cumulusFullCount > 0) {
      this.cumulusCloudMesh.count = Math.max(12, Math.round(this.cumulusFullCount * cfg.cloudRatio));
    }
    if (this.skyVeilMat && this.skyVeilMat.uniforms.uHighDetail) {
      this.skyVeilMat.uniforms.uHighDetail.value = cfg.cloudHighDetail ? 1.0 : 0.0;
    }

    // 6. Ground Bump Relief & Atmospheric FX
    if (this.groundMatRef) {
      this.groundMatRef.bumpMap = cfg.enableBump ? (this.villageGrassBumpTexture || null) : null;
      this.groundMatRef.needsUpdate = true;
    }
    if (!cfg.enableAtmosphereFX) {
      if (this.godRaysGroup) this.godRaysGroup.visible = false;
      if (this.riverMistGroup) this.riverMistGroup.visible = false;
      for (const p of this.groundPuddles) p.visible = false;
    } else if (this.riverMistGroup) {
      this.riverMistGroup.visible = true;
    }

    // 7. Reset light pool beyond budget
    for (let i = cfg.pooledLights; i < this.lightPool.length; i++) {
      this.lightPool[i].intensity = 0;
    }
    this.lastLodUpdateMs = 0;
  }

  // Ustadz & Tempat Wudhu references
  public ustadz!: CharacterModel;
  public wudhuWaterStreams: THREE.Mesh[] = [];
  public wudhuHandles: THREE.Mesh[] = [];
  public isWudhuWaterFlowing: boolean = false;

  // Rotate camera smoothly from mouse delta, touch drag, or keyboard keys (full 360 yaw and wide vertical pitch)
  public rotateCameraBy(deltaX: number, deltaY: number) {
    const clampedX = Math.max(-50, Math.min(50, deltaX));
    const clampedY = Math.max(-50, Math.min(50, deltaY));
    this.cameraYaw -= clampedX * 0.0032;
    // Wide pitch freedom: from -1.35 (~ -77° steep looking up at Colossal Titan / sky) to +1.35 (~ +77° steep top-down bird's-eye view looking down at ground / river)
    this.cameraPitch = Math.max(-1.35, Math.min(1.35, this.cameraPitch + clampedY * 0.0032));
  }

  // Smooth zoom in/out with mouse scroll wheel or pinch
  public zoomCamera(delta: number) {
    this.cameraDistance = Math.max(2.2, Math.min(14.0, this.cameraDistance + delta));
  }

  // Calculate terrain, bridge, river water, and dock elevations so player can wade/jump into the river
  public getElevationAt(x: number, z: number, currentY: number = 0): number {
    // 0. Mushola Al-Barokah Raised Floor (y = 0.22)
    if (x <= -39.0 && x >= -55.0 && z >= -5.8 && z <= 5.8) {
      return 0.22;
    }

    // 0b. Tempat Wudhu Platform (y = 0.12)
    if (x <= -41.0 && x >= -48.0 && z <= -6.5 && z >= -12.0) {
      return 0.12;
    }

    // 0c. Pos Pengetahuan Timber Deck Platform (y = 0.32)
    if (x >= -4.4 && x <= 0.4 && z >= 9.9 && z <= 14.1) {
      return 0.32;
    }

    // 1. Jembatan 1 (Sisi Kiri Sungai: x in [-27.8, -22.2], z in [17.8, 32.2])
    const onBridge1Coords = x >= -27.8 && x <= -22.2 && z >= 17.8 && z <= 32.2;
    if (onBridge1Coords && currentY >= -0.15) {
      if (z < 20.0) {
        return ((z - 17.8) / 2.2) * 0.42;
      } else if (z > 30.0) {
        return ((32.2 - z) / 2.2) * 0.42;
      }
      return 0.42;
    }

    // 2. Jembatan 2 (Sisi Kanan Sungai: x in [22.2, 27.8], z in [17.8, 32.2])
    const onBridge2Coords = x >= 22.2 && x <= 27.8 && z >= 17.8 && z <= 32.2;
    if (onBridge2Coords && currentY >= -0.15) {
      if (z < 20.0) {
        return ((z - 17.8) / 2.2) * 0.42;
      } else if (z > 30.0) {
        return ((32.2 - z) / 2.2) * 0.42;
      }
      return 0.42;
    }

    // 3. Tangga Menuju Sungai (River Access Stairs - Tepat 2 Tangga Akses di Sisi Utara Tepi Jalan Desa: X = -13 & X = 13)
    const isAtRiverStairsX = (Math.abs(x - (-13.0)) <= 2.2) || (Math.abs(x - 13.0) <= 2.2);
    if (isAtRiverStairsX) {
      // Tangga Akses Sisi Utara Tepi Jalan Desa (z in [18.8, 22.4], descending smoothly from 0.0 to -0.30)
      if (z >= 18.8 && z <= 22.4) {
        const t = (z - 18.8) / 3.6;
        return -0.30 * Math.min(1, Math.max(0, t));
      }
    }

    // 4. Sungai Utama (River Water Wading Level: -0.30m, water reaches player's legs)
    if (z >= 18.5 && z <= 31.5) {
      // Smooth natural slope entering/exiting river from north bank (z 18.5 to 20.0)
      if (z < 20.0) {
        const t = (z - 18.5) / 1.5;
        return -0.30 * t;
      }
      // Smooth natural slope entering/exiting river from south bank (z 30.0 to 31.5)
      if (z > 30.0) {
        const t = (31.5 - z) / 1.5;
        return -0.30 * t;
      }
      // Inside river water channel
      return -0.30;
    }

    // 5. Dermaga Pinggir Empang (x in [19.5, 24.5], z in [59.5, 65.0])
    if (x >= 19.5 && x <= 24.5 && z >= 59.5 && z <= 65.0) {
      return 0.28;
    }

    // Standard ground level
    return 0.0;
  }

  // Character tools and Mushaf state
  public isHoldingQuran: boolean = false;
  public onQuranExitBlocked?: () => void;
  private lastQuranBlockTime: number = 0;

  // Trigger callback when Sal tries to leave the masjid while holding the Quran
  public triggerQuranExitBlock() {
    const now = Date.now();
    if (now - this.lastQuranBlockTime > 2200) {
      this.lastQuranBlockTime = now;
      if (this.onQuranExitBlocked) {
        this.onQuranExitBlocked();
      }
    }
  }

  // Prevent Sal from clipping inside houses, while making river tanggul tembok completely solid
  public resolveCollision(x: number, z: number): { x: number; z: number } {
    // Note: Embankment barrier and bridge railing locks are intentionally removed
    // so Sal can jump off bridge decks or dive straight into the river to clean trash!

    for (let i = 0; i < STATIC_COLLISION_BOXES.length; i++) {
      const b = STATIC_COLLISION_BOXES[i];
      if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
        // Push out to the closest edge
        const dLeft = Math.abs(x - b.minX);
        const dRight = Math.abs(x - b.maxX);
        const dTop = Math.abs(z - b.minZ);
        const dBottom = Math.abs(z - b.maxZ);
        const minD = Math.min(dLeft, dRight, dTop, dBottom);
        if (minD === dLeft) x = b.minX - 0.1;
        else if (minD === dRight) x = b.maxX + 0.1;
        else if (minD === dTop) z = b.minZ - 0.1;
        else if (minD === dBottom) z = b.maxZ + 0.1;
      }
    }

    // Mushola Al-Barokah Strict Dual-Layer Perimeter Containment (Pagar Solid)
    // Area dalam kompleks mushola: x in [-56.0, -36.0], z in [-12.5, 12.5]
    if (x <= -35.8 && x >= -56.2 && z >= -12.7 && z <= 12.7) {
      if (x < -55.6) x = -55.6; // Pagar Belakang Barat
      if (z < -12.1) z = -12.1; // Pagar Utara
      if (z > 12.1) z = 12.1;   // Pagar Selatan
      // Hanya bisa keluar kompleks lewat gerbang utama timur (z: -2.8 sampai 2.8)
      if (x > -36.0 && (z < -2.8 || z > 2.8)) {
        x = -36.0;
      }

      // Mushaf Al-Qur'an Restriction: "mushaf harus di kembalikan ke masjid sebelum keluar dari masjid"
      if (this.isHoldingQuran) {
        // 1. Pintu Depan Bangunan Masjid (x = -43.8): Mencegah melangkah keluar pintu
        if (x > -44.1 && x < -41.5 && z >= -2.0 && z <= 2.0) {
          x = -44.2;
          this.triggerQuranExitBlock();
        }
        // 2. Gerbang Pagar Luar Kompleks Masjid (x = -36.0): Mencegah keluar kompleks
        if (x > -36.3 && z >= -3.2 && z <= 3.2) {
          x = -36.5;
          this.triggerQuranExitBlock();
        }
      }
    } else {
      // Area luar kompleks mushola: Mencegah tembus pagar samping/depan tanpa lewat gerbang
      if (x <= -35.8 && x >= -36.8 && (z < -2.8 || z > 2.8) && z >= -12.8 && z <= 12.8) {
        x = -35.6;
      }
      if (x <= -35.8 && x >= -56.5 && z >= -13.0 && z <= -12.2) {
        z = -13.1;
      }
      if (x <= -35.8 && x >= -56.5 && z >= 12.2 && z <= 13.0) {
        z = 13.1;
      }
      if (x <= -55.8 && x >= -56.8 && z >= -13.0 && z <= 13.0) {
        x = -56.9;
      }
    }

    // Taman Senja Strict Dual-Layer Perimeter Containment (Mencegah tembus pagar dari dalam maupun luar)
    // Area dalam taman: x in [46.6, 77.4], z in [-13.4, 13.4]
    if (x >= 46.5 && x <= 77.5 && z >= -13.5 && z <= 13.5) {
      if (x > 77.2) x = 77.2; // Dinding Timur
      if (z < -13.2) z = -13.2; // Dinding Utara
      if (z > 13.2) z = 13.2; // Dinding Selatan
      // Hanya bisa keluar taman lewat gerbang utama barat (z: -1.9 sampai 1.9)
      if (x < 46.6 && (z < -1.9 || z > 1.9)) {
        x = 46.6;
      }
    } else {
      // Area luar taman: Mencegah masuk dari samping atau tembus pagar tanpa lewat gerbang
      if (x >= 45.2 && x <= 46.6 && (z < -1.9 || z > 1.9) && z >= -14.6 && z <= 14.6) {
        x = 45.1;
      }
      if (x >= 45.2 && x <= 78.8 && z >= -14.8 && z <= -13.2) {
        z = -14.9;
      }
      if (x >= 45.2 && x <= 78.8 && z >= 13.2 && z <= 14.8) {
        z = 14.9;
      }
      if (x >= 77.2 && x <= 79.0 && z >= -14.8 && z <= 14.8) {
        x = 79.1;
      }
    }

    // Central Fountain collision (center x: 62, z: 0, radius 2.15)
    const distToFountain = Math.hypot(x - 62, z - 0);
    if (distToFountain < 2.15) {
      const angle = Math.atan2(z, x - 62);
      x = 62 + Math.cos(angle) * 2.18;
      z = Math.sin(angle) * 2.18;
    }

    // Senja Character collision (prevent walking through Senja - tidak tembus karakter)
    const senjaPos = WORLD_LOCATIONS.TAMAN_SENJA;
    const distToSenjaChar = Math.hypot(x - senjaPos.x, z - senjaPos.z);
    if (distToSenjaChar < 0.85) {
      const angle = Math.atan2(z - senjaPos.z, x - senjaPos.x);
      x = senjaPos.x + Math.cos(angle) * 0.88;
      z = senjaPos.z + Math.sin(angle) * 0.88;
    }

    // Pak RT Character collision (prevent walking through Pak RT)
    const pakRtPos = { x: WORLD_LOCATIONS.RUMAH_PAK_RT.x, z: WORLD_LOCATIONS.RUMAH_PAK_RT.z + 4.8 };
    const distToPakRtChar = Math.hypot(x - pakRtPos.x, z - pakRtPos.z);
    if (distToPakRtChar < 0.85) {
      const angle = Math.atan2(z - pakRtPos.z, x - pakRtPos.x);
      x = pakRtPos.x + Math.cos(angle) * 0.88;
      z = pakRtPos.z + Math.sin(angle) * 0.88;
    }

    // Bas Character collision
    const basPos = WORLD_LOCATIONS.EMPANG_DOCK;
    const distToBasChar = Math.hypot(x - basPos.x, z - basPos.z);
    if (distToBasChar < 0.85) {
      const angle = Math.atan2(z - basPos.z, x - basPos.x);
      x = basPos.x + Math.cos(angle) * 0.88;
      z = basPos.z + Math.sin(angle) * 0.88;
    }

    // Anindya Character collision
    const anindyaPos = WORLD_LOCATIONS.ANINDYA;
    const distToAnindyaChar = Math.hypot(x - anindyaPos.x, z - anindyaPos.z);
    if (distToAnindyaChar < 0.85) {
      const angle = Math.atan2(z - anindyaPos.z, x - anindyaPos.x);
      x = anindyaPos.x + Math.cos(angle) * 0.88;
      z = anindyaPos.z + Math.sin(angle) * 0.88;
    }

    // Park Benches in Taman Senja
    if (x >= 56.8 && x <= 59.2 && z >= -3.3 && z <= -2.3) {
      if (z > -2.8) z = -2.25;
      else z = -3.35;
    }
    if (x >= 64.8 && x <= 67.2 && z >= 2.3 && z <= 3.3) {
      if (z < 2.8) z = 2.25;
      else z = 3.35;
    }

    // Kebun Warga Perimeter Fence Solid Containment Clamp
    // Area Kebun: x in [-56.0, -28.0], z in [46.0, 70.0]
    if (x >= -56.2 && x <= -27.8 && z >= 45.8 && z <= 70.2) {
      if (x < -55.2) x = -55.2; // Pagar Barat
      if (x > -28.8) x = -28.8; // Pagar Timur
      if (z > 69.2) z = 69.2;   // Pagar Selatan
      // Pagar Utara: Hanya boleh lewat Gerbang Masuk di x in [-43.8, -40.2]
      if (z < 46.8 && (x < -43.8 || x > -40.2)) {
        z = 46.8;
      }
    }


    // Wandering Villagers soft collision (prevent walking straight through moving warga)
    for (const npc of this.roamingNpcs) {
      const dx = x - npc.pos.x;
      const dz = z - npc.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.82 && dist > 0.001) {
        x = npc.pos.x + (dx / dist) * 0.85;
        z = npc.pos.z + (dz / dist) * 0.85;
      }
    }

    // Absolute Solid Boundary Clamp for the Towering Perimeter Fortress Walls (Wall Maria) & Water Tunnels
    if (x < -70.4) x = -70.4;
    if (x > 86.4) x = 86.4;
    if (z < -24.6) z = -24.6;
    if (z > 98.6) z = 98.6;

    return { x, z };
  }

  private clock: THREE.Clock = new THREE.Clock();

  constructor(canvas: HTMLCanvasElement) {
    // Detect software WebGL (SwiftShader, llvmpipe, softpipe, etc.)
    this.isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    // Detect mobile touch devices for responsive performance scaling
    this.isMobileDevice = typeof window !== 'undefined' && (
      'ontouchstart' in window ||
      (typeof navigator !== 'undefined' && (navigator.maxTouchPoints > 0 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)))
    );

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);
    this.scene.fog = new THREE.FogExp2(0x87CEEB, 0.012);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
    this.camera.position.set(0, 4, 10);

    // Optimized WebGLRenderer compatible with ALL devices
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;

    // Generate zero-dependency procedural environment reflections for realistic water sheen and specular highlights
    try {
      const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environmentIntensity = 0.65;
      pmremGenerator.dispose();
    } catch {
      // Fallback
    }

    // Adaptive pixel ratio:
    // Cap at 1.5 on mobile/tablets to prevent overheating and frame drops on 3x/4x retina screens
    // Cap at 1.0 on software WebGL, and up to 2.0 on desktop GPU
    const maxDpr = this.isMobileDevice ? 1.5 : (this.isSoftwareGl ? 1.0 : 2.0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

    // Dynamic shadows tailored per device profile
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = this.isMobileDevice ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

    // Ambient & Hemisphere lighting for rich, balanced lighting across day and night
    this.ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.30);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xBAE6FD, 0x1E3A1E, 0.42);
    this.scene.add(this.hemiLight);

    // Sunlight shadow resolution (1024 on mobile/software GL, 2048 on desktop GPU)
    const shadowMapSize = (this.isMobileDevice || this.isSoftwareGl) ? 1024 : 2048;
    this.sunLight = new THREE.DirectionalLight(0xFFF7ED, 1.35);
    this.sunLight.position.set(20, 80, 25);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = shadowMapSize;
    this.sunLight.shadow.mapSize.height = shadowMapSize;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 190;
    this.sunLight.shadow.camera.left = -65;
    this.sunLight.shadow.camera.right = 65;
    this.sunLight.shadow.camera.top = 65;
    this.sunLight.shadow.camera.bottom = -65;
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.025;
    this.sunLight.shadow.radius = 2.6; // Soft atmospheric shadows
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Cool Atmospheric Fill / Rim Light opposite the sun to give shaded facades rich depth
    this.fillLight = new THREE.DirectionalLight(0x93C5FD, 0.42);
    this.fillLight.position.set(-45, 32, -25);
    this.fillLight.castShadow = false;
    this.scene.add(this.fillLight);
    this.scene.add(this.fillLight.target);

    this.moonLight = new THREE.DirectionalLight(0x818CF8, 0);
    this.moonLight.position.set(-40, 60, -30);
    this.scene.add(this.moonLight);

    // Fixed-size Pooled PointLights (Max 3 active dynamic local lights — zero shader recompiles!)
    for (let i = 0; i < 3; i++) {
      const pLight = new THREE.PointLight(0xFDE047, 0, 14, 1.5);
      pLight.position.set(0, -100, 0);
      pLight.castShadow = false;
      this.scene.add(pLight);
      this.lightPool.push(pLight);
    }

    this.initCelestialBodies();

    // Clouds
    this.clouds = new THREE.Group();
    this.scene.add(this.clouds);
    this.buildSkyClouds();

    // Build World Geometry
    this.buildTerrainAndRoads();
    this.buildRiversAndEmpang();
    this.buildVillageBuildings();
    this.buildStreetLamps();
    this.buildMusholaAndWudhu();
    this.buildFloraAndNature();
    this.buildEmpangArea();
    this.buildTamanSenja();
    this.buildKebunKomunitasArea();
    this.buildWorldPerimeterAndWaterTunnels();
    this.buildPosPengetahuanAndLeaderboard();
    this.buildAuthenticVillageDetails();

    // Mission Guide Trail & Destination Beacon
    this.scene.add(this.guideTrailGroup);
    this.initDestinationBeacon();

    // Characters
    this.player = createRobloxCharacter('sal');
    this.player.root.position.copy(this.playerPosition);
    this.player.setHeldTool('scoop');
    this.scene.add(this.player.root);

    this.pakRT = createRobloxCharacter('pak_rt');
    // Stand in front of house on the terrace porch, elevated & facing front yard / road
    this.pakRT.root.position.set(WORLD_LOCATIONS.RUMAH_PAK_RT.x, 0.16, WORLD_LOCATIONS.RUMAH_PAK_RT.z + 4.8);
    this.pakRT.root.rotation.y = 0; // Face forward
    this.pakRT.setHeldTool('clipboard');
    this.scene.add(this.pakRT.root);
    this.npcs.push({
      id: 'pak_rt',
      name: 'Pak RT (Ketua Lingkungan)',
      model: this.pakRT,
      pos: this.pakRT.root.position,
    });

    this.bas = createRobloxCharacter('bas');
    this.bas.root.position.set(WORLD_LOCATIONS.EMPANG_DOCK.x + 1.2, 0.4, WORLD_LOCATIONS.EMPANG_DOCK.z);
    this.bas.root.rotation.y = Math.PI; // Facing south into the empang water
    this.bas.setHeldTool('rod', '#06B6D4'); // Modern carbon-fiber rod with cyan finish
    this.scene.add(this.bas.root);
    this.npcs.push({
      id: 'bas',
      name: 'Bas (Sahabat Mancing Modern)',
      model: this.bas,
      pos: this.bas.root.position,
    });

    // Bas's Modern Angler Gear on the Dock (Tackle Box, Yeti Cooler, & Soda Can)
    const basGear = new THREE.Group();
    basGear.position.set(WORLD_LOCATIONS.EMPANG_DOCK.x + 0.35, 0.28, WORLD_LOCATIONS.EMPANG_DOCK.z - 0.25);

    // 1. Modern Multi-Tier Tackle Box (Matte Charcoal with Cyan Latches)
    const tbMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.6 });
    const tbCyanMat = new THREE.MeshStandardMaterial({ color: 0x06B6D4, roughness: 0.4 });
    const tbBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.32), tbMat);
    tbBody.position.y = 0.13;
    tbBody.castShadow = true;

    const tbLatchL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.02), tbCyanMat);
    tbLatchL.position.set(-0.14, 0.16, 0.165);
    const tbLatchR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.02), tbCyanMat);
    tbLatchR.position.set(0.14, 0.16, 0.165);

    const tbHandle = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.04, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x09090B, roughness: 0.5 })
    );
    tbHandle.position.set(0, 0.28, 0);
    basGear.add(tbBody, tbLatchL, tbLatchR, tbHandle);

    // 2. Modern High-End Rotomolded Cooler Box (Icebox in Electric Teal with Cold Drink Can)
    const coolerMat = new THREE.MeshStandardMaterial({ color: 0x0D9488, roughness: 0.4 });
    const coolerBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.38), coolerMat);
    coolerBody.position.set(-0.55, 0.17, 0.05);
    coolerBody.castShadow = true;

    const lidMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 });
    const coolerLid = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.4), lidMat);
    coolerLid.position.set(-0.55, 0.37, 0.05);

    const canMat = new THREE.MeshStandardMaterial({ color: 0xEA580C, metalness: 0.85, roughness: 0.2 });
    const drinkCan = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.13, 12), canMat);
    drinkCan.position.set(-0.52, 0.46, 0.05);
    drinkCan.castShadow = true;

    basGear.add(coolerBody, coolerLid, drinkCan);
    this.scene.add(basGear);

    // Ustadz Mansur (Imam Mushola Al-Barokah di dalam mushola)
    this.ustadz = createRobloxCharacter('ustadz');
    this.ustadz.root.position.set(WORLD_LOCATIONS.USTADZ.x, 0.23, WORLD_LOCATIONS.USTADZ.z);
    this.ustadz.root.rotation.y = Math.PI / 2; // Menghadap ke arah timur (arah jemaah/pintu masuk)
    this.scene.add(this.ustadz.root);
    this.npcs.push({
      id: 'ustadz',
      name: 'Ustadz Mansur (Imam Mushola)',
      model: this.ustadz,
      pos: this.ustadz.root.position,
    });

    // Kunti Easter Egg (in deep woods along path to Empang)
    this.kunti = createRobloxCharacter('kunti');
    this.kunti.root.position.set(WORLD_LOCATIONS.KUNTI_FOREST.x, 1.2, WORLD_LOCATIONS.KUNTI_FOREST.z);
    this.kunti.root.visible = false; // only visible at night!
    this.scene.add(this.kunti.root);

    // Bu Tejo NPC - Pemilik Warteg Bahari (Berdiri di Belakang Konter Melayani Pembeli)
    this.buTejo = createRobloxCharacter('bu_tejo');
    // Elevated on platform directly at the serving window so she is clearly visible to customers
    this.buTejo.root.position.set(WORLD_LOCATIONS.WARUNG_BU_TEJO.x + 0.50, 0.28, WORLD_LOCATIONS.WARUNG_BU_TEJO.z + 1.55);
    this.buTejo.root.rotation.y = 0; // Menghadap ke depan (ke arah konter & pembeli)
    this.buTejo.setHeldTool('ladle'); // Memegang entong nasi kayu
    this.scene.add(this.buTejo.root);
    this.npcs.push({
      id: 'bu_tejo',
      name: 'Bu Tejo (Pemilik Warteg Bahari)',
      model: this.buTejo,
      pos: this.buTejo.root.position,
    });

    // Mbak Hana NPC - Pemilik Toko Bunga Mekar Asri (Berdiri di Belakang Konter Melayani Pembeli)
    this.hana = createRobloxCharacter('hana');
    // Elevated on platform directly at the serving window so she is clearly visible to customers
    this.hana.root.position.set(WORLD_LOCATIONS.TOKO_BUNGA.x, 0.28, WORLD_LOCATIONS.TOKO_BUNGA.z + 1.55);
    this.hana.root.rotation.y = 0; // Menghadap ke depan (ke arah konter & pembeli)
    this.scene.add(this.hana.root);
    this.npcs.push({
      id: 'hana',
      name: 'Mbak Hana (Florist Toko Bunga)',
      model: this.hana,
      pos: this.hana.root.position,
    });

    // Raim (Anak Nongkrong Santai Bermain Gitar di Saung / Gazebo Pos Ronda)
    this.raim = createRobloxCharacter('raim');
    // Duduk di bibir depan platform saung pos ronda menghadap ke utara (arah jalan desa)
    this.raim.root.position.set(WORLD_LOCATIONS.POS_RONDA.x - 0.2, 0.41, WORLD_LOCATIONS.POS_RONDA.z - 1.15);
    this.raim.root.rotation.y = Math.PI; // Menghadap ke arah jalan utama desa (Utara)
    this.scene.add(this.raim.root);
    this.npcs.push({
      id: 'raim',
      name: 'Raim (Musisi Saung)',
      model: this.raim,
      pos: this.raim.root.position,
    });

    // Senja (Gadis Cantik di Taman Saja)
    this.senja = createRobloxCharacter('senja');
    this.senja.root.position.set(WORLD_LOCATIONS.TAMAN_SENJA.x, 0, WORLD_LOCATIONS.TAMAN_SENJA.z);
    this.senja.root.rotation.y = -Math.PI / 2; // Facing west towards the single park promenade path entrance
    this.scene.add(this.senja.root);
    this.npcs.push({
      id: 'senja',
      name: 'Senja',
      model: this.senja,
      pos: this.senja.root.position,
    });

    // Anindya (Penguji Pengetahuan Alam di Pos Pengetahuan)
    this.anindya = createRobloxCharacter('anindya');
    // Berdiri/duduk di sisi selatan meja pos pengetahuan menghadap ke utara (arah pengunjung / jalan desa)
    this.anindya.root.position.set(WORLD_LOCATIONS.ANINDYA.x, 0.32, WORLD_LOCATIONS.ANINDYA.z + 0.65);
    this.anindya.root.rotation.y = Math.PI; // Menghadap ke utara (ke arah jalan & pengunjung)
    this.anindya.setHeldTool('clipboard');
    this.scene.add(this.anindya.root);
    this.npcs.push({
      id: 'anindya',
      name: 'Anindya (Penguji Pengetahuan Alam)',
      model: this.anindya,
      pos: this.anindya.root.position,
    });

    // Realistic Environment & Dynamic Nature Systems
    this.initFallingLeaves();
    this.initEnvironmentalCreatures();
    this.initRiverMist();
    this.initGroundPuddles();
    this.initGodRays();
    this.buildTallGrassAndIlalang();
    this.initRoamingNpcs();

    // Apply initial device-appropriate quality preset after all foliage/particles exist
    const defaultQuality: GraphicsQuality = this.isSoftwareGl ? 'low' : (this.isMobileDevice ? 'medium' : 'high');
    this.setQuality(defaultQuality);

    // Pre-warm shaders AFTER the entire world & light pool are built so zero mid-game shader stalls occur
    if (!this.isSoftwareGl) {
      try {
        this.renderer.compile(this.scene, this.camera);
      } catch {
        // Fallback
      }
    }

    window.addEventListener('resize', this.onResize);
  }

  private onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    const dpr = Math.min(window.devicePixelRatio || 1, this.qualityConfig.maxDpr);
    this.renderer.setPixelRatio(dpr);
  };

  // Procedural lush, organic Indonesian village grass texture with layered curved blades & clover variation
  public createVillageGrassTexture(): THREE.CanvasTexture {
    if (this.villageGrassTexture) return this.villageGrassTexture;

    const size = this.isSoftwareGl ? 512 : 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const scale = size / 512;

    // Rich earthy-green meadow base gradient
    ctx.fillStyle = '#3B6527';
    ctx.fillRect(0, 0, size, size);

    // Soft organic mossy & sunlit patches (subtle dappled ground variation, zero harsh stripes)
    for (let p = 0; p < 85; p++) {
      const px = ((Math.sin(p * 43.17) * 0.5 + 0.5)) * size;
      const py = ((Math.cos(p * 91.73) * 0.5 + 0.5)) * size;
      const rad = (24 + (p % 36)) * scale;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, rad);
      if (p % 3 === 0) {
        grad.addColorStop(0, 'rgba(92, 146, 52, 0.24)');
        grad.addColorStop(1, 'rgba(92, 146, 52, 0)');
      } else if (p % 3 === 1) {
        grad.addColorStop(0, 'rgba(42, 74, 24, 0.22)');
        grad.addColorStop(1, 'rgba(42, 74, 24, 0)');
      } else {
        grad.addColorStop(0, 'rgba(110, 128, 48, 0.14)');
        grad.addColorStop(1, 'rgba(110, 128, 48, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered curved grass blades with tile-wrapping for seamless repetition
    const bladeCount = this.isSoftwareGl ? 4200 : 8800;
    const bladePalette = [
      'rgba(48, 86, 26, 0.58)',
      'rgba(74, 124, 42, 0.55)',
      'rgba(104, 158, 48, 0.48)',
      'rgba(132, 186, 56, 0.36)',
      'rgba(92, 114, 40, 0.32)',
    ];
    ctx.lineCap = 'round';

    for (let i = 0; i < bladeCount; i++) {
      const bx = (Math.sin(i * 12.9898 + 0.31) * 0.5 + 0.5) * size;
      const by = (Math.cos(i * 78.233 + 1.17) * 0.5 + 0.5) * size;
      const len = (5 + (i % 7) * 1.4) * scale;
      const tilt = ((i % 11) - 5) * 0.9 * scale;
      ctx.strokeStyle = bladePalette[i % bladePalette.length];
      ctx.lineWidth = (1.0 + (i % 3) * 0.45) * scale;

      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const x0 = bx + ox * size;
          const y0 = by + oy * size;
          if (x0 < -12 || x0 > size + 12 || y0 < -12 || y0 > size + 12) continue;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(x0 + tilt * 0.5, y0 - len * 0.55, x0 + tilt, y0 - len);
          ctx.stroke();
        }
      }
    }

    // Tiny subtle wild clover / soil specks
    for (let c = 0; c < 420; c++) {
      const cx = (Math.sin(c * 31.7) * 0.5 + 0.5) * size;
      const cy = (Math.cos(c * 57.3) * 0.5 + 0.5) * size;
      ctx.fillStyle = c % 4 === 0 ? 'rgba(163, 230, 53, 0.28)' : 'rgba(63, 98, 18, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy, (1.1 + (c % 2) * 0.6) * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 36);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);
    this.villageGrassTexture = tex;
    return tex;
  }

  // Linear micro-relief bump map matching village grass repeat
  public createVillageGrassBumpTexture(): THREE.CanvasTexture {
    if (this.villageGrassBumpTexture) return this.villageGrassBumpTexture;
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#707070';
    ctx.fillRect(0, 0, size, size);
    ctx.lineCap = 'round';
    for (let i = 0; i < 4200; i++) {
      const bx = (Math.sin(i * 12.9898 + 0.31) * 0.5 + 0.5) * size;
      const by = (Math.cos(i * 78.233 + 1.17) * 0.5 + 0.5) * size;
      const len = 4 + (i % 6) * 1.2;
      const tilt = ((i % 11) - 5) * 0.8;
      ctx.strokeStyle = i % 2 === 0 ? '#c8c8c8' : '#3a3a3a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + tilt * 0.5, by - len * 0.5, bx + tilt, by - len);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 36);
    tex.colorSpace = THREE.NoColorSpace;
    this.villageGrassBumpTexture = tex;
    return tex;
  }

  // Exclusion zones so instanced grass clumps, wildflowers, and reeds never spawn inside asphalt roads, paved walkways, river water, buildings, or plazas
  private isGrassBlocked(x: number, z: number): boolean {
    if (x < -68 || x > 84 || z < -23 || z > 95) return true;
    // Main asphalt road + footpaths north
    if (x >= -36.5 && x <= 46.5 && z >= -4.1 && z <= 4.1) return true;
    // Side asphalt roads to bridges
    if (x >= -28.8 && x <= -21.2 && z >= -2.5 && z <= 19.8) return true;
    if (x >= 21.7 && x <= 28.3 && z >= 0.0 && z <= 19.8) return true;
    // River access stairs on north bank (x = -13 and x = 13)
    if (Math.abs(x - (-13)) < 2.8 && z >= 16.8 && z <= 20.5) return true;
    if (Math.abs(x - 13) < 2.8 && z >= 16.8 && z <= 20.5) return true;
    // River channel & concrete tanggul walls
    if (z >= 18.2 && z <= 31.8) return true;
    // Dirt road to Empang + shore plaza + Empang pond
    if (x >= 21.5 && x <= 28.5 && z >= 31.0 && z <= 61.0) return true;
    if (Math.hypot(x - 22.0, z - 60.0) < 6.4) return true;
    if (Math.hypot(x - 22.0, z - 76.0) < 17.6) return true;
    // South Kebun connector promenade, entrance promenade & Kebun Warga interior
    if (x >= -45.2 && x <= -19.0 && z >= 30.5 && z <= 36.2) return true;
    if (x >= -45.2 && x <= -38.8 && z >= 30.5 && z <= 46.5) return true;
    if (x >= -56.8 && x <= -27.2 && z >= 45.2 && z <= 70.8) return true;
    // Mushola Al-Barokah complex
    if (x >= -56.5 && x <= -35.5 && z >= -13.2 && z <= 13.2) return true;
    // Taman Senja paved central path & fountain (lawns outside central path DO get grass!)
    if (x >= 45.4 && x <= 78.6 && z >= -2.5 && z <= 2.5) return true;
    if (Math.hypot(x - 62.0, z) < 4.6) return true;
    // Taman Senja benches
    if (x >= 56.0 && x <= 60.0 && z >= -3.8 && z <= -1.9) return true;
    if (x >= 64.0 && x <= 68.0 && z >= 1.9 && z <= 3.8) return true;
    // Village buildings, access paths & platforms
    if (x >= -4.8 && x <= 4.8 && z >= -16.0 && z <= -3.5) return true; // Rumah Sal + path
    if (x >= 22.2 && x <= 33.8 && z >= -15.2 && z <= -3.5) return true; // Pak RT + path
    if (x >= 37.2 && x <= 46.5 && z >= -15.5 && z <= -7.2) return true; // Toko Bunga
    if (x >= -17.8 && x <= -10.2 && z >= -11.4 && z <= -4.2) return true; // Warung Bu Tejo
    if (x >= -34.5 && x <= -25.5 && z >= -15.5 && z <= -8.2) return true; // Toilet Umum / West House
    if (x >= 8.8 && x <= 19.2 && z >= -15.0 && z <= -8.2) return true; // Papan Isu Alam
    if (x >= -37.5 && x <= -28.5 && z >= 12.8 && z <= 19.0) return true; // Pos Jaga
    if (x >= -4.1 && x <= 0.1 && z >= 3.2 && z <= 10.2) return true; // Pos Pengetahuan access path
    if (x >= -5.2 && x <= 6.2 && z >= 9.6 && z <= 14.0) return true; // Pos Pengetahuan & Leaderboard
    if (x >= 8.8 && x <= 15.2 && z >= 6.8 && z <= 13.2) return true; // Pos Ronda
    return false;
  }

  // Realistic 3D curved multi-blade grass clumps (Rumpun Rumput Realistis) + Multi-Petal Wildflowers
  // Single InstancedMesh draw call each for smooth 60fps across all devices
  private buildManicuredGrassTufts() {
    const bladeGeo = new THREE.BufferGeometry();
    const positions: number[] = [];
    const uvs: number[] = [];
    const normals: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    // 7 multi-segment curved & tapered blades arranged radially in each natural clump
    const bladesInClump = 7;
    const segments = 3;
    let vertOffset = 0;

    for (let b = 0; b < bladesInClump; b++) {
      const yaw = (b * Math.PI * 2) / bladesInClump + Math.sin(b * 3.1) * 0.28;
      const radialDist = b === 0 ? 0.01 : 0.045 + (b % 3) * 0.025;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      // Width tangent perpendicular to radial direction
      const tanX = -sinY;
      const tanZ = cosY;

      const baseHalfW = 0.036 + (b % 2) * 0.008;
      const bladeH = 0.24 + ((b * 5) % 4) * 0.038;
      const archDist = 0.075 + (b % 3) * 0.032;

      const rootX = cosY * radialDist;
      const rootZ = sinY * radialDist;

      // Add segment rows (bottom -> mid1 -> mid2)
      for (let s = 0; s < segments; s++) {
        const t = s / segments; // 0, 0.333, 0.667
        const halfW = baseHalfW * (1.0 - t * 0.72);
        const yPos = bladeH * (t - 0.08 * t * t);
        const bend = archDist * (t * t);
        const cx = rootX + cosY * bend;
        const cz = rootZ + sinY * bend;

        // Root-to-tip ambient occlusion + sunlit tip gradient
        const rCol = 0.42 + t * 0.50;
        const gCol = 0.56 + t * 0.40;
        const bCol = 0.32 + t * 0.46;

        // Outward-tilted normal for realistic leaf grazing highlights
        const nx = cosY * (0.28 + t * 0.35);
        const ny = 0.92 - t * 0.25;
        const nz = sinY * (0.28 + t * 0.35);
        const nLen = Math.hypot(nx, ny, nz) || 1;

        positions.push(
          cx - tanX * halfW, yPos, cz - tanZ * halfW,
          cx + tanX * halfW, yPos, cz + tanZ * halfW
        );
        uvs.push(0, t, 1, t);
        normals.push(nx / nLen, ny / nLen, nz / nLen, nx / nLen, ny / nLen, nz / nLen);
        colors.push(rCol, gCol, bCol, rCol, gCol, bCol);
      }

      // Sharp pointed tip vertex
      const tipX = rootX + cosY * archDist;
      const tipZ = rootZ + sinY * archDist;
      const tnx = cosY * 0.55;
      const tny = 0.72;
      const tnz = sinY * 0.55;
      const tnLen = Math.hypot(tnx, tny, tnz) || 1;
      positions.push(tipX, bladeH * 0.96, tipZ);
      uvs.push(0.5, 1.0);
      normals.push(tnx / tnLen, tny / tnLen, tnz / tnLen);
      colors.push(1.0, 1.0, 0.84);

      // Triangles for quad segments
      for (let s = 0; s < segments - 1; s++) {
        const row0 = vertOffset + s * 2;
        const row1 = vertOffset + (s + 1) * 2;
        indices.push(row0, row0 + 1, row1 + 1, row0, row1 + 1, row1);
      }
      // Tip triangle
      const lastRow = vertOffset + (segments - 1) * 2;
      const tipIdx = vertOffset + segments * 2;
      indices.push(lastRow, lastRow + 1, tipIdx);

      vertOffset += segments * 2 + 1;
    }

    bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    bladeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    bladeGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    bladeGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    bladeGeo.setIndex(indices);

    const tuftMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF, // Multiplied by per-instance color * root-to-tip vertex color
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    // Wind sway + Sunlit Subsurface Tip Glow Shader
    tuftMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uWindStrength = { value: 1.0 };
      shader.uniforms.uSunDir = { value: this.currentSunDir.clone() };
      shader.uniforms.uSunColor = { value: this.currentSunColor.clone() };
      this.foliageUniformsList.push({
        uTime: shader.uniforms.uTime as { value: number },
        uWindStrength: shader.uniforms.uWindStrength as { value: number },
        uSunDir: shader.uniforms.uSunDir as { value: THREE.Vector3 },
        uSunColor: shader.uniforms.uSunColor as { value: THREE.Color },
      });
      shader.vertexShader = `
        uniform float uTime;
        uniform float uWindStrength;
        varying float vBladeHeight;
        ${shader.vertexShader}
      `;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float bladeY = max(0.0, transformed.y);
        vBladeHeight = clamp(bladeY / 0.34, 0.0, 1.0);
        #ifdef USE_INSTANCING
          vec4 wInstPos = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        #else
          vec4 wInstPos = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        #endif
        float waveA = sin(wInstPos.x * 0.34 + wInstPos.z * 0.28 + uTime * 2.4) * 0.26;
        float waveB = cos(wInstPos.x * 0.72 - wInstPos.z * 0.58 + uTime * 3.6) * 0.12;
        float gust = 0.75 + 0.45 * sin(wInstPos.x * 0.12 - uTime * 0.8 + wInstPos.z * 0.09);
        float windDisp = (waveA + waveB) * (bladeY * bladeY * 1.4) * gust * uWindStrength;
        transformed.x += windDisp;
        transformed.z += windDisp * 0.65;
        `
      );
      shader.fragmentShader = `
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        varying float vBladeHeight;
        ${shader.fragmentShader}
      `;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <tonemapping_fragment>',
        `
        float sunHeightFactor = smoothstep(0.0, 0.22, uSunDir.y);
        float tipGlow = smoothstep(0.32, 1.0, vBladeHeight);
        gl_FragColor.rgb += uSunColor * (0.14 * tipGlow * sunHeightFactor);
        #include <tonemapping_fragment>
        `
      );
    };

    const tuftPositions: { x: number; y: number; z: number }[] = [];
    const addTuftIfClear = (x: number, z: number, y: number = 0.0) => {
      if (!this.isGrassBlocked(x, z)) {
        tuftPositions.push({ x, y, z });
      }
    };

    // 1. Soft dense border along Main Village Road shoulders
    for (let x = -54; x <= 46; x += 0.95) {
      addTuftIfClear(x + Math.sin(x * 3.1) * 0.16, 4.35 + Math.cos(x * 2.3) * 0.14);
      addTuftIfClear(x + Math.cos(x * 2.7) * 0.16, -4.35 - Math.sin(x * 2.1) * 0.14);
    }

    // 2. River Tanggul Dike Edges (North & South banks, strictly outside roads & walkways)
    for (let x = -60; x <= 68; x += 1.05) {
      addTuftIfClear(x, 17.8 + Math.sin(x * 1.7) * 0.18);
      addTuftIfClear(x, 32.2 + Math.cos(x * 1.6) * 0.18);
    }

    // 3. Dirt road & Kebun promenade outer lawn borders (well clear of paved walkways & curbs)
    for (let z = 32.5; z <= 60.0; z += 1.25) {
      addTuftIfClear(21.1 + Math.sin(z * 1.9) * 0.15, z);
      addTuftIfClear(28.9 + Math.cos(z * 1.7) * 0.15, z);
    }
    for (let z = 36.8; z <= 45.0; z += 1.1) {
      addTuftIfClear(-45.5, z);
      addTuftIfClear(-38.5, z);
    }

    // 4. Lush grass clumps inside Taman Senja flowerbed lawns (avoiding central path & fountain)
    const tamanStep = this.isMobileDevice || this.isSoftwareGl ? 1.55 : 1.05;
    for (let x = 47.4; x <= 76.6; x += tamanStep) {
      for (let z = -12.8; z <= 12.8; z += tamanStep) {
        if (Math.abs(z) < 2.65) continue;
        const jx = x + Math.sin(x * 7.3 + z * 3.1) * 0.35;
        const jz = z + Math.cos(z * 6.1 - x * 2.7) * 0.35;
        addTuftIfClear(jx, jz, 0.02);
      }
    }

    // 5. Natural Village Meadow Scatter (Halton-like deterministic golden-angle patches across all yards & fields)
    const meadowCount = this.isMobileDevice || this.isSoftwareGl ? 950 : 2100;
    for (let i = 0; i < meadowCount; i++) {
      // Cluster centers mixed with wide meadow coverage for organic patches rather than uniform grid
      const rx = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const rz = Math.cos(i * 78.233 + 4.56) * 28411.1234;
      const fx = rx - Math.floor(rx);
      const fz = rz - Math.floor(rz);
      const x = -64 + fx * 136; // [-64, +72]
      const z = -21 + fz * 112; // [-21, +91]
      addTuftIfClear(x, z);
      // Add 1 tiny companion tuft nearby for natural clumping on desktop
      if (!this.isMobileDevice && !this.isSoftwareGl && i % 2 === 0) {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const dist = 0.25 + (i % 5) * 0.08;
        addTuftIfClear(x + Math.cos(ang) * dist, z + Math.sin(ang) * dist);
      }
    }

    // 6. Lush tufts around tree bases
    const treeLocs = [
      { x: -10, z: -14 }, { x: -2, z: -18 }, { x: 8, z: -16 }, { x: 22, z: -18 }, { x: 38, z: -16 },
      { x: -10, z: 15.0 }, { x: 4, z: 15.0 }, { x: 14, z: 15.0 }, { x: -35, z: 15.0 }, { x: 35, z: 15.0 },
    ];
    treeLocs.forEach((t) => {
      for (let k = 0; k < 8; k++) {
        const ang = (k * Math.PI * 2) / 8 + 0.2;
        addTuftIfClear(t.x + Math.cos(ang) * 0.85, t.z + Math.sin(ang) * 0.85);
      }
    });

    const instancedMesh = new THREE.InstancedMesh(bladeGeo, tuftMat, tuftPositions.length);
    instancedMesh.receiveShadow = true;
    instancedMesh.castShadow = false;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const greenVariants = [0x689F38, 0x558B2F, 0x7CB342, 0x4E8032, 0x8BC34A, 0x5E8C31, 0x749D3A];

    tuftPositions.forEach((pos, idx) => {
      dummy.position.set(pos.x, pos.y, pos.z);
      const scaleXZ = 0.78 + ((idx * 7) % 10) * 0.055;
      const scaleY = 0.72 + ((idx * 11) % 10) * 0.068;
      dummy.scale.set(scaleXZ, scaleY, scaleXZ);
      dummy.rotation.set(
        Math.sin(idx * 1.9) * 0.06,
        (idx * 2.39996) % (Math.PI * 2),
        Math.cos(idx * 2.7) * 0.06
      );
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(idx, dummy.matrix);

      color.setHex(greenVariants[idx % greenVariants.length]);
      instancedMesh.setColorAt(idx, color);
    });

    instancedMesh.instanceMatrix.needsUpdate = true;
    if (instancedMesh.instanceColor) instancedMesh.instanceColor.needsUpdate = true;
    instancedMesh.computeBoundingSphere();
    this.scene.add(instancedMesh);
    this.instancedFoliageBatches.push({ mesh: instancedMesh, fullCount: tuftPositions.length });

    // --- DELICATE MULTI-PETAL WILDFLOWERS WITH WIND SWAY ---
    const flowerGeo = new THREE.BufferGeometry();
    const fPos: number[] = [];
    const fNorm: number[] = [];
    const fIdx: number[] = [];
    let fOff = 0;
    // 5 crisp petals radiating slightly upward + center pistil disc
    for (let p = 0; p < 5; p++) {
      const ang = (p * Math.PI * 2) / 5;
      const cA = Math.cos(ang);
      const sA = Math.sin(ang);
      const tx = -sA;
      const tz = cA;
      fPos.push(
        cA * 0.015, 0.18, sA * 0.015,
        cA * 0.095 + tx * 0.045, 0.215, sA * 0.095 + tz * 0.045,
        cA * 0.095 - tx * 0.045, 0.215, sA * 0.095 - tz * 0.045,
        cA * 0.135, 0.20, sA * 0.135
      );
      fNorm.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
      fIdx.push(fOff, fOff + 1, fOff + 3, fOff, fOff + 3, fOff + 2);
      fOff += 4;
    }
    flowerGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    flowerGeo.setAttribute('normal', new THREE.Float32BufferAttribute(fNorm, 3));
    flowerGeo.setIndex(fIdx);

    const flowerMat = new THREE.MeshStandardMaterial({
      roughness: 0.62,
      metalness: 0.03,
      side: THREE.DoubleSide,
    });
    flowerMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uWindStrength = { value: 1.0 };
      shader.uniforms.uSunDir = { value: this.currentSunDir.clone() };
      shader.uniforms.uSunColor = { value: this.currentSunColor.clone() };
      this.foliageUniformsList.push({
        uTime: shader.uniforms.uTime as { value: number },
        uWindStrength: shader.uniforms.uWindStrength as { value: number },
        uSunDir: shader.uniforms.uSunDir as { value: THREE.Vector3 },
        uSunColor: shader.uniforms.uSunColor as { value: THREE.Color },
      });
      shader.vertexShader = `
        uniform float uTime;
        uniform float uWindStrength;
        ${shader.vertexShader}
      `;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 wPos = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        #else
          vec4 wPos = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        #endif
        float sway = sin(wPos.x * 0.45 + wPos.z * 0.35 + uTime * 2.5) * 0.075 * uWindStrength;
        transformed.x += sway;
        transformed.z += sway * 0.55;
        `
      );
    };

    const flowerPositions: { x: number; y: number; z: number; colorHex: number }[] = [];
    const wildflowerColors = [
      0xFDE047, // Buttercup Yellow
      0xFDA4AF, // Wild Rose Pink
      0x7DD3FC, // Forget-me-not Sky Blue
      0xF8FAFC, // Daisy White
      0xD8B4FE, // Lavender
      0xFDBA74, // Marigold Peach
    ];

    tuftPositions.forEach((pos, idx) => {
      if (idx % 6 === 0) {
        const fx = pos.x + Math.sin(idx * 1.7) * 0.18;
        const fz = pos.z + Math.cos(idx * 2.1) * 0.18;
        if (!this.isGrassBlocked(fx, fz)) {
          flowerPositions.push({
            x: fx,
            y: pos.y + (idx % 3) * 0.025,
            z: fz,
            colorHex: wildflowerColors[idx % wildflowerColors.length],
          });
        }
      }
    });

    const flowerInstanced = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerPositions.length);
    flowerInstanced.receiveShadow = true;
    flowerPositions.forEach((fp, i) => {
      dummy.position.set(fp.x, fp.y, fp.z);
      const s = 0.72 + ((i * 5) % 10) * 0.05;
      dummy.scale.set(s, s, s);
      dummy.rotation.set(Math.sin(i * 1.1) * 0.18, (i * 2.39996) % (Math.PI * 2), Math.cos(i * 1.3) * 0.18);
      dummy.updateMatrix();
      flowerInstanced.setMatrixAt(i, dummy.matrix);

      color.setHex(fp.colorHex);
      flowerInstanced.setColorAt(i, color);
    });

    flowerInstanced.instanceMatrix.needsUpdate = true;
    if (flowerInstanced.instanceColor) flowerInstanced.instanceColor.needsUpdate = true;
    flowerInstanced.computeBoundingSphere();
    this.scene.add(flowerInstanced);
    this.instancedFoliageBatches.push({ mesh: flowerInstanced, fullCount: flowerPositions.length });
  }

  private buildSkyClouds() {
    // 1. High-Altitude Wispy Cirrus & Altocumulus Sky Veil (1 lightweight dome draw call)
    const skyVeilGeo = new THREE.SphereGeometry(122, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.47);
    const skyVeilMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCloudDrift: { value: 0 },
        uCloudCoverage: { value: 0.28 },
        uSunDir: { value: this.currentSunDir.clone() },
        uSunColor: { value: this.currentSunColor.clone() },
        uVeilLitColor: { value: new THREE.Color(0xFFFFFF) },
        uVeilShadowColor: { value: new THREE.Color(0xCBD5E1) },
        uSunVisibility: { value: 1.0 },
        uStormFactor: { value: 0.0 },
        uHighDetail: { value: this.qualityConfig.cloudHighDetail ? 1.0 : 0.0 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uCloudDrift;
        uniform float uCloudCoverage;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uVeilLitColor;
        uniform vec3 uVeilShadowColor;
        uniform float uSunVisibility;
        uniform float uStormFactor;
        uniform float uHighDetail;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbmCloud(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          v += a * noise2(p);
          p = p * 2.08 + vec2(7.3, 11.1);
          a *= 0.52;
          v += a * noise2(p);
          if (uHighDetail > 0.5) {
            p = p * 2.12 + vec2(13.7, 5.9);
            a *= 0.5;
            v += a * noise2(p);
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldPos - cameraPosition);
          if (dir.y < 0.015) discard;

          vec2 skyUV = dir.xz / (dir.y + 0.18);

          // Wind-sheared high cirrus streaks
          vec2 cirrusCoord = vec2(skyUV.x * 0.52 + skyUV.y * 0.24, skyUV.y * 1.45) + vec2(uCloudDrift * 0.012, uTime * 0.003);
          float warp = uHighDetail > 0.5 ? (noise2(cirrusCoord * 0.85) - 0.5) * 0.85 : 0.0;
          float cirrusNoise = fbmCloud(cirrusCoord + vec2(warp, warp * 0.4));
          float cirrus = smoothstep(0.56 - uCloudCoverage * 0.16, 0.88, cirrusNoise) * 0.54;

          // Soft mid-high altocumulus & stratus veil
          vec2 stratusCoord = skyUV * 0.72 + vec2(uCloudDrift * 0.018, -uTime * 0.002);
          float stratusNoise = fbmCloud(stratusCoord);
          float stratus = smoothstep(0.70 - uCloudCoverage * 0.48, 0.95 - uCloudCoverage * 0.24, stratusNoise) * (0.24 + 0.64 * uCloudCoverage);

          float alpha = clamp(max(cirrus, stratus), 0.0, 0.88);
          float horizonFade = smoothstep(0.02, 0.26, dir.y);
          alpha *= horizonFade;
          if (alpha < 0.003) discard;

          float densityShade = clamp(0.32 + 0.68 * max(cirrusNoise, stratusNoise), 0.0, 1.0);
          vec3 col = mix(uVeilShadowColor, uVeilLitColor, densityShade);

          // Backlit solar scattering through wispy ice crystals
          float sunAlign = max(dot(dir, uSunDir), 0.0);
          float sunGlow = pow(sunAlign, 7.0) * uSunVisibility * (1.0 - uStormFactor * 0.72);
          col += uSunColor * (sunGlow * 0.58);

          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.BackSide,
      fog: false,
    });
    this.skyVeilMat = skyVeilMat;

    const skyVeilMesh = new THREE.Mesh(skyVeilGeo, skyVeilMat);
    skyVeilMesh.scale.set(1.0, 0.58, 1.0);
    skyVeilMesh.position.set(this.playerPosition.x, 4, this.playerPosition.z);
    skyVeilMesh.renderOrder = 1;
    skyVeilMesh.frustumCulled = false;
    this.skyVeilMesh = skyVeilMesh;
    this.clouds.add(skyVeilMesh);

    // 2. Sculpted 3D Organic Cumulus Cloud Clusters (1 single InstancedMesh draw call!)
    const puffGeo = new THREE.SphereGeometry(1, 16, 12);
    const posAttr = puffGeo.attributes.position;
    for (let v = 0; v < posAttr.count; v++) {
      const vx = posAttr.getX(v);
      const vy = posAttr.getY(v);
      const vz = posAttr.getZ(v);
      const len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      const nx = vx / len;
      const ny = vy / len;
      const nz = vz / len;

      // Natural cauliflower billowing lobes concentrated on upper crown
      const lobeA = Math.sin(nx * 3.1 + 0.45) * Math.cos(nz * 2.85 - 0.35) * 0.16;
      const lobeB = Math.sin(ny * 4.2 + nx * 2.3) * Math.cos(nz * 3.6 + 0.75) * 0.095;
      const lobeC = Math.cos(nx * 5.4 - nz * 4.7) * 0.045;
      const topBias = Math.max(0, ny + 0.25);
      const rMod = 1.0 + (lobeA + lobeB + lobeC) * (0.42 + 0.76 * topBias);

      const px = nx * rMod;
      let py = ny * rMod;
      const pz = nz * rMod;

      // Softly flattened condensation underside typical of real cumulus clouds
      if (py < -0.18) {
        py = -0.18 + (py + 0.18) * 0.26;
      }
      posAttr.setXYZ(v, px, py, pz);
    }
    puffGeo.computeVertexNormals();
    puffGeo.computeBoundingSphere();

    // Generate evenly distributed cumulus formations using golden-angle spatial layout
    const numClouds = 28;
    interface PuffEntry {
      anchorX: number;
      anchorY: number;
      anchorZ: number;
      speedMult: number;
      lx: number;
      ly: number;
      lz: number;
      sx: number;
      sy: number;
      sz: number;
      rotY: number;
      shade: number;
      tier: number;
    }
    const allPuffs: PuffEntry[] = [];
    const goldenAngle = 2.39996323;

    for (let i = 0; i < numClouds; i++) {
      // Pseudo-random deterministic spatial distribution across [-118, 118]
      const frac = (i + 0.5) / numClouds;
      const rad = 18 + Math.sqrt(frac) * 102;
      const ang = i * goldenAngle;
      const anchorX = Math.cos(ang) * rad;
      const anchorZ = Math.sin(ang) * rad;
      const anchorY = 40 + ((i * 7) % 11) * 1.9 + (Math.random() - 0.5) * 2.2;
      const speedMult = 0.78 + ((i * 13) % 9) * 0.06;
      // Primary fair-weather clouds stay visible in cerah (tier <= 0.58), extra towering clouds emerge in berawan/mendung
      const cloudTier = i < 17 ? (i % 5) * 0.08 : 0.64 + ((i - 17) / (numClouds - 17)) * 0.32;
      const clusterScale = 0.85 + Math.random() * 0.55;

      // Main dense central tower + surrounding flank & base puffs (7-9 puffs per cloud)
      const puffCount = 7 + (i % 3);
      for (let p = 0; p < puffCount; p++) {
        let lx = 0;
        let ly = 0;
        let lz = 0;
        let sx = 4.5;
        let sy = 2.8;
        let sz = 4.2;
        let shade = 0.85;

        if (p === 0) {
          // Crown center tower
          lx = (Math.random() - 0.5) * 1.4;
          ly = 1.65 + Math.random() * 0.85;
          lz = (Math.random() - 0.5) * 1.2;
          sx = 5.4 + Math.random() * 1.8;
          sy = 3.8 + Math.random() * 1.3;
          sz = 4.8 + Math.random() * 1.5;
          shade = 1.0;
        } else if (p <= 2) {
          // Upper billowing shoulder lobes
          const side = p === 1 ? -1 : 1;
          lx = side * (3.6 + Math.random() * 2.2);
          ly = 0.75 + Math.random() * 0.9;
          lz = (Math.random() - 0.5) * 2.4;
          sx = 4.4 + Math.random() * 1.8;
          sy = 2.9 + Math.random() * 1.0;
          sz = 4.0 + Math.random() * 1.5;
          shade = 0.92;
        } else if (p <= 5) {
          // Broad flat base skirt puffs
          const bAng = ((p - 3) / 3) * Math.PI * 2 + i * 0.5;
          const bDist = 4.5 + Math.random() * 3.0;
          lx = Math.cos(bAng) * bDist;
          ly = -0.35 + (Math.random() - 0.5) * 0.45;
          lz = Math.sin(bAng) * bDist * 0.72;
          sx = 4.2 + Math.random() * 2.2;
          sy = 1.9 + Math.random() * 0.8;
          sz = 3.8 + Math.random() * 1.8;
          shade = 0.66 + Math.random() * 0.08;
        } else {
          // Trailing wispy side tufts
          const wAng = Math.random() * Math.PI * 2;
          const wDist = 6.2 + Math.random() * 3.2;
          lx = Math.cos(wAng) * wDist;
          ly = 0.1 + Math.random() * 0.7;
          lz = Math.sin(wAng) * wDist * 0.68;
          sx = 3.0 + Math.random() * 1.6;
          sy = 1.6 + Math.random() * 0.6;
          sz = 2.8 + Math.random() * 1.4;
          shade = 0.76 + Math.random() * 0.12;
        }

        allPuffs.push({
          anchorX,
          anchorY,
          anchorZ,
          speedMult,
          lx: lx * clusterScale,
          ly: ly * clusterScale,
          lz: lz * clusterScale,
          sx: sx * clusterScale,
          sy: sy * clusterScale,
          sz: sz * clusterScale,
          rotY: Math.random() * Math.PI * 2,
          shade,
          tier: cloudTier,
        });
      }
    }

    this.cumulusFullCount = allPuffs.length;
    const anchorArray = new Float32Array(allPuffs.length * 4);
    const shadeArray = new Float32Array(allPuffs.length);
    const tierArray = new Float32Array(allPuffs.length);

    for (let idx = 0; idx < allPuffs.length; idx++) {
      const pf = allPuffs[idx];
      anchorArray[idx * 4] = pf.anchorX;
      anchorArray[idx * 4 + 1] = pf.anchorY;
      anchorArray[idx * 4 + 2] = pf.anchorZ;
      anchorArray[idx * 4 + 3] = pf.speedMult;
      shadeArray[idx] = pf.shade;
      tierArray[idx] = pf.tier;
    }

    puffGeo.setAttribute('aCloudAnchor', new THREE.InstancedBufferAttribute(anchorArray, 4));
    puffGeo.setAttribute('aCloudShade', new THREE.InstancedBufferAttribute(shadeArray, 1));
    puffGeo.setAttribute('aCloudTier', new THREE.InstancedBufferAttribute(tierArray, 1));

    const cumulusMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCloudDrift: { value: 0 },
        uWeatherScale: { value: 0.65 },
        uSunDir: { value: this.currentSunDir.clone() },
        uSunColor: { value: this.currentSunColor.clone() },
        uCloudTopColor: { value: new THREE.Color(0xFFFFFF) },
        uCloudShadowColor: { value: new THREE.Color(0xC6D7EA) },
        uSkyColor: { value: this.currentSkyColor.clone() },
        uFogColor: { value: this.currentFogColor.clone() },
        uSunVisibility: { value: 1.0 },
        uStormFactor: { value: 0.0 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uCloudDrift;
        uniform float uWeatherScale;
        attribute vec4 aCloudAnchor;
        attribute float aCloudShade;
        attribute float aCloudTier;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vPuffY;
        varying float vCloudShade;

        void main() {
          float tierVis = smoothstep(aCloudTier - 0.14, aCloudTier + 0.08, uWeatherScale);
          vec3 localPos = position * tierVis;

          #ifdef USE_INSTANCING
            vec4 instPos = instanceMatrix * vec4(localPos, 1.0);
            vec3 c0 = instanceMatrix[0].xyz;
            vec3 c1 = instanceMatrix[1].xyz;
            vec3 c2 = instanceMatrix[2].xyz;
            vec3 worldNormal = normalize(
              c0 * (normal.x / max(dot(c0, c0), 0.0001)) +
              c1 * (normal.y / max(dot(c1, c1), 0.0001)) +
              c2 * (normal.z / max(dot(c2, c2), 0.0001))
            );
          #else
            vec4 instPos = vec4(localPos, 1.0);
            vec3 worldNormal = normalize(normal);
          #endif

          float wrappedX = mod(aCloudAnchor.x + uCloudDrift * aCloudAnchor.w + 130.0, 260.0) - 130.0;
          float bobY = sin(uTime * 0.22 + aCloudAnchor.x * 0.11 + aCloudAnchor.z * 0.07) * 0.35;
          vec3 worldPos = instPos.xyz + vec3(wrappedX, aCloudAnchor.y + bobY, aCloudAnchor.z);

          vWorldPos = worldPos;
          vWorldNormal = worldNormal;
          vPuffY = position.y;
          vCloudShade = aCloudShade;

          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uCloudTopColor;
        uniform vec3 uCloudShadowColor;
        uniform vec3 uSkyColor;
        uniform vec3 uFogColor;
        uniform float uSunVisibility;
        uniform float uStormFactor;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        varying float vPuffY;
        varying float vCloudShade;

        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        float noise3(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash31(i + vec3(0.0, 0.0, 0.0)), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
                mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
            mix(mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
                mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
            f.z
          );
        }

        void main() {
          vec3 np = vWorldPos * 0.16 + vec3(uTime * 0.025, uTime * 0.012, 0.0);
          float detail = noise3(np) * 0.65 + noise3(np * 2.18 + 3.7) * 0.35;

          vec3 N = normalize(vWorldNormal + vec3(detail - 0.5, (detail - 0.5) * 0.55, 0.5 - detail) * 0.30);
          vec3 toCam = cameraPosition - vWorldPos;
          float camDist = length(toCam);
          vec3 V = toCam / max(camDist, 0.001);

          // Wrap diffuse + cloud cluster self-shadowing + height gradient
          float NdotL = dot(N, uSunDir);
          float wrapDiff = smoothstep(-0.62, 0.94, NdotL);
          float heightLit = smoothstep(-0.32, 0.86, vPuffY);
          float litFactor = mix(0.20, 1.0, wrapDiff * (0.36 + 0.64 * vCloudShade) * (0.48 + 0.52 * heightLit));
          litFactor = mix(litFactor, 0.38 + 0.36 * heightLit * vCloudShade, uStormFactor * 0.68);

          vec3 col = mix(uCloudShadowColor, uCloudTopColor, clamp(litFactor * (0.86 + 0.28 * detail), 0.0, 1.0));

          // Mie forward-scattering / sunlit silver lining
          float VdotSun = max(dot(-V, uSunDir), 0.0);
          float NdotV = max(dot(N, V), 0.0);
          float rim = pow(1.0 - NdotV, 1.8);
          float silver = pow(VdotSun, 5.5) * (0.22 + 0.78 * rim) * uSunVisibility * (1.0 - uStormFactor * 0.68);
          col += uSunColor * (silver * 0.68);

          // Soft cottony silhouette edge blending & horizon atmospheric fade
          vec3 skyDir = normalize(vWorldPos - cameraPosition);
          vec3 backdropCol = mix(uFogColor, uSkyColor, smoothstep(0.02, 0.38, max(skyDir.y, 0.0)));
          float edgeSoft = pow(1.0 - NdotV, 2.2) * (0.42 + 0.24 * detail);
          float horizDist = length(vWorldPos.xz - cameraPosition.xz);
          float distFade = smoothstep(78.0, 124.0, horizDist);
          col = mix(col, backdropCol, clamp(max(edgeSoft, distFade), 0.0, 0.94));

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: false,
      depthWrite: true,
      fog: false,
    });
    this.cumulusCloudMat = cumulusMat;

    const cumulusMesh = new THREE.InstancedMesh(puffGeo, cumulusMat, allPuffs.length);
    for (let idx = 0; idx < allPuffs.length; idx++) {
      const pf = allPuffs[idx];
      _dummyMatrixObj.position.set(pf.lx, pf.ly, pf.lz);
      _dummyMatrixObj.rotation.set(0, pf.rotY, 0);
      _dummyMatrixObj.scale.set(pf.sx, pf.sy, pf.sz);
      _dummyMatrixObj.updateMatrix();
      cumulusMesh.setMatrixAt(idx, _dummyMatrixObj.matrix);
    }
    cumulusMesh.instanceMatrix.needsUpdate = true;
    cumulusMesh.frustumCulled = false;
    cumulusMesh.castShadow = false;
    cumulusMesh.receiveShadow = false;
    cumulusMesh.count = Math.max(12, Math.round(allPuffs.length * this.qualityConfig.cloudRatio));

    this.cumulusCloudMesh = cumulusMesh;
    this.clouds.add(cumulusMesh);
  }

  private buildTerrainAndRoads() {
    // 1. Village Grass Ground (Procedural Organic Meadow Texture + Micro-Relief Bump)
    const grassTexture = this.createVillageGrassTexture();
    const grassBump = this.createVillageGrassBumpTexture();
    const groundGeo = new THREE.PlaneGeometry(240, 240);
    const groundMat = new THREE.MeshStandardMaterial({
      map: grassTexture,
      bumpMap: grassBump,
      bumpScale: 0.035,
      color: 0x76A850, // Rich fresh Indonesian village green
      roughness: 0.92,
      metalness: 0.0,
    });
    this.groundMatRef = groundMat;
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Village Asphalt Roads (Jalan Aspal)
    const asphaltMat = new THREE.MeshStandardMaterial({
      color: 0x27272A, // Dark asphalt
      roughness: 0.8,
    });
    this.asphaltRoadMaterials.push(asphaltMat);

    // Main horizontal village road
    const roadMainGeo = new THREE.PlaneGeometry(80, 7);
    const roadMain = new THREE.Mesh(roadMainGeo, asphaltMat);
    roadMain.rotation.x = -Math.PI / 2;
    roadMain.position.set(6, 0.01, 0);
    roadMain.receiveShadow = true;
    this.scene.add(roadMain);

    // Painted dashed line on main road (Standard material so it is not self-illuminating at night)
    const lineMat = new THREE.MeshStandardMaterial({
      color: 0xD97706, // Realistic painted road marking yellow
      roughness: 0.9,
      metalness: 0.05,
    });
    for (let x = -30; x <= 40; x += 5) {
      const lineGeo = new THREE.PlaneGeometry(2.5, 0.25);
      const line = new THREE.Mesh(lineGeo, lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x, 0.02, 0);
      line.receiveShadow = true;
      this.scene.add(line);
    }

    // Road to Pos Jaga and Jembatan 1 (Sisi Kiri, x: -25)
    const roadRiverGeo = new THREE.PlaneGeometry(6.4, 32);
    const roadRiver = new THREE.Mesh(roadRiverGeo, asphaltMat);
    roadRiver.rotation.x = -Math.PI / 2;
    roadRiver.position.set(-25, 0.01, 14);
    roadRiver.receiveShadow = true;
    this.scene.add(roadRiver);


    // Path connecting Main Road to Jembatan 2 (Sisi Kanan, x: 25)
    const pathToBridge2Geo = new THREE.PlaneGeometry(5.4, 15);
    const pathToBridge2 = new THREE.Mesh(pathToBridge2Geo, asphaltMat);
    pathToBridge2.rotation.x = -Math.PI / 2;
    pathToBridge2.position.set(25, 0.01, 11);
    pathToBridge2.receiveShadow = true;
    this.scene.add(pathToBridge2);

    // 3. Dirt Path to Empang (Jalan Tanah Lurus, Rapi & Bersih Menuju Empang)
    const dirtMat = new THREE.MeshStandardMaterial({
      color: 0x854D0E, // Brown dirt
      roughness: 0.95,
    });
    const stoneBorderMat = new THREE.MeshStandardMaterial({
      color: 0x64748B,
      roughness: 0.9,
    });

    // Berjalan lurus ke selatan dari Jembatan 2 (x: 25) sampai ke tepi empang (z: 60)
    const straightPathLength = 29.0; // z from 31.5 to 60.5
    const straightPathGeo = new THREE.PlaneGeometry(5.4, straightPathLength);
    const straightPath = new THREE.Mesh(straightPathGeo, dirtMat);
    straightPath.rotation.x = -Math.PI / 2;
    straightPath.position.set(25.0, 0.02, 31.5 + straightPathLength / 2);
    straightPath.receiveShadow = true;
    this.scene.add(straightPath);

    // Neat stone borders along both sides of the straight path
    for (let pz = 32.5; pz <= 60.0; pz += 2.0) {
      const stoneL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneBorderMat);
      stoneL.position.set(25.0 - 2.85, 0.1, pz);
      const stoneR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneBorderMat);
      stoneR.position.set(25.0 + 2.85, 0.1, pz);
      this.scene.add(stoneL, stoneR);
    }

    // Circular Shore Plaza at Pinggir Empang (Pelataran Bersih Dermaga & Papan)
    const shorePlazaGeo = new THREE.CircleGeometry(6.2, 32);
    const shorePlaza = new THREE.Mesh(shorePlazaGeo, dirtMat);
    shorePlaza.rotation.x = -Math.PI / 2;
    shorePlaza.position.set(22.0, 0.022, 60.0);
    shorePlaza.receiveShadow = true;
    this.scene.add(shorePlaza);

    // Footpath to Pak RT house
    const pathPakRtGeo = new THREE.PlaneGeometry(4, 12);
    const pathPakRt = new THREE.Mesh(pathPakRtGeo, asphaltMat);
    pathPakRt.rotation.x = -Math.PI / 2;
    pathPakRt.position.set(WORLD_LOCATIONS.RUMAH_PAK_RT.x, 0.01, -4);
    pathPakRt.receiveShadow = true;
    this.scene.add(pathPakRt);

    // Footpath to Sal house
    const pathSalGeo = new THREE.PlaneGeometry(3.5, 10);
    const pathSal = new THREE.Mesh(pathSalGeo, asphaltMat);
    pathSal.rotation.x = -Math.PI / 2;
    pathSal.position.set(WORLD_LOCATIONS.RUMAH_SAL.x, 0.01, -6);
    pathSal.receiveShadow = true;
    this.scene.add(pathSal);

    // 4. Neat stylized instanced grass tufts along road curbs, fences and trees
    this.buildManicuredGrassTufts();
  }

  // --- REALISTIC PROCEDURAL MATERIAL TEXTURES (PBR STANDARDS) ---
  public createRiverBedTexture(): THREE.CanvasTexture {
    if (this.riverBedTexture) return this.riverBedTexture;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Riverbed silt and sand base
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#1c1917');
    grad.addColorStop(0.5, '#292524');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Fine river sand ripples
    ctx.fillStyle = 'rgba(68, 64, 60, 0.4)';
    for (let y = 0; y < 512; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 16) {
        ctx.lineTo(x, y + Math.sin(x * 0.08) * 3);
      }
      ctx.lineTo(512, y + 4);
      ctx.lineTo(0, y + 4);
      ctx.fill();
    }

    // Hundreds of smooth river pebbles & gravel stones
    const pebbleColors = [
      '#57534e', '#78716c', '#a8a29e', '#475569', '#334155', '#44403c', '#27272a', '#71717a'
    ];
    for (let i = 0; i < 900; i++) {
      const px = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 512;
      const py = (Math.cos(i * 78.233) * 0.5 + 0.5) * 512;
      const rx = 3 + (i % 6) * 1.5;
      const ry = 2 + ((i * 3) % 5) * 1.2;
      const rot = (i * 0.7) % Math.PI;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(1, 1.5, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pebbleColors[i % pebbleColors.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.25, -ry * 0.25, rx * 0.45, ry * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.riverBedTexture = tex;
    return tex;
  }

  public createTerracottaRoofTexture(): THREE.CanvasTexture {
    if (this.terracottaRoofTexture) return this.terracottaRoofTexture;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#9A3412';
    ctx.fillRect(0, 0, 512, 512);

    const rowHeight = 32;
    const tileWidth = 48;
    for (let y = 0; y < 512; y += rowHeight) {
      const rowIdx = y / rowHeight;
      const xOffset = (rowIdx % 2) * (tileWidth / 2);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(0, y, 512, 4);

      for (let x = -tileWidth; x < 512 + tileWidth; x += tileWidth) {
        const tx = x + xOffset;
        const shade = ((rowIdx * 7 + x) % 5);
        const tileColor = shade === 0 ? '#C2410C' : shade === 1 ? '#EA580C' : shade === 2 ? '#B45309' : shade === 3 ? '#9A3412' : '#7C2D12';

        const grad = ctx.createLinearGradient(tx, y, tx + tileWidth, y);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0.25)');
        grad.addColorStop(0.3, tileColor);
        grad.addColorStop(0.65, '#F97316');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
        ctx.fillStyle = grad;
        ctx.fillRect(tx + 2, y + 4, tileWidth - 4, rowHeight - 6);

        ctx.fillStyle = 'rgba(67, 20, 7, 0.3)';
        ctx.fillRect(tx + 12, y + 10, 3, 3);
        ctx.fillRect(tx + 28, y + 18, 4, 2);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.anisotropy = this.getArchAnisotropy();
    tex.colorSpace = THREE.SRGBColorSpace;
    this.terracottaRoofTexture = tex;
    return tex;
  }

  private getArchAnisotropy(): number {
    if (this.isSoftwareGl) return 1;
    const maxA = this.renderer?.capabilities?.getMaxAnisotropy?.() || 1;
    return Math.min(maxA, this.isMobileDevice ? 4 : 8);
  }

  public createTeakWoodGrainTexture(): THREE.CanvasTexture {
    if (this.teakWoodGrainTexture) return this.teakWoodGrainTexture;
    const size = this.isMobileDevice || this.isSoftwareGl ? 256 : 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const s = size / 512;

    ctx.fillStyle = '#78350F';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(69, 26, 3, 0.55)';
    ctx.lineWidth = Math.max(1, 1.6 * s);
    for (let x = 0; x < 512; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x * s, 0);
      for (let y = 0; y <= 512; y += 16) {
        const offset = Math.sin((y / 512) * Math.PI * 6 + x * 0.05) * 8;
        ctx.lineTo((x + offset) * s, y * s);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(217, 119, 6, 0.28)';
    ctx.lineWidth = Math.max(1, 2.4 * s);
    for (let x = 6; x < 512; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x * s, 0);
      for (let y = 0; y <= 512; y += 24) {
        const offset = Math.cos((y / 512) * Math.PI * 4 + x * 0.03) * 6;
        ctx.lineTo((x + offset) * s, y * s);
      }
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(28, 10, 0, 0.45)';
    for (let x = 0; x < 512; x += 64) {
      ctx.fillRect(x * s, 0, Math.max(1, 2 * s), size);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.anisotropy = this.getArchAnisotropy();
    tex.colorSpace = THREE.SRGBColorSpace;
    this.teakWoodGrainTexture = tex;
    return tex;
  }

  public createPlasterWallTexture(): THREE.CanvasTexture {
    if (this.plasterWallTexture) return this.plasterWallTexture;
    const size = this.isMobileDevice || this.isSoftwareGl ? 256 : 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const s = size / 512;

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, size, size);

    const specks = this.isMobileDevice || this.isSoftwareGl ? 1600 : 3200;
    for (let i = 0; i < specks; i++) {
      const px = (Math.sin(i * 12.9898) * 0.5 + 0.5) * size;
      const py = (Math.cos(i * 78.233) * 0.5 + 0.5) * size;
      const shade = i % 3;
      ctx.fillStyle = shade === 0 ? 'rgba(226, 232, 240, 0.35)' : shade === 1 ? 'rgba(203, 213, 225, 0.25)' : 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(px, py, Math.max(1, 2 * s), Math.max(1, 2 * s));
    }

    const dampGrad = ctx.createLinearGradient(0, size, 0, 420 * s);
    dampGrad.addColorStop(0, 'rgba(71, 85, 105, 0.28)');
    dampGrad.addColorStop(0.4, 'rgba(101, 163, 13, 0.16)');
    dampGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = dampGrad;
    ctx.fillRect(0, 420 * s, size, 92 * s);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.anisotropy = this.getArchAnisotropy();
    tex.colorSpace = THREE.SRGBColorSpace;
    this.plasterWallTexture = tex;
    return tex;
  }

  public createStoneMasonryTexture(): THREE.CanvasTexture {
    if (this.stoneMasonryTexture) return this.stoneMasonryTexture;
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, size, size);

    const rows = 8;
    const rowH = size / rows;
    const blockW = 64;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const xOff = (r % 2) * (blockW / 2);
      for (let x = -blockW; x < size + blockW; x += blockW) {
        const bx = x + xOff;
        const v = ((r * 13 + x * 7) & 7);
        ctx.fillStyle =
          v < 2 ? '#64748B' : v < 4 ? '#526075' : v < 6 ? '#718096' : '#4B5563';
        ctx.fillRect(bx + 2, y + 2, blockW - 4, rowH - 4);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(bx + 3, y + 3, blockW - 6, 3);
        ctx.fillStyle = 'rgba(15,23,42,0.22)';
        ctx.fillRect(bx + 3, y + rowH - 5, blockW - 6, 3);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.anisotropy = this.getArchAnisotropy();
    tex.colorSpace = THREE.SRGBColorSpace;
    this.stoneMasonryTexture = tex;
    return tex;
  }

  public createWatermelonRindTexture(): THREE.CanvasTexture {
    if (this.watermelonRindTexture) return this.watermelonRindTexture;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#14532D';
    for (let sx = 0; sx < 128; sx += 16) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      for (let y = 0; y <= 128; y += 16) {
        ctx.lineTo(sx + Math.sin(y * 0.12 + sx) * 2.5 + 4, y);
      }
      for (let y = 128; y >= 0; y -= 16) {
        ctx.lineTo(sx - Math.sin(y * 0.12 + sx) * 2.5 - 3, y);
      }
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.watermelonRindTexture = tex;
    return tex;
  }

  private mergeStaticGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
    const nonIndexed: THREE.BufferGeometry[] = [];
    let totalVerts = 0;
    for (const src of geos) {
      const g = src.index ? src.toNonIndexed() : src.clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      totalVerts += g.attributes.position.count;
      nonIndexed.push(g);
    }
    const positions = new Float32Array(totalVerts * 3);
    const normals = new Float32Array(totalVerts * 3);
    let offset = 0;
    for (const g of nonIndexed) {
      const p = g.attributes.position;
      const n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const idx = (offset + i) * 3;
        positions[idx] = p.getX(i);
        positions[idx + 1] = p.getY(i);
        positions[idx + 2] = p.getZ(i);
        normals[idx] = n.getX(i);
        normals[idx + 1] = n.getY(i);
        normals[idx + 2] = n.getZ(i);
      }
      offset += p.count;
      g.dispose();
    }
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.computeBoundingSphere();
    return merged;
  }

  private getSculptedPotGeo(keySuffix: string, radiusTop: number, radiusMid: number, radiusBottom: number, height: number): THREE.BufferGeometry {
    const key = `pot_lathe_${keySuffix}`;
    const cached = this.floraGeoCache.get(key);
    if (cached) return cached;
    const pts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(radiusBottom, 0),
      new THREE.Vector2(radiusBottom * 1.05, height * 0.14),
      new THREE.Vector2(radiusMid, height * 0.56),
      new THREE.Vector2(radiusTop * 0.94, height * 0.86),
      new THREE.Vector2(radiusTop * 1.06, height * 0.90),
      new THREE.Vector2(radiusTop * 1.06, height),
      new THREE.Vector2(radiusTop * 0.88, height),
      new THREE.Vector2(radiusTop * 0.86, height * 0.84),
    ];
    const geo = new THREE.LatheGeometry(pts, 14);
    geo.computeVertexNormals();
    this.floraGeoCache.set(key, geo);
    return geo;
  }

  private getOrCreateLeafBladeGeo(key: string, length: number, width: number, archHeight: number, droop: number): THREE.BufferGeometry {
    const cached = this.floraGeoCache.get(key);
    if (cached) return cached;
    const geo = new THREE.PlaneGeometry(width, length, 2, 6);
    geo.translate(0, length * 0.5, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp(y / length, 0, 1);
      // Taper tip & base smoothly like a real botanical leaf blade
      const taper = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const nx = x * (0.28 + 0.92 * taper);
      const bendZ = Math.sin(t * Math.PI * 0.75) * archHeight + Math.pow(t, 2.2) * droop;
      const midRibFold = -Math.abs(nx) * 0.18;
      pos.setXYZ(i, nx, y - Math.pow(t, 2.4) * droop * 0.55, bendZ + midRibFold);
    }
    geo.computeVertexNormals();
    this.floraGeoCache.set(key, geo);
    return geo;
  }

  // --- DYNAMIC RIVER WATER FLOW PROCEDURAL TEXTURES & PARTICLES ---
  private createRiverWaterTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base tropical blue crystal water gradient with sky reflection tones
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(0.35, '#0ea5e9');
    grad.addColorStop(0.7, '#38bdf8');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Glowing sky reflection caustics (sunlit wave ripples)
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let y = 24; y < 512; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) {
        const cy = y + Math.sin((x / 512) * Math.PI * 6) * 14 + Math.cos((x / 512) * Math.PI * 4) * 8;
        ctx.lineTo(x, cy);
      }
      ctx.stroke();
    }

    // Secondary criss-cross caustic network lines for liquid depth
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = 2.0;
    for (let y = 12; y < 512; y += 42) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) {
        const cy = y - Math.cos((x / 512) * Math.PI * 5) * 12;
        ctx.lineTo(x, cy);
      }
      ctx.stroke();
    }

    // Concentric caustic rings & sun reflection glints
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 35; i++) {
      const rx = (i * 143) % 512;
      const ry = (i * 89) % 512;
      ctx.beginPath();
      ctx.arc(rx, ry, 12 + (i % 5) * 6, 0, Math.PI * 1.5);
      ctx.stroke();
    }

    // Glistening bright sunlight specular dots on water surface
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 197) % 512;
      const sy = (i * 131) % 512;
      const r = 1.2 + (i % 4) * 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.riverWaterTexture = tex;
    return tex;
  }

  private createWaterParticleTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.35, 'rgba(224, 242, 254, 0.9)');
    grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.45)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private initWaterRipplePool() {
    const geo = new THREE.RingGeometry(0.1, 0.25, 16);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this.waterRipplePool = [];
    for (let i = 0; i < 32; i++) {
      const mesh = new THREE.Mesh(geo, mat.clone());
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      this.scene.add(mesh);
      this.waterRipplePool.push({
        mesh,
        scale: 0.2,
        maxScale: 1.5,
        speed: 1.0,
        baseOpacity: 0.75,
        active: false,
      });
    }
  }

  public spawnWaterRipple(x: number, y: number, z: number, maxScale: number = 1.5, speed: number = 1.0, baseOpacity: number = 0.75) {
    if (this.waterRipplePool.length === 0) return;
    const item = this.waterRipplePool[this.nextRippleIndex];
    this.nextRippleIndex = (this.nextRippleIndex + 1) % this.waterRipplePool.length;

    item.mesh.position.set(x, y, z);
    item.scale = 0.15;
    item.maxScale = maxScale;
    item.speed = speed;
    item.baseOpacity = baseOpacity;
    item.active = true;
    item.mesh.visible = true;
    item.mesh.scale.set(0.15, 0.15, 1);
    (item.mesh.material as THREE.MeshBasicMaterial).opacity = baseOpacity;
  }

  private initDynamicRiverParticles() {
    const particleTex = this.createWaterParticleTexture();

    // Particle System: Dynamic River Surface Foam & Water Sparkles (240 particles drifting along +X across whole river)
    const foamCount = 240;
    const foamGeo = new THREE.BufferGeometry();
    const foamPos = new Float32Array(foamCount * 3);
    const foamCol = new Float32Array(foamCount * 3);
    this.waterFoamPositions = foamPos;
    this.waterFoamSpeeds = new Float32Array(foamCount);
    this.waterFoamOffsets = new Float32Array(foamCount);

    for (let i = 0; i < foamCount; i++) {
      const i3 = i * 3;
      foamPos[i3] = -45 + Math.random() * 90;
      foamPos[i3 + 1] = 0.055;
      foamPos[i3 + 2] = 20.0 + Math.random() * 10.0;

      this.waterFoamSpeeds[i] = 0.3 + Math.random() * 0.9;
      this.waterFoamOffsets[i] = Math.random() * Math.PI * 2;

      // Mix of soft white foam and crystal aqua sparkles
      if (i % 3 === 0) {
        foamCol[i3] = 1.0;
        foamCol[i3 + 1] = 1.0;
        foamCol[i3 + 2] = 1.0;
      } else {
        foamCol[i3] = 0.75;
        foamCol[i3 + 1] = 0.92;
        foamCol[i3 + 2] = 1.0;
      }
    }

    foamGeo.setAttribute('position', new THREE.BufferAttribute(foamPos, 3));
    foamGeo.setAttribute('color', new THREE.BufferAttribute(foamCol, 3));

    const foamMat = new THREE.PointsMaterial({
      size: 0.38,
      map: particleTex,
      transparent: true,
      opacity: 0.8,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      sizeAttenuation: true,
    });

    this.waterFoamPoints = new THREE.Points(foamGeo, foamMat);
    this.scene.add(this.waterFoamPoints);
    this.particlePointsBatches.push({ points: this.waterFoamPoints, fullCount: foamCount });

    // Initialize pooled water ripple meshes
    this.initWaterRipplePool();

    // Initialize pool of footstep water splash particles
    this.initWaterStepSplashSystem();

    // Initialize lightweight ambient atmosphere particles (floating petals & fireflies)
    this.initAmbientAtmosphereParticles();

    // Initialize rain particle streak system
    this.initRainParticleSystem();
  }

  private initRainParticleSystem() {
    const count = 750;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    this.rainPositions = pos;
    this.rainVelocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 130;
      pos[i3 + 1] = Math.random() * 38;
      pos[i3 + 2] = (Math.random() - 0.5) * 130;

      this.rainVelocities[i3] = -1.8 - Math.random() * 1.5;
      this.rainVelocities[i3 + 1] = -32 - Math.random() * 14;
      this.rainVelocities[i3 + 2] = -0.9 - Math.random() * 1.0;

      col[i3] = 0.82;
      col[i3 + 1] = 0.92;
      col[i3 + 2] = 1.0;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(8, 0, 8, 64);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
    grad.addColorStop(0.3, 'rgba(224, 242, 254, 0.85)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 1.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(6, 0, 4, 64);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.PointsMaterial({
      size: 0.68,
      map: tex,
      transparent: true,
      opacity: 0.78,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      sizeAttenuation: true,
    });

    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
    this.particlePointsBatches.push({ points: this.rainPoints, fullCount: count });
  }

  private updateRainParticles(delta: number) {
    if (!this.rainPoints || !this.rainPositions || !this.rainVelocities) return;

    if (this.currentWeather !== 'hujan') {
      this.rainPoints.visible = false;
      return;
    }

    this.rainPoints.visible = true;
    const count = this.rainPositions.length / 3;
    const pX = this.playerPosition.x;
    const pZ = this.playerPosition.z;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      this.rainPositions[i3] += this.rainVelocities[i3] * delta;
      this.rainPositions[i3 + 1] += this.rainVelocities[i3 + 1] * delta;
      this.rainPositions[i3 + 2] += this.rainVelocities[i3 + 2] * delta;

      if (this.rainPositions[i3 + 1] <= 0.02) {
        this.rainPositions[i3 + 1] = 28.0 + Math.random() * 10.0;
        this.rainPositions[i3] = pX + (Math.random() - 0.5) * 85;
        this.rainPositions[i3 + 2] = pZ + (Math.random() - 0.5) * 85;

        if (Math.random() < 0.05) {
          this.spawnWaterRipple(
            this.rainPositions[i3],
            0.03,
            this.rainPositions[i3 + 2],
            0.6 + Math.random() * 0.4,
            1.8,
            0.45
          );
        }
      }
    }

    this.rainPoints.geometry.attributes.position.needsUpdate = true;
  }

  public setWeather(weather: WeatherType) {
    if (this.currentWeather === weather) return;
    this.currentWeather = weather;

    if (weather === 'hujan') {
      sound.startRainSound(0.07);
    } else {
      sound.stopRainSound();
    }

    if (this.onWeatherChange) {
      this.onWeatherChange(weather);
    }
  }

  public toggleNextWeather(): WeatherType {
    const list: WeatherType[] = ['cerah', 'berawan', 'mendung', 'hujan', 'pasca_hujan'];
    const nextIdx = (list.indexOf(this.currentWeather) + 1) % list.length;
    const next = list[nextIdx];
    this.setWeather(next);
    return next;
  }

  public switchRandomWeather() {
    const rand = Math.random();
    let next: WeatherType = 'cerah';
    if (rand < 0.35) next = 'cerah';
    else if (rand < 0.55) next = 'berawan';
    else if (rand < 0.75) next = 'mendung';
    else if (rand < 0.90) next = 'hujan';
    else next = 'pasca_hujan';

    this.setWeather(next);
  }

  private createPollenParticleTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.35, 'rgba(254, 240, 138, 0.95)');
    grad.addColorStop(0.7, 'rgba(251, 113, 133, 0.5)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private initAmbientAtmosphereParticles() {
    const particleTex = this.createPollenParticleTexture();
    const count = 160;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    this.ambientPollenPositions = pos;
    this.ambientPollenColors = col;
    this.ambientPollenSpeeds = new Float32Array(count);
    this.ambientPollenOffsets = new Float32Array(count);
    this.ambientPollenTypes = new Uint8Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = -48 + Math.random() * 118;
      pos[i3 + 1] = 0.6 + Math.random() * 5.2;
      pos[i3 + 2] = -18 + Math.random() * 82;

      this.ambientPollenSpeeds[i] = 0.2 + Math.random() * 0.6;
      this.ambientPollenOffsets[i] = Math.random() * Math.PI * 2;

      const type = i % 3; // 0: petal (pink/white), 1: golden sunbeam mote/firefly, 2: lime pollen
      this.ambientPollenTypes[i] = type;

      if (type === 0) {
        col[i3] = 0.98;
        col[i3 + 1] = 0.72;
        col[i3 + 2] = 0.82;
      } else if (type === 1) {
        col[i3] = 0.99;
        col[i3 + 1] = 0.88;
        col[i3 + 2] = 0.42;
      } else {
        col[i3] = 0.64;
        col[i3 + 1] = 0.90;
        col[i3 + 2] = 0.32;
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.42,
      map: particleTex,
      transparent: true,
      opacity: 0.82,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      sizeAttenuation: true,
    });

    this.ambientPollenPoints = new THREE.Points(geo, mat);
    this.scene.add(this.ambientPollenPoints);
    this.particlePointsBatches.push({ points: this.ambientPollenPoints, fullCount: count });
  }

  private initWaterStepSplashSystem() {
    const particleTex = this.createWaterParticleTexture();
    const count = 150;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    this.waterStepSplashPositions = pos;
    this.waterStepSplashVelocities = new Float32Array(count * 3);
    this.waterStepSplashLifetimes = new Float32Array(count);
    this.waterStepSplashMaxLifetimes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = 0;
      pos[i3 + 1] = -100; // hidden initially
      pos[i3 + 2] = 0;

      col[i3] = 0.88;
      col[i3 + 1] = 0.96;
      col[i3 + 2] = 1.0;

      this.waterStepSplashLifetimes[i] = 999;
      this.waterStepSplashMaxLifetimes[i] = 0.45;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.38,
      map: particleTex,
      transparent: true,
      opacity: 0.88,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      sizeAttenuation: true,
    });

    this.waterStepSplashPoints = new THREE.Points(geo, mat);
    this.scene.add(this.waterStepSplashPoints);
    this.particlePointsBatches.push({ points: this.waterStepSplashPoints, fullCount: count });
  }

  public triggerWaterStepSplash(x: number, y: number, z: number, isRun: boolean = false) {
    if (
      !this.waterStepSplashPositions ||
      !this.waterStepSplashVelocities ||
      !this.waterStepSplashLifetimes ||
      !this.waterStepSplashMaxLifetimes
    ) {
      return;
    }

    // Spawn 8-12 splash droplets popping out from footstep in water
    const splashCount = isRun ? 12 : 8;
    for (let k = 0; k < splashCount; k++) {
      const idx = (this.waterStepSplashIndex + k) % 150;
      const i3 = idx * 3;

      this.waterStepSplashPositions[i3] = x + (Math.random() - 0.5) * 0.38;
      this.waterStepSplashPositions[i3 + 1] = Math.max(0.06, y + 0.08);
      this.waterStepSplashPositions[i3 + 2] = z + (Math.random() - 0.5) * 0.38;

      const angle = Math.random() * Math.PI * 2;
      const speed = isRun ? (0.65 + Math.random() * 0.95) : (0.38 + Math.random() * 0.58);
      this.waterStepSplashVelocities[i3] = Math.cos(angle) * speed;
      this.waterStepSplashVelocities[i3 + 1] = isRun ? (1.2 + Math.random() * 1.0) : (0.7 + Math.random() * 0.7);
      this.waterStepSplashVelocities[i3 + 2] = Math.sin(angle) * speed;

      this.waterStepSplashLifetimes[idx] = 0;
      this.waterStepSplashMaxLifetimes[idx] = 0.28 + Math.random() * 0.22;
    }
    this.waterStepSplashIndex = (this.waterStepSplashIndex + splashCount) % 150;

    // Spawn expanding water ripple ring on river surface at foot position via pool
    this.spawnWaterRipple(x, 0.058, z, isRun ? 2.2 : 1.5, isRun ? 1.6 : 1.1, 0.75);

    // Play wet water step sound
    sound.playWaterStep();
  }

  private updateWaterEffects(elapsedTime: number, delta: number, timeOfDay: number = 12.0) {
    // 1. Flow texture along the river channel (+X direction) with current acceleration during rain
    const rainFlowBoost = this.currentWeather === 'hujan' ? 0.22 : (this.currentWeather === 'pasca_hujan' ? 0.16 : 0.12);
    if (this.riverWaterTexture) {
      this.riverWaterTexture.offset.x -= delta * (rainFlowBoost * (0.8 + this.currentWindStrength * 0.25));
      this.riverWaterTexture.offset.y = Math.sin(elapsedTime * (this.currentWeather === 'hujan' ? 1.6 : 0.8)) * 0.035;
    }

    // 1b. Raindrops rippling naturally on the river surface during rain
    if (this.currentWeather === 'hujan' && Math.random() < 0.25) {
      const rx = -55 + Math.random() * 120;
      const rz = 20.0 + Math.random() * 9.5;
      this.spawnWaterRipple(rx, 0.058, rz, 1.2 + Math.random() * 0.6, 1.4, 0.45);
    }

    // 2. Animate dynamic river current surface foam and sparkles drifting downstream (+X)
    const pRatio = this.qualityConfig.particleRatio;
    if (this.waterFoamPoints && this.waterFoamPositions && this.waterFoamSpeeds && this.waterFoamOffsets) {
      const pos = this.waterFoamPositions;
      const speeds = this.waterFoamSpeeds;
      const offsets = this.waterFoamOffsets;
      const count = Math.max(1, Math.round(speeds.length * pRatio));

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        pos[i3] += (1.2 + speeds[i]) * delta;
        pos[i3 + 2] += Math.sin(elapsedTime * 2.2 + offsets[i]) * 0.008;
        pos[i3 + 1] = 0.055 + Math.sin(elapsedTime * 2.8 + offsets[i]) * 0.004;

        if (pos[i3] > 45) {
          pos[i3] = -45;
          pos[i3 + 2] = 20.0 + Math.random() * 10.0;
        }
      }

      const foamAttr = this.waterFoamPoints.geometry.attributes.position as THREE.BufferAttribute;
      foamAttr.needsUpdate = true;
    }

    // 3. Animate footstep water splash particles
    if (
      this.waterStepSplashPoints &&
      this.waterStepSplashPositions &&
      this.waterStepSplashVelocities &&
      this.waterStepSplashLifetimes &&
      this.waterStepSplashMaxLifetimes
    ) {
      const pos = this.waterStepSplashPositions;
      const vel = this.waterStepSplashVelocities;
      const life = this.waterStepSplashLifetimes;
      const maxLife = this.waterStepSplashMaxLifetimes;
      const count = life.length;
      let anySplashUpdated = false;

      for (let i = 0; i < count; i++) {
        if (life[i] < maxLife[i]) {
          const i3 = i * 3;
          life[i] += delta;
          pos[i3] += vel[i3] * delta;
          pos[i3 + 1] += vel[i3 + 1] * delta;
          pos[i3 + 2] += vel[i3 + 2] * delta;
          vel[i3 + 1] -= 7.5 * delta;

          if (life[i] >= maxLife[i] || pos[i3 + 1] < 0.04) {
            pos[i3 + 1] = -100;
            life[i] = 999;
          }
          anySplashUpdated = true;
        }
      }

      if (anySplashUpdated) {
        const posAttr = this.waterStepSplashPoints.geometry.attributes.position as THREE.BufferAttribute;
        posAttr.needsUpdate = true;
      }
    }

    // 4a. Animate static ambient stair base water ripples
    for (const ripple of this.stairBaseRipples) {
      ripple.scale += ripple.speed * delta;
      if (ripple.scale >= ripple.maxScale) {
        ripple.scale = 0.15;
      }
      ripple.mesh.scale.set(ripple.scale, ripple.scale, 1);
      const alpha = Math.max(0, (1 - ripple.scale / ripple.maxScale) * ripple.baseOpacity);
      (ripple.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
    }

    // 4b. Animate pooled dynamic footstep ripples on river surface
    for (const ripple of this.waterRipplePool) {
      if (!ripple.active) continue;
      ripple.scale += ripple.speed * delta;
      if (ripple.scale >= ripple.maxScale) {
        ripple.active = false;
        ripple.mesh.visible = false;
      } else {
        ripple.mesh.scale.set(ripple.scale, ripple.scale, 1);
        const alpha = Math.max(0, (1 - ripple.scale / ripple.maxScale) * ripple.baseOpacity);
        (ripple.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
      }
    }

    // 5. Animate ambient environmental pollen, sakura petals, and night fireflies
    if (
      this.ambientPollenPoints &&
      this.ambientPollenPositions &&
      this.ambientPollenColors &&
      this.ambientPollenSpeeds &&
      this.ambientPollenOffsets &&
      this.ambientPollenTypes
    ) {
      const pos = this.ambientPollenPositions;
      const col = this.ambientPollenColors;
      const speeds = this.ambientPollenSpeeds;
      const offsets = this.ambientPollenOffsets;
      const types = this.ambientPollenTypes;
      const count = Math.max(1, Math.round(speeds.length * pRatio));
      const isNight = timeOfDay < 6.0 || timeOfDay > 18.0;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const type = types[i];

        if (type === 0) {
          pos[i3] += Math.sin(elapsedTime * 1.5 + offsets[i]) * 0.012 + 0.008;
          pos[i3 + 1] -= (0.15 + speeds[i] * 0.2) * delta;
          pos[i3 + 2] += Math.cos(elapsedTime * 1.2 + offsets[i]) * 0.01;

          if (pos[i3 + 1] < 0.2) {
            pos[i3 + 1] = 4.8 + Math.random() * 1.8;
            pos[i3] = -48 + Math.random() * 118;
          }
        } else if (type === 1) {
          pos[i3] += Math.sin(elapsedTime * 2.2 + offsets[i]) * 0.015;
          pos[i3 + 1] += Math.sin(elapsedTime * 2.8 + offsets[i]) * 0.012 + 0.004;
          pos[i3 + 2] += Math.cos(elapsedTime * 1.8 + offsets[i]) * 0.015;

          if (pos[i3 + 1] > 6.0) {
            pos[i3 + 1] = 0.5 + Math.random() * 1.5;
          }

          if (isNight) {
            col[i3] = 0.65 + Math.sin(elapsedTime * 4.0 + offsets[i]) * 0.3;
            col[i3 + 1] = 0.95;
            col[i3 + 2] = 0.25;
          } else {
            col[i3] = 0.99;
            col[i3 + 1] = 0.88;
            col[i3 + 2] = 0.42;
          }
        } else {
          pos[i3] += Math.cos(elapsedTime * 1.8 + offsets[i]) * 0.014;
          pos[i3 + 1] += Math.sin(elapsedTime * 1.4 + offsets[i]) * 0.008;
          pos[i3 + 2] += Math.sin(elapsedTime * 1.8 + offsets[i]) * 0.014;
        }
      }

      const posAttr = this.ambientPollenPoints.geometry.attributes.position as THREE.BufferAttribute;
      posAttr.needsUpdate = true;
      if (isNight) {
        const colAttr = this.ambientPollenPoints.geometry.attributes.color as THREE.BufferAttribute;
        colAttr.needsUpdate = true;
      }
    }
  }

  // --- PROCEDURAL WEATHERED STONE & MOSS TEXTURE FOR TANGGUL ---
  private createWeatheredTanggulTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // 1. Base aged slate stone/concrete gradient (subtle vertical weathering)
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 512);
    baseGrad.addColorStop(0, '#64748B');   // Lighter, sun-bleached top coping
    baseGrad.addColorStop(0.35, '#475569'); // Mid concrete stone
    baseGrad.addColorStop(0.75, '#334155'); // Darker damp lower wall
    baseGrad.addColorStop(1.0, '#1E293B');  // Wet base waterline
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 512, 512);

    // 2. Micro-aggregate stone flecks
    for (let i = 0; i < 1800; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 512;
      const rSize = 1.0 + Math.random() * 2.2;
      const alpha = 0.08 + Math.random() * 0.16;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 255, 255, ${alpha})` : `rgba(15, 23, 42, ${alpha * 1.5})`;
      ctx.fillRect(rx, ry, rSize, rSize);
    }

    // 3. Vertical rain drip streaks & water stains (noda tetesan air hujan)
    for (let x = 16; x < 512; x += 22 + (x % 17)) {
      const dripLen = 140 + Math.random() * 260;
      const dripGrad = ctx.createLinearGradient(x, 40, x, 40 + dripLen);
      dripGrad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
      dripGrad.addColorStop(0.5, 'rgba(30, 41, 59, 0.35)');
      dripGrad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
      ctx.fillStyle = dripGrad;
      ctx.fillRect(x, 40, 3.5 + (x % 3) * 1.5, dripLen);
    }

    // 4. Subtle masonry joint lines & hairline stone fissures
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.lineWidth = 1.6;
    for (let y = 128; y < 512; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    // Vertical staggered joints
    for (let r = 0; r < 4; r++) {
      const y0 = r * 128;
      const xOffset = (r % 2) * 128;
      for (let x = xOffset; x <= 512; x += 256) {
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.lineTo(x, y0 + 128);
        ctx.stroke();
      }
    }

    // 5. Irregular Green Moss at the Bottom (lumut hijau yang tumbuh di bagian bawah tembok dekat air)
    for (let x = 0; x < 512; x += 6) {
      const mossHeight = 65 + Math.sin(x * 0.08) * 28 + Math.cos(x * 0.17) * 18 + Math.random() * 12;
      const mossGrad = ctx.createLinearGradient(x, 512 - mossHeight, x, 512);
      mossGrad.addColorStop(0, 'rgba(21, 128, 61, 0.0)');
      mossGrad.addColorStop(0.35, 'rgba(22, 101, 52, 0.65)');
      mossGrad.addColorStop(0.75, 'rgba(21, 128, 61, 0.88)');
      mossGrad.addColorStop(1.0, 'rgba(20, 83, 45, 0.98)');
      ctx.fillStyle = mossGrad;
      ctx.fillRect(x, 512 - mossHeight, 9, mossHeight);
    }

    // 6. Moss clusters and micro-droplets
    for (let k = 0; k < 120; k++) {
      const mx = Math.random() * 512;
      const my = 420 + Math.random() * 85;
      const mr = 2.5 + Math.random() * 5.0;
      ctx.fillStyle = k % 2 === 0 ? 'rgba(74, 222, 128, 0.75)' : 'rgba(22, 101, 52, 0.85)';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  // --- NATURAL RIVER STONES & BOULDERS SCATTERED IN RIVERBED & WATERLINES ---
  private buildRiverStonesAndBoulders(parentGroup: THREE.Group) {
    const wetRockMat = new THREE.MeshStandardMaterial({
      color: 0x334155, // Dark wet slate rock
      roughness: 0.14, // Wet glossy sheen in river water
      metalness: 0.10,
    });
    const dryRockMat = new THREE.MeshStandardMaterial({
      color: 0x64748B, // Dry shore stone
      roughness: 0.85,
    });
    const mossMat = new THREE.MeshStandardMaterial({
      color: 0x15803D, // Lush green moss cap
      roughness: 0.90,
    });

    const stoneConfigs: { x: number; z: number; r: number; wet: boolean; moss: boolean }[] = [
      // Shallows near Left Tunnel (-70 to -40)
      { x: -62, z: 23.5, r: 0.85, wet: true, moss: true },
      { x: -55, z: 26.5, r: 0.65, wet: true, moss: false },
      { x: -48, z: 22.0, r: 1.10, wet: true, moss: true },
      { x: -44, z: 27.8, r: 0.55, wet: true, moss: false },
      { x: -38, z: 24.2, r: 0.95, wet: true, moss: true },

      // Around Bridge 1 footings & stairs
      { x: -30, z: 21.0, r: 0.75, wet: false, moss: true },
      { x: -28.5, z: 28.5, r: 0.85, wet: true, moss: true },
      { x: -21.0, z: 22.2, r: 0.70, wet: true, moss: false },
      { x: -19.5, z: 27.5, r: 0.90, wet: true, moss: true },
      { x: -15.5, z: 23.0, r: 0.60, wet: true, moss: false },
      { x: -11.0, z: 26.8, r: 1.25, wet: true, moss: true }, // Big river boulder

      // Center river channel (-8 to +10)
      { x: -6.5, z: 22.5, r: 0.80, wet: true, moss: true },
      { x: -2.0, z: 26.0, r: 0.50, wet: true, moss: false },
      { x: 3.5, z: 23.8, r: 1.05, wet: true, moss: true },
      { x: 8.0, z: 27.0, r: 0.75, wet: true, moss: true },
      { x: 11.5, z: 22.0, r: 0.65, wet: true, moss: false },

      // Around Bridge 2 & Right Stairs (+15 to +40)
      { x: 16.0, z: 28.2, r: 0.90, wet: true, moss: true },
      { x: 21.0, z: 21.8, r: 0.80, wet: true, moss: false },
      { x: 28.8, z: 27.5, r: 0.70, wet: true, moss: true },
      { x: 33.5, z: 23.5, r: 1.15, wet: true, moss: true },
      { x: 39.0, z: 26.0, r: 0.85, wet: true, moss: true },

      // Toward East Water Tunnel (+45 to +80)
      { x: 47, z: 22.8, r: 0.75, wet: true, moss: false },
      { x: 54, z: 27.2, r: 0.95, wet: true, moss: true },
      { x: 62, z: 24.0, r: 1.30, wet: true, moss: true }, // Big river boulder
      { x: 71, z: 26.5, r: 0.70, wet: true, moss: false },
      { x: 79, z: 23.2, r: 0.85, wet: true, moss: true },
    ];

    stoneConfigs.forEach((cfg, idx) => {
      const stoneGroup = new THREE.Group();
      stoneGroup.position.set(cfg.x, -0.22, cfg.z);

      // Deformed organic rock geometry
      const rockGeo = new THREE.DodecahedronGeometry(cfg.r, 1);
      const posAttr = rockGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        const vz = posAttr.getZ(i);
        const noise = 1.0 + Math.sin(vx * 4.0 + vz * 3.0 + idx) * 0.18;
        posAttr.setXYZ(i, vx * noise, vy * 0.7 * noise, vz * 1.15 * noise);
      }
      rockGeo.computeVertexNormals();

      const rockMesh = new THREE.Mesh(rockGeo, cfg.wet ? wetRockMat : dryRockMat);
      rockMesh.castShadow = true;
      rockMesh.receiveShadow = true;
      rockMesh.rotation.set((idx * 0.7) % 0.8, (idx * 1.618) % (Math.PI * 2), (idx * 0.5) % 0.6);
      stoneGroup.add(rockMesh);

      // Green moss cap on top face
      if (cfg.moss) {
        const mossGeo = new THREE.DodecahedronGeometry(cfg.r * 0.88, 1);
        const mPos = mossGeo.attributes.position;
        for (let i = 0; i < mPos.count; i++) {
          const vx = mPos.getX(i);
          const vy = mPos.getY(i);
          const vz = mPos.getZ(i);
          mPos.setXYZ(i, vx * 0.95, vy * 0.45, vz * 0.95);
        }
        mossGeo.computeVertexNormals();
        const mossMesh = new THREE.Mesh(mossGeo, mossMat);
        mossMesh.position.y = cfg.r * 0.28;
        mossMesh.receiveShadow = true;
        stoneGroup.add(mossMesh);
      }

      parentGroup.add(stoneGroup);
    });
  }

  // --- WILD FERNS & WALL CREEPERS SPROUTING ALONG TANGGUL CREVICES ---
  private buildRiverWallCreepers(parentGroup: THREE.Group) {
    const fernMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const fernGeo = new THREE.ConeGeometry(0.24, 0.55, 4);

    // Sprout wild creeping ferns along the base of north & south tanggul walls
    const creeperX = [-60, -48, -36, -18, -8, 2, 9, 18, 32, 44, 56, 68];
    creeperX.forEach((cx, idx) => {
      // North wall base (z: 19.1)
      const nGroup = new THREE.Group();
      nGroup.position.set(cx, 0.05, 19.1);
      for (let k = 0; k < 3; k++) {
        const f = new THREE.Mesh(fernGeo, fernMat);
        f.rotation.set(0.4 + (k * 0.2), (k * 1.8) + idx, -0.3 + (k * 0.2));
        f.scale.set(0.75 + (k * 0.15), 0.85 + (k * 0.2), 0.75);
        nGroup.add(f);
      }
      parentGroup.add(nGroup);

      // South wall base (z: 30.2)
      const sGroup = new THREE.Group();
      sGroup.position.set(cx + 3.0, 0.05, 30.2);
      for (let k = 0; k < 3; k++) {
        const f = new THREE.Mesh(fernGeo, fernMat);
        f.rotation.set(-0.4 - (k * 0.2), (k * 1.8) + idx, 0.3 - (k * 0.2));
        f.scale.set(0.75 + (k * 0.15), 0.85 + (k * 0.2), 0.75);
        sGroup.add(f);
      }
      parentGroup.add(sGroup);
    });
  }

  // --- FALLING DRY LEAVES PARTICLE SYSTEM ---
  private initFallingLeaves() {
    const count = 90;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    this.fallingLeavesPositions = pos;
    this.fallingLeavesVelocities = new Float32Array(count * 3);
    this.fallingLeavesPhases = new Float32Array(count);

    const leafPalette = [
      new THREE.Color(0xD97706), // Amber gold
      new THREE.Color(0xB45309), // Warm rust brown
      new THREE.Color(0x92400E), // Deep autumn leaf
      new THREE.Color(0xCA8A04), // Bright gold
      new THREE.Color(0x65A30D), // Olive lime
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = -50 + Math.random() * 110;
      pos[i3 + 1] = 0.5 + Math.random() * 8.5;
      pos[i3 + 2] = -22 + Math.random() * 95;

      this.fallingLeavesVelocities[i3] = 0.4 + Math.random() * 0.7; // drift X
      this.fallingLeavesVelocities[i3 + 1] = -0.45 - Math.random() * 0.55; // fall Y
      this.fallingLeavesVelocities[i3 + 2] = (Math.random() - 0.5) * 0.4; // drift Z
      this.fallingLeavesPhases[i] = Math.random() * Math.PI * 2;

      const c = leafPalette[i % leafPalette.length];
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    // Procedural small fluttering leaf texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(16, 16, 5, 12, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.PointsMaterial({
      size: 0.46,
      map: tex,
      transparent: true,
      opacity: 0.88,
      vertexColors: true,
      depthWrite: false,
    });

    this.fallingLeavesPoints = new THREE.Points(geo, mat);
    this.scene.add(this.fallingLeavesPoints);
    this.particlePointsBatches.push({ points: this.fallingLeavesPoints, fullCount: count });
  }

  private updateFallingLeaves(delta: number, elapsedTime: number) {
    if (!this.fallingLeavesPoints || !this.fallingLeavesPositions || !this.fallingLeavesVelocities || !this.fallingLeavesPhases) return;
    const pos = this.fallingLeavesPositions;
    const vel = this.fallingLeavesVelocities;
    const phases = this.fallingLeavesPhases;
    const count = Math.max(1, Math.round(phases.length * this.qualityConfig.particleRatio));
    const wind = this.currentWindStrength;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const phase = phases[i];

      pos[i3] += (vel[i3] * wind + Math.sin(elapsedTime * 2.2 + phase) * 0.35) * delta;
      pos[i3 + 1] += vel[i3 + 1] * delta;
      pos[i3 + 2] += (vel[i3 + 2] + Math.cos(elapsedTime * 1.8 + phase) * 0.35) * delta;

      if (pos[i3 + 1] < 0.05) {
        pos[i3] = -50 + Math.random() * 110;
        pos[i3 + 1] = 6.0 + Math.random() * 4.0;
        pos[i3 + 2] = -22 + Math.random() * 95;
      }
    }

    const posAttr = this.fallingLeavesPoints.geometry.attributes.position as THREE.BufferAttribute;
    posAttr.needsUpdate = true;
  }

  // --- LIVING CREATURES (BUTTERFLIES, DRAGONFLIES, AND BIRDS) ---
  private initEnvironmentalCreatures() {
    // 1. BUTTERFLIES (Flitting around flowers in Taman Senja and gardens)
    const wingMat = new THREE.MeshStandardMaterial({
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    const wingGeo = new THREE.PlaneGeometry(0.18, 0.22);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.9 });
    const bodyGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6);

    const butterflySpots = [
      { cx: 58, cz: 2, color: 0xF97316 }, // Monarch orange in Taman Senja
      { cx: 66, cz: -4, color: 0xFDE047 }, // Swallowtail yellow
      { cx: 72, cz: 5, color: 0x0EA5E9 }, // Morpho blue
      { cx: 52, cz: -6, color: 0xEC4899 }, // Pink butterfly
      { cx: -12, cz: 8, color: 0xA855F7 }, // Purple butterfly near village green
      { cx: 8, cz: 10, color: 0xF59E0B }, // Amber butterfly near Saung
      { cx: -42, cz: 38, color: 0x10B981 }, // Emerald butterfly near Kebun
      { cx: 36, cz: 12, color: 0x38BDF8 }, // Sky blue butterfly
    ];

    this.butterflies = [];
    butterflySpots.forEach((spot, i) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(spot.cx, 0.8 + (i % 3) * 0.3, spot.cz);

      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.rotation.x = Math.PI / 2;
      bGroup.add(body);

      const bWingMat = wingMat.clone();
      bWingMat.color.setHex(spot.color);

      const lWing = new THREE.Mesh(wingGeo, bWingMat);
      lWing.position.set(-0.09, 0.02, 0);
      lWing.rotation.x = -Math.PI / 2;
      bGroup.add(lWing);

      const rWing = new THREE.Mesh(wingGeo, bWingMat);
      rWing.position.set(0.09, 0.02, 0);
      rWing.rotation.x = -Math.PI / 2;
      bGroup.add(rWing);

      this.scene.add(bGroup);
      this.butterflies.push({
        group: bGroup,
        leftWing: lWing,
        rightWing: rWing,
        centerX: spot.cx,
        centerZ: spot.cz,
        radius: 2.2 + (i % 3) * 0.8,
        speed: 1.2 + (i % 3) * 0.4,
        phase: i * 1.618,
      });
    });

    // 2. DRAGONFLIES (Hovering and darting over river and empang)
    const dfBodyMat = new THREE.MeshStandardMaterial({ color: 0x06B6D4, metalness: 0.8, roughness: 0.2 });
    const dfWingMat = new THREE.MeshStandardMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
    const dfBodyGeo = new THREE.CylinderGeometry(0.015, 0.012, 0.32, 6);
    const dfWingGeo = new THREE.PlaneGeometry(0.24, 0.06);

    const dragonflySpots = [
      { cx: -28, cz: 24.5 },
      { cx: -5, cz: 25.5 },
      { cx: 18, cz: 24.0 },
      { cx: 35, cz: 25.0 },
      { cx: 22, cz: 68.0 }, // Empang
      { cx: 25, cz: 74.0 }, // Empang
    ];

    this.dragonflies = [];
    dragonflySpots.forEach((ds, i) => {
      const dfGroup = new THREE.Group();
      dfGroup.position.set(ds.cx, 0.45 + (i % 3) * 0.2, ds.cz);

      const dfBody = new THREE.Mesh(dfBodyGeo, dfBodyMat);
      dfBody.rotation.x = Math.PI / 2;
      dfGroup.add(dfBody);

      const wings: THREE.Mesh[] = [];
      for (let w = 0; w < 4; w++) {
        const wing = new THREE.Mesh(dfWingGeo, dfWingMat);
        const sign = w % 2 === 0 ? -1 : 1;
        wing.position.set(sign * 0.13, 0.03, (w < 2 ? -0.04 : 0.04));
        wing.rotation.x = -Math.PI / 2;
        dfGroup.add(wing);
        wings.push(wing);
      }

      this.scene.add(dfGroup);
      this.dragonflies.push({
        group: dfGroup,
        wings,
        centerX: ds.cx,
        centerZ: ds.cz,
        speed: 2.0 + (i % 2) * 0.8,
        phase: i * 2.1,
      });
    });

    // 3. FLOCK OF BIRDS (Graceful high-altitude soarers)
    const birdRoot = new THREE.Group();
    birdRoot.position.set(0, 52, 0);
    this.birdFlockRoot = birdRoot;

    const birdBodyMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.8 });
    const birdBodyGeo = new THREE.ConeGeometry(0.14, 0.65, 5);
    const birdWingGeo = new THREE.PlaneGeometry(0.55, 0.22);

    this.flockOfBirds = [];
    const birdOffsets = [
      new THREE.Vector3(0, 0, 0),       // Leader
      new THREE.Vector3(-2.2, -0.4, 1.8), // Left 1
      new THREE.Vector3(2.2, -0.2, 1.8),  // Right 1
      new THREE.Vector3(-4.4, -0.8, 3.6), // Left 2
      new THREE.Vector3(4.4, -0.6, 3.6),  // Right 2
    ];

    birdOffsets.forEach((off) => {
      const bGroup = new THREE.Group();
      bGroup.position.copy(off);

      const body = new THREE.Mesh(birdBodyGeo, birdBodyMat);
      body.rotation.x = Math.PI / 2;
      bGroup.add(body);

      const lWing = new THREE.Mesh(birdWingGeo, birdBodyMat);
      lWing.position.set(-0.32, 0.04, 0);
      lWing.rotation.x = -Math.PI / 2;
      bGroup.add(lWing);

      const rWing = new THREE.Mesh(birdWingGeo, birdBodyMat);
      rWing.position.set(0.32, 0.04, 0);
      rWing.rotation.x = -Math.PI / 2;
      bGroup.add(rWing);

      birdRoot.add(bGroup);
      this.flockOfBirds.push({ group: bGroup, leftWing: lWing, rightWing: rWing, offset: off });
    });

    this.scene.add(birdRoot);
  }

  private updateEnvironmentalCreatures(elapsedTime: number, delta: number) {
    // 1. Butterflies: flitting in gentle sine loops and flapping wings
    for (const b of this.butterflies) {
      const angle = elapsedTime * b.speed + b.phase;
      b.group.position.x = b.centerX + Math.cos(angle) * b.radius;
      b.group.position.z = b.centerZ + Math.sin(angle * 1.2) * (b.radius * 0.7);
      b.group.position.y = 0.65 + Math.sin(elapsedTime * 3.5 + b.phase) * 0.25;
      b.group.rotation.y = -angle + Math.PI / 2;

      // Wing flap
      const flap = Math.sin(elapsedTime * 18.0 + b.phase) * 0.75;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    // 2. Dragonflies: quick agile darting & hovering
    for (const df of this.dragonflies) {
      const dartAngle = elapsedTime * df.speed + df.phase;
      // Irregular darting motion
      const dartJitter = Math.sin(elapsedTime * 6.0 + df.phase) * 0.4;
      df.group.position.x = df.centerX + Math.cos(dartAngle) * 3.5 + dartJitter;
      df.group.position.z = df.centerZ + Math.sin(dartAngle * 0.8) * 1.8;
      df.group.position.y = 0.35 + Math.sin(elapsedTime * 4.2 + df.phase) * 0.14;
      df.group.rotation.y = -dartAngle + Math.PI / 2;

      // Rapid flutter
      const wingFlutter = Math.sin(elapsedTime * 38.0 + df.phase) * 0.45;
      df.wings[0].rotation.z = wingFlutter;
      df.wings[1].rotation.z = -wingFlutter;
      df.wings[2].rotation.z = -wingFlutter;
      df.wings[3].rotation.z = wingFlutter;
    }

    // 3. Birds: soaring in wide sweeping circles across the horizon
    if (this.birdFlockRoot) {
      const flockAngle = elapsedTime * 0.12;
      this.birdFlockRoot.position.x = Math.cos(flockAngle) * 85;
      this.birdFlockRoot.position.z = Math.sin(flockAngle) * 65 + 15;
      this.birdFlockRoot.rotation.y = -flockAngle + Math.PI / 2;

      // Gentle wing flaps
      for (const bird of this.flockOfBirds) {
        const flap = Math.sin(elapsedTime * 5.5 + bird.offset.x) * 0.38;
        bird.leftWing.rotation.z = flap;
        bird.rightWing.rotation.z = -flap;
      }
    }
  }

  // --- RIVER MIST (POETIC MORNING & POST-RAIN RIVER STEAM) ---
  private initRiverMist() {
    this.riverMistGroup = new THREE.Group();
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(224, 242, 254, 0.45)');
    grad.addColorStop(0.5, 'rgba(240, 249, 255, 0.22)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const mistTex = new THREE.CanvasTexture(canvas);
    mistTex.colorSpace = THREE.SRGBColorSpace;

    const mistMat = new THREE.MeshBasicMaterial({
      map: mistTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });

    this.riverMistPlanes = [];
    const mistGeo = new THREE.PlaneGeometry(36, 10);
    for (let i = 0; i < 4; i++) {
      const plane = new THREE.Mesh(mistGeo, mistMat.clone());
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(-45 + i * 30, 0.28, 25.0);
      this.riverMistGroup.add(plane);
      this.riverMistPlanes.push({
        mesh: plane,
        speed: 0.6 + i * 0.15,
        baseAlpha: 0.38,
      });
    }

    this.scene.add(this.riverMistGroup);
  }

  // --- SKY SUN & MOON DISCS MATCHING THE LIVE SOLAR ARC ---
  private initCelestialBodies() {
    // 1. Inner Solar Corona & Soft Feathered Star-Glow (256x256)
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 256;
    haloCanvas.height = 256;
    const hCtx = haloCanvas.getContext('2d')!;
    hCtx.clearRect(0, 0, 256, 256);

    const hGrad = hCtx.createRadialGradient(128, 128, 8, 128, 128, 124);
    hGrad.addColorStop(0.0, 'rgba(255, 255, 240, 1.0)');
    hGrad.addColorStop(0.18, 'rgba(255, 245, 198, 0.88)');
    hGrad.addColorStop(0.42, 'rgba(253, 218, 132, 0.40)');
    hGrad.addColorStop(0.72, 'rgba(251, 180, 96, 0.12)');
    hGrad.addColorStop(1.0, 'rgba(251, 146, 60, 0.0)');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 256, 256);

    // Subtle soft optical diffraction glow rays (smoothly blurred, zero hard triangles)
    hCtx.save();
    hCtx.translate(128, 128);
    for (let r = 0; r < 8; r++) {
      hCtx.save();
      hCtx.rotate((r * Math.PI) / 4 + 0.18);
      const rGrad = hCtx.createLinearGradient(0, 0, 118, 0);
      rGrad.addColorStop(0.0, 'rgba(255, 248, 214, 0.24)');
      rGrad.addColorStop(0.45, 'rgba(254, 224, 138, 0.08)');
      rGrad.addColorStop(1.0, 'rgba(254, 224, 138, 0.0)');
      hCtx.fillStyle = rGrad;
      hCtx.beginPath();
      hCtx.moveTo(0, -5);
      hCtx.quadraticCurveTo(58, -2, 118, 0);
      hCtx.quadraticCurveTo(58, 2, 0, 5);
      hCtx.closePath();
      hCtx.fill();
      hCtx.restore();
    }
    hCtx.restore();

    const haloTex = new THREE.CanvasTexture(haloCanvas);
    haloTex.colorSpace = THREE.SRGBColorSpace;
    this.sunHaloTexture = haloTex;

    // 2. Outer Warm Atmospheric Solar Scatter (NormalBlending prevents cyan clipping against bright blue skies)
    const auraCanvas = document.createElement('canvas');
    auraCanvas.width = 256;
    auraCanvas.height = 256;
    const aCtx = auraCanvas.getContext('2d')!;
    const aGrad = aCtx.createRadialGradient(128, 128, 6, 128, 128, 126);
    aGrad.addColorStop(0.0, 'rgba(255, 251, 224, 0.72)');
    aGrad.addColorStop(0.28, 'rgba(254, 232, 165, 0.42)');
    aGrad.addColorStop(0.60, 'rgba(253, 198, 118, 0.16)');
    aGrad.addColorStop(1.0, 'rgba(253, 186, 116, 0.0)');
    aCtx.fillStyle = aGrad;
    aCtx.fillRect(0, 0, 256, 256);

    const auraTex = new THREE.CanvasTexture(auraCanvas);
    auraTex.colorSpace = THREE.SRGBColorSpace;
    this.sunAuraTexture = auraTex;

    this.sunDiscGroup = new THREE.Group();

    const auraMat = new THREE.SpriteMaterial({
      map: auraTex,
      color: 0xFFE8B0,
      transparent: true,
      opacity: 0.78,
      blending: THREE.NormalBlending,
      depthWrite: false,
      fog: false,
    });
    this.sunAuraSprite = new THREE.Sprite(auraMat);
    this.sunAuraSprite.scale.set(56, 56, 1);
    this.sunDiscGroup.add(this.sunAuraSprite);

    this.sunCoreMat = new THREE.MeshBasicMaterial({
      color: 0xFFF9DC,
      transparent: true,
      opacity: 0.96,
      fog: false,
      depthWrite: false,
    });
    const sunCore = new THREE.Mesh(new THREE.SphereGeometry(4.4, 24, 18), this.sunCoreMat);
    this.sunDiscGroup.add(sunCore);

    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xFDE68A,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.sunHaloSprite = new THREE.Sprite(haloMat);
    this.sunHaloSprite.scale.set(28, 28, 1);
    this.sunDiscGroup.add(this.sunHaloSprite);
    this.scene.add(this.sunDiscGroup);

    const moonMat = new THREE.MeshBasicMaterial({
      color: 0xE2E8F0,
      transparent: true,
      opacity: 0.0,
      fog: false,
      depthWrite: false,
    });
    this.moonMesh = new THREE.Mesh(new THREE.SphereGeometry(4.2, 18, 14), moonMat);
    this.scene.add(this.moonMesh);
  }

  // --- VOLUMETRIC ATMOSPHERIC SUNBEAMS / GOD RAYS (FRESNEL-SOFTENED, ZERO HARD POLYGON EDGES) ---
  private initGodRays() {
    this.godRaysGroup = new THREE.Group();

    // Smoothly tapered shafts with Fresnel normal-to-view rolloff so cylinder edges NEVER appear sharp
    const rayGeo = new THREE.CylinderGeometry(1.6, 5.4, 48, 24, 1, true);
    for (let i = 0; i < 8; i++) {
      const rayMat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(0xFFEDD5) },
          uOpacity: { value: 0.0 },
          uPhase: { value: i * 1.15 },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vViewNormal;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vViewNormal = normalize(normalMatrix * normal);
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vViewPos = mvPos.xyz;
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uOpacity;
          uniform float uPhase;
          varying vec2 vUv;
          varying vec3 vViewNormal;
          varying vec3 vViewPos;
          void main() {
            vec3 viewDir = normalize(-vViewPos);
            float facing = abs(dot(normalize(vViewNormal), viewDir));
            // Smooth Fresnel edge falloff: completely invisible along lateral silhouettes (zero hard wedges!)
            float edgeFade = pow(facing, 2.9);
            // Smooth longitudinal taper at both top and bottom ends
            float lenFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.24, vUv.y);
            // Fade softly when camera is close to or looking straight inside a shaft
            float nearFade = smoothstep(8.0, 22.0, length(vViewPos));
            // Subtle organic wispy light striations
            float streak = 0.72 + 0.28 * sin(vUv.x * 18.84955 + uPhase) * cos(vUv.x * 12.56637 - uPhase * 0.65);
            float alpha = edgeFade * lenFade * nearFade * streak * uOpacity;
            if (alpha < 0.002) discard;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
        blending: THREE.AdditiveBlending,
      });

      const ray = new THREE.Mesh(rayGeo, rayMat);
      const angle = (i * Math.PI * 2) / 8;
      const spreadR = 18 + (i % 3) * 9;
      ray.position.set(Math.cos(angle) * spreadR, 0, Math.sin(angle) * spreadR);
      ray.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.025;
      this.godRaysGroup.add(ray);
      this.godRaysMeshes.push(ray);
    }
    this.scene.add(this.godRaysGroup);
  }

  // --- TALL WILD GRASS & ILALANG REEDS WITH FEATHERY PLUMES & WIND SHADER ---
  public buildTallGrassAndIlalang() {
    const bladeGeo = new THREE.BufferGeometry();
    const positions: number[] = [];
    const uvs: number[] = [];
    const normals: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    // Curved 3-segment grass stalk + feathery silver-gold panicle plume
    const stalkPts = [
      { y: 0.0, x: 0.0, hw: 0.055, c: [0.35, 0.52, 0.24] },
      { y: 0.36, x: 0.03, hw: 0.042, c: [0.55, 0.78, 0.32] },
      { y: 0.74, x: 0.09, hw: 0.028, c: [0.76, 0.90, 0.45] },
      { y: 1.05, x: 0.16, hw: 0.052, c: [0.95, 0.92, 0.76] },
    ];
    for (let s = 0; s < stalkPts.length; s++) {
      const pt = stalkPts[s];
      positions.push(pt.x - pt.hw, pt.y, 0, pt.x + pt.hw, pt.y, 0);
      uvs.push(0, s / 4, 1, s / 4);
      normals.push(0, 0.35, 0.94, 0, 0.35, 0.94);
      colors.push(pt.c[0], pt.c[1], pt.c[2], pt.c[0], pt.c[1], pt.c[2]);
    }
    // Feathered tip vertex
    positions.push(0.24, 1.38, 0);
    uvs.push(0.5, 1.0);
    normals.push(0, 0.45, 0.89);
    colors.push(1.0, 0.98, 0.88);

    indices.push(
      0, 1, 3, 0, 3, 2,
      2, 3, 5, 2, 5, 4,
      4, 5, 7, 4, 7, 6,
      6, 7, 8
    );

    bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    bladeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    bladeGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    bladeGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    bladeGeo.setIndex(indices);

    const ilalangMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      vertexColors: true,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });

    ilalangMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uWindStrength = { value: 1.0 };
      shader.uniforms.uSunDir = { value: this.currentSunDir.clone() };
      shader.uniforms.uSunColor = { value: this.currentSunColor.clone() };
      this.foliageUniformsList.push({
        uTime: shader.uniforms.uTime as { value: number },
        uWindStrength: shader.uniforms.uWindStrength as { value: number },
        uSunDir: shader.uniforms.uSunDir as { value: THREE.Vector3 },
        uSunColor: shader.uniforms.uSunColor as { value: THREE.Color },
      });
      shader.vertexShader = `
        uniform float uTime;
        uniform float uWindStrength;
        varying float vReedHeight;
        ${shader.vertexShader}
      `;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float bladeY = max(0.0, transformed.y);
        vReedHeight = clamp(bladeY / 1.38, 0.0, 1.0);
        #ifdef USE_INSTANCING
          vec4 wInstPos = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        #else
          vec4 wInstPos = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        #endif
        float waveA = sin(wInstPos.x * 0.35 + wInstPos.z * 0.28 + uTime * 2.9) * 0.34;
        float waveB = cos(wInstPos.x * 0.6 - wInstPos.z * 0.45 + uTime * 2.1) * 0.16;
        float windDisp = (waveA + waveB) * (bladeY * 0.72) * (0.8 + 0.4 * sin(wInstPos.x * 1.9 + wInstPos.z * 2.4)) * uWindStrength;
        transformed.x += windDisp;
        transformed.z += windDisp * 0.7;
        `
      );
      shader.fragmentShader = `
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        varying float vReedHeight;
        ${shader.fragmentShader}
      `;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <tonemapping_fragment>',
        `
        float sunHeightFactor = smoothstep(0.0, 0.25, uSunDir.y);
        float plumeGlow = smoothstep(0.55, 1.0, vReedHeight);
        gl_FragColor.rgb += uSunColor * (0.18 * plumeGlow * sunHeightFactor);
        #include <tonemapping_fragment>
        `
      );
    };

    const positionsList: { x: number; y: number; z: number }[] = [];

    // 1. Along North & South riverbanks (Ilalang di tepi sungai, hanya di area rumput yang tidak menutup jalan/jembatan/tangga)
    for (let x = -65; x <= 75; x += 1.15) {
      const candidates = [
        { x, z: 17.85 + Math.sin(x * 1.3) * 0.28 },
        { x: x + 0.45, z: 17.5 - Math.cos(x * 1.1) * 0.25 },
        { x, z: 32.15 + Math.cos(x * 1.3) * 0.28 },
        { x: x + 0.45, z: 32.45 + Math.sin(x * 1.1) * 0.25 },
      ];
      for (const c of candidates) {
        if (!this.isGrassBlocked(c.x, c.z)) {
          positionsList.push({ x: c.x, y: 0.01, z: c.z });
        }
      }
    }

    // 2. Open meadow edges & outer banks (strictly respecting road & walkway exclusions)
    const openSpots = [
      { cx: -48, cz: 20, count: 20 },
      { cx: -15, cz: -15, count: 18 },
      { cx: 15, cz: -14, count: 18 },
      { cx: 45, cz: 8, count: 24 },
      { cx: 33, cz: 42, count: 24 },
      { cx: -33, cz: 42, count: 20 },
      { cx: 60, cz: 25, count: 28 },
      { cx: -60, cz: 10, count: 28 },
    ];
    openSpots.forEach((spot) => {
      for (let k = 0; k < spot.count; k++) {
        const ang = k * 2.39996;
        const r = Math.sqrt(k / spot.count) * 5.2;
        const px = spot.cx + Math.cos(ang) * r;
        const pz = spot.cz + Math.sin(ang) * r;
        if (!this.isGrassBlocked(px, pz)) {
          positionsList.push({ x: px, y: 0.01, z: pz });
        }
      }
    });

    const instancedMesh = new THREE.InstancedMesh(bladeGeo, ilalangMat, positionsList.length);
    instancedMesh.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const ilalangColors = [
      0xA3E635,
      0x84CC16,
      0x65A30D,
      0xD9F99D,
      0xCA8A04,
      0xBEF264,
    ];

    positionsList.forEach((pos, idx) => {
      dummy.position.set(pos.x, pos.y, pos.z);
      const scaleY = 0.78 + ((idx * 11) % 10) * 0.06;
      const scaleXZ = 0.8 + ((idx * 5) % 10) * 0.05;
      dummy.scale.set(scaleXZ, scaleY, scaleXZ);
      dummy.rotation.y = (idx * 2.39996) % (Math.PI * 2);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(idx, dummy.matrix);

      color.setHex(ilalangColors[idx % ilalangColors.length]);
      instancedMesh.setColorAt(idx, color);
    });

    instancedMesh.instanceMatrix.needsUpdate = true;
    if (instancedMesh.instanceColor) instancedMesh.instanceColor.needsUpdate = true;
    instancedMesh.computeBoundingSphere();
    this.scene.add(instancedMesh);
    this.instancedFoliageBatches.push({ mesh: instancedMesh, fullCount: positionsList.length });
  }

  // --- WANDERING VILLAGE RESIDENTS (WARGA DESA BERKELILING) ---
  private initRoamingNpcs() {
    const specs: {
      id: string;
      name: string;
      role: string;
      greeting: string;
      avatarIcon: string;
      avatarColor: string;
      speed: number;
      variant: WargaVariantConfig;
      waypoints: { x: number; z: number; pauseSec?: number }[];
    }[] = [
      {
        id: 'warga_budi',
        name: 'Pak Budi',
        role: 'Petani Kebun',
        greeting: 'Pagi atau sore begini paling enak jalan sambil cek tanaman, Sal! Kebun warga makin subur berkat irigasi sungai yang bersih.',
        avatarIcon: '👒',
        avatarColor: 'bg-lime-700',
        speed: 1.45,
        variant: {
          name: 'Pak Budi',
          role: 'Petani Kebun',
          skinColor: 0xC27838,
          torsoColor: 0x4D7C0F,
          pantsColor: 0x44403C,
          sleeveColor: 0x4D7C0F,
          headStyle: 'caping',
          outfitStyle: 'kebun_flanel',
          hatColor: 0xD97706,
          carryItem: 'basket',
        },
        waypoints: [
          { x: -41.5, z: 33.8, pauseSec: 2.2 },
          { x: -25.0, z: 33.8, pauseSec: 0.4 },
          { x: -25.0, z: 25.0, pauseSec: 1.5 },
          { x: -25.0, z: 11.0, pauseSec: 2.0 },
          { x: -25.0, z: 25.0, pauseSec: 0.5 },
          { x: -25.0, z: 33.8, pauseSec: 0.6 },
        ],
      },
      {
        id: 'warga_siti',
        name: 'Ibu Siti',
        role: 'Warga Desa',
        greeting: 'Wah, Mas Sal rajin sekali berkeliling! Jalan desa sekarang teduh dan udaranya segar banget.',
        avatarIcon: '🧕',
        avatarColor: 'bg-emerald-600',
        speed: 1.38,
        variant: {
          name: 'Ibu Siti',
          role: 'Warga Desa',
          skinColor: 0xFDBA74,
          torsoColor: 0x059669,
          pantsColor: 0x064E3B,
          sleeveColor: 0x059669,
          headStyle: 'hijab',
          outfitStyle: 'batik_gamis',
          hatColor: 0x047857,
          carryItem: 'bag',
        },
        waypoints: [
          { x: -16.0, z: -2.4, pauseSec: 2.4 },
          { x: -7.5, z: -2.4, pauseSec: 0.5 },
          { x: 0.0, z: -3.2, pauseSec: 1.6 },
          { x: 8.5, z: -2.4, pauseSec: 0.5 },
          { x: 18.5, z: -2.2, pauseSec: 2.0 },
          { x: 8.5, z: 1.8, pauseSec: 0.4 },
          { x: -8.0, z: 1.8, pauseSec: 0.4 },
        ],
      },
      {
        id: 'warga_dimas',
        name: 'Mas Dimas',
        role: 'Karang Taruna',
        greeting: 'Semangat Sal! Tadi aku lewat jembatan dua, air sungainya jernih banget sampai ikannya kelihatan.',
        avatarIcon: '🧢',
        avatarColor: 'bg-sky-600',
        speed: 1.75,
        variant: {
          name: 'Mas Dimas',
          role: 'Karang Taruna',
          skinColor: 0xD97706,
          torsoColor: 0x1D4ED8,
          pantsColor: 0x0F172A,
          sleeveColor: 0x1D4ED8,
          headStyle: 'cap',
          outfitStyle: 'jaket_karang_taruna',
          hatColor: 0x0F172A,
          carryItem: 'none',
        },
        waypoints: [
          { x: 25.0, z: -1.5, pauseSec: 1.0 },
          { x: 25.0, z: 10.0, pauseSec: 0.3 },
          { x: 25.0, z: 25.0, pauseSec: 1.4 },
          { x: 25.0, z: 42.0, pauseSec: 1.8 },
          { x: 25.0, z: 25.0, pauseSec: 0.4 },
          { x: 25.0, z: 5.0, pauseSec: 0.3 },
          { x: 14.0, z: 1.8, pauseSec: 1.2 },
        ],
      },
      {
        id: 'warga_rina',
        name: 'Mbak Rina',
        role: 'Pecinta Taman',
        greeting: 'Sore-sore jalan di sekitar Taman Senja selalu bikin hati tenang, Sal. Cahaya mataharinya cantik sekali!',
        avatarIcon: '🌼',
        avatarColor: 'bg-rose-500',
        speed: 1.32,
        variant: {
          name: 'Mbak Rina',
          role: 'Pecinta Taman',
          skinColor: 0xFED7AA,
          torsoColor: 0xEC4899,
          pantsColor: 0x334155,
          sleeveColor: 0xEC4899,
          headStyle: 'hair_bob',
          outfitStyle: 'cardigan_floral',
          hairColor: 0x292524,
          carryItem: 'bag',
        },
        waypoints: [
          { x: 37.0, z: -2.0, pauseSec: 1.8 },
          { x: 45.0, z: 0.0, pauseSec: 0.4 },
          { x: 54.0, z: 0.0, pauseSec: 1.5 },
          { x: 58.2, z: 0.0, pauseSec: 2.5 },
          { x: 52.0, z: 0.0, pauseSec: 0.4 },
          { x: 43.0, z: 1.8, pauseSec: 1.4 },
        ],
      },
      {
        id: 'warga_herman',
        name: 'Pak Herman',
        role: 'Jamaah Mushola',
        greeting: 'Assalamualaikum Sal, desa kita makin adem dan tertata rapi ya. Semoga selalu membawa berkah bagi warga.',
        avatarIcon: '🕌',
        avatarColor: 'bg-teal-700',
        speed: 1.35,
        variant: {
          name: 'Pak Herman',
          role: 'Jamaah Mushola',
          skinColor: 0xC27838,
          torsoColor: 0xF8FAFC,
          pantsColor: 0x0F766E,
          sleeveColor: 0xF8FAFC,
          headStyle: 'peci',
          outfitStyle: 'baju_koko_sarung',
          hatColor: 0x0F172A,
          carryItem: 'none',
        },
        waypoints: [
          { x: -39.5, z: 0.0, pauseSec: 2.5 },
          { x: -34.0, z: 0.0, pauseSec: 0.4 },
          { x: -25.0, z: 1.8, pauseSec: 1.0 },
          { x: -12.0, z: 1.8, pauseSec: 1.8 },
          { x: -26.0, z: -1.5, pauseSec: 0.5 },
          { x: -34.5, z: 0.0, pauseSec: 0.4 },
        ],
      },
      {
        id: 'warga_adi',
        name: 'Dek Adi',
        role: 'Bocah Desa',
        greeting: 'Kak Sal! Tadi aku lihat banyak kupu-kupu di dekat ilalang tepi sungai, seru banget!',
        avatarIcon: '🎒',
        avatarColor: 'bg-amber-500',
        speed: 1.68,
        variant: {
          name: 'Dek Adi',
          role: 'Bocah Desa',
          skinColor: 0xF59E0B,
          torsoColor: 0xF97316,
          pantsColor: 0x1E3A8A,
          sleeveColor: 0xF97316,
          headStyle: 'hair_short',
          outfitStyle: 'kaos_komunitas',
          hairColor: 0x09090B,
          carryItem: 'none',
        },
        waypoints: [
          { x: -4.0, z: 2.5, pauseSec: 1.0 },
          { x: 6.5, z: 2.5, pauseSec: 0.5 },
          { x: 17.5, z: 2.5, pauseSec: 0.6 },
          { x: 18.0, z: 13.5, pauseSec: 1.4 },
          { x: 8.0, z: 16.8, pauseSec: 1.2 },
          { x: -8.0, z: 16.8, pauseSec: 1.4 },
          { x: -18.0, z: 13.5, pauseSec: 0.6 },
          { x: -18.0, z: 2.5, pauseSec: 0.5 },
        ],
      },
    ];

    specs.forEach((spec, idx) => {
      const model = createRobloxCharacter('warga', spec.variant);
      const start = spec.waypoints[0];
      const startY = this.getElevationAt(start.x, start.z, 0);
      model.root.position.set(start.x, startY, start.z);
      this.scene.add(model.root);

      const npc: RoamingNpc = {
        id: spec.id,
        name: spec.name,
        role: spec.role,
        greeting: spec.greeting,
        avatarIcon: spec.avatarIcon,
        avatarColor: spec.avatarColor,
        model,
        waypoints: spec.waypoints,
        waypointIndex: 1 % spec.waypoints.length,
        pos: model.root.position,
        rotY: 0,
        speed: spec.speed,
        pauseTimer: idx * 0.6,
        animOffset: idx * 1.37,
      };
      this.roamingNpcs.push(npc);
    });
  }

  private updateRoamingNpcs(delta: number, elapsedTime: number) {
    const safeDelta = Math.min(0.05, delta);
    for (const npc of this.roamingNpcs) {
      const distToSal = npc.pos.distanceTo(this.playerPosition);

      // Pause politely & turn toward Sal when Sal approaches closely
      if (distToSal < 2.5) {
        const dx = this.playerPosition.x - npc.pos.x;
        const dz = this.playerPosition.z - npc.pos.z;
        const targetAngle = Math.atan2(dx, dz);
        let diff = targetAngle - npc.rotY;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        npc.rotY += diff * (1 - Math.exp(-8.5 * safeDelta));
        npc.model.root.rotation.y = npc.rotY;
        npc.model.updateAnimation(elapsedTime + npc.animOffset, false);
        continue;
      }

      if (npc.pauseTimer > 0) {
        npc.pauseTimer -= safeDelta;
        npc.model.updateAnimation(elapsedTime + npc.animOffset, false);
        continue;
      }

      const target = npc.waypoints[npc.waypointIndex];
      const dx = target.x - npc.pos.x;
      const dz = target.z - npc.pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.25) {
        npc.pauseTimer = target.pauseSec ?? 0.6;
        npc.waypointIndex = (npc.waypointIndex + 1) % npc.waypoints.length;
        npc.model.updateAnimation(elapsedTime + npc.animOffset, false);
        continue;
      }

      const step = Math.min(dist, npc.speed * safeDelta);
      const nextX = npc.pos.x + (dx / dist) * step;
      const nextZ = npc.pos.z + (dz / dist) * step;
      const nextY = this.getElevationAt(nextX, nextZ, npc.pos.y);

      npc.pos.x = nextX;
      npc.pos.z = nextZ;
      npc.pos.y += (nextY - npc.pos.y) * (1 - Math.exp(-14.0 * safeDelta));

      const moveAngle = Math.atan2(dx, dz);
      let angleDiff = moveAngle - npc.rotY;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      npc.rotY += angleDiff * (1 - Math.exp(-10.5 * safeDelta));

      npc.model.root.rotation.y = npc.rotY;
      npc.model.updateAnimation(elapsedTime + npc.animOffset, true, npc.speed / 1.4);
    }
  }

  public getNearestRoamingNpc(pos: THREE.Vector3, maxDist: number = 3.8): RoamingNpc | null {
    let best: RoamingNpc | null = null;
    let bestDist = maxDist;
    for (const npc of this.roamingNpcs) {
      const d = Math.hypot(pos.x - npc.pos.x, pos.z - npc.pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = npc;
      }
    }
    return best;
  }

  private updateRiverMist(delta: number, timeOfDay: number) {
    if (!this.riverMistPlanes || !this.qualityConfig.enableAtmosphereFX) return;
    const isMorning = timeOfDay >= 5.6 && timeOfDay <= 8.8;
    const isPostRain = this.currentWeather === 'pasca_hujan';
    const targetAlpha = isPostRain ? 0.42 : isMorning ? 0.32 : 0.0;

    for (const mist of this.riverMistPlanes) {
      mist.mesh.position.x += mist.speed * delta;
      if (mist.mesh.position.x > 75) {
        mist.mesh.position.x = -75;
      }
      const mat = mist.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity += (targetAlpha - mat.opacity) * Math.min(1.0, delta * 1.5);
    }
  }

  // --- GLISTENING GROUND WATER PUDDLE REFLECTIONS (DURING & AFTER RAIN) ---
  private initGroundPuddles() {
    const puddleGeo = new THREE.PlaneGeometry(3.6, 2.2, 8, 8);
    // Deform puddle edges into organic oval puddles
    const posAttr = puddleGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const dist = Math.hypot(vx / 1.8, vy / 1.1);
      const edge = Math.sin(Math.atan2(vy, vx) * 3) * 0.15;
      posAttr.setXY(i, vx * (1.0 + edge), vy * (1.0 + edge));
    }
    puddleGeo.computeVertexNormals();

    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x0F172A,
      roughness: 0.05,
      metalness: 0.15,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });

    const puddleLocations = [
      { x: -18, z: 2.8, rot: 0.3 },
      { x: 12, z: -2.4, rot: 0.8 },
      { x: 32, z: 2.2, rot: -0.4 },
      { x: -21.4, z: 12.0, rot: 0.5 }, // Near Bridge 1 road
      { x: 28.5, z: 13.0, rot: -0.3 }, // Near Bridge 2 road
      { x: 22.0, z: 42.0, rot: 0.2 },  // Empang dirt track
      { x: -38.0, z: 34.0, rot: 0.7 }, // Kebun promenade
    ];

    this.groundPuddles = [];
    puddleLocations.forEach((loc) => {
      const puddle = new THREE.Mesh(puddleGeo, puddleMat.clone());
      puddle.rotation.x = -Math.PI / 2;
      puddle.rotation.z = loc.rot;
      puddle.position.set(loc.x, 0.022, loc.z);
      this.scene.add(puddle);
      this.groundPuddles.push(puddle);
    });
  }

  // --- TREE CANOPY WIND SWAY ANIMATION ---
  private updateTreeCanopySway(elapsedTime: number) {
    const wind = this.currentWindStrength;
    const maxDistSq = this.qualityConfig.treeSwayDistSq;
    const swayFronds = this.qualityConfig.palmFrondSway;
    const px = this.playerPosition.x;
    const pz = this.playerPosition.z;
    for (let i = 0; i < this.animatedTreeCanopies.length; i++) {
      const item = this.animatedTreeCanopies[i];
      if (item.isFrond && !swayFronds) continue;
      const dx = item.worldX - px;
      const dz = item.worldZ - pz;
      if (dx * dx + dz * dz > maxDistSq) continue;
      const sway = Math.sin(elapsedTime * item.freq + item.phase) * item.amp * wind;
      item.mesh.rotation.z = item.baseRotZ + sway;
      item.mesh.rotation.x = item.baseRotX + sway * 0.65;
    }
  }

  private buildRiversAndEmpang() {
    // Air sungai & empang tropis yang jernih, mulus dan berkilau dengan efek pantulan cahaya realistis
    const waterTexture = this.createRiverWaterTexture();
    const waterMat = new THREE.MeshStandardMaterial({
      map: waterTexture,
      color: 0x0284c7, // Vibrant crystal tropical blue
      roughness: 0.05, // Ultra-smooth surface for crisp specular reflections & sun highlights
      metalness: 0.14,
      transparent: true,
      opacity: 0.78, // Transparent so submerged riverbed gravel, stones, and sand ripples are visible!
      depthWrite: false,
    });

    const riverBedTex = this.createRiverBedTexture();
    const riverBedMat = new THREE.MeshStandardMaterial({
      map: riverBedTex,
      color: 0x94A3B8,
      roughness: 0.88,
    });

    // 1. Sungai Utama (Wide Main River Channel)
    // Deep Riverbed trench beneath the water with gravel & pebble texture
    const mainRiverBedGeo = new THREE.PlaneGeometry(195, 12);
    const mainRiverBed = new THREE.Mesh(mainRiverBedGeo, riverBedMat);
    mainRiverBed.rotation.x = -Math.PI / 2;
    mainRiverBed.position.set(8, -0.6, 25);
    this.scene.add(mainRiverBed);

    // Submerged riverbed stones and smooth boulders visible beneath transparent water
    const submergedStoneMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.22, // Wet glossy sheen underwater
      metalness: 0.25,
    });
    const subGeo = new THREE.DodecahedronGeometry(0.35, 1);
    for (let x = -55; x <= 65; x += 3.8) {
      const zOffset = Math.sin(x * 1.7) * 3.2;
      const subRock = new THREE.Mesh(subGeo, submergedStoneMat);
      subRock.position.set(x, -0.38, 25 + zOffset);
      const s = 0.6 + ((x + 100) % 7) * 0.18;
      subRock.scale.set(s * 1.4, s * 0.6, s * 1.1);
      subRock.rotation.set(x * 0.2, x * 0.5, 0);
      this.scene.add(subRock);
    }

    // River Water Surface Mesh (Positioned at y = 0.05 above ground so water is clearly visible!)
    const mainRiverGeo = new THREE.PlaneGeometry(195, 11.5, 48, 8);
    const mainRiver = new THREE.Mesh(mainRiverGeo, waterMat);
    mainRiver.rotation.x = -Math.PI / 2;
    mainRiver.position.set(8, 0.05, 25);
    this.scene.add(mainRiver);
    this.riverWaterMeshes.push(mainRiver);

    // --- TEMBOK TANGGUL SUNGAI SOLID & KOKOH (RIVER EMBANKMENT DIKE WALLS) ---
    const tanggulGroup = new THREE.Group();
    const weatheredTanggulTex = this.createWeatheredTanggulTexture();
    const tanggulMat = new THREE.MeshStandardMaterial({
      map: weatheredTanggulTex,
      color: 0xcccccc, // Weathered natural stone embankment
      roughness: 0.82,
    });
    const copingMat = new THREE.MeshStandardMaterial({
      color: 0x94A3B8, // Smooth stone cap coping
      roughness: 0.75,
    });

    const createTanggulSegment = (minX: number, maxX: number, zCenter: number) => {
      const len = maxX - minX;
      if (len <= 0.1) return;
      const midX = (minX + maxX) / 2;

      // Wall body
      const wall = new THREE.Mesh(new THREE.BoxGeometry(len, 0.95, 0.74), tanggulMat);
      wall.position.set(midX, 0.45, zCenter);
      wall.castShadow = true;
      wall.receiveShadow = true;

      // Top coping stone slab
      const coping = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.84), copingMat);
      coping.position.set(midX, 0.94, zCenter);
      coping.castShadow = true;
      coping.receiveShadow = true;

      tanggulGroup.add(wall, coping);
    };

    // Tanggul Utara (z = 19.4) - Openings for Bridge 1 (x: -25), Left Stairs (x: -13), Right Stairs (x: 13), and Bridge 2 (x: 25)
    createTanggulSegment(-71.8, -28.3, 19.4);
    createTanggulSegment(-21.7, -15.0, 19.4); // Bridge 1 at x = -25
    createTanggulSegment(-11.0, 11.0, 19.4);   // Continuous center wall
    createTanggulSegment(15.0, 21.7, 19.4);  // Bridge 2 at x = 25
    createTanggulSegment(28.3, 87.8, 19.4);

    // Tanggul Selatan (z = 30.6) - Continuous solid dike wall from Bridge 1 to Bridge 2
    createTanggulSegment(-71.8, -28.3, 30.6);
    createTanggulSegment(-21.7, 21.7, 30.6);  // Continuous solid wall
    createTanggulSegment(28.3, 87.8, 30.6);

    // --- TANGGA AKSES SUNGAI (TEPAT 2 TANGGA DI SISI UTARA TEPI JALAN DESA: X = -13 & X = 13) ---
    const stairStepMat = new THREE.MeshStandardMaterial({ color: 0x64748B, roughness: 0.85 });
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, emissive: 0xF59E0B, emissiveIntensity: 0.7 });

    const createRiverStairs = (startX: number, startZ: number, isNorth: boolean, width = 3.6) => {
      const dirZ = isNorth ? 1 : -1;

      // Stone threshold apron flush with ground
      const apron = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.08, 0.6), stairStepMat);
      apron.position.set(startX, -0.01, startZ - 0.2 * dirZ);
      apron.receiveShadow = true;
      tanggulGroup.add(apron);

      for (let s = 0; s < 5; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(width, 0.15, 0.55), stairStepMat);
        step.position.set(startX, -0.04 - s * 0.06, startZ + (0.35 + s * 0.48) * dirZ);
        step.castShadow = true;
        step.receiveShadow = true;
        tanggulGroup.add(step);
      }

      // Entrance lantern post
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
      );
      post.position.set(startX - width / 2 - 0.2, 0.48, startZ);
      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), lanternMat);
      lantern.position.set(startX - width / 2 - 0.2, 1.05, startZ);
      tanggulGroup.add(post, lantern);
    };

    // Build Left & Right River Access Stairs facing river on North Bank
    createRiverStairs(-13.0, 19.4, true, 3.6);  // Sisi Kiri (Utara Tepi Jalan)
    createRiverStairs(13.0, 19.4, true, 3.6);   // Sisi Kanan (Utara Tepi Jalan)

    // Add ripple emitters at the base of the 2 staircases where water meets stairs
    const stairBases = [
      { x: -13.0, y: 0.06, z: 21.6 },
      { x: 13.0, y: 0.06, z: 21.6 },
    ];

    stairBases.forEach((sb) => {
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.28, 16), rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.set(sb.x, 0.058, sb.z);
      this.scene.add(rMesh);
      this.stairBaseRipples.push({
        mesh: rMesh,
        scale: 0.2 + Math.random() * 0.8,
        maxScale: 1.8 + Math.random() * 0.4,
        speed: 0.6 + Math.random() * 0.3,
        baseOpacity: 0.55,
      });
    });

    // Initialize the dynamic particle system on river surface
    this.initDynamicRiverParticles();

    // Natural riverbed stones, mossy boulders, and wild wall creepers
    this.buildRiverStonesAndBoulders(tanggulGroup);
    this.buildRiverWallCreepers(tanggulGroup);

    this.scene.add(tanggulGroup);

    // --- EXACTLY 2 BRIDGES (DUA JEMBATAN SEIMBANG: SISI KIRI & SISI KANAN) ---
    // Upgraded realistic timber-masonry truss bridges aligned to exact walk elevation (y=0.42, ramps +-5.0..+-7.2)
    const stoneTex = this.createStoneMasonryTexture();
    const teakTex = this.createTeakWoodGrainTexture();

    const createVillageBridge = (centerX: number, centerZ: number): THREE.Group => {
      const bridgeGroup = new THREE.Group();
      bridgeGroup.position.set(centerX, 0, centerZ);

      const masonryMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xCBD5E1, roughness: 0.88 });
      const copingMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 });
      const wetStoneMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.45 });
      const teakDeckMat = new THREE.MeshStandardMaterial({ map: teakTex, color: 0xB45309, roughness: 0.82 });
      const timberBeamMat = new THREE.MeshStandardMaterial({ map: teakTex, color: 0x78350F, roughness: 0.84 });
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.78, roughness: 0.38 });

      // 1. Stone Masonry Abutments & Wing Walls
      for (const side of [-1, 1]) {
        const abutment = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.75, 1.45), masonryMat);
        abutment.position.set(0, 0.08, side * 5.65);
        abutment.castShadow = !this.isSoftwareGl;
        abutment.receiveShadow = true;
        bridgeGroup.add(abutment);

        // Wing walls framing ramp entries
        for (const wx of [-2.85, 2.85]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 2.0), masonryMat);
          wing.position.set(wx, 0.25, side * 6.35);
          wing.receiveShadow = true;
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.10, 2.1), copingMat);
          cap.position.set(wx, 0.60, side * 6.35);
          bridgeGroup.add(wing, cap);
        }
      }

      // 2. Streamlined Cutwater River Piers + Wet Waterline Collars & Steel Stringers
      const pierGeo = new THREE.CylinderGeometry(0.28, 0.34, 1.25, 10);
      const collarGeo = new THREE.CylinderGeometry(0.35, 0.36, 0.35, 10);
      for (const pz of [-2.6, 2.6]) {
        for (const px of [-2.1, 2.1]) {
          const pier = new THREE.Mesh(pierGeo, masonryMat);
          pier.position.set(px, -0.62, pz);
          const collar = new THREE.Mesh(collarGeo, wetStoneMat);
          collar.position.set(px, -0.35, pz);
          bridgeGroup.add(pier, collar);
        }
        const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.34, 0.48), copingMat);
        crossBeam.position.set(0, 0.04, pz);
        bridgeGroup.add(crossBeam);
      }

      // Twin longitudinal steel I-girder beams under deck
      for (const gx of [-2.2, 0, 2.2]) {
        const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 11.6), ironMat);
        stringer.position.set(gx, 0.14, 0);
        bridgeGroup.add(stringer);
      }

      // 3. Planked Teak Deck + Side Timber Curbs & Iron Carriage Bolts
      const subDeck = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.24, 11.4), timberBeamMat);
      subDeck.position.y = 0.27;
      subDeck.castShadow = !this.isSoftwareGl;
      subDeck.receiveShadow = true;
      bridgeGroup.add(subDeck);

      const plankGeo = new THREE.BoxGeometry(5.12, 0.06, 0.64);
      const boltGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.025, 6);
      for (let pz = -5.18; pz <= 5.20; pz += 0.74) {
        const plank = new THREE.Mesh(plankGeo, teakDeckMat);
        plank.position.set(0, 0.405, pz);
        plank.receiveShadow = true;
        bridgeGroup.add(plank);
        for (const bx of [-2.28, 2.28]) {
          const bolt = new THREE.Mesh(boltGeo, ironMat);
          bolt.position.set(bx, 0.44, pz);
          bridgeGroup.add(bolt);
        }
      }

      // Side wheel/foot curbs
      for (const cx of [-2.56, 2.56]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 11.6), timberBeamMat);
        curb.position.set(cx, 0.47, 0);
        curb.receiveShadow = true;
        bridgeGroup.add(curb);
      }

      // 4. Chamfered Newel Posts, Diagonal Knee Braces & Dual Timber/Iron Guard Rails
      const postGeo = new THREE.BoxGeometry(0.18, 1.12, 0.18);
      const capGeo = new THREE.ConeGeometry(0.15, 0.12, 4);
      const braceGeo = new THREE.BoxGeometry(0.08, 0.48, 0.08);
      for (let rz = -5.4; rz <= 5.45; rz += 2.16) {
        for (const rx of [-2.56, 2.56]) {
          const post = new THREE.Mesh(postGeo, timberBeamMat);
          post.position.set(rx, 0.94, rz);
          post.castShadow = !this.isSoftwareGl;
          const postCap = new THREE.Mesh(capGeo, copingMat);
          postCap.position.set(rx, 1.54, rz);
          postCap.rotation.y = Math.PI / 4;
          bridgeGroup.add(post, postCap);

          if (Math.abs(rz) < 5.0) {
            const brace = new THREE.Mesh(braceGeo, timberBeamMat);
            brace.position.set(rx, 0.64, rz + 0.18);
            brace.rotation.x = 0.65;
            bridgeGroup.add(brace);
          }
        }
      }

      for (const rx of [-2.56, 2.56]) {
        const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.10, 11.2), teakDeckMat);
        topCap.position.set(rx, 1.40, 0);
        topCap.castShadow = !this.isSoftwareGl;
        const midIronRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 11.0, 8), ironMat);
        midIronRail.rotation.x = Math.PI / 2;
        midIronRail.position.set(rx, 1.02, 0);
        const lowIronRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 11.0, 8), ironMat);
        lowIronRail.rotation.x = Math.PI / 2;
        lowIronRail.position.set(rx, 0.74, 0);
        bridgeGroup.add(topCap, midIronRail, lowIronRail);
      }

      // 5. Pagoda-Capped Corner Lanterns with Night Glow
      const lanternGlassMat = new THREE.MeshStandardMaterial({
        color: 0xFEF08A,
        emissive: 0xF59E0B,
        emissiveIntensity: 0.0,
        roughness: 0.25,
      });
      this.registerNightMaterial(lanternGlassMat, 1.35, 0.0);
      for (const lx of [-2.56, 2.56]) {
        for (const lz of [-5.4, 5.4]) {
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.28, 6), ironMat);
          stem.position.set(lx, 1.64, lz);
          const glass = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.22), lanternGlassMat);
          glass.position.set(lx, 1.88, lz);
          const roof = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 4), ironMat);
          roof.position.set(lx, 2.06, lz);
          roof.rotation.y = Math.PI / 4;
          bridgeGroup.add(stem, glass, roof);
        }
      }

      // 6. Textured Ramp Slopes Aligned to Bridge Deck (z: +-5.0 to +-7.2)
      const rampNorth = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.22, 2.25), masonryMat);
      rampNorth.rotation.x = 0.188;
      rampNorth.position.set(0, 0.19, -6.1);
      rampNorth.receiveShadow = true;
      const rampSouth = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.22, 2.25), masonryMat);
      rampSouth.rotation.x = -0.188;
      rampSouth.position.set(0, 0.19, 6.1);
      rampSouth.receiveShadow = true;
      bridgeGroup.add(rampNorth, rampSouth);

      return bridgeGroup;
    };

    // Jembatan 1: Sisi Kiri Sungai (x: -25, z: 25)
    const bridge1 = createVillageBridge(-25, 25);
    // Jembatan 2: Sisi Kanan Sungai (x: 25, z: 25)
    const bridge2 = createVillageBridge(25, 25);
    this.scene.add(bridge1, bridge2);

    // 2. Empang (Fishing Pond Tropis Bersih & Asri)
    // Deep earthen pond bed centered at x: 22, z: 76
    const empangBedGeo = new THREE.CircleGeometry(16.5, 36);
    const empangBed = new THREE.Mesh(empangBedGeo, riverBedMat);
    empangBed.rotation.x = -Math.PI / 2;
    empangBed.position.set(22, -0.65, 76);
    this.scene.add(empangBed);

    // Empang Water Surface (Visible, vibrant tropical pond water with ripple caustics)
    const empangWaterGeo = new THREE.CircleGeometry(16.0, 48);
    const empangWater = new THREE.Mesh(empangWaterGeo, waterMat);
    empangWater.rotation.x = -Math.PI / 2;
    empangWater.position.set(22, 0.06, 76);
    this.scene.add(empangWater);
    this.empangWaterMesh = empangWater;

    // Empang mud ring shore
    const empangShoreGeo = new THREE.RingGeometry(15.9, 19.0, 36);
    const empangShore = new THREE.Mesh(empangShoreGeo, riverBedMat);
    empangShore.rotation.x = -Math.PI / 2;
    empangShore.position.set(22, 0.08, 76);
    this.scene.add(empangShore);

    // Water Lily Pads on Empang
    const lilyMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
    for (let i = 0; i < 14; i++) {
      const lily = new THREE.Mesh(new THREE.CylinderGeometry(0.6 + Math.random() * 0.4, 0.6, 0.02, 8), lilyMat);
      lily.position.set(
        22 + (Math.random() - 0.5) * 20,
        0.09,
        76 + (Math.random() - 0.5) * 20
      );
      this.scene.add(lily);
    }
  }

  private buildVillageBuildings() {
    const plasterTex = this.createPlasterWallTexture();
    const teakTex = this.createTeakWoodGrainTexture();
    const stoneTex = this.createStoneMasonryTexture();
    const roofTileTex = this.createTerracottaRoofTexture();

    const addOrnamentalPlanter = (parent: THREE.Group, px: number, py: number, pz: number, flowerColorHex: number = 0xFB7185) => {
      const urnMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xE2E8F0, roughness: 0.45 });
      const soilMat = new THREE.MeshStandardMaterial({ color: 0x27190C, roughness: 0.95 });
      const foliageMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.72 });
      const highlightLeafMat = new THREE.MeshStandardMaterial({ color: 0x22C55E, roughness: 0.68 });
      const blossomMat = new THREE.MeshStandardMaterial({ color: flowerColorHex, roughness: 0.45 });

      const pot = new THREE.Mesh(this.getSculptedPotGeo('house_urn', 0.32, 0.35, 0.22, 0.48), urnMat);
      pot.position.set(px, py, pz);
      pot.castShadow = !this.isSoftwareGl;
      pot.receiveShadow = true;
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.04, 12), soilMat);
      soil.position.set(px, py + 0.44, pz);
      parent.add(pot, soil);

      const bladeGeo = this.getOrCreateLeafBladeGeo('urn_blade', 0.40, 0.12, 0.14, 0.10);
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        const leaf = new THREE.Mesh(bladeGeo, i % 2 === 0 ? foliageMat : highlightLeafMat);
        leaf.position.set(px + Math.cos(ang) * 0.12, py + 0.44, pz + Math.sin(ang) * 0.12);
        leaf.rotation.set(0.32, ang + Math.PI / 2, 0);
        parent.add(leaf);
      }

      const crownA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), foliageMat);
      crownA.position.set(px, py + 0.64, pz);
      const crownB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 1), highlightLeafMat);
      crownB.position.set(px + 0.06, py + 0.78, pz - 0.04);
      parent.add(crownA, crownB);

      for (let f = 0; f < 3; f++) {
        const fang = (f * Math.PI * 2) / 3 + 0.4;
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), blossomMat);
        bud.scale.set(1.2, 0.75, 1.2);
        bud.position.set(px + Math.cos(fang) * 0.16, py + 0.74 + f * 0.04, pz + Math.sin(fang) * 0.16);
        parent.add(bud);
      }
    };

    // 1. RUMAH SAL (Modern Minimalist 2-Story Cluster Villa - Perumahan Mewah Kontemporer)
    const buildSalHouse = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      // Textured Andesite Plinth & Front Entry Steps
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(8.3, 0.26, 7.3),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x475569, roughness: 0.88 })
      );
      plinth.position.y = 0.13;
      plinth.receiveShadow = true;
      const entryStep = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.14, 0.85),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x94A3B8, roughness: 0.85 })
      );
      entryStep.position.set(1.8, 0.07, 3.85);
      entryStep.receiveShadow = true;
      g.add(plinth, entryStep);

      // Carport Paving Driveway
      const carportPaving = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.04, 3.8),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x64748B, roughness: 0.9 })
      );
      carportPaving.position.set(2.0, 0.26, 3.6);
      carportPaving.receiveShadow = true;
      g.add(carportPaving);

      // Modern Steel Carport Canopy Frame
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.82, roughness: 0.28 });
      const glassCanopyMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.35, roughness: 0.1 });
      const canopyPost1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 0.12), steelMat);
      canopyPost1.position.set(3.6, 1.5, 5.2);
      const canopyPost2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 0.12), steelMat);
      canopyPost2.position.set(0.4, 1.5, 5.2);
      const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 3.6), glassCanopyMat);
      canopyRoof.position.set(2.0, 3.0, 3.6);
      const canopyBeam = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.12, 0.14), steelMat);
      canopyBeam.position.set(2.0, 3.02, 5.28);
      g.add(canopyPost1, canopyPost2, canopyRoof, canopyBeam);

      // 1st Floor Textured White Stucco Volume
      const mainWallMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0xF8FAFC, roughness: 0.72 });
      const mainWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.4, 6.2), mainWallMat);
      mainWall.position.set(0, 1.825, 0);
      mainWall.castShadow = !this.isSoftwareGl;
      mainWall.receiveShadow = true;
      g.add(mainWall);

      // 2nd Floor Cantilevered Slate Cladding + Rain Downspout
      const slateMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0x334155, roughness: 0.82 });
      const secondFloor = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.2, 5.6), slateMat);
      secondFloor.position.set(0, 4.8, -0.2);
      secondFloor.castShadow = !this.isSoftwareGl;
      secondFloor.receiveShadow = true;
      const downspout = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.1, 8), steelMat);
      downspout.position.set(-3.82, 3.2, 2.75);
      g.add(secondFloor, downspout);

      // Natural Teak Wood Louver Slats Panel on Facade
      const woodSlatMat = new THREE.MeshStandardMaterial({ map: teakTex, color: 0xF59E0B, roughness: 0.65 });
      for (let bx = -3.4; bx <= -1.6; bx += 0.22) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.8, 0.06), woodSlatMat);
        slat.position.set(bx, 3.4, 3.14);
        g.add(slat);
      }

      // 2nd Floor Balcony with Clear Glass Railing
      const balcMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.5, roughness: 0.1 });
      const balcFloor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 1.4), steelMat);
      balcFloor.position.set(1.4, 3.3, 3.5);
      const balcGlass = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.85, 0.04), balcMat);
      balcGlass.position.set(1.4, 3.75, 4.18);
      const balcHandrail = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.05, 0.08), steelMat);
      balcHandrail.position.set(1.4, 4.2, 4.18);
      g.add(balcFloor, balcGlass, balcHandrail);

      // Panoramic Windows with Center Mullions & Stone Sills
      const blackFrame = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.88, roughness: 0.22 });
      const winGlass = new THREE.MeshStandardMaterial({
        color: 0xFEF08A,
        emissive: 0xF59E0B,
        emissiveIntensity: 0.35,
        roughness: 0.12,
      });
      this.registerNightMaterial(winGlass, 0.85, 0.20);

      const wFront = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 0.06), winGlass);
      wFront.position.set(-0.8, 1.8, 3.12);
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(2.54, 2.14, 0.08), blackFrame);
      wFrame.position.set(-0.8, 1.8, 3.105);
      const wMullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.04, 0.10), blackFrame);
      wMullion.position.set(-0.8, 1.8, 3.13);
      const wSill = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.08, 0.22), new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x94A3B8 }));
      wSill.position.set(-0.8, 0.72, 3.16);
      g.add(wFrame, wFront, wMullion, wSill);

      const wTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 0.06), winGlass);
      wTop.position.set(1.4, 4.8, 2.62);
      const wTopFrame = new THREE.Mesh(new THREE.BoxGeometry(2.94, 1.94, 0.08), blackFrame);
      wTopFrame.position.set(1.4, 4.8, 2.605);
      const wTopMullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.84, 0.10), blackFrame);
      wTopMullion.position.set(1.4, 4.8, 2.63);
      g.add(wTopFrame, wTop, wTopMullion);

      // Solid Teak Pivot Entry Door + Frame + Pull Bar
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.62, 0.12), blackFrame);
      doorFrame.position.set(1.8, 1.49, 3.10);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.5, 0.08), woodSlatMat);
      door.position.set(1.8, 1.45, 3.13);
      const dHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), blackFrame);
      dHandle.position.set(2.25, 1.35, 3.19);
      g.add(doorFrame, door, dHandle);

      // Architectural Wall Sconces + Porch Ornamental Planter
      const sconceMat = new THREE.MeshStandardMaterial({ color: 0xFEF08A, emissive: 0xFACC15, emissiveIntensity: 0.7 });
      this.registerNightMaterial(sconceMat, 1.4, 0.25);
      for (const sx of [-3.6, 2.8]) {
        const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.1), steelMat);
        sconce.position.set(sx, 2.2, 3.15);
        const lightGlow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), sconceMat);
        lightGlow.position.set(sx, 2.2, 3.22);
        g.add(sconce, lightGlow);
      }
      addOrnamentalPlanter(g, -3.55, 0.26, 3.45, 0xFB7185);

      const fascia = new THREE.Mesh(new THREE.BoxGeometry(8.15, 0.28, 6.05), steelMat);
      fascia.position.set(0, 6.45, -0.2);
      fascia.castShadow = !this.isSoftwareGl;
      g.add(fascia);

      const numPlat = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.3, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.85 })
      );
      numPlat.position.set(1.0, 2.1, 3.15);
      g.add(numPlat);

      this.scene.add(g);
    };

    // 2. RUMAH PAK RT (Grand Modern Cluster Residence Hook - Perumahan Tipe Eksekutif)
    const buildPakRtHouse = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      // Textured Andesite Plinth & Grand Entrance Steps
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(10.4, 0.28, 8.4),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x334155, roughness: 0.9 })
      );
      plinth.position.y = 0.14;
      plinth.receiveShadow = true;
      const frontSteps = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.14, 1.0),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x94A3B8, roughness: 0.85 })
      );
      frontSteps.position.set(0, 0.07, 4.4);
      frontSteps.receiveShadow = true;
      g.add(plinth, frontSteps);

      // Double-Volume Textured White Stucco Walls
      const mainWallMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0xF8FAFC, roughness: 0.72 });
      const mainWall = new THREE.Mesh(new THREE.BoxGeometry(9.6, 4.4, 7.4), mainWallMat);
      mainWall.position.set(0, 2.34, 0);
      mainWall.castShadow = !this.isSoftwareGl;
      mainWall.receiveShadow = true;

      // Textured Stone Cladding Piers
      const andesiteMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x64748B, roughness: 0.9 });
      const pierLeft = new THREE.Mesh(new THREE.BoxGeometry(0.84, 5.2, 0.84), andesiteMat);
      pierLeft.position.set(-2.4, 2.6, 3.75);
      pierLeft.castShadow = !this.isSoftwareGl;
      const pierRight = new THREE.Mesh(new THREE.BoxGeometry(0.84, 5.2, 0.84), andesiteMat);
      pierRight.position.set(2.4, 2.6, 3.75);
      pierRight.castShadow = !this.isSoftwareGl;
      g.add(mainWall, pierLeft, pierRight);

      // 2nd Floor Master Terrace with Smoked Glass Balustrade
      const balcMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, transparent: true, opacity: 0.65, roughness: 0.15 });
      const balcFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.15, 1.8), andesiteMat);
      balcFloor.position.set(0, 3.2, 4.4);
      const balcGlass = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.85, 0.05), balcMat);
      balcGlass.position.set(0, 3.65, 5.28);
      const balcRail = new THREE.Mesh(
        new THREE.BoxGeometry(5.1, 0.06, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.9 })
      );
      balcRail.position.set(0, 4.1, 5.28);
      g.add(balcFloor, balcGlass, balcRail);

      // Cantilevered Overhang Roof with Wooden Soffit Underlay
      const roofCapMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.8, roughness: 0.25 });
      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.35, 8.4), roofCapMat);
      roofCap.position.y = 5.3;
      roofCap.castShadow = !this.isSoftwareGl;
      const woodSoffit = new THREE.Mesh(
        new THREE.BoxGeometry(10.2, 0.06, 8.0),
        new THREE.MeshStandardMaterial({ map: teakTex, color: 0xB45309, roughness: 0.72 })
      );
      woodSoffit.position.y = 5.10;
      g.add(roofCap, woodSoffit);

      // Double Grand Teak Pivot Entrance Doors + Frame
      const teakMat = new THREE.MeshStandardMaterial({ map: teakTex, color: 0x92400E, roughness: 0.62 });
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.75, 0.14), roofCapMat);
      doorFrame.position.set(0, 1.51, 3.70);
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.6, 0.08), teakMat);
      doorL.position.set(-0.48, 1.45, 3.73);
      const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.6, 0.08), teakMat);
      doorR.position.set(0.48, 1.45, 3.73);
      g.add(doorFrame, doorL, doorR);

      // Grand Windows with Mullions & Stone Sills
      const winGlass = new THREE.MeshStandardMaterial({
        color: 0xFEF08A,
        emissive: 0xF59E0B,
        emissiveIntensity: 0.35,
        roughness: 0.12,
      });
      this.registerNightMaterial(winGlass, 0.9, 0.2);
      for (const wx of [-3.5, 3.5]) {
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(2.14, 3.32, 0.08), roofCapMat);
        wFrame.position.set(wx, 2.2, 3.70);
        const wPane = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.18, 0.06), winGlass);
        wPane.position.set(wx, 2.2, 3.73);
        const wCrossH = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.06, 0.10), roofCapMat);
        wCrossH.position.set(wx, 2.2, 3.74);
        const wCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.2, 0.10), roofCapMat);
        wCrossV.position.set(wx, 2.2, 3.74);
        g.add(wFrame, wPane, wCrossH, wCrossV);
      }

      // Dual Sculpted Stoneware Planter Urns with Layered Ornamental Shrubs
      addOrnamentalPlanter(g, -4.2, 0.28, 4.2, 0xFACC15);
      addOrnamentalPlanter(g, 4.2, 0.28, 4.2, 0xFB7185);

      this.scene.add(g);
    };

    // 3. KAMAR MANDI UMUM 4 BILIK (Public Restroom at Far Left x: -30, z: -12)
    const buildPublicToilet = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      // Elevated Tiled Foundation
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(8.2, 0.25, 4.8),
        new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 })
      );
      plinth.position.y = 0.125;
      plinth.receiveShadow = true;
      g.add(plinth);

      // Clean White Ceramic Tile Wall Facility
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.4 });
      const mainBuilding = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.9, 4.2), wallMat);
      mainBuilding.position.set(0, 1.575, 0);
      mainBuilding.castShadow = true;
      g.add(mainBuilding);

      // Dark Blue Lower Accent Base Tile Border
      const baseBorder = new THREE.Mesh(
        new THREE.BoxGeometry(7.85, 0.6, 4.25),
        new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.5 })
      );
      baseBorder.position.set(0, 0.425, 0);
      g.add(baseBorder);

      // Slanted Ventilation Roof with Overhang
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.7 });
      const roof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.18, 4.8), roofMat);
      roof.position.set(0, 3.1, 0);
      roof.castShadow = true;
      g.add(roof);

      // Exhaust Roof Vents
      for (let vx of [-2.4, -0.8, 0.8, 2.4]) {
        const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.35, 8), roofMat);
        vent.position.set(vx, 3.32, 0);
        g.add(vent);
      }

      // 4 INDIVIDUAL CUBICLE DOORS (Bilik 1, Bilik 2, Bilik 3, Bilik 4)
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.5 });
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.8 });
      const handleMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.95 });

      const doorXs = [-2.6, -0.9, 0.9, 2.6];
      for (let i = 0; i < 4; i++) {
        const dx = doorXs[i];

        // Door Frame
        const dFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.08), frameMat);
        dFrame.position.set(dx, 1.25, 2.12);

        // Cubicle Door
        const cubicleDoor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.05, 0.06), doorMat);
        cubicleDoor.position.set(dx, 1.25, 2.14);

        // Door Knob / Latch
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), handleMat);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(dx + 0.42, 1.2, 2.2);

        // Occupancy Indicator (Bilik 1,2 Kosong 🟢, Bilik 3 Terisi 🔴, Bilik 4 Kosong 🟢)
        const isOccupied = i === 2;
        const indicator = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 0.06, 0.02),
          new THREE.MeshStandardMaterial({
            color: isOccupied ? 0xEF4444 : 0x22C55E,
            emissive: isOccupied ? 0xDC2626 : 0x16A34A,
            emissiveIntensity: 0.8,
          })
        );
        indicator.position.set(dx + 0.42, 1.32, 2.2);

        // Bilik Number Sign
        const numPlat = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.16, 0.02),
          new THREE.MeshStandardMaterial({ color: 0xFFFFFF })
        );
        numPlat.position.set(dx, 2.0, 2.18);

        g.add(dFrame, cubicleDoor, knob, indicator, numPlat);
      }

      // External Handwash Sink Station on Side Wall
      const sinkStation = new THREE.Group();
      sinkStation.position.set(4.0, 0, 0);

      const sinkCounter = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.85, 2.4),
        new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.3 })
      );
      sinkCounter.position.set(0.4, 0.425, 0);
      sinkStation.add(sinkCounter);

      // 2 Stainless Steel Water Taps & Washbasin Bowls
      for (let sz of [-0.6, 0.6]) {
        const bowl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.2, 0.12, 16),
          new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.2 })
        );
        bowl.position.set(0.4, 0.88, sz);
        const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 8), handleMat);
        tap.position.set(0.15, 1.05, sz);
        const tapSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), handleMat);
        tapSpout.rotation.z = Math.PI / 3;
        tapSpout.position.set(0.22, 1.15, sz);
        sinkStation.add(bowl, tap, tapSpout);
      }
      g.add(sinkStation);

      // Official Restroom Facility Header Signboard
      const signCanvas = document.createElement('canvas');
      signCanvas.width = 1024;
      signCanvas.height = 160;
      const sctx = signCanvas.getContext('2d')!;
      sctx.fillStyle = '#0284C7';
      sctx.fillRect(0, 0, 1024, 160);
      sctx.strokeStyle = '#FFFFFF';
      sctx.lineWidth = 6;
      sctx.strokeRect(6, 6, 1012, 148);
      sctx.fillStyle = '#FFFFFF';
      sctx.font = 'bold 40px sans-serif';
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillText('🚻 TOILET / KAMAR MANDI UMUM DESA (4 BILIK)', 512, 55);
      sctx.fillStyle = '#E0F2FE';
      sctx.font = 'bold 24px sans-serif';
      sctx.fillText('JAGALAH KEBERSIHAN & HEMAT AIR BERSIH', 512, 115);

      const signTex = new THREE.CanvasTexture(signCanvas);
      const mainSign = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.8, 0.06),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
      );
      mainSign.position.set(0, 2.65, 2.14);
      g.add(mainSign);

      this.scene.add(g);
    };

    // 4. RUMAH WARGA B - RUMAH PESISIR / COASTAL LOFT DENGAN ROOFTOP PERGOLA
    const buildCoastalHouse = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(7.0, 0.22, 5.6),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x64748B, roughness: 0.88 })
      );
      plinth.position.y = 0.11;
      plinth.receiveShadow = true;
      g.add(plinth);

      // Warm Terracotta Textured Stucco Facade
      const mainHouse = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 3.2, 5.0),
        new THREE.MeshStandardMaterial({ map: plasterTex, color: 0xD97706, roughness: 0.76 })
      );
      mainHouse.position.set(0, 1.71, 0);
      mainHouse.castShadow = !this.isSoftwareGl;
      mainHouse.receiveShadow = true;
      g.add(mainHouse);

      const parapet = new THREE.Mesh(
        new THREE.BoxGeometry(6.65, 0.3, 5.25),
        new THREE.MeshStandardMaterial({ map: teakTex, color: 0x78350F, roughness: 0.82 })
      );
      parapet.position.y = 3.35;
      g.add(parapet);

      // Rooftop Timber Pergola Canopy with Individual Cross-Rafter Slats
      const timberMat = new THREE.MeshStandardMaterial({ map: teakTex, color: 0x92400E, roughness: 0.7 });
      for (const px of [-1.6, 1.6]) {
        for (const pz of [-1.4, 1.4]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.12), timberMat);
          post.position.set(px, 4.2, pz);
          g.add(post);
        }
      }
      for (const pz of [-1.4, 1.4]) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.12, 0.12), timberMat);
        beam.position.set(0, 5.0, pz);
        g.add(beam);
      }
      for (let rx = -1.6; rx <= 1.61; rx += 0.45) {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.3), timberMat);
        rafter.position.set(rx, 5.08, 0);
        g.add(rafter);
      }

      // Framed Sliding Glass Patio Door & Timber Porch Awning
      const coastalWinMat = new THREE.MeshStandardMaterial({ color: 0xBAE6FD, emissive: 0x0284C7, emissiveIntensity: 0.25, roughness: 0.12 });
      this.registerNightMaterial(coastalWinMat, 0.75, 0.15);
      const patioFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.25, 0.10), timberMat);
      patioFrame.position.set(-0.7, 1.35, 2.51);
      const patioGlass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.08, 0.06), coastalWinMat);
      patioGlass.position.set(-0.7, 1.35, 2.54);
      const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 0.9), timberMat);
      porchAwning.position.set(-0.7, 2.68, 2.9);
      porchAwning.rotation.x = 0.22;
      g.add(patioFrame, patioGlass, porchAwning);

      const lounger = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.6), new THREE.MeshStandardMaterial({ color: 0xF8FAFC }));
      lounger.position.set(0, 3.52, 0);
      lounger.rotation.y = 0.3;
      g.add(lounger);

      const porthole = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.05, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.85, roughness: 0.25 })
      );
      porthole.position.set(1.4, 2.4, 2.53);
      const portholeGlass = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), coastalWinMat);
      portholeGlass.position.set(1.4, 2.4, 2.53);
      g.add(porthole, portholeGlass);

      const surfboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 1.8, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.3 })
      );
      surfboard.position.set(-2.4, 0.95, 2.65);
      surfboard.rotation.z = 0.15;
      g.add(surfboard);

      // Zen Rock Garden with River Pebbles & Multi-Blade Agave Rosette
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 1), new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x94A3B8 }));
      rock.position.set(2.2, 0.26, 3.6);
      const agaveBladeGeo = this.getOrCreateLeafBladeGeo('agave_blade', 0.50, 0.13, 0.12, 0.06);
      const agaveMat = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.62 });
      for (let ai = 0; ai < 7; ai++) {
        const ang = (ai * Math.PI * 2) / 7;
        const blade = new THREE.Mesh(agaveBladeGeo, agaveMat);
        blade.position.set(1.6, 0.18, 3.6);
        blade.rotation.set(0.45, ang, 0);
        g.add(blade);
      }
      g.add(rock);

      this.scene.add(g);
    };

    // 5. RUMAH WARGA C - SMART SOLAR VILLA
    const buildFuturisticHouse = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 0.22, 6.0),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x1E293B, roughness: 0.85 })
      );
      plinth.position.y = 0.11;
      plinth.receiveShadow = true;
      g.add(plinth);

      const indigoMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0x4F46E5, roughness: 0.62 });
      const concreteMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0x94A3B8, roughness: 0.82 });
      const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.8, roughness: 0.25 });

      const block1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 5.4), indigoMat);
      block1.position.set(-1.2, 1.91, 0);
      block1.castShadow = !this.isSoftwareGl;
      block1.receiveShadow = true;
      const block2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 4.8), concreteMat);
      block2.position.set(2.2, 1.71, 0.2);
      block2.castShadow = !this.isSoftwareGl;
      block2.receiveShadow = true;
      const roofTrim1 = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.14, 5.55), darkTrimMat);
      roofTrim1.position.set(-1.2, 3.74, 0);
      g.add(block1, block2, roofTrim1);

      const panelMat = new THREE.MeshStandardMaterial({ color: 0x0369A1, metalness: 0.85, roughness: 0.15 });
      for (let s = 0; s < 4; s++) {
        const sx = -2.4 + (s % 2) * 1.4;
        const sz = -1.0 + Math.floor(s / 2) * 1.6;
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 1.3), panelMat);
        panel.position.set(sx, 3.88, sz);
        panel.rotation.x = 0.2;
        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.04, 1.36), darkTrimMat);
        pFrame.position.set(sx, 3.87, sz);
        pFrame.rotation.x = 0.2;
        g.add(panel, pFrame);
      }

      const ribbonGlassMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x0284C7, emissiveIntensity: 0.55 });
      this.registerNightMaterial(ribbonGlassMat, 1.0, 0.25);
      const ribbonFrame = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.86, 0.09), darkTrimMat);
      ribbonFrame.position.set(-1.2, 2.6, 2.72);
      const ribbonGlass = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.75, 0.08), ribbonGlassMat);
      ribbonGlass.position.set(-1.2, 2.6, 2.74);
      // Tall entrance glass door on right block
      const entryDoor = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.35, 0.08), new THREE.MeshStandardMaterial({ map: teakTex, color: 0xB45309, roughness: 0.6 }));
      entryDoor.position.set(2.1, 1.4, 2.62);
      g.add(ribbonFrame, ribbonGlass, entryDoor);

      const evPed = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.95, 0.2), darkTrimMat);
      evPed.position.set(2.8, 0.5, 3.6);
      const evLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.06, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x22C55E, emissive: 0x22C55E, emissiveIntensity: 1.0 })
      );
      evLight.position.set(2.8, 0.8, 3.71);
      g.add(evPed, evLight);

      const pond = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.6), new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.1 }));
      pond.position.set(-1.6, 0.06, 3.8);
      const pondRim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 1.8), new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x334155 }));
      pondRim.position.set(-1.6, 0.07, 3.8);
      addOrnamentalPlanter(g, -3.2, 0.22, 3.4, 0x38BDF8);
      g.add(pondRim, pond);

      this.scene.add(g);
    };

    // 6. WARTEG BAHARI BU TEJO
    const buildWartegBuTejo = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.22, 5.0),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x475569, roughness: 0.88 })
      );
      plinth.position.y = 0.11;
      plinth.receiveShadow = true;
      g.add(plinth);

      const wallMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0xF59E0B, roughness: 0.68 });
      const baseMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0x0D9488, roughness: 0.62 });

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.1, 0.22), wallMat);
      backWall.position.set(0, 1.66, -2.15);
      backWall.castShadow = !this.isSoftwareGl;
      const backBase = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.8, 0.26), baseMat);
      backBase.position.set(0, 0.51, -2.15);
      g.add(backWall, backBase);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 4.4), wallMat);
      leftWall.position.set(-2.8, 1.66, 0);
      leftWall.castShadow = !this.isSoftwareGl;
      const leftBase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.8, 4.45), baseMat);
      leftBase.position.set(-2.8, 0.51, 0);
      g.add(leftWall, leftBase);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 4.4), wallMat);
      rightWall.position.set(2.8, 1.66, 0);
      rightWall.castShadow = !this.isSoftwareGl;
      const rightBase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.8, 4.45), baseMat);
      rightBase.position.set(2.8, 0.51, 0);
      g.add(rightWall, rightBase);

      const frontPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.1, 0.22), wallMat);
      frontPillarL.position.set(-2.55, 1.66, 2.15);
      const frontPillarLBase = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.8, 0.26), baseMat);
      frontPillarLBase.position.set(-2.55, 0.51, 2.15);
      g.add(frontPillarL, frontPillarLBase);

      const frontPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.1, 0.22), wallMat);
      frontPillarR.position.set(2.55, 1.66, 2.15);
      const frontPillarRBase = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.8, 0.26), baseMat);
      frontPillarRBase.position.set(2.55, 0.51, 2.15);
      g.add(frontPillarR, frontPillarRBase);

      const frontBottom = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.05, 0.22), wallMat);
      frontBottom.position.set(0, 0.525, 2.15);
      const frontBottomBase = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.8, 0.26), baseMat);
      frontBottomBase.position.set(0, 0.51, 2.15);
      g.add(frontBottom, frontBottomBase);

      const frontTopLintel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.75, 0.22), wallMat);
      frontTopLintel.position.set(0, 2.825, 2.15);
      g.add(frontTopLintel);

      const floorMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 });
      const floorTile = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.04, 4.1), floorMat);
      floorTile.position.set(0, 0.23, 0);
      floorTile.receiveShadow = true;
      g.add(floorTile);

      this.registerNightLamp({
        x: WORLD_LOCATIONS.WARUNG_BU_TEJO.x + 0.4,
        y: 2.45,
        z: WORLD_LOCATIONS.WARUNG_BU_TEJO.z + 1.4,
        color: 0xFFE4A0,
        distance: 8,
        decay: 1.5,
        alwaysOn: true,
        dayPointIntensity: 1.6,
        nightPointIntensity: 2.4,
      });

      const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x1E293B }));
      lampCord.position.set(0.4, 2.85, 1.4);
      const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.3 }));
      lampShade.position.set(0.4, 2.62, 1.4);
      const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0xFEF08A }));
      lampBulb.position.set(0.4, 2.55, 1.4);
      g.add(lampCord, lampShade, lampBulb);

      // Textured Terracotta Tile Hip Roof + Wooden Eave Fascia
      const roofMat = new THREE.MeshStandardMaterial({ map: roofTileTex, color: 0xC2410C, roughness: 0.78 });
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 1.35, 4), roofMat);
      roof.position.y = 3.82;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = !this.isSoftwareGl;
      const eaveTrim = new THREE.Mesh(
        new THREE.BoxGeometry(6.3, 0.14, 4.9),
        new THREE.MeshStandardMaterial({ map: teakTex, color: 0x78350F, roughness: 0.8 })
      );
      eaveTrim.position.y = 3.16;
      g.add(roof, eaveTrim);

      const counterMat = new THREE.MeshStandardMaterial({ map: teakTex, color: 0x92400E, roughness: 0.5 });
      const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.10, 0.80), counterMat);
      counter.position.set(0, 1.05, 2.20);
      counter.castShadow = !this.isSoftwareGl;
      counter.receiveShadow = true;
      g.add(counter);

      // Elevated standing platform behind counter for Bu Tejo
      const cookPlatformMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
      const cookPlatform = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.25, 1.4), cookPlatformMat);
      cookPlatform.position.set(0, 0.14, 1.45);
      cookPlatform.receiveShadow = true;
      g.add(cookPlatform);

      // Magic Com / Penanak Nasi Stainless Besar di samping Bu Tejo
      const magicComMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.9, roughness: 0.2 });
      const magicComLidMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.4 });
      const magicCom = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 16), magicComMat);
      magicCom.position.set(-0.08, 1.25, 2.20);
      const magicComLid = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.23, 0.09, 16), magicComLidMat);
      magicComLid.position.set(-0.08, 1.47, 2.20);
      g.add(magicCom, magicComLid);

      // ETALASE KACA WARTEG BERTINGKAT (Tiered Transparent Glass Showcase on the Left Side)
      const etalaseFrameMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.25 });
      const etalaseGlassMat = new THREE.MeshStandardMaterial({
        color: 0xEEF8FF,
        transparent: true,
        opacity: 0.28,
        roughness: 0.05,
      });

      // Glass Enclosure Panels (Not a solid metal block!)
      const etalaseFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.82, 0.015), etalaseGlassMat);
      etalaseFrontGlass.position.set(-1.15, 1.51, 2.48);
      const etalaseTopGlass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.015, 0.54), etalaseGlassMat);
      etalaseTopGlass.position.set(-1.15, 1.92, 2.21);
      const etalaseLeftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.82, 0.54), etalaseGlassMat);
      etalaseLeftGlass.position.set(-2.15, 1.51, 2.21);
      const etalaseRightGlass = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.82, 0.54), etalaseGlassMat);
      etalaseRightGlass.position.set(-0.15, 1.51, 2.21);
      const etalaseShelf = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.015, 0.50), etalaseGlassMat);
      etalaseShelf.position.set(-1.15, 1.51, 2.21);
      g.add(etalaseFrontGlass, etalaseTopGlass, etalaseLeftGlass, etalaseRightGlass, etalaseShelf);

      // Slender Aluminum Corner Struts
      for (let px of [-2.15, -0.15]) {
        for (let pz of [1.94, 2.48]) {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.82, 8), etalaseFrameMat);
          strut.position.set(px, 1.51, pz);
          g.add(strut);
        }
      }
      // Top aluminum rails
      const topRailF = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.02, 0.02), etalaseFrameMat);
      topRailF.position.set(-1.15, 1.93, 2.48);
      const topRailB = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.02, 0.02), etalaseFrameMat);
      topRailB.position.set(-1.15, 1.93, 1.94);
      g.add(topRailF, topRailB);

      // 12 Piring Sajian Lauk Pauk Warna-Warni Khas Warteg
      const dishColors = [
        0xD97706, // 1. Ayam Goreng Lengkuas Emas
        0x78350F, // 2. Tempe Orek Basah Kecap
        0xDC2626, // 3. Telur Balado Cabai Merah
        0x16A34A, // 4. Sayur Tumis Kangkung & Lodeh
        0xCA8A04, // 5. Tahu Kuning & Perkedel Kentang
        0x451A03, // 6. Rendang Daging Sapi
        0xEAB308, // 7. Gulai Ikan Mas
        0x991B1B, // 8. Sambal Terasi & Lalapan Timun
        0x0F172A, // 9. Cumi Hitam Bumbu Tinta
        0xF8FAFC, // 10. Nasi Putih Punel Megar
        0xEA580C, // 11. Udang Balado Pedas
        0xB45309, // 12. Kentang Ati Balado
      ];

      for (let i = 0; i < 12; i++) {
        const isUpper = i >= 6;
        const px = -2.0 + (i % 6) * 0.33;
        const py = isUpper ? 1.55 : 1.14;

        // Piring Porselen Putih
        const plate = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.09, 0.02, 12),
          new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.3 })
        );
        plate.position.set(px, py, 2.21);

        // Makanan Lauk 3D
        const food = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.08, 0),
          new THREE.MeshStandardMaterial({ color: dishColors[i], roughness: 0.6 })
        );
        food.position.set(px, py + 0.04, 2.21);
        g.add(plate, food);
      }

      // KALENG KERUPUK BLEK TRADISIONAL (Di Sisi Kanan Konter, Rapi & Tidak Menghalangi Bu Tejo)
      const kerupukCanMat = (colorHex: number) => new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.85, roughness: 0.25 });
      const kerupukGlassMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, transparent: true, opacity: 0.5 });
      const kerupukWhiteMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.9 });

      // Kaleng Biru
      const tinBlue = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.34), kerupukCanMat(0x0284C7));
      tinBlue.position.set(1.50, 1.32, 2.20);
      const windowBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.02, 16), kerupukGlassMat);
      windowBlue.rotation.x = Math.PI / 2;
      windowBlue.position.set(1.50, 1.32, 2.37);
      for (let k = 0; k < 3; k++) {
        const kMesh = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 12), kerupukWhiteMat);
        kMesh.position.set(1.50 + (k - 1) * 0.04, 1.28 + k * 0.04, 2.20);
        g.add(kMesh);
      }

      // Kaleng Merah
      const tinRed = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.34), kerupukCanMat(0xDC2626));
      tinRed.position.set(1.92, 1.32, 2.20);
      const windowRed = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.02, 16), kerupukGlassMat);
      windowRed.rotation.x = Math.PI / 2;
      windowRed.position.set(1.92, 1.32, 2.37);
      for (let k = 0; k < 3; k++) {
        const kMesh = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 12), kerupukWhiteMat);
        kMesh.position.set(1.92 + (k - 1) * 0.04, 1.28 + k * 0.04, 2.20);
        g.add(kMesh);
      }

      g.add(tinBlue, windowBlue, tinRed, windowRed);

      // TERMOS AIR PANAS STAINLESS HIJAU WARUNG VINTAGE
      const thermosMat = new THREE.MeshStandardMaterial({ color: 0x16A34A, metalness: 0.7, roughness: 0.3 });
      const thermosCapMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.4 });
      const thermosHandleMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.9, roughness: 0.2 });

      const thermosBody = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.44, 16), thermosMat);
      thermosBody.position.set(1.15, 1.32, 2.20);
      const thermosCap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.09, 16), thermosCapMat);
      thermosCap.position.set(1.15, 1.58, 2.20);
      const thermosHandle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 12), thermosHandleMat);
      thermosHandle.position.set(1.15, 1.36, 2.08);
      thermosHandle.rotation.x = Math.PI / 2;
      g.add(thermosBody, thermosCap, thermosHandle);

      // 2 GELAS ES TEH MANIS JUMBO DENGAN ES (Di Samping Kanan Bu Tejo)
      const teaGlassMat = new THREE.MeshStandardMaterial({
        color: 0xF59E0B,
        transparent: true,
        opacity: 0.7,
        roughness: 0.2,
      });
      const iceMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.1 });

      for (let t = 0; t < 2; t++) {
        const tx = 0.82 + t * 0.18;
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.20, 12), teaGlassMat);
        glass.position.set(tx, 1.20, 2.38);

        const ice = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), iceMat);
        ice.position.set(tx, 1.27, 2.38);
        g.add(glass, ice);
      }

      // KERANJANG GORENGAN BAMBU RENDAH (Bakwan, Tahu Isi, Pisang Goreng & Cabe Rawit)
      const trayMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.85 });
      const gorenganMat = new THREE.MeshStandardMaterial({ color: 0xCA8A04, roughness: 0.7 });
      const chiliMat = new THREE.MeshStandardMaterial({ color: 0x22C55E, roughness: 0.5 });

      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.03, 16), trayMat);
      tray.position.set(0.24, 1.11, 2.38);

      for (let gIdx = 0; gIdx < 4; gIdx++) {
        const gx = 0.19 + (gIdx % 2) * 0.08;
        const gz = 2.34 + Math.floor(gIdx / 2) * 0.08;
        const snack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.06), gorenganMat);
        snack.position.set(gx, 1.14, gz);
        g.add(snack);
      }

      const chili1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), chiliMat);
      chili1.rotation.z = Math.PI / 2;
      chili1.position.set(0.28, 1.14, 2.40);
      g.add(tray, chili1);

      // GANTUNGAN SASET KOPI & TEH RENTENGAN (Tergantung Rapi di Atas Etalase Makanan)
      const wireRackMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
      const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.8, 8), wireRackMat);
      rackBar.rotation.z = Math.PI / 2;
      rackBar.position.set(-1.15, 2.35, 2.15);
      g.add(rackBar);

      // Sachet Strings Hanging Down (Hanya di Atas Area Etalase, Tidak Menghalangi Pandangan ke Bu Tejo)
      const sachetColors = [
        0x1E293B, // Kopi Hitam Kapal Api
        0x78350F, // Kopi Susu Torabika
        0xDC2626, // Teh Celup Sosro
        0xEA580C, // Nutrisari Jeruk
        0xFACC15, // Extra Joss / Luwak White
      ];

      for (let sIdx = 0; sIdx < 5; sIdx++) {
        const sx = -1.8 + sIdx * 0.32;
        const sMat = new THREE.MeshStandardMaterial({ color: sachetColors[sIdx], roughness: 0.5 });
        for (let pack = 0; pack < 3; pack++) {
          const sy = 2.22 - pack * 0.14;
          const sachet = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.012), sMat);
          sachet.position.set(sx, sy, 2.15);
          g.add(sachet);
        }
      }

      // KOTAK KASIR UANG KAYU & KALKULATOR MINI
      const cashBoxMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.8 });
      const cashBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 0.20), cashBoxMat);
      cashBox.position.set(-2.0, 1.15, 2.35);

      const calcMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.5 });
      const calculator = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.15), calcMat);
      calculator.position.set(-1.75, 1.11, 2.35);
      g.add(cashBox, calculator);

      // Bangku Panjang Kayu Warteg di Depan Konter
      const benchMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.7 });
      const longBench = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 0.4), benchMat);
      longBench.position.set(0, 0.48, 3.2);
      for (let bx of [-1.6, 0, 1.6]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.35), counterMat);
        leg.position.set(bx, 0.24, 3.2);
        g.add(leg);
      }
      g.add(longBench);

      // SPANDUK RESMI WARTEG BAHARI KUNING-HIJAU
      const bannerCanvas = document.createElement('canvas');
      bannerCanvas.width = 1024;
      bannerCanvas.height = 200;
      const bctx = bannerCanvas.getContext('2d')!;
      bctx.fillStyle = '#FEF08A'; // Kuning Warteg
      bctx.fillRect(0, 0, 1024, 200);
      bctx.strokeStyle = '#059669'; // Hijau Warteg
      bctx.lineWidth = 10;
      bctx.strokeRect(6, 6, 1012, 188);

      bctx.fillStyle = '#065F46';
      bctx.font = 'bold 50px sans-serif';
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.fillText('🍛 WARTEG BAHARI BU TEJO 🍛', 512, 65);

      bctx.fillStyle = '#991B1B';
      bctx.font = 'bold 28px sans-serif';
      bctx.fillText('ANEKA LAUK PAUK • NASI RAMES • ES TEH MANIS JUMBO', 512, 135);

      const bannerTex = new THREE.CanvasTexture(bannerCanvas);
      const bannerMesh = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.95, 0.06),
        new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.5 })
      );
      bannerMesh.position.set(0, 2.7, 2.24);
      g.add(bannerMesh);

      // Gorden Warteg Motif Biru di Jendela Samping
      const curtainMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.8 });
      const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.02), curtainMat);
      curtain.position.set(2.0, 1.6, 2.23);
      g.add(curtain);

      this.scene.add(g);
    };

    // Instantiate All Distinct Village Buildings Across the Map (Perumahan Cluster Modern)
    buildPublicToilet(-30, -12); // Paling Kiri: Kamar Mandi Umum 4 Bilik
    buildWartegBuTejo(WORLD_LOCATIONS.WARUNG_BU_TEJO.x, WORLD_LOCATIONS.WARUNG_BU_TEJO.z); // Kiri: Warteg Bahari Bu Tejo
    buildSalHouse(WORLD_LOCATIONS.RUMAH_SAL.x, WORLD_LOCATIONS.RUMAH_SAL.z); // Tengah: Rumah Sal (Cluster A)
    buildPakRtHouse(WORLD_LOCATIONS.RUMAH_PAK_RT.x, WORLD_LOCATIONS.RUMAH_PAK_RT.z); // Kanan: Rumah Pak RT (Cluster Eksekutif Hook)
    
    // TOKO BUNGA MEKAR ASRI (Mbak Hana Florist)
    const buildTokoBunga = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 0.22, 6.0),
        new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x78350F, roughness: 0.86 })
      );
      plinth.position.y = 0.11;
      plinth.receiveShadow = true;
      g.add(plinth);

      const intFloorMat = new THREE.MeshStandardMaterial({ color: 0xFCE7F3, roughness: 0.5 });
      const intFloor = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.04, 5.4), intFloorMat);
      intFloor.position.set(0, 0.24, 0);
      intFloor.receiveShadow = true;
      g.add(intFloor);

      const standPlatform = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.08, 1.8),
        new THREE.MeshStandardMaterial({ map: teakTex, color: 0x92400E, roughness: 0.7 })
      );
      standPlatform.position.set(0, 0.26, 1.55);
      g.add(standPlatform);

      const wallMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0xFDF2F8, roughness: 0.72 });
      const accentMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0xF472B6, roughness: 0.62 });

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.0, 3.2, 0.2), wallMat);
      backWall.position.set(0, 1.71, -2.6);
      backWall.castShadow = !this.isSoftwareGl;
      backWall.receiveShadow = true;

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 5.4), wallMat);
      leftWall.position.set(-3.4, 1.71, 0);
      leftWall.castShadow = !this.isSoftwareGl;
      leftWall.receiveShadow = true;

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 5.4), wallMat);
      rightWall.position.set(3.4, 1.71, 0);
      rightWall.castShadow = !this.isSoftwareGl;
      rightWall.receiveShadow = true;

      const frontBase = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.9, 0.2), accentMat);
      frontBase.position.set(0, 0.66, 2.6);
      frontBase.castShadow = !this.isSoftwareGl;
      frontBase.receiveShadow = true;

      const counterMat = new THREE.MeshStandardMaterial({ map: teakTex, color: 0x92400E, roughness: 0.45 });
      const counterTable = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.1, 0.7), counterMat);
      counterTable.position.set(0, 1.14, 2.55);
      counterTable.castShadow = !this.isSoftwareGl;
      counterTable.receiveShadow = true;

      const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.1, 0.2), wallMat);
      pillarL.position.set(-3.0, 2.16, 2.6);
      const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.1, 0.2), wallMat);
      pillarR.position.set(3.0, 2.16, 2.6);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.4, 0.2), wallMat);
      lintel.position.set(0, 3.01, 2.6);

      g.add(backWall, leftWall, rightWall, frontBase, counterTable, pillarL, pillarR, lintel);

      // Textured Tile Roof + Timber Fascia
      const roofMat = new THREE.MeshStandardMaterial({ map: roofTileTex, color: 0xBE185D, roughness: 0.76 });
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.4, 4), roofMat);
      roof.position.y = 3.9;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = !this.isSoftwareGl;
      const eaveTrim = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.12, 5.8), counterMat);
      eaveTrim.position.y = 3.24;
      g.add(roof, eaveTrim);

      this.registerNightLamp({
        x: WORLD_LOCATIONS.TOKO_BUNGA.x,
        y: 2.7,
        z: WORLD_LOCATIONS.TOKO_BUNGA.z + 0.5,
        color: 0xFFF1F2,
        distance: 12,
        decay: 1.5,
        alwaysOn: true,
        dayPointIntensity: 1.4,
        nightPointIntensity: 2.0,
      });

      const lampShade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.4, 0.22, 12),
        new THREE.MeshStandardMaterial({ color: 0xFB7185, roughness: 0.5 })
      );
      lampShade.position.set(0, 2.85, 0.5);
      const lampBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xFFFBEB, emissive: 0xFFF1F2, emissiveIntensity: 1.5 })
      );
      lampBulb.position.set(0, 2.72, 0.5);
      g.add(lampShade, lampBulb);

      const intShelfMat = new THREE.MeshStandardMaterial({ map: teakTex, color: 0x92400E, roughness: 0.7 });
      const backShelf1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 0.5), intShelfMat);
      backShelf1.position.set(0, 1.2, -2.2);
      const backShelf2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 0.5), intShelfMat);
      backShelf2.position.set(0, 1.8, -2.2);
      g.add(backShelf1, backShelf2);

      // Sculpted Ceramic Flower Pots with Leaf Rosettes & Blossoms on Back Shelves
      const flowerColors = [0xEC4899, 0xF59E0B, 0x8B5CF6, 0x10B981, 0x3B82F6, 0xEF4444, 0xFB7185, 0xFACC15];
      const shopLeafGeo = this.getOrCreateLeafBladeGeo('shop_leaf', 0.20, 0.075, 0.08, 0.04);
      const shopLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.65 });
      const potCeramMat = new THREE.MeshStandardMaterial({ color: 0xFFFBEB, roughness: 0.35 });
      const stamenMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.4 });
      for (let i = 0; i < 8; i++) {
        const isUpper = i >= 4;
        const px = -2.0 + (i % 4) * 1.33;
        const py = isUpper ? 1.84 : 1.24;
        const pz = -2.2;

        const pot = new THREE.Mesh(this.getSculptedPotGeo('shop_shelf', 0.14, 0.16, 0.10, 0.24), potCeramMat);
        pot.position.set(px, py, pz);
        g.add(pot);

        for (let li = 0; li < 4; li++) {
          const ang = (li * Math.PI) / 2 + i * 0.4;
          const lf = new THREE.Mesh(shopLeafGeo, shopLeafMat);
          lf.position.set(px, py + 0.22, pz);
          lf.rotation.set(0.45, ang, 0);
          g.add(lf);
        }

        const fMat = new THREE.MeshStandardMaterial({ color: flowerColors[i], roughness: 0.48 });
        for (let fi = 0; fi < 3; fi++) {
          const fang = (fi * Math.PI * 2) / 3;
          const fl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), fMat);
          fl.scale.set(1.2, 0.65, 1.2);
          fl.position.set(px + Math.cos(fang) * 0.07, py + 0.32 + fi * 0.025, pz + Math.sin(fang) * 0.07);
          g.add(fl);
        }
        const centerDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), stamenMat);
        centerDot.position.set(px, py + 0.37, pz);
        g.add(centerDot);
      }

      // Sculpted Countertop Bouquet Vases & Exterior Side Planters
      const buildBouquetVase = (vx: number, vy: number, vz: number, vaseColor: number, bloomColor: number) => {
        const vase = new THREE.Mesh(
          this.getSculptedPotGeo('shop_vase', 0.10, 0.13, 0.08, 0.26),
          new THREE.MeshStandardMaterial({ color: vaseColor, roughness: 0.22 })
        );
        vase.position.set(vx, vy, vz);
        g.add(vase);
        for (let li = 0; li < 4; li++) {
          const ang = (li * Math.PI) / 2;
          const lf = new THREE.Mesh(shopLeafGeo, shopLeafMat);
          lf.position.set(vx, vy + 0.23, vz);
          lf.rotation.set(0.38, ang, 0);
          g.add(lf);
        }
        const bMat = new THREE.MeshStandardMaterial({ color: bloomColor, roughness: 0.45 });
        for (let bi = 0; bi < 4; bi++) {
          const bang = (bi * Math.PI) / 2 + 0.3;
          const rose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), bMat);
          rose.position.set(vx + Math.cos(bang) * 0.06, vy + 0.34 + (bi % 2) * 0.03, vz + Math.sin(bang) * 0.06);
          g.add(rose);
        }
      };
      buildBouquetVase(-2.2, 1.19, 2.55, 0xE0E7FF, 0xF43F5E);
      buildBouquetVase(2.2, 1.19, 2.55, 0xFEF3C7, 0xF59E0B);
      addOrnamentalPlanter(g, -3.55, 0.22, 3.05, 0xEC4899);
      addOrnamentalPlanter(g, 3.55, 0.22, 3.05, 0xA855F7);

      const awningMat = new THREE.MeshStandardMaterial({ color: 0xFB7185, roughness: 0.8 });
      const awning = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.15, 1.4), awningMat);
      awning.position.set(0, 2.85, 3.3);
      awning.rotation.x = -0.25;
      awning.castShadow = !this.isSoftwareGl;
      g.add(awning);

      // Illuminated Signboard (Elevated nicely above awning)
      const signCanvas = document.createElement('canvas');
      signCanvas.width = 1024;
      signCanvas.height = 200;
      const sctx = signCanvas.getContext('2d')!;
      sctx.fillStyle = '#831843';
      sctx.fillRect(0, 0, 1024, 200);
      sctx.strokeStyle = '#F472B6';
      sctx.lineWidth = 10;
      sctx.strokeRect(6, 6, 1012, 188);
      sctx.fillStyle = '#FCE7F3';
      sctx.font = '900 46px sans-serif';
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillText('🌸 TOKO BUNGA MEKAR ASRI 🌸', 512, 65);
      sctx.fillStyle = '#FBCFE8';
      sctx.font = 'bold 26px sans-serif';
      sctx.fillText('ANEKA BUNGA SEGAR • BUKET WISUDA • TANAMAN HIAS', 512, 138);

      const signTex = new THREE.CanvasTexture(signCanvas);
      const signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.9, 0.08),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
      );
      signMesh.position.set(0, 3.65, 2.74);
      g.add(signMesh);

      this.scene.add(g);
    };
    buildTokoBunga(42, -12);

    // Welcome Doormat in Front of Sal's House (Tempat Istirahat & Ganti Hari)
    const doormatGeo = new THREE.PlaneGeometry(2.2, 1.4);
    const doormatMat = new THREE.MeshStandardMaterial({
      color: 0x92400E, // Rustic woven brown welcome mat
      roughness: 0.95,
    });
    const doormat = new THREE.Mesh(doormatGeo, doormatMat);
    doormat.rotation.x = -Math.PI / 2;
    doormat.position.set(WORLD_LOCATIONS.RUMAH_SAL.x, 0.02, WORLD_LOCATIONS.RUMAH_SAL.z + 5.5);
    doormat.receiveShadow = true;
    this.scene.add(doormat);

    // Indonesian Flag on Flagpole in front of Pak RT house
    const poleGeo = new THREE.CylinderGeometry(0.04, 0.05, 5, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.8 });
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(WORLD_LOCATIONS.RUMAH_PAK_RT.x + 3.5, 2.5, WORLD_LOCATIONS.RUMAH_PAK_RT.z + 5.5);
    pole.castShadow = true;
    this.scene.add(pole);

    // Red & White Flag
    const flagGeo = new THREE.BoxGeometry(0.02, 0.5, 1.0);
    const flagRedMat = new THREE.MeshStandardMaterial({ color: 0xDC2626 });
    const flagRed = new THREE.Mesh(flagGeo, flagRedMat);
    flagRed.position.set(WORLD_LOCATIONS.RUMAH_PAK_RT.x + 3.5, 4.6, WORLD_LOCATIONS.RUMAH_PAK_RT.z + 6.0);
    const flagWhiteMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF });
    const flagWhite = new THREE.Mesh(flagGeo, flagWhiteMat);
    flagWhite.position.set(WORLD_LOCATIONS.RUMAH_PAK_RT.x + 3.5, 4.1, WORLD_LOCATIONS.RUMAH_PAK_RT.z + 6.0);
    this.scene.add(flagRed, flagWhite);

    // RT Official Sign Board
    const signBoardGeo = new THREE.BoxGeometry(1.6, 0.9, 0.08);
    const signBoardMat = new THREE.MeshStandardMaterial({ color: 0x1E3A8A });
    const rtSign = new THREE.Mesh(signBoardGeo, signBoardMat);
    rtSign.position.set(WORLD_LOCATIONS.RUMAH_PAK_RT.x - 3.2, 1.8, WORLD_LOCATIONS.RUMAH_PAK_RT.z + 4.8);
    this.scene.add(rtSign);

    // =========================================================================
    // 3. PUSAT DAUR ULANG SAMPAH DESA DI PINGGIR SUNGAI (RECYCLING CENTER & TPS)
    // Sesuai Arahan User: Bangunan di dekat sungai tetap jadi Pusat Daur Ulang Sampah
    // =========================================================================
    const buildRecyclingCenter = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.85 });
      const woodRailingMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.75 });
      const orangeWallMat = new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.65 });
      const tealRoofMat = new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.7 });

      // Pondasi Bawah
      const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.26, 4.4), darkTrimMat);
      basePlinth.position.y = 0.13;
      basePlinth.receiveShadow = true;
      g.add(basePlinth);

      // Bangunan Utama Oranye
      const mainBuilding = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.9, 4.0), orangeWallMat);
      mainBuilding.position.set(0, 1.58, 0);
      mainBuilding.castShadow = true;
      mainBuilding.receiveShadow = true;
      g.add(mainBuilding);

      // List Trim Atas
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 4.4), darkTrimMat);
      topTrim.position.set(0, 3.05, 0);
      topTrim.castShadow = true;
      g.add(topTrim);

      // Pagar Balkon Atap
      for (let rx of [-3.0, 3.0]) {
        const railH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.8), woodRailingMat);
        railH.position.set(rx, 3.8, 0);
        g.add(railH);
      }
      const railF = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.08, 0.08), woodRailingMat);
      railF.position.set(0, 3.8, -1.9);
      const railB = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.08, 0.08), woodRailingMat);
      railB.position.set(0, 3.8, 1.9);
      g.add(railF, railB);

      for (let px of [-3.0, -1.5, 0, 1.5, 3.0]) {
        for (let pz of [-1.9, 1.9]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.1), woodRailingMat);
          post.position.set(px, 3.45, pz);
          g.add(post);
        }
      }

      // 4 Tiang Penopang & Kanopi Atap Miring
      const stiltMat = new THREE.MeshStandardMaterial({ color: 0x5C2404, roughness: 0.8 });
      for (let sx of [-1.8, 1.8]) {
        const stiltFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), stiltMat);
        stiltFront.position.set(sx, 4.2, -1.2);
        const stiltBack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, 0.14), stiltMat);
        stiltBack.position.set(sx, 4.55, 1.2);
        g.add(stiltFront, stiltBack);
      }

      const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 3.6), tealRoofMat);
      canopyRoof.position.set(0, 5.2, 0);
      canopyRoof.rotation.x = -0.22;
      canopyRoof.castShadow = true;
      g.add(canopyRoof);

      // Corong Mesin Intake Daur Ulang di Atap
      const chute = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 1.1, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.7, roughness: 0.3 })
      );
      chute.position.set(0, 3.65, 0);
      g.add(chute);

      // FLOWCHART DAUR ULANG (COLLECT WASTE -> SORT -> REFINE -> PRODUCT)
      const flowCanvas = document.createElement('canvas');
      flowCanvas.width = 512;
      flowCanvas.height = 512;
      const fctx = flowCanvas.getContext('2d')!;
      fctx.fillStyle = '#EA580C';
      fctx.fillRect(0, 0, 512, 512);

      const steps = [
        { y: 30, text: 'COLLECT WASTE' },
        { y: 155, text: 'SORT' },
        { y: 280, text: 'REFINE' },
        { y: 405, text: 'PRODUCT' },
      ];
      steps.forEach((s) => {
        fctx.fillStyle = '#FED7AA';
        fctx.fillRect(40, s.y, 350, 85);
        fctx.strokeStyle = '#78350F';
        fctx.lineWidth = 6;
        fctx.strokeRect(40, s.y, 350, 85);

        fctx.fillStyle = '#451A03';
        fctx.font = '900 36px sans-serif';
        fctx.textAlign = 'center';
        fctx.textBaseline = 'middle';
        fctx.fillText(s.text, 215, s.y + 43);
      });

      fctx.fillStyle = '#451A03';
      fctx.strokeStyle = '#451A03';
      fctx.lineWidth = 8;
      for (let ay of [118, 243, 368]) {
        fctx.beginPath();
        fctx.moveTo(215, ay);
        fctx.lineTo(215, ay + 30);
        fctx.stroke();
        fctx.beginPath();
        fctx.moveTo(202, ay + 20);
        fctx.lineTo(215, ay + 34);
        fctx.lineTo(228, ay + 20);
        fctx.fill();
      }
      fctx.beginPath();
      fctx.moveTo(390, 447);
      fctx.lineTo(440, 447);
      fctx.lineTo(440, 72);
      fctx.lineTo(395, 72);
      fctx.stroke();
      fctx.beginPath();
      fctx.moveTo(408, 62);
      fctx.lineTo(392, 72);
      fctx.lineTo(408, 82);
      fctx.fill();

      const flowTex = new THREE.CanvasTexture(flowCanvas);
      const flowMat = new THREE.MeshStandardMaterial({ map: flowTex, roughness: 0.3, side: THREE.FrontSide });
      
      // North Wall Flowchart (Facing village road entrance)
      const flowMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), flowMat);
      flowMesh.position.set(-1.4, 1.55, -2.06);
      flowMesh.rotation.y = Math.PI;
      g.add(flowMesh);

      // Porthole Window North (Facing village road entrance)
      const portholeFrame = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.08, 12, 24),
        new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.7 })
      );
      portholeFrame.position.set(0.45, 1.75, -2.02);
      const portholeGlass = new THREE.Mesh(
        new THREE.CircleGeometry(0.38, 24),
        new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.1, metalness: 0.4 })
      );
      portholeGlass.position.set(0.45, 1.75, -2.03);
      portholeGlass.rotation.y = Math.PI;
      g.add(portholeFrame, portholeGlass);

      // Signboard: RECYCLING CENTER / TPS DESA
      const signCanvas = document.createElement('canvas');
      signCanvas.width = 512;
      signCanvas.height = 256;
      const sctx = signCanvas.getContext('2d')!;
      sctx.fillStyle = '#065F46';
      sctx.fillRect(0, 0, 512, 256);
      sctx.strokeStyle = '#34D399';
      sctx.lineWidth = 12;
      sctx.strokeRect(8, 8, 496, 240);
      sctx.fillStyle = '#FEF08A';
      sctx.font = '900 48px sans-serif';
      sctx.textAlign = 'center';
      sctx.fillText('RECYCLING', 256, 85);
      sctx.fillText('CENTER', 256, 155);
      sctx.fillStyle = '#A7F3D0';
      sctx.font = 'bold 24px sans-serif';
      sctx.fillText('♻️ TPS DESA ♻️', 256, 215);

      const signTex = new THREE.CanvasTexture(signCanvas);
      const signMat = new THREE.MeshStandardMaterial({ map: signTex, side: THREE.FrontSide });

      // Signboard North (Facing village road entrance)
      const signFrame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.05, 0.08), new THREE.MeshStandardMaterial({ color: 0x78350F }));
      signFrame.position.set(1.9, 1.75, -2.05);
      const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), signMat);
      signBoard.position.set(1.9, 1.75, -2.1);
      signBoard.rotation.y = Math.PI;
      g.add(signFrame, signBoard);

      // Overhead Rooftop Fascia Sign (Facing North / Village entrance only)
      const topTpsCanvas = document.createElement('canvas');
      topTpsCanvas.width = 1024;
      topTpsCanvas.height = 200;
      const ttCtx = topTpsCanvas.getContext('2d')!;
      ttCtx.fillStyle = '#064E3B';
      ttCtx.fillRect(0, 0, 1024, 200);
      ttCtx.strokeStyle = '#10B981';
      ttCtx.lineWidth = 10;
      ttCtx.strokeRect(6, 6, 1012, 188);
      ttCtx.fillStyle = '#FEF08A';
      ttCtx.font = '900 44px sans-serif';
      ttCtx.textAlign = 'center';
      ttCtx.textBaseline = 'middle';
      ttCtx.fillText('♻️ PUSAT DAUR ULANG SAMPAH DESA (TPS) ♻️', 512, 68);
      ttCtx.fillStyle = '#A7F3D0';
      ttCtx.font = 'bold 26px sans-serif';
      ttCtx.fillText('WORKSHOP PENGOLAHAN: PILAH • REFINING • PRODUK ECO-REWARD', 512, 136);

      const topTpsTex = new THREE.CanvasTexture(topTpsCanvas);
      const topTpsMat = new THREE.MeshStandardMaterial({ map: topTpsTex, roughness: 0.35, side: THREE.FrontSide });

      const topTpsNorth = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.85), topTpsMat);
      topTpsNorth.position.set(0, 4.35, -1.25);
      topTpsNorth.rotation.y = Math.PI;

      // Solid wooden backing board for the north sign so no text shows backwards from the river
      const topTpsBacking = new THREE.Mesh(
        new THREE.BoxGeometry(4.24, 0.88, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.8 })
      );
      topTpsBacking.position.set(0, 4.35, -1.22);
      g.add(topTpsNorth, topTpsBacking);

      // Tong Sampah Roda Biru & Cokelat
      const createWheelieBin = (bx: number, bz: number, colorHex: number) => {
        const binGroup = new THREE.Group();
        binGroup.position.set(bx, 0, bz);
        const bMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.6 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.1, 0.65), bMat);
        body.position.y = 0.65;
        const lid = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.75), bMat);
        lid.position.y = 1.25;
        binGroup.add(body, lid);
        return binGroup;
      };
      g.add(createWheelieBin(1.1, -2.6, 0x0284C7));
      g.add(createWheelieBin(2.0, -2.6, 0x78350F));

      // Tumpukan Sampah Daur Ulang & Kebun Kompos
      const coneScrap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 6), new THREE.MeshStandardMaterial({ color: 0x16A34A }));
      coneScrap.position.set(2.6, 0.16, -2.4);
      const rockScrap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), new THREE.MeshStandardMaterial({ color: 0x475569 }));
      rockScrap.position.set(3.0, 0.18, -2.4);
      g.add(coneScrap, rockScrap);

      // Pohon Pinus di Sisi TPS (realistis dengan tinggi berbeda)
      g.add(this.buildRealisticPineTreeGroup(-4.4, -1.0, 0.78, 0x15803D, false));
      g.add(this.buildRealisticPineTreeGroup(4.2, 0.8, 0.96, 0x166534, false));

      this.scene.add(g);
    };

    // =========================================================================
    // 4. BALIHO & PAPAN PENGUMUMAN ISU TERKINI ALAM DEKAT RUMAH WARGA
    // Sesuai Arahan User: Bangunan dekat rumah warga dijadikan papan pengumuman/baliho
    // tentang info terkini kejadian alam di Indonesia (Karhutla, Tata Kelola SDA, Petisi)
    // =========================================================================
    // =========================================================================
    // 4. PAVILIUN ADVOKASI & BALIHO INFORMASI ISU LINGKUNGAN HIDUP DESA
    // Sesuai Arahan User: Bentuk bangunan disempurnakan menjadi paviliun informasi
    // yang lapang, anggun, dengan papan display besar dan penulisan rapi tanpa keluar garis!
    // =========================================================================
    const buildEnvironmentalBulletin = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      // Material Palettes
      const andesiteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
      const darkTeakMat = new THREE.MeshStandardMaterial({ color: 0x3E1805, roughness: 0.8 });
      const polishedWoodMat = new THREE.MeshStandardMaterial({ color: 0x5C2404, roughness: 0.7 });
      const greenTileRoofMat = new THREE.MeshStandardMaterial({ color: 0x064E3B, roughness: 0.65 });
      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.4, metalness: 0.3 });

      // 1. Base Andesite Stone Plinth (Pondasi Batu Bertingkat yang Megah)
      const plinthBase = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.26, 4.6), andesiteMat);
      plinthBase.position.y = 0.13;
      plinthBase.receiveShadow = true;
      g.add(plinthBase);

      const plinthStep = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.14, 0.8), andesiteMat);
      plinthStep.position.set(0, 0.07, 2.45);
      plinthStep.receiveShadow = true;
      g.add(plinthStep);

      // 2. Main Wooden Structural Pillars (4 Tiang Kayu Jati Kokoh)
      const pillarGeo = new THREE.BoxGeometry(0.24, 4.4, 0.24);
      for (let px of [-3.8, 3.8]) {
        for (let pz of [-1.8, 1.8]) {
          const pillar = new THREE.Mesh(pillarGeo, darkTeakMat);
          pillar.position.set(px, 2.33, pz);
          pillar.castShadow = true;
          pillar.receiveShadow = true;

          // Stone base under pillar
          const stoneBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.36), andesiteMat);
          stoneBase.position.set(px, 0.23, pz);
          g.add(pillar, stoneBase);
        }
      }

      // Horizontal Tie Beams
      const beamLong = new THREE.BoxGeometry(8.0, 0.22, 0.22);
      const bFront = new THREE.Mesh(beamLong, darkTeakMat);
      bFront.position.set(0, 4.3, 1.8);
      const bBack = new THREE.Mesh(beamLong, darkTeakMat);
      bBack.position.set(0, 4.3, -1.8);
      g.add(bFront, bBack);

      for (let sx of [-3.8, 3.8]) {
        const beamSide = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 3.8), darkTeakMat);
        beamSide.position.set(sx, 4.3, 0);
        g.add(beamSide);
      }

      // 3. Central Grand Display Backing Wall (Dinding Kokoh Penyangga Papan Pengumuman)
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.5, 0.25), polishedWoodMat);
      backWall.position.set(0, 2.0, 0.05);
      backWall.castShadow = true;
      backWall.receiveShadow = true;
      g.add(backWall);

      // 4. Overhanging Pagoda Canopy Roof (Atap Paviliun Pelindung Cuaca)
      const roofLower = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.2, 5.2), greenTileRoofMat);
      roofLower.position.set(0, 4.5, 0);
      roofLower.castShadow = true;

      const roofUpper = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 3.8), greenTileRoofMat);
      roofUpper.position.set(0, 4.75, 0);
      roofUpper.castShadow = true;

      const roofCrown = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.1, 4), goldTrimMat);
      roofCrown.position.set(0, 5.4, 0);
      roofCrown.rotation.y = Math.PI / 4;
      g.add(roofLower, roofUpper, roofCrown);

      // =========================================================================
      // GIANT BULLETIN & BALIHO CANVAS (PAPAN PENGUMUMAN ISU ALAM & KARHUTLA)
      // Resolution 2560 x 1440 (Ultra Legible, High Contrast & Sangat Mudah Dibaca)
      // =========================================================================
      const bCanvas = document.createElement('canvas');
      bCanvas.width = 2560;
      bCanvas.height = 1440;
      const bctx = bCanvas.getContext('2d')!;

      // Background Slate & Wood Outer Frame Border
      bctx.fillStyle = '#090D16';
      bctx.fillRect(0, 0, 2560, 1440);
      bctx.fillStyle = '#78350F';
      bctx.fillRect(16, 16, 2528, 1408);
      bctx.strokeStyle = '#F59E0B';
      bctx.lineWidth = 12;
      bctx.strokeRect(16, 16, 2528, 1408);

      // Clean Ultra-Bright White Surface (Kontras Maksimal untuk Teks)
      bctx.fillStyle = '#FFFFFF';
      bctx.fillRect(36, 36, 2488, 1368);

      // Subtle warm grid lines for technical investigation aesthetic
      bctx.strokeStyle = 'rgba(226, 232, 240, 0.6)';
      bctx.lineWidth = 1.5;
      for (let gx = 80; gx < 2480; gx += 80) {
        bctx.beginPath();
        bctx.moveTo(gx, 215);
        bctx.lineTo(gx, 1270);
        bctx.stroke();
      }

      // --- HEADER UTAMA BESAR & MENCOLOK (Height: 168px) ---
      bctx.fillStyle = '#881337'; // Crimson Red
      bctx.fillRect(44, 44, 2472, 168);
      bctx.strokeStyle = '#FACC15'; // Gold Border
      bctx.lineWidth = 7;
      bctx.strokeRect(44, 44, 2472, 168);

      // Hazard Warning Diagonal Stripes along Header Border
      bctx.fillStyle = '#FBBF24';
      for (let hx = 44; hx < 2516; hx += 48) {
        bctx.beginPath();
        bctx.moveTo(hx, 44);
        bctx.lineTo(hx + 24, 44);
        bctx.lineTo(hx + 10, 60);
        bctx.lineTo(hx - 14, 60);
        bctx.fill();
      }

      bctx.fillStyle = '#FFFFFF';
      bctx.font = '900 68px "Plus Jakarta Sans", sans-serif';
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.fillText('📢 PAPAN PENGUMUMAN & ADVOKASI LINGKUNGAN DESA 📢', 1280, 102);

      bctx.fillStyle = '#FEF08A';
      bctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
      bctx.fillText('PUSAT INFORMASI RESMI WARGA: DARURAT KARHUTLA • KRISIS EKOLOGIS • SUARA & PETISI RAKYAT', 1280, 164);

      // --- 4 KARTU BERITA & INVESTIGASI (Font Besar, Kontras Tinggi & Sangat Jelas) ---
      const newsCards = [
        {
          x: 55,
          y: 228,
          w: 1210,
          h: 508,
          tag: '🔴 DARURAT KARHUTLA & DEFORESTASI',
          tagBg: '#DC2626',
          title: 'Hutan & Gambut Sengaja Dibakar!',
          bullets: [
            { icon: '🚨', hl: '1,2 JUTA HA HANGUS: ', text: 'Lahan gambut dibakar terencana demi ekspansi konsesi sawit.' },
            { icon: '☠️', hl: 'KABUT ASAP BERACUN: ', text: 'Polusi partikel PM2.5 ekstrem meracuni anak-anak & warga.' },
            { icon: '⚖️', hl: 'KETIMPANGAN HUKUM: ', text: 'Korporasi pembakar kebal, petani kecil dikambinghitamkan.' },
          ],
          pinX: 660,
          pinY: 222,
        },
        {
          x: 1295,
          y: 228,
          w: 1210,
          h: 508,
          tag: '⚠️ TATA KELOLA TAMBANG & AMDAL',
          tagBg: '#D97706',
          title: 'Obral Izin Tambang Rugikan Rakyat!',
          bullets: [
            { icon: '🚜', hl: 'AMDAL DIABAIKAN: ', text: 'Izin tambang diobral ugal-ugalan tanpa kajian daya dukung pulau.' },
            { icon: '🏔️', hl: 'HULU SUNGAI DIKERUK: ', text: 'Hutan lindung dan ruang hidup warga digusur demi oligarki.' },
            { icon: '🕳️', hl: 'LUBANG TAMBANG MAUT: ', text: 'Dibiarkan menganga tanpa reklamasi & mencemari air tanah.' },
          ],
          pinX: 1900,
          pinY: 222,
        },
        {
          x: 55,
          y: 756,
          w: 1210,
          h: 508,
          tag: '🌊 KRISIS SUNGAI & PENCEMARAN AIR',
          tagBg: '#0284C7',
          title: 'Sungai Tercemar Limbah Kimia B3 & Plastik!',
          bullets: [
            { icon: '🧪', hl: '80% DAS TERCEMAR: ', text: 'Sungai berubah dari sumber berkah menjadi saluran limbah beracun.' },
            { icon: '🐟', hl: 'BIOTA AIR MUSNAH: ', text: 'Ikan asli sungai punah massal akibat racun limbah pabrik liar.' },
            { icon: '🚰', hl: 'KRISIS AIR MINUM: ', text: 'Warga kehilangan air bersih dan terancam penyakit kronis.' },
          ],
          pinX: 660,
          pinY: 750,
        },
        {
          x: 1295,
          y: 756,
          w: 1210,
          h: 508,
          tag: '✊ SUARA & PETISI RAKYAT DESA',
          tagBg: '#15803D',
          title: 'Tuntutan Warga: Pulihkan Hak & Lingkungan!',
          bullets: [
            { icon: '🛑', hl: 'MORATORIUM TOTAL: ', text: 'Stop seluruh izin tambang baru & deforestasi di hulu sungai.' },
            { icon: '⚖️', hl: 'SITA ASET PERUSAK: ', text: 'Paksa korporasi perusak membayar ganti rugi pemulihan ekologis.' },
            { icon: '✍️', hl: 'SALURKAN SUARA ANDA: ', text: 'Tekan [E] di depan papan ini untuk menandatangani petisi bersama!' },
          ],
          pinX: 1900,
          pinY: 750,
        },
      ];

      // Draw Investigative String behind cards
      bctx.strokeStyle = '#EF4444';
      bctx.lineWidth = 4;
      bctx.setLineDash([16, 12]);
      bctx.beginPath();
      bctx.moveTo(660, 222);
      bctx.lineTo(1900, 222);
      bctx.lineTo(1900, 750);
      bctx.lineTo(660, 750);
      bctx.stroke();
      bctx.setLineDash([]);

      newsCards.forEach((c) => {
        // Drop Shadow
        bctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        bctx.fillRect(c.x + 8, c.y + 8, c.w, c.h);

        // White Card Background with Bold Border
        bctx.fillStyle = '#FFFFFF';
        bctx.fillRect(c.x, c.y, c.w, c.h);
        bctx.strokeStyle = '#CBD5E1';
        bctx.lineWidth = 3.5;
        bctx.strokeRect(c.x, c.y, c.w, c.h);

        // Inner Left Accent Color Bar
        bctx.fillStyle = c.tagBg;
        bctx.fillRect(c.x, c.y, 14, c.h);

        // Category Tag Badge
        bctx.font = '900 30px "Plus Jakarta Sans", sans-serif';
        const badgeW = bctx.measureText(c.tag).width + 44;
        bctx.fillStyle = c.tagBg;
        bctx.fillRect(c.x + 28, c.y + 18, badgeW, 46);

        bctx.fillStyle = '#FFFFFF';
        bctx.textAlign = 'left';
        bctx.textBaseline = 'middle';
        bctx.fillText(c.tag, c.x + 50, c.y + 41);

        // Card Headline (Ultra-Legible 44px)
        bctx.fillStyle = '#0F172A';
        bctx.font = '900 42px "Plus Jakarta Sans", sans-serif';
        bctx.fillText(c.title, c.x + 28, c.y + 98);

        // Underline Separator
        bctx.strokeStyle = c.tagBg;
        bctx.lineWidth = 3.5;
        bctx.beginPath();
        bctx.moveTo(c.x + 28, c.y + 128);
        bctx.lineTo(c.x + c.w - 28, c.y + 128);
        bctx.stroke();

        // 3 Large Bullet Rows with Highlight Headers & Clear Text (Font 32px / 30px)
        let curY = c.y + 152;
        c.bullets.forEach((b) => {
          // Row background box for optimal readability
          bctx.fillStyle = '#F8FAFC';
          bctx.fillRect(c.x + 26, curY - 6, c.w - 52, 98);
          bctx.strokeStyle = '#E2E8F0';
          bctx.lineWidth = 1.5;
          bctx.strokeRect(c.x + 26, curY - 6, c.w - 52, 98);

          // Icon
          bctx.font = '36px sans-serif';
          bctx.fillText(b.icon, c.x + 38, curY + 40);

          // Highlight Title
          bctx.fillStyle = c.tagBg;
          bctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
          bctx.textAlign = 'left';
          bctx.textBaseline = 'top';
          bctx.fillText(b.hl, c.x + 92, curY + 8);

          // Body Text
          bctx.fillStyle = '#1E293B';
          bctx.font = 'bold 29px "Plus Jakarta Sans", sans-serif';
          bctx.fillText(b.text, c.x + 92, curY + 48);

          curY += 112;
        });

        // 3D Red Pushpin
        bctx.fillStyle = 'rgba(0,0,0,0.35)';
        bctx.beginPath();
        bctx.arc(c.pinX + 4, c.pinY + 5, 16, 0, Math.PI * 2);
        bctx.fill();

        bctx.fillStyle = '#DC2626';
        bctx.beginPath();
        bctx.arc(c.pinX, c.pinY, 15, 0, Math.PI * 2);
        bctx.fill();

        bctx.fillStyle = '#FECACA';
        bctx.beginPath();
        bctx.arc(c.pinX - 4, c.pinY - 4, 5, 0, Math.PI * 2);
        bctx.fill();
      });

      // --- BAR INTERAKSI BAWAH (Height: 110px, Sangat Mencolok, Emas & Cyan) ---
      bctx.fillStyle = '#0F172A';
      bctx.fillRect(44, 1285, 2472, 115);
      bctx.strokeStyle = '#FACC15';
      bctx.lineWidth = 6;
      bctx.strokeRect(44, 1285, 2472, 115);

      bctx.fillStyle = '#FEF08A';
      bctx.font = '900 46px "Plus Jakarta Sans", sans-serif';
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.fillText('👉 [TEKAN TOMBOL E] UNTUK MEMBACA DOKUMEN INVESTIGASI LENGKAP & PETISI WARGA 👈', 1280, 1342);

      // Canvas Texture Setup with High Anisotropy & Self-Illumination (Menyala Terang di Malam Hari)
      const bTex = new THREE.CanvasTexture(bCanvas);
      bTex.anisotropy = 16;
      bTex.generateMipmaps = true;
      bTex.minFilter = THREE.LinearMipmapLinearFilter;
      const bMat = new THREE.MeshStandardMaterial({
        map: bTex,
        roughness: 0.15,
        side: THREE.DoubleSide,
        emissive: 0xffffff,
        emissiveMap: bTex,
        emissiveIntensity: 0.0, // Awal 0, menyala terang hanya saat malam hari!
      });
      // Daftarkan material papan pengumuman agar menyala terang (0.95) hanya di malam hari
      this.registerNightMaterial(bMat, 0.95, 0.0);

      // Papan Display Menghadap Depan Jalan (South)
      const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 3.35), bMat);
      boardMesh.position.set(0, 2.0, 0.2);
      boardMesh.rotation.y = 0;
      boardMesh.castShadow = false;
      boardMesh.receiveShadow = false;
      g.add(boardMesh);

      // Papan Display Sisi Belakang (North)
      const boardMeshBack = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 3.35), bMat);
      boardMeshBack.position.set(0, 2.0, -0.1);
      boardMeshBack.rotation.y = Math.PI;
      boardMeshBack.castShadow = false;
      boardMeshBack.receiveShadow = false;
      g.add(boardMeshBack);

      // Lis Frame Kayu Jati Keliling Papan
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.75 });
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.12, 0.35), frameMat);
      fTop.position.set(0, 3.72, 0.05);
      const fBottom = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.12, 0.35), frameMat);
      fBottom.position.set(0, 0.28, 0.05);
      const fLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.5, 0.35), frameMat);
      fLeft.position.set(-3.7, 2.0, 0.05);
      const fRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.5, 0.35), frameMat);
      fRight.position.set(3.7, 2.0, 0.05);
      g.add(fTop, fBottom, fLeft, fRight);

      // =========================================================================
      // SISTEM PENERANGAN LENGKAP PAPAN PENGUMUMAN (GALLERY SPOTLIGHTS & UPLIGHTS)
      // User Request: "lampunya hanya menyala pada saat malam hari"
      // 1. 3 Lampu Sorot Atas (Overhead Floodlights) - Hanya menyala malam hari
      // 2. 2 Lampu Sorot Bawah (Ground Stage Uplights) - Hanya menyala malam hari
      // 3. 2 Tiang Lampu Taman (PJU Lanterns) - Hanya menyala malam hari
      // =========================================================================
      const fixtureMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.85, roughness: 0.25 });
      const glowLensMat = new THREE.MeshStandardMaterial({
        color: 0xFEF08A,
        emissive: 0xFDE047,
        emissiveIntensity: 0.0, // Menyala saat malam tiba
      });
      this.registerNightMaterial(glowLensMat, 3.5, 0.0);

      // 1. Lampu Sorot Atas (Overhead Floodlight Brackets & PointLights)
      for (let fx of [-2.4, 0, 2.4]) {
        // Arm & Bracket
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), fixtureMat);
        arm.position.set(fx, 4.25, 1.6);
        arm.rotation.x = Math.PI / 4;

        // Wide Floodlight Casing
        const lampCasing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.28, 12), fixtureMat);
        lampCasing.position.set(fx, 4.12, 1.78);
        lampCasing.rotation.x = -Math.PI / 3.2;

        // Bright Glowing Lens
        const lampLens = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 12), glowLensMat);
        lampLens.position.set(fx, 4.07, 1.83);
        lampLens.rotation.x = -Math.PI / 3.2;

        g.add(arm, lampCasing, lampLens);
        this.registerNightLamp({
          x: WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.x + fx,
          y: 3.85,
          z: WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.z + 1.3,
          color: 0xFFFBEB,
          distance: 9.5,
          decay: 1.2,
          mesh: lampLens,
          nightPointIntensity: 3.5,
          nightEmissiveIntensity: 3.5,
        });
      }

      // 2. Lampu Sorot Bawah (Floor Stage Uplights di Permukaan Plinth Depan)
      for (let ufx of [-2.4, 2.4]) {
        const upBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.14, 12), fixtureMat);
        upBase.position.set(ufx, 0.32, 1.65);

        const upHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.24, 12), fixtureMat);
        upHousing.position.set(ufx, 0.42, 1.55);
        upHousing.rotation.x = Math.PI / 3.2;

        const upLens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 12), glowLensMat);
        upLens.position.set(ufx, 0.46, 1.5);
        upLens.rotation.x = Math.PI / 3.2;

        g.add(upBase, upHousing, upLens);
        this.registerNightLamp({
          x: WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.x + ufx,
          y: 0.55,
          z: WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.z + 1.4,
          color: 0xFEF08A,
          distance: 7.5,
          decay: 1.2,
          mesh: upLens,
          nightPointIntensity: 2.8,
          nightEmissiveIntensity: 3.5,
        });
      }

      // 3. Tiang Lampu Taman (Twin Lantern Posts) di Kiri & Kanan Depan Paviliun
      const lanternMat = new THREE.MeshStandardMaterial({
        color: 0xFEF08A,
        emissive: 0xF59E0B,
        emissiveIntensity: 0.0, // Menyala saat malam tiba
      });
      this.registerNightMaterial(lanternMat, 2.8, 0.0);

      for (let px of [-4.5, 4.5]) {
        const postPillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.12, 3.6, 8),
          new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8, roughness: 0.3 })
        );
        postPillar.position.set(px, 1.8, 2.6);
        postPillar.castShadow = true;

        const postBase = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.35, 0.5),
          andesiteMat
        );
        postBase.position.set(px, 0.175, 2.6);

        // Curved arm holding lantern
        const postArm = new THREE.Mesh(
          new THREE.BoxGeometry(px < 0 ? 0.6 : -0.6, 0.06, 0.06),
          fixtureMat
        );
        postArm.position.set(px + (px < 0 ? 0.25 : -0.25), 3.4, 2.6);

        // Hexagonal Lantern
        const pLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.38, 6), lanternMat);
        pLantern.position.set(px + (px < 0 ? 0.5 : -0.5), 3.2, 2.6);

        const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 6), fixtureMat);
        lanternCap.position.set(px + (px < 0 ? 0.5 : -0.5), 3.45, 2.6);

        g.add(postPillar, postBase, postArm, pLantern, lanternCap);
        this.registerNightLamp({
          x: WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.x + px + (px < 0 ? 0.5 : -0.5),
          y: 3.1,
          z: WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.z + 2.6,
          color: 0xFDE047,
          distance: 13,
          decay: 1.3,
          mesh: pLantern,
          nightPointIntensity: 3.2,
          nightEmissiveIntensity: 2.8,
        });
      }

      // 4. Plang Atas Fascia Kanopi: "POS ADVOKASI ALAM & TATA KELOLA SDA"
      const topSignCanvas = document.createElement('canvas');
      topSignCanvas.width = 1280;
      topSignCanvas.height = 240;
      const tsCtx = topSignCanvas.getContext('2d')!;
      tsCtx.fillStyle = '#881337';
      tsCtx.fillRect(0, 0, 1280, 240);
      tsCtx.strokeStyle = '#FACC15';
      tsCtx.lineWidth = 14;
      tsCtx.strokeRect(8, 8, 1264, 224);
      tsCtx.fillStyle = '#FEF08A';
      tsCtx.font = '900 56px sans-serif';
      tsCtx.textAlign = 'center';
      tsCtx.textBaseline = 'middle';
      tsCtx.fillText('🌿 PAPAN PENGUMUMAN ISU ALAM & SUARA DESA 🌿', 640, 75);
      tsCtx.fillStyle = '#FFFFFF';
      tsCtx.font = 'bold 30px sans-serif';
      tsCtx.fillText('Pusat Advokasi Rakyat • Lindungi Hutan, Karhutla & Sungai Desa', 640, 155);

      const topSignTex = new THREE.CanvasTexture(topSignCanvas);
      topSignTex.anisotropy = 16;
      const topSignMat = new THREE.MeshStandardMaterial({
        map: topSignTex,
        roughness: 0.2,
        side: THREE.DoubleSide,
        emissive: 0xffffff,
        emissiveMap: topSignTex,
        emissiveIntensity: 0.0, // Menyala saat malam tiba
      });
      this.registerNightMaterial(topSignMat, 0.85, 0.0);

      const topSignSouth = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.05), topSignMat);
      topSignSouth.position.set(0, 4.3, 1.95);
      topSignSouth.rotation.y = 0;
      topSignSouth.castShadow = false;
      topSignSouth.receiveShadow = false;
      g.add(topSignSouth);

      // 6. Spanduk Advokasi di Sebelah KIRI Paviliun (Tidak Mengganggu Papan Berita)
      const bannerCanvas = document.createElement('canvas');
      bannerCanvas.width = 512;
      bannerCanvas.height = 256;
      const bnCtx = bannerCanvas.getContext('2d')!;
      bnCtx.fillStyle = '#FFFFFF';
      bnCtx.fillRect(0, 0, 512, 256);
      bnCtx.strokeStyle = '#DC2626';
      bnCtx.lineWidth = 10;
      bnCtx.strokeRect(6, 6, 500, 244);
      bnCtx.fillStyle = '#DC2626';
      bnCtx.font = '900 36px sans-serif';
      bnCtx.textAlign = 'center';
      bnCtx.fillText('JAGA HUTAN & SUNGAI!', 256, 75);
      bnCtx.font = '900 30px sans-serif';
      bnCtx.fillStyle = '#0F172A';
      bnCtx.fillText('BUMI BUKAN MILIK OLIGARKI', 256, 135);
      bnCtx.font = 'bold 20px sans-serif';
      bnCtx.fillStyle = '#15803D';
      bnCtx.fillText('🌿 STOP KARHUTLA & TAMBANG LIAR 🌿', 256, 195);

      const bannerTex = new THREE.CanvasTexture(bannerCanvas);
      const bannerMat = new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.6, side: THREE.DoubleSide });

      const bambooMat = new THREE.MeshStandardMaterial({ color: 0x854D0E, roughness: 0.8 });
      const pole1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.4, 8), bambooMat);
      pole1.position.set(-4.8, 1.2, 2.2);
      const pole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.4, 8), bambooMat);
      pole2.position.set(-3.2, 1.2, 2.2);
      const bannerClothStand = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.95), bannerMat);
      bannerClothStand.position.set(-4.0, 1.25, 2.22);
      bannerClothStand.rotation.y = 0.08;
      g.add(pole1, pole2, bannerClothStand);

      // 7. Kotak Petisi & Aspirasi Warga di Sebelah KANAN Paviliun (Rapi & Mudah Dijangkau)
      const pBoxGroup = new THREE.Group();
      pBoxGroup.position.set(4.3, 0, 2.1);
      const pStand = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.9, 8), darkTeakMat);
      pStand.position.y = 0.45;
      const pMesh = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.52), new THREE.MeshStandardMaterial({ color: 0xB91C1C, roughness: 0.5 }));
      pMesh.position.y = 1.0;

      const pSlot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.02), goldTrimMat);
      pSlot.position.set(0, 1.15, 0.27);

      const pLabelCanvas = document.createElement('canvas');
      pLabelCanvas.width = 256;
      pLabelCanvas.height = 128;
      const plCtx = pLabelCanvas.getContext('2d')!;
      plCtx.fillStyle = '#FFFFFF';
      plCtx.fillRect(0, 0, 256, 128);
      plCtx.fillStyle = '#991B1B';
      plCtx.font = '900 24px sans-serif';
      plCtx.textAlign = 'center';
      plCtx.fillText('KOTAK PETISI', 128, 55);
      plCtx.fillStyle = '#0F172A';
      plCtx.font = 'bold 16px sans-serif';
      plCtx.fillText('& SUARA WARGA', 128, 90);
      const pLabelTex = new THREE.CanvasTexture(pLabelCanvas);
      const pLabelMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.24), new THREE.MeshStandardMaterial({ map: pLabelTex }));
      pLabelMesh.position.set(0, 0.95, 0.27);

      pBoxGroup.add(pStand, pMesh, pSlot, pLabelMesh);
      g.add(pBoxGroup);

      // 8. Megaphone Pengeras Suara di Tiang Sudut Kanan Depan
      const megaphone = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.38, 12),
        new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.4 })
      );
      megaphone.position.set(3.8, 3.4, 1.8);
      megaphone.rotation.x = -Math.PI / 2;
      megaphone.rotation.y = 0.2;
      g.add(megaphone);

      // 9. Lampu Lentera Penerangan Malam di Sudut Kiri & Kanan (Hanya menyala malam hari)
      for (let lx of [-3.8, 3.8]) {
        const cornerLanternMat = new THREE.MeshStandardMaterial({
          color: 0xFEF08A,
          emissive: 0xF59E0B,
          emissiveIntensity: 0.0,
        });
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.24), cornerLanternMat);
        lantern.position.set(lx, 3.9, 1.8);
        g.add(lantern);
        this.registerNightMaterial(cornerLanternMat, 0.8, 0.0);
      }

      this.scene.add(g);
    };

    // Instantiate Landmarks Across the Map
    // 1. Pusat Daur Ulang Sampah di Pinggir Sungai (WORLD_LOCATIONS.POS_JAGA: x = -24, z = 18)
    buildRecyclingCenter(WORLD_LOCATIONS.POS_JAGA.x, WORLD_LOCATIONS.POS_JAGA.z);

    // 2. Papan Pengumuman & Baliho Isu Terkini Alam di Tengah antara Rumah Sal dan Rumah Pak RT (WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM: x = 14, z = -12)
    buildEnvironmentalBulletin(WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.x, WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.z);

    // 5. Pos Ronda / Saung Kamling Tradisional yang Detail & Asri
    const posKamling = new THREE.Group();
    posKamling.position.set(WORLD_LOCATIONS.POS_RONDA.x, 0, WORLD_LOCATIONS.POS_RONDA.z);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    const woodDeckMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.75 });
    const woodEdgeMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.85 });
    const woodPillarMat = new THREE.MeshStandardMaterial({ color: 0x5C2404, roughness: 0.7 });
    const roofShingleMat = new THREE.MeshStandardMaterial({ color: 0x3E1805, roughness: 0.85, flatShading: true });
    const roofTrimMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.65 });

    // A. 4 Umpak / Pondasi Batu Alam di bawah setiap tiang sudut
    for (let dx of [-1.55, 1.55]) {
      for (let dz of [-1.55, 1.55]) {
        const umpak = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), stoneMat);
        umpak.position.set(dx, 0.11, dz);
        umpak.receiveShadow = true;
        posKamling.add(umpak);
      }
    }

    // B. Platform Panggung Bale-Bale Kayu Jati / Lincak Bambu
    const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.26, 3.8), woodDeckMat);
    mainDeck.position.y = 0.28;
    mainDeck.receiveShadow = true;
    mainDeck.castShadow = true;
    posKamling.add(mainDeck);

    // List Pinggiran / Border Trim Panggung
    const deckTrim = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.08, 3.92), woodEdgeMat);
    deckTrim.position.y = 0.38;
    posKamling.add(deckTrim);

    // Alur garis-garis bilah papan kayu lincak bale-bale
    const plankGrooveMat = new THREE.MeshStandardMaterial({ color: 0x3E1805, roughness: 0.9 });
    for (let gx = -1.6; gx <= 1.6; gx += 0.32) {
      const groove = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 3.75), plankGrooveMat);
      groove.position.set(gx, 0.415, 0);
      posKamling.add(groove);
    }

    // Tangga Masuk Kayu Depan (Sisi Utara / Menghadap Jalan Utama Desa)
    for (let s = 0; s < 2; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.38), woodDeckMat);
      step.position.set(0, 0.2 - s * 0.1, -2.05 - s * 0.34);
      step.receiveShadow = true;
      posKamling.add(step);
    }

    // C. 4 Tiang Pilar Kayu Jati Utama Kokoh
    for (let dx of [-1.55, 1.55]) {
      for (let dz of [-1.55, 1.55]) {
        // Tiang persegi kokoh
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), woodPillarMat);
        pillar.position.set(dx, 1.5, dz);
        pillar.castShadow = true;
        posKamling.add(pillar);

        // Ornamen cincin kayu di pilar
        const ring = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), woodEdgeMat);
        ring.position.set(dx, 0.45, dz);
        posKamling.add(ring);
      }
    }

    // D. Balok Gelagar Silang Penopang Atap (*Ring Beams*)
    const beamFront = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 0.14), woodEdgeMat);
    beamFront.position.set(0, 2.7, -1.55);
    const beamBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 0.14), woodEdgeMat);
    beamBack.position.set(0, 2.7, 1.55);
    const beamLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 3.8), woodEdgeMat);
    beamLeft.position.set(-1.55, 2.7, 0);
    const beamRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 3.8), woodEdgeMat);
    beamRight.position.set(1.55, 2.7, 0);
    posKamling.add(beamFront, beamBack, beamLeft, beamRight);

    // Siku Pengaku Sudut Kayu (*Corner Diagonal Braces* 45°)
    for (let dx of [-1.55, 1.55]) {
      for (let dz of [-1.55, 1.55]) {
        // Siku ke arah X
        const braceX = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.08), woodEdgeMat);
        braceX.position.set(dx - Math.sign(dx) * 0.18, 2.52, dz);
        braceX.rotation.z = Math.sign(dx) * (Math.PI / 4);
        // Siku ke arah Z
        const braceZ = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.42), woodEdgeMat);
        braceZ.position.set(dx, 2.52, dz - Math.sign(dz) * 0.18);
        braceZ.rotation.x = -Math.sign(dz) * (Math.PI / 4);
        posKamling.add(braceX, braceZ);
      }
    }

    // E. Pagar Sandaran Belakang & Samping untuk Duduk Bersandar Santai
    // Sandaran Belakang (Sisi Selatan / Belakang, z = +1.55)
    const backRailTop = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.08, 0.1), woodEdgeMat);
    backRailTop.position.set(0, 1.15, 1.55);
    const backRailBot = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.06, 0.08), woodEdgeMat);
    backRailBot.position.set(0, 0.65, 1.55);
    posKamling.add(backRailTop, backRailBot);
    for (let rx = -1.3; rx <= 1.3; rx += 0.32) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.04), woodDeckMat);
      slat.position.set(rx, 0.9, 1.55);
      posKamling.add(slat);
    }

    // Sandaran Kiri (x = -1.55)
    const leftRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 3.1), woodEdgeMat);
    leftRailTop.position.set(-1.55, 1.15, 0);
    const leftRailBot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 3.1), woodEdgeMat);
    leftRailBot.position.set(-1.55, 0.65, 0);
    posKamling.add(leftRailTop, leftRailBot);
    for (let rz = -1.3; rz <= 1.3; rz += 0.32) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.06), woodDeckMat);
      slat.position.set(-1.55, 0.9, rz);
      posKamling.add(slat);
    }

    // Sandaran Kanan (x = 1.55)
    const rightRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 3.1), woodEdgeMat);
    rightRailTop.position.set(1.55, 1.15, 0);
    const rightRailBot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 3.1), woodEdgeMat);
    rightRailBot.position.set(1.55, 0.65, 0);
    posKamling.add(rightRailTop, rightRailBot);
    for (let rz = -1.3; rz <= 1.3; rz += 0.32) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.06), woodDeckMat);
      slat.position.set(1.55, 0.9, rz);
      posKamling.add(slat);
    }

    // F. Atap Saung Tradisional Berlapis Dua Tingkat (*Layered Gazebo Joglo Roof*)
    // Tingkat 1: Atap Utama Bawah (Lebar dan Landai)
    const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.15, 4), roofShingleMat);
    lowerRoof.position.y = 3.25;
    lowerRoof.rotation.y = Math.PI / 4;
    lowerRoof.castShadow = true;
    posKamling.add(lowerRoof);

    // List Tepi Lisplang Atap Bawah
    const lowerRoofBorder = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 4.4), roofTrimMat);
    lowerRoofBorder.position.y = 2.75;
    lowerRoofBorder.rotation.y = 0;
    posKamling.add(lowerRoofBorder);

    // Balok Ventilasi Udara Tingkat Atap
    const ventBox = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 1.4), woodEdgeMat);
    ventBox.position.y = 3.65;
    posKamling.add(ventBox);

    // Tingkat 2: Atap Mahkota Tumpang Atas (Tajam & Bernilai Seni)
    const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.85, 4), roofShingleMat);
    upperRoof.position.y = 4.15;
    upperRoof.rotation.y = Math.PI / 4;
    upperRoof.castShadow = true;
    posKamling.add(upperRoof);

    // Mahkota Puncak Atap (*Roof Finial Top*)
    const finialPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.45, 8), roofTrimMat);
    finialPillar.position.y = 4.75;
    const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), roofTrimMat);
    finialBall.position.y = 5.0;
    posKamling.add(finialPillar, finialBall);

    // G. Kentongan & Pemukul Kayu Tradisional di Tiang Pojok Depan-Kiri (Sisi Utara / Tidak menutupi wajah Raim)
    const kentonganGroup = new THREE.Group();
    // Digantung rapi di tiang pojok kiri-depan (menghadap ke jalan)
    kentonganGroup.position.set(-1.42, 1.85, -1.35);

    // Tali Gantungan Tambang Kentongan
    const rope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6),
      new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.9 })
    );
    rope.position.y = 0.3;
    kentonganGroup.add(rope);

    // Batang Kentongan Kayu Jati Berongga Suara
    const kentonganBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.12, 0.75, 12),
      new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.65 })
    );
    kentonganBody.castShadow = true;
    kentonganGroup.add(kentonganBody);

    // Celah Rongga Lubang Suara Kentongan
    const slit = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.52, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.95 })
    );
    kentonganGroup.add(slit);

    // Gagang Pemukul Kayu di Samping Kentongan
    const pemukulHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6),
      new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.7 })
    );
    pemukulHandle.position.set(0.18, 0.05, 0);
    pemukulHandle.rotation.z = -0.15;
    const pemukulHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.1, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.6 })
    );
    pemukulHead.position.set(0.22, 0.22, 0);
    pemukulHead.rotation.x = Math.PI / 2;
    kentonganGroup.add(pemukulHandle, pemukulHead);

    posKamling.add(kentonganGroup);

    // H. Papan Nama & Jadwal Ronda Pos Siskamling (Menghadap ke Utara / Jalan Desa)
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const sctx = signCanvas.getContext('2d')!;
    sctx.fillStyle = '#064E3B';
    sctx.fillRect(0, 0, 512, 128);
    sctx.strokeStyle = '#FACC15';
    sctx.lineWidth = 6;
    sctx.strokeRect(4, 4, 504, 120);
    sctx.fillStyle = '#FEF08A';
    sctx.font = 'bold 32px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('★ POS RONDA RT 03 ★', 256, 44);
    sctx.fillStyle = '#A7F3D0';
    sctx.font = 'bold 20px sans-serif';
    sctx.fillText('SISKAMLING SUKAMAJU BERSERI', 256, 88);

    const signTex = new THREE.CanvasTexture(signCanvas);
    const posSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.45, 0.06),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5 })
    );
    posSign.position.set(0, 2.45, -1.58);
    posSign.rotation.y = Math.PI; // Menghadap ke Utara (ke arah jalan desa)
    posKamling.add(posSign);

    // I. Lentera Badai / Lampu Teplok Minyak Gantung di Langit-Langit Saung
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(0, 2.5, 0);

    const chain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6),
      new THREE.MeshStandardMaterial({ color: 0xD97706, metalness: 0.8 })
    );
    chain.position.y = 0.22;

    const lanternTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.16, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.85 })
    );
    lanternTop.position.y = 0.04;

    const glassBulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.1, 0.22, 12),
      new THREE.MeshStandardMaterial({
        color: 0xFEF08A,
        emissive: 0xF59E0B,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.9,
      })
    );
    glassBulb.position.y = -0.09;

    const lanternBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.85 })
    );
    lanternBase.position.y = -0.22;

    lanternGroup.add(chain, lanternTop, glassBulb, lanternBase);
    posKamling.add(lanternGroup);

    this.registerNightLamp({
      x: WORLD_LOCATIONS.POS_RONDA.x,
      y: 2.4,
      z: WORLD_LOCATIONS.POS_RONDA.z,
      color: 0xFDE047,
      distance: 7.0,
      decay: 1.5,
      mesh: glassBulb,
      nightPointIntensity: 1.0,
      nightEmissiveIntensity: 1.2,
    });

    // J. Cangkir Kopi Hitam & Piring Pisang Goreng di Samping Raim (Sisi Depan / Utara)
    const coffeeGroup = new THREE.Group();
    coffeeGroup.position.set(-0.95, 0.415, -1.05);

    // Lepek / Piring alas cangkir keramik putih
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.14, 0.025, 16),
      new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 })
    );
    saucer.position.y = 0.012;
    saucer.receiveShadow = true;
    coffeeGroup.add(saucer);

    // Cangkir Kopi Lurik Seng Enamel Hijau Khas Pedesaan
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.075, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.4 })
    );
    cup.position.y = 0.095;
    cup.castShadow = true;
    coffeeGroup.add(cup);

    // Kopi Hitam Panas Tubruk di dalam cangkir
    const coffeeLiquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.082, 0.01, 16),
      new THREE.MeshStandardMaterial({ color: 0x1C1008, roughness: 0.2 })
    );
    coffeeLiquid.position.y = 0.165;
    coffeeGroup.add(coffeeLiquid);

    // Gagang Cangkir (Handle)
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.4 })
    );
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.095, 0.095, 0);
    coffeeGroup.add(handle);

    // Piring Anyaman Bambu berisi Pisang Goreng Hangat
    const snackPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.18, 0.03, 16),
      new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.85 })
    );
    snackPlate.position.set(0.42, 0.015, 0.05);
    coffeeGroup.add(snackPlate);

    const bananaMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.7 });
    for (let b = 0; b < 3; b++) {
      const banana = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.08), bananaMat);
      banana.position.set(0.42 + (b - 1) * 0.06, 0.045 + b * 0.02, 0.05);
      banana.rotation.y = (b - 1) * 0.4;
      coffeeGroup.add(banana);
    }

    posKamling.add(coffeeGroup);

    this.scene.add(posKamling);
  }

  // Real-Life Authentic Indonesian Village Details (Tiang Listrik PLN, Kabel Gantung, Tempat Sampah 3 Warna, Papan Petunjuk Jalan Desa, Kanstin Selokan)
  private buildAuthenticVillageDetails() {
    const detailsGroup = new THREE.Group();

    // 1. PLN Electrical Concrete Poles & Overhead Cables (Tiang Listrik PLN & Kabel Listrik Gantung Pedesaan)
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }); // Concrete gray pole
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x09090B }); // Dark electrical cable
    const insulatorMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.2 }); // White ceramic insulator

    const poleXPositions = [-32.0, -10.0, 12.0, 34.0]; // Along north road shoulder (z = -3.8)
    const poleHeight = 6.2;

    poleXPositions.forEach((px, idx) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, 0, -3.8);

      // Octagonal concrete pole body
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, poleHeight, 8), poleMat);
      pole.position.y = poleHeight / 2;
      pole.castShadow = true;
      pGroup.add(pole);

      // Steel Crossarm at top
      const crossarm = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 1.4),
        new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8, roughness: 0.3 })
      );
      crossarm.position.y = poleHeight - 0.3;
      pGroup.add(crossarm);

      // 3 Ceramic Insulators on crossarm
      for (const iz of [-0.55, 0, 0.55]) {
        const insulator = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.14, 8), insulatorMat);
        insulator.position.set(0, poleHeight - 0.18, iz);
        pGroup.add(insulator);
      }

      // Transformer Box on pole 2
      if (idx === 1) {
        const transMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 });
        const transBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.38), transMat);
        transBox.position.set(0.2, poleHeight - 1.8, 0);
        transBox.castShadow = true;
        pGroup.add(transBox);
      }

      detailsGroup.add(pGroup);
    });

    // Hanging Sagging Overhead Power Cables stringing between PLN poles
    for (let i = 0; i < poleXPositions.length - 1; i++) {
      const x1 = poleXPositions[i];
      const x2 = poleXPositions[i + 1];
      const zPos = -3.8;
      const wireY = poleHeight - 0.18;

      for (const offsetZ of [-0.55, 0, 0.55]) {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x1, wireY, zPos + offsetZ),
          new THREE.Vector3((x1 + x2) / 2, wireY - 0.45, zPos + offsetZ), // sag in middle
          new THREE.Vector3(x2, wireY, zPos + offsetZ),
        ]);

        const wireGeo = new THREE.TubeGeometry(curve, 16, 0.015, 6, false);
        const wireMesh = new THREE.Mesh(wireGeo, wireMat);
        detailsGroup.add(wireMesh);
      }
    }

    // 2. Roadside Directional Metal Signposts (Papan Petunjuk Jalan Pedesaan)
    const signPostMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8, roughness: 0.3 });

    const signPost = new THREE.Group();
    signPost.position.set(-20.5, 0, -3.9);

    const postPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), signPostMat);
    postPole.position.y = 1.3;
    postPole.castShadow = true;
    signPost.add(postPole);

    // Sign 1: Left pointing to Mushola & RT
    const sign1Canvas = document.createElement('canvas');
    sign1Canvas.width = 512;
    sign1Canvas.height = 128;
    const sctx1 = sign1Canvas.getContext('2d')!;
    sctx1.fillStyle = '#047857';
    sctx1.fillRect(0, 0, 512, 128);
    sctx1.strokeStyle = '#FFFFFF';
    sctx1.lineWidth = 6;
    sctx1.strokeRect(4, 4, 504, 120);
    sctx1.fillStyle = '#FFFFFF';
    sctx1.font = '900 28px sans-serif';
    sctx1.textAlign = 'center';
    sctx1.textBaseline = 'middle';
    sctx1.fillText('⬅️ MUSHOLA | RUMAH PAK RT', 256, 64);

    const sign1Tex = new THREE.CanvasTexture(sign1Canvas);
    const sign1Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.4, 0.04),
      new THREE.MeshStandardMaterial({ map: sign1Tex, roughness: 0.4 })
    );
    sign1Mesh.position.set(0, 2.2, 0);
    signPost.add(sign1Mesh);

    // Sign 2: Right pointing to Toko Bunga & Empang
    const sign2Canvas = document.createElement('canvas');
    sign2Canvas.width = 512;
    sign2Canvas.height = 128;
    const sctx2 = sign2Canvas.getContext('2d')!;
    sctx2.fillStyle = '#047857';
    sctx2.fillRect(0, 0, 512, 128);
    sctx2.strokeStyle = '#FFFFFF';
    sctx2.lineWidth = 6;
    sctx2.strokeRect(4, 4, 504, 120);
    sctx2.fillStyle = '#FFFFFF';
    sctx2.font = '900 28px sans-serif';
    sctx2.textAlign = 'center';
    sctx2.textBaseline = 'middle';
    sctx2.fillText('TOKO BUNGA | EMPANG ➡️', 256, 64);

    const sign2Tex = new THREE.CanvasTexture(sign2Canvas);
    const sign2Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.4, 0.04),
      new THREE.MeshStandardMaterial({ map: sign2Tex, roughness: 0.4 })
    );
    sign2Mesh.position.set(0, 1.7, 0);
    signPost.add(sign2Mesh);

    detailsGroup.add(signPost);

    // 3. 3-Color Roadside Sorting Trash Bins (Tempat Sampah 3 Warna: Hijau Organik, Kuning Anorganik, Merah B3)
    const binLocations = [
      { x: -14.5, z: -5.8 }, // Near Warteg Bu Tejo
      { x: 38.5, z: -9.2 },  // Near Toko Bunga
      { x: -30.0, z: 14.0 },  // Near Pos Jaga TPS
    ];

    const binMatGreen = new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.5 }); // Organik
    const binMatYellow = new THREE.MeshStandardMaterial({ color: 0xCA8A04, roughness: 0.5 }); // Anorganik
    const binMatRed = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.5 }); // B3
    const binFrameMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8, roughness: 0.4 });

    binLocations.forEach((loc) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(loc.x, 0, loc.z);

      // Support frame stand
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.4), binFrameMat);
      frame.position.y = 0.04;
      bGroup.add(frame);

      // Bin 1: Green Organik
      const binGreen = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.65, 12), binMatGreen);
      binGreen.position.set(-0.4, 0.36, 0);
      binGreen.castShadow = true;
      bGroup.add(binGreen);

      // Bin 2: Yellow Anorganik
      const binYellow = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.65, 12), binMatYellow);
      binYellow.position.set(0, 0.36, 0);
      binYellow.castShadow = true;
      bGroup.add(binYellow);

      // Bin 3: Red B3
      const binRed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.65, 12), binMatRed);
      binRed.position.set(0.4, 0.36, 0);
      binRed.castShadow = true;
      bGroup.add(binRed);

      detailsGroup.add(bGroup);
    });

    this.scene.add(detailsGroup);
  }

  private buildStreetLamps() {
    // Generate soft radial light texture for ground illumination pools
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, 'rgba(255, 235, 130, 0.95)');
      grad.addColorStop(0.35, 'rgba(255, 210, 80, 0.65)');
      grad.addColorStop(0.7, 'rgba(255, 180, 40, 0.25)');
      grad.addColorStop(1.0, 'rgba(255, 150, 20, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const lightPoolTexture = new THREE.CanvasTexture(canvas);

    // Lamp locations along village roads (strictly placed on grass berms well clear of road edges, intersections, and house doors)
    const lampConfigs: { x: number; z: number; armDx: number; armDz: number }[] = [
      // Main Village Road - South Open Grass Berm (road edge is z = 3.5; plinth at z = 4.15 sits cleanly on grass)
      { x: -29.2, z: 4.15, armDx: 0, armDz: -2.0 }, // West of Bridge 1 road junction (roadRiver spans x: -28.2 to -21.8)
      { x: -13.0, z: 4.15, armDx: 0, armDz: -2.0 }, // Across from Warung Bu Tejo / east of Bridge 1 road
      { x: 6.0, z: 4.15, armDx: 0, armDz: -2.0 },   // Across from Sal's house lawn
      { x: 16.5, z: 4.15, armDx: 0, armDz: -2.0 },  // East of Pos Ronda, west of Bridge 2 road
      { x: 28.6, z: 4.15, armDx: 0, armDz: -2.0 },  // East of Bridge 2 road junction (pathToBridge2 spans x: 22.3 to 27.7)
      { x: 38.0, z: 4.15, armDx: 0, armDz: -2.0 },  // Near River grove & east gate

      // South Road to River Bridge 1 (x: -21.0 on East grass berm, road east edge is -21.8)
      { x: -21.0, z: 9.0, armDx: -2.2, armDz: 0 },
      { x: -21.0, z: 16.0, armDx: -2.2, armDz: 0 },

      // North Road to Bridge 2 (x: 28.5 on East grass berm, road east edge is 27.7)
      { x: 28.5, z: 9, armDx: -2.0, armDz: 0 },
      { x: 28.5, z: 16, armDx: -2.0, armDz: 0 },

      // Path to Empang (Jalur Empang, x: 28.5 on East grass berm)
      { x: 28.5, z: 36, armDx: -2.0, armDz: 0 },
      { x: 28.5, z: 48, armDx: -2.0, armDz: 0 },
    ];

    const poleBaseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    const poleMetalMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.85, roughness: 0.3 });
    const lampHousingMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.9, roughness: 0.2 });

    lampConfigs.forEach((cfg) => {
      const lampGroup = new THREE.Group();
      lampGroup.position.set(cfg.x, 0, cfg.z);

      // Concrete Base Plinth
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.4, 8), poleBaseMat);
      base.position.y = 0.2;
      base.castShadow = true;
      lampGroup.add(base);

      // Main Vertical Steel Pole (height 4.2m)
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 4.0, 8), poleMetalMat);
      pole.position.y = 2.2;
      pole.castShadow = true;
      lampGroup.add(pole);

      // Curved Overhang Arm extending towards the road
      const armLength = Math.hypot(cfg.armDx, cfg.armDz);
      const armAngle = Math.atan2(cfg.armDx, cfg.armDz);
      const armGeo = new THREE.CylinderGeometry(0.06, 0.08, armLength * 1.05, 8);
      const arm = new THREE.Mesh(armGeo, poleMetalMat);
      arm.position.set(cfg.armDx * 0.5, 4.3, cfg.armDz * 0.5);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = -armAngle + Math.PI / 2;
      lampGroup.add(arm);

      // Lamp Head Fixture at the end of the arm
      const fixtureHeadX = cfg.armDx;
      const fixtureHeadZ = cfg.armDz;
      const fixtureHeadY = 4.2;

      // Outer Hood (Cover Lampu PJU)
      const hoodGeo = new THREE.BoxGeometry(0.55, 0.16, 0.75);
      const hood = new THREE.Mesh(hoodGeo, lampHousingMat);
      hood.position.set(fixtureHeadX, fixtureHeadY + 0.1, fixtureHeadZ);
      hood.rotation.y = armAngle;
      lampGroup.add(hood);

      // Luminous Glass Lens (Kaca Lampu PJU)
      const headMat = new THREE.MeshStandardMaterial({
        color: 0xFEF08A,
        emissive: 0xFDE047,
        emissiveIntensity: 0.0,
        roughness: 0.2,
      });
      const lensGeo = new THREE.BoxGeometry(0.46, 0.1, 0.65);
      const lens = new THREE.Mesh(lensGeo, headMat);
      lens.position.set(fixtureHeadX, fixtureHeadY, fixtureHeadZ);
      lens.rotation.y = armAngle;
      lampGroup.add(lens);

      // Ground Illumination Light Pool on the Asphalt Road
      const groundPoolMat = new THREE.MeshBasicMaterial({
        map: lightPoolTexture,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const groundPoolGeo = new THREE.PlaneGeometry(8.5, 8.5);
      const groundPool = new THREE.Mesh(groundPoolGeo, groundPoolMat);
      groundPool.rotation.x = -Math.PI / 2;
      groundPool.position.set(cfg.x + fixtureHeadX, 0.025, cfg.z + fixtureHeadZ);
      groundPool.visible = false;
      this.scene.add(groundPool);

      this.scene.add(lampGroup);
      this.registerNightLamp({
        x: cfg.x + fixtureHeadX,
        y: fixtureHeadY - 0.2,
        z: cfg.z + fixtureHeadZ,
        color: 0xFFD54F,
        distance: 14,
        decay: 1.6,
        mesh: lens,
        groundPool,
        nightPointIntensity: 1.8,
        nightEmissiveIntensity: 1.4,
      });
    });
  }

  // =========================================================================
  // REALISTIC PROCEDURAL TREE ASSET CACHE & ANATOMICAL TREE BUILDERS
  // =========================================================================
  private treeHash(x: number, z: number, seed: number): number {
    const n = Math.sin(x * 12.9898 + z * 78.233 + seed * 37.719) * 43758.5453;
    return n - Math.floor(n);
  }

  private shiftColorHex(hex: number, lightFactor: number, hueShift: number = 0): number {
    const c = new THREE.Color(hex);
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    c.setHSL(
      (hsl.h + hueShift + 1.0) % 1.0,
      Math.min(1.0, Math.max(0.0, hsl.s * (lightFactor < 1.0 ? 1.08 : 0.96))),
      Math.min(0.88, Math.max(0.06, hsl.l * lightFactor))
    );
    return c.getHex();
  }

  private buildTaperedCurvedTube(
    points: THREE.Vector3[],
    radialSegs: number,
    heightSegs: number,
    radiusFn: (t: number, angle: number) => number,
    uTile: number = 1,
    vTile: number = 1
  ): { geo: THREE.BufferGeometry; topOffset: THREE.Vector3 } {
    const curve = new THREE.CatmullRomCurve3(points);
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const upRef = new THREE.Vector3(0, 0, 1);
    const binormal = new THREE.Vector3();
    const normal = new THREE.Vector3();

    for (let y = 0; y <= heightSegs; y++) {
      const t = y / heightSegs;
      const center = curve.getPoint(t);
      const tangent = curve.getTangent(t).normalize();
      if (Math.abs(tangent.dot(upRef)) > 0.96) {
        binormal.set(1, 0, 0).cross(tangent).normalize();
      } else {
        binormal.copy(upRef).cross(tangent).normalize();
      }
      normal.crossVectors(tangent, binormal).normalize();

      for (let r = 0; r <= radialSegs; r++) {
        const u = r / radialSegs;
        const angle = u * Math.PI * 2;
        const rad = radiusFn(t, angle);
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const px = center.x + (binormal.x * cosA + normal.x * sinA) * rad;
        const py = center.y + (binormal.y * cosA + normal.y * sinA) * rad;
        const pz = center.z + (binormal.z * cosA + normal.z * sinA) * rad;
        positions.push(px, py, pz);
        uvs.push(u * uTile, t * vTile);
      }
    }

    const rowStride = radialSegs + 1;
    for (let y = 0; y < heightSegs; y++) {
      for (let r = 0; r < radialSegs; r++) {
        const a = y * rowStride + r;
        const b = a + 1;
        const c = (y + 1) * rowStride + r;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const topOffset = curve.getPoint(1).clone();
    return { geo, topOffset };
  }

  private buildCrossedFoliageCardGeo(planes: number, width: number, height: number, tiltOut: number): THREE.BufferGeometry {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    let vertOffset = 0;

    for (let p = 0; p < planes; p++) {
      const yaw = (p / planes) * Math.PI;
      const pitch = (p % 2 === 0 ? 1 : -1) * tiltOut;
      const rotMat = new THREE.Matrix4().makeRotationY(yaw).multiply(new THREE.Matrix4().makeRotationX(pitch));

      const hw = width * 0.5;
      const hh = height * 0.5;
      // 3x3 curved grid per plane so leaf clusters bow gently outward instead of flat quads
      const segs = 2;
      for (let iy = 0; iy <= segs; iy++) {
        const v = iy / segs;
        const ly = (v - 0.5) * height;
        for (let ix = 0; ix <= segs; ix++) {
          const u = ix / segs;
          const lx = (u - 0.5) * width;
          const bulgeZ = Math.cos((u - 0.5) * Math.PI) * Math.cos((v - 0.5) * Math.PI) * 0.14 * hw;
          const pt = new THREE.Vector3(lx, ly + hh * 0.15, bulgeZ).applyMatrix4(rotMat);
          positions.push(pt.x, pt.y, pt.z);
          uvs.push(u, v);
        }
      }
      for (let iy = 0; iy < segs; iy++) {
        for (let ix = 0; ix < segs; ix++) {
          const a = vertOffset + iy * 3 + ix;
          const b = a + 1;
          const c = a + 3;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }
      vertOffset += 9;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  private ensureTreeAssets() {
    if (this.treeAssets) return this.treeAssets;

    const maxAniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());

    // 1. Procedural Furrowed Tropical Hardwood Bark Albedo + Bump Map
    const barkCanvas = document.createElement('canvas');
    barkCanvas.width = 512;
    barkCanvas.height = 512;
    const bCtx = barkCanvas.getContext('2d')!;

    const barkBumpCanvas = document.createElement('canvas');
    barkBumpCanvas.width = 512;
    barkBumpCanvas.height = 512;
    const bbCtx = barkBumpCanvas.getContext('2d')!;

    const barkGrad = bCtx.createLinearGradient(0, 0, 0, 512);
    barkGrad.addColorStop(0, '#5A3A24');
    barkGrad.addColorStop(0.65, '#472C1A');
    barkGrad.addColorStop(1, '#2D1B0F');
    bCtx.fillStyle = barkGrad;
    bCtx.fillRect(0, 0, 512, 512);

    bbCtx.fillStyle = '#808080';
    bbCtx.fillRect(0, 0, 512, 512);

    // Vertical bark plates & deep organic fissures
    for (let i = 0; i < 120; i++) {
      const rx = ((i * 47.3) % 512);
      const ridgeW = 4 + (i % 7) * 2.2;
      const isHighlight = i % 3 !== 0;
      bCtx.strokeStyle = isHighlight
        ? `rgba(${104 + (i % 24)}, ${72 + (i % 18)}, ${48 + (i % 14)}, 0.42)`
        : `rgba(28, 15, 8, 0.58)`;
      bCtx.lineWidth = ridgeW;
      bbCtx.strokeStyle = isHighlight ? 'rgba(215, 215, 215, 0.45)' : 'rgba(25, 25, 25, 0.65)';
      bbCtx.lineWidth = ridgeW * 0.85;

      bCtx.beginPath();
      bbCtx.beginPath();
      bCtx.moveTo(rx, 0);
      bbCtx.moveTo(rx, 0);
      for (let y = 0; y <= 512; y += 32) {
        const wobble = Math.sin(y * 0.025 + i * 1.3) * 7 + Math.cos(y * 0.06 - i) * 3.5;
        bCtx.lineTo(rx + wobble, y);
        bbCtx.lineTo(rx + wobble, y);
      }
      bCtx.stroke();
      bbCtx.stroke();
    }

    // Fine horizontal bark cracks & lenticel bark knots
    for (let i = 0; i < 180; i++) {
      const kx = (i * 173) % 512;
      const ky = (i * 97) % 512;
      const kw = 8 + (i % 16);
      bCtx.fillStyle = i % 4 === 0 ? 'rgba(130, 102, 76, 0.25)' : 'rgba(22, 12, 6, 0.45)';
      bCtx.fillRect(kx, ky, kw, 2);
      bbCtx.fillStyle = i % 4 === 0 ? 'rgba(200, 200, 200, 0.3)' : 'rgba(20, 20, 20, 0.5)';
      bbCtx.fillRect(kx, ky, kw, 2);
    }

    // Bark knots
    for (let k = 0; k < 7; k++) {
      const kx = 48 + ((k * 137) % 416);
      const ky = 50 + ((k * 179) % 360);
      const kr = 12 + (k % 3) * 5;
      bCtx.strokeStyle = 'rgba(26, 14, 7, 0.65)';
      bCtx.lineWidth = 3;
      bCtx.beginPath();
      bCtx.ellipse(kx, ky, kr * 0.7, kr * 1.4, 0.1, 0, Math.PI * 2);
      bCtx.stroke();
      bbCtx.strokeStyle = 'rgba(40, 40, 40, 0.7)';
      bbCtx.lineWidth = 3;
      bbCtx.beginPath();
      bbCtx.ellipse(kx, ky, kr * 0.7, kr * 1.4, 0.1, 0, Math.PI * 2);
      bbCtx.stroke();
    }

    // Natural damp moss tint near ground collar (bottom edge of canvas = v=0)
    const mossGrad = bCtx.createLinearGradient(0, 390, 0, 512);
    mossGrad.addColorStop(0, 'rgba(63, 98, 18, 0)');
    mossGrad.addColorStop(0.55, 'rgba(63, 98, 18, 0.28)');
    mossGrad.addColorStop(1, 'rgba(38, 66, 16, 0.55)');
    bCtx.fillStyle = mossGrad;
    bCtx.fillRect(0, 390, 512, 122);

    const barkTex = new THREE.CanvasTexture(barkCanvas);
    barkTex.wrapS = THREE.RepeatWrapping;
    barkTex.wrapT = THREE.ClampToEdgeWrapping;
    barkTex.colorSpace = THREE.SRGBColorSpace;
    barkTex.anisotropy = maxAniso;

    const barkBump = new THREE.CanvasTexture(barkBumpCanvas);
    barkBump.wrapS = THREE.RepeatWrapping;
    barkBump.wrapT = THREE.ClampToEdgeWrapping;
    barkBump.colorSpace = THREE.NoColorSpace;
    barkBump.anisotropy = maxAniso;

    const barkMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      bumpMap: barkBump,
      bumpScale: 0.045,
      roughness: 0.92,
      metalness: 0.02,
    });

    const darkBarkMat = new THREE.MeshStandardMaterial({
      color: 0xD6CCC2,
      map: barkTex,
      bumpMap: barkBump,
      bumpScale: 0.04,
      roughness: 0.94,
    });

    // 2. Procedural Ringed Coconut Palm Bark Texture + Bump
    const palmCanvas = document.createElement('canvas');
    palmCanvas.width = 256;
    palmCanvas.height = 512;
    const pCtx = palmCanvas.getContext('2d')!;
    const palmBumpCanvas = document.createElement('canvas');
    palmBumpCanvas.width = 256;
    palmBumpCanvas.height = 512;
    const pbCtx = palmBumpCanvas.getContext('2d')!;

    const pGrad = pCtx.createLinearGradient(0, 0, 0, 512);
    pGrad.addColorStop(0, '#7D6049');
    pGrad.addColorStop(0.65, '#6C4F39');
    pGrad.addColorStop(1, '#4B3321');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 256, 512);
    pbCtx.fillStyle = '#808080';
    pbCtx.fillRect(0, 0, 256, 512);

    // Horizontal / slightly arched leaf-scar rings
    for (let ry = 10; ry < 512; ry += 18) {
      const slant = Math.sin(ry * 0.07) * 4;
      pCtx.strokeStyle = 'rgba(42, 24, 14, 0.68)';
      pCtx.lineWidth = 4.5;
      pCtx.beginPath();
      pCtx.moveTo(0, ry + slant);
      pCtx.quadraticCurveTo(128, ry + 5, 256, ry - slant);
      pCtx.stroke();

      pCtx.strokeStyle = 'rgba(168, 142, 118, 0.45)';
      pCtx.lineWidth = 3;
      pCtx.beginPath();
      pCtx.moveTo(0, ry - 4 + slant);
      pCtx.quadraticCurveTo(128, ry + 1, 256, ry - 4 - slant);
      pCtx.stroke();

      pbCtx.strokeStyle = 'rgba(25, 25, 25, 0.75)';
      pbCtx.lineWidth = 4;
      pbCtx.beginPath();
      pbCtx.moveTo(0, ry + slant);
      pbCtx.quadraticCurveTo(128, ry + 5, 256, ry - slant);
      pbCtx.stroke();

      pbCtx.strokeStyle = 'rgba(225, 225, 225, 0.55)';
      pbCtx.lineWidth = 3;
      pbCtx.beginPath();
      pbCtx.moveTo(0, ry - 4 + slant);
      pbCtx.quadraticCurveTo(128, ry + 1, 256, ry - 4 - slant);
      pbCtx.stroke();
    }
    // Fine vertical fibrous lines
    for (let x = 0; x < 256; x += 5) {
      pCtx.strokeStyle = x % 10 === 0 ? 'rgba(50, 30, 18, 0.25)' : 'rgba(180, 155, 130, 0.16)';
      pCtx.lineWidth = 1.2;
      pCtx.beginPath();
      pCtx.moveTo(x, 0);
      pCtx.lineTo(x + Math.sin(x) * 3, 512);
      pCtx.stroke();
    }

    const palmBarkTex = new THREE.CanvasTexture(palmCanvas);
    palmBarkTex.wrapS = THREE.RepeatWrapping;
    palmBarkTex.wrapT = THREE.ClampToEdgeWrapping;
    palmBarkTex.colorSpace = THREE.SRGBColorSpace;
    palmBarkTex.anisotropy = maxAniso;

    const palmBarkBump = new THREE.CanvasTexture(palmBumpCanvas);
    palmBarkBump.wrapS = THREE.RepeatWrapping;
    palmBarkBump.wrapT = THREE.ClampToEdgeWrapping;
    palmBarkBump.colorSpace = THREE.NoColorSpace;
    palmBarkBump.anisotropy = maxAniso;

    const palmBarkMat = new THREE.MeshStandardMaterial({
      map: palmBarkTex,
      bumpMap: palmBarkBump,
      bumpScale: 0.055,
      roughness: 0.9,
      metalness: 0.02,
    });

    // 3. Organic Canopy Surface Texture & Bump (neutral tonal variation for sculpted crown puffs)
    const canCanvas = document.createElement('canvas');
    canCanvas.width = 256;
    canCanvas.height = 256;
    const cCtx = canCanvas.getContext('2d')!;
    const canBumpCanvas = document.createElement('canvas');
    canBumpCanvas.width = 256;
    canBumpCanvas.height = 256;
    const cbCtx = canBumpCanvas.getContext('2d')!;

    cCtx.fillStyle = '#D4DED1';
    cCtx.fillRect(0, 0, 256, 256);
    cbCtx.fillStyle = '#7A7A7A';
    cbCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 420; i++) {
      const lx = (Math.sin(i * 19.31) * 0.5 + 0.5) * 256;
      const ly = (Math.cos(i * 43.17) * 0.5 + 0.5) * 256;
      const lr = 7 + (i % 9) * 1.4;
      const shade = 158 + (i % 5) * 22;
      cCtx.save();
      cCtx.translate(lx, ly);
      cCtx.rotate((i * 0.9) % Math.PI);
      cCtx.fillStyle = `rgba(${shade - 10}, ${Math.min(255, shade + 6)}, ${shade - 16}, 0.72)`;
      cCtx.beginPath();
      cCtx.ellipse(0, 0, lr * 1.25, lr * 0.65, 0, 0, Math.PI * 2);
      cCtx.fill();
      cbCtx.fillStyle = i % 3 === 0 ? 'rgba(235, 235, 235, 0.55)' : 'rgba(55, 55, 55, 0.45)';
      cbCtx.beginPath();
      cbCtx.ellipse(0, 0, lr * 1.2, lr * 0.6, 0, 0, Math.PI * 2);
      cbCtx.fill();
      cCtx.restore();
    }

    const canopySurfaceTex = new THREE.CanvasTexture(canCanvas);
    canopySurfaceTex.wrapS = THREE.RepeatWrapping;
    canopySurfaceTex.wrapT = THREE.RepeatWrapping;
    canopySurfaceTex.repeat.set(2, 2);
    canopySurfaceTex.colorSpace = THREE.SRGBColorSpace;

    const canopySurfaceBump = new THREE.CanvasTexture(canBumpCanvas);
    canopySurfaceBump.wrapS = THREE.RepeatWrapping;
    canopySurfaceBump.wrapT = THREE.RepeatWrapping;
    canopySurfaceBump.repeat.set(2, 2);
    canopySurfaceBump.colorSpace = THREE.NoColorSpace;

    // 4. Feathered Leaf Cluster Alpha Texture (broadleaf & blossom edge cards)
    const leafCanvas = document.createElement('canvas');
    leafCanvas.width = 256;
    leafCanvas.height = 256;
    const lCtx = leafCanvas.getContext('2d')!;
    lCtx.clearRect(0, 0, 256, 256);

    // Subtle dark woody twigs in center
    lCtx.strokeStyle = 'rgba(72, 48, 28, 0.92)';
    lCtx.lineWidth = 4;
    lCtx.lineCap = 'round';
    lCtx.beginPath();
    lCtx.moveTo(128, 244);
    lCtx.quadraticCurveTo(124, 155, 128, 62);
    lCtx.moveTo(127, 178);
    lCtx.lineTo(74, 122);
    lCtx.moveTo(127, 160);
    lCtx.lineTo(186, 108);
    lCtx.stroke();

    const drawLeafShape = (cx: number, cy: number, len: number, wid: number, angle: number, bright: number) => {
      lCtx.save();
      lCtx.translate(cx, cy);
      lCtx.rotate(angle);
      const g = lCtx.createLinearGradient(0, 0, len, 0);
      const baseC = Math.round(165 * bright);
      const tipC = Math.min(255, Math.round(248 * bright));
      g.addColorStop(0, `rgb(${baseC}, ${baseC + 8}, ${baseC - 10})`);
      g.addColorStop(1, `rgb(${tipC}, ${tipC}, ${Math.max(180, tipC - 12)})`);
      lCtx.fillStyle = g;
      lCtx.beginPath();
      lCtx.moveTo(0, 0);
      lCtx.quadraticCurveTo(len * 0.48, -wid, len, 0);
      lCtx.quadraticCurveTo(len * 0.48, wid, 0, 0);
      lCtx.fill();
      lCtx.strokeStyle = 'rgba(130, 145, 125, 0.35)';
      lCtx.lineWidth = 1.2;
      lCtx.beginPath();
      lCtx.moveTo(3, 0);
      lCtx.lineTo(len * 0.85, 0);
      lCtx.stroke();
      lCtx.restore();
    };

    const leafSpecs: [number, number, number, number, number, number][] = [
      [128, 198, 44, 19, -2.4, 0.84],
      [128, 198, 44, 19, -0.74, 0.86],
      [126, 168, 48, 20, -2.55, 0.90],
      [126, 168, 48, 20, -0.60, 0.92],
      [96, 146, 46, 19, -2.75, 0.95],
      [82, 126, 44, 18, -2.2, 1.0],
      [74, 120, 42, 17, -1.65, 1.02],
      [158, 138, 46, 19, -0.40, 0.95],
      [178, 114, 44, 18, -0.95, 1.02],
      [186, 108, 42, 17, -1.45, 1.02],
      [128, 136, 50, 21, -2.15, 0.94],
      [128, 136, 50, 21, -0.98, 0.96],
      [128, 102, 48, 20, -2.0, 1.02],
      [128, 102, 48, 20, -1.14, 1.04],
      [128, 72, 46, 18, -1.57, 1.06],
      [108, 86, 40, 17, -2.35, 1.0],
      [148, 86, 40, 17, -0.82, 1.02],
      [110, 192, 38, 16, -2.8, 0.88],
      [146, 192, 38, 16, -0.35, 0.88],
      [128, 152, 42, 18, -1.57, 0.98],
    ];
    for (const spec of leafSpecs) {
      drawLeafShape(...spec);
    }

    const leafAlphaTex = new THREE.CanvasTexture(leafCanvas);
    leafAlphaTex.colorSpace = THREE.SRGBColorSpace;
    leafAlphaTex.anisotropy = maxAniso;

    // 5. Feathered Pine Needle Spray Alpha Texture
    const needleCanvas = document.createElement('canvas');
    needleCanvas.width = 256;
    needleCanvas.height = 256;
    const nCtx = needleCanvas.getContext('2d')!;
    nCtx.clearRect(0, 0, 256, 256);

    // Central woody branchlet
    nCtx.strokeStyle = 'rgba(78, 48, 26, 0.95)';
    nCtx.lineWidth = 4.5;
    nCtx.lineCap = 'round';
    nCtx.beginPath();
    nCtx.moveTo(128, 248);
    nCtx.lineTo(128, 34);
    nCtx.moveTo(128, 185);
    nCtx.lineTo(66, 118);
    nCtx.moveTo(128, 175);
    nCtx.lineTo(190, 108);
    nCtx.moveTo(128, 120);
    nCtx.lineTo(84, 62);
    nCtx.moveTo(128, 115);
    nCtx.lineTo(172, 58);
    nCtx.stroke();

    const drawNeedleFan = (bx: number, by: number, baseAngle: number, count: number, len: number, bright: number) => {
      for (let i = 0; i < count; i++) {
        const spread = ((i / (count - 1)) - 0.5) * 1.35;
        const ang = baseAngle + spread;
        const nLen = len * (0.76 + ((i * 7) % 5) * 0.08);
        const shade = Math.min(255, Math.round((170 + (i % 4) * 22) * bright));
        nCtx.strokeStyle = `rgb(${shade - 18}, ${shade}, ${shade - 20})`;
        nCtx.lineWidth = 2.4;
        nCtx.beginPath();
        nCtx.moveTo(bx, by);
        nCtx.lineTo(bx + Math.cos(ang) * nLen, by + Math.sin(ang) * nLen);
        nCtx.stroke();
      }
    };

    for (let step = 0; step < 9; step++) {
      const sy = 225 - step * 21;
      const wScale = 1.0 - step * 0.06;
      drawNeedleFan(128, sy, -Math.PI * 0.5, 11, 44 * wScale, 0.9 + step * 0.02);
      if (step < 6) {
        const lx = 128 - (step + 1) * 9;
        const rx = 128 + (step + 1) * 9;
        drawNeedleFan(lx, sy - 20, -Math.PI * 0.68, 9, 36 * wScale, 0.96);
        drawNeedleFan(rx, sy - 20, -Math.PI * 0.32, 9, 36 * wScale, 0.98);
      }
    }
    drawNeedleFan(128, 42, -Math.PI * 0.5, 13, 38, 1.08);

    const needleAlphaTex = new THREE.CanvasTexture(needleCanvas);
    needleAlphaTex.colorSpace = THREE.SRGBColorSpace;
    needleAlphaTex.anisotropy = maxAniso;

    // 6. Pinnate Coconut Palm Frond Alpha Texture (u: base->tip, v: left->right)
    const frondCanvas = document.createElement('canvas');
    frondCanvas.width = 256;
    frondCanvas.height = 256;
    const fCtx = frondCanvas.getContext('2d')!;
    fCtx.clearRect(0, 0, 256, 256);

    // Central woody rachis (pelepah tengah)
    const rachisGrad = fCtx.createLinearGradient(0, 128, 256, 128);
    rachisGrad.addColorStop(0, '#8A9A3E');
    rachisGrad.addColorStop(0.5, '#65A30D');
    rachisGrad.addColorStop(1, '#4D7C0F');
    fCtx.strokeStyle = rachisGrad;
    fCtx.lineWidth = 6;
    fCtx.lineCap = 'round';
    fCtx.beginPath();
    fCtx.moveTo(4, 128);
    fCtx.lineTo(250, 128);
    fCtx.stroke();

    // 32 pairs of pointed pinnate leaflets (helai daun kelapa)
    const numPairs = 32;
    for (let i = 1; i < numPairs; i++) {
      const t = i / numPairs;
      const rx = 14 + t * 234;
      const env = Math.sin(t * Math.PI * 0.92);
      const bladeLen = 22 + env * 94;
      const sweepX = bladeLen * (0.28 + t * 0.25);
      const bladeW = 3.6 - t * 1.4;

      for (const dir of [-1, 1]) {
        const tipX = Math.min(254, rx + sweepX);
        const tipY = 128 + dir * bladeLen;
        const lGrad = fCtx.createLinearGradient(rx, 128, tipX, tipY);
        lGrad.addColorStop(0, '#2F6F23');
        lGrad.addColorStop(0.45, i % 3 === 0 ? '#4E9A2E' : '#3F8626');
        lGrad.addColorStop(1, '#84CC16');
        fCtx.fillStyle = lGrad;
        fCtx.beginPath();
        fCtx.moveTo(rx - bladeW * 0.5, 128);
        fCtx.quadraticCurveTo(rx + sweepX * 0.45, 128 + dir * bladeLen * 0.55, tipX, tipY);
        fCtx.quadraticCurveTo(rx + sweepX * 0.25 + bladeW, 128 + dir * bladeLen * 0.45, rx + bladeW, 128);
        fCtx.closePath();
        fCtx.fill();
      }
    }

    const palmFrondTex = new THREE.CanvasTexture(frondCanvas);
    palmFrondTex.colorSpace = THREE.SRGBColorSpace;
    palmFrondTex.anisotropy = maxAniso;

    const palmFrondMat = new THREE.MeshStandardMaterial({
      map: palmFrondTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.68,
      metalness: 0.02,
    });

    const palmCrownMat = new THREE.MeshStandardMaterial({
      color: 0x573A21,
      bumpMap: palmBarkBump,
      bumpScale: 0.04,
      roughness: 0.92,
    });

    const coconutGreenMat = new THREE.MeshStandardMaterial({ color: 0x4D7C0F, roughness: 0.55 });
    const coconutBrownMat = new THREE.MeshStandardMaterial({ color: 0x5C3317, roughness: 0.85 });

    // 7. Shared Curved Tapered Hardwood Trunk Variants (bottom y = -0.15 rooted underground, top at y = 1.0)
    const hardwoodTrunkGeos = [
      this.buildTaperedCurvedTube(
        [
          new THREE.Vector3(0, -0.14, 0),
          new THREE.Vector3(0.02, 0.25, 0.01),
          new THREE.Vector3(0.05, 0.65, -0.02),
          new THREE.Vector3(0.03, 1.0, 0.01),
        ],
        10,
        10,
        (t, a) => {
          const baseFlare = t < 0.22 ? Math.pow((0.22 - t) / 0.22, 1.5) * 0.16 : 0;
          const flute = Math.sin(a * 4) * (t < 0.28 ? (1 - t / 0.28) * 0.045 : 0);
          return (0.29 - t * 0.13) + baseFlare + flute;
        },
        2,
        1
      ),
      this.buildTaperedCurvedTube(
        [
          new THREE.Vector3(0, -0.14, 0),
          new THREE.Vector3(-0.03, 0.3, 0.02),
          new THREE.Vector3(-0.06, 0.68, 0.04),
          new THREE.Vector3(-0.02, 1.0, 0.02),
        ],
        10,
        10,
        (t, a) => {
          const baseFlare = t < 0.22 ? Math.pow((0.22 - t) / 0.22, 1.5) * 0.17 : 0;
          const flute = Math.cos(a * 5) * (t < 0.28 ? (1 - t / 0.28) * 0.04 : 0);
          return (0.28 - t * 0.12) + baseFlare + flute;
        },
        2,
        1
      ),
    ];

    // Straight tapered pine trunk (extends well into upper spire)
    const pineTrunkGeo = this.buildTaperedCurvedTube(
      [
        new THREE.Vector3(0, -0.14, 0),
        new THREE.Vector3(0.01, 0.35, 0),
        new THREE.Vector3(-0.01, 0.72, 0.01),
        new THREE.Vector3(0, 1.0, 0),
      ],
      9,
      9,
      (t, a) => {
        const flare = t < 0.18 ? Math.pow((0.18 - t) / 0.18, 1.4) * 0.12 : 0;
        const flute = Math.sin(a * 4) * (t < 0.2 ? (1 - t / 0.2) * 0.025 : 0);
        return (0.22 - t * 0.17) + flare + flute;
      },
      2,
      1
    ).geo;

    // Buttress root spur & forked branch unit geometries (pivot at origin)
    const rootButtressGeo = new THREE.CylinderGeometry(0.06, 0.20, 1.0, 6);
    rootButtressGeo.translate(0, 0.5, 0);

    const branchGeo = new THREE.CylinderGeometry(0.055, 0.125, 1.0, 7);
    branchGeo.translate(0, 0.5, 0);

    const twigGeo = new THREE.CylinderGeometry(0.025, 0.065, 1.0, 5);
    twigGeo.translate(0, 0.5, 0);

    const aerialRootGeo = new THREE.CylinderGeometry(0.018, 0.028, 1.0, 5);
    aerialRootGeo.translate(0, -0.5, 0);

    // 8. 3 Sculpted Irregular Organic Canopy Cluster Geometries
    const organicClusterGeos: THREE.BufferGeometry[] = [0, 1, 2].map((seed) => {
      const geo = new THREE.IcosahedronGeometry(1.0, 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let vx = pos.getX(i);
        let vy = pos.getY(i);
        let vz = pos.getZ(i);
        const n1 = Math.sin(vx * 3.1 + vy * 2.7 + seed * 2.1) * 0.14;
        const n2 = Math.cos(vz * 3.4 - vx * 2.3 + seed * 1.7) * 0.11;
        const n3 = Math.sin((vx + vz) * 4.5 + vy * 1.9) * 0.07;
        const disp = 1.0 + n1 + n2 + n3;
        vx *= disp;
        vz *= disp;
        vy *= disp * (vy < -0.2 ? 0.72 : 0.92); // Natural flatter tropical canopy underside
        pos.setXYZ(i, vx, vy, vz);
      }
      geo.computeVertexNormals();
      return geo;
    });

    // 9. Irregular Lobed Pine Bough Cone Geometries (not smooth cones!)
    const pineLayerConeGeos: THREE.BufferGeometry[] = [0, 1].map((seed) => {
      const geo = new THREE.ConeGeometry(1.0, 1.0, 16, 4);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let vx = pos.getX(i);
        let vy = pos.getY(i);
        let vz = pos.getZ(i);
        const r = Math.hypot(vx, vz);
        if (r > 0.02) {
          const ang = Math.atan2(vz, vx);
          const boughLobe = Math.sin(ang * 7 + seed * 1.9) * 0.22 + Math.cos(ang * 4 - seed) * 0.12;
          const radialScale = 1.0 + boughLobe * (0.45 + 0.55 * (0.5 - vy));
          vx *= radialScale;
          vz *= radialScale;
          // Droop bough tips naturally under gravity
          if (vy < 0.15) {
            vy -= (r * 0.18) * (0.6 + 0.4 * Math.sin(ang * 7 + seed * 1.9));
          }
        }
        pos.setXYZ(i, vx, vy, vz);
      }
      geo.computeVertexNormals();
      return geo;
    });

    const leafCardGeo = this.buildCrossedFoliageCardGeo(3, 1.35, 1.35, 0.28);
    const pineSprigCardGeo = this.buildCrossedFoliageCardGeo(2, 1.15, 1.05, 0.35);

    // 10. Curved Pinnate Coconut Palm Frond BufferGeometry (curved spine + V-folded leaflets)
    const frondSegsU = 9;
    const frondColsV = 3; // -1, 0 (spine), +1
    const fPos: number[] = [];
    const fUv: number[] = [];
    const fIdx: number[] = [];
    for (let iu = 0; iu <= frondSegsU; iu++) {
      const u = iu / frondSegsU;
      const archY = 0.24 * Math.sin(u * Math.PI * 0.72) - 0.56 * u * u;
      const x = u;
      const halfW = 0.34 * (0.3 + 0.7 * Math.sin(u * Math.PI * 0.92));
      for (let iv = 0; iv < frondColsV; iv++) {
        const side = iv - 1; // -1, 0, +1
        const z = side * halfW;
        const tentDroop = side === 0 ? 0 : -0.095 * (0.35 + u);
        fPos.push(x, archY + tentDroop, z);
        fUv.push(u, iv === 0 ? 0 : iv === 1 ? 0.5 : 1);
      }
    }
    for (let iu = 0; iu < frondSegsU; iu++) {
      const r0 = iu * 3;
      const r1 = (iu + 1) * 3;
      fIdx.push(r0, r1, r0 + 1, r0 + 1, r1, r1 + 1);
      fIdx.push(r0 + 1, r1 + 1, r0 + 2, r0 + 2, r1 + 1, r1 + 2);
    }
    const palmFrondGeo = new THREE.BufferGeometry();
    palmFrondGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    palmFrondGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fUv, 2));
    palmFrondGeo.setIndex(fIdx);
    palmFrondGeo.computeVertexNormals();

    // 11. 4 Curved Coconut Palm Trunk Variants (flared root bulb -> slender ringed upper trunk)
    const palmTrunkVariants = [
      this.buildTaperedCurvedTube(
        [
          new THREE.Vector3(0, -0.05, 0),
          new THREE.Vector3(0.03, 0.28, 0.01),
          new THREE.Vector3(0.11, 0.65, 0.03),
          new THREE.Vector3(0.16, 1.0, 0.04),
        ],
        10,
        14,
        (t) => {
          const bulb = t < 0.14 ? Math.pow((0.14 - t) / 0.14, 1.4) * 0.035 : 0;
          return 0.055 - t * 0.025 + bulb;
        },
        1,
        1
      ),
      this.buildTaperedCurvedTube(
        [
          new THREE.Vector3(0, -0.05, 0),
          new THREE.Vector3(-0.04, 0.30, 0.02),
          new THREE.Vector3(-0.08, 0.68, -0.02),
          new THREE.Vector3(-0.03, 1.0, -0.03),
        ],
        10,
        14,
        (t) => {
          const bulb = t < 0.14 ? Math.pow((0.14 - t) / 0.14, 1.4) * 0.035 : 0;
          return 0.054 - t * 0.024 + bulb;
        },
        1,
        1
      ),
      this.buildTaperedCurvedTube(
        [
          new THREE.Vector3(0, -0.05, 0),
          new THREE.Vector3(0.05, 0.26, -0.02),
          new THREE.Vector3(0.16, 0.64, -0.04),
          new THREE.Vector3(0.24, 1.0, -0.05),
        ],
        10,
        14,
        (t) => {
          const bulb = t < 0.14 ? Math.pow((0.14 - t) / 0.14, 1.4) * 0.036 : 0;
          return 0.056 - t * 0.026 + bulb;
        },
        1,
        1
      ),
      this.buildTaperedCurvedTube(
        [
          new THREE.Vector3(0, -0.05, 0),
          new THREE.Vector3(0.01, 0.32, 0.01),
          new THREE.Vector3(0.04, 0.70, 0.02),
          new THREE.Vector3(0.06, 1.0, 0.02),
        ],
        10,
        14,
        (t) => {
          const bulb = t < 0.14 ? Math.pow((0.14 - t) / 0.14, 1.4) * 0.034 : 0;
          return 0.052 - t * 0.022 + bulb;
        },
        1,
        1
      ),
    ];

    const coconutGeo = new THREE.SphereGeometry(0.17, 9, 8);
    coconutGeo.scale(0.88, 1.15, 0.88);
    const crownShaftGeo = new THREE.CylinderGeometry(0.23, 0.16, 0.45, 9);
    const petalScatterGeo = new THREE.CircleGeometry(1.0, 12);

    this.treeAssets = {
      barkTex,
      barkBump,
      barkMat,
      darkBarkMat,
      palmBarkTex,
      palmBarkBump,
      palmBarkMat,
      leafAlphaTex,
      needleAlphaTex,
      palmFrondTex,
      palmFrondMat,
      palmCrownMat,
      coconutGreenMat,
      coconutBrownMat,
      canopySurfaceTex,
      canopySurfaceBump,
      hardwoodTrunkGeos,
      pineTrunkGeo,
      rootButtressGeo,
      branchGeo,
      twigGeo,
      aerialRootGeo,
      organicClusterGeos,
      leafCardGeo,
      pineLayerConeGeos,
      pineSprigCardGeo,
      palmTrunkVariants,
      palmFrondGeo,
      coconutGeo,
      crownShaftGeo,
      petalScatterGeo,
      broadleafMatCache: new Map(),
      pineMatCache: new Map(),
      flowerMatCache: new Map(),
    };
    return this.treeAssets;
  }

  private getBroadleafMats(colorHex: number) {
    const assets = this.ensureTreeAssets();
    const cached = assets.broadleafMatCache.get(colorHex);
    if (cached) return cached;

    const coreMat = new THREE.MeshStandardMaterial({
      color: this.shiftColorHex(colorHex, 0.62, -0.015),
      map: assets.canopySurfaceTex,
      bumpMap: assets.canopySurfaceBump,
      bumpScale: 0.055,
      roughness: 0.88,
    });
    const midMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      map: assets.canopySurfaceTex,
      bumpMap: assets.canopySurfaceBump,
      bumpScale: 0.05,
      roughness: 0.82,
    });
    const topMat = new THREE.MeshStandardMaterial({
      color: this.shiftColorHex(colorHex, 1.24, 0.015),
      map: assets.canopySurfaceTex,
      bumpMap: assets.canopySurfaceBump,
      bumpScale: 0.045,
      roughness: 0.76,
    });
    const cardMat = new THREE.MeshStandardMaterial({
      color: this.shiftColorHex(colorHex, 1.12, 0.01),
      map: assets.leafAlphaTex,
      alphaTest: 0.40,
      side: THREE.DoubleSide,
      roughness: 0.76,
    });

    const entry = { coreMat, midMat, topMat, cardMat };
    assets.broadleafMatCache.set(colorHex, entry);
    return entry;
  }

  private getPineMats(leafHex: number) {
    const assets = this.ensureTreeAssets();
    const cached = assets.pineMatCache.get(leafHex);
    if (cached) return cached;

    const coreMat = new THREE.MeshStandardMaterial({
      color: this.shiftColorHex(leafHex, 0.68, -0.01),
      map: assets.canopySurfaceTex,
      bumpMap: assets.canopySurfaceBump,
      bumpScale: 0.06,
      roughness: 0.88,
    });
    const midMat = new THREE.MeshStandardMaterial({
      color: leafHex,
      map: assets.canopySurfaceTex,
      bumpMap: assets.canopySurfaceBump,
      bumpScale: 0.05,
      roughness: 0.82,
    });
    const cardMat = new THREE.MeshStandardMaterial({
      color: this.shiftColorHex(leafHex, 1.16, 0.015),
      map: assets.needleAlphaTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.78,
    });

    const entry = { coreMat, midMat, cardMat };
    assets.pineMatCache.set(leafHex, entry);
    return entry;
  }

  private getFloweringMats(flowerColorHex: number) {
    const assets = this.ensureTreeAssets();
    const cached = assets.flowerMatCache.get(flowerColorHex);
    if (cached) return cached;

    const leafCoreMat = new THREE.MeshStandardMaterial({
      color: 0x1E5629,
      map: assets.canopySurfaceTex,
      bumpMap: assets.canopySurfaceBump,
      bumpScale: 0.05,
      roughness: 0.85,
    });
    const flowerCoreMat = new THREE.MeshStandardMaterial({
      color: flowerColorHex,
      map: assets.canopySurfaceTex,
      bumpMap: assets.canopySurfaceBump,
      bumpScale: 0.045,
      roughness: 0.74,
    });
    const flowerTopMat = new THREE.MeshStandardMaterial({
      color: this.shiftColorHex(flowerColorHex, 1.16, 0.01),
      map: assets.canopySurfaceTex,
      bumpMap: assets.canopySurfaceBump,
      bumpScale: 0.04,
      roughness: 0.68,
    });
    const flowerCardMat = new THREE.MeshStandardMaterial({
      color: this.shiftColorHex(flowerColorHex, 1.08, 0),
      map: assets.leafAlphaTex,
      alphaTest: 0.40,
      side: THREE.DoubleSide,
      roughness: 0.72,
    });
    const petalDiscMat = new THREE.MeshStandardMaterial({
      color: flowerColorHex,
      map: assets.leafAlphaTex,
      transparent: true,
      opacity: 0.55,
      roughness: 0.9,
      depthWrite: false,
    });

    const entry = { leafCoreMat, flowerCoreMat, flowerTopMat, flowerCardMat, petalDiscMat };
    assets.flowerMatCache.set(flowerColorHex, entry);
    return entry;
  }

  private buildRealisticPineTreeGroup(
    x: number,
    z: number,
    scale: number = 1.0,
    leafHex: number = 0x15803D,
    registerSway: boolean = true
  ): THREE.Group {
    const assets = this.ensureTreeAssets();
    const mats = this.getPineMats(leafHex);
    const h1 = this.treeHash(x, z, 11);
    const h2 = this.treeHash(x, z, 23);
    const h3 = this.treeHash(x, z, 37);

    // Tall tapered pine proportions (distinctly tall and slender-to-full silhouette)
    const heightScale = scale * (0.94 + h1 * 0.24);
    const widthScale = scale * (0.86 + h2 * 0.22);

    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.rotation.y = h3 * Math.PI * 2;

    const trunkHeight = 5.4 * heightScale;
    const trunk = new THREE.Mesh(assets.pineTrunkGeo, assets.barkMat);
    trunk.scale.set(widthScale * 1.05, trunkHeight, widthScale * 1.05);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    // 4 Root flares anchoring trunk into earth
    for (let r = 0; r < 4; r++) {
      const ang = (r / 4) * Math.PI * 2 + h1 * 0.6;
      const root = new THREE.Mesh(assets.rootButtressGeo, assets.barkMat);
      root.position.set(Math.cos(ang) * 0.14 * widthScale, -0.08, Math.sin(ang) * 0.14 * widthScale);
      root.rotation.set(0, -ang, -0.68);
      root.scale.set(widthScale * 0.72, 0.72 * scale, widthScale * 0.72);
      tree.add(root);
    }

    const detailNodes: THREE.Object3D[] = [];

    // 2 Dry lower branch stubs beneath live foliage crown
    for (let s = 0; s < 2; s++) {
      const stubAng = h2 * Math.PI * 2 + s * 2.4;
      const stub = new THREE.Mesh(assets.twigGeo, assets.darkBarkMat);
      stub.position.set(0, (1.1 + s * 0.45) * heightScale, 0);
      stub.rotation.set(0, stubAng, -1.15);
      stub.scale.set(widthScale * 0.6, (0.45 + s * 0.12) * widthScale, widthScale * 0.6);
      tree.add(stub);
      detailNodes.push(stub);
    }

    // Crown pivot for subtle wind sway
    const crownGroup = new THREE.Group();
    crownGroup.position.y = 2.0 * heightScale;
    tree.add(crownGroup);

    // 5 to 6 irregular drooping bough tiers + radiating feathered needle sprays
    const tiers = scale >= 1.18 ? 6 : 5;
    for (let t = 0; t < tiers; t++) {
      const frac = t / (tiers - 1);
      const layerY = frac * 3.7 * heightScale;
      const layerRad = (1.85 - frac * 1.32) * widthScale;
      const layerH = (1.65 - frac * 0.65) * heightScale;

      const coneGeo = assets.pineLayerConeGeos[t % assets.pineLayerConeGeos.length];
      const boughMesh = new THREE.Mesh(coneGeo, t === 0 ? mats.coreMat : mats.midMat);
      boughMesh.position.y = layerY + layerH * 0.42;
      boughMesh.rotation.y = t * 0.95 + h1 * Math.PI;
      boughMesh.scale.set(layerRad, layerH, layerRad);
      boughMesh.castShadow = t <= 1;
      boughMesh.receiveShadow = true;
      crownGroup.add(boughMesh);

      // Branchlet supports visible under lower boughs
      if (t <= 2) {
        const branchCount = 4;
        for (let b = 0; b < branchCount; b++) {
          const bAng = (b / branchCount) * Math.PI * 2 + t * 0.7;
          const bBranch = new THREE.Mesh(assets.twigGeo, assets.darkBarkMat);
          bBranch.position.set(0, layerY + 0.18 * heightScale, 0);
          bBranch.rotation.set(0, bAng, -1.25);
          bBranch.scale.set(widthScale * 0.75, layerRad * 0.72, widthScale * 0.75);
          crownGroup.add(bBranch);
          detailNodes.push(bBranch);
        }
      }

      // Radiating needle spray cards breaking up the cone outline
      const sprays = Math.max(3, 6 - t);
      for (let sp = 0; sp < sprays; sp++) {
        const spAng = (sp / sprays) * Math.PI * 2 + t * 0.62 + h2;
        const card = new THREE.Mesh(assets.pineSprigCardGeo, mats.cardMat);
        const dist = layerRad * 0.66;
        card.position.set(Math.cos(spAng) * dist, layerY + layerH * 0.18, Math.sin(spAng) * dist);
        card.rotation.set(0, -spAng, -1.12);
        const cScale = (0.78 - frac * 0.36) * widthScale;
        card.scale.set(cScale, cScale * 1.1, cScale);
        crownGroup.add(card);
        detailNodes.push(card);
      }
    }

    // Leader apex tip
    const topSprig = new THREE.Mesh(assets.pineSprigCardGeo, mats.cardMat);
    topSprig.position.set(0, 4.35 * heightScale, 0);
    topSprig.scale.setScalar(0.55 * scale);
    crownGroup.add(topSprig);
    detailNodes.push(topSprig);

    if (registerSway) {
      this.treeLodEntries.push({ x, z, detailNodes });
      this.animatedTreeCanopies.push({
        mesh: crownGroup,
        baseRotX: 0,
        baseRotZ: 0,
        freq: 1.05 + h1 * 0.35,
        phase: h2 * Math.PI * 2,
        amp: 0.022 + Math.min(0.016, scale * 0.008),
        worldX: x,
        worldZ: z,
      });
    }

    return tree;
  }

  private buildRealisticBroadleafTreeGroup(
    x: number,
    z: number,
    scale: number = 1.0,
    colorHex: number = 0x166534,
    registerSway: boolean = true
  ): THREE.Group {
    const assets = this.ensureTreeAssets();
    const mats = this.getBroadleafMats(colorHex);
    const h1 = this.treeHash(x, z, 41);
    const h2 = this.treeHash(x, z, 53);
    const h3 = this.treeHash(x, z, 67);

    const heightScale = scale * (0.90 + h1 * 0.24);
    const widthScale = scale * (0.90 + h2 * 0.26);

    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.rotation.y = h3 * Math.PI * 2;

    const trunkH = 3.35 * heightScale;
    const trunkVariant = assets.hardwoodTrunkGeos[(Math.floor(h1 * 10)) % assets.hardwoodTrunkGeos.length];
    const trunk = new THREE.Mesh(trunkVariant.geo, assets.barkMat);
    trunk.scale.set(widthScale * 1.05, trunkH, widthScale * 1.05);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    const topX = trunkVariant.topOffset.x * widthScale * 1.05;
    const topZ = trunkVariant.topOffset.z * widthScale * 1.05;

    // 4-5 Buttress root spurs flaring naturally into ground
    const numRoots = scale > 1.15 ? 5 : 4;
    for (let r = 0; r < numRoots; r++) {
      const ang = (r / numRoots) * Math.PI * 2 + h2 * 0.8;
      const root = new THREE.Mesh(assets.rootButtressGeo, assets.barkMat);
      root.position.set(Math.cos(ang) * 0.16 * widthScale, -0.08, Math.sin(ang) * 0.16 * widthScale);
      root.rotation.set(0, -ang, -0.78);
      root.scale.set(widthScale * 0.88, 0.82 * scale, widthScale * 0.88);
      tree.add(root);
    }

    // 4-5 Primary angled bark branches + secondary forked twigs extending into canopy
    const branchSpecs = [
      { ang: 0.2 + h1, tilt: 0.68, len: 1.85, yFrac: 0.82 },
      { ang: 1.9 + h2, tilt: 0.74, len: 1.72, yFrac: 0.88 },
      { ang: 3.5 + h3, tilt: 0.66, len: 1.90, yFrac: 0.78 },
      { ang: 5.0 + h1, tilt: 0.72, len: 1.65, yFrac: 0.92 },
    ];
    if (scale >= 1.15) {
      branchSpecs.push({ ang: 2.7 + h1, tilt: 0.56, len: 1.55, yFrac: 0.95 });
    }

    const detailNodes: THREE.Object3D[] = [];
    const crownGroup = new THREE.Group();
    crownGroup.position.set(topX, trunkH * 0.92, topZ);
    tree.add(crownGroup);

    branchSpecs.forEach((bs, bi) => {
      const bLen = bs.len * widthScale;
      const startY = trunkH * bs.yFrac;
      const br = new THREE.Mesh(assets.branchGeo, assets.barkMat);
      br.position.set(topX * bs.yFrac, startY, topZ * bs.yFrac);
      br.rotation.set(0, -bs.ang, -bs.tilt);
      br.scale.set(widthScale * 0.95, bLen, widthScale * 0.95);
      br.castShadow = bi < 2;
      tree.add(br);

      // Forked secondary twig near branch midpoint
      const midDist = Math.sin(bs.tilt) * bLen * 0.58;
      const midY = startY + Math.cos(bs.tilt) * bLen * 0.58;
      const twigAng = bs.ang + (bi % 2 === 0 ? 0.55 : -0.55);
      const twig = new THREE.Mesh(assets.twigGeo, assets.darkBarkMat);
      twig.position.set(topX * bs.yFrac + Math.cos(bs.ang) * midDist, midY, topZ * bs.yFrac + Math.sin(bs.ang) * midDist);
      twig.rotation.set(0, -twigAng, -0.95);
      twig.scale.set(widthScale * 0.8, 1.05 * widthScale, widthScale * 0.8);
      tree.add(twig);
      detailNodes.push(twig);

      // Aerial roots hanging from mature Banyans (akar gantung beringin)
      if (scale >= 1.25 && bi % 2 === 0) {
        const dropDist = Math.sin(bs.tilt) * bLen * 0.72;
        const dropY = startY + Math.cos(bs.tilt) * bLen * 0.72;
        const aRoot = new THREE.Mesh(assets.aerialRootGeo, assets.darkBarkMat);
        aRoot.position.set(
          topX * bs.yFrac + Math.cos(bs.ang) * dropDist,
          dropY,
          topZ * bs.yFrac + Math.sin(bs.ang) * dropDist
        );
        aRoot.scale.set(scale, dropY * (0.55 + h2 * 0.25), scale);
        tree.add(aRoot);
        detailNodes.push(aRoot);
      }
    });

    // Shaded inner canopy volume (gives rich deep ambient occlusion inside tree)
    const innerCore = new THREE.Mesh(assets.organicClusterGeos[0], mats.coreMat);
    innerCore.position.set(0, 0.75 * heightScale, 0);
    innerCore.scale.set(1.65 * widthScale, 1.15 * heightScale, 1.65 * widthScale);
    innerCore.castShadow = true;
    innerCore.receiveShadow = true;
    crownGroup.add(innerCore);

    // Layered outer billowing foliage sub-crowns around branches
    const subCrowns = [
      { ox: 1.15, oy: 0.65, oz: 0.45, r: 1.35, top: false },
      { ox: -1.10, oy: 0.55, oz: 0.65, r: 1.28, top: false },
      { ox: 0.35, oy: 0.60, oz: -1.20, r: 1.32, top: false },
      { ox: -0.65, oy: 0.80, oz: -0.95, r: 1.22, top: true },
      { ox: 0.75, oy: 1.25, oz: -0.25, r: 1.18, top: true },
      { ox: -0.25, oy: 1.48, oz: 0.35, r: 1.30, top: true },
    ];
    subCrowns.forEach((sc, idx) => {
      const geo = assets.organicClusterGeos[(idx + 1) % assets.organicClusterGeos.length];
      const mesh = new THREE.Mesh(geo, sc.top ? mats.topMat : mats.midMat);
      mesh.position.set(sc.ox * widthScale, sc.oy * heightScale, sc.oz * widthScale);
      mesh.rotation.set(h1 * 0.4, idx * 1.1 + h2, h3 * 0.3);
      mesh.scale.set(sc.r * widthScale, sc.r * 0.85 * heightScale, sc.r * widthScale);
      mesh.castShadow = idx === 0 || idx === 5;
      mesh.receiveShadow = true;
      crownGroup.add(mesh);
    });

    // Feathered outer leaf-spray alpha cards breaking up sphere silhouettes
    const cardOffsets = [
      { ox: 1.95, oy: 0.55, oz: 0.65, s: 1.45 },
      { ox: -1.85, oy: 0.48, oz: 0.85, s: 1.40 },
      { ox: 0.45, oy: 0.52, oz: -1.95, s: 1.42 },
      { ox: -0.95, oy: 0.90, oz: -1.65, s: 1.35 },
      { ox: 1.25, oy: 1.45, oz: -0.45, s: 1.32 },
      { ox: -0.35, oy: 2.15, oz: 0.45, s: 1.38 },
      { ox: 0.20, oy: 0.70, oz: 1.85, s: 1.42 },
    ];
    cardOffsets.forEach((co, ci) => {
      const card = new THREE.Mesh(assets.leafCardGeo, mats.cardMat);
      card.position.set(co.ox * widthScale, co.oy * heightScale, co.oz * widthScale);
      card.rotation.y = ci * 0.9 + h1 * 2;
      card.scale.set(co.s * widthScale, co.s * heightScale, co.s * widthScale);
      crownGroup.add(card);
      detailNodes.push(card);
    });

    if (registerSway) {
      this.treeLodEntries.push({ x, z, detailNodes });
      this.animatedTreeCanopies.push({
        mesh: crownGroup,
        baseRotX: 0,
        baseRotZ: 0,
        freq: 0.85 + h2 * 0.32,
        phase: h1 * Math.PI * 2,
        amp: 0.022 + Math.min(0.014, scale * 0.007),
        worldX: x,
        worldZ: z,
      });
    }

    return tree;
  }

  private buildRealisticFloweringTreeGroup(
    x: number,
    z: number,
    flowerColorHex: number = 0xF472B6,
    scale: number = 1.0,
    registerSway: boolean = true,
    withFallenPetals: boolean = false
  ): THREE.Group {
    const assets = this.ensureTreeAssets();
    const mats = this.getFloweringMats(flowerColorHex);
    const h1 = this.treeHash(x, z, 71);
    const h2 = this.treeHash(x, z, 83);
    const h3 = this.treeHash(x, z, 97);

    const heightScale = scale * (0.90 + h1 * 0.24);
    const widthScale = scale * (0.92 + h2 * 0.26);

    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.rotation.y = h3 * Math.PI * 2;

    const trunkH = 3.2 * heightScale;
    const trunkVariant = assets.hardwoodTrunkGeos[(Math.floor(h2 * 10)) % assets.hardwoodTrunkGeos.length];
    const trunk = new THREE.Mesh(trunkVariant.geo, assets.barkMat);
    trunk.scale.set(widthScale * 0.95, trunkH, widthScale * 0.95);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    const topX = trunkVariant.topOffset.x * widthScale * 0.95;
    const topZ = trunkVariant.topOffset.z * widthScale * 0.95;

    // 4 Root spurs
    for (let r = 0; r < 4; r++) {
      const ang = (r / 4) * Math.PI * 2 + h1 * 0.7;
      const root = new THREE.Mesh(assets.rootButtressGeo, assets.barkMat);
      root.position.set(Math.cos(ang) * 0.14 * widthScale, -0.08, Math.sin(ang) * 0.14 * widthScale);
      root.rotation.set(0, -ang, -0.76);
      root.scale.set(widthScale * 0.78, 0.74 * scale, widthScale * 0.78);
      tree.add(root);
    }

    const detailNodes: THREE.Object3D[] = [];

    // Umbrella-spreading Tabebuya / Flamboyan primary limbs
    const branchSpecs = [
      { ang: 0.4 + h1, tilt: 0.80, len: 1.95, yFrac: 0.84 },
      { ang: 2.1 + h2, tilt: 0.78, len: 1.85, yFrac: 0.88 },
      { ang: 3.7 + h3, tilt: 0.82, len: 1.92, yFrac: 0.80 },
      { ang: 5.2 + h1, tilt: 0.76, len: 1.75, yFrac: 0.91 },
    ];
    branchSpecs.forEach((bs, bi) => {
      const bLen = bs.len * widthScale;
      const startY = trunkH * bs.yFrac;
      const br = new THREE.Mesh(assets.branchGeo, assets.barkMat);
      br.position.set(topX * bs.yFrac, startY, topZ * bs.yFrac);
      br.rotation.set(0, -bs.ang, -bs.tilt);
      br.scale.set(widthScale * 0.88, bLen, widthScale * 0.88);
      br.castShadow = bi < 2;
      tree.add(br);

      const midDist = Math.sin(bs.tilt) * bLen * 0.56;
      const midY = startY + Math.cos(bs.tilt) * bLen * 0.56;
      const twig = new THREE.Mesh(assets.twigGeo, assets.darkBarkMat);
      twig.position.set(topX * bs.yFrac + Math.cos(bs.ang) * midDist, midY, topZ * bs.yFrac + Math.sin(bs.ang) * midDist);
      twig.rotation.set(0, -(bs.ang + 0.5), -0.98);
      twig.scale.set(widthScale * 0.72, 1.0 * widthScale, widthScale * 0.72);
      tree.add(twig);
      detailNodes.push(twig);
    });

    const crownGroup = new THREE.Group();
    crownGroup.position.set(topX, trunkH * 0.90, topZ);
    tree.add(crownGroup);

    // Rich dark-green foliage core beneath blossoms for realistic botanical contrast
    const greenUnder1 = new THREE.Mesh(assets.organicClusterGeos[0], mats.leafCoreMat);
    greenUnder1.position.set(0, 0.55 * heightScale, 0);
    greenUnder1.scale.set(1.45 * widthScale, 0.88 * heightScale, 1.45 * widthScale);
    greenUnder1.castShadow = true;
    crownGroup.add(greenUnder1);

    const greenUnder2 = new THREE.Mesh(assets.organicClusterGeos[2], mats.leafCoreMat);
    greenUnder2.position.set(0.65 * widthScale, 0.45 * heightScale, -0.55 * widthScale);
    greenUnder2.scale.set(1.05 * widthScale, 0.72 * heightScale, 1.05 * widthScale);
    crownGroup.add(greenUnder2);

    // Multi-layered spreading blossom puffs
    const blossomPuffs = [
      { ox: 0, oy: 1.05, oz: 0, r: 1.45, top: true },
      { ox: 1.25, oy: 0.68, oz: 0.55, r: 1.25, top: false },
      { ox: -1.18, oy: 0.62, oz: 0.60, r: 1.22, top: false },
      { ox: 0.30, oy: 0.65, oz: -1.25, r: 1.24, top: false },
      { ox: -0.72, oy: 0.85, oz: -0.92, r: 1.12, top: true },
      { ox: 0.65, oy: 1.38, oz: 0.25, r: 1.05, top: true },
    ];
    blossomPuffs.forEach((bp, idx) => {
      const geo = assets.organicClusterGeos[idx % assets.organicClusterGeos.length];
      const mesh = new THREE.Mesh(geo, bp.top ? mats.flowerTopMat : mats.flowerCoreMat);
      mesh.position.set(bp.ox * widthScale, bp.oy * heightScale, bp.oz * widthScale);
      mesh.rotation.set(h2 * 0.35, idx * 1.1 + h1, 0);
      mesh.scale.set(bp.r * widthScale, bp.r * 0.80 * heightScale, bp.r * widthScale);
      mesh.castShadow = idx === 0;
      mesh.receiveShadow = true;
      crownGroup.add(mesh);
    });

    // Feathered blossom spray cards around crown perimeter
    const bCards = [
      { ox: 1.90, oy: 0.62, oz: 0.65, s: 1.35 },
      { ox: -1.80, oy: 0.55, oz: 0.82, s: 1.30 },
      { ox: 0.42, oy: 0.60, oz: -1.85, s: 1.32 },
      { ox: -0.88, oy: 1.05, oz: -1.45, s: 1.28 },
      { ox: 0.15, oy: 1.85, oz: 0.22, s: 1.30 },
      { ox: 0.20, oy: 0.72, oz: 1.75, s: 1.32 },
    ];
    bCards.forEach((bc, ci) => {
      const card = new THREE.Mesh(assets.leafCardGeo, mats.flowerCardMat);
      card.position.set(bc.ox * widthScale, bc.oy * heightScale, bc.oz * widthScale);
      card.rotation.y = ci * 1.05 + h2;
      card.scale.set(bc.s * widthScale, bc.s * heightScale, bc.s * widthScale);
      crownGroup.add(card);
      detailNodes.push(card);
    });

    if (withFallenPetals) {
      const petalDisc = new THREE.Mesh(assets.petalScatterGeo, mats.petalDiscMat);
      petalDisc.rotation.x = -Math.PI / 2;
      petalDisc.position.set(0, 0.028, 0);
      petalDisc.scale.setScalar(2.4 * widthScale);
      tree.add(petalDisc);
      detailNodes.push(petalDisc);
    }

    if (registerSway) {
      this.treeLodEntries.push({ x, z, detailNodes });
      this.animatedTreeCanopies.push({
        mesh: crownGroup,
        baseRotX: 0,
        baseRotZ: 0,
        freq: 0.92 + h1 * 0.30,
        phase: h3 * Math.PI * 2,
        amp: 0.025 + Math.min(0.015, scale * 0.008),
        worldX: x,
        worldZ: z,
      });
    }

    return tree;
  }

  private buildRealisticPalmTreeGroup(
    x: number,
    z: number,
    scale: number = 1.0,
    registerSway: boolean = true
  ): THREE.Group {
    const assets = this.ensureTreeAssets();
    const h1 = this.treeHash(x, z, 101);
    const h2 = this.treeHash(x, z, 113);
    const h3 = this.treeHash(x, z, 127);

    // Palms have dramatic height variety: ~4.0m young palms to ~8.8m towering coastal palms
    const heightScale = scale * (0.90 + h1 * 0.26);
    const trunkRadiusScale = scale * (0.88 + h2 * 0.16);
    const crownScale = scale * (0.92 + h3 * 0.18);

    const palm = new THREE.Group();
    palm.position.set(x, 0, z);
    palm.rotation.y = h2 * Math.PI * 2;

    const trunkH = 5.2 * heightScale;
    const variant = assets.palmTrunkVariants[Math.floor(h1 * 12) % assets.palmTrunkVariants.length];

    const trunk = new THREE.Mesh(variant.geo, assets.palmBarkMat);
    // Tube coordinates were normalized with ~0.055 radius -> scale X/Z by trunkRadiusScale * 4.5, Y by trunkH
    const xzScale = trunkRadiusScale * 4.2;
    trunk.scale.set(xzScale, trunkH, xzScale);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    palm.add(trunk);

    const crownX = variant.topOffset.x * xzScale;
    const crownY = variant.topOffset.y * trunkH;
    const crownZ = variant.topOffset.z * xzScale;

    // Crown container anchored exactly at top of curved trunk
    const crownGroup = new THREE.Group();
    crownGroup.position.set(crownX, crownY, crownZ);
    palm.add(crownGroup);

    const detailNodes: THREE.Object3D[] = [];

    // Fibrous palm crownshaft (upih/serabut kelapa)
    const crownShaft = new THREE.Mesh(assets.crownShaftGeo, assets.palmCrownMat);
    crownShaft.position.y = 0.06 * crownScale;
    crownShaft.scale.setScalar(crownScale);
    crownGroup.add(crownShaft);
    detailNodes.push(crownShaft);

    // Cluster of 5 green & mature brown coconuts nestled right under the fronds
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2 + h3;
      const nut = new THREE.Mesh(
        assets.coconutGeo,
        k % 2 === 0 ? assets.coconutGreenMat : assets.coconutBrownMat
      );
      const rad = (0.20 + (k % 2) * 0.05) * crownScale;
      nut.position.set(
        Math.cos(ang) * rad,
        (-0.18 + (k % 2) * 0.08) * crownScale,
        Math.sin(ang) * rad
      );
      nut.rotation.set(0.3, ang, 0.2);
      nut.scale.setScalar(crownScale);
      crownGroup.add(nut);
      detailNodes.push(nut);
    }

    // 13 Curved Serrated Pinnate Fronds in 3 natural tiers (lower drooping, mid arched, upper shoots)
    const frondConfigs: { count: number; pitch: number; yOff: number; lenMult: number; wMult: number }[] = [
      { count: 5, pitch: -0.22, yOff: 0.08, lenMult: 2.65, wMult: 1.05 }, // Older drooping lower ring
      { count: 5, pitch: 0.14, yOff: 0.22, lenMult: 2.45, wMult: 1.0 },   // Wide-arching middle ring
      { count: 3, pitch: 0.56, yOff: 0.34, lenMult: 1.75, wMult: 0.82 },  // Upright young upper shoots
    ];

    frondConfigs.forEach((tier, ti) => {
      for (let i = 0; i < tier.count; i++) {
        const yaw = (i / tier.count) * Math.PI * 2 + ti * 0.52 + h1 * 0.4;
        const frondPivot = new THREE.Group();
        frondPivot.position.y = tier.yOff * crownScale;
        frondPivot.rotation.y = yaw;

        const frondMesh = new THREE.Mesh(assets.palmFrondGeo, assets.palmFrondMat);
        frondMesh.rotation.z = tier.pitch;
        frondMesh.scale.set(
          tier.lenMult * crownScale,
          crownScale * 1.15,
          tier.wMult * crownScale
        );
        frondMesh.castShadow = ti === 1 && i % 2 === 0;
        frondPivot.add(frondMesh);
        crownGroup.add(frondPivot);

        if (registerSway && ti <= 1) {
          this.animatedTreeCanopies.push({
            mesh: frondMesh,
            baseRotX: 0,
            baseRotZ: tier.pitch,
            freq: 1.25 + ((ti + i) % 3) * 0.22 + h2 * 0.2,
            phase: i * 0.7 + ti * 1.1 + h3 * 2,
            amp: 0.048,
            worldX: x,
            worldZ: z,
            isFrond: true,
          });
        }
      }
    });

    if (registerSway) {
      this.treeLodEntries.push({ x, z, detailNodes });
      this.animatedTreeCanopies.push({
        mesh: crownGroup,
        baseRotX: 0,
        baseRotZ: 0,
        freq: 0.72 + h1 * 0.2,
        phase: h2 * Math.PI * 2,
        amp: 0.018,
        worldX: x,
        worldZ: z,
      });
    }

    return palm;
  }

  private buildFloraAndNature() {
    // Helper validation: Strictly ensure NO tree is ever placed on pathways, promenades, bridges, roads, or buildings
    const isLocationBlocked = (x: number, z: number): boolean => {
      // 1. Sungai & Tanggul (River channel and stone dikes)
      if (z >= 17.5 && z <= 31.5) return true;

      // 2. Tangga Akses Sungai (River access stairs at x = -13 and x = 13)
      if (Math.abs(x - (-13)) < 4.0 && z >= 16.0 && z <= 24.0) return true;
      if (Math.abs(x - 13) < 4.0 && z >= 16.0 && z <= 24.0) return true;

      // 3. Jembatan 1 & Jembatan 2 (Bridges, approaches, and railings)
      if (x >= -29.5 && x <= -20.5 && z >= 15.0 && z <= 35.5) return true;
      if (x >= 20.5 && x <= 29.5 && z >= 15.0 && z <= 35.5) return true;

      // 4. JALAN PENGHUBUNG JEMBATAN KE KEBUN (RIVERSIDE PROMENADE & BORDERS)
      // Promenade spans from Bridge 1 (x: -20.0) westwards to Kebun entrance (x: -42.0)
      // Bounds: x in [-46.0, -18.5], z in [30.5, 37.0]
      if (x >= -46.0 && x <= -18.5 && z >= 30.5 && z <= 37.0) return true;

      // 5. JALAN SETAPAK MASUK KEBUN (Entrance Promenade)
      // North-south path leading to Kebun gate: x in [-45.5, -38.5], z in [30.0, 48.0]
      if (x >= -45.5 && x <= -38.5 && z >= 30.0 && z <= 48.0) return true;

      // 6. Kompleks Kebun Warga (Kebun Komunitas)
      if (x >= -58.0 && x <= -26.0 && z >= 45.0 && z <= 72.0) return true;

      // 7. Jalan Aspal Utama Desa (Main village asphalt road & curbs)
      if (z >= -5.0 && z <= 5.0 && x >= -72.0 && x <= 50.0) return true;

      // 8. Jalan Akses Penghubung ke Jembatan 1 & 2 dari Jalan Utama
      if (x >= -29.0 && x <= -21.0 && z >= -2.0 && z <= 18.0) return true;
      if (x >= 21.5 && x <= 28.5 && z >= -2.0 && z <= 18.0) return true;

      // 9. Jalan Tanah Empang & Pelataran Dermaga Mancing
      // Straight dirt road to Empang: x = 25.0 (span 20.0 to 30.0), z: 31.0 to 62.0
      if (x >= 20.0 && x <= 30.0 && z >= 31.0 && z <= 62.0) return true;
      // Dermaga & pelataran empang: center (22, 60), radius 9.5
      if (Math.hypot(x - 22, z - 60) < 9.5) return true;
      // Kolam empang air: center (22, 76), radius 19.0
      if (Math.hypot(x - 22, z - 76) < 19.0) return true;

      // 10. Bangunan & Fasilitas Desa:
      // Rumah Sal (x: 0, z: -12)
      if (x >= -6.0 && x <= 6.0 && z >= -17.0 && z <= -3.0) return true;
      // Rumah Pak RT (x: 28, z: -10)
      if (x >= 21.5 && x <= 34.5 && z >= -16.0 && z <= -3.0) return true;
      // Warung Bu Tejo (x: -14, z: -8)
      if (x >= -19.0 && x <= -9.0 && z >= -13.0 && z <= -3.0) return true;
      // Toko Bunga Mekar Asri (x: 42, z: -12)
      if (x >= 36.0 && x <= 46.0 && z >= -16.0 && z <= -4.0) return true;
      // Mushola Al-Barokah, Tempat Wudhu & Halaman (x: -56 to -36, z: -14 to 14)
      if (x >= -58.0 && x <= -34.0 && z >= -15.0 && z <= 15.0) return true;
      // Pos Jaga / TPS (x: -33, z: 16)
      if (x >= -38.0 && x <= -28.0 && z >= 12.0 && z <= 19.0) return true;
      // Pos Pengetahuan (Anindya) & Leaderboard (x: -5 to 6, z: 9.0 to 15.0)
      if (x >= -6.0 && x <= 7.0 && z >= 9.0 && z <= 15.0) return true;
      // Saung Pos Ronda (x: 12, z: 10)
      if (x >= 8.5 && x <= 15.5 && z >= 6.5 && z <= 14.0) return true;
      // Paviliun Pusat Advokasi / Papan Isu Alam (x: 14, z: -12)
      if (x >= 8.5 && x <= 19.5 && z >= -16.0 && z <= -8.0) return true;

      // 11. Taman Senja (x: 45 to 80, z: -14 to 14)
      if (x >= 45.0 && x <= 80.0 && z >= -14.5 && z <= 14.5) return true;

      // 12. Tembok Keliling Luar (Perimeter Fortress Walls)
      if (x < -68.0 || x > 84.0 || z < -23.0 || z > 96.0) return true;

      // 13. Jarak Aman Tiang Lampu Penerangan Jalan (PJU)
      const pjuPositions = [
        { x: -29.2, z: 4.15 },
        { x: -13.0, z: 4.15 },
        { x: 6.0, z: 4.15 },
        { x: 16.5, z: 4.15 },
        { x: 28.6, z: 4.15 },
        { x: 38.0, z: 4.15 },
        { x: -21.0, z: 9.0 },
        { x: -21.0, z: 16.0 },
        { x: 28.5, z: 9.0 },
        { x: 28.5, z: 16.0 },
        { x: 28.5, z: 36.0 },
        { x: 28.5, z: 48.0 },
      ];
      for (const pju of pjuPositions) {
        if (Math.hypot(x - pju.x, z - pju.z) < 3.8) return true;
      }

      return false;
    };

    // Variasi ketinggian pohon alami lintas tingkatan (pohon muda, dewasa sedang, tinggi menjulang, pohon raksasa)
    const getVariedScale = (x: number, z: number, baseScale: number, maxFactor: number = 1.65): number => {
      const h = this.treeHash(x, z, 3);
      let mult: number;
      if (h < 0.22) {
        mult = 0.68 + (h / 0.22) * 0.18; // Pohon muda / rendah (0.68 - 0.86)
      } else if (h < 0.66) {
        mult = 0.90 + ((h - 0.22) / 0.44) * 0.34; // Pohon sedang (0.90 - 1.24)
      } else if (h < 0.90) {
        mult = 1.26 + ((h - 0.66) / 0.24) * 0.28; // Pohon tinggi (1.26 - 1.54)
      } else {
        mult = 1.55 + ((h - 0.90) / 0.10) * Math.max(0.08, maxFactor - 1.55); // Pohon menjulang (1.55 - maxFactor)
      }
      return baseScale * mult;
    };

    // 1. Pohon Cemara / Pinus (tapered bark trunk, root spurs, irregular tiered boughs & needle sprays)
    const createTree = (x: number, z: number, scale: number = 1, leafHex?: number, maxFactor: number = 1.65) => {
      if (isLocationBlocked(x, z)) return;
      const finalScale = getVariedScale(x, z, scale, maxFactor);
      this.scene.add(this.buildRealisticPineTreeGroup(x, z, finalScale, leafHex || 0x15803D, true));
    };

    // 2. Pohon Rindang / Beringin / Mahoni (akar banir, cabang kayu bercabang, tajuk berlapis & akar gantung)
    const createBroadleafTree = (x: number, z: number, scale: number = 1, colorHex: number = 0x166534, maxFactor: number = 1.62) => {
      if (isLocationBlocked(x, z)) return;
      const finalScale = getVariedScale(x, z, scale, maxFactor);
      this.scene.add(this.buildRealisticBroadleafTreeGroup(x, z, finalScale, colorHex, true));
    };

    // 3. Pohon Bunga Tabebuya / Sakura / Flamboyan
    const createFloweringTree = (x: number, z: number, scale: number = 1, flowerColorHex: number = 0xF472B6, maxFactor: number = 1.48) => {
      if (isLocationBlocked(x, z)) return;
      const finalScale = getVariedScale(x, z, scale, maxFactor);
      this.scene.add(this.buildRealisticFloweringTreeGroup(x, z, flowerColorHex, finalScale, true, finalScale >= 1.18));
    };

    // 4. Pohon Kelapa (batang beruas melengkung, buah kelapa & pelepah menyirip melengkung)
    const createPalmTree = (x: number, z: number, scale: number = 1, maxFactor: number = 1.68) => {
      if (isLocationBlocked(x, z)) return;
      const finalScale = getVariedScale(x, z, scale, maxFactor);
      this.scene.add(this.buildRealisticPalmTreeGroup(x, z, finalScale, true));
    };

    // --- STRATEGIC PLACEMENT TO FILL ALL EMPTY LAND WITH NATURAL TREES ---

    // A. Northern Perimeter & Backyards (z: -24 to -12, x: -68 to 85)
    const northXCoords = [-65, -58, -52, -45, -38, -32, -26, -20, -14, -8, -2, 4, 10, 16, 22, 28, 34, 40, 46, 52, 58, 64, 70, 76, 82];
    northXCoords.forEach((x, idx) => {
      const z1 = -22 + (idx % 3) * 1.8;
      const z2 = -16 - (idx % 2) * 2.0;

      if (idx % 4 === 0) {
        createBroadleafTree(x, z1, 1.08 + (idx % 3) * 0.14, 0x15803D, 1.65);
        createTree(x + 2.5, z2, 0.92 + (idx % 4) * 0.12, 0x166534, 1.55);
      } else if (idx % 4 === 1) {
        createFloweringTree(x, z1, 1.0 + (idx % 2) * 0.18, idx % 2 === 0 ? 0xF472B6 : 0xFACC15, 1.48);
        createPalmTree(x + 1.8, z2, 1.02, 1.62);
      } else if (idx % 4 === 2) {
        createPalmTree(x, z1, 1.04 + (idx % 3) * 0.1, 1.68);
        createBroadleafTree(x - 2.0, z2, 0.96, 0x14532D, 1.50);
      } else {
        createTree(x, z1, 1.15, 0x047857, 1.70);
        createFloweringTree(x + 2.2, z2, 0.88, 0xA855F7, 1.42);
      }
    });

    // B. West Village Open Area (around Mushola, Wudhu platform, and West Fortress Wall)
    const westXCoords = [-66, -60, -54, -48, -42, -36];
    const westZCoords = [-10, -4, 2, 8, 14];
    westXCoords.forEach((x, xi) => {
      westZCoords.forEach((z, zi) => {
        const scale = 0.88 + ((xi + zi) % 3) * 0.18;
        if ((xi + zi) % 3 === 0) {
          createPalmTree(x, z, scale, 1.58);
        } else if ((xi + zi) % 3 === 1) {
          createBroadleafTree(x, z, scale, 0x166534, 1.52);
        } else {
          createFloweringTree(x, z, scale, 0xF472B6, 1.42);
        }
      });
    });

    // C. West Open Grove between River & Kebun (strictly avoid the connecting promenade & entrance path!)
    // West of garden entrance: x in [-66, -47], z in [33, 45]
    for (let x = -66; x <= -47; x += 5.5) {
      for (let z = 33; z <= 45; z += 5.0) {
        const offset = Math.sin(x * 0.8 + z * 0.5) * 1.5;
        if ((x + z) % 2 === 0) {
          createBroadleafTree(x + offset, z, 1.05, 0x15803D, 1.50);
        } else {
          createTree(x, z + offset, 1.02, 0x166534, 1.58);
        }
      }
    }
    // Trees south of the connecting promenade (clear of walkway, z >= 38.0):
    for (let x = -40; x <= -21; x += 5.5) {
      for (let z = 38; z <= 45; z += 4.5) {
        if ((x + z) % 2 === 0) {
          createBroadleafTree(x, z, 0.98, 0x15803D, 1.32);
        } else {
          createTree(x, z, 0.94, 0x166534, 1.38);
        }
      }
    }

    // D. River Banks (North bank z: 15.0; South bank only far west or east of Bridge 1, NEVER on the promenade!)
    for (let x = -64; x <= 82; x += 6.5) {
      if (Math.abs(x - (-25)) < 8.0 || Math.abs(x - 25) < 8.0) continue;
      if (Math.abs(x - (-13)) < 4.5 || Math.abs(x - 13) < 4.5) continue;
      if (x >= -7.0 && x <= 7.0) continue; // Pos Pengetahuan & Billboard
      if (x >= 8.0 && x <= 16.0) continue; // Saung Pos Ronda

      // North bank (dry grass lawn with natural setback from tanggul wall)
      if ((x % 3) === 0) {
        createPalmTree(x, 15.0, 1.02, 1.45);
      } else if ((x % 3) === 1) {
        createFloweringTree(x, 15.0, 0.88, 0xFACC15, 1.32);
      } else {
        createPalmTree(x, 15.0, 0.95, 1.48);
      }

      // South bank: only on open grass away from promenade (x < -46 or x > -18)
      if (x < -46.0 || x > -18.0) {
        if ((x % 3) === 0) {
          createPalmTree(x + 2.0, 32.5, 1.0, 1.46);
        } else if ((x % 3) === 1) {
          createTree(x, 32.5, 0.92, 0x15803D, 1.38);
        } else {
          createBroadleafTree(x, 32.5, 0.86, 0x166534, 1.30);
        }
      }
    }

    // E. South-West Forest around & behind Kebun Komunitas
    for (let x = -68; x <= -10; x += 5.5) {
      for (let z = 47; z <= 95; z += 5.8) {
        const jitterX = Math.sin(x * 1.7 + z * 0.9) * 1.2;
        const jitterZ = Math.cos(x * 0.8 + z * 1.3) * 1.2;
        const r = (x * 7 + z * 13) % 3;
        if (r === 0) createBroadleafTree(x + jitterX, z + jitterZ, 1.12, 0x166534, 1.66);
        else if (r === 1) createTree(x + jitterX, z + jitterZ, 1.06, 0x047857, 1.70);
        else createPalmTree(x + jitterX, z + jitterZ, 1.08, 1.68);
      }
    }

    // F. South-East Forest around Empang Mancing & South Fortress Wall
    for (let x = 6; x <= 85; x += 5.5) {
      for (let z = 33; z <= 95; z += 5.8) {
        const jitterX = Math.sin(x * 1.4 + z * 1.1) * 1.2;
        const jitterZ = Math.cos(x * 0.9 + z * 1.6) * 1.2;
        const variant = (x * 3 + z * 5) % 4;
        if (variant === 0) createTree(x + jitterX, z + jitterZ, 1.08, 0x15803D, 1.68);
        else if (variant === 1) createBroadleafTree(x + jitterX, z + jitterZ, 1.14, 0x14532D, 1.64);
        else if (variant === 2) createPalmTree(x + jitterX, z + jitterZ, 1.04, 1.68);
        else createFloweringTree(x + jitterX, z + jitterZ, 0.96, 0xF472B6, 1.46);
      }
    }

    // G. East Area surrounding Taman Senja
    for (let x = 46; x <= 85; x += 5.5) {
      createFloweringTree(x, -18, 1.08, 0xF472B6, 1.48);
      createBroadleafTree(x + 2.5, -22, 1.15, 0x15803D, 1.64);

      createFloweringTree(x, 18, 1.05, 0xFACC15, 1.48);
      createPalmTree(x + 2.2, 24, 1.12, 1.66);
    }
  }

  private buildEmpangArea() {
    // 1. Wooden Fishing Dock / Pier where Bas stands
    const dockGroup = new THREE.Group();
    dockGroup.position.set(WORLD_LOCATIONS.EMPANG_DOCK.x, 0, WORLD_LOCATIONS.EMPANG_DOCK.z);

    const plankMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.9 });
    const dockFloor = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.2, 5.0), plankMat);
    dockFloor.position.set(0, 0.2, 0);
    dockFloor.receiveShadow = true;
    dockGroup.add(dockFloor);

    // Dock posts into water
    for (let dx of [-1.8, 1.8]) {
      for (let dz of [-2.2, 2.2]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8), plankMat);
        post.position.set(dx, -0.3, dz);
        dockGroup.add(post);
      }
    }

    this.scene.add(dockGroup);

    // 2. Wooden Sign Board with requested quotes:
    // "jangan lupa bersyukur apa yang kau dapat hari ini karna ituu adalah hasil kesabaran dan usahamu -admin"
    const signGroup = new THREE.Group();
    signGroup.position.set(WORLD_LOCATIONS.EMPANG_SIGN.x, 0, WORLD_LOCATIONS.EMPANG_SIGN.z);
    signGroup.rotation.y = 0.35; // Angled to face the straight dirt road directly

    const signPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), plankMat);
    signPost1.position.set(-1.0, 1.2, 0);
    const signPost2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), plankMat);
    signPost2.position.set(1.0, 1.2, 0);
    signGroup.add(signPost1, signPost2);

    // Render Canvas Quote Board Texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Wood background
    ctx.fillStyle = '#92400E';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 500, 244);

    // Text quote
    ctx.fillStyle = '#FEF08A';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAPAN PETUAH EMPANG', 256, 45);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('"jangan lupa bersyukur apa yang kau', 256, 95);
    ctx.fillText('dapat hari ini karna ituu adalah hasil', 256, 130);
    ctx.fillText('kesabaran dan usahamu"', 256, 165);

    ctx.fillStyle = '#FBBF24';
    ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('-admin', 460, 215);

    const signTexture = new THREE.CanvasTexture(canvas);
    signTexture.needsUpdate = true;

    const boardMat = new THREE.MeshStandardMaterial({ map: signTexture, roughness: 0.85 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 0.1), boardMat);
    board.position.set(0, 1.65, 0.05);
    signGroup.add(board);

    this.scene.add(signGroup);
  }

  // === TAMAN SENJA: TAMAN SATU JALUR DENGAN PAGAR KOTAK, BUNGA & POHON CANTIK ===
  // User Request:
  // "buatkan di ujugn jalan ini taman yang hanya satu jalur buatkan pagar nyaa juga tapi berbentuk kotak
  // dan buat kan saatu karakter wanita dengan nama senja di sekililing taman ada bunga bunga yang cantik
  // serta pohon pohon juga"
  private buildTamanSenja() {
    const tamanGroup = new THREE.Group();

    // 1. Manicured Emerald Park Lawn (Rumput Hijau Subur Taman Rapi)
    const lawnGeo = new THREE.PlaneGeometry(32, 28);
    const lawnMat = new THREE.MeshStandardMaterial({
      map: this.createVillageGrassTexture(),
      color: 0x22C55E, // Lush vibrant emerald garden grass
      roughness: 0.88,
    });
    const lawn = new THREE.Mesh(lawnGeo, lawnMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(62, 0.015, 0);
    lawn.receiveShadow = true;
    tamanGroup.add(lawn);

    // 2. Single-lane Promenade Path ("Taman yang hanya satu jalur")
    // Jalur tunggal memanjang lurus dari ujung jalan aspal (x: 46) ke ujung taman (x: 76)
    const pathGeo = new THREE.PlaneGeometry(30, 4.0);
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0xE2E8F0, // Elegant sandstone garden pavement
      roughness: 0.78,
    });
    const singlePath = new THREE.Mesh(pathGeo, pathMat);
    singlePath.rotation.x = -Math.PI / 2;
    singlePath.position.set(61, 0.022, 0);
    singlePath.receiveShadow = true;
    tamanGroup.add(singlePath);

    // Central circular plaza in the middle of the single path (x: 62, z: 0)
    const plazaGeo = new THREE.CircleGeometry(4.2, 32);
    const plazaMat = new THREE.MeshStandardMaterial({
      color: 0xCBD5E1,
      roughness: 0.75,
    });
    const centralPlaza = new THREE.Mesh(plazaGeo, plazaMat);
    centralPlaza.rotation.x = -Math.PI / 2;
    centralPlaza.position.set(62, 0.024, 0);
    centralPlaza.receiveShadow = true;
    tamanGroup.add(centralPlaza);

    // Cobblestone border curbs along both sides of the single-lane path
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748B, roughness: 0.9 });
    for (let px = 46.5; px <= 75.5; px += 1.5) {
      // Exclude plaza opening from border curbs
      if (px >= 58.5 && px <= 65.5) continue;
      const curbNorth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.22), curbMat);
      curbNorth.position.set(px, 0.06, -2.05);
      const curbSouth = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.22), curbMat);
      curbSouth.position.set(px, 0.06, 2.05);
      tamanGroup.add(curbNorth, curbSouth);
    }

    // 3. Central Tiered Stone Fountain / Flower Planter at Plaza Center
    const fountainMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.6 });
    const fountainBase = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.35, 16), fountainMat);
    fountainBase.position.set(62, 0.18, 0);
    fountainBase.castShadow = true;
    fountainBase.receiveShadow = true;
    tamanGroup.add(fountainBase);

    // Tier 2 bowl
    const bowlGeo = new THREE.CylinderGeometry(1.3, 0.9, 0.45, 16);
    const bowl = new THREE.Mesh(bowlGeo, fountainMat);
    bowl.position.set(62, 0.55, 0);
    bowl.castShadow = true;
    tamanGroup.add(bowl);

    // Sparkling fountain water pool
    const fWaterMat = new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      roughness: 0.1,
      metalness: 0.2,
      transparent: true,
      opacity: 0.85,
    });
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.06, 16), fWaterMat);
    fWater.position.set(62, 0.72, 0);
    tamanGroup.add(fWater);

    // Center fountain finial spire
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 8), fountainMat);
    finial.position.set(62, 1.15, 0);
    tamanGroup.add(finial);

    // 4. Box-shaped Perimeter Fence ("Pagar nyaa juga tapi berbentuk kotak")
    // Kotak persegi panjang: x from 46 to 78 (32m), z from -14 to 14 (28m)
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.85 }); // Clean white picket fence
    const fencePostMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });

    const buildFenceSegment = (x1: number, z1: number, x2: number, z2: number) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const dist = Math.hypot(dx, dz);
      const angle = Math.atan2(dz, dx);
      const midX = (x1 + x2) / 2;
      const midZ = (z1 + z2) / 2;

      // Top & bottom horizontal rails
      const railGeo = new THREE.BoxGeometry(dist, 0.08, 0.08);
      const railTop = new THREE.Mesh(railGeo, fenceMat);
      railTop.position.set(midX, 0.85, midZ);
      railTop.rotation.y = -angle;
      const railBottom = new THREE.Mesh(railGeo, fenceMat);
      railBottom.position.set(midX, 0.42, midZ);
      railBottom.rotation.y = -angle;
      tamanGroup.add(railTop, railBottom);

      // Vertical pickets every 0.65m along the segment
      const numPickets = Math.floor(dist / 0.65);
      const picketGeo = new THREE.BoxGeometry(0.09, 1.05, 0.04);
      for (let i = 0; i <= numPickets; i++) {
        const t = i / numPickets;
        const px = x1 + dx * t;
        const pz = z1 + dz * t;
        const picket = new THREE.Mesh(picketGeo, fenceMat);
        picket.position.set(px, 0.58, pz);
        picket.rotation.y = -angle;
        picket.castShadow = false;
        tamanGroup.add(picket);
      }

      // Stronger end post
      const postGeo = new THREE.BoxGeometry(0.16, 1.25, 0.16);
      const post = new THREE.Mesh(postGeo, fencePostMat);
      post.position.set(x1, 0.62, z1);
      post.castShadow = true;
      tamanGroup.add(post);
    };

    // North side of box fence (z = -14, from x = 46 to 78)
    buildFenceSegment(46, -14, 78, -14);
    // South side of box fence (z = 14, from x = 46 to 78)
    buildFenceSegment(46, 14, 78, 14);
    // East side of box fence (x = 78, from z = -14 to 14)
    buildFenceSegment(78, -14, 78, 14);
    // West side of box fence (x = 46): Left wing (z = -14 to -2.3)
    buildFenceSegment(46, -14, 46, -2.3);
    // West side of box fence (x = 46): Right wing (z = 2.3 to 14)
    buildFenceSegment(46, 2.3, 46, 14);

    // 5. Entrance Gateway Pillars and Arch at Road Junction (x: 46, z: 0)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.85 }); // Warm rustic brick/wood
    const capMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    for (const pz of [-2.35, 2.35]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.5, 0.65), pillarMat);
      pillar.position.set(46, 1.25, pz);
      pillar.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.85), capMat);
      cap.position.set(46, 2.55, pz);
      tamanGroup.add(pillar, cap);

      // Lanterns on gateway pillars
      const lanternPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6),
        new THREE.MeshStandardMaterial({ color: 0x0F172A })
      );
      lanternPost.position.set(46, 2.85, pz);
      const lanternGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.35, 0.28),
        new THREE.MeshStandardMaterial({
          color: 0xFEF08A,
          emissive: 0xF59E0B,
          emissiveIntensity: 0.9,
        })
      );
      lanternGlass.position.set(46, 3.1, pz);
      tamanGroup.add(lanternPost, lanternGlass);
    }

    // Overhead Arch Sign: "TAMAN SAJA"
    // Robust wooden crossbeam spanning between the two entrance pillars
    const archBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.32, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.9 })
    );
    archBeam.position.set(46, 2.52, 0);
    tamanGroup.add(archBeam);

    // Two sturdy wrought iron mounting brackets anchoring the sign to the beam
    const bracketMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.7, roughness: 0.4 });
    for (const bz of [-1.35, 1.35]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), bracketMat);
      bracket.position.set(46, 2.68, bz);
      tamanGroup.add(bracket);
    }

    // Arch Signboard Canvas: "TAMAN SAJA"
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const sCtx = signCanvas.getContext('2d')!;
    
    // Rich dark teak wood background
    sCtx.fillStyle = '#78350F';
    sCtx.fillRect(0, 0, 512, 128);
    
    // Elegant golden decorative double border
    sCtx.strokeStyle = '#FDE047';
    sCtx.lineWidth = 6;
    sCtx.strokeRect(8, 8, 496, 112);
    sCtx.strokeStyle = '#CA8A04';
    sCtx.lineWidth = 2;
    sCtx.strokeRect(14, 14, 484, 100);

    // Golden embossed text: TAMAN SAJA
    sCtx.fillStyle = '#FEF08A';
    sCtx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillText('TAMAN', 256, 64);

    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.needsUpdate = true;

    // Solid wooden backing board spanning along Z (length 3.7m, height 0.82m, centered at z: 0)
    const signBoardMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.9 });
    const signBacking = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.82, 3.75),
      signBoardMat
    );
    signBacking.position.set(46, 3.08, 0);
    tamanGroup.add(signBacking);

    // Front sign face (Facing West towards Sal arriving from the road, level and centered)
    const frontSignGeo = new THREE.PlaneGeometry(3.65, 0.76);
    const frontSignMat = new THREE.MeshStandardMaterial({
      map: signTex,
      roughness: 0.75,
    });
    const frontSignMesh = new THREE.Mesh(frontSignGeo, frontSignMat);
    frontSignMesh.position.set(45.93, 3.08, 0);
    frontSignMesh.rotation.y = -Math.PI / 2; // Normal points West (-X) straight at Sal!
    tamanGroup.add(frontSignMesh);

    // Back sign face (Facing East towards the park for visitors exiting)
    const backSignMesh = new THREE.Mesh(frontSignGeo, frontSignMat);
    backSignMesh.position.set(46.07, 3.08, 0);
    backSignMesh.rotation.y = Math.PI / 2; // Normal points East (+X) into the park
    tamanGroup.add(backSignMesh);

    // 6. Park Benches (Bangku Taman Pedesaan Nyaman)
    const createBench = (bx: number, bz: number, rotY: number) => {
      const benchGroup = new THREE.Group();
      benchGroup.position.set(bx, 0, bz);
      benchGroup.rotation.y = rotY;

      const woodSlatMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.85 });
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.6 });

      // Cast iron legs
      for (const lx of [-0.9, 0.9]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.55), ironMat);
        leg.position.set(lx, 0.28, 0);
        benchGroup.add(leg);
      }
      // Wooden seat planks
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.6), woodSlatMat);
      seat.position.set(0, 0.55, 0);
      seat.castShadow = true;
      // Wooden backrest
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.08), woodSlatMat);
      backrest.position.set(0, 0.88, -0.26);
      backrest.castShadow = true;
      benchGroup.add(seat, backrest);

      tamanGroup.add(benchGroup);
    };

    createBench(58, -2.8, 0); // North bench facing south
    createBench(66, 2.8, Math.PI); // South bench facing north

    // 7. Victorian Garden Lamp Posts (4 sudut jalan setapak)
    const gardenLampMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.5 });
    const gardenGlassMat = new THREE.MeshStandardMaterial({
      color: 0xFEF08A,
      emissive: 0xF59E0B,
      emissiveIntensity: 0.95,
    });
    const lampPositions = [
      { x: 50, z: -2.6 },
      { x: 50, z: 2.6 },
      { x: 74, z: -2.6 },
      { x: 74, z: 2.6 },
    ];
    lampPositions.forEach((lp) => {
      const gLamp = new THREE.Group();
      gLamp.position.set(lp.x, 0, lp.z);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.35, 8), gardenLampMat);
      base.position.y = 0.18;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8), gardenLampMat);
      pole.position.y = 1.4;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.45, 0.36), gardenGlassMat);
      head.position.y = 2.75;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.25, 4), gardenLampMat);
      cap.position.y = 3.05;
      cap.rotation.y = Math.PI / 4;

      gLamp.add(base, pole, head, cap);
      tamanGroup.add(gLamp);

      this.registerNightLamp({
        x: lp.x,
        y: 2.75,
        z: lp.z,
        color: 0xFDE047,
        distance: 14,
        decay: 1.5,
        mesh: head,
        nightPointIntensity: 0.85,
        nightEmissiveIntensity: 1.2,
      });
    });

    // 8. Bunga-Bunga Cantik di Sekeliling Taman ("di sekililing taman ada bunga bunga yang cantik")
    // Helper to generate varied 3D flowers (Mawar merah, Matahari kuning, Lavender ungu, Melati putih, Sakura pink)
    const flowerColors = [
      { petal: 0xE11D48, center: 0xFACC15, name: 'rose' },       // Rose red
      { petal: 0xFACC15, center: 0x78350F, name: 'sunflower' },  // Sunflower
      { petal: 0xA855F7, center: 0xFDE047, name: 'lavender' },   // Lavender
      { petal: 0xFFFFFF, center: 0xFBBF24, name: 'jasmine' },    // Melati / Jasmine
      { petal: 0xFB7185, center: 0xFEF08A, name: 'sakura' },     // Pink Sakura
      { petal: 0xFB923C, center: 0x78350F, name: 'marigold' },   // Orange Marigold
      { petal: 0x38BDF8, center: 0xFDE047, name: 'hydrangea' },  // Blue Hydrangea
    ];

    // 8. Bunga-Bunga Cantik di Sekeliling Taman ("di sekeliling taman ada bunga bunga yang cantik")
    // ULTRA-OPTIMIZED via InstancedMesh: 450+ flowers drawn in exactly 2 draw calls instead of 4,500 individual meshes!
    const flowerList: { x: number; z: number; color: number; height: number; scale: number }[] = [];
    const addFlowerCluster = (cx: number, cz: number, count: number = 5, spread: number = 0.8) => {
      for (let i = 0; i < count; i++) {
        const fx = cx + (Math.random() - 0.5) * spread;
        const fz = cz + (Math.random() - 0.5) * spread;
        const colorData = flowerColors[Math.floor(Math.random() * flowerColors.length)];
        flowerList.push({
          x: fx,
          z: fz,
          color: colorData.petal,
          height: 0.32 + Math.random() * 0.18,
          scale: 0.85 + Math.random() * 0.3,
        });
      }
    };

    // A. Dense Flower Borders along North and South Perimeter Fences
    for (let fx = 47.5; fx <= 76.5; fx += 1.8) {
      addFlowerCluster(fx, -12.8, 5, 1.2);
      addFlowerCluster(fx, 12.8, 5, 1.2);
    }
    // East perimeter fence flower border
    for (let fz = -12.5; fz <= 12.5; fz += 2.0) {
      addFlowerCluster(76.8, fz, 5, 1.1);
    }
    // West perimeter fence flower border (flanking gate)
    for (let fz = -12.5; fz <= -3.5; fz += 2.0) {
      addFlowerCluster(47.2, fz, 4, 1.0);
    }
    for (let fz = 3.5; fz <= 12.5; fz += 2.0) {
      addFlowerCluster(47.2, fz, 4, 1.0);
    }

    // B. Flower Borders along Both Edges of the Single Promenade Path
    for (let fx = 47.0; fx <= 75.0; fx += 2.2) {
      if (fx >= 59.0 && fx <= 65.0) continue;
      addFlowerCluster(fx, -2.5, 3, 0.6);
      addFlowerCluster(fx, 2.5, 3, 0.6);
    }

    // C. Flower beds curving on North and South sides of Central Plaza
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
      if (Math.abs(Math.sin(angle)) < 0.45) continue;
      const rx = 62 + Math.cos(angle) * 3.2;
      const rz = Math.sin(angle) * 3.2;
      addFlowerCluster(rx, rz, 4, 0.45);
    }

    // Build 3 lightweight InstancedMeshes: 1) stem + basal leaf collar, 2) cupped 6-petal blossom, 3) golden stamen center
    const stemBase = new THREE.CylinderGeometry(0.015, 0.022, 0.35, 5);
    stemBase.translate(0, 0.175, 0);
    const basalLeafSrc = this.getOrCreateLeafBladeGeo('taman_basal_leaf', 0.18, 0.068, 0.055, 0.035);
    const stemParts: THREE.BufferGeometry[] = [stemBase];
    for (let li = 0; li < 4; li++) {
      const lf = basalLeafSrc.clone();
      lf.rotateX(0.78);
      lf.rotateY((li * Math.PI) / 2 + 0.3);
      lf.translate(0, 0.04, 0);
      stemParts.push(lf);
    }
    const stemGeo = this.mergeStaticGeometries(stemParts);
    stemBase.dispose();
    for (let i = 1; i < stemParts.length; i++) stemParts[i].dispose();

    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x16A34A,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const stemInstanced = new THREE.InstancedMesh(stemGeo, stemMat, flowerList.length);
    stemInstanced.receiveShadow = true;
    stemInstanced.castShadow = false;

    // 6-petal cupped blossom geometry
    const petalParts: THREE.BufferGeometry[] = [];
    const petalSrc = this.getOrCreateLeafBladeGeo('taman_flower_petal', 0.13, 0.072, 0.024, -0.015);
    for (let pi = 0; pi < 6; pi++) {
      const pt = petalSrc.clone();
      pt.rotateX(1.02);
      pt.rotateY((pi * Math.PI * 2) / 6);
      petalParts.push(pt);
    }
    const blossomGeo = this.mergeStaticGeometries(petalParts);
    petalParts.forEach((p) => p.dispose());

    const blossomMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      roughness: 0.48,
      side: THREE.DoubleSide,
    });
    const blossomInstanced = new THREE.InstancedMesh(blossomGeo, blossomMat, flowerList.length);
    blossomInstanced.receiveShadow = true;
    blossomInstanced.castShadow = false;

    const centerGeo = new THREE.SphereGeometry(0.044, 6, 5);
    centerGeo.scale(1, 0.55, 1);
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.4 });
    const centerInstanced = new THREE.InstancedMesh(centerGeo, centerMat, flowerList.length);
    centerInstanced.receiveShadow = false;
    centerInstanced.castShadow = false;

    const dummyFlower = new THREE.Object3D();
    const tempFlowerColor = new THREE.Color();

    flowerList.forEach((fl, idx) => {
      const yaw = (idx * 1.618) % (Math.PI * 2);
      // Stem + basal leaves matrix
      dummyFlower.position.set(fl.x, 0, fl.z);
      dummyFlower.scale.set(fl.scale, fl.scale * (fl.height / 0.35), fl.scale);
      dummyFlower.rotation.set(0, yaw, 0);
      dummyFlower.updateMatrix();
      stemInstanced.setMatrixAt(idx, dummyFlower.matrix);

      // Blossom matrix
      const tiltX = Math.sin(idx) * 0.15;
      const tiltZ = Math.cos(idx) * 0.15;
      const headY = fl.height * fl.scale;
      dummyFlower.position.set(fl.x, headY, fl.z);
      dummyFlower.scale.set(fl.scale, fl.scale, fl.scale);
      dummyFlower.rotation.set(tiltX, (idx * 2.718) % (Math.PI * 2), tiltZ);
      dummyFlower.updateMatrix();
      blossomInstanced.setMatrixAt(idx, dummyFlower.matrix);

      // Golden center stamen matrix
      dummyFlower.position.set(fl.x, headY + 0.022 * fl.scale, fl.z);
      dummyFlower.updateMatrix();
      centerInstanced.setMatrixAt(idx, dummyFlower.matrix);

      tempFlowerColor.setHex(fl.color);
      blossomInstanced.setColorAt(idx, tempFlowerColor);
    });

    stemInstanced.instanceMatrix.needsUpdate = true;
    blossomInstanced.instanceMatrix.needsUpdate = true;
    centerInstanced.instanceMatrix.needsUpdate = true;
    if (blossomInstanced.instanceColor) blossomInstanced.instanceColor.needsUpdate = true;
    stemInstanced.computeBoundingSphere();
    blossomInstanced.computeBoundingSphere();
    centerInstanced.computeBoundingSphere();

    tamanGroup.add(stemInstanced, blossomInstanced, centerInstanced);
    this.instancedFoliageBatches.push(
      { mesh: stemInstanced, fullCount: flowerList.length },
      { mesh: blossomInstanced, fullCount: flowerList.length },
      { mesh: centerInstanced, fullCount: flowerList.length }
    );

    // 9. Pohon-Pohon Bunga Tabebuya & Jacaranda Realistis dengan Ketinggian Bervariasi
    const createFloweringTree = (tx: number, tz: number, blossomColor: number, scale: number = 1.0) => {
      tamanGroup.add(this.buildRealisticFloweringTreeGroup(tx, tz, blossomColor, scale, true, true));
    };

    // 4 Corner & Perimeter Flowering Trees (bertingkat alami: muda, sedang, hingga menjulang)
    createFloweringTree(49, -10.5, 0xFB7185, 1.12); // Northwest: Pink Tabebuya
    createFloweringTree(74, -10.5, 0xFACC15, 1.48); // Northeast: Tall Golden Tabebuya
    createFloweringTree(49, 10.5, 0xFACC15, 1.32);  // Southwest: Medium-Tall Golden Tabebuya
    createFloweringTree(74, 10.5, 0xFB7185, 0.98);  // Southeast: Compact Pink Tabebuya

    // Additional side trees for lush varied garden skyline
    createFloweringTree(61, -11.0, 0xF472B6, 1.24); // North center: Pastel Pink Tabebuya
    createFloweringTree(61, 11.0, 0xFBBF24, 0.88);  // South center: Young Golden Blossom
    createFloweringTree(75, 0, 0xC084FC, 1.54);     // East back end of path: Grand Purple Jacaranda Tree

    this.scene.add(tamanGroup);
  }

  // =========================================================================
  // KEBUN SAYUR & BUAH KOMUNITAS ORGANIK (INFESTASI HAMA & TANTANGAN SAINS SMA)
  // User Request:
  // "buat ada kebun yang di hinggapi hama dan setiap menyinkirkan 3 hama maka akan muncul pertanyaan untuk anak sma buat pertanyaan berbobot"
  // =========================================================================
  private buildKebunKomunitasArea() {
    const kebunGroup = new THREE.Group();
    kebunGroup.position.set(WORLD_LOCATIONS.KEBUN_WARGA.x, 0, WORLD_LOCATIONS.KEBUN_WARGA.z);

    // 1. Fertile Enriched Garden Soil Plot (Tanah Humus Gembur Subur)
    const soilGroundGeo = new THREE.PlaneGeometry(28, 24);
    const soilGroundMat = new THREE.MeshStandardMaterial({
      color: 0x271406, // Deep rich loam humus
      roughness: 0.95,
    });
    const soilGround = new THREE.Mesh(soilGroundGeo, soilGroundMat);
    soilGround.rotation.x = -Math.PI / 2;
    soilGround.position.set(0, 0.018, 0);
    soilGround.receiveShadow = true;
    kebunGroup.add(soilGround);

    // 2. Garden Walking Paths between Beds (Jalan Setapak Kerikil)
    const pathMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.9 });
    const mainPath = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 24), pathMat);
    mainPath.rotation.x = -Math.PI / 2;
    mainPath.position.set(0, 0.022, 0);
    mainPath.receiveShadow = true;

    const crossPath = new THREE.Mesh(new THREE.PlaneGeometry(28, 2.5), pathMat);
    crossPath.rotation.x = -Math.PI / 2;
    crossPath.position.set(0, 0.022, 0);
    crossPath.receiveShadow = true;
    kebunGroup.add(mainPath, crossPath);

    // =========================================================================
    // JALAN SETAPAK SIMETRIS DARI SUNGAI MENUJU KE KEBUN / TAMAN
    // User Request: "buatkan jalan setapak yang simetris untuk menuju ke taman dan buat kan tangga untuk turun ke sungai"
    // Jalur lurus simetris dari bibir tangga sungai (z = -27.4 lokal / z = 30.6 dunia) ke gerbang kebun (z = -11.8 lokal / z = 46.2 dunia)
    // =========================================================================
    const pavedPathGeo = new THREE.PlaneGeometry(3.2, 15.6);
    const pavedPathMat = new THREE.MeshStandardMaterial({
      color: 0xE2E8F0, // Sandstone paving slab
      roughness: 0.8,
    });
    const entrancePromenade = new THREE.Mesh(pavedPathGeo, pavedPathMat);
    entrancePromenade.rotation.x = -Math.PI / 2;
    entrancePromenade.position.set(0, 0.022, -19.6);
    entrancePromenade.receiveShadow = true;
    kebunGroup.add(entrancePromenade);

    // =========================================================================
    // JALAN PENGHUBUNG SIMETRIS MENYAMBUNG LANGSUNG KE JEMBATAN 1 (RIVERSIDE PROMENADE)
    // User Request: "buat kan jalan nya nyambung ke jembatan"
    // Menghubungkan gerbang kebun (x = -42.0) ke ramp selatan Jembatan 1 (x = -20.0, z = 32.0)
    // =========================================================================
    const connectorPathGeo = new THREE.PlaneGeometry(18.6, 3.2);
    const connectorPromenade = new THREE.Mesh(connectorPathGeo, pavedPathMat);
    connectorPromenade.rotation.x = -Math.PI / 2;
    // local x = 10.4 (world x: -31.6, spanning world x: -40.9 to -22.3 flush with Bridge 1), local z = -25.2 (world z: 32.8)
    connectorPromenade.position.set(10.4, 0.022, -25.2);
    connectorPromenade.receiveShadow = true;
    kebunGroup.add(connectorPromenade);

    // Border batu pinggir jalan setapak simetris (curbs di sisi barat dan timur)
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const curbWest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 15.6), curbMat);
    curbWest.position.set(-1.65, 0.04, -19.6);
    // Curb timur terbuka di area persimpangan jembatan (z: -27.0 s/d -23.6) dan berlanjut ke selatan
    const curbEastSouth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 11.8), curbMat);
    curbEastSouth.position.set(1.65, 0.04, -17.7);
    kebunGroup.add(curbWest, curbEastSouth);

    // Curbs di sepanjang jalan penghubung menuju jembatan
    // North curb (di tepi tanggul sungai): dari x = 1.6 s/d x = 14.2 (berhenti rapi tepat di sisi barat ramp Jembatan 1)
    const curbNorthConnector = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.08, 0.18), curbMat);
    curbNorthConnector.position.set(7.9, 0.04, -26.8);
    // South curb: dari x = 1.6 s/d x = 19.7 (world x: -40.4 s/d -22.3 di samping selatan jalan jembatan)
    const curbSouthConnector = new THREE.Mesh(new THREE.BoxGeometry(18.1, 0.08, 0.18), curbMat);
    curbSouthConnector.position.set(10.65, 0.04, -23.6);
    kebunGroup.add(curbNorthConnector, curbSouthConnector);

    // Batu hiasan berpola selang-seling di sepanjang garis tengah jalan setapak kebun
    const accentTileMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.8 });
    for (let pz = -26.5; pz <= -12.5; pz += 1.8) {
      const tile = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.015, 0.85), accentTileMat);
      tile.position.set(0, 0.026, pz);
      tile.receiveShadow = true;
      kebunGroup.add(tile);
    }

    // Batu hiasan aksen di sepanjang garis tengah jalan penghubung ke jembatan
    for (let px = 3.2; px <= 18.2; px += 2.0) {
      const tile = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.015, 0.85), accentTileMat);
      tile.position.set(px, 0.026, -25.2);
      tile.receiveShadow = true;
      kebunGroup.add(tile);
    }

    // Lentera taman kayu simetris dengan cahaya hangat di luar tepi jalan kebun (rapi di atas rumput)
    const lanternPostMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.9 });
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: 0xFEF08A,
      emissive: 0xFDE047,
      emissiveIntensity: 0.0,
      roughness: 0.3,
    });
    this.registerNightMaterial(lanternGlowMat, 1.25, 0.0);

    const addGardenLantern = (lx: number, lz: number) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.85, 8), lanternPostMat);
      post.position.set(lx, 0.42, lz);
      post.castShadow = true;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.24), lanternGlowMat);
      head.position.set(lx, 0.9, lz);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 4), lanternPostMat);
      cap.position.set(lx, 1.06, lz);
      cap.rotation.y = Math.PI / 4;

      kebunGroup.add(post, head, cap);
      this.registerNightLamp({
        x: WORLD_LOCATIONS.KEBUN_WARGA.x + lx,
        y: 0.9,
        z: WORLD_LOCATIONS.KEBUN_WARGA.z + lz,
        color: 0xFDE047,
        distance: 7.5,
        decay: 1.5,
        mesh: head,
        nightPointIntensity: 0.75,
        nightEmissiveIntensity: 1.3,
      });
    };

    // Lentera di luar tepi barat jalan masuk kebun (x = -2.05, jelas di luar curb -1.65)
    for (let lz of [-25.2, -20.2, -15.2]) {
      addGardenLantern(-2.05, lz);
    }
    // Lentera di luar tepi timur jalan masuk kebun (x = 2.05, simetris & jelas di luar curb +1.65)
    for (let lz of [-20.2, -15.2]) {
      addGardenLantern(2.05, lz);
    }
    // Lentera taman kayu rapi di luar sisi selatan jalan penghubung menuju jembatan (z = -23.15, jelas di luar curb -23.6)
    for (let lx of [5.5, 11.0, 16.5]) {
      addGardenLantern(lx, -23.15);
    }

    // =========================================================================
    // TANAMAN HIAS SEMAK PANGKAS RAPI (PUCUK MERAH / BUXUS HEDGES)
    // Ditempatkan rapi di luar pembatas jalan & berselang-seling dengan lentera agar jalan lapang terbuka
    // =========================================================================
    const bushPotGeo = this.getSculptedPotGeo('kebun_bush_pot', 0.35, 0.38, 0.26, 0.34);
    const bushPotMat = new THREE.MeshStandardMaterial({ color: 0xC2410C, roughness: 0.72 });
    const bushMainGeo = new THREE.DodecahedronGeometry(0.28, 1);
    const bushSubGeo = new THREE.DodecahedronGeometry(0.22, 1);
    const bushFoliageMat = new THREE.MeshStandardMaterial({
      color: 0x15803D, // Lush emerald green base
      roughness: 0.78,
    });
    const bushLightMat = new THREE.MeshStandardMaterial({
      color: 0x22C55E,
      roughness: 0.72,
    });
    const bushCollarLeafGeo = this.getOrCreateLeafBladeGeo('bush_collar_leaf', 0.28, 0.11, 0.09, 0.05);
    const bushCollarLeafMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      roughness: 0.75,
      side: THREE.DoubleSide,
    });
    const planterRingGeo = new THREE.CylinderGeometry(0.45, 0.47, 0.07, 14);
    const planterRingMat = new THREE.MeshStandardMaterial({
      color: 0x64748B,
      map: this.createStoneMasonryTexture(),
      roughness: 0.88,
    });
    const soilLoamGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.05, 12);
    const soilLoamMat = new THREE.MeshStandardMaterial({ color: 0x27190B, roughness: 0.96 });
    const shootLeafGeo = new THREE.ConeGeometry(0.046, 0.145, 5);
    const shootBudMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.52 }); // Pucuk Merah crimson shoots
    const flowerBudGeo = new THREE.SphereGeometry(0.042, 6, 5);
    const flowerBudMat = new THREE.MeshStandardMaterial({ color: 0xFDE047, roughness: 0.4 });

    const createManicuredBush = (bx: number, bz: number) => {
      const bushGroup = new THREE.Group();
      bushGroup.position.set(bx, 0, bz);

      // 1. Stone ring base + sculpted terracotta planter + dark humus soil
      const ring = new THREE.Mesh(planterRingGeo, planterRingMat);
      ring.position.y = 0.035;
      ring.receiveShadow = true;

      const pot = new THREE.Mesh(bushPotGeo, bushPotMat);
      pot.position.y = 0.05;
      pot.castShadow = !this.isSoftwareGl;
      pot.receiveShadow = true;

      const soil = new THREE.Mesh(soilLoamGeo, soilLoamMat);
      soil.position.y = 0.34;
      soil.receiveShadow = true;
      bushGroup.add(ring, pot, soil);

      // 2. Radiating collar of curved outer leaves around planter rim
      for (let li = 0; li < 6; li++) {
        const ang = (li * Math.PI * 2) / 6;
        const leaf = new THREE.Mesh(bushCollarLeafGeo, bushCollarLeafMat);
        leaf.position.set(Math.cos(ang) * 0.14, 0.36, Math.sin(ang) * 0.14);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
        leaf.rotation.x = 0.92;
        bushGroup.add(leaf);
      }

      // 3. Multi-lobe organic foliage crown (no single flat sphere)
      const coreLobe = new THREE.Mesh(bushMainGeo, bushFoliageMat);
      coreLobe.position.set(0, 0.56, 0);
      coreLobe.scale.set(1.06, 0.92, 1.06);
      coreLobe.castShadow = !this.isSoftwareGl;
      coreLobe.receiveShadow = true;
      bushGroup.add(coreLobe);

      for (let bi = 0; bi < 3; bi++) {
        const ang = (bi * Math.PI * 2) / 3 + 0.4;
        const lobe = new THREE.Mesh(bushSubGeo, bi % 2 === 0 ? bushLightMat : bushFoliageMat);
        lobe.position.set(Math.cos(ang) * 0.14, 0.54 + (bi % 2) * 0.06, Math.sin(ang) * 0.14);
        lobe.rotation.y = ang;
        lobe.receiveShadow = true;
        bushGroup.add(lobe);
      }

      // 4. Pointed Pucuk Merah crimson new-growth shoots + golden stamen buds
      for (let si = 0; si < 6; si++) {
        const ang = (si * Math.PI * 2) / 6 + 0.25;
        const shoot = new THREE.Mesh(shootLeafGeo, shootBudMat);
        shoot.position.set(Math.cos(ang) * 0.15, 0.78 + (si % 2) * 0.04, Math.sin(ang) * 0.15);
        shoot.rotation.order = 'YXZ';
        shoot.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
        shoot.rotation.x = 0.28;
        bushGroup.add(shoot);
      }
      const centerBud = new THREE.Mesh(flowerBudGeo, flowerBudMat);
      centerBud.position.set(0, 0.86, 0);
      bushGroup.add(centerBud);

      kebunGroup.add(bushGroup);
    };

    // Sisi barat jalur kebun (berselang-seling rapi di antara lentera, di luar curb -1.65)
    for (let bz of [-22.7, -17.7, -13.4]) {
      createManicuredBush(-2.7, bz);
    }
    // Sisi timur jalur kebun (hanya di selatan agar persimpangan jembatan lapang)
    for (let bz of [-22.2, -17.7, -13.4]) {
      createManicuredBush(2.7, bz);
    }

    // Semak bunga rapi di luar sisi selatan jalan penghubung menuju jembatan (z = -22.55, di luar curb -23.6 & lentera -23.15)
    for (let bx of [8.25, 13.75, 19.0]) {
      createManicuredBush(bx, -22.55);
    }

    // 3. Shared Materials & Botanical Crop Geometries
    const woodBorderMat = new THREE.MeshStandardMaterial({
      color: 0x92400E,
      map: this.createTeakWoodGrainTexture(),
      roughness: 0.84,
    });
    const timberPostMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.88 });
    const foliageGreenMat = new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.7 });
    const darkFoliageMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.72, side: THREE.DoubleSide });
    const leafBladeCropMat = new THREE.MeshStandardMaterial({ color: 0x22C55E, roughness: 0.68, side: THREE.DoubleSide });
    const tomatoRedMat = new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.32 });
    const cornYellowMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.42 });
    const cornTasselMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.68 });
    const chiliRedMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.28 });
    const eggplantPurpleMat = new THREE.MeshStandardMaterial({ color: 0x7E22CE, roughness: 0.32 });
    const carrotOrangeMat = new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.45 });
    const cabbageMat = new THREE.MeshStandardMaterial({ color: 0x4ADE80, roughness: 0.58 });
    const cabbageInnerMat = new THREE.MeshStandardMaterial({ color: 0xBBF7D0, roughness: 0.55 });
    const watermelonMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      map: this.createWatermelonRindTexture(),
      roughness: 0.42,
    });
    const blossomWhiteMat = new THREE.MeshStandardMaterial({ color: 0xFEF9C3, roughness: 0.45 });

    const cabbageLeafGeo = this.getOrCreateLeafBladeGeo('crop_cabbage_leaf', 0.34, 0.22, 0.14, -0.06);
    const cornLeafGeo = this.getOrCreateLeafBladeGeo('crop_corn_leaf', 0.68, 0.16, 0.18, 0.22);
    const carrotLeafGeo = this.getOrCreateLeafBladeGeo('crop_carrot_leaf', 0.34, 0.10, 0.10, 0.08);
    const melonLeafGeo = this.getOrCreateLeafBladeGeo('crop_melon_leaf', 0.32, 0.22, 0.06, 0.04);
    const tomatoFruitGeo = new THREE.SphereGeometry(0.095, 8, 8);
    const calyxCapGeo = new THREE.ConeGeometry(0.04, 0.04, 5);
    const chiliFruitGeo = new THREE.CylinderGeometry(0.032, 0.008, 0.22, 6);
    const carrotCrownGeo = new THREE.CylinderGeometry(0.085, 0.045, 0.075, 8);
    const watermelonGeo = new THREE.SphereGeometry(0.30, 12, 10);
    const cornerPostGeo = new THREE.BoxGeometry(0.24, 0.54, 0.24);

    // Helper: Create Raised Garden Bed with realistic multi-part crops
    const createRaisedBed = (
      bx: number,
      bz: number,
      cropType: 'tomat' | 'kubis' | 'jagung' | 'cabai' | 'wortel' | 'semangka',
      _bedName: string
    ) => {
      const bedGroup = new THREE.Group();
      bedGroup.position.set(bx, 0, bz);

      // Wooden Plank Bedding Frame with corner timber posts
      const bedWidth = 7.5;
      const bedDepth = 7.0;
      const bedSoil = new THREE.Mesh(
        new THREE.BoxGeometry(bedWidth, 0.35, bedDepth),
        new THREE.MeshStandardMaterial({ color: 0x381907, roughness: 0.95 })
      );
      bedSoil.position.y = 0.175;
      bedSoil.receiveShadow = true;
      bedGroup.add(bedSoil);

      const borderL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, bedDepth + 0.4), woodBorderMat);
      borderL.position.set(-bedWidth / 2 - 0.1, 0.23, 0);
      const borderR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, bedDepth + 0.4), woodBorderMat);
      borderR.position.set(bedWidth / 2 + 0.1, 0.23, 0);
      const borderF = new THREE.Mesh(new THREE.BoxGeometry(bedWidth + 0.4, 0.46, 0.22), woodBorderMat);
      borderF.position.set(0, 0.23, bedDepth / 2 + 0.1);
      const borderB = new THREE.Mesh(new THREE.BoxGeometry(bedWidth + 0.4, 0.46, 0.22), woodBorderMat);
      borderB.position.set(0, 0.23, -bedDepth / 2 - 0.1);
      bedGroup.add(borderL, borderR, borderF, borderB);

      for (const [cx, cz] of [
        [-bedWidth / 2 - 0.12, -bedDepth / 2 - 0.12],
        [bedWidth / 2 + 0.12, -bedDepth / 2 - 0.12],
        [-bedWidth / 2 - 0.12, bedDepth / 2 + 0.12],
        [bedWidth / 2 + 0.12, bedDepth / 2 + 0.12],
      ]) {
        const post = new THREE.Mesh(cornerPostGeo, timberPostMat);
        post.position.set(cx, 0.27, cz);
        post.receiveShadow = true;
        bedGroup.add(post);
      }

      // Plant crops inside bed (keep castShadow false on foliage pieces for smooth cross-device FPS)
      if (cropType === 'tomat') {
        for (let row = -2; row <= 2; row += 2) {
          for (let col = -2.2; col <= 2.2; col += 2.2) {
            const plant = new THREE.Group();
            plant.position.set(col, 0.35, row);

            const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.45, 6), timberPostMat);
            stake.position.y = 0.725;
            const tieBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.025, 0.025), timberPostMat);
            tieBar.position.set(0, 0.85, 0);
            plant.add(stake, tieBar);

            const lowerBush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.40, 1), foliageGreenMat);
            lowerBush.position.set(0.04, 0.56, 0);
            const upperBush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), darkFoliageMat);
            upperBush.position.set(-0.04, 0.96, 0.03);
            plant.add(lowerBush, upperBush);

            for (let ti = 0; ti < 5; ti++) {
              const ang = (ti * Math.PI * 2) / 5;
              const ty = 0.56 + (ti % 3) * 0.18;
              const tx = Math.cos(ang) * 0.36;
              const tz = Math.sin(ang) * 0.36;
              const tom = new THREE.Mesh(tomatoFruitGeo, tomatoRedMat);
              tom.position.set(tx, ty, tz);
              const calyx = new THREE.Mesh(calyxCapGeo, darkFoliageMat);
              calyx.position.set(tx, ty + 0.095, tz);
              plant.add(tom, calyx);
            }
            bedGroup.add(plant);
          }
        }
      } else if (cropType === 'kubis') {
        for (let row = -2.2; row <= 2.2; row += 1.45) {
          for (let col = -2.5; col <= 2.5; col += 1.65) {
            const cab = new THREE.Group();
            cab.position.set(col, 0.35, row);

            for (let li = 0; li < 7; li++) {
              const lang = (li * Math.PI * 2) / 7;
              const leaf = new THREE.Mesh(cabbageLeafGeo, li % 2 === 0 ? darkFoliageMat : leafBladeCropMat);
              leaf.position.set(Math.cos(lang) * 0.14, 0.04, Math.sin(lang) * 0.14);
              leaf.rotation.order = 'YXZ';
              leaf.rotation.y = Math.atan2(Math.cos(lang), Math.sin(lang));
              leaf.rotation.x = 0.62;
              cab.add(leaf);
            }
            const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), cabbageMat);
            head.scale.set(1.06, 0.88, 1.06);
            head.position.y = 0.16;
            const heart = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), cabbageInnerMat);
            heart.position.y = 0.24;
            cab.add(head, heart);
            bedGroup.add(cab);
          }
        }
      } else if (cropType === 'jagung') {
        for (let row = -2.2; row <= 2.2; row += 1.45) {
          for (let col = -2.5; col <= 2.5; col += 1.65) {
            const corn = new THREE.Group();
            corn.position.set(col, 0.35, row);

            const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, 2.25, 7), foliageGreenMat);
            stalk.position.y = 1.12;
            corn.add(stalk);

            for (let li = 0; li < 6; li++) {
              const lang = (li * Math.PI * 2) / 3 + li * 0.35;
              const cleaf = new THREE.Mesh(cornLeafGeo, li % 2 === 0 ? darkFoliageMat : leafBladeCropMat);
              cleaf.position.set(0, 0.45 + li * 0.27, 0);
              cleaf.rotation.order = 'YXZ';
              cleaf.rotation.y = lang;
              cleaf.rotation.x = 0.92;
              corn.add(cleaf);
            }

            const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.42, 8), cornYellowMat);
            cob.position.set(0.11, 1.02, 0.10);
            cob.rotation.z = 0.38;
            const husk = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 6), darkFoliageMat);
            husk.position.set(0.14, 0.92, 0.10);
            husk.rotation.z = 0.38;
            const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), cornTasselMat);
            tassel.position.y = 2.34;
            corn.add(cob, husk, tassel);

            bedGroup.add(corn);
          }
        }
      } else if (cropType === 'cabai') {
        for (let row = -2; row <= 2; row += 2) {
          for (let col = -2.2; col <= 2.2; col += 2.2) {
            const chili = new THREE.Group();
            chili.position.set(col, 0.35, row);

            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 0.85, 6), timberPostMat);
            stem.position.y = 0.42;
            chili.add(stem);

            const bushL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 1), foliageGreenMat);
            bushL.position.set(0.08, 0.56, 0);
            const bushR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.30, 1), darkFoliageMat);
            bushR.position.set(-0.08, 0.64, 0.05);
            chili.add(bushL, bushR);

            for (let ci = 0; ci < 6; ci++) {
              const ang = (ci * Math.PI * 2) / 6;
              const ch = new THREE.Mesh(chiliFruitGeo, chiliRedMat);
              ch.position.set(Math.cos(ang) * 0.31, 0.46 + (ci % 2) * 0.12, Math.sin(ang) * 0.31);
              ch.rotation.z = (ci % 2 === 0 ? 1 : -1) * 0.18;
              chili.add(ch);
            }
            for (let fi = 0; fi < 2; fi++) {
              const fl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), blossomWhiteMat);
              fl.position.set(fi === 0 ? 0.18 : -0.16, 0.82, fi === 0 ? -0.12 : 0.14);
              chili.add(fl);
            }
            bedGroup.add(chili);
          }
        }
      } else if (cropType === 'wortel') {
        for (let row = -2.2; row <= 2.2; row += 1.45) {
          for (let col = -2.5; col <= 2.5; col += 1.65) {
            const veg = new THREE.Group();
            veg.position.set(col, 0.35, row);

            const carrotCrown = new THREE.Mesh(carrotCrownGeo, carrotOrangeMat);
            carrotCrown.position.y = 0.02;
            veg.add(carrotCrown);

            for (let fi = 0; fi < 5; fi++) {
              const ang = (fi * Math.PI * 2) / 5;
              const frond = new THREE.Mesh(carrotLeafGeo, fi % 2 === 0 ? darkFoliageMat : leafBladeCropMat);
              frond.position.y = 0.04;
              frond.rotation.order = 'YXZ';
              frond.rotation.y = ang;
              frond.rotation.x = 0.48;
              veg.add(frond);
            }

            if (Math.round(col + row) % 2 === 0) {
              const eggp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), eggplantPurpleMat);
              eggp.scale.set(1.0, 1.65, 1.0);
              eggp.position.set(0.24, 0.24, 0.12);
              const eggCap = new THREE.Mesh(calyxCapGeo, darkFoliageMat);
              eggCap.position.set(0.24, 0.45, 0.12);
              veg.add(eggp, eggCap);
            }

            bedGroup.add(veg);
          }
        }
      } else {
        // Semangka & Melon with branching trailing vines, lobed leaves, flowers & striped rind
        for (let vi = 0; vi < 4; vi++) {
          const vx = vi % 2 === 0 ? -1.8 : 1.8;
          const vz = vi < 2 ? -1.8 : 1.8;
          const melonGroup = new THREE.Group();
          melonGroup.position.set(vx, 0.35, vz);

          const vineA = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.035, 0.055), darkFoliageMat);
          vineA.position.set(0, 0.02, 0);
          vineA.rotation.y = 0.42;
          const vineB = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.035, 0.055), darkFoliageMat);
          vineB.position.set(0, 0.02, 0);
          vineB.rotation.y = -0.78;
          melonGroup.add(vineA, vineB);

          for (let li = 0; li < 6; li++) {
            const ang = (li * Math.PI * 2) / 6;
            const lf = new THREE.Mesh(melonLeafGeo, li % 2 === 0 ? darkFoliageMat : leafBladeCropMat);
            lf.position.set(Math.cos(ang) * 0.34, 0.04, Math.sin(ang) * 0.34);
            lf.rotation.order = 'YXZ';
            lf.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
            lf.rotation.x = 1.05;
            melonGroup.add(lf);
          }

          const flower = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), cornYellowMat);
          flower.position.set(-0.36, 0.08, 0.28);
          melonGroup.add(flower);

          const watermelon = new THREE.Mesh(watermelonGeo, watermelonMat);
          watermelon.scale.set(1.22, 0.96, 1.0);
          watermelon.position.set(0.08, 0.27, 0);
          melonGroup.add(watermelon);

          bedGroup.add(melonGroup);
        }
      }

      // Wooden Bed Name Tag
      const tagPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), timberPostMat);
      tagPost.position.set(0, 0.7, bedDepth / 2 + 0.15);
      const tagBoard = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.35, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xFDE047, roughness: 0.6 })
      );
      tagBoard.position.set(0, 0.95, bedDepth / 2 + 0.15);
      bedGroup.add(tagPost, tagBoard);

      kebunGroup.add(bedGroup);
    };

    // Instantiate 6 Garden Beds
    createRaisedBed(-6.0, -5.5, 'tomat', 'Bedeng Tomat');
    createRaisedBed(0.0, -5.5, 'kubis', 'Bedeng Kubis & Selada');
    createRaisedBed(6.0, -5.5, 'jagung', 'Bedeng Jagung Manis');
    createRaisedBed(-6.0, 5.5, 'cabai', 'Bedeng Cabai Merah');
    createRaisedBed(0.0, 5.5, 'wortel', 'Bedeng Wortel & Terong');
    createRaisedBed(6.0, 5.5, 'semangka', 'Bedeng Semangka & Melon');

    // 4. Orang-orangan Sawah 3D (Scarecrow)
    const scarecrow = new THREE.Group();
    scarecrow.position.set(0, 0, 0);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5C2404, roughness: 0.85 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.9 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.8 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.9 });

    const verticalPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.2, 8), poleMat);
    verticalPole.position.y = 1.6;
    verticalPole.castShadow = true;
    const horizontalPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), poleMat);
    horizontalPole.position.set(0, 2.2, 0);
    horizontalPole.rotation.z = Math.PI / 2;
    scarecrow.add(verticalPole, horizontalPole);

    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.5), shirtMat);
    shirt.position.set(0, 1.85, 0);
    shirt.castShadow = true;
    scarecrow.add(shirt);

    const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), strawMat);
    sHead.position.set(0, 2.6, 0);
    scarecrow.add(sHead);

    const caping = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.35, 12), hatMat);
    caping.position.set(0, 2.88, 0);
    scarecrow.add(caping);

    kebunGroup.add(scarecrow);

    // 5. Wooden Perimeter Fence with Entrance Archway
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.85 });
    // North Fence with Gate Opening (z = -12.0)
    for (let fx = -13.5; fx <= 13.5; fx += 1.8) {
      if (Math.abs(fx) < 2.5) continue; // Entrance Gate opening
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 6), fenceMat);
      post.position.set(fx, 0.65, -11.8);
      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.08), fenceMat);
      rail1.position.set(fx, 0.95, -11.8);
      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.08), fenceMat);
      rail2.position.set(fx, 0.45, -11.8);
      kebunGroup.add(post, rail1, rail2);
    }
    // South Fence (z = 12.0)
    for (let fx = -13.5; fx <= 13.5; fx += 1.8) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 6), fenceMat);
      post.position.set(fx, 0.65, 11.8);
      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.08), fenceMat);
      rail1.position.set(fx, 0.95, 11.8);
      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.08), fenceMat);
      rail2.position.set(fx, 0.45, 11.8);
      kebunGroup.add(post, rail1, rail2);
    }
    // West & East Fences
    for (let fz = -11.5; fz <= 11.5; fz += 1.8) {
      const postW = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 6), fenceMat);
      postW.position.set(-13.8, 0.65, fz);
      const postE = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 6), fenceMat);
      postE.position.set(13.8, 0.65, fz);
      kebunGroup.add(postW, postE);
    }

    // Entrance Archway
    const archPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.35), fenceMat);
    archPillarL.position.set(-2.4, 1.6, -11.8);
    const archPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.35), fenceMat);
    archPillarR.position.set(2.4, 1.6, -11.8);
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.35, 0.45), fenceMat);
    archTop.position.set(0, 3.2, -11.8);

    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const sctx = signCanvas.getContext('2d')!;
    sctx.fillStyle = '#14532D';
    sctx.fillRect(0, 0, 512, 128);
    sctx.strokeStyle = '#FACC15';
    sctx.lineWidth = 6;
    sctx.strokeRect(8, 8, 496, 112);
    sctx.fillStyle = '#FEF08A';
    sctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('🌾 KEBUN KOMUNITAS DESA', 256, 44);
    sctx.fillStyle = '#86EFAC';
    sctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    sctx.fillText('Waspada Serangan Hama Tanaman!', 256, 88);

    const signTex = new THREE.CanvasTexture(signCanvas);
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 1.1),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6 })
    );
    signMesh.position.set(0, 3.2, -11.55);

    kebunGroup.add(archPillarL, archPillarR, archTop, signMesh);

    this.scene.add(kebunGroup);

    // 6. Spawn Initial Active Garden Pests
    this.spawnInitialGardenPests();
  }

  // Helper: Create 3D Pest Model with Floating Marker
  private create3DPestGroup(
    type: 'belalang' | 'ulat' | 'kepik' | 'siput' | 'wereng',
    name: string
  ): THREE.Group {
    const pestGroup = new THREE.Group();

    if (type === 'belalang') {
      // 🦗 Belalang Daun (Grasshopper)
      const greenMat = new THREE.MeshStandardMaterial({ color: 0x65A30D, roughness: 0.5 });
      const darkGreenMat = new THREE.MeshStandardMaterial({ color: 0x3F6212, roughness: 0.6 });

      const thorax = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.55), greenMat);
      thorax.position.y = 0.15;
      pestGroup.add(thorax);

      const head = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 6), greenMat);
      head.position.set(0, 0.22, 0.32);
      head.rotation.x = Math.PI / 3;
      pestGroup.add(head);

      for (let lx of [-0.14, 0.14]) {
        const legUpper = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.35, 0.06), darkGreenMat);
        legUpper.position.set(lx, 0.28, -0.15);
        legUpper.rotation.z = lx > 0 ? -0.45 : 0.45;
        pestGroup.add(legUpper);
      }
    } else if (type === 'ulat') {
      // 🐛 Ulat Grayak (Caterpillar)
      const ulatMat = new THREE.MeshStandardMaterial({ color: 0x84CC16, roughness: 0.6 });
      const ulatDarkMat = new THREE.MeshStandardMaterial({ color: 0x4D7C0F, roughness: 0.6 });

      for (let seg = 0; seg < 5; seg++) {
        const segMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.11 - Math.abs(seg - 2) * 0.015, 8, 8),
          seg % 2 === 0 ? ulatMat : ulatDarkMat
        );
        segMesh.position.set(0, 0.1, -0.25 + seg * 0.12);
        pestGroup.add(segMesh);
      }
    } else if (type === 'kepik') {
      // 🪲 Kepik / Kumbang Hama (Beetle)
      const shellMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.3 });
      const headMat = new THREE.MeshStandardMaterial({ color: 0x09090B, roughness: 0.4 });

      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), shellMat);
      shell.scale.set(1.0, 0.65, 1.25);
      shell.position.y = 0.12;
      pestGroup.add(shell);

      const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), headMat);
      kHead.position.set(0, 0.1, 0.22);
      pestGroup.add(kHead);
    } else if (type === 'siput') {
      // 🐌 Bekicot / Siput Hama (Snail)
      const shellMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.7 });
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.8 });

      const shell = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.09, 8, 12), shellMat);
      shell.position.set(0, 0.22, 0);
      shell.rotation.y = Math.PI / 2;
      pestGroup.add(shell);

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.5), bodyMat);
      body.position.set(0, 0.04, 0.05);
      pestGroup.add(body);
    } else {
      // 🦗 Wereng Cokelat (Planthopper)
      const werengMat = new THREE.MeshStandardMaterial({ color: 0xB45309, roughness: 0.6 });
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 6), werengMat);
      body.rotation.x = Math.PI / 2;
      body.position.y = 0.12;
      pestGroup.add(body);
    }

    // Floating Attention Marker Sprite
    const markerCanvas = document.createElement('canvas');
    markerCanvas.width = 192;
    markerCanvas.height = 64;
    const mctx = markerCanvas.getContext('2d')!;
    mctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
    mctx.beginPath();
    mctx.roundRect(4, 4, 184, 56, 14);
    mctx.fill();
    mctx.strokeStyle = '#FEF08A';
    mctx.lineWidth = 3;
    mctx.stroke();

    mctx.fillStyle = '#FFFFFF';
    mctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    mctx.textAlign = 'center';
    mctx.textBaseline = 'middle';
    mctx.fillText(`⚠️ ${name}`, 96, 32);

    const markerTex = new THREE.CanvasTexture(markerCanvas);
    const markerSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: markerTex, depthTest: false })
    );
    markerSprite.scale.set(1.4, 0.48, 1.0);
    markerSprite.position.set(0, 0.85, 0);
    pestGroup.add(markerSprite);

    // Invisible generous click & touch hitbox for reliable raycast selection
    const clickHitbox = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    clickHitbox.position.y = 0.3;
    pestGroup.add(clickHitbox);

    return pestGroup;
  }

  // Spawn initial set of pests across the garden beds
  private spawnInitialGardenPests() {
    const initialConfigs: {
      id: string;
      name: string;
      type: 'belalang' | 'ulat' | 'kepik' | 'siput' | 'wereng';
      relX: number;
      relZ: number;
      baseY: number;
      plantName: string;
    }[] = [
      {
        id: 'pest-1',
        name: 'Belalang Daun',
        type: 'belalang',
        relX: 6.2,
        relZ: -5.2,
        baseY: 1.1,
        plantName: 'Tanaman Jagung Manis',
      },
      {
        id: 'pest-2',
        name: 'Ulat Grayak',
        type: 'ulat',
        relX: 0.2,
        relZ: -5.6,
        baseY: 0.55,
        plantName: 'Daun Kubis & Selada',
      },
      {
        id: 'pest-3',
        name: 'Kepik / Kumbang',
        type: 'kepik',
        relX: -5.8,
        relZ: -5.2,
        baseY: 0.85,
        plantName: 'Pohon Tomat Organik',
      },
      {
        id: 'pest-4',
        name: 'Bekicot / Siput',
        type: 'siput',
        relX: 0.4,
        relZ: 5.6,
        baseY: 0.52,
        plantName: 'Bedeng Wortel & Terong',
      },
      {
        id: 'pest-5',
        name: 'Belalang Hijau',
        type: 'belalang',
        relX: -6.2,
        relZ: 5.4,
        baseY: 0.8,
        plantName: 'Pohon Cabai Merah',
      },
      {
        id: 'pest-6',
        name: 'Wereng Cokelat',
        type: 'wereng',
        relX: 5.8,
        relZ: -6.0,
        baseY: 1.05,
        plantName: 'Batang Jagung',
      },
    ];

    initialConfigs.forEach((cfg, idx) => {
      const worldX = WORLD_LOCATIONS.KEBUN_WARGA.x + cfg.relX;
      const worldZ = WORLD_LOCATIONS.KEBUN_WARGA.z + cfg.relZ;
      const mesh = this.create3DPestGroup(cfg.type, cfg.name);
      mesh.position.set(worldX, cfg.baseY, worldZ);
      this.scene.add(mesh);

      const pest: GardenPest = {
        id: cfg.id,
        name: cfg.name,
        type: cfg.type,
        x: worldX,
        y: cfg.baseY,
        z: worldZ,
        mesh,
        plantName: cfg.plantName,
        isCleared: false,
        baseY: cfg.baseY,
        animOffset: idx * 1.1,
        speed: 1.0 + (idx % 3) * 0.3,
      };

      this.gardenPests.set(cfg.id, pest);
    });
  }

  // Spawn a random new pest on a garden bed
  public spawnRandomGardenPest() {
    const types: ('belalang' | 'ulat' | 'kepik' | 'siput' | 'wereng')[] = [
      'belalang',
      'ulat',
      'kepik',
      'siput',
      'wereng',
    ];
    const names = {
      belalang: 'Belalang Daun',
      ulat: 'Ulat Grayak',
      kepik: 'Kepik Hama',
      siput: 'Bekicot Hama',
      wereng: 'Wereng Cokelat',
    };
    const beds = [
      { relX: -6.0, relZ: -5.5, baseY: 0.85, plantName: 'Pohon Tomat' },
      { relX: 0.0, relZ: -5.5, baseY: 0.55, plantName: 'Daun Kubis' },
      { relX: 6.0, relZ: -5.5, baseY: 1.1, plantName: 'Tanaman Jagung' },
      { relX: -6.0, relZ: 5.5, baseY: 0.8, plantName: 'Pohon Cabai' },
      { relX: 0.0, relZ: 5.5, baseY: 0.55, plantName: 'Bedeng Wortel' },
      { relX: 6.0, relZ: 5.5, baseY: 0.55, plantName: 'Semangka & Melon' },
    ];

    const randomType = types[Math.floor(Math.random() * types.length)];
    const randomBed = beds[Math.floor(Math.random() * beds.length)];
    const jitterX = (Math.random() - 0.5) * 2.5;
    const jitterZ = (Math.random() - 0.5) * 2.5;

    const worldX = WORLD_LOCATIONS.KEBUN_WARGA.x + randomBed.relX + jitterX;
    const worldZ = WORLD_LOCATIONS.KEBUN_WARGA.z + randomBed.relZ + jitterZ;
    const pestId = `pest-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const pestName = names[randomType];

    const mesh = this.create3DPestGroup(randomType, pestName);
    mesh.position.set(worldX, randomBed.baseY, worldZ);
    this.scene.add(mesh);

    const pest: GardenPest = {
      id: pestId,
      name: pestName,
      type: randomType,
      x: worldX,
      y: randomBed.baseY,
      z: worldZ,
      mesh,
      plantName: randomBed.plantName,
      isCleared: false,
      baseY: randomBed.baseY,
      animOffset: Math.random() * Math.PI * 2,
      speed: 1.0 + Math.random() * 0.5,
    };

    this.gardenPests.set(pestId, pest);
  }

  // Get active pests list
  public getPests(): GardenPest[] {
    return Array.from(this.gardenPests.values()).filter((p) => !p.isCleared);
  }

  // Find nearest pest to player
  public getNearestPest(playerPos: THREE.Vector3, maxDist: number = 7.5): GardenPest | null {
    let nearest: GardenPest | null = null;
    let minDist = maxDist;

    for (const pest of this.gardenPests.values()) {
      if (pest.isCleared) continue;
      const dist = Math.hypot(playerPos.x - pest.x, playerPos.z - pest.z);
      if (dist < minDist) {
        minDist = dist;
        nearest = pest;
      }
    }
    return nearest;
  }

  // Clear pest when player interacts with smooth visual arc animation
  public clearPest(pestId: string): boolean {
    const pest = this.gardenPests.get(pestId);
    if (!pest || pest.isCleared) return false;

    pest.isCleared = true;
    this.gardenPests.delete(pestId);
    this.pestsClearedTotal++;

    if (this.onPestCleared) {
      this.onPestCleared(pest, this.pestsClearedTotal);
    }

    if (pest.mesh) {
      const mesh = pest.mesh;
      const startPos = mesh.position.clone();
      this.activePickupAnimations.push({
        mesh,
        startPos,
        progress: 0,
        duration: 0.38,
        onComplete: () => {
          if (mesh.parent) {
            mesh.parent.remove(mesh);
          } else {
            this.scene.remove(mesh);
          }
        },
      });
      this.spawnWaterRipple(startPos.x, startPos.y, startPos.z, 1.8, 1.6, 0.85);
    }

    // Schedule respawn after 14s
    setTimeout(() => {
      this.spawnRandomGardenPest();
    }, 14000);

    return true;
  }

  // Smooth arc pickup animation for trash and sapu-sapu before removal
  public animatePickupMesh(meshId: string, worldPos: THREE.Vector3, onComplete?: () => void) {
    let mesh: THREE.Object3D | undefined = this.trashMeshes.get(meshId);
    if (mesh) {
      this.trashMeshes.delete(meshId);
    } else {
      mesh = this.sapuSapuMeshes.get(meshId);
      if (mesh) {
        this.sapuSapuMeshes.delete(meshId);
      }
    }

    if (mesh) {
      const startPos = mesh.position.clone();
      this.activePickupAnimations.push({
        mesh,
        startPos,
        progress: 0,
        duration: 0.38,
        onComplete: () => {
          if (mesh.parent) {
            mesh.parent.remove(mesh);
          } else {
            this.scene.remove(mesh);
          }
          if (onComplete) onComplete();
        },
      });
      this.spawnWaterRipple(worldPos.x, worldPos.y, worldPos.z, 2.2, 2.0, 0.9);
    } else {
      if (onComplete) onComplete();
    }
  }

  // === MASJID AL-BAROKAH & TEMPAT WUDHU (GAYA TRADISIONAL NUSANTARA DENGAN DETAIL KAYA) ===
  // Mengembalikan gaya masjid/mushola tradisional khas nusantara namun dengan detail arsitektur yang dirubah jauh lebih kaya, presisi, dan autentik.
  private buildMusholaAndWudhu() {
    const musholaGroup = new THREE.Group();

    // Reset wudhu interactive arrays
    this.wudhuWaterStreams = [];
    this.wudhuHandles = [];

    // --- MATERIAL PALETTE MASJID TRADISIONAL NUSANTARA ---
    const teakWoodMat = new THREE.MeshStandardMaterial({
      color: 0x4A2511, // Kayu jati tua pelitur hangat
      roughness: 0.65,
    });
    const carvedTeakMat = new THREE.MeshStandardMaterial({
      color: 0x5C2E16, // Kayu jati ukir
      roughness: 0.55,
    });
    const stonePlinthMat = new THREE.MeshStandardMaterial({
      color: 0x475569, // Pondasi batu andesit abu-abu kokoh
      roughness: 0.88,
    });
    const whitePlasterMat = new THREE.MeshStandardMaterial({
      color: 0xFFFDF7, // Dinding bata plesteran putih gading bersih
      roughness: 0.85,
    });
    const emeraldGreenMat = new THREE.MeshStandardMaterial({
      color: 0x15803D, // Hijau zamrud khas kubah & ornamen masjid nusantara
      roughness: 0.45,
    });
    const greenTileMat = new THREE.MeshStandardMaterial({
      color: 0x166534, // Genteng keramik glasir hijau lumut mengkilap
      roughness: 0.35,
      metalness: 0.15,
    });
    const goldOrnamentMat = new THREE.MeshStandardMaterial({
      color: 0xFACC15, // Emas berkilau untuk mustaka, bulan sabit, kaligrafi
      metalness: 0.75,
      roughness: 0.22,
    });
    const brassMetalMat = new THREE.MeshStandardMaterial({
      color: 0xD97706, // Logam kuningan paku payung & simpai bedug
      metalness: 0.85,
      roughness: 0.3,
    });
    const marbleFloorMat = new THREE.MeshStandardMaterial({
      color: 0xFAFAFA, // Lantai keramik porselen putih mengkilap
      roughness: 0.3,
    });
    const darkTileMat = new THREE.MeshStandardMaterial({
      color: 0x334155, // Keramik antiselip abu-abu tua untuk tempat wudhu
      roughness: 0.85,
    });
    const cowhideMat = new THREE.MeshStandardMaterial({
      color: 0xF5DEB3, // Kulit sapi tebal membran bedug
      roughness: 0.8,
    });

    // 1. Pelataran Halaman Masjid (Desain Baru: Batu Alam & Taman Rapi)
    const stoneTileMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
    const courtyard = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), stoneTileMat);
    courtyard.rotation.x = -Math.PI / 2;
    courtyard.position.set(-39.5, 0.015, 0);
    courtyard.receiveShadow = true;
    musholaGroup.add(courtyard);

    // Decorative Garden Borders & Flower Beds in Courtyard
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const flowerSoilMat = new THREE.MeshStandardMaterial({ color: 0x3F2305, roughness: 0.9 });
    const flowerColors = [0xEC4899, 0xF59E0B, 0x8B5CF6, 0x3B82F6, 0xF43F5E];

    const addFlowerBed = (bx: number, bz: number, bw: number, bd: number) => {
      const bedBox = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.16, bd), borderMat);
      bedBox.position.set(bx, 0.08, bz);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.2, 0.18, bd - 0.2), flowerSoilMat);
      soil.position.set(bx, 0.09, bz);
      musholaGroup.add(bedBox, soil);

      for (let fx = bx - bw / 3; fx <= bx + bw / 3; fx += 0.6) {
        for (let fz = bz - bd / 3; fz <= bz + bd / 3; fz += 0.6) {
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6), new THREE.MeshStandardMaterial({ color: 0x16A34A }));
          stem.position.set(fx, 0.2, fz);
          const bloom = new THREE.Mesh(
            new THREE.SphereGeometry(0.09, 8, 8),
            new THREE.MeshStandardMaterial({ color: flowerColors[Math.floor(Math.abs(fx * fz) * 10) % flowerColors.length] })
          );
          bloom.position.set(fx, 0.32, fz);
          musholaGroup.add(stem, bloom);
        }
      }
    };

    addFlowerBed(-34.5, -7.2, 2.2, 1.8);
    addFlowerBed(-34.5, 7.2, 2.2, 1.8);

    // 2. Pondasi Batu Andesit Kokoh (Raised Plinth Foundation & Tangga Masuk)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(16, 0.36, 13.5), stonePlinthMat);
    plinth.position.set(-47, 0.18, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    musholaGroup.add(plinth);

    // Anak Tangga Depan Serambi (3 Undakan Andesit Menuju Serambi)
    for (let st = 0; st < 3; st++) {
      const stepWidth = 4.8;
      const stepThick = 0.12;
      const stepMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, stepThick, stepWidth),
        stonePlinthMat
      );
      stepMesh.position.set(-38.75 - st * 0.45, 0.06 + st * stepThick, 0);
      stepMesh.castShadow = true;
      stepMesh.receiveShadow = true;
      musholaGroup.add(stepMesh);
    }

    // Lantai Serambi Depan (Teras Luar)
    const serambiFloor = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.04, 12.0), marbleFloorMat);
    serambiFloor.position.set(-42.0, 0.38, 0);
    serambiFloor.receiveShadow = true;
    musholaGroup.add(serambiFloor);

    // Lantai Ruang Sholat Utama
    const mainFloor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.04, 12.0), marbleFloorMat);
    mainFloor.position.set(-49.2, 0.38, 0);
    mainFloor.receiveShadow = true;
    musholaGroup.add(mainFloor);

    // 3. Dinding Utama Masjid dengan Detail Lis Hijau Zamrud & Ventilasi Roster
    const WALL_H = 4.2;
    const wallY = 0.38 + WALL_H / 2;

    // Dinding Barat (Kiblat): x = -54.4, z dari -5.8 s/d 5.8
    const wallWestLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, WALL_H, 4.4), whitePlasterMat);
    wallWestLeft.position.set(-54.4, wallY, -3.6);
    wallWestLeft.castShadow = true;
    wallWestLeft.receiveShadow = true;

    const wallWestRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, WALL_H, 4.4), whitePlasterMat);
    wallWestRight.position.set(-54.4, wallY, 3.6);
    wallWestRight.castShadow = true;
    wallWestRight.receiveShadow = true;

    const wallWestTop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, 3.2), whitePlasterMat);
    wallWestTop.position.set(-54.4, 0.38 + WALL_H - 0.6, 0);

    // Dinding Utara: z = -5.8, x dari -54.4 s/d -44.0
    const wallNorth = new THREE.Mesh(new THREE.BoxGeometry(10.4, WALL_H, 0.4), whitePlasterMat);
    wallNorth.position.set(-49.2, wallY, -5.8);
    wallNorth.castShadow = true;
    wallNorth.receiveShadow = true;

    // Dinding Selatan: z = 5.8, x dari -54.4 s/d -44.0
    const wallSouth = new THREE.Mesh(new THREE.BoxGeometry(10.4, WALL_H, 0.4), whitePlasterMat);
    wallSouth.position.set(-49.2, wallY, 5.8);
    wallSouth.castShadow = true;
    wallSouth.receiveShadow = true;

    // Dinding Timur Depan (Sisi Kiri dan Kanan Pintu Utama)
    const wallEastLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, WALL_H, 4.2), whitePlasterMat);
    wallEastLeft.position.set(-44.0, wallY, -3.7);
    wallEastLeft.castShadow = true;
    wallEastLeft.receiveShadow = true;

    const wallEastRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, WALL_H, 4.2), whitePlasterMat);
    wallEastRight.position.set(-44.0, wallY, 3.7);
    wallEastRight.castShadow = true;
    wallEastRight.receiveShadow = true;

    const wallEastTop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 3.4), whitePlasterMat);
    wallEastTop.position.set(-44.0, 0.38 + WALL_H - 0.5, 0);

    musholaGroup.add(
      wallWestLeft, wallWestRight, wallWestTop,
      wallNorth, wallSouth,
      wallEastLeft, wallEastRight, wallEastTop
    );

    // Ventilasi Roster Angin Geometris Islami (Islamic Jali Lattice) di Dinding Samping
    const rosterMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.6 });
    for (let side = -1; side <= 1; side += 2) {
      const zPos = side * 5.8;
      for (let rx = -52.0; rx <= -46.5; rx += 1.8) {
        // Bingkai roster
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.45), teakWoodMat);
        frame.position.set(rx, 2.9, zPos);
        // Kisi-kisi silang roster
        const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.48), rosterMat);
        cross1.rotation.z = Math.PI / 4;
        cross1.position.set(rx, 2.9, zPos);
        const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.48), rosterMat);
        cross2.rotation.z = -Math.PI / 4;
        cross2.position.set(rx, 2.9, zPos);
        musholaGroup.add(frame, cross1, cross2);
      }
    }



    // 4. Pilar Tiang Soko Guru Kayu Jati Serambi & Balok Balustrade
    // 4 Tiang soko guru utama di teras serambi depan
    const sokoPositions = [
      { x: -40.4, z: -4.8 },
      { x: -40.4, z: -1.6 },
      { x: -40.4, z: 1.6 },
      { x: -40.4, z: 4.8 },
    ];
    sokoPositions.forEach((pos) => {
      // Umpak batu andesit di dasar tiang
      const umpak = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.55), stonePlinthMat);
      umpak.position.set(pos.x, 0.52, pos.z);
      umpak.castShadow = true;

      // Tiang kayu jati kokoh
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.6, 0.36), teakWoodMat);
      pillar.position.set(pos.x, 2.4, pos.z);
      pillar.castShadow = true;

      // Mahkota ornamen emas di atas tiang
      const capital = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.48), goldOrnamentMat);
      capital.position.set(pos.x, 4.15, pos.z);

      musholaGroup.add(umpak, pillar, capital);
    });

    // Balok Penyangga Atap Serambi (Wooden Eaves Architrave Beams)
    const serambiBeam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 11.2), teakWoodMat);
    serambiBeam.position.set(-40.4, 4.25, 0);
    serambiBeam.castShadow = true;
    musholaGroup.add(serambiBeam);

    // 5. ATAP TUMPANG 3-TINGKAT TRADISIONAL NUSANTARA (TAJUG TUMPANG MASJID)
    // Tingkat 1: Atap dasar besar menaungi ruang sholat dan serambi
    const roofTingkat1 = new THREE.Mesh(
      new THREE.ConeGeometry(9.6, 2.6, 4), // 4 sisi limas piramida nusantara
      greenTileMat
    );
    roofTingkat1.rotation.y = Math.PI / 4;
    roofTingkat1.position.set(-47.0, 5.6, 0);
    roofTingkat1.castShadow = true;
    roofTingkat1.receiveShadow = true;

    // Lisplang papan kayu ukir di sekeliling tepi atap tingkat 1
    const lisplangTingkat1 = new THREE.Mesh(
      new THREE.BoxGeometry(13.8, 0.15, 13.8),
      teakWoodMat
    );
    lisplangTingkat1.position.set(-47.0, 4.35, 0);

    // Celah Ventilasi Kayu & Roster antara Tingkat 1 dan Tingkat 2
    const midWallPedestal = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.8, 6.4),
      whitePlasterMat
    );
    midWallPedestal.position.set(-47.0, 6.4, 0);
    const midRosterBelt = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 0.35, 6.5),
      emeraldGreenMat
    );
    midRosterBelt.position.set(-47.0, 6.4, 0);

    // Tingkat 2: Atap tumpang tingkat tengah
    const roofTingkat2 = new THREE.Mesh(
      new THREE.ConeGeometry(5.8, 2.2, 4),
      greenTileMat
    );
    roofTingkat2.rotation.y = Math.PI / 4;
    roofTingkat2.position.set(-47.0, 7.6, 0);
    roofTingkat2.castShadow = true;

    // Celah antara Tingkat 2 dan Tingkat 3
    const topPedestal = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.6, 3.6),
      teakWoodMat
    );
    topPedestal.position.set(-47.0, 8.4, 0);

    // Tingkat 3: Atap tajug puncak runcing nusantara
    const roofTingkat3 = new THREE.Mesh(
      new THREE.ConeGeometry(3.2, 1.8, 4),
      greenTileMat
    );
    roofTingkat3.rotation.y = Math.PI / 4;
    roofTingkat3.position.set(-47.0, 9.4, 0);
    roofTingkat3.castShadow = true;

    // 6. Puncak Mustaka Teratai Emas & Lambang Bulan Sabit Bintang (Golden Mustaka Tajug)
    const lotusBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 1.1, 0.5, 8),
      goldOrnamentMat
    );
    lotusBase.position.set(-47.0, 10.3, 0);

    const mustakaSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 16, 12),
      goldOrnamentMat
    );
    mustakaSphere.position.set(-47.0, 10.85, 0);

    const mustakaSpire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.09, 1.4, 8),
      goldOrnamentMat
    );
    mustakaSpire.position.set(-47.0, 11.6, 0);

    const crescentMoon = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.05, 8, 24, Math.PI * 1.5),
      goldOrnamentMat
    );
    crescentMoon.position.set(-47.0, 12.35, 0);
    crescentMoon.rotation.y = Math.PI / 4;

    const starCenter = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12),
      goldOrnamentMat
    );
    starCenter.position.set(-47.0, 12.35, 0);

    musholaGroup.add(
      roofTingkat1, lisplangTingkat1,
      midWallPedestal, midRosterBelt, roofTingkat2,
      topPedestal, roofTingkat3,
      lotusBase, mustakaSphere, mustakaSpire, crescentMoon, starCenter
    );

    // 7. BEDUG RAKSASA KYAI AL-BAROKAH & KENTONGAN TRADISIONAL DI SERAMBI KANAN
    // Terletak di serambi teras samping kanan (x: -42.2, z: 4.2)
    const bedugGroup = new THREE.Group();
    bedugGroup.position.set(-42.2, 0.38, 4.2);

    // Tiang gantungan kayu jati pelitur melengkung (A-Frame Stand)
    for (const sx of [-0.9, 0.9]) {
      const standLeftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.12), teakWoodMat);
      standLeftLeg.position.set(sx, 0.95, -0.6);
      standLeftLeg.rotation.x = 0.15;

      const standRightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.12), teakWoodMat);
      standRightLeg.position.set(sx, 0.95, 0.6);
      standRightLeg.rotation.x = -0.15;

      const standCrossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.1), teakWoodMat);
      standCrossBeam.position.set(sx, 0.5, 0);

      bedugGroup.add(standLeftLeg, standRightLeg, standCrossBeam);
    }

    // Balok gantungan atas (Top Ridge Beam)
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.14), teakWoodMat);
    topBar.position.set(0, 1.85, 0);
    bedugGroup.add(topBar);

    // Tabung Kayu Bedug Berbentuk Gentong Cembung (Barrel Body)
    const bedugBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 1.35, 20),
      carvedTeakMat
    );
    bedugBarrel.rotation.z = Math.PI / 2;
    bedugBarrel.position.set(0, 1.25, 0);
    bedugBarrel.castShadow = true;
    bedugGroup.add(bedugBarrel);

    // Membran Kulit Sapi Putih di Muka Depan & Belakang
    for (const bx of [-0.68, 0.68]) {
      const head = new THREE.Mesh(new THREE.CircleGeometry(0.67, 20), cowhideMat);
      head.rotation.y = bx > 0 ? Math.PI / 2 : -Math.PI / 2;
      head.position.set(bx, 1.25, 0);

      // Simpai Ring Kuningan Pengikat Membran
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.035, 8, 20), brassMetalMat);
      hoop.rotation.y = Math.PI / 2;
      hoop.position.set(bx, 1.25, 0);

      bedugGroup.add(head, hoop);

      // Paku Payung Kuningan (Brass Studs) di sekeliling kulit
      for (let st = 0; st < 12; st++) {
        const angle = (st / 12) * Math.PI * 2;
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), goldOrnamentMat);
        stud.position.set(bx + (bx > 0 ? 0.01 : -0.01), 1.25 + Math.sin(angle) * 0.6, Math.cos(angle) * 0.6);
        bedugGroup.add(stud);
      }
    }

    // Tali Gantungan Bedug ke Balok Atas
    for (const rx of [-0.4, 0.4]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6), brassMetalMat);
      rope.position.set(rx, 1.55, 0);
      bedugGroup.add(rope);
    }

    // Pemukul Bedug (Tabuh Kayu berujung kain tebal)
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6), teakWoodMat);
    stick.position.set(0.78, 1.15, 0.2);
    stick.rotation.z = -Math.PI / 6;
    const stickHead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), cowhideMat);
    stickHead.position.set(0.66, 1.35, 0.2);
    bedugGroup.add(stick, stickHead);

    // Kentongan Kayu Jati Tradisional di Samping Bedug
    const kentongan = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.75, 10), teakWoodMat);
    kentongan.position.set(-0.85, 1.15, -0.6);
    // Celah rongga suara kentongan
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), whitePlasterMat);
    slit.position.set(-0.76, 1.15, -0.6);
    bedugGroup.add(kentongan, slit);

    musholaGroup.add(bedugGroup);

    // 8. RAK SANDAL KAYU JATI & DERETAN SANDAL JEPIT / BAKIAK SERAMBI
    // Rak Kiri (x: -42.2, z: -3.8) & Rak Kanan (x: -42.2, z: 3.8)
    for (const rz of [-3.8, 3.8]) {
      const rackGroup = new THREE.Group();
      rackGroup.position.set(-42.2, 0.38, rz);

      // Rangka Rak Kayu 2 Tingkat
      const rackFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.06), teakWoodMat);
      rackFrameL.position.set(0, 0.425, -0.7);
      const rackFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.06), teakWoodMat);
      rackFrameR.position.set(0, 0.425, 0.7);

      const shelf1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 1.35), teakWoodMat);
      shelf1.position.set(0, 0.22, 0);
      const shelf2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 1.35), teakWoodMat);
      shelf2.position.set(0, 0.55, 0);

      rackGroup.add(rackFrameL, rackFrameR, shelf1, shelf2);

      // Sandal jepit & bakiak kayu di rak
      const slipperColors = [0x15803D, 0x0284C7, 0xDC2626, 0x4B5563];
      for (let s = 0; s < 3; s++) {
        const sMat = new THREE.MeshStandardMaterial({ color: slipperColors[s % slipperColors.length] });
        const flip1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.1), sMat);
        flip1.position.set(0, 0.25, -0.4 + s * 0.4);
        const flip2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.1), sMat);
        flip2.position.set(0, 0.25, -0.27 + s * 0.4);
        rackGroup.add(flip1, flip2);
      }

      musholaGroup.add(rackGroup);
    }

    // Bangku Panjang Kayu Jati di Serambi Depan Kiri
    const benchGroup = new THREE.Group();
    benchGroup.position.set(-41.5, 0.38, -4.8);
    const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 1.8), teakWoodMat);
    benchSeat.position.y = 0.45;
    const benchLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.45, 0.08), teakWoodMat);
    benchLeg1.position.set(0, 0.225, -0.75);
    const benchLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.45, 0.08), teakWoodMat);
    benchLeg2.position.set(0, 0.225, 0.75);
    const benchBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 1.8), teakWoodMat);
    benchBack.position.set(-0.22, 0.72, 0);
    benchGroup.add(benchSeat, benchLeg1, benchLeg2, benchBack);
    musholaGroup.add(benchGroup);

    // 9. PAPAN NAMA MASJID TRADISIONAL BERUKIR KAYU JATI & HIJAU EMAS
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 160;
    const sctx = signCanvas.getContext('2d')!;
    // Latar hijau zamrud berbingkai emas
    sctx.fillStyle = '#064E3B';
    sctx.fillRect(0, 0, 512, 160);
    sctx.strokeStyle = '#FACC15';
    sctx.lineWidth = 8;
    sctx.strokeRect(10, 10, 492, 140);
    sctx.lineWidth = 2;
    sctx.strokeRect(18, 18, 476, 124);
    // Teks Bismillah
    sctx.fillStyle = '#FEF08A';
    sctx.font = 'bold 22px serif';
    sctx.textAlign = 'center';
    sctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 256, 46);
    // Teks Nama Masjid
    sctx.fillStyle = '#FFFFFF';
    sctx.font = 'bold 38px sans-serif';
    sctx.fillText('MASJID AL-BAROKAH', 256, 94);
    // Subteks Deskripsi
    sctx.fillStyle = '#A7F3D0';
    sctx.font = 'italic bold 20px sans-serif';
    sctx.fillText('Pusat Ibadah & Kerukunan Warga Desa', 256, 130);

    const signTex = new THREE.CanvasTexture(signCanvas);
    const masjidSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.1, 3.6),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
    );
    masjidSign.position.set(-43.8, 3.9, 0);

    // Bingkai kayu jati di sekeliling papan nama
    const signFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 3.8), teakWoodMat);
    signFrameTop.position.set(-43.8, 4.5, 0);
    const signFrameBottom = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 3.8), teakWoodMat);
    signFrameBottom.position.set(-43.8, 3.3, 0);
    musholaGroup.add(masjidSign, signFrameTop, signFrameBottom);

    // 10. INTERIOR RUANG SHOLAT: MIHRAB, MIMBAR, SAJADAH, LEMARI, REHAL & JADWAL SHOLAT
    // A. Relung Mihrab Arah Kiblat (Dinding Barat di x: -54.0, z: 0)
    const mihrabAlcove = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.4, 2.6), emeraldGreenMat);
    mihrabAlcove.position.set(-54.0, 2.08, 0);
    const mihrabBorder = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 2.9), goldOrnamentMat);
    mihrabBorder.position.set(-53.3, 2.08, 0);
    // Kaligrafi di atas mihrab
    const mihrabCallig = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.5, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.3 })
    );
    mihrabCallig.position.set(-53.2, 3.7, 0);
    musholaGroup.add(mihrabAlcove, mihrabBorder, mihrabCallig);

    // B. Mimbar Khutbah Kayu Jati Ukir Jepara (x: -53.0, z: -1.0)
    const mimbarGroup = new THREE.Group();
    mimbarGroup.position.set(-53.0, 0.38, -1.0);
    // Tangga mimbar 3 undakan
    for (let st = 0; st < 3; st++) {
      const ms = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.7), teakWoodMat);
      ms.position.set(st * 0.28, st * 0.15 + 0.075, 0);
      mimbarGroup.add(ms);
    }
    // Dudukan imam / khatib
    const mimbarSeat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 0.75), carvedTeakMat);
    mimbarSeat.position.set(-0.2, 0.45, 0);
    // Sandaran punggung ukir bermahkota kubah
    const mimbarBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.75), carvedTeakMat);
    mimbarBack.position.set(-0.55, 0.9, 0);
    const mimbarCrown = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.3, 6), goldOrnamentMat);
    mimbarCrown.position.set(-0.55, 1.65, 0);
    // Tiang mikrofon imam
    const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 6), brassMetalMat);
    micPole.position.set(0.1, 0.85, 0.25);
    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), stonePlinthMat);
    micHead.position.set(0.08, 1.3, 0.25);
    mimbarGroup.add(mimbarSeat, mimbarBack, mimbarCrown, micPole, micHead);
    musholaGroup.add(mimbarGroup);

    // C. Sajadah Imam Khusus di Posisi SAJADAH_IMAM (-52.5, 0)
    const imamCarpet = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x065F46, roughness: 0.75 })
    );
    imamCarpet.rotation.x = -Math.PI / 2;
    imamCarpet.position.set(-52.5, 0.405, 0);
    imamCarpet.receiveShadow = true;
    // Border rumbai sajadah imam
    const imamBorder = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.58, 4),
      goldOrnamentMat
    );
    imamBorder.rotation.x = -Math.PI / 2;
    imamBorder.rotation.z = Math.PI / 4;
    imamBorder.position.set(-52.5, 0.41, 0);
    musholaGroup.add(imamCarpet, imamBorder);

    // D. Saf Sajadah Berjamaah (3 Baris Hijau Zamrud Tebal dengan Garis Saf Emas)
    for (let row = 0; row < 3; row++) {
      const rx = -50.4 + row * 2.1;
      const safCarpet = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.02, 10.4),
        new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.82 })
      );
      safCarpet.position.set(rx, 0.405, 0);
      safCarpet.receiveShadow = true;

      // Garis Saf Rajut Benang Emas (Kiblat Line)
      const safGoldLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.025, 10.4),
        goldOrnamentMat
      );
      safGoldLine.position.set(rx - 0.7, 0.41, 0);

      musholaGroup.add(safCarpet, safGoldLine);
    }

    // E. Lemari Mushola Kayu Jati Kaca di Posisi LEMARI_MUSHOLA (-44.8, 3.5)
    // Sesuai trigger gameplay: Mengambil/mengembalikan Al-Qur'an & Kain Sarung
    const lemariGroup = new THREE.Group();
    lemariGroup.position.set(-44.8, 0.38, 3.5);

    // Bodi Lemari Kayu Jati
    const lemariBody = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.1, 1.6), teakWoodMat);
    lemariBody.position.y = 1.05;
    lemariBody.castShadow = true;

    // Pintu Kaca Bening
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xE0F2FE,
      transparent: true,
      opacity: 0.4,
      roughness: 0.1,
    });
    const lemariGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.6, 1.4), glassMat);
    lemariGlass.position.set(0.38, 1.15, 0);

    // Rak Bagian Dalam dengan Tumpukan Mushaf Al-Qur'an & Sarung
    const quranGreenMat = new THREE.MeshStandardMaterial({ color: 0x065F46, roughness: 0.5 });
    for (let q = -0.5; q <= 0.5; q += 0.22) {
      // Buku Al-Qur'an berdiri
      const quranBook = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.35, 0.08), quranGreenMat);
      quranBook.position.set(0.1, 1.35, q);
      const goldSpine = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.35, 0.08), goldOrnamentMat);
      goldSpine.position.set(0.23, 1.35, q);
      lemariGroup.add(quranBook, goldSpine);
    }
    // Tumpukan kain sarung lipat di rak bawah
    const sarungColors = [0x1E3A8A, 0x7F1D1D, 0x065F46];
    for (let s = 0; s < 3; s++) {
      const sCloth = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.1, 0.38),
        new THREE.MeshStandardMaterial({ color: sarungColors[s] })
      );
      sCloth.position.set(0.1, 0.65 + s * 0.11, -0.2);
      lemariGroup.add(sCloth);
    }
    lemariGroup.add(lemariBody, lemariGlass);
    musholaGroup.add(lemariGroup);

    // F. Meja Rehal Lipat Mengaji Kayu (X-Stand Rehal)
    for (const rpos of [-47.0, -49.5, -52.0]) {
      const rehalGroup = new THREE.Group();
      rehalGroup.position.set(rpos, 0.38, 4.5);
      const rehalL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.32), carvedTeakMat);
      rehalL.position.set(0, 0.18, -0.08);
      rehalL.rotation.x = Math.PI / 6;
      const rehalR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.32), carvedTeakMat);
      rehalR.position.set(0, 0.18, 0.08);
      rehalR.rotation.x = -Math.PI / 6;

      // Al-Qur'an terbuka di atas rehal
      const openQuranL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.15), whitePlasterMat);
      openQuranL.position.set(0, 0.22, -0.06);
      openQuranL.rotation.x = Math.PI / 6;
      const openQuranR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.15), whitePlasterMat);
      openQuranR.position.set(0, 0.22, 0.06);
      openQuranR.rotation.x = -Math.PI / 6;

      rehalGroup.add(rehalL, rehalR, openQuranL, openQuranR);
      musholaGroup.add(rehalGroup);
    }

    // G. Jam Dinding Digital / Jadwal Sholat LED di Dinding Mihrab
    const ledCanvas = document.createElement('canvas');
    ledCanvas.width = 256;
    ledCanvas.height = 128;
    const lctx = ledCanvas.getContext('2d')!;
    lctx.fillStyle = '#0F172A';
    lctx.fillRect(0, 0, 256, 128);
    lctx.strokeStyle = '#22C55E';
    lctx.lineWidth = 4;
    lctx.strokeRect(4, 4, 248, 120);
    lctx.fillStyle = '#4ADE80';
    lctx.font = 'bold 32px monospace';
    lctx.textAlign = 'center';
    lctx.fillText('18:05:22', 128, 48);
    lctx.fillStyle = '#FEF08A';
    lctx.font = 'bold 15px sans-serif';
    lctx.fillText('SUBUH 04:32 • DZUHUR 11:58', 128, 80);
    lctx.fillText('ASHAR 15:14 • MAGHRIB 17:58', 128, 108);
    const ledTex = new THREE.CanvasTexture(ledCanvas);
    const prayerClock = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.7, 1.4),
      new THREE.MeshStandardMaterial({ map: ledTex, roughness: 0.2 })
    );
    prayerClock.position.set(-54.1, 3.2, 2.0);
    musholaGroup.add(prayerClock);

    // 11. TEMPAT WUDHU DENGAN DETAIL KAYA, AUTENTIK & INTERAKTIF (Posisi -44.5, -8.8)
    const wudhuGroup = new THREE.Group();
    wudhuGroup.position.set(-44.5, 0, -8.8);

    // Lantai Keramik Antiselip Abu-abu Tua & Raised Curb
    const wFloor = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 6.4), darkTileMat);
    wFloor.position.y = 0.11;
    wFloor.receiveShadow = true;
    wudhuGroup.add(wFloor);

    // Parit Saluran Pembuangan Air Berjeruji Logam di Depan Keran
    const drainGrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.04, 5.6),
      new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.8, roughness: 0.3 })
    );
    drainGrate.position.set(-0.35, 0.23, 0);
    wudhuGroup.add(drainGrate);

    // Dinding Keramik Tempat Wudhu (White Tile Wall with Green Ceramic Border)
    const wWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 6.2), whitePlasterMat);
    wWallBack.position.set(-1.6, 1.2, 0);
    wWallBack.castShadow = true;
    const wWallTrim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 6.2), emeraldGreenMat);
    wWallTrim.position.set(-1.6, 2.25, 0);

    // Sekat Dinding Samping Privasi Wudhu
    const wWallSideN = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 0.25), whitePlasterMat);
    wWallSideN.position.set(-0.8, 1.1, -3.1);
    const wWallSideS = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 0.25), whitePlasterMat);
    wWallSideS.position.set(-0.8, 1.1, 3.1);
    wudhuGroup.add(wWallBack, wWallTrim, wWallSideN, wWallSideS);

    // Atap Kanopi Kayu Peneduh Tempat Wudhu
    const wudhuRoof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.4, 4), greenTileMat);
    wudhuRoof.rotation.y = Math.PI / 4;
    wudhuRoof.position.set(-0.5, 3.0, 0);
    wudhuRoof.castShadow = true;
    wudhuGroup.add(wudhuRoof);

    // 4 Keran Air Logam Stainless/Kuningan Bersebelahan Lengkap dengan Handle & Aliran Air
    const tapMetalMat = new THREE.MeshStandardMaterial({
      color: 0xE2E8F0,
      metalness: 0.9,
      roughness: 0.2,
    });
    const tapWaterMat = new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      transparent: true,
      opacity: 0.7,
      roughness: 0.1,
    });

    const tapZCoords = [-1.8, -0.6, 0.6, 1.8];
    tapZCoords.forEach((tz) => {
      // Dudukan Keran Batu Keramik (Wudhu Stool / Bench)
      const stool = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.38, 0.5), whitePlasterMat);
      stool.position.set(0.4, 0.35, tz);
      stool.castShadow = true;
      wudhuGroup.add(stool);

      // Pipa Keran dari Dinding
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), tapMetalMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(-1.3, 1.05, tz);

      // Ujung Mulut Keran Menunduk (Nozzle)
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 8), tapMetalMat);
      nozzle.position.set(-1.1, 0.97, tz);

      // Gagang Putaran Keran (Cross Handle) - didaftarkan ke this.wudhuHandles
      const handleGroup = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), brassMetalMat);
      handleGroup.position.set(-1.1, 1.12, tz);
      this.wudhuHandles.push(handleGroup);

      // Pancuran Aliran Air Wudhu (Water Stream) - didaftarkan ke this.wudhuWaterStreams
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.72, 8), tapWaterMat);
      stream.position.set(-1.1, 0.58, tz);
      stream.visible = false; // Awalnya mati, aktif saat berwudhu!
      this.wudhuWaterStreams.push(stream);

      wudhuGroup.add(pipe, nozzle, handleGroup, stream);
    });

    // Padasan / Gentong Batu Wudhu Tradisional dengan Gayung Kayu
    const gentong = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.35, 0.9, 14),
      stonePlinthMat
    );
    gentong.position.set(1.4, 0.55, -2.2);
    gentong.castShadow = true;
    const gayung = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 8), teakWoodMat);
    gayung.rotation.x = Math.PI / 3;
    gayung.position.set(1.4, 1.08, -2.2);
    wudhuGroup.add(gentong, gayung);

    musholaGroup.add(wudhuGroup);

    // 12. LAMPU GANTUNG ANTIK, LAMPU SERAMBI & LAMPU TAMAN (HANYA MENYALA SAAT MALAM)
    // Sesuai aturan: Lampu hanya menyala pada malam hari via this.registerNightLamp
    const lampGlassMat = new THREE.MeshStandardMaterial({
      color: 0xFEF08A,
      emissive: 0xF59E0B,
      emissiveIntensity: 0,
      roughness: 0.3,
    });

    // A. Lampu Robyong Antik Gantung di Serambi Depan
    const serambiLampGroup = new THREE.Group();
    serambiLampGroup.position.set(-41.8, 3.8, 0);
    const lanternFixture = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 0.35), teakWoodMat);
    const lanternBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), lampGlassMat);
    lanternFixture.add(lanternBulb);
    serambiLampGroup.add(lanternFixture);
    musholaGroup.add(serambiLampGroup);

    this.registerNightLamp({
      x: -41.8,
      y: 3.5,
      z: 0,
      color: 0xF59E0B,
      distance: 9,
      decay: 1.5,
      mesh: lanternBulb,
      nightPointIntensity: 1.8,
      nightEmissiveIntensity: 1.4,
    });

    // B. Lampu Gantung Utama di Tengah Ruang Sholat
    const mainChandelierBulb = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), lampGlassMat);
    mainChandelierBulb.position.set(-49.2, 4.4, 0);
    musholaGroup.add(mainChandelierBulb);

    this.registerNightLamp({
      x: -49.2,
      y: 4.2,
      z: 0,
      color: 0xFDE68A,
      distance: 14,
      decay: 1.5,
      mesh: mainChandelierBulb,
      nightPointIntensity: 2.2,
      nightEmissiveIntensity: 1.5,
    });

    // C. Lampu Sorot Papan Nama Masjid
    const signLightBulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), lampGlassMat);
    signLightBulb.position.set(-43.4, 4.5, 0);
    musholaGroup.add(signLightBulb);

    this.registerNightLamp({
      x: -43.4,
      y: 4.5,
      z: 0,
      color: 0xFEF08A,
      distance: 8,
      decay: 1.4,
      mesh: signLightBulb,
      nightPointIntensity: 2.0,
      nightEmissiveIntensity: 1.6,
    });

    // D. Lampu Lentera Halaman Mushola (4 Penjuru Halaman)
    const lanternCoords = [
      { x: -38.0, z: -5.0 },
      { x: -38.0, z: 5.0 },
      { x: -54.0, z: -11.0 },
      { x: -54.0, z: 11.0 },
    ];
    lanternCoords.forEach((lc) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 8), teakWoodMat);
      pole.position.set(lc.x, 1.4, lc.z);
      pole.castShadow = true;

      const lanternHead = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), brassMetalMat);
      lanternHead.position.set(lc.x, 2.9, lc.z);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), lampGlassMat);
      bulb.position.set(lc.x, 2.9, lc.z);

      this.registerNightLamp({
        x: lc.x,
        y: 2.8,
        z: lc.z,
        color: 0xF59E0B,
        distance: 7,
        decay: 1.5,
        mesh: bulb,
        nightPointIntensity: 1.5,
        nightEmissiveIntensity: 1.3,
      });

      musholaGroup.add(pole, lanternHead, bulb);
    });

    // 13. LANSEKAP ASRI: POHON PALEM KURMA REALISTIS, POT PUCUK MERAH & RUMPUT HALAMAN
    // 2 Pohon Palem Kurma Rindang di Depan Halaman (-37.5, -9.5) dan (-37.5, 9.5) dengan tinggi bervariasi
    musholaGroup.add(this.buildRealisticPalmTreeGroup(-37.5, -9.5, 0.94, true));
    musholaGroup.add(this.buildRealisticPalmTreeGroup(-37.5, 9.5, 1.14, true));

    // Pot Tanaman Pucuk Merah (Syzygium paniculatum) di Kiri & Kanan Tangga Serambi
    for (const pz of [-3.2, 3.2]) {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.22, 0.48, 10),
        new THREE.MeshStandardMaterial({ color: 0xB45309, roughness: 0.85 })
      );
      pot.position.set(-40.2, 0.24, pz);
      pot.castShadow = true;

      // Daun gradasi hijau-merah
      const foliageGreen = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), emeraldGreenMat);
      foliageGreen.position.set(-40.2, 0.58, pz);
      const foliageRedTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.7 })
      );
      foliageRedTop.position.set(-40.2, 0.82, pz);

      musholaGroup.add(pot, foliageGreen, foliageRedTop);
    }

    // 14. GAPURA GERBANG HALAMAN MASJID (Bata Merah & Lis Hijau Nusantara)
    for (const gz of [-3.2, 3.2]) {
      const gatePillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 3.2, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x991B1B, roughness: 0.82 }) // Bata merah ekspos
      );
      gatePillar.position.set(-36.0, 1.6, gz);
      gatePillar.castShadow = true;

      const gateCap = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.2, 1.0),
        emeraldGreenMat
      );
      gateCap.position.set(-36.0, 3.3, gz);

      const gateDome = new THREE.Mesh(
        new THREE.ConeGeometry(0.3, 0.4, 6),
        goldOrnamentMat
      );
      gateDome.position.set(-36.0, 3.6, gz);

      musholaGroup.add(gatePillar, gateCap, gateDome);
    }

    this.scene.add(musholaGroup);
  }


  // --- HIGH PERIMETER WALLS & WATER TUNNELS (TEMBOK TINGGI KELILING & TEROWONGAN AIR DI UJUNG KIRI & KANAN SUNGAI) ---
  // User request: "buat di tembok yang tinggi mengitari seluruh tempat yang ada disini dan untuk di ujung kiri dan ujung kanan sungai buat terowongan air"
  private buildWorldPerimeterAndWaterTunnels() {
    const perimeterGroup = new THREE.Group();

    // High quality architectural stone masonry materials (Attack on Titan Wall Maria style)
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x94A3B8, // Weathered pale stone fortress blocks
      roughness: 0.88,
    });
    const wallAccentMat = new THREE.MeshStandardMaterial({
      color: 0x475569, // Heavy slate foundation, pilasters & buttresses
      roughness: 0.92,
    });
    const copingMat = new THREE.MeshStandardMaterial({
      color: 0xCBD5E1, // Light granite stone cap coping & battlements
      roughness: 0.72,
    });
    const ironGateMat = new THREE.MeshStandardMaterial({
      color: 0x0F172A, // Weathered black heavy steel iron
      metalness: 0.85,
      roughness: 0.35,
    });
    const tunnelInteriorMat = new THREE.MeshBasicMaterial({
      color: 0x020617, // Deep dark black void inside water tunnel
    });
    const hazardStripeMat = new THREE.MeshStandardMaterial({
      color: 0xFACC15, // High-vis yellow hazard stripe
      roughness: 0.4,
    });

    // Colossal Towering Wall Height (Attack on Titan Wall Maria scale)
    const WALL_HEIGHT = 22.0;
    const WALL_THICK = 2.4;

    // Helper to create straight high perimeter wall segments with battlements
    const createWallSegment = (startX: number, startZ: number, endX: number, endZ: number) => {
      const dx = endX - startX;
      const dz = endZ - startZ;
      const length = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const midX = (startX + endX) / 2;
      const midZ = (startZ + endZ) / 2;

      const segGroup = new THREE.Group();
      segGroup.position.set(midX, 0, midZ);
      segGroup.rotation.y = angle;

      // Heavy Concrete Base Plinth (y: 0 to 1.2)
      const base = new THREE.Mesh(new THREE.BoxGeometry(WALL_THICK + 0.6, 1.2, length + 0.05), wallAccentMat);
      base.position.y = 0.6;
      base.castShadow = true;
      base.receiveShadow = true;
      segGroup.add(base);

      // Main High Wall Body (y: 1.2 to WALL_HEIGHT)
      const body = new THREE.Mesh(new THREE.BoxGeometry(WALL_THICK, WALL_HEIGHT - 1.2, length), wallMat);
      body.position.y = (WALL_HEIGHT - 1.2) / 2 + 1.2;
      body.castShadow = true;
      body.receiveShadow = true;
      segGroup.add(body);

      // Stone Crown Coping Cap on top
      const coping = new THREE.Mesh(new THREE.BoxGeometry(WALL_THICK + 0.4, 0.5, length + 0.1), copingMat);
      coping.position.y = WALL_HEIGHT + 0.25;
      coping.castShadow = true;
      coping.receiveShadow = true;
      segGroup.add(coping);

      // Attack on Titan Battlements / Merlons along the top rim
      const numMerlons = Math.max(2, Math.floor(length / 3.8));
      for (let m = 0; m <= numMerlons; m++) {
        const mz = -length / 2 + (m / numMerlons) * length;
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 1.8), copingMat);
        merlon.position.set(-WALL_THICK / 2 + 0.3, WALL_HEIGHT + 0.75, mz);
        merlon.castShadow = true;
        segGroup.add(merlon);
      }

      // Massive Pilaster support buttress columns spaced every 14 meters
      const numPilasters = Math.max(1, Math.floor(length / 14));
      for (let i = 0; i <= numPilasters; i++) {
        const pz = -length / 2 + (i / numPilasters) * length;
        const pilaster = new THREE.Mesh(
          new THREE.BoxGeometry(WALL_THICK + 0.7, WALL_HEIGHT + 0.5, 2.2),
          wallAccentMat
        );
        pilaster.position.set(0, (WALL_HEIGHT + 0.5) / 2, pz);
        pilaster.castShadow = true;
        pilaster.receiveShadow = true;

        const pilasterCap = new THREE.Mesh(
          new THREE.BoxGeometry(WALL_THICK + 0.9, 0.35, 2.4),
          copingMat
        );
        pilasterCap.position.set(0, WALL_HEIGHT + 0.55, pz);
        segGroup.add(pilaster, pilasterCap);
      }

      perimeterGroup.add(segGroup);
    };

    // 1. North Perimeter Wall (z = -26.0, spans from x: -72.0 to 88.0)
    createWallSegment(-72.0, -26.0, 88.0, -26.0);

    // 2. South Perimeter Wall (z = 100.0, spans from x: -72.0 to 88.0)
    createWallSegment(-72.0, 100.0, 88.0, 100.0);

    // 3. West Wall Segments (x = -72.0, skipping the river water tunnel at z: 18.5 to 31.5)
    // North of River: from z = -26.0 to z = 18.5
    createWallSegment(-72.0, -26.0, -72.0, 18.5);
    // South of River: from z = 31.5 to z = 100.0
    createWallSegment(-72.0, 31.5, -72.0, 100.0);

    // 4. East Wall Segments (x = 88.0, skipping the river water tunnel at z: 18.5 to 31.5)
    // North of River: from z = -26.0 to z = 18.5
    createWallSegment(88.0, -26.0, 88.0, 18.5);
    // South of River: from z = 31.5 to z = 100.0
    createWallSegment(88.0, 31.5, 88.0, 100.0);

    // --- 5. WATER TUNNELS (TEROWONGAN AIR DI UJUNG KIRI & KANAN SUNGAI) ---
    // User request: "untuk di ujung kiri dan ujung kanan sungai buat terowongan air"
    const createWaterTunnel = (tunnelX: number, isWest: boolean) => {
      const tunnelGroup = new THREE.Group();
      tunnelGroup.position.set(tunnelX, 0, 25.0);
      const dirX = isWest ? -1 : 1; // Direction outwards from village center

      // River clearance arch height
      const TUNNEL_ARCH_HEIGHT = 6.0;

      // A. Massive Archway Portal Header & Tower Piers rising to WALL_HEIGHT
      const towerGeo = new THREE.BoxGeometry(3.8, WALL_HEIGHT + 1.2, 2.8);
      const towerNorth = new THREE.Mesh(towerGeo, wallAccentMat);
      towerNorth.position.set(0, (WALL_HEIGHT + 1.2) / 2, -6.8);
      towerNorth.castShadow = true;
      towerNorth.receiveShadow = true;

      const towerSouth = new THREE.Mesh(towerGeo, wallAccentMat);
      towerSouth.position.set(0, (WALL_HEIGHT + 1.2) / 2, 6.8);
      towerSouth.castShadow = true;
      towerSouth.receiveShadow = true;

      // Massive Keystone Arch Header Wall spanning across the river up to WALL_HEIGHT
      const headerBeam = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, WALL_HEIGHT - TUNNEL_ARCH_HEIGHT, 15.6),
        wallMat
      );
      headerBeam.position.set(0, TUNNEL_ARCH_HEIGHT + (WALL_HEIGHT - TUNNEL_ARCH_HEIGHT) / 2, 0);
      headerBeam.castShadow = true;
      headerBeam.receiveShadow = true;

      // Stone Coping Top on Tunnel Portal
      const portalCap = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.5, 16.4),
        copingMat
      );
      portalCap.position.set(0, WALL_HEIGHT + 1.3, 0);
      tunnelGroup.add(towerNorth, towerSouth, headerBeam, portalCap);

      // Central Arch Keystone
      const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 1.4), copingMat);
      keystone.position.set(-dirX * 1.84, TUNNEL_ARCH_HEIGHT + 0.3, 0);
      keystone.castShadow = true;
      tunnelGroup.add(keystone);

      // B. Deep Tunnel Barrel / Tube extending 18 meters outwards
      const tunnelLength = 18.0;
      const sideNorth = new THREE.Mesh(
        new THREE.BoxGeometry(tunnelLength, TUNNEL_ARCH_HEIGHT + 1.0, 1.6),
        wallMat
      );
      sideNorth.position.set(dirX * (tunnelLength / 2), (TUNNEL_ARCH_HEIGHT + 1.0) / 2, -6.6);
      sideNorth.castShadow = true;

      const sideSouth = new THREE.Mesh(
        new THREE.BoxGeometry(tunnelLength, TUNNEL_ARCH_HEIGHT + 1.0, 1.6),
        wallMat
      );
      sideSouth.position.set(dirX * (tunnelLength / 2), (TUNNEL_ARCH_HEIGHT + 1.0) / 2, 6.6);
      sideSouth.castShadow = true;

      const ceiling = new THREE.Mesh(
        new THREE.BoxGeometry(tunnelLength, 1.2, 14.2),
        wallAccentMat
      );
      ceiling.position.set(dirX * (tunnelLength / 2), TUNNEL_ARCH_HEIGHT + 0.4, 0);

      // Deep Black Void Backing
      const voidPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(13.8, TUNNEL_ARCH_HEIGHT + 0.5),
        tunnelInteriorMat
      );
      voidPlane.position.set(dirX * (tunnelLength - 0.5), (TUNNEL_ARCH_HEIGHT + 0.5) / 2, 0);
      voidPlane.rotation.y = isWest ? Math.PI / 2 : -Math.PI / 2;

      tunnelGroup.add(sideNorth, sideSouth, ceiling, voidPlane);

      // C. Heavy Iron Sluice Grates / Jeruji Besi Pintu Air Terowongan
      for (let rz = -5.4; rz <= 5.4; rz += 0.9) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 4.4, 8), ironGateMat);
        bar.position.set(-dirX * 0.4, 2.0, rz);
        bar.castShadow = true;
        tunnelGroup.add(bar);
      }
      for (let by of [0.6, 2.0, 3.4]) {
        const hBeam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 12.0), ironGateMat);
        hBeam.position.set(-dirX * 0.4, by, 0);
        tunnelGroup.add(hBeam);
      }

      // Sluice Gate Control Wheels on maintenance catwalk
      for (let wz of [-3.5, 3.5]) {
        const gearBox = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.6), ironGateMat);
        gearBox.position.set(0, TUNNEL_ARCH_HEIGHT + 1.8, wz);

        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 12), ironGateMat);
        wheel.position.set(0, TUNNEL_ARCH_HEIGHT + 2.3, wz);
        wheel.rotation.x = Math.PI / 2;

        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), ironGateMat);
        shaft.position.set(0, TUNNEL_ARCH_HEIGHT + 0.8, wz);

        tunnelGroup.add(gearBox, wheel, shaft);
      }

      // Catwalk Safety Railings & Yellow Hazard Stripes
      const catwalkRail = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 15.6), hazardStripeMat);
      catwalkRail.position.set(0, TUNNEL_ARCH_HEIGHT + 1.55, 0);
      tunnelGroup.add(catwalkRail);

      // Official Water Tunnel Signboard
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, 1024, 256);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 14;
        ctx.strokeRect(10, 10, 1004, 236);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 4;
        ctx.strokeRect(26, 26, 972, 204);
        ctx.fillStyle = '#FACC15';
        ctx.font = 'bold 54px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isWest ? '⚠️ TEROWONGAN AIR HULU ⚠️' : '⚠️ TEROWONGAN AIR HILIR ⚠️', 512, 90);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 36px sans-serif';
        ctx.fillText('PINTU AIR KENDALI BANJIR DESA SUKAMAJU', 512, 175);
      }
      const signTex = new THREE.CanvasTexture(canvas);

      const signGroup = new THREE.Group();
      signGroup.position.set(-dirX * 1.88, TUNNEL_ARCH_HEIGHT + 1.2, 0);
      signGroup.rotation.y = isWest ? Math.PI / 2 : -Math.PI / 2;

      const frameMat = new THREE.MeshStandardMaterial({ color: 0x090D16, roughness: 0.6 });
      const signBacking = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.45, 0.1), frameMat);
      signGroup.add(signBacking);

      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.7, roughness: 0.3 });
      const signGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(6.68, 1.52, 0.06), goldTrimMat);
      signGoldTrim.position.z = -0.02;
      signGroup.add(signGoldTrim);

      const plateMat = new THREE.MeshStandardMaterial({
        map: signTex,
        roughness: 0.35,
      });
      const signPlate = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.35), plateMat);
      signPlate.position.z = 0.055;
      signGroup.add(signPlate);

      tunnelGroup.add(signGroup);

      // Warning lights
      for (let lz of [-3.8, 3.8]) {
        const warnHousing = new THREE.Mesh(
          new THREE.BoxGeometry(0.3, 0.45, 0.3),
          new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.8 })
        );
        warnHousing.position.set(-dirX * 1.95, TUNNEL_ARCH_HEIGHT + 1.2, lz);

        const warnLens = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.12, 0.22, 12),
          new THREE.MeshStandardMaterial({
            color: 0xFDE047,
            emissive: 0xF59E0B,
            emissiveIntensity: 0.0,
            roughness: 0.2,
          })
        );
        warnLens.position.set(-dirX * 2.05, TUNNEL_ARCH_HEIGHT + 1.2, lz);
        tunnelGroup.add(warnHousing, warnLens);
        this.registerNightMaterial(warnLens.material as THREE.MeshStandardMaterial, 1.4, 0.0);
      }

      this.registerNightLamp({
        x: tunnelX - dirX * 2.5,
        y: TUNNEL_ARCH_HEIGHT + 1.2,
        z: 25.0,
        color: 0xF59E0B,
        distance: 22,
        decay: 1.8,
        nightPointIntensity: 1.6,
      });

      perimeterGroup.add(tunnelGroup);
    };

    // Ujung Kiri Sungai: Terowongan Air Barat (x = -72.0)
    createWaterTunnel(-72.0, true);

    // Ujung Kanan Sungai: Terowongan Air Timur (x = 88.0)
    createWaterTunnel(88.0, false);

    this.scene.add(perimeterGroup);
  }

  // --- POS PENGETAHUAN ALAM (ANINDYA) & 3D LEADERBOARD PAPAN PERINGKAT ---
  // User request: "untuk lahan yang ada di depan ku kasi pos pengetahuan dengan seorang penguji berparas cantik yang bernama anindya untuk konsep nya kita menerima quiz tantangan tentang alam yang berisi 10 soal a sampai d buat ada nilai nya juga dan di samping pos itu ada leaderboard yang berisi transkip nilai yang sudah mengikuti tantangan pengetahuan di buat seperti posisi 123 dan seterusnya jika nilai palin bagus di beri posisi paling atas dan yang jelek di posisi bawah dan untuk tempat nyaa di buat sedikit detail"
  public updateLeaderboardTexture(entries: LeaderboardEntry[]) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    // 1. Dark chalkboard slate background
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 1024, 1024);

    // Outer rustic wood / gold double border
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, 1000, 1000);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 968, 968);

    // 2. Header Plaque
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(36, 36, 952, 160);

    ctx.fillStyle = '#FACC15';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏆 PAPAN PERINGKAT TANTANGAN ALAM 🏆', 512, 90);

    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('TRANSKRIP NILAI TERBAIK DESA SUKAMAJU', 512, 145);

    // 3. Table Column Headers
    ctx.fillStyle = '#0D9488';
    ctx.fillRect(36, 210, 952, 54);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('POS', 65, 237);
    ctx.fillText('NAMA PESERTA', 180, 237);
    ctx.textAlign = 'center';
    ctx.fillText('NILAI', 720, 237);
    ctx.fillText('PREDIKAT', 880, 237);

    // 4. Sorted Leaderboard Rows or Empty State Notice
    const sorted = [...entries].sort((a, b) => b.score - a.score);

    if (sorted.length === 0) {
      // Empty State: Belum ada peserta terdaftar
      ctx.fillStyle = 'rgba(30, 41, 59, 0.6)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(40, 280, 944, 660, 24) : ctx.fillRect(40, 280, 944, 660);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.font = '76px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌿✨', 512, 440);

      ctx.fillStyle = '#FACC15';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('BELUM ADA PESERTA TERDAFTAR', 512, 530);

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '24px sans-serif';
      ctx.fillText('Papan peringkat masih kosong menunggu peserta pertama!', 512, 600);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '20px sans-serif';
      ctx.fillText('Temui Penguji Anindya di Pos Pengetahuan untuk memulai kuis 10 soal.', 512, 655);

      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('🏆 Posisi 1, 2, 3 dan seterusnya akan dicatat otomatis setelah tes selesai.', 512, 730);
    } else {
      const maxRows = Math.min(8, sorted.length);

      for (let i = 0; i < maxRows; i++) {
        const entry = sorted[i];
        const y = 285 + i * 88;
        const isTop3 = i < 3;
        const isPlayer = entry.isPlayer;

        // Row background
        if (isPlayer) {
          ctx.fillStyle = 'rgba(14, 165, 233, 0.25)'; // Highlight cyan for player!
        } else if (i % 2 === 0) {
          ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
        } else {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
        }
        ctx.fillRect(40, y - 18, 944, 76);

        // Rank Badge
        if (i === 0) {
          // Gold 1st
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.arc(88, y + 20, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#78350F';
          ctx.font = 'bold 26px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🥇', 88, y + 20);
        } else if (i === 1) {
          // Silver 2nd
          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath();
          ctx.arc(88, y + 20, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#334155';
          ctx.font = 'bold 26px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🥈', 88, y + 20);
        } else if (i === 2) {
          // Bronze 3rd
          ctx.fillStyle = '#D97706';
          ctx.beginPath();
          ctx.arc(88, y + 20, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 26px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🥉', 88, y + 20);
        } else {
          ctx.fillStyle = '#94A3B8';
          ctx.font = 'bold 28px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`#${i + 1}`, 88, y + 20);
        }

        // Name & Title
        ctx.textAlign = 'left';
        ctx.fillStyle = isPlayer ? '#38BDF8' : isTop3 ? '#F8FAFC' : '#E2E8F0';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(entry.name + (isPlayer ? ' (ANDA)' : ''), 180, y + 10);

        ctx.fillStyle = '#94A3B8';
        ctx.font = '18px sans-serif';
        ctx.fillText(entry.title || (entry.studentClass ? `Kelas ${entry.studentClass}` : 'Peserta Tantangan'), 180, y + 36);

        // Score
        ctx.textAlign = 'center';
        ctx.fillStyle = entry.score >= 80 ? '#4ADE80' : entry.score >= 60 ? '#FACC15' : '#F87171';
        ctx.font = 'bold 32px sans-serif';
        ctx.fillText(`${entry.score}/100`, 720, y + 20);

        // Grade Badge
        ctx.fillStyle = entry.grade === 'A+' || entry.grade === 'A' ? '#059669' : entry.grade === 'B' ? '#D97706' : '#DC2626';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(840, y - 2, 80, 44, 8) : ctx.fillRect(840, y - 2, 80, 44);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(entry.grade, 880, y + 20);
      }
    }

    if (this.leaderboardCanvasTexture) {
      this.leaderboardCanvasTexture.image = canvas;
      this.leaderboardCanvasTexture.needsUpdate = true;
    } else {
      this.leaderboardCanvasTexture = new THREE.CanvasTexture(canvas);
    }
    return this.leaderboardCanvasTexture;
  }

  private buildPosPengetahuanAndLeaderboard() {
    const posGroup = new THREE.Group();
    posGroup.position.set(WORLD_LOCATIONS.POS_PENGETAHUAN.x, 0, WORLD_LOCATIONS.POS_PENGETAHUAN.z);

    // 1. Elevated Polished Timber Deck Platform (x: -4.4 to 0.4, z: 9.9 to 14.1)
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.8 });
    const deckEdgeMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.9 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.32, 4.2), deckMat);
    deck.position.y = 0.16;
    deck.receiveShadow = true;
    deck.castShadow = true;
    posGroup.add(deck);

    // Deck edge trim border
    const deckBorder = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.08, 4.3), deckEdgeMat);
    deckBorder.position.y = 0.3;
    posGroup.add(deckBorder);

    // Front access steps descending towards road (z = 9.9)
    const stepMat = new THREE.MeshStandardMaterial({ color: 0x64748B, roughness: 0.85 });
    for (let s = 0; s < 2; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 0.45), stepMat);
      step.position.set(0, 0.18 - s * 0.1, -2.1 - s * 0.4);
      step.receiveShadow = true;
      posGroup.add(step);
    }

    // Access Road connecting Pos Pengetahuan to Village Main Road (Sesuai dengan aspal dan trotoar jalan yang ada)
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x27272A, roughness: 0.8 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });

    // Asphalt Pavement Path (Menghubungkan langsung dari tepi jalan utama z=3.5 ke tangga pos z=9.9)
    const pathRoad = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 6.5), roadMat);
    pathRoad.rotation.x = -Math.PI / 2;
    pathRoad.position.set(0, 0.012, -5.35);
    pathRoad.receiveShadow = true;
    posGroup.add(pathRoad);

    // Stone Curb Borders on left and right sides
    const leftCurb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 6.5), curbMat);
    leftCurb.position.set(-1.49, 0.025, -5.35);
    leftCurb.receiveShadow = true;
    const rightCurb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 6.5), curbMat);
    rightCurb.position.set(1.49, 0.025, -5.35);
    rightCurb.receiveShadow = true;
    posGroup.add(leftCurb, rightCurb);

    // 2. Wooden Pergola Pillars & Arched Trellis Roof
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.85 });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.75 });
    const ivyMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.8, flatShading: true });

    for (let dx of [-2.1, 2.1]) {
      for (let dz of [-1.8, 1.8]) {
        // Wooden pillar column
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 0.18), pillarMat);
        pillar.position.set(dx, 1.6, dz);
        pillar.castShadow = true;
        posGroup.add(pillar);

        // Pillar decorative base plinth
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), deckEdgeMat);
        plinth.position.set(dx, 0.4, dz);
        posGroup.add(plinth);
      }
    }

    // Overhead Timber Pergola Canopy Beams
    const roofBeam1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 0.16), beamMat);
    roofBeam1.position.set(0, 3.1, -1.8);
    const roofBeam2 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 0.16), beamMat);
    roofBeam2.position.set(0, 3.1, 1.8);
    const roofBeam3 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 4.2), beamMat);
    roofBeam3.position.set(-2.1, 3.1, 0);
    const roofBeam4 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 4.2), beamMat);
    roofBeam4.position.set(2.1, 3.1, 0);
    posGroup.add(roofBeam1, roofBeam2, roofBeam3, roofBeam4);

    // Slat Pergola Cross Rafters
    for (let rx = -2.0; rx <= 2.0; rx += 0.65) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 4.4), beamMat);
      rafter.position.set(rx, 3.24, 0);
      posGroup.add(rafter);
    }

    // Lush climbing ivy vines on pergola roof
    for (let i = 0; i < 18; i++) {
      const ivyMesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.25 + Math.random() * 0.15, 1),
        ivyMat
      );
      ivyMesh.position.set(
        (Math.random() - 0.5) * 4.2,
        3.3 + (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 3.8
      );
      posGroup.add(ivyMesh);
    }

    // Warm Hanging Research Lanterns
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xFEF08A,
      emissive: 0xF59E0B,
      emissiveIntensity: 0.0,
      roughness: 0.2,
    });
    this.registerNightMaterial(lanternMat, 0.9, 0.0);
    const lanternHousingMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8 });

    for (let lz of [-1.0, 1.0]) {
      const lanternGroup = new THREE.Group();
      lanternGroup.position.set(0, 2.5, lz);

      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6), lanternHousingMat);
      chain.position.y = 0.35;

      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), lanternMat);
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.26), lanternHousingMat);
      housing.position.y = 0.16;

      lanternGroup.add(chain, bulb, housing);
      posGroup.add(lanternGroup);

      this.registerNightLamp({
        x: WORLD_LOCATIONS.POS_PENGETAHUAN.x,
        y: 2.4,
        z: WORLD_LOCATIONS.POS_PENGETAHUAN.z + lz,
        color: 0xFDE047,
        distance: 12,
        decay: 1.5,
        mesh: bulb,
        nightPointIntensity: 1.2,
        nightEmissiveIntensity: 0.9,
      });
    }

    // 3. Examination & Research Podium Desk (Meja Penguji Anindya)
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.7 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.9), deskMat);
    desk.position.set(0, 0.75, 0.0);
    desk.castShadow = true;
    desk.receiveShadow = true;
    posGroup.add(desk);

    // Desk top blotter
    const blotter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.02, 0.65), new THREE.MeshStandardMaterial({ color: 0x064E3B }));
    blotter.position.set(0, 1.18, 0.0);
    posGroup.add(blotter);

    // Research Microscope on desk
    const scopeMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.85, roughness: 0.2 });
    const scopeBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.22), scopeMat);
    scopeBase.position.set(-0.7, 1.2, -0.05);
    const scopeArm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.28, 8), scopeMat);
    scopeArm.position.set(-0.7, 1.34, 0.0);
    scopeArm.rotation.x = 0.2;
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.22, 8), scopeMat);
    scopeTube.position.set(-0.7, 1.42, -0.08);
    scopeTube.rotation.x = -0.35;
    posGroup.add(scopeBase, scopeArm, scopeTube);

    // Nature Magnifying Glass
    const glassRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.07, 0.012, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.8 })
    );
    glassRim.position.set(-0.35, 1.2, -0.08);
    glassRim.rotation.x = Math.PI / 2;
    const glassHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6),
      new THREE.MeshStandardMaterial({ color: 0x78350F })
    );
    glassHandle.position.set(-0.35, 1.2, 0.02);
    glassHandle.rotation.x = Math.PI / 2;
    posGroup.add(glassRim, glassHandle);

    // Stack of Nature Encyclopedias & Research Files
    const bookColors = [0x1D4ED8, 0x059669, 0xDC2626];
    for (let b = 0; b < 3; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.045, 0.36),
        new THREE.MeshStandardMaterial({ color: bookColors[b], roughness: 0.6 })
      );
      book.position.set(0.65, 1.2 + b * 0.046, -0.05);
      book.rotation.y = (b - 1) * 0.12;
      posGroup.add(book);
    }

    // Potted Tropical Fern Plant on Corner of Desk
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.09, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 })
    );
    pot.position.set(0.95, 1.28, -0.15);
    const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), ivyMat);
    plant.position.set(0.95, 1.44, -0.15);
    posGroup.add(pot, plant);

    // Anindya's Wooden Chair behind desk (South side, facing North towards road/visitors)
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.6), deskMat);
    chairSeat.position.set(0, 0.65, 0.7);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.08), deskMat);
    chairBack.position.set(0, 0.95, 0.96);
    posGroup.add(chairSeat, chairBack);

    // Two Wooden Visitor Round Stools in front of desk (North side, for visitors entering from road)
    for (let sx of [-0.65, 0.65]) {
      const stoolSeat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16),
        new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.7 })
      );
      stoolSeat.position.set(sx, 0.65, -0.9);
      const stoolLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.05, 0.35, 8),
        new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.8 })
      );
      stoolLeg.position.set(sx, 0.48, -0.9);
      posGroup.add(stoolSeat, stoolLeg);
    }

    // Overhead Pos Pengetahuan Banner (Facing North directly to visitors approaching from the main road)
    const bannerCanvas = document.createElement('canvas');
    bannerCanvas.width = 1024;
    bannerCanvas.height = 256;
    const bctx = bannerCanvas.getContext('2d')!;
    bctx.fillStyle = '#064E3B';
    bctx.fillRect(0, 0, 1024, 256);
    bctx.strokeStyle = '#FDE047';
    bctx.lineWidth = 10;
    bctx.strokeRect(6, 6, 1012, 244);
    bctx.fillStyle = '#FEF08A';
    bctx.font = 'bold 50px sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText('🌿 POS PENGETAHUAN ALAM 🌿', 512, 85);
    bctx.fillStyle = '#ECFDF5';
    bctx.font = 'bold 30px sans-serif';
    bctx.fillText('PENGUJI: ANINDYA | TANTANGAN KUIS 10 SOAL', 512, 170);

    const bannerTex = new THREE.CanvasTexture(bannerCanvas);
    const bannerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.85, 0.08),
      new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.5 })
    );
    bannerMesh.position.set(0, 2.7, -1.82);
    bannerMesh.rotation.y = Math.PI; // Face North
    posGroup.add(bannerMesh);

    this.scene.add(posGroup);

    // --- 4. 3D STANDING LEADERBOARD BILLBOARD NOTICE BOARD ---
    const lbGroup = new THREE.Group();
    lbGroup.position.set(WORLD_LOCATIONS.LEADERBOARD_BOARD.x, 0, WORLD_LOCATIONS.LEADERBOARD_BOARD.z);
    lbGroup.rotation.y = Math.PI; // Face North towards road/visitors

    // Two Sturdy Wooden Foundation Posts
    const postMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.9 });
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 0.24), postMat);
    postL.position.set(-1.7, 1.9, 0);
    postL.castShadow = true;
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 0.24), postMat);
    postR.position.set(1.7, 1.9, 0);
    postR.castShadow = true;
    lbGroup.add(postL, postR);

    // Leaderboard Frame & Board Backing
    const lbFrameMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.8 });
    const lbBacking = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 0.16), lbFrameMat);
    lbBacking.position.set(0, 2.1, 0);
    lbBacking.castShadow = true;
    lbGroup.add(lbBacking);

    // Front Canvas Texture Screen
    this.updateLeaderboardTexture(INITIAL_LEADERBOARD);
    const lbScreenMat = new THREE.MeshStandardMaterial({
      map: this.leaderboardCanvasTexture,
      roughness: 0.25,
      emissive: 0xffffff,
      emissiveMap: this.leaderboardCanvasTexture,
      emissiveIntensity: 0.0, // Menyala saat malam tiba
    });
    this.registerNightMaterial(lbScreenMat, 0.85, 0.0);

    const lbScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.35, 2.55), lbScreenMat);
    lbScreen.position.set(0, 2.1, 0.09);
    lbGroup.add(lbScreen);

    // Billboard Awning / Canopy Roof
    const lbRoofMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.85 });
    const lbRoof = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.14, 0.8), lbRoofMat);
    lbRoof.position.set(0, 3.55, 0.25);
    lbRoof.rotation.x = 0.25;
    lbGroup.add(lbRoof);

    // Physical Hooded Gallery Lamps on Awning
    const lbFixtureMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8 });
    const lbGlowMat = new THREE.MeshStandardMaterial({ color: 0xFEF08A, emissive: 0xFDE047, emissiveIntensity: 0.0 });
    this.registerNightMaterial(lbGlowMat, 2.8, 0.0);

    for (let lx of [-1.1, 1.1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 6), lbFixtureMat);
      arm.position.set(lx, 3.5, 0.45);
      arm.rotation.x = Math.PI / 4;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.18, 8), lbFixtureMat);
      head.position.set(lx, 3.42, 0.58);
      head.rotation.x = -Math.PI / 3.5;
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 8), lbGlowMat);
      bulb.position.set(lx, 3.38, 0.62);
      bulb.rotation.x = -Math.PI / 3.5;
      lbGroup.add(arm, head, bulb);
    }

    this.registerNightLamp({
      x: WORLD_LOCATIONS.LEADERBOARD_BOARD.x,
      y: 3.3,
      z: WORLD_LOCATIONS.LEADERBOARD_BOARD.z - 0.85,
      color: 0xFFFBEB,
      distance: 14,
      decay: 1.2,
      nightPointIntensity: 3.0,
    });

    this.scene.add(lbGroup);
  }

  // Update River Trash meshes (Realistis: kaleng aluminium, botol plastik mineral, botol kaca, kresek)
  public syncTrashItems(trashItems: TrashItem[]) {
    // Clear old removed
    const activeIds = new Set(trashItems.map((t) => t.id));
    this.trashMeshes.forEach((mesh, id) => {
      if (!activeIds.has(id)) {
        this.scene.remove(mesh);
        this.trashMeshes.delete(id);
      }
    });

    trashItems.forEach((trash) => {
      if (!this.trashMeshes.has(trash.id)) {
        const group = new THREE.Group();
        group.position.set(trash.x, 0.04, trash.z);

        if (trash.type === 'can') {
          // 1. Kaleng Minuman Aluminium (Soda Can)
          const canMat = new THREE.MeshStandardMaterial({
            color: 0xDC2626, // Red soda can
            metalness: 0.85,
            roughness: 0.25,
          });
          const silverMat = new THREE.MeshStandardMaterial({
            color: 0xE2E8F0,
            metalness: 0.9,
            roughness: 0.2,
          });

          // Can cylinder body
          const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 16), canMat);
          canBody.rotation.z = Math.PI / 2.6;
          canBody.castShadow = true;
          group.add(canBody);

          // Can top silver rim & pull-tab
          const canTop = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.11, 0.03, 16), silverMat);
          canTop.position.set(0.16, 0.08, 0);
          canTop.rotation.z = Math.PI / 2.6;
          group.add(canTop);
        } else if (trash.type === 'bottle') {
          // 2. Botol Plastik Mineral (Plastic Water Bottle)
          const plasticMat = new THREE.MeshStandardMaterial({
            color: 0xBAE6FD,
            transparent: true,
            opacity: 0.72,
            roughness: 0.15,
          });
          const labelMat = new THREE.MeshStandardMaterial({
            color: 0x0284C7, // Blue aqua label
            roughness: 0.5,
          });
          const capMat = new THREE.MeshStandardMaterial({
            color: 0x1D4ED8, // Blue cap
            roughness: 0.4,
          });

          // Main bottle body
          const bottleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 16), plasticMat);
          bottleBody.rotation.z = Math.PI / 2.7;
          bottleBody.castShadow = true;
          group.add(bottleBody);

          // Label band
          const label = new THREE.Mesh(new THREE.CylinderGeometry(0.103, 0.103, 0.12, 16), labelMat);
          label.rotation.z = Math.PI / 2.7;
          group.add(label);

          // Tapered neck & cap
          const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.1, 0.1, 16), plasticMat);
          neck.position.set(0.2, 0.08, 0);
          neck.rotation.z = Math.PI / 2.7;
          group.add(neck);

          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 12), capMat);
          cap.position.set(0.26, 0.11, 0);
          cap.rotation.z = Math.PI / 2.7;
          group.add(cap);
        } else if (trash.type === 'glass_bottle') {
          // 3. Botol Kaca Hijau / Cokelat (Glass Bottle)
          const glassMat = new THREE.MeshStandardMaterial({
            color: 0x065F46, // Emerald green bottle glass
            transparent: true,
            opacity: 0.82,
            roughness: 0.1,
            metalness: 0.15,
          });
          const crownMat = new THREE.MeshStandardMaterial({
            color: 0xCA8A04, // Golden crown cap
            metalness: 0.85,
            roughness: 0.25,
          });

          // Heavy glass cylinder
          const glassBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 16), glassMat);
          glassBody.rotation.z = Math.PI / 2.5;
          glassBody.castShadow = true;
          group.add(glassBody);

          // Long tapered neck
          const glassNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.11, 0.18, 16), glassMat);
          glassNeck.position.set(0.24, 0.1, 0);
          glassNeck.rotation.z = Math.PI / 2.5;
          group.add(glassNeck);

          const crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), crownMat);
          crownCap.position.set(0.33, 0.14, 0);
          crownCap.rotation.z = Math.PI / 2.5;
          group.add(crownCap);
        } else if (trash.type === 'plastic_bag') {
          // 4. Kantong Plastik / Kresek Mengapung (Plastic Bag)
          const bagMat = new THREE.MeshStandardMaterial({
            color: 0xEF4444, // Red shopping bag
            roughness: 0.85,
            transparent: true,
            opacity: 0.88,
          });
          const bagMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), bagMat);
          bagMesh.scale.set(1.4, 0.6, 1.1);
          bagMesh.castShadow = true;
          group.add(bagMesh);

          // Tied handles
          const handleMat = new THREE.MeshStandardMaterial({ color: 0xDC2626 });
          const handle = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), handleMat);
          handle.position.set(0.18, 0.08, 0);
          handle.rotation.x = Math.PI / 3;
          group.add(handle);
        } else {
          // 5. Kemasan Snack / Gelas Plastik (Cup / Sachet)
          const sachetMat = new THREE.MeshStandardMaterial({
            color: 0xF59E0B, // Shiny gold/amber foil wrapper
            metalness: 0.75,
            roughness: 0.3,
          });
          const sachet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.22), sachetMat);
          sachet.rotation.y = Math.PI / 4;
          sachet.rotation.z = 0.15;
          sachet.castShadow = true;
          group.add(sachet);
        }

        // Subtle water ripple ring indicator and hit volume for easy spotting and clicking
        const rippleIndicator = new THREE.Mesh(
          new THREE.RingGeometry(0.28, 0.44, 16),
          new THREE.MeshBasicMaterial({
            color: 0x38BDF8,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
          })
        );
        rippleIndicator.rotation.x = -Math.PI / 2;
        rippleIndicator.position.y = 0.01;
        group.add(rippleIndicator);

        // Generous invisible click hitbox sphere for easy cursor targeting
        const clickHitbox = new THREE.Mesh(
          new THREE.SphereGeometry(0.65, 8, 8),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        group.add(clickHitbox);

        this.scene.add(group);
        this.trashMeshes.set(trash.id, group);
      }
    });
  }

  // Raycast screen point against floating trash items for direct click-to-scoop
  public getTrashAtScreenPoint(clientX: number, clientY: number): string | null {
    if (!this.camera || this.trashMeshes.size === 0) return null;
    _mouseNdc.set(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
    _raycaster.setFromCamera(_mouseNdc, this.camera);

    const targets: THREE.Object3D[] = [];
    this.trashMeshes.forEach((mesh) => targets.push(mesh));

    const hits = _raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      let curr: THREE.Object3D | null = hits[0].object;
      while (curr) {
        for (const [id, grp] of this.trashMeshes.entries()) {
          if (curr === grp) {
            const dx = this.playerPosition.x - grp.position.x;
            const dz = this.playerPosition.z - grp.position.z;
            if (dx * dx + dz * dz <= 16.0 * 16.0) {
              return id;
            }
          }
        }
        curr = curr.parent;
      }
    }
    return null;
  }

  // Raycast screen point against garden pests for direct click-to-eradicate
  public getPestAtScreenPoint(clientX: number, clientY: number): string | null {
    if (!this.camera || this.gardenPests.size === 0) return null;
    _mouseNdc.set(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
    _raycaster.setFromCamera(_mouseNdc, this.camera);

    const targets: THREE.Object3D[] = [];
    this.gardenPests.forEach((pest) => {
      if (!pest.isCleared && pest.mesh) {
        targets.push(pest.mesh);
      }
    });

    const hits = _raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      let curr: THREE.Object3D | null = hits[0].object;
      while (curr) {
        for (const [id, pest] of this.gardenPests.entries()) {
          if (!pest.isCleared && curr === pest.mesh) {
            const dx = this.playerPosition.x - pest.x;
            const dz = this.playerPosition.z - pest.z;
            if (dx * dx + dz * dz <= 16.0 * 16.0) {
              return id;
            }
          }
        }
        curr = curr.parent;
      }
    }
    return null;
  }

  // Update Sapu-Sapu Ripple Spots
  public syncSapuSapuSpots(spots: SapuSapuSpot[]) {
    const activeIds = new Set(spots.filter((s) => s.active).map((s) => s.id));
    this.sapuSapuMeshes.forEach((mesh, id) => {
      if (!activeIds.has(id)) {
        this.scene.remove(mesh);
        this.sapuSapuMeshes.delete(id);
      }
    });

    spots.forEach((spot) => {
      if (spot.active && !this.sapuSapuMeshes.has(spot.id)) {
        const group = new THREE.Group();
        group.position.set(spot.x, -0.35, spot.z);

        // Concentric ripples on water surface
        const ring1 = new THREE.Mesh(
          new THREE.RingGeometry(0.3, 0.4, 16),
          new THREE.MeshBasicMaterial({ color: 0x38BDF8, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
        );
        ring1.rotation.x = -Math.PI / 2;
        group.add(ring1);

        const ring2 = new THREE.Mesh(
          new THREE.RingGeometry(0.6, 0.7, 16),
          new THREE.MeshBasicMaterial({ color: 0x0284C7, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
        );
        ring2.rotation.x = -Math.PI / 2;
        group.add(ring2);

        // Dark silhouette of sapu-sapu fish swimming underneath
        const fishGeo = new THREE.ConeGeometry(0.18, 0.6, 5);
        const fishMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.9 });
        const fish = new THREE.Mesh(fishGeo, fishMat);
        fish.rotation.x = Math.PI / 2;
        fish.position.y = -0.1;
        group.add(fish);

        this.scene.add(group);
        this.sapuSapuMeshes.set(spot.id, group);
      }
    });
  }

  // Smooth Continuous Time-of-Day Celestial Arc, Three-Point Shading & Environment-Synced Sunbeams
  public updateTimeAndWeather(timeOfDay: number, delta: number = 0.016) {
    const isNight = timeOfDay >= 18.6 || timeOfDay < 5.3;
    const isSenja = timeOfDay >= 17.0 && timeOfDay < 18.6;
    const isSore = timeOfDay >= 15.0 && timeOfDay < 17.0;
    const isMorning = timeOfDay >= 5.3 && timeOfDay < 9.2;

    if (this.kunti && this.kunti.root) {
      this.kunti.root.visible = isNight;
    }

    // 1. Virtual Street Lighting Pool & Night Materials (Fixed max 3 PointLights, zero allocations)
    const pX = this.playerPosition.x;
    const pZ = this.playerPosition.z;
    const lightBudget = Math.min(this.qualityConfig.pooledLights, this.lightPool.length);
    const maxLightRangeSq = isNight ? 45 * 45 : 25 * 25;

    // Track top-N closest eligible lamps in O(N) without sorting allocations
    let bestIdx0 = -1, bestDist0 = Infinity;
    let bestIdx1 = -1, bestDist1 = Infinity;
    let bestIdx2 = -1, bestDist2 = Infinity;

    for (let i = 0; i < this.streetLights.length; i++) {
      const lamp = this.streetLights[i];
      if (isNight) {
        if (lamp.mesh && lamp.mesh.material && (lamp.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity !== undefined) {
          (lamp.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = lamp.nightEmissiveIntensity ?? 1.4;
        }
        if (lamp.groundPool) {
          lamp.groundPool.visible = true;
          (lamp.groundPool.material as THREE.MeshBasicMaterial).opacity = 0.85;
        }
      } else {
        if (lamp.mesh && lamp.mesh.material && (lamp.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity !== undefined) {
          (lamp.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.0;
        }
        if (lamp.groundPool) {
          lamp.groundPool.visible = false;
          (lamp.groundPool.material as THREE.MeshBasicMaterial).opacity = 0;
        }
      }

      if (lightBudget <= 0) continue;
      const eligible = isNight || (lamp.alwaysOn && (lamp.dayPointIntensity ?? 0) > 0);
      if (!eligible) continue;

      const dx = lamp.x - pX;
      const dz = lamp.z - pZ;
      const dSq = dx * dx + dz * dz;
      if (dSq > maxLightRangeSq) continue;

      if (dSq < bestDist0) {
        bestIdx2 = bestIdx1; bestDist2 = bestDist1;
        bestIdx1 = bestIdx0; bestDist1 = bestDist0;
        bestIdx0 = i; bestDist0 = dSq;
      } else if (dSq < bestDist1) {
        bestIdx2 = bestIdx1; bestDist2 = bestDist1;
        bestIdx1 = i; bestDist1 = dSq;
      } else if (dSq < bestDist2) {
        bestIdx2 = i; bestDist2 = dSq;
      }
    }

    const chosen0 = lightBudget > 0 ? bestIdx0 : -1;
    const chosen1 = lightBudget > 1 ? bestIdx1 : -1;
    const chosen2 = lightBudget > 2 ? bestIdx2 : -1;
    for (let slot = 0; slot < this.lightPool.length; slot++) {
      const pLight = this.lightPool[slot];
      const lampIdx = slot === 0 ? chosen0 : slot === 1 ? chosen1 : chosen2;
      if (lampIdx >= 0) {
        const lamp = this.streetLights[lampIdx];
        pLight.position.set(lamp.x, lamp.y, lamp.z);
        pLight.color.setHex(lamp.color);
        pLight.distance = lamp.distance;
        pLight.decay = lamp.decay;
        pLight.intensity = isNight ? (lamp.nightPointIntensity ?? 1.8) : (lamp.dayPointIntensity ?? 0);
      } else {
        pLight.intensity = 0;
      }
    }

    if (isNight) {
      this.targetMoonIntensity = 0.72;
      for (let i = 0; i < this.nightMaterials.length; i++) {
        this.nightMaterials[i].material.emissiveIntensity = this.nightMaterials[i].nightEmissiveIntensity;
      }
    } else {
      this.targetMoonIntensity = 0;
      for (let i = 0; i < this.nightMaterials.length; i++) {
        this.nightMaterials[i].material.emissiveIntensity = this.nightMaterials[i].dayEmissiveIntensity ?? 0.0;
      }
    }

    // 2. Smooth Continuous Solar Arc (5.3 Sunrise East -> 12.0 High Tropical Sun -> 18.6 Sunset West)
    const dayDuration = 13.3; // 5.3 to 18.6
    const rawDayT = THREE.MathUtils.clamp((timeOfDay - 5.3) / dayDuration, 0, 1);
    const sunElevAngle = Math.sin(rawDayT * Math.PI); // 0 at horizon, 1 at zenith
    const sunAzimuth = (0.5 - rawDayT) * 2.15; // +X East (+62 deg) -> 0 South -> -X West (-62 deg)

    if (!isNight) {
      const horizR = 88.0 * Math.cos(sunElevAngle * 1.15);
      const sunX = Math.sin(sunAzimuth) * Math.max(24, horizR);
      const sunY = Math.max(10.0, 86.0 * sunElevAngle);
      const sunZ = 22.0 + Math.cos(sunAzimuth) * 24.0;
      _sunDir.set(sunX, sunY, sunZ).normalize();
    } else {
      _sunDir.set(-0.35, -0.25, 0.3).normalize();
    }
    this.currentSunDir.copy(_sunDir);

    // 3. Smooth Multi-Keyframe Atmospheric Palette Interpolation
    // Keyframes smoothly blend dawn -> crisp morning -> midday -> golden hour -> senja -> night
    const smoothBand = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);

    if (isNight) {
      this.targetSkyColor.setHex(0x091020);
      this.targetFogColor.setHex(0x0D1528);
      this.targetSunColor.setHex(0x1E1B4B);
      this.targetSunIntensity = 0.0;
      this.targetAmbientColor.setHex(0x28354E);
      this.targetAmbientIntensity = 0.14;
      this.targetHemiSkyColor.setHex(0x1E293B);
      this.targetHemiGroundColor.setHex(0x050914);
      this.targetHemiIntensity = 0.16;
      this.targetFillColor.setHex(0x4F46E5);
      this.targetFillIntensity = 0.16;
      this.targetEnvIntensity = 0.14;
      this.targetExposure = 0.96;
    } else if (timeOfDay < 7.2) {
      // Sunrise / Fajar (5.3 -> 7.2)
      const k = smoothBand(5.3, 7.2, timeOfDay);
      this.targetSkyColor.copy(_tmpColorA.setHex(0xFB923C)).lerp(_tmpColorB.setHex(0x60A5FA), k);
      this.targetFogColor.copy(_tmpColorA.setHex(0xFDBA74)).lerp(_tmpColorB.setHex(0xBFDBFE), k);
      this.targetSunColor.copy(_tmpColorA.setHex(0xFB923C)).lerp(_tmpColorB.setHex(0xFFF3D6), k);
      this.targetSunIntensity = THREE.MathUtils.lerp(0.65, 1.22, k);
      this.targetAmbientColor.copy(_tmpColorA.setHex(0xFED7AA)).lerp(_tmpColorB.setHex(0xE0F2FE), k);
      this.targetAmbientIntensity = THREE.MathUtils.lerp(0.22, 0.30, k);
      this.targetHemiSkyColor.copy(_tmpColorA.setHex(0xFDBA74)).lerp(_tmpColorB.setHex(0x93C5FD), k);
      this.targetHemiGroundColor.setHex(0x274E22);
      this.targetHemiIntensity = THREE.MathUtils.lerp(0.26, 0.40, k);
      this.targetFillColor.copy(_tmpColorA.setHex(0x818CF8)).lerp(_tmpColorB.setHex(0x93C5FD), k);
      this.targetFillIntensity = THREE.MathUtils.lerp(0.28, 0.40, k);
      this.targetEnvIntensity = THREE.MathUtils.lerp(0.38, 0.62, k);
      this.targetExposure = THREE.MathUtils.lerp(1.02, 1.05, k);
    } else if (timeOfDay < 10.5) {
      // Fresh Morning -> Late Morning (7.2 -> 10.5)
      const k = smoothBand(7.2, 10.5, timeOfDay);
      this.targetSkyColor.copy(_tmpColorA.setHex(0x60A5FA)).lerp(_tmpColorB.setHex(0x38BDF8), k);
      this.targetFogColor.copy(_tmpColorA.setHex(0xBFDBFE)).lerp(_tmpColorB.setHex(0xA5D8FF), k);
      this.targetSunColor.copy(_tmpColorA.setHex(0xFFF3D6)).lerp(_tmpColorB.setHex(0xFFFDF5), k);
      this.targetSunIntensity = THREE.MathUtils.lerp(1.22, 1.42, k);
      this.targetAmbientColor.setHex(0xE2E8F0);
      this.targetAmbientIntensity = THREE.MathUtils.lerp(0.30, 0.34, k);
      this.targetHemiSkyColor.copy(_tmpColorA.setHex(0x93C5FD)).lerp(_tmpColorB.setHex(0xBAE6FD), k);
      this.targetHemiGroundColor.setHex(0x285426);
      this.targetHemiIntensity = THREE.MathUtils.lerp(0.40, 0.45, k);
      this.targetFillColor.setHex(0x93C5FD);
      this.targetFillIntensity = 0.42;
      this.targetEnvIntensity = 0.68;
      this.targetExposure = 1.04;
    } else if (timeOfDay < 15.0) {
      // Midday -> Early Afternoon (10.5 -> 15.0)
      const k = smoothBand(13.5, 15.0, timeOfDay);
      this.targetSkyColor.copy(_tmpColorA.setHex(0x38BDF8)).lerp(_tmpColorB.setHex(0x60A5FA), k);
      this.targetFogColor.copy(_tmpColorA.setHex(0xA5D8FF)).lerp(_tmpColorB.setHex(0xFDE68A), k * 0.32);
      this.targetSunColor.copy(_tmpColorA.setHex(0xFFFDF5)).lerp(_tmpColorB.setHex(0xFEF3C7), k);
      this.targetSunIntensity = THREE.MathUtils.lerp(1.42, 1.32, k);
      this.targetAmbientColor.setHex(0xE2E8F0);
      this.targetAmbientIntensity = 0.33;
      this.targetHemiSkyColor.setHex(0xBAE6FD);
      this.targetHemiGroundColor.setHex(0x2A5B26);
      this.targetHemiIntensity = 0.44;
      this.targetFillColor.setHex(0x93C5FD);
      this.targetFillIntensity = 0.42;
      this.targetEnvIntensity = 0.68;
      this.targetExposure = 1.04;
    } else if (timeOfDay < 17.2) {
      // Golden Hour Sore (15.0 -> 17.2)
      const k = smoothBand(15.0, 17.2, timeOfDay);
      this.targetSkyColor.copy(_tmpColorA.setHex(0x60A5FA)).lerp(_tmpColorB.setHex(0xF59E0B), k * 0.72);
      this.targetFogColor.copy(_tmpColorA.setHex(0xFDE68A)).lerp(_tmpColorB.setHex(0xFDBA74), k);
      this.targetSunColor.copy(_tmpColorA.setHex(0xFEF3C7)).lerp(_tmpColorB.setHex(0xF59E0B), k);
      this.targetSunIntensity = THREE.MathUtils.lerp(1.32, 1.08, k);
      this.targetAmbientColor.setHex(0xFFEDD5);
      this.targetAmbientIntensity = THREE.MathUtils.lerp(0.32, 0.27, k);
      this.targetHemiSkyColor.copy(_tmpColorA.setHex(0xFDE68A)).lerp(_tmpColorB.setHex(0xFB923C), k);
      this.targetHemiGroundColor.setHex(0x3F5D1D);
      this.targetHemiIntensity = THREE.MathUtils.lerp(0.42, 0.32, k);
      this.targetFillColor.copy(_tmpColorA.setHex(0x93C5FD)).lerp(_tmpColorB.setHex(0xA5B4FC), k);
      this.targetFillIntensity = THREE.MathUtils.lerp(0.40, 0.34, k);
      this.targetEnvIntensity = THREE.MathUtils.lerp(0.62, 0.45, k);
      this.targetExposure = THREE.MathUtils.lerp(1.05, 1.08, k);
    } else {
      // Senja Twilight (17.2 -> 18.6)
      const k = smoothBand(17.2, 18.6, timeOfDay);
      this.targetSkyColor.copy(_tmpColorA.setHex(0xD97706)).lerp(_tmpColorB.setHex(0x1E1B4B), k);
      this.targetFogColor.copy(_tmpColorA.setHex(0xFB923C)).lerp(_tmpColorB.setHex(0x1E293B), k);
      this.targetSunColor.copy(_tmpColorA.setHex(0xF97316)).lerp(_tmpColorB.setHex(0xEA580C), k);
      this.targetSunIntensity = THREE.MathUtils.lerp(1.02, 0.22, k);
      this.targetAmbientColor.copy(_tmpColorA.setHex(0xFED7AA)).lerp(_tmpColorB.setHex(0x334155), k);
      this.targetAmbientIntensity = THREE.MathUtils.lerp(0.26, 0.16, k);
      this.targetHemiSkyColor.copy(_tmpColorA.setHex(0xFB923C)).lerp(_tmpColorB.setHex(0x312E81), k);
      this.targetHemiGroundColor.setHex(0x1C1917);
      this.targetHemiIntensity = THREE.MathUtils.lerp(0.30, 0.18, k);
      this.targetFillColor.copy(_tmpColorA.setHex(0xA5B4FC)).lerp(_tmpColorB.setHex(0x6366F1), k);
      this.targetFillIntensity = THREE.MathUtils.lerp(0.32, 0.20, k);
      this.targetEnvIntensity = THREE.MathUtils.lerp(0.42, 0.18, k);
      this.targetExposure = THREE.MathUtils.lerp(1.07, 0.97, k);
    }

    // 4. Dynamic Weather Modifiers applied cleanly over Celestial Targets
    if (this.currentWeather === 'cerah') {
      this.targetWindStrength = 0.85;
      this.targetGroundWetness = 0.0;
      this.targetRainIntensity = 0.0;
    } else if (this.currentWeather === 'berawan') {
      this.targetWindStrength = 1.15;
      this.targetGroundWetness = 0.0;
      this.targetRainIntensity = 0.0;
      this.targetSunIntensity *= 0.72;
      this.targetAmbientIntensity *= 0.88;
      this.targetHemiIntensity *= 0.88;
      this.targetFillIntensity *= 0.90;
      this.targetEnvIntensity *= 0.85;
      if (!isNight) {
        this.targetSkyColor.lerp(_tmpColorC.setHex(0x94A3B8), 0.30);
        this.targetFogColor.lerp(_tmpColorC.setHex(0x94A3B8), 0.34);
      }
    } else if (this.currentWeather === 'mendung') {
      this.targetWindStrength = 1.6;
      this.targetGroundWetness = 0.1;
      this.targetRainIntensity = 0.0;
      this.targetSunIntensity *= 0.32;
      this.targetAmbientIntensity *= 0.56;
      this.targetHemiIntensity *= 0.56;
      this.targetFillIntensity *= 0.65;
      this.targetEnvIntensity *= 0.50;
      const mendungHex = isNight ? 0x060911 : 0x526072;
      this.targetSkyColor.lerp(_tmpColorC.setHex(mendungHex), 0.72);
      this.targetFogColor.lerp(_tmpColorC.setHex(mendungHex), 0.74);
    } else if (this.currentWeather === 'hujan') {
      this.targetWindStrength = 2.2;
      this.targetGroundWetness = 1.0;
      this.targetRainIntensity = 1.0;
      this.targetSunIntensity *= 0.16;
      this.targetAmbientIntensity *= 0.42;
      this.targetHemiIntensity *= 0.45;
      this.targetFillIntensity *= 0.55;
      this.targetEnvIntensity *= 0.38;
      const stormHex = isNight ? 0x04060C : 0x334155;
      this.targetSkyColor.lerp(_tmpColorC.setHex(stormHex), 0.84);
      this.targetFogColor.lerp(_tmpColorC.setHex(stormHex), 0.84);
    } else if (this.currentWeather === 'pasca_hujan') {
      this.targetWindStrength = 0.9;
      this.targetGroundWetness = 0.55;
      this.targetRainIntensity = 0.0;
      this.targetSunIntensity *= 0.94;
      this.targetAmbientIntensity *= 0.90;
      this.targetHemiIntensity *= 0.92;
      this.targetEnvIntensity *= 0.95;
      if (!isNight) {
        this.targetFogColor.lerp(_tmpColorC.setHex(0xBAE6FD), 0.28);
      }
    }

    // 5. Smooth Gradual Interpolation (Lerp) Frame-Rate Independent
    const lerpRate = Math.min(1.0, 2.0 * delta);
    this.currentSkyColor.lerp(this.targetSkyColor, lerpRate);
    this.currentFogColor.lerp(this.targetFogColor, lerpRate);
    this.currentSunColor.lerp(this.targetSunColor, lerpRate);
    this.currentSunIntensity += (this.targetSunIntensity - this.currentSunIntensity) * lerpRate;
    this.currentAmbientColor.lerp(this.targetAmbientColor, lerpRate);
    this.currentAmbientIntensity += (this.targetAmbientIntensity - this.currentAmbientIntensity) * lerpRate;
    this.currentHemiSkyColor.lerp(this.targetHemiSkyColor, lerpRate);
    this.currentHemiGroundColor.lerp(this.targetHemiGroundColor, lerpRate);
    this.currentHemiIntensity += (this.targetHemiIntensity - this.currentHemiIntensity) * lerpRate;
    this.currentFillColor.lerp(this.targetFillColor, lerpRate);
    this.currentFillIntensity += (this.targetFillIntensity - this.currentFillIntensity) * lerpRate;
    this.currentMoonIntensity += (this.targetMoonIntensity - this.currentMoonIntensity) * lerpRate;
    this.currentEnvIntensity += (this.targetEnvIntensity - this.currentEnvIntensity) * lerpRate;
    this.currentExposure += (this.targetExposure - this.currentExposure) * lerpRate;
    this.currentWindStrength += (this.targetWindStrength - this.currentWindStrength) * lerpRate;
    this.currentGroundWetness += (this.targetGroundWetness - this.currentGroundWetness) * Math.min(1.0, 0.35 * delta);
    this.currentRainIntensity += (this.targetRainIntensity - this.currentRainIntensity) * lerpRate;

    // Apply interpolated values to scene atmosphere & 3-point lighting
    this.scene.background = this.currentSkyColor;
    if (this.scene.fog) {
      this.scene.fog.color.copy(this.currentFogColor);
    }
    this.scene.environmentIntensity = this.currentEnvIntensity * this.qualityConfig.envIntensityMult;
    this.renderer.toneMappingExposure = this.currentExposure;

    // Snap directional shadow center to 0.75m texel increments to prevent shadow edge crawling & save matrix updates
    const snapX = Math.round(this.playerPosition.x / 0.75) * 0.75;
    const snapZ = Math.round(this.playerPosition.z / 0.75) * 0.75;
    this.sunLight.color.copy(this.currentSunColor);
    this.sunLight.intensity = this.currentSunIntensity;
    this.sunLight.position.set(
      snapX + _sunDir.x * 95,
      Math.max(8, _sunDir.y * 95),
      snapZ + _sunDir.z * 95
    );
    if (snapX !== this.lastShadowFollowX || snapZ !== this.lastShadowFollowZ) {
      this.lastShadowFollowX = snapX;
      this.lastShadowFollowZ = snapZ;
      this.sunLight.target.position.set(snapX, 0, snapZ);
      this.sunLight.target.updateMatrixWorld();
    }

    // Cool sky/rim fill light opposite sun horizontal angle
    this.fillLight.color.copy(this.currentFillColor);
    this.fillLight.intensity = this.currentFillIntensity;
    this.fillLight.position.set(
      snapX - _sunDir.x * 55,
      34,
      snapZ - _sunDir.z * 55
    );
    this.fillLight.target.position.set(snapX, 0, snapZ);
    this.fillLight.target.updateMatrixWorld();

    this.moonLight.intensity = this.currentMoonIntensity;

    this.ambientLight.color.copy(this.currentAmbientColor);
    this.ambientLight.intensity = this.currentAmbientIntensity;
    if (this.hemiLight) {
      this.hemiLight.color.copy(this.currentHemiSkyColor);
      this.hemiLight.groundColor.copy(this.currentHemiGroundColor);
      this.hemiLight.intensity = this.currentHemiIntensity;
    }

    // Update realistic volumetric-lit cumulus & high-altitude wispy cirrus shaders
    const targetWeatherScale = this.currentWeather === 'hujan' || this.currentWeather === 'mendung'
      ? 1.0
      : this.currentWeather === 'berawan'
        ? 0.84
        : this.currentWeather === 'pasca_hujan'
          ? 0.68
          : 0.58;
    const targetVeilCoverage = this.currentWeather === 'hujan'
      ? 0.92
      : this.currentWeather === 'mendung'
        ? 0.80
        : this.currentWeather === 'berawan'
          ? 0.56
          : this.currentWeather === 'pasca_hujan'
            ? 0.36
            : 0.24;
    const targetStormFactor = this.currentWeather === 'hujan'
      ? 1.0
      : this.currentWeather === 'mendung'
        ? 0.72
        : 0.0;

    this.currentCloudWeatherScale += (targetWeatherScale - this.currentCloudWeatherScale) * lerpRate;
    this.currentCloudVeilCoverage += (targetVeilCoverage - this.currentCloudVeilCoverage) * lerpRate;
    this.currentStormFactor += (targetStormFactor - this.currentStormFactor) * lerpRate;

    const cloudSunVis = isNight ? 0.0 : THREE.MathUtils.smoothstep(_sunDir.y, -0.02, 0.18);

    // Sunlit cloud crown color vs cool atmospheric shadow underside color
    if (isNight) {
      _tmpColorA.setHex(0x334155); // Subtle moonlit silver-slate top
      _tmpColorB.setHex(0x0F172A); // Deep night underside
    } else {
      _tmpColorA.copy(this.currentSunColor).lerp(_tmpColorC.setHex(0xFFFFFF), isSenja || isSore ? 0.35 : 0.68);
      _tmpColorB.copy(this.currentHemiSkyColor).lerp(_tmpColorC.setHex(0x64748B), 0.38);
      if (isSenja || isSore) {
        _tmpColorB.lerp(_tmpColorC.setHex(0x7C6B98), 0.35);
      }
      if (this.currentStormFactor > 0.01) {
        _tmpColorA.lerp(_tmpColorC.setHex(0x64748B), this.currentStormFactor * 0.74);
        _tmpColorB.lerp(_tmpColorC.setHex(0x1E293B), this.currentStormFactor * 0.82);
      }
    }

    if (this.cumulusCloudMat) {
      const u = this.cumulusCloudMat.uniforms;
      u.uSunDir.value.copy(_sunDir);
      u.uSunColor.value.copy(this.currentSunColor);
      u.uCloudTopColor.value.copy(_tmpColorA);
      u.uCloudShadowColor.value.copy(_tmpColorB);
      u.uSkyColor.value.copy(this.currentSkyColor);
      u.uFogColor.value.copy(this.currentFogColor);
      u.uWeatherScale.value = this.currentCloudWeatherScale;
      u.uSunVisibility.value = cloudSunVis;
      u.uStormFactor.value = this.currentStormFactor;
    }

    if (this.skyVeilMat) {
      const vu = this.skyVeilMat.uniforms;
      vu.uSunDir.value.copy(_sunDir);
      vu.uSunColor.value.copy(this.currentSunColor);
      vu.uVeilLitColor.value.copy(_tmpColorA);
      vu.uVeilShadowColor.value.copy(_tmpColorB);
      vu.uCloudCoverage.value = this.currentCloudVeilCoverage;
      vu.uSunVisibility.value = cloudSunVis;
      vu.uStormFactor.value = this.currentStormFactor;
    }

    // Update Celestial Sky Discs (Sun + Warm Aura + Soft Corona, Moon)
    if (this.sunDiscGroup && this.sunCoreMat && this.sunHaloSprite) {
      const sunVisibility = isNight || this.currentWeather === 'hujan' || this.currentWeather === 'mendung'
        ? 0.0
        : (this.currentWeather === 'berawan' ? 0.45 : 1.0) * THREE.MathUtils.smoothstep(_sunDir.y, 0.02, 0.22);
      this.sunDiscGroup.visible = sunVisibility > 0.02;
      if (this.sunDiscGroup.visible) {
        this.sunDiscGroup.position.set(
          this.playerPosition.x + _sunDir.x * 145,
          this.playerPosition.y + _sunDir.y * 145,
          this.playerPosition.z + _sunDir.z * 145
        );
        this.sunCoreMat.color.copy(this.currentSunColor).lerp(_tmpColorB.setHex(0xFFFBE6), 0.42);
        this.sunCoreMat.opacity = 0.96 * sunVisibility;

        const haloMat = this.sunHaloSprite.material as THREE.SpriteMaterial;
        haloMat.color.copy(this.currentSunColor).lerp(_tmpColorB.setHex(0xFDE68A), 0.38);
        haloMat.opacity = (isSenja || isSore ? 0.72 : 0.52) * sunVisibility;

        if (this.sunAuraSprite) {
          const auraMat = this.sunAuraSprite.material as THREE.SpriteMaterial;
          auraMat.color.copy(this.currentSunColor).lerp(_tmpColorB.setHex(0xFDE047), isSenja || isSore ? 0.2 : 0.35);
          auraMat.opacity = (isSenja || isSore ? 0.85 : 0.62) * sunVisibility;
        }
      }
    }
    if (this.moonMesh) {
      const moonVis = isNight && this.currentWeather !== 'hujan' ? 0.92 : 0.0;
      this.moonMesh.visible = moonVis > 0.02;
      if (this.moonMesh.visible) {
        this.moonMesh.position.set(
          this.playerPosition.x - 75,
          this.playerPosition.y + 82,
          this.playerPosition.z - 55
        );
        (this.moonMesh.material as THREE.MeshBasicMaterial).opacity = moonVis;
      }
    }

    // 6. Dynamic Road Wetness & Puddle Water Decals
    const wetRoughness = 0.88 - this.currentGroundWetness * 0.62;
    const wetMetalness = 0.05 + this.currentGroundWetness * 0.15;
    for (const mat of this.asphaltRoadMaterials) {
      mat.roughness = wetRoughness;
      mat.metalness = wetMetalness;
    }

    if (this.qualityConfig.enableAtmosphereFX) {
      for (const puddle of this.groundPuddles) {
        const pMat = puddle.material as THREE.MeshBasicMaterial;
        pMat.opacity = this.currentGroundWetness * 0.58;
        puddle.visible = this.currentGroundWetness > 0.05;
      }

      // 6b. Environment-Matched Volumetric Sunbeams
      const isSunlit = !isNight && this.currentWeather !== 'hujan' && this.currentWeather !== 'mendung';
      const baseBeamOpacity = this.currentWeather === 'pasca_hujan' ? 0.16
        : (isSenja || isSore || isMorning) ? 0.13
        : this.currentWeather === 'berawan' ? 0.04
        : 0.07;
      this.targetGodRaysOpacity = isSunlit ? baseBeamOpacity : 0.0;
      this.currentGodRaysOpacity += (this.targetGodRaysOpacity - this.currentGodRaysOpacity) * lerpRate;

      if (this.godRaysGroup) {
        this.godRaysGroup.visible = this.currentGodRaysOpacity > 0.004;
        if (this.godRaysGroup.visible) {
          this.godRaysGroup.position.set(
            this.playerPosition.x + _sunDir.x * 24,
            this.playerPosition.y + 25,
            this.playerPosition.z + _sunDir.z * 24
          );
          _sunQuat.setFromUnitVectors(_sunUp, _sunDir);
          this.godRaysGroup.quaternion.copy(_sunQuat);

          _rayColor.copy(this.currentSunColor).lerp(_tmpColorB.setHex(0xFFE7A3), 0.35);
          for (const ray of this.godRaysMeshes) {
            const sMat = ray.material as THREE.ShaderMaterial;
            if (sMat.uniforms?.uOpacity && sMat.uniforms?.uColor) {
              sMat.uniforms.uOpacity.value = this.currentGodRaysOpacity;
              sMat.uniforms.uColor.value.copy(_rayColor);
            }
          }
        }
      }
    } else {
      if (this.godRaysGroup) this.godRaysGroup.visible = false;
    }

    // 7. Natural Procedural Web Audio Ambient Soundscapes Update
    sound.updateAmbientAudio(timeOfDay, this.currentWeather, this.playerPosition.z, delta);
  }

  // Camera update supporting First-Person Perspective (Sudut Pandang Orang Pertama) and Third-Person with buttery smooth frame-rate independent interpolation
  public updateCamera(delta: number = 0.016, targetLookAt?: THREE.Vector3) {
    const safeDelta = Math.min(0.05, Math.max(0.001, delta));
    const lerpRate = 1 - Math.exp(-16.0 * safeDelta);
    const lerpRateFpp = 1 - Math.exp(-24.0 * safeDelta);

    // If dialog focus on NPC or interactive object
    if (this.isDialogFocus && targetLookAt) {
      if (this.player && this.player.root) {
        this.player.root.visible = false;
      }

      // Determine proper head/eye level:
      // Sculpted humanoid characters stand ~1.82m tall with face/eyes at root.y + 1.54m
      const headY = targetLookAt.y < 0.9 ? targetLookAt.y + 1.54 : targetLookAt.y;

      // Position camera in front of the NPC along vector towards player position
      const dx = this.playerPosition.x - targetLookAt.x;
      const dz = this.playerPosition.z - targetLookAt.z;
      const horizDist = Math.hypot(dx, dz) || 1.0;
      
      // Stand at comfortable speaking distance (2.0m to 2.4m)
      const talkDist = Math.max(1.8, Math.min(2.4, horizDist));
      const targetCamX = targetLookAt.x + (dx / horizDist) * talkDist;
      const targetCamZ = targetLookAt.z + (dz / horizDist) * talkDist;
      // Camera height at natural eye level (never close to ground!)
      const targetCamY = Math.max(1.52, Math.max(headY + 0.06, this.playerPosition.y + 1.62));

      const targetLookX = targetLookAt.x;
      const targetLookY = headY;
      const targetLookZ = targetLookAt.z;

      this.camera.position.x += (targetCamX - this.camera.position.x) * lerpRate;
      this.camera.position.y += (targetCamY - this.camera.position.y) * lerpRate;
      this.camera.position.z += (targetCamZ - this.camera.position.z) * lerpRate;
      this.currentLookTarget.x += (targetLookX - this.currentLookTarget.x) * lerpRate;
      this.currentLookTarget.y += (targetLookY - this.currentLookTarget.y) * lerpRate;
      this.currentLookTarget.z += (targetLookZ - this.currentLookTarget.z) * lerpRate;
      this.camera.lookAt(this.currentLookTarget);

      // Keep cameraYaw and cameraPitch smoothly aligned with this dialogue gaze
      // so when dialogue exits, camera seamlessly stays facing the character!
      const toLookX = targetLookX - this.camera.position.x;
      const toLookY = targetLookY - this.camera.position.y;
      const toLookZ = targetLookZ - this.camera.position.z;
      const toLookHoriz = Math.hypot(toLookX, toLookZ) || 0.001;
      this.cameraYaw = Math.atan2(toLookX, toLookZ);
      this.cameraPitch = -Math.atan2(toLookY, toLookHoriz);
      return;
    }

    if (this.isFirstPerson) {
      // In First-Person Perspective: HIDE player model completely so it never blocks view
      if (this.player && this.player.root) {
        this.player.root.visible = false;
      }
      this.targetPlayerRotationY = this.cameraYaw;
      this.playerRotationY = this.cameraYaw;

      // Position camera precisely at eye level slightly forward along look direction
      const cosPitch = Math.cos(this.cameraPitch);
      const sinPitch = Math.sin(this.cameraPitch);
      const sinYaw = Math.sin(this.cameraYaw);
      const cosYaw = Math.cos(this.cameraYaw);

      const eyeX = this.playerPosition.x + 0.08 * sinYaw;
      const eyeY = this.playerPosition.y + 1.66;
      const eyeZ = this.playerPosition.z + 0.08 * cosYaw;

      if (!this.isCameraInitialized) {
        this.camera.position.set(eyeX, eyeY, eyeZ);
        this.isCameraInitialized = true;
      } else {
        this.camera.position.x += (eyeX - this.camera.position.x) * lerpRateFpp;
        this.camera.position.y += (eyeY - this.camera.position.y) * lerpRateFpp;
        this.camera.position.z += (eyeZ - this.camera.position.z) * lerpRateFpp;
      }

      // Look target vector in front of player
      const lookDist = 20.0;
      const targetLookX = this.camera.position.x + lookDist * sinYaw * cosPitch;
      const targetLookY = this.camera.position.y - lookDist * sinPitch;
      const targetLookZ = this.camera.position.z + lookDist * cosYaw * cosPitch;

      this.currentLookTarget.set(targetLookX, targetLookY, targetLookZ);
      this.camera.lookAt(this.currentLookTarget);
    } else {
      // Third-Person Orbit Follow Camera
      if (this.player && this.player.root) {
        this.player.root.visible = true;
      }

      const focusX = this.playerPosition.x;
      const focusY = this.playerPosition.y + 1.32;
      const focusZ = this.playerPosition.z;

      const cosPitch = Math.cos(this.cameraPitch);
      const sinPitch = Math.sin(this.cameraPitch);
      const sinYaw = Math.sin(this.cameraYaw);
      const cosYaw = Math.cos(this.cameraYaw);

      const targetCamX = focusX - this.cameraDistance * cosPitch * sinYaw;
      const targetCamY = Math.max(0.28, focusY + this.cameraDistance * sinPitch);
      const targetCamZ = focusZ - this.cameraDistance * cosPitch * cosYaw;

      const lookAheadDist = 12.0;
      const targetLookX = targetCamX + lookAheadDist * sinYaw * cosPitch;
      const targetLookY = targetCamY - lookAheadDist * sinPitch;
      const targetLookZ = targetCamZ + lookAheadDist * cosYaw * cosPitch;

      if (!this.isCameraInitialized) {
        this.camera.position.set(targetCamX, targetCamY, targetCamZ);
        this.currentLookTarget.set(targetLookX, targetLookY, targetLookZ);
        this.isCameraInitialized = true;
      } else {
        this.camera.position.x += (targetCamX - this.camera.position.x) * lerpRate;
        this.camera.position.y += (targetCamY - this.camera.position.y) * lerpRate;
        this.camera.position.z += (targetCamZ - this.camera.position.z) * lerpRate;

        this.currentLookTarget.x += (targetLookX - this.currentLookTarget.x) * lerpRate;
        this.currentLookTarget.y += (targetLookY - this.currentLookTarget.y) * lerpRate;
        this.currentLookTarget.z += (targetLookZ - this.currentLookTarget.z) * lerpRate;
      }

      this.camera.lookAt(this.currentLookTarget);
    }
  }

  public getRecommendedQuality(): GraphicsQuality {
    if (this.isSoftwareGl) return 'low';
    if (this.isMobileDevice) return 'medium';
    return 'high';
  }

  private updateTreeLod(nowMs: number) {
    if (nowMs - this.lastLodUpdateMs < 180) return;
    this.lastLodUpdateMs = nowMs;
    const maxDistSq = this.qualityConfig.treeDetailDistSq;
    const px = this.playerPosition.x;
    const pz = this.playerPosition.z;
    for (let i = 0; i < this.treeLodEntries.length; i++) {
      const entry = this.treeLodEntries[i];
      const dx = entry.x - px;
      const dz = entry.z - pz;
      const showDetail = dx * dx + dz * dz <= maxDistSq;
      const nodes = entry.detailNodes;
      for (let j = 0; j < nodes.length; j++) {
        if (nodes[j].visible !== showDetail) {
          nodes[j].visible = showDetail;
        }
      }
    }
  }

  // Main render loop step
  public tick(timeOfDay: number) {
    const delta = Math.min(0.05, this.clock.getDelta());
    const elapsedTime = this.clock.getElapsedTime();
    const nowMs = performance.now();

    // Update smooth pickup animations for trash, pests, and sapu-sapu (zero allocations)
    if (this.activePickupAnimations.length > 0) {
      _tmpVecA.set(this.playerPosition.x, this.playerPosition.y + 1.15, this.playerPosition.z);
      for (let i = this.activePickupAnimations.length - 1; i >= 0; i--) {
        const anim = this.activePickupAnimations[i];
        anim.progress += delta / anim.duration;
        const t = Math.min(1.0, anim.progress);

        anim.mesh.position.lerpVectors(anim.startPos, _tmpVecA, t);
        anim.mesh.position.y += Math.sin(t * Math.PI) * 0.75; // parabolic arc

        anim.mesh.rotation.y += delta * 14.0;
        anim.mesh.rotation.x += delta * 10.0;
        const scale = Math.max(0, 1.0 - t * t);
        anim.mesh.scale.set(scale, scale, scale);

        if (t >= 1.0) {
          if (anim.onComplete) {
            anim.onComplete();
          }
          this.activePickupAnimations.splice(i, 1);
        }
      }
    }

    // Kebun Warga: Animate active garden pests (hama tanaman)
    this.gardenPests.forEach((pest) => {
      if (!pest.isCleared && pest.mesh) {
        if (pest.type === 'belalang') {
          // Hopping up and down on plants
          pest.mesh.position.y = pest.baseY + Math.abs(Math.sin(elapsedTime * 4.2 + pest.animOffset)) * 0.32;
          pest.mesh.rotation.y = Math.sin(elapsedTime * 2.0 + pest.animOffset) * 0.35;
        } else if (pest.type === 'ulat') {
          // Crawling accordion squish
          const squish = 1.0 + Math.sin(elapsedTime * 4.5 + pest.animOffset) * 0.18;
          pest.mesh.scale.set(1.0 / Math.sqrt(squish), 1.0, squish);
        } else if (pest.type === 'wereng') {
          // Fast twitching on leaf stems
          pest.mesh.position.y = pest.baseY + Math.sin(elapsedTime * 6.5 + pest.animOffset) * 0.08;
          pest.mesh.rotation.z = Math.sin(elapsedTime * 8.0 + pest.animOffset) * 0.15;
        } else if (pest.type === 'kepik') {
          // Gentle hovering and wing fluttering
          pest.mesh.position.y = pest.baseY + Math.sin(elapsedTime * 3.2 + pest.animOffset) * 0.12;
          pest.mesh.rotation.y += 0.015;
        } else if (pest.type === 'siput') {
          // Slow sway
          pest.mesh.rotation.y = Math.sin(elapsedTime * 1.2 + pest.animOffset) * 0.2;
        }
      }
    });

    // Player model update with shortest-angle exponential turning & subtle turn banking
    const safeDelta = Math.min(0.05, Math.max(0.001, delta));
    let turnDiff = this.targetPlayerRotationY - this.playerRotationY;
    while (turnDiff < -Math.PI) turnDiff += Math.PI * 2;
    while (turnDiff > Math.PI) turnDiff -= Math.PI * 2;
    if (!this.isFirstPerson) {
      this.playerRotationY += turnDiff * (1 - Math.exp(-14.0 * safeDelta));
    }
    const targetLeanZ = this.isMoving
      ? THREE.MathUtils.clamp(-turnDiff * 0.09 * Math.min(1.4, this.currentSpeedRatio), -0.075, 0.075)
      : 0;
    this.player.root.rotation.z += (targetLeanZ - this.player.root.rotation.z) * (1 - Math.exp(-12.0 * safeDelta));

    this.player.root.position.copy(this.playerPosition);
    this.player.root.rotation.y = this.playerRotationY;
    this.player.root.visible = !this.isFirstPerson;
    this.player.updateAnimation(
      elapsedTime,
      this.isMoving,
      Math.max(0.55, this.currentSpeedRatio || (this.isRunning ? 1.6 : 1.0)),
      this.isFishing,
      this.isCleaning,
      this.isJumping,
      this.currentWudhuStep
    );

    // Check if player is wading/stepping in river or empang water
    const pX = this.playerPosition.x;
    const pZ = this.playerPosition.z;
    const pY = this.playerPosition.y;
    const onBridge1 = pX >= -27.8 && pX <= -22.2 && pZ >= 17.8 && pZ <= 32.2;
    const onBridge2 = pX >= 22.2 && pX <= 27.8 && pZ >= 17.8 && pZ <= 32.2;
    const inRiverChannel = pZ >= 18.5 && pZ <= 31.5 && !onBridge1 && !onBridge2;
    const inEmpangChannel = (pX - 22) * (pX - 22) + (pZ - 76) * (pZ - 76) <= 256;
    const isInWater = (inRiverChannel || inEmpangChannel) && pY <= 0.12;

    if (isInWater && (this.isMoving || this.isJumping)) {
      const now = Date.now();
      const stepInterval = this.isRunning ? 180 : 270;
      if (now - this.lastWaterStepTime > stepInterval) {
        this.lastWaterStepTime = now;
        this.triggerWaterStepSplash(pX, pY, pZ, this.isRunning);
      }
    }

    // Kunti hovering animation
    if (this.kunti.root.visible) {
      this.kunti.updateAnimation(elapsedTime, false);
    }

    const npcTurnFast = 1 - Math.exp(-5.0 * safeDelta);
    const npcTurnSlow = 1 - Math.exp(-2.5 * safeDelta);

    // Pak RT animation and reactive greeting turn
    if (this.pakRT) {
      this.pakRT.updateAnimation(elapsedTime, false);
      const dx = this.playerPosition.x - this.pakRT.root.position.x;
      const dz = this.playerPosition.z - this.pakRT.root.position.z;
      if (dx * dx + dz * dz < 9.0 * 9.0) {
        const targetAngle = Math.atan2(dx, dz);
        let angleDiff = targetAngle - this.pakRT.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.pakRT.root.rotation.y += angleDiff * npcTurnFast;
      } else {
        let angleDiff = 0 - this.pakRT.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.pakRT.root.rotation.y += angleDiff * npcTurnSlow;
      }
    }

    // Senja animation and reactive greeting turn in Taman Bunga
    if (this.senja) {
      this.senja.updateAnimation(elapsedTime, false);
      const dx = this.playerPosition.x - this.senja.root.position.x;
      const dz = this.playerPosition.z - this.senja.root.position.z;
      if (dx * dx + dz * dz < 9.0 * 9.0) {
        const targetAngle = Math.atan2(dx, dz);
        let angleDiff = targetAngle - this.senja.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.senja.root.rotation.y += angleDiff * npcTurnFast;
      } else {
        const defaultAngle = -Math.PI / 2;
        let angleDiff = defaultAngle - this.senja.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.senja.root.rotation.y += angleDiff * npcTurnSlow;
      }
    }

    // Bas fishing idle animation
    if (this.bas) {
      this.bas.updateAnimation(elapsedTime, false, 1.0, true);
    }

    // Bu Tejo idle animation and reactive greeting turn in Warteg Bahari
    if (this.buTejo) {
      this.buTejo.updateAnimation(elapsedTime, false);
      const dx = this.playerPosition.x - this.buTejo.root.position.x;
      const dz = this.playerPosition.z - this.buTejo.root.position.z;
      if (dx * dx + dz * dz < 7.5 * 7.5) {
        const targetAngle = Math.atan2(dx, dz);
        let angleDiff = targetAngle - this.buTejo.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.buTejo.root.rotation.y += angleDiff * npcTurnFast;
      } else {
        const defaultAngle = 0;
        let angleDiff = defaultAngle - this.buTejo.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.buTejo.root.rotation.y += angleDiff * npcTurnSlow;
      }
    }

    // Mbak Hana idle animation and reactive greeting turn in Toko Bunga
    if (this.hana) {
      this.hana.updateAnimation(elapsedTime, false);
      const dx = this.playerPosition.x - this.hana.root.position.x;
      const dz = this.playerPosition.z - this.hana.root.position.z;
      if (dx * dx + dz * dz < 7.5 * 7.5) {
        const targetAngle = Math.atan2(dx, dz);
        let angleDiff = targetAngle - this.hana.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.hana.root.rotation.y += angleDiff * npcTurnFast;
      } else {
        const defaultAngle = 0;
        let angleDiff = defaultAngle - this.hana.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.hana.root.rotation.y += angleDiff * npcTurnSlow;
      }
    }

    // Ustadz Mansur idle animation and reactive greeting turn in Mushola
    if (this.ustadz) {
      this.ustadz.updateAnimation(elapsedTime, false);
      const dx = this.playerPosition.x - this.ustadz.root.position.x;
      const dz = this.playerPosition.z - this.ustadz.root.position.z;
      if (dx * dx + dz * dz < 7.0 * 7.0) {
        const targetAngle = Math.atan2(dx, dz);
        let angleDiff = targetAngle - this.ustadz.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.ustadz.root.rotation.y += angleDiff * npcTurnFast;
      } else {
        const defaultAngle = Math.PI / 2;
        let angleDiff = defaultAngle - this.ustadz.root.rotation.y;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        this.ustadz.root.rotation.y += angleDiff * npcTurnSlow;
      }
    }

    // Animate river and empang water gentle bobbing (always above ground level!)
    this.riverWaterMeshes.forEach((water, idx) => {
      water.position.y = 0.05 + Math.sin(elapsedTime * 2.2 + idx) * 0.012;
    });

    if (this.empangWaterMesh) {
      this.empangWaterMesh.position.y = 0.06 + Math.sin(elapsedTime * 1.6) * 0.012;
    }

    // Dynamic waterfall cascades, spray droplets, river mist, surface foam current, and expanding ripples
    this.updateWaterEffects(elapsedTime, delta, timeOfDay);

    // Animate floating trash items bobbing on the water surface
    this.trashMeshes.forEach((group, id) => {
      const hash = id.charCodeAt(0) || 1;
      group.position.y = 0.04 + Math.sin(elapsedTime * 2.5 + hash) * 0.012;
      group.rotation.y += delta * 0.35;
    });

    // Animate Sapu-Sapu ripple pulses
    this.sapuSapuMeshes.forEach((group) => {
      const pulse = 1.0 + Math.sin(elapsedTime * 5) * 0.2;
      group.scale.set(pulse, 1, pulse);
    });

    // Update Living Nature: All Foliage Shaders (Grass, Wildflowers, Ilalang), Tree Canopies & Wandering Villagers
    for (const u of this.foliageUniformsList) {
      u.uTime.value = elapsedTime;
      u.uWindStrength.value = this.currentWindStrength;
      u.uSunDir.value.copy(this.currentSunDir);
      u.uSunColor.value.copy(this.currentSunColor);
    }
    this.updateRoamingNpcs(delta, elapsedTime);
    this.updateTreeCanopySway(elapsedTime);
    this.updateTreeLod(nowMs);
    this.updateFallingLeaves(delta, elapsedTime);
    this.updateEnvironmentalCreatures(elapsedTime, delta);
    this.updateRiverMist(delta, timeOfDay);

    // Drift clouds smoothly in GPU shader (zero per-frame JS allocations or matrix loops)
    this.cloudWindDrift += delta * (this.currentWeather === 'hujan' ? 2.4 : 1.05) * (0.8 + this.currentWindStrength * 0.22);
    if (this.cumulusCloudMat) {
      this.cumulusCloudMat.uniforms.uTime.value = elapsedTime;
      this.cumulusCloudMat.uniforms.uCloudDrift.value = this.cloudWindDrift;
    }
    if (this.skyVeilMat && this.skyVeilMesh) {
      this.skyVeilMat.uniforms.uTime.value = elapsedTime;
      this.skyVeilMat.uniforms.uCloudDrift.value = this.cloudWindDrift;
      this.skyVeilMesh.position.set(this.playerPosition.x, 4, this.playerPosition.z);
    }

    // Dynamic Weather Timer & Rain Particle Streaks Update
    this.weatherTimer += delta;
    if (this.weatherTimer >= this.weatherIntervalDuration) {
      this.weatherTimer = 0;
      this.switchRandomWeather();
    }
    this.updateRainParticles(delta);

    this.updateTimeAndWeather(timeOfDay, delta);
    this.updateCamera(delta, this.isDialogFocus ? this.dialogTargetPos : undefined);

    // Update mission guide trail & beacon animations
    this.animateGuideTrail(elapsedTime, delta);

    this.renderer.render(this.scene, this.camera);
  }

  // Initialize Glowing 3D Destination Beacon with rotating energy rings and floating 3D pointer
  private initDestinationBeacon() {
    this.destinationBeacon = new THREE.Group();
    this.destinationBeacon.visible = false;

    // 1. Concentric pulsing ground target rings (flat on floor, never obscures character or clips ceilings)
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x10B981,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.1, 32), ringMat1);
    ring1.rotation.x = -Math.PI / 2;
    ring1.position.y = 0.04;

    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x38BDF8,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.55, 32), ringMat2);
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.y = 0.05;

    // Inner subtle glowing target circle on the ground
    const discMat = new THREE.MeshBasicMaterial({
      color: 0x059669,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.65, 32), discMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.03;

    this.beaconRings.push(ring1, ring2, disc);
    this.destinationBeacon.add(ring1, ring2, disc);

    this.scene.add(this.destinationBeacon);
  }

  // Set or clear active mission target destination
  public setMissionTarget(target: { x: number; z: number; label?: string } | null) {
    this.guideTarget = target;
    if (!target) {
      this.clearGuideTrail();
      if (this.destinationBeacon) {
        this.destinationBeacon.visible = false;
      }
      return;
    }

    if (this.destinationBeacon) {
      this.destinationBeacon.position.set(target.x, 0, target.z);
      this.destinationBeacon.visible = true;
    }

    this.rebuildGuideTrail();
  }

  // Clear guide dots
  private clearGuideTrail() {
    while (this.guideTrailGroup.children.length > 0) {
      const child = this.guideTrailGroup.children[0];
      this.guideTrailGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        if (child.geometry) child.geometry.dispose();
      }
    }
    this.guideDots = [];
  }

  // Generate glowing breadcrumb dots along the ground from player to destination
  private rebuildGuideTrail() {
    this.clearGuideTrail();
    if (!this.guideTarget) return;

    const startX = this.playerPosition.x;
    const startZ = this.playerPosition.z;
    const targetX = this.guideTarget.x;
    const targetZ = this.guideTarget.z;

    const dx = targetX - startX;
    const dz = targetZ - startZ;
    const dist = Math.sqrt(dx * dx + dz * dz);

    // If already very close to the destination (within 2.8m), hide trail immediately!
    if (dist < 2.8) {
      if (this.destinationBeacon) {
        this.destinationBeacon.visible = false;
      }
      return;
    }

    // Dot spacing along line ~ 1.3 meters
    const spacing = 1.3;
    const count = Math.min(48, Math.floor(dist / spacing));
    if (count <= 1) return;

    const dotGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12);
    const dotMat = new THREE.MeshStandardMaterial({
      color: 0x10B981,
      emissive: 0x059669,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    });

    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1);
      const px = startX + dx * t;
      const pz = startZ + dz * t;
      const py = this.getElevationAt(px, pz) + 0.035;

      const dotMesh = new THREE.Mesh(dotGeo, dotMat);
      dotMesh.position.set(px, py, pz);

      // Orient slightly towards destination
      const angle = Math.atan2(dx, dz);
      dotMesh.rotation.y = angle;

      this.guideTrailGroup.add(dotMesh);
      this.guideDots.push({
        mesh: dotMesh,
        baseScale: 1.0,
        offset: i * 0.25,
      });
    }
  }

  // Dynamic animation and auto-refresh of trail
  private lastTrailRebuildTime: number = 0;
  private animateGuideTrail(elapsedTime: number, delta: number) {
    if (!this.guideTarget) return;

    const curX = this.playerPosition.x;
    const curZ = this.playerPosition.z;
    const tX = this.guideTarget.x;
    const tZ = this.guideTarget.z;
    const distToTarget = Math.sqrt((tX - curX) * (tX - curX) + (tZ - curZ) * (tZ - curZ));

    // If player arrived at target (less than 3.2m), instantly hide the guide trail and beacon!
    if (distToTarget < 3.2) {
      if (this.guideTrailGroup.children.length > 0) {
        this.clearGuideTrail();
      }
      if (this.destinationBeacon && this.destinationBeacon.visible) {
        this.destinationBeacon.visible = false;
      }
      return;
    } else {
      if (this.destinationBeacon && !this.destinationBeacon.visible) {
        this.destinationBeacon.visible = true;
      }
    }

    // Refresh trail layout as player walks around every ~0.65s or if empty
    const now = Date.now();
    if (now - this.lastTrailRebuildTime > 650 || this.guideDots.length === 0) {
      this.lastTrailRebuildTime = now;
      this.rebuildGuideTrail();
    }

    // Flowing wave animation on breadcrumbs (moving arrows towards goal)
    for (const dot of this.guideDots) {
      const wave = Math.sin(elapsedTime * 6.0 - dot.offset);
      const scale = 0.85 + Math.max(0, wave) * 0.45;
      dot.mesh.scale.set(scale, 1.0, scale);
    }

    // Animate beacon ground rings smoothly on the floor
    if (this.destinationBeacon && this.destinationBeacon.visible) {
      if (this.beaconRings[0]) {
        this.beaconRings[0].rotation.z += delta * 1.5;
        const pulse1 = 1.0 + Math.sin(elapsedTime * 3.5) * 0.12;
        this.beaconRings[0].scale.set(pulse1, pulse1, pulse1);
      }
      if (this.beaconRings[1]) {
        this.beaconRings[1].rotation.z -= delta * 1.2;
        const pulse2 = 1.0 + Math.cos(elapsedTime * 3.5) * 0.15;
        this.beaconRings[1].scale.set(pulse2, pulse2, pulse2);
      }
      if (this.beaconRings[2]) {
        const pulse3 = 1.0 + Math.sin(elapsedTime * 4.0) * 0.08;
        this.beaconRings[2].scale.set(pulse3, pulse3, pulse3);
      }
    }
  }

  public setWudhuActive(active: boolean, step: number = 0) {
    this.currentWudhuStep = active ? step : 0;
    this.wudhuWaterStreams.forEach((stream) => {
      stream.visible = active;
    });
    this.wudhuHandles.forEach((handle) => {
      handle.rotation.y = active ? Math.PI / 4 : 0;
    });
  }

  public dispose() {
    window.removeEventListener('resize', this.onResize);
    sound.stopRainSound();

    const textures: (THREE.Texture | null | undefined)[] = [
      this.villageGrassTexture,
      this.villageGrassBumpTexture,
      this.godRayTexture,
      this.sunHaloTexture,
      this.sunAuraTexture,
      this.riverWaterTexture,
      this.riverBedTexture,
      this.terracottaRoofTexture,
      this.teakWoodGrainTexture,
      this.plasterWallTexture,
      this.stoneMasonryTexture,
      this.watermelonRindTexture,
      this.leaderboardCanvasTexture,
    ];
    for (const tex of textures) {
      if (tex) tex.dispose();
    }

    if (this.scene.environment) {
      this.scene.environment.dispose();
    }

    if (this.waterFoamPoints) {
      this.waterFoamPoints.geometry.dispose();
      (this.waterFoamPoints.material as THREE.Material).dispose();
    }
    if (this.waterStepSplashPoints) {
      this.waterStepSplashPoints.geometry.dispose();
      (this.waterStepSplashPoints.material as THREE.Material).dispose();
    }
    if (this.ambientPollenPoints) {
      this.ambientPollenPoints.geometry.dispose();
      (this.ambientPollenPoints.material as THREE.Material).dispose();
    }
    if (this.rainPoints) {
      this.rainPoints.geometry.dispose();
      (this.rainPoints.material as THREE.Material).dispose();
    }
    if (this.fallingLeavesPoints) {
      this.fallingLeavesPoints.geometry.dispose();
      (this.fallingLeavesPoints.material as THREE.Material).dispose();
    }
    this.waterRipplePool.forEach((r) => {
      r.mesh.geometry.dispose();
      (r.mesh.material as THREE.Material).dispose();
    });
    this.stairBaseRipples.forEach((r) => {
      r.mesh.geometry.dispose();
      (r.mesh.material as THREE.Material).dispose();
    });
    this.floraGeoCache.forEach((geo) => geo.dispose());
    this.floraGeoCache.clear();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        if (obj.geometry) obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else if (obj.material) {
          obj.material.dispose();
        }
      }
    });
    this.renderer.dispose();
  }
}
