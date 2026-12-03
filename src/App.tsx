import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { VillageWorld } from './game/VillageWorld';
import { HUD } from './components/HUD';
import { Minimap } from './components/Minimap';
import { DialogueModal, DialogueLine } from './components/DialogueModal';
import { FishingMinigame } from './components/FishingMinigame';
import { UpgradeModal } from './components/UpgradeModal';
import { PrologueModal } from './components/PrologueModal';
import { WudhuModal } from './components/WudhuModal';
import { LemariMusholaModal } from './components/LemariMusholaModal';
import { NatureQuizModal } from './components/NatureQuizModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { RecyclingCenterModal } from './components/RecyclingCenterModal';
import { EnvironmentalBulletinModal } from './components/EnvironmentalBulletinModal';
import { SmaQuizModal } from './components/SmaQuizModal';
import { PauseModal } from './components/PauseModal';
import { GameCursor } from './components/GameCursor';
import { MobileControls } from './components/MobileControls';
import {
  PlayerInventory,
  DayMission,
  TrashItem,
  SapuSapuSpot,
  CaughtFish,
  GameSaveState,
  LeaderboardEntry,
  CollectedWaste,
  WeatherType,
  GraphicsQuality,
} from './types/game';
import {
  INITIAL_DAY_MISSIONS,
  WORLD_LOCATIONS,
  EMPANG_BOUNDS,
  INITIAL_LEADERBOARD,
} from './game/constants';
import { sound } from './game/soundSystem';
import { GardenPest } from './game/VillageWorld';

const STORAGE_KEY = 'penjaga_sungai_save_v1';
const QUALITY_STORAGE_KEY = 'penjaga_sungai_quality_v1';
const QUALITY_ORDER: GraphicsQuality[] = ['low', 'medium', 'high', 'ultra'];

// Pre-allocated scratch vectors for zero-GC animation loop
const _camFwd = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();

const getTrashIcon = (type: string): string => {
  switch (type) {
    case 'bottle': return '🧴';
    case 'can': return '🥫';
    case 'food_waste': return '🍎';
    case 'glass_bottle': return '🍾';
    case 'battery': return '🔋';
    case 'rotten_fruit': return '🍌';
    case 'plastic_bag': return '🛍️';
    case 'oil_bottle': return '🛢️';
    case 'dry_leaves': return '🍂';
    default: return '📦';
  }
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<VillageWorld | null>(null);
  const requestRef = useRef<number | 0>(0);

  // Game UI States
  const [showPrologue, setShowPrologue] = useState(true);
  const [showShop, setShowShop] = useState(false);
  const [showFishing, setShowFishing] = useState(false);
  const [showNatureQuiz, setShowNatureQuiz] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showRecyclingCenter, setShowRecyclingCenter] = useState(false);
  const [showBulletinModal, setShowBulletinModal] = useState(false);
  const [showSmaQuiz, setShowSmaQuiz] = useState(false);
  const [smaQuestionIndex, setSmaQuestionIndex] = useState(0);
  const [pestsClearedCount, setPestsClearedCount] = useState(0);
  const [hasSignedPetition, setHasSignedPetition] = useState(false);
  const [dialogueQueue, setDialogueQueue] = useState<DialogueLine[] | null>(null);
  const [salQuote, setSalQuote] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // Collected Raw Waste categorized for the Recycling Center Flowchart
  const [collectedWaste, setCollectedWaste] = useState<CollectedWaste>({
    organik: 2,
    anorganik: 3,
    b3: 1,
    rawItems: [],
  });

  // Leaderboard data with persistence (starts empty until someone takes the challenge)
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>(() => {
    try {
      const saved = localStorage.getItem('penjaga_sungai_leaderboard_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_LEADERBOARD;
  });

  // Laptop Camera Toggle Mode (Mouse Lock / Free Look vs Cursor Selection)
  const [isCameraLocked, setIsCameraLocked] = useState(false);
  const isCameraLockedRef = useRef(false);

  // Pause Menu State
  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false);

  // Sync ref to prevent stale closures inside requestAnimationFrame (only full modals block WASD)
  const isModalOpenRef = useRef(true);
  const dialogueQueueRef = useRef<DialogueLine[] | null>(null);

  useEffect(() => {
    isCameraLockedRef.current = isCameraLocked;
  }, [isCameraLocked]);

  // Time & Day state
  const [currentDay, setCurrentDay] = useState(1);
  const [timeOfDay, setTimeOfDay] = useState(8.0); // 08:00 morning
  const timeOfDayRef = useRef(8.0);
  const lastClockUpdate = useRef(0);
  const lastMinimapUpdate = useRef(0);
  const [money, setMoney] = useState(120000);
  const [missions, setMissions] = useState<DayMission[]>(INITIAL_DAY_MISSIONS);

  // Inventory state
  const [inventory, setInventory] = useState<PlayerInventory>({
    trashBagCount: 0,
    maxTrashBag: 10,
    scoopLevel: 1,
    equippedRod: 'low',
    unlockedRods: ['low'],
    baitCount: 10,
    hasSpecialNet: true,
    caughtFish: [],
  });

  const [equippedSlot, setEquippedSlot] = useState<number>(0); // -1: Tangan Kosong, 0: Serokan, 1: Jaring, 2: Pancing, 3: Umpan
  const [isMuted, setIsMuted] = useState(false);
  const [currentWeather, setCurrentWeather] = useState<WeatherType>('cerah');
  const [recommendedQuality, setRecommendedQuality] = useState<GraphicsQuality>('high');
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(() => {
    try {
      const saved = localStorage.getItem(QUALITY_STORAGE_KEY) as GraphicsQuality | null;
      if (saved && QUALITY_ORDER.includes(saved)) return saved;
    } catch {
      // ignore storage error
    }
    return 'high';
  });

  // Mushola & Wudhu States
  const [hasWudhu, setHasWudhu] = useState(false);
  const hasWudhuRef = useRef(false);
  const [isWearingSarung, setIsWearingSarung] = useState(false);
  const [isHoldingQuran, setIsHoldingQuran] = useState(false);
  const [isWudhuModalOpen, setIsWudhuModalOpen] = useState(false);
  const [isLemariModalOpen, setIsLemariModalOpen] = useState(false);
  const [wudhuNotice, setWudhuNotice] = useState<string | null>(null);
  const wudhuWarningCooldownRef = useRef(false);

  useEffect(() => {
    isPausedRef.current = isPaused;
    const modalOpen =
      showPrologue ||
      isPaused ||
      Boolean(dialogueQueue) ||
      showShop ||
      showFishing ||
      showNatureQuiz ||
      showLeaderboard ||
      showRecyclingCenter ||
      showBulletinModal ||
      showSmaQuiz ||
      isWudhuModalOpen ||
      isLemariModalOpen;
    isModalOpenRef.current = modalOpen;
    dialogueQueueRef.current = dialogueQueue;
    if (modalOpen) {
      keysPressed.current = {};
      mobileMoveRef.current = { right: 0, forward: 0 };
      if (worldRef.current) {
        worldRef.current.isMoving = false;
      }
    }
  }, [showPrologue, isPaused, dialogueQueue, showShop, showFishing, showNatureQuiz, showLeaderboard, showRecyclingCenter, showBulletinModal, showSmaQuiz, isWudhuModalOpen, isLemariModalOpen]);

  // Dynamic World Objects: Trash & Sapu-Sapu
  const [trashItems, setTrashItems] = useState<TrashItem[]>([]);
  const [sapuSapuSpots, setSapuSapuSpots] = useState<SapuSapuSpot[]>([]);

  // Touch / Mobile Detection (shows analog & tap-friendly mobile controls automatically on phones/tablets)
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth < 1024
    );
  });
  const isTouchDeviceRef = useRef(isTouchDevice);

  useEffect(() => {
    const updateTouchMode = () => {
      const touchCapable =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.matchMedia('(pointer: coarse)').matches ||
        window.innerWidth < 1024;
      setIsTouchDevice(touchCapable);
      isTouchDeviceRef.current = touchCapable;
    };
    updateTouchMode();
    window.addEventListener('resize', updateTouchMode);
    return () => window.removeEventListener('resize', updateTouchMode);
  }, []);

  // First-Person vs Third-Person Perspective Mode
  const [isFirstPerson, setIsFirstPerson] = useState<boolean>(true);

  // Player position for React HUD & Minimap
  const [playerPos, setPlayerPos] = useState<THREE.Vector3>(
    new THREE.Vector3(WORLD_LOCATIONS.RUMAH_SAL.x, 0, WORLD_LOCATIONS.RUMAH_SAL.z + 8.5)
  );
  const [playerRotationY, setPlayerRotationY] = useState(0);

  // Controls state
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const mobileMoveRef = useRef<{ right: number; forward: number }>({ right: 0, forward: 0 });
  const isMobileSprintRef = useRef(false);
  const isDraggingMouse = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Empang fishing tracking for quote trigger
  const wasInEmpang = useRef(false);
  const hasEnteredEmpangRef = useRef(false);
  const sessionCaughtFishCount = useRef(0);

  // Helper: Trigger temporary speech quote from Sal
  const triggerSalQuote = useCallback((quote: string) => {
    setSalQuote(quote);
    sound.playDialogBlip('sal');
    setTimeout(() => {
      setSalQuote((prev) => (prev === quote ? null : prev));
    }, 4500);
  }, []);

  // Helper: Toggle First-Person / Third-Person perspective
  const togglePerspective = useCallback(() => {
    if (worldRef.current) {
      const next = worldRef.current.togglePerspective();
      setIsFirstPerson(next);
      sound.playDialogBlip('sal');
      triggerSalQuote(next ? 'Beralih ke Kamera Orang Pertama (FPP)' : 'Beralih ke Kamera Orang Ketiga (TPP)');
    }
  }, [triggerSalQuote]);

  // Helper: Toggle Weather Simulation (Cerah, Berawan, Mendung, Hujan, Pasca Hujan)
  const handleToggleWeather = useCallback(() => {
    if (worldRef.current) {
      const next = worldRef.current.toggleNextWeather();
      setCurrentWeather(next);
      sound.playDialogBlip('sal');
      const labels: Record<WeatherType, string> = {
        cerah: 'Cuaca Berubah: Cerah Alami Hangat!',
        berawan: 'Cuaca Berubah: Berawan Teduh...',
        mendung: 'Cuaca Berubah: Mendung Sejuk...',
        hujan: 'Cuaca Berubah: Hujan Rintik-Rintik Turun!',
        pasca_hujan: 'Cuaca Berubah: Pasca Hujan & Kabut Lembab!',
      };
      triggerSalQuote(labels[next]);
    }
  }, [triggerSalQuote]);

  // Helper: Adaptive Graphics Quality Switcher
  const handleChangeGraphicsQuality = useCallback((next: GraphicsQuality) => {
    setGraphicsQuality(next);
    try {
      localStorage.setItem(QUALITY_STORAGE_KEY, next);
    } catch {
      // ignore storage error
    }
    if (worldRef.current) {
      worldRef.current.setQuality(next);
    }
    const labels: Record<GraphicsQuality, string> = {
      low: 'Grafis: Low (Paling Ringan & Hemat Daya)',
      medium: 'Grafis: Medium (Seimbang & Halus)',
      high: 'Grafis: High (Detail Penuh)',
      ultra: 'Grafis: Ultra (Kualitas Maksimal)',
    };
    sound.playDialogBlip('sal');
    triggerSalQuote(labels[next]);
  }, [triggerSalQuote]);

  const handleCycleGraphicsQuality = useCallback(() => {
    const idx = QUALITY_ORDER.indexOf(graphicsQuality);
    const next = QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length];
    handleChangeGraphicsQuality(next);
  }, [graphicsQuality, handleChangeGraphicsQuality]);



  // Helper: Auto-save state
  const triggerAutoSave = useCallback((day: number, currentMoney: number, currentInv: PlayerInventory) => {
    try {
      const saveState: GameSaveState = {
        currentDay: day,
        money: currentMoney,
        inventory: currentInv,
        completedMissions: [],
        visitedEmpangCount: 1,
        totalTrashCleaned: 10,
        totalSapuSapuCaught: 5,
        timeOfDay: 8.5,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveState));
      setSaveNotice('Progres Disimpan Otomatis!');
      setTimeout(() => setSaveNotice(null), 3500);
    } catch {
      // localStorage safety
    }
  }, []);

  // Jump State (responsive Roblox-style jump arc)
  const jumpStateRef = useRef({
    isJumping: false,
    velocity: 0,
    offset: 0,
  });

  // Spawn trash according to day in the river & banks (Organik, Anorganik, B3)
  const spawnTrashForDay = useCallback((day: number) => {
    const items: TrashItem[] = [];
    const count = day === 1 ? 8 : day === 4 ? 12 : 7;

    const trashDefs: { type: TrashItem['type']; name: string; category: TrashItem['category'] }[] = [
      { type: 'bottle', name: 'Botol Plastik Mineral (PET)', category: 'anorganik' },
      { type: 'can', name: 'Kaleng Soda Aluminium', category: 'anorganik' },
      { type: 'food_waste', name: 'Sisa Makanan Mengapung', category: 'organik' },
      { type: 'glass_bottle', name: 'Botol Kaca Sirup', category: 'anorganik' },
      { type: 'battery', name: 'Baterai Bekas Beracun', category: 'b3' },
      { type: 'rotten_fruit', name: 'Kulit Buah & Sayur Busuk', category: 'organik' },
      { type: 'plastic_bag', name: 'Kantong Kresek Merah', category: 'anorganik' },
      { type: 'oil_bottle', name: 'Jerigen Oli Bekas', category: 'b3' },
      { type: 'dry_leaves', name: 'Sampah Dedaunan & Ranting', category: 'organik' },
      { type: 'styrofoam', name: 'Kotak Styrofoam Makanan', category: 'anorganik' },
    ];

    for (let i = 0; i < count; i++) {
      const def = trashDefs[i % trashDefs.length];
      items.push({
        id: `trash_${day}_${i}`,
        x: -26 + i * (52 / count) + (Math.random() - 0.5) * 3,
        y: 0.04,
        z: 25 + (Math.random() - 0.5) * 3.5, // Straight main river at z: 25
        type: def.type,
        name: def.name,
        category: def.category,
        riverArea: 'utama',
      });
    }
    setTrashItems(items);
  }, []);

  // Spawn Sapu-Sapu spots according to day
  const spawnSapuSapuForDay = useCallback((day: number) => {
    if (day < 2) {
      setSapuSapuSpots([]);
      return;
    }
    const count = day === 2 ? 3 : day === 4 ? 4 : 2;
    const spots: SapuSapuSpot[] = [];
    for (let i = 0; i < count; i++) {
      spots.push({
        id: `sapu_${day}_${i}`,
        x: -10 + i * 10 + (Math.random() - 0.5) * 3,
        y: -0.35,
        z: 24 + (Math.random() - 0.5) * 4,
        active: true,
      });
    }
    setSapuSapuSpots(spots);
  }, []);

  // Toggle Camera Pointer Lock mode (Roblox MouseBehavior LockCenter style)
  const toggleCameraLock = useCallback((explicitState?: boolean) => {
    const next = explicitState !== undefined ? explicitState : !isCameraLockedRef.current;
    setIsCameraLocked(next);
    isCameraLockedRef.current = next;

    if (next) {
      try {
        const p = canvasRef.current?.requestPointerLock?.() as any;
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            // Pointer lock may be blocked by iframe policy
          });
        }
      } catch {
        // Pointer lock fallback
      }
    } else {
      try {
        if (document.exitPointerLock) {
          const p = document.exitPointerLock() as any;
          if (p && typeof p.catch === 'function') {
            p.catch(() => {});
          }
        }
      } catch {
        // Pointer lock exit fallback
      }
    }
  }, []);

  // Pointer lock change and error listeners
  useEffect(() => {
    const handlePointerLockChange = () => {
      const isLocked = document.pointerLockElement === canvasRef.current;
      setIsCameraLocked(isLocked);
      isCameraLockedRef.current = isLocked;
      keysPressed.current = {};
    };
    const handlePointerLockError = () => {
      setIsCameraLocked(false);
      isCameraLockedRef.current = false;
      keysPressed.current = {};
    };
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    document.addEventListener('pointerlockerror', handlePointerLockError);
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      document.removeEventListener('pointerlockerror', handlePointerLockError);
    };
  }, []);

  // Initialize 3D Village World
  useEffect(() => {
    if (!canvasRef.current) return;

    const world = new VillageWorld(canvasRef.current);
    world.onQuranExitBlocked = () => {
      triggerSalQuote("Mushaf Al-Qur'an harus dikembalikan ke lemari mushola sebelum keluar dari masjid!");
      sound.playDialogBlip('sal');
    };
    world.onWeatherChange = (w) => {
      setCurrentWeather(w);
    };
    worldRef.current = world;

    const rec = world.getRecommendedQuality();
    setRecommendedQuality(rec);
    let initialQuality: GraphicsQuality = rec;
    try {
      const savedQ = localStorage.getItem(QUALITY_STORAGE_KEY) as GraphicsQuality | null;
      if (savedQ && QUALITY_ORDER.includes(savedQ)) {
        initialQuality = savedQ;
      }
    } catch {
      // ignore
    }
    setGraphicsQuality(initialQuality);
    world.setQuality(initialQuality);

    // Load saved game if exists
    let activeDay = 1;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: GameSaveState = JSON.parse(saved);
        if (parsed.currentDay && parsed.currentDay >= 1 && parsed.currentDay <= 5) {
          activeDay = parsed.currentDay;
          setCurrentDay(parsed.currentDay);
          setMoney(parsed.money);
          setInventory(parsed.inventory);
          setTimeOfDay(parsed.timeOfDay || 8.0);
          timeOfDayRef.current = parsed.timeOfDay || 8.0;

          // Sync completed missions for prior days
          if (parsed.currentDay > 1) {
            setMissions((prev) =>
              prev.map((m) => {
                if (m.day < parsed.currentDay) {
                  return {
                    ...m,
                    isCompleted: true,
                    steps: m.steps.map((st) => ({ ...st, current: st.target, completed: true })),
                  };
                }
                return m;
              })
            );
          }
        }
      }
    } catch {
      // Ignored
    }

    spawnTrashForDay(activeDay);
    spawnSapuSapuForDay(activeDay);

    // Main 3D Animation Loop with smooth frame pacing guard
    let lastTime = performance.now();
    const animate = (now: number) => {
      const rawDelta = (now - lastTime) / 1000;
      const delta = Math.min(rawDelta, 0.05);
      lastTime = now;

      if (isPausedRef.current) {
        requestRef.current = requestAnimationFrame(animate);
        return;
      }

      if (worldRef.current) {
        const world = worldRef.current;

        // Advance clock smoothly (1 game day = ~6 real minutes)
        timeOfDayRef.current += delta * 0.05;
        if (timeOfDayRef.current >= 24) timeOfDayRef.current = 0;

        // Jump physics (applied every frame, whether moving or standing still)
        const gravity = 20.0;
        if (jumpStateRef.current.isJumping || jumpStateRef.current.offset > 0) {
          jumpStateRef.current.offset += jumpStateRef.current.velocity * delta;
          jumpStateRef.current.velocity -= gravity * delta;
          if (jumpStateRef.current.offset <= 0) {
            jumpStateRef.current.offset = 0;
            jumpStateRef.current.velocity = 0;
            jumpStateRef.current.isJumping = false;
            // Water splash when plunging/diving into the river!
            if (world.playerPosition.z >= 18.5 && world.playerPosition.z <= 31.5 && world.playerPosition.y < 0.1) {
              sound.playSplash();
              if (Math.random() < 0.35) {
                triggerSalQuote('Byuuur! Terjun langsung ke sungai!');
              }
            }
          }
        }

        // Camera Keyboard Look Controls (Panah Atas/Bawah/Kiri/Kanan, PageUp/PageDown, I/K/J/L)
        // Camera Keyboard Look Controls (PageUp/PageDown, I/K/J/L)
        let camPitchKey = 0;
        let camYawKey = 0;
        const keys = keysPressed.current;
        if (keys['KeyI'] || keys['PageUp']) camPitchKey -= 1;
        if (keys['KeyK'] || keys['PageDown']) camPitchKey += 1;
        if (keys['KeyJ']) camYawKey -= 1;
        if (keys['KeyL']) camYawKey += 1;

        if (camPitchKey !== 0 || camYawKey !== 0) {
          world.rotateCameraBy(camYawKey * 16.0 * delta * 60, camPitchKey * 14.0 * delta * 60);
        }

        // Player Movement Logic with smooth acceleration, deceleration glide, and collision sliding
        let targetVx = 0;
        let targetVz = 0;
        let hasInput = false;

        if (!isModalOpenRef.current) {
          let fwd = 0; // W / ArrowUp: +1 (maju), S / ArrowDown: -1 (mundur)
          let rgt = 0; // D / ArrowRight: +1 (kanan), A / ArrowLeft: -1 (kiri)

          if (keys['KeyW'] || keys['ArrowUp']) fwd += 1;
          if (keys['KeyS'] || keys['ArrowDown']) fwd -= 1;
          if (keys['KeyD'] || keys['ArrowRight']) rgt += 1;
          if (keys['KeyA'] || keys['ArrowLeft']) rgt -= 1;

          const analogFwd = mobileMoveRef.current.forward;
          const analogRgt = mobileMoveRef.current.right;
          const analogMag = Math.hypot(analogFwd, analogRgt);

          fwd += analogFwd;
          rgt += analogRgt;

          const rawInputMag = Math.hypot(fwd, rgt);
          hasInput = rawInputMag > 0.08;

          if (hasInput) {
            const isAnalogSprint = analogMag > 0.88;
            const isSprint =
              keys['ShiftLeft'] ||
              keys['ShiftRight'] ||
              isMobileSprintRef.current ||
              isAnalogSprint ||
              world.isRunning;
            const analogScale = Math.min(1.0, rawInputMag);
            const moveSpeed = (isSprint ? 8.5 : 5.0) * analogScale;

            world.camera.getWorldDirection(_camFwd);
            _camFwd.y = 0;
            if (_camFwd.lengthSq() > 0.0001) {
              _camFwd.normalize();
            } else {
              _camFwd.set(0, 0, -1);
            }

            _camRight.set(-_camFwd.z, 0, _camFwd.x);
            _moveDir.set(0, 0, 0)
              .addScaledVector(_camFwd, fwd)
              .addScaledVector(_camRight, rgt);

            if (_moveDir.lengthSq() > 0.001) {
              _moveDir.normalize();
            }

            targetVx = _moveDir.x * moveSpeed;
            targetVz = _moveDir.z * moveSpeed;
            world.targetPlayerRotationY = Math.atan2(targetVx, targetVz);
          }
        }

        const velRate = hasInput ? 1 - Math.exp(-14.0 * delta) : 1 - Math.exp(-16.0 * delta);
        world.playerVelocity.x += (targetVx - world.playerVelocity.x) * velRate;
        world.playerVelocity.y += (targetVz - world.playerVelocity.y) * velRate;

        const speedMag = world.playerVelocity.length();
        world.isMoving = speedMag > 0.28;
        world.currentSpeedRatio = speedMag / 5.0;

        if (speedMag > 0.02) {
          const dx = world.playerVelocity.x * delta;
          const dz = world.playerVelocity.y * delta;

          // Axis-separated collision for buttery smooth wall sliding
          const resolvedX = world.resolveCollision(
            world.playerPosition.x + dx,
            world.playerPosition.z
          );
          const resolvedZ = world.resolveCollision(
            resolvedX.x,
            world.playerPosition.z + dz
          );

          world.playerPosition.x = resolvedZ.x;
          world.playerPosition.z = resolvedZ.z;

          // Wajib Berwudhu sebelum masuk ke lantai suci / karpet sholat mushola (x < -43.8, |z| < 5.5)
          if (!hasWudhuRef.current && world.playerPosition.x < -43.8 && Math.abs(world.playerPosition.z) < 5.5) {
            world.playerPosition.x = -43.5;
            world.playerVelocity.x = 0;
            if (!wudhuWarningCooldownRef.current) {
              wudhuWarningCooldownRef.current = true;
              sound.playDialogBlip('sal');
              setWudhuNotice('⚠️ Wajib Berwudhu Terlebih Dahulu di tempat wudhu samping kiri mushola sebelum masuk ke lantai suci!');
              setTimeout(() => {
                wudhuWarningCooldownRef.current = false;
                setWudhuNotice(null);
              }, 4000);
            }
          }

          // Footstep / River splash sound throttle
          if (world.isMoving && Math.random() < 0.12 && !jumpStateRef.current.isJumping) {
            const inRiverWater =
              world.playerPosition.z >= 18.5 &&
              world.playerPosition.z <= 31.5 &&
              world.playerPosition.y < 0.05;
            if (inRiverWater) {
              sound.playSplash();
            } else {
              const isDirt = world.playerPosition.z > 30 && world.playerPosition.x > 15;
              sound.playFootstep(isDirt ? 'dirt' : 'asphalt');
            }
          }

          // Sync state for React UI & Minimap throttled to ~15 FPS
          if (now - lastMinimapUpdate.current > 66) {
            lastMinimapUpdate.current = now;
            setPlayerPos(world.playerPosition.clone());
            setPlayerRotationY(world.playerRotationY);
          }

          // Check Kunti Easter Egg encounter at night!
          if (world.kunti.root.visible) {
            const distToKunti = world.playerPosition.distanceTo(world.kunti.root.position);
            if (distToKunti < 7.0 && !salQuote) {
              sound.playEerieSpooky();
              triggerSalQuote('Aduh merinding bulu kuduk cuy! Ada yang putih-putih di balik pohon!');
            }
          }

          // Check leaving Empang area to village quotes!
          const inEmpangNow =
            world.playerPosition.x >= EMPANG_BOUNDS.minX &&
            world.playerPosition.x <= EMPANG_BOUNDS.maxX &&
            world.playerPosition.z >= EMPANG_BOUNDS.minZ &&
            world.playerPosition.z <= EMPANG_BOUNDS.maxZ;

          if (inEmpangNow && !hasEnteredEmpangRef.current) {
            hasEnteredEmpangRef.current = true;
            triggerSalQuote('Sampai di empang! Udara sejuk pedesaan memang mantap cuy.');
          }

          if (wasInEmpang.current && !inEmpangNow && world.playerPosition.z < EMPANG_BOUNDS.minZ) {
            wasInEmpang.current = false;
            if (sessionCaughtFishCount.current >= 3) {
              triggerSalQuote('cihuy dapet banyak nihh');
            } else {
              triggerSalQuote('yaelah dikit banget dapetnya');
            }
            sessionCaughtFishCount.current = 0;
          } else if (inEmpangNow) {
            wasInEmpang.current = true;
          }
        }

        // Elevate Sal smoothly on solid ground, bridges, and docks + add jump offset
        const currentBaseY = world.playerPosition.y - jumpStateRef.current.offset;
        const targetBaseElevation = world.getElevationAt(
          world.playerPosition.x,
          world.playerPosition.z,
          currentBaseY
        );
        const elevRate = 1 - Math.exp(-18.0 * delta);
        const lerpedBaseY = currentBaseY + (targetBaseElevation - currentBaseY) * elevRate;
        world.playerPosition.y =
          (Math.abs(targetBaseElevation - lerpedBaseY) < 0.004 ? targetBaseElevation : lerpedBaseY) +
          jumpStateRef.current.offset;
        world.isJumping = jumpStateRef.current.isJumping;

        // Tick 3D world, update camera with updated player coordinates, and render frame
        world.tick(timeOfDayRef.current);

        // Throttle React state update for clock in HUD to once per 800ms
        if (now - lastClockUpdate.current > 800) {
          lastClockUpdate.current = now;
          setTimeOfDay(timeOfDayRef.current);
        }
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(requestRef.current);
      world.dispose();
    };
  }, []);

  // Sync Trash and Sapu-Sapu to 3D world
  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.syncTrashItems(trashItems);
      worldRef.current.syncSapuSapuSpots(sapuSapuSpots);
    }
  }, [trashItems, sapuSapuSpots]);

  // Update held tool in 3D character when inventory hotbar changes or Quran is held
  useEffect(() => {
    if (!worldRef.current) return;
    if (isHoldingQuran) {
      worldRef.current.player.setHeldTool('quran');
      return;
    }
    if (equippedSlot === 0) {
      worldRef.current.player.setHeldTool('scoop');
    } else if (equippedSlot === 1) {
      worldRef.current.player.setHeldTool('net');
    } else if (equippedSlot === 2) {
      const rod = inventory.equippedRod;
      const color =
        rod === 'legendary' ? '#F59E0B' : rod === 'high' ? '#2563EB' : rod === 'medium' ? '#D4AF37' : '#8B5A2B';
      worldRef.current.player.setHeldTool('rod', color);
    } else {
      worldRef.current.player.setHeldTool('none');
    }
  }, [equippedSlot, inventory.equippedRod, isHoldingQuran]);

  // Check proximity for nearby interactables
  const distToPakRT = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.RUMAH_PAK_RT.x, 0, WORLD_LOCATIONS.RUMAH_PAK_RT.z + 4.8)
  );
  const distToBas = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.EMPANG_DOCK.x, 0, WORLD_LOCATIONS.EMPANG_DOCK.z)
  );
  const distToBuTejo = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.WARUNG_BU_TEJO.x, 0, WORLD_LOCATIONS.WARUNG_BU_TEJO.z)
  );
  const distToPosJaga = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.POS_JAGA.x, 0, WORLD_LOCATIONS.POS_JAGA.z)
  );
  const distToBulletin = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.x, 0, WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.z)
  );
  const distToEmpangDock = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.EMPANG_DOCK.x, 0, WORLD_LOCATIONS.EMPANG_DOCK.z)
  );
  const distToEmpangSign = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.EMPANG_SIGN.x, 0, WORLD_LOCATIONS.EMPANG_SIGN.z)
  );
  const distToSenja = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.TAMAN_SENJA.x, 0, WORLD_LOCATIONS.TAMAN_SENJA.z)
  );
  const distToTempatWudhu = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.TEMPAT_WUDHU.x, 0, WORLD_LOCATIONS.TEMPAT_WUDHU.z)
  );
  const distToLemariMushola = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.LEMARI_MUSHOLA.x, 0, WORLD_LOCATIONS.LEMARI_MUSHOLA.z)
  );
  const distToUstadz = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.USTADZ.x, 0, WORLD_LOCATIONS.USTADZ.z)
  );
  const distToRaim = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.POS_RONDA.x - 0.2, 0, WORLD_LOCATIONS.POS_RONDA.z - 1.15)
  );
  const distToAnindya = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.ANINDYA.x, 0, WORLD_LOCATIONS.ANINDYA.z)
  );
  const distToLeaderboard = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.LEADERBOARD_BOARD.x, 0, WORLD_LOCATIONS.LEADERBOARD_BOARD.z)
  );
  const distToEmpangCenter = Math.hypot(playerPos.x - 22, playerPos.z - 76);
  const distToDepanRumah = playerPos.distanceTo(
    new THREE.Vector3(WORLD_LOCATIONS.DEPAN_RUMAH_SAL.x, 0, WORLD_LOCATIONS.DEPAN_RUMAH_SAL.z)
  );
  const isAtDepanRumah = distToDepanRumah < 5.0;

  const nearbyTrash = trashItems.find(
    (t) => !t.collected && Math.hypot(playerPos.x - t.x, playerPos.z - t.z) < 12.0
  );
  const nearbySapuSapu = sapuSapuSpots.find(
    (s) => s.active && Math.hypot(playerPos.x - s.x, playerPos.z - s.z) < 9.5
  );

  const isNearRiver =
    playerPos.z >= 14.0 && playerPos.z <= 36.5 && playerPos.x >= -70.0 && playerPos.x <= 45.0;
  const isNearEmpang =
    distToEmpangDock < 8.5 ||
    (playerPos.x >= 4 && playerPos.x <= 40 && playerPos.z >= 55 && playerPos.z <= 96);

  const activeMission = missions.find((m) => m.day === currentDay) || null;
  const canSleepNextDay = Boolean(activeMission?.isCompleted);

  // Event menangkap ikan sapu-sapu hanya aktif di hari khusus (Hari 2 atau Hari 4) dan sesudah arahan Pak RT diterima
  const hasSapuSapuEvent = Boolean(
    ((currentDay === 2 && activeMission?.steps[0]?.completed) ||
      (currentDay === 4 && activeMission?.steps[0]?.completed)) &&
      sapuSapuSpots.some((s) => s.active)
  );

  // Pastikan jika event sapu-sapu tidak aktif, karakter tidak memegang jaring sapu-sapu
  useEffect(() => {
    if (!hasSapuSapuEvent && equippedSlot === 1) {
      setEquippedSlot(0);
    }
  }, [hasSapuSapuEvent, equippedSlot]);

  // Sync isHoldingQuran to 3D Village World and character model
  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.isHoldingQuran = isHoldingQuran;
      if (isHoldingQuran) {
        worldRef.current.player.setHeldTool('quran');
      }
    }
  }, [isHoldingQuran]);

  // Sync leaderboard texture on start/changes
  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.updateLeaderboardTexture(leaderboardData);
    }
  }, [leaderboardData]);

  // Determine active mission step destination for 3D guide trail & beacon
  const currentStep = activeMission?.steps.find((s) => !s.completed);
  let missionTarget: { x: number; z: number; label?: string } | null = null;

  if (activeMission) {
    if (activeMission.isCompleted) {
      // Mission done! Guide path points home to rest & claim salary
      missionTarget = {
        x: WORLD_LOCATIONS.DEPAN_RUMAH_SAL.x,
        z: WORLD_LOCATIONS.DEPAN_RUMAH_SAL.z,
        label: 'Depan Rumah Sal (Istirahat & Terima Gaji)',
      };
    } else if (currentStep) {
      if (currentStep.id.endsWith('_s1')) {
        // Step 1: Briefing with Pak RT
        missionTarget = {
          x: WORLD_LOCATIONS.RUMAH_PAK_RT.x,
          z: WORLD_LOCATIONS.RUMAH_PAK_RT.z + 4.8,
          label: 'Rumah Pak RT (Terima Misi)',
        };
      } else if (currentDay === 1 && currentStep.id === 'd1_s2') {
        // Find nearest uncollected river trash or river center
        const uncollected = trashItems.filter((t) => !t.collected);
        if (uncollected.length > 0) {
          const nearest = uncollected.reduce((closest, t) => {
            const dClosest = (closest.x - playerPos.x) ** 2 + (closest.z - playerPos.z) ** 2;
            const dT = (t.x - playerPos.x) ** 2 + (t.z - playerPos.z) ** 2;
            return dT < dClosest ? t : closest;
          }, uncollected[0]);
          missionTarget = { x: nearest.x, z: nearest.z, label: 'Sampah Sungai Utama' };
        } else {
          missionTarget = { x: WORLD_LOCATIONS.SUNGAI_UTAMA.x, z: WORLD_LOCATIONS.SUNGAI_UTAMA.z, label: 'Sungai Utama' };
        }
      } else if (currentDay === 1 && currentStep.id === 'd1_s3') {
        // Setor ke TPS Pos Jaga Sungai & lapor ke Pak RT
        missionTarget = {
          x: WORLD_LOCATIONS.POS_JAGA.x,
          z: WORLD_LOCATIONS.POS_JAGA.z,
          label: 'Pusat Daur Ulang (TPS)',
        };
      } else if (currentDay === 2 && currentStep.id === 'd2_s2') {
        // Active sapu-sapu spot
        const activeSapu = sapuSapuSpots.filter((s) => s.active);
        if (activeSapu.length > 0) {
          const nearest = activeSapu.reduce((closest, s) => {
            const dClosest = (closest.x - playerPos.x) ** 2 + (closest.z - playerPos.z) ** 2;
            const dS = (s.x - playerPos.x) ** 2 + (s.z - playerPos.z) ** 2;
            return dS < dClosest ? s : closest;
          }, activeSapu[0]);
          missionTarget = { x: nearest.x, z: nearest.z, label: 'Ikan Sapu-Sapu Sungai' };
        } else {
          missionTarget = { x: WORLD_LOCATIONS.SUNGAI_UTAMA.x, z: WORLD_LOCATIONS.SUNGAI_UTAMA.z, label: 'Sungai Utama' };
        }
      } else if (currentDay === 2 && currentStep.id === 'd2_s3') {
        // Bas at Empang Dock
        missionTarget = {
          x: WORLD_LOCATIONS.EMPANG_DOCK.x,
          z: WORLD_LOCATIONS.EMPANG_DOCK.z,
          label: 'Bas di Dermaga Empang',
        };
      } else if (currentDay === 3 && currentStep.id === 'd3_s2') {
        // Fishing spot at river or empang
        missionTarget = {
          x: WORLD_LOCATIONS.SUNGAI_UTAMA.x,
          z: WORLD_LOCATIONS.SUNGAI_UTAMA.z,
          label: 'Area Mancing Sungai Desa',
        };
      } else if (currentDay === 3 && currentStep.id === 'd3_s3') {
        // Sapa Bas di Empang
        missionTarget = {
          x: WORLD_LOCATIONS.EMPANG_DOCK.x,
          z: WORLD_LOCATIONS.EMPANG_DOCK.z,
          label: 'Bas di Dermaga Empang',
        };
      } else if (currentDay === 4 && currentStep.id === 'd4_s2') {
        // River branch / trash
        const uncollected = trashItems.filter((t) => !t.collected);
        if (uncollected.length > 0) {
          missionTarget = { x: uncollected[0].x, z: uncollected[0].z, label: 'Sampah Banjir Hulu' };
        } else {
          missionTarget = { x: WORLD_LOCATIONS.POS_JAGA.x, z: 22, label: 'Sungai Pos Jaga' };
        }
      } else if (currentDay === 4 && currentStep.id === 'd4_s3') {
        const activeSapu = sapuSapuSpots.filter((s) => s.active);
        if (activeSapu.length > 0) {
          missionTarget = { x: activeSapu[0].x, z: activeSapu[0].z, label: 'Gerombolan Sapu-Sapu' };
        } else {
          missionTarget = { x: 0, z: 25, label: 'Sungai' };
        }
      } else if (currentDay === 5 && currentStep.id === 'd5_s2') {
        const uncollected = trashItems.filter((t) => !t.collected);
        if (uncollected.length > 0) {
          missionTarget = { x: uncollected[0].x, z: uncollected[0].z, label: 'Sisa Sampah Sungai' };
        } else {
          missionTarget = { x: 0, z: 25, label: 'Sungai' };
        }
      } else if (currentDay === 5 && currentStep.id === 'd5_s3') {
        missionTarget = {
          x: WORLD_LOCATIONS.SUNGAI_UTAMA.x,
          z: WORLD_LOCATIONS.SUNGAI_UTAMA.z,
          label: 'Pancing Ikan Langka Sungai',
        };
      }
    }
  }

  // Update 3D guide path whenever missionTarget changes
  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.setMissionTarget(missionTarget);
    }
  }, [
    missionTarget?.x,
    missionTarget?.z,
    currentStep?.id,
    currentStep?.current,
    currentStep?.completed,
    activeMission?.isCompleted,
    trashItems.length,
    sapuSapuSpots.length,
  ]);

  const isMissionAccepted = Boolean(activeMission && activeMission.steps[0]?.completed);
  const isSapuSapuAction = Boolean(hasSapuSapuEvent && nearbySapuSapu && equippedSlot === 1);
  const isTrashAction = Boolean(nearbyTrash);
  const isNearTrashNeedScoop = false;
  const isNearSapuSapuNeedNet = Boolean(hasSapuSapuEvent && nearbySapuSapu && equippedSlot !== 1);

  // Garden Pest detection (Hama Tanaman di Kebun Warga)
  const liveNearbyPest = worldRef.current?.getNearestPest(playerPos, 7.5) || null;
  const canClearPest = Boolean(liveNearbyPest);

  // Wandering Villager detection (Warga Desa yang berkeliling)
  const nearbyRoamingWarga = worldRef.current?.getNearestRoamingNpc(playerPos, 3.8) || null;

  const canInteract =
    !dialogueQueue &&
    !showPrologue &&
    !showShop &&
    !showFishing &&
    !showNatureQuiz &&
    !showLeaderboard &&
    !showRecyclingCenter &&
    !showBulletinModal &&
    !showSmaQuiz &&
    !isWudhuModalOpen &&
    !isLemariModalOpen &&
    (distToPakRT < 4.2 ||
      distToBas < 4.2 ||
      distToBuTejo < 4.2 ||
      distToPosJaga < 5.2 ||
      distToBulletin < 5.2 ||
      distToEmpangSign < 3.8 ||
      distToSenja < 4.5 ||
      distToRaim < 4.5 ||
      distToAnindya < 4.5 ||
      distToLeaderboard < 4.2 ||
      distToTempatWudhu < 4.5 ||
      distToLemariMushola < 3.8 ||
      distToUstadz < 4.2 ||
      Boolean(nearbyRoamingWarga) ||
      (canSleepNextDay && isAtDepanRumah));

  // canClean is active ONLY when holding the proper cleaning tool (serokan for trash, jaring for sapu-sapu)
  const canClean = Boolean(isSapuSapuAction || isTrashAction);

  // Memancing bisa dilakukan di sepanjang aliran Sungai Desa maupun Empang
  const canFish = (isNearRiver || isNearEmpang) && !nearbyTrash && !isSapuSapuAction;

  let interactLabel = 'Bicara';
  if (canSleepNextDay && isAtDepanRumah) interactLabel = 'Istirahat & Terima Gaji';
  else if (distToTempatWudhu < 4.5) interactLabel = 'Wudhu (Bersuci)';
  else if (distToLemariMushola < 3.8) interactLabel = 'Interaksi dengan Lemari';
  else if (distToUstadz < 4.2) interactLabel = 'Ustadz Mansur';
  else if (distToAnindya < 4.5) interactLabel = 'Anindya (Kuis Alam)';
  else if (distToLeaderboard < 4.2) interactLabel = 'Papan Peringkat';
  else if (distToRaim < 4.5) interactLabel = 'Raim';
  else if (distToPakRT < 4.2) interactLabel = 'Pak RT';
  else if (distToBas < 4.2) interactLabel = 'Bas';
  else if (distToSenja < 4.5) interactLabel = 'Senja';
  else if (distToBuTejo < 4.2) interactLabel = 'Bu Tejo';
  else if (distToPosJaga < 5.2) interactLabel = 'Pusat Daur Ulang Sampah (TPS)';
  else if (distToBulletin < 5.2) interactLabel = 'Papan Pengumuman Isu Alam (Karhutla)';
  else if (distToEmpangSign < 3.8) interactLabel = 'Baca Papan Petuah';
  else if (nearbyRoamingWarga) interactLabel = `Sapa ${nearbyRoamingWarga.name}`;

  // Mission progression helper
  const advanceMissionStep = (stepId: string, amount: number = 1) => {
    setMissions((prevMissions) => {
      return prevMissions.map((m) => {
        if (m.day !== currentDay) return m;

        const updatedSteps = m.steps.map((st) => {
          if (st.id === stepId) {
            const nextCurrent = Math.min(st.target, st.current + amount);
            return {
              ...st,
              current: nextCurrent,
              completed: nextCurrent >= st.target,
            };
          }
          return st;
        });

        const allFinished = updatedSteps.every((s) => s.completed);
        if (allFinished && !m.isCompleted) {
          sound.playFanfare();
          triggerSalQuote('akhrinya selesai juga cuy');
        }

        return {
          ...m,
          steps: updatedSteps,
          isCompleted: allFinished,
        };
      });
    });
  };

  // Handle [E] Interaction with NPCs / TPS / Signs with live real-time position
  const handleInteractTrigger = () => {
    if (dialogueQueueRef.current || isModalOpenRef.current) return;
    if (!worldRef.current) return;
    const currentPos = worldRef.current.playerPosition;

    const curDistPakRT = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.RUMAH_PAK_RT.x, 0, WORLD_LOCATIONS.RUMAH_PAK_RT.z + 4.8)
    );
    const curDistBas = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.EMPANG_DOCK.x, 0, WORLD_LOCATIONS.EMPANG_DOCK.z)
    );
    const curDistBuTejo = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.WARUNG_BU_TEJO.x, 0, WORLD_LOCATIONS.WARUNG_BU_TEJO.z)
    );
    const curDistPosJaga = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.POS_JAGA.x, 0, WORLD_LOCATIONS.POS_JAGA.z)
    );
    const curDistBulletin = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.x, 0, WORLD_LOCATIONS.PAPAN_PENGUMUMAN_ALAM.z)
    );
    const curDistSign = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.EMPANG_SIGN.x, 0, WORLD_LOCATIONS.EMPANG_SIGN.z)
    );
    const curDistSenja = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.TAMAN_SENJA.x, 0, WORLD_LOCATIONS.TAMAN_SENJA.z)
    );
    const curDistTempatWudhu = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.TEMPAT_WUDHU.x, 0, WORLD_LOCATIONS.TEMPAT_WUDHU.z)
    );
    const curDistLemariMushola = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.LEMARI_MUSHOLA.x, 0, WORLD_LOCATIONS.LEMARI_MUSHOLA.z)
    );
    const curDistUstadz = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.USTADZ.x, 0, WORLD_LOCATIONS.USTADZ.z)
    );
    const curDistDepanRumah = currentPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.DEPAN_RUMAH_SAL.x, 0, WORLD_LOCATIONS.DEPAN_RUMAH_SAL.z)
    );

    // 1. Selesai tugas: Cukup kembali ke depan rumah untuk istirahat & terima gaji!
    if (canSleepNextDay && curDistDepanRumah < 5.0) {
      handleNextDay();
      return;
    }

    // Interaksi Tempat Wudhu (Membuka Tata Cara Wudhu & Menyalakan Keran Air)
    if (curDistTempatWudhu < 4.8) {
      setIsWudhuModalOpen(true);
      if (worldRef.current) {
        worldRef.current.setWudhuActive(true);
      }
      return;
    }

    // Interaksi Lemari Mushola (Mengambil Al-Qur'an, Kain Sarung, Mukena)
    if (curDistLemariMushola < 4.2) {
      setIsLemariModalOpen(true);
      return;
    }

    // Interaksi Ustadz Mansur di dalam Mushola
    if (curDistUstadz < 4.8) {
      worldRef.current.isDialogFocus = true;
      if (worldRef.current.ustadz) {
        worldRef.current.dialogTargetPos.set(
          worldRef.current.ustadz.root.position.x,
          worldRef.current.ustadz.root.position.y + 1.48,
          worldRef.current.ustadz.root.position.z
        );
      } else {
        worldRef.current.dialogTargetPos.set(
          WORLD_LOCATIONS.USTADZ.x,
          1.70,
          WORLD_LOCATIONS.USTADZ.z
        );
      }

      setDialogueQueue([
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'Assalamualaikum Ustadz Mansur.',
        },
        {
          speaker: 'ustadz',
          speakerName: 'Ustadz Mansur',
          avatarColor: 'bg-emerald-700',
          avatarIcon: '👳‍♂️',
          text: 'Wa\'alaikumsalam warahmatullah, Sal. MasyaAllah, senantiasa bersemangat menjaga kebersihan sungai dan lingkungan desa.',
        },
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'Alhamdulillah Ustadz, mampir ke mushola untuk rehat dan beribadah.',
        },
        {
          speaker: 'ustadz',
          speakerName: 'Ustadz Mansur',
          avatarColor: 'bg-emerald-700',
          avatarIcon: '👳‍♂️',
          text: 'Alhamdulillah, kebersihan itu sebagian dari iman. Di dekat pintu ada lemari jika butuh sarung atau ingin membaca Al-Qur\'an. Semoga tugas muliamu membawa berkah untuk seluruh warga desa, Sal.',
        },
      ]);
      return;
    }

    // 2. Interaksi dengan Pak RT (Menerima arahan misi harian)
    if (curDistPakRT < 4.8) {
      worldRef.current.isDialogFocus = true;
      worldRef.current.dialogTargetPos.set(
        worldRef.current.pakRT.root.position.x,
        worldRef.current.pakRT.root.position.y + 1.48,
        worldRef.current.pakRT.root.position.z
      );

      const d1_s1 = activeMission?.steps.find((s) => s.id === 'd1_s1');
      const d1_s2 = activeMission?.steps.find((s) => s.id === 'd1_s2');
      const d1_s3 = activeMission?.steps.find((s) => s.id === 'd1_s3');
      const d2_s1 = activeMission?.steps.find((s) => s.id === 'd2_s1');
      const d3_s1 = activeMission?.steps.find((s) => s.id === 'd3_s1');
      const d4_s1 = activeMission?.steps.find((s) => s.id === 'd4_s1');
      const d5_s1 = activeMission?.steps.find((s) => s.id === 'd5_s1');

      // Hari 1: Briefing Pertama
      if (currentDay === 1 && !d1_s1?.completed) {
        setDialogueQueue([
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'assalamualaikum pak rete saya mau nerima panggilan',
          },
          {
            speaker: 'pak_rt',
            speakerName: 'Pak RT',
            avatarColor: 'bg-amber-700',
            avatarIcon: '👴',
            text: 'waalaikumsallam sal, muantepp emang gercep kamu, tolong itu sungai nya di bersihkan yaa',
          },
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'okee baik pak sayaa bersihkan',
            onFinish: () => {
              advanceMissionStep('d1_s1', 1);
              sound.playReward();
              triggerSalQuote('Misi Hari 1 diterima dari Pak RT! Bersihkan sampah di sungai utama.');
            },
          },
        ]);
        return;
      }

      // Hari 1: Laporan Akhir
      if (currentDay === 1 && d1_s3 && !d1_s3.completed) {
        if (!d1_s2?.completed) {
          setDialogueQueue([
            {
              speaker: 'pak_rt',
              speakerName: 'Pak RT',
              avatarColor: 'bg-amber-700',
              avatarIcon: '👴',
              text: `Sal, sampah di Sungai Utama baru terkumpul (${d1_s2?.current || 0}/${d1_s2?.target || 6}). Ayo serok sampah yang mengapung di sungai sampai target tercapai ya!`,
            },
          ]);
          return;
        }

        setDialogueQueue([
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Lapor Pak RT! Sampah di Sungai Utama sudah bersih dan disetor ke TPS Pos Jaga!',
          },
          {
            speaker: 'pak_rt',
            speakerName: 'Pak RT',
            avatarColor: 'bg-amber-700',
            avatarIcon: '👴',
            text: 'Alhamdulillah mantap tenan Sal! Istirahatlah di depan rumahmu, berganti hari dan terima gajimu!',
            onFinish: () => {
              advanceMissionStep('d1_s3', 1);
              sound.playReward();
            },
          },
        ]);
        return;
      }

      // Hari 2: Briefing Sapu-Sapu
      if (currentDay === 2 && !d2_s1?.completed) {
        setDialogueQueue([
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Pagi Pak RT! Hari ini ada tugas khusus apa nih?',
          },
          {
            speaker: 'pak_rt',
            speakerName: 'Pak RT',
            avatarColor: 'bg-amber-700',
            avatarIcon: '👴',
            text: 'Wah gawat Sal! Di sungai banyak muncul ikan sapu-sapu perusak tebing. Tolong gunakan Jaring Khusus untuk membasmi mereka, lalu patroli ke Empang lewat jalan tanah ya!',
          },
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Siap laksanakan Pak RT, segera saya bersihkan!',
            onFinish: () => {
              advanceMissionStep('d2_s1', 1);
              sound.playReward();
              triggerSalQuote('Misi Hari 2 diterima! Tangkap 3 ikan sapu-sapu & sapa Bas di empang.');
            },
          },
        ]);
        return;
      }

      // Hari 3: Briefing Izin Patroli & Mancing di Empang
      if (currentDay === 3 && !d3_s1?.completed) {
        setDialogueQueue([
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Pagi Pak RT! Sungai alhamdulillah sudah jauh lebih bersih.',
          },
          {
            speaker: 'pak_rt',
            speakerName: 'Pak RT',
            avatarColor: 'bg-amber-700',
            avatarIcon: '👴',
            text: 'Kerja bagus Sal! Hari ini kamu boleh rehat sejenak sambil berpatroli ke Empang Desa. Coba pancing beberapa ikan segar di sana ya!',
          },
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Wah asik Pak RT, saya siapkan joran dan umpan sekarang!',
            onFinish: () => {
              advanceMissionStep('d3_s1', 1);
              sound.playReward();
              triggerSalQuote('Misi Hari 3 diterima! Pancing minimal 3 ekor ikan di Empang Desa.');
            },
          },
        ]);
        return;
      }

      // Hari 4: Briefing Kiriman Sampah Banjir Hulu
      if (currentDay === 4 && !d4_s1?.completed) {
        setDialogueQueue([
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Pak RT! Ada kabar darurat apa pagi ini?',
          },
          {
            speaker: 'pak_rt',
            speakerName: 'Pak RT',
            avatarColor: 'bg-amber-700',
            avatarIcon: '👴',
            text: 'Hujan lebat semalam di hulu membawa tumpukan sampah banjir dan gerombolan sapu-sapu ke Sungai Cabang Pos Jaga! Tolong bersihkan segera!',
          },
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Siap Pak RT, segera saya luncur ke sungai!',
            onFinish: () => {
              advanceMissionStep('d4_s1', 1);
              sound.playReward();
              triggerSalQuote('Misi Hari 4 diterima! Bersihkan 8 sampah banjir & 4 ikan sapu-sapu.');
            },
          },
        ]);
        return;
      }

      // Hari 5: Briefing Puncak Desa Berseri
      if (currentDay === 5 && !d5_s1?.completed) {
        setDialogueQueue([
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Assalamualaikum Pak RT, hari ini hari penilaian Desa Berseri kan?',
          },
          {
            speaker: 'pak_rt',
            speakerName: 'Pak RT',
            avatarColor: 'bg-amber-700',
            avatarIcon: '👴',
            text: 'Tepat sekali Sal! Bersihkan sisa sampah terakhir di sungai, lalu pancing Ikan Langka di Empang untuk hidangan pesta perayaan desa!',
          },
          {
            speaker: 'sal',
            speakerName: 'Sal',
            avatarColor: 'bg-emerald-600',
            avatarIcon: '👷‍♂️',
            text: 'Beres Pak RT! Saya pastikan desa kita juara!',
            onFinish: () => {
              advanceMissionStep('d5_s1', 1);
              sound.playReward();
              triggerSalQuote('Misi Hari 5 diterima! Bersihkan sisa sampah & pancing Ikan Langka!');
            },
          },
        ]);
        return;
      }

      setDialogueQueue([
        {
          speaker: 'pak_rt',
          speakerName: 'Pak RT',
          avatarColor: 'bg-amber-700',
          avatarIcon: '👴',
          text: 'Semangat terus ya Sal! Lingkungan bersih, warganya sehat. Kalau butuh perlengkapan baru, jangan lupa mampir ke Koperasi Desa!',
        },
      ]);
      return;
    }

    if (curDistBas < 4.8) {
      worldRef.current.isDialogFocus = true;
      if (worldRef.current.bas) {
        worldRef.current.dialogTargetPos.set(
          worldRef.current.bas.root.position.x,
          worldRef.current.bas.root.position.y + 1.48,
          worldRef.current.bas.root.position.z
        );
      } else {
        worldRef.current.dialogTargetPos.set(
          WORLD_LOCATIONS.EMPANG_DOCK.x + 1.2,
          1.88,
          WORLD_LOCATIONS.EMPANG_DOCK.z
        );
      }

      setDialogueQueue([
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'oi bas disini juga lu, uda dapet berapa nih',
        },
        {
          speaker: 'bas',
          speakerName: 'Bas',
          avatarColor: 'bg-orange-600',
          avatarIcon: '🎣',
          text: 'oii iyaa nii gabut gua, yaa mayan lahh nii',
          onFinish: () => {
            if (currentDay === 2) {
              advanceMissionStep('d2_s3', 1);
            }
            if (currentDay === 3) {
              advanceMissionStep('d3_s3', 1);
            }
          },
        },
        {
          speaker: 'bas',
          speakerName: 'Bas',
          avatarColor: 'bg-orange-600',
          avatarIcon: '🎣',
          text: 'Cobain lempar joran lu kesini Sal, ikannya lagi rame nyamber umpan cacing!',
        },
      ]);
      return;
    }

    // 1. Pusat Daur Ulang Sampah (Recycling Center & TPS) di Pinggir Sungai
    if (curDistPosJaga < 5.2) {
      if (inventory.trashBagCount > 0) {
        const deposited = inventory.trashBagCount;
        setInventory((prev) => ({ ...prev, trashBagCount: 0 }));
        triggerSalQuote(`Menyetorkan ${deposited} sampah ke TPS Pos Jaga! Kantung sampah kini bersih dan siap diisi lagi.`);
        sound.playReward();
      }
      setShowRecyclingCenter(true);
      return;
    }

    // 2. Papan Pengumuman & Baliho Isu Terkini Alam di Dekat Rumah Warga (Karhutla & Tata Kelola SDA)
    if (curDistBulletin < 5.2) {
      setShowBulletinModal(true);
      return;
    }

    if (curDistSign < 4.5) {
      worldRef.current.isDialogFocus = true;
      worldRef.current.dialogTargetPos.copy(
        new THREE.Vector3(WORLD_LOCATIONS.EMPANG_SIGN.x, 1.4, WORLD_LOCATIONS.EMPANG_SIGN.z)
      );
      setDialogueQueue([
        {
          speaker: 'sal',
          speakerName: 'Papan Petuah Pinggir Empang',
          avatarColor: 'bg-amber-800',
          avatarIcon: '📜',
          text: '"jangan lupa bersyukur apa yang kau dapat hari ini karna ituu adalah hasil kesabaran dan usahamu -admin"',
        },
      ]);
      return;
    }

    if (curDistBuTejo < 5.2) {
      worldRef.current.isDialogFocus = true;
      if (worldRef.current.buTejo) {
        worldRef.current.dialogTargetPos.set(
          worldRef.current.buTejo.root.position.x,
          worldRef.current.buTejo.root.position.y + 1.48,
          worldRef.current.buTejo.root.position.z
        );
      } else {
        worldRef.current.dialogTargetPos.set(
          WORLD_LOCATIONS.WARUNG_BU_TEJO.x + 0.45,
          1.75,
          WORLD_LOCATIONS.WARUNG_BU_TEJO.z + 1.25
        );
      }
      setDialogueQueue([
        {
          speaker: 'bu_tejo',
          speakerName: 'Bu Tejo',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '🍲',
          text: 'Monggo Mas Sal! Mau makan rames aneka lauk opo es teh manis jumbo segar? Sungainya sekarang resik tenan!',
        },
      ]);
      return;
    }

    // Interaksi dengan Senja di Taman Bunga (Dialog Sesuai Request User)
    if (curDistSenja < 5.0) {
      worldRef.current.isDialogFocus = true;
      if (worldRef.current.senja) {
        worldRef.current.dialogTargetPos.set(
          worldRef.current.senja.root.position.x,
          worldRef.current.senja.root.position.y + 1.48,
          worldRef.current.senja.root.position.z
        );
      } else {
        worldRef.current.dialogTargetPos.set(
          WORLD_LOCATIONS.TAMAN_SENJA.x,
          1.48,
          WORLD_LOCATIONS.TAMAN_SENJA.z
        );
      }

      setDialogueQueue([
        {
          speaker: 'senja',
          speakerName: 'Senja',
          avatarColor: 'bg-rose-500',
          avatarIcon: '🌸',
          text: 'eh sal kok kamu kesini mau ngapain',
        },
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'aku mau istirahat sebenernya,eh kebetulan liat kamu',
        },
        {
          speaker: 'senja',
          speakerName: 'Senja',
          avatarColor: 'bg-rose-500',
          avatarIcon: '🌸',
          text: 'oalahhh gitu yaa,semangattt kerjanyaaa!!',
        },
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'iyaa sama sama senja',
        },
      ]);
      return;
    }

    // Interaksi dengan Raim di Saung / Gazebo Pos Ronda (Dialog Sesuai Request User)
    // sal: "buset nyantuy bet gua liat liat"
    // raim: "yoii join sini sambil nyanyi dunia yang nanti"
    // sal: "gaq dulu bre lagi kerja"
    // raim: "semangat bre!!"
    const curDistRaim = playerPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.POS_RONDA.x - 0.2, 0, WORLD_LOCATIONS.POS_RONDA.z - 1.15)
    );
    if (curDistRaim < 4.8) {
      worldRef.current.isDialogFocus = true;
      if (worldRef.current.raim) {
        worldRef.current.dialogTargetPos.set(
          worldRef.current.raim.root.position.x,
          worldRef.current.raim.root.position.y + 1.48,
          worldRef.current.raim.root.position.z
        );
      } else {
        worldRef.current.dialogTargetPos.set(
          WORLD_LOCATIONS.POS_RONDA.x - 0.2,
          1.89,
          WORLD_LOCATIONS.POS_RONDA.z - 1.15
        );
      }

      sound.playGuitarStrum();
      setDialogueQueue([
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'buset nyantuy bet gua liat liat',
        },
        {
          speaker: 'raim',
          speakerName: 'Raim',
          avatarColor: 'bg-indigo-600',
          avatarIcon: '🎸',
          text: 'yoii join sini sambil nyanyi dunia yang nanti',
        },
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'gaq dulu bre lagi kerja',
        },
        {
          speaker: 'raim',
          speakerName: 'Raim',
          avatarColor: 'bg-indigo-600',
          avatarIcon: '🎸',
          text: 'semangat bre!!',
        },
      ]);
      return;
    }

    // Interaksi dengan Penguji Cantik Anindya di Pos Pengetahuan Alam
    const curDistAnindya = playerPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.ANINDYA.x, 0, WORLD_LOCATIONS.ANINDYA.z)
    );
    if (curDistAnindya < 4.8) {
      worldRef.current.isDialogFocus = true;
      if (worldRef.current.anindya) {
        worldRef.current.dialogTargetPos.set(
          worldRef.current.anindya.root.position.x,
          worldRef.current.anindya.root.position.y + 1.48,
          worldRef.current.anindya.root.position.z
        );
      } else {
        worldRef.current.dialogTargetPos.set(
          WORLD_LOCATIONS.ANINDYA.x,
          1.80,
          WORLD_LOCATIONS.ANINDYA.z
        );
      }

      setDialogueQueue([
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'Halo Anindya! Wah, pos pengetahuan alamnya asri dan lengkap banget ya.',
        },
        {
          speaker: 'anindya',
          speakerName: 'Anindya (Penguji Alam)',
          avatarColor: 'bg-teal-600',
          avatarIcon: '👩‍🔬',
          text: 'Halo Sal! Senang sekali kamu mampir ke sini. Sebagai penjaga sungai, apakah kamu siap menguji wawasanmu tentang ekosistem air dan kelestarian alam desa?',
        },
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: 'Tentu saja siap, Anindya! Berikan aku 10 soal tantangan terbaikmu!',
        },
        {
          speaker: 'anindya',
          speakerName: 'Anindya (Penguji Alam)',
          avatarColor: 'bg-teal-600',
          avatarIcon: '👩‍🔬',
          text: 'Bagus sekali! Jawablah dengan cermat dari pilihan A sampai D. Setiap jawabanmu akan dinilai dan transkrip nilaimu langsung dicatat ke Papan Peringkat Desa. Selamat mengerjakan, Sal!',
          onFinish: () => {
            setShowNatureQuiz(true);
          },
        },
      ]);
      return;
    }

    // Interaksi dengan Papan Peringkat / Leaderboard Billboard
    const curDistLeaderboard = playerPos.distanceTo(
      new THREE.Vector3(WORLD_LOCATIONS.LEADERBOARD_BOARD.x, 0, WORLD_LOCATIONS.LEADERBOARD_BOARD.z)
    );
    if (curDistLeaderboard < 4.5) {
      worldRef.current.isDialogFocus = true;
      worldRef.current.dialogTargetPos.copy(
        new THREE.Vector3(WORLD_LOCATIONS.LEADERBOARD_BOARD.x, 2.1, WORLD_LOCATIONS.LEADERBOARD_BOARD.z)
      );
      setShowLeaderboard(true);
      return;
    }

    // Interaksi dengan Warga Desa yang sedang berjalan berkeliling desa
    const nearestWarga = worldRef.current.getNearestRoamingNpc(currentPos, 4.0);
    if (nearestWarga) {
      worldRef.current.isDialogFocus = true;
      worldRef.current.dialogTargetPos.set(
        nearestWarga.pos.x,
        nearestWarga.pos.y + 1.48,
        nearestWarga.pos.z
      );
      setDialogueQueue([
        {
          speaker: 'sal',
          speakerName: 'Sal',
          avatarColor: 'bg-emerald-600',
          avatarIcon: '👷‍♂️',
          text: `Halo ${nearestWarga.name}! Lagi jalan-jalan keliling desa ya?`,
        },
        {
          speaker: 'warga',
          speakerName: `${nearestWarga.name} (${nearestWarga.role})`,
          avatarColor: nearestWarga.avatarColor,
          avatarIcon: nearestWarga.avatarIcon,
          text: nearestWarga.greeting,
        },
      ]);
      return;
    }
  };

  // Handle Quiz Completion & Realtime Leaderboard Update
  const handleCompleteQuiz = (
    finalScore: number,
    finalGrade: 'A+' | 'A' | 'B' | 'C' | 'D',
    studentName: string = 'Sal',
    studentClass: string = 'Umum'
  ) => {
    // Reward bonus money from Dinas Lingkungan Hidup
    const bonusReward = finalScore * 500;
    if (bonusReward > 0) {
      setMoney((prev) => prev + bonusReward);
    }

    const hours = Math.floor(timeOfDay).toString().padStart(2, '0');
    const mins = Math.floor((timeOfDay % 1) * 60).toString().padStart(2, '0');

    const cleanName = studentName.trim() || 'Sal';
    const cleanClass = studentClass.trim() || 'Umum';

    const playerEntry: LeaderboardEntry = {
      id: `player_${Date.now()}`,
      name: cleanName,
      title: `Kelas ${cleanClass} · Penjaga Lingkungan`,
      score: finalScore,
      grade: finalGrade,
      date: `Hari ${currentDay} - ${hours}:${mins}`,
      isPlayer: true,
      studentClass: cleanClass,
    };

    setLeaderboardData((prev) => {
      // Remove any previous record with the same student name or previous player record
      const filtered = prev.filter((e) => e.name !== cleanName && !e.isPlayer);
      const updated = [...filtered, playerEntry].sort((a, b) => b.score - a.score);
      try {
        localStorage.setItem('penjaga_sungai_leaderboard_v2', JSON.stringify(updated));
      } catch (err) {}
      // Update 3D billboard texture on the spot
      if (worldRef.current) {
        worldRef.current.updateLeaderboardTexture(updated);
      }
      return updated;
    });

    triggerSalQuote(`Skor ${finalScore}/100 untuk ${cleanName} (${cleanClass}) di Kuis Alam! (+Rp ${bonusReward.toLocaleString('id-ID')})`);
  };

  // Handle [F] Action (Scoop Trash / Catch Sapu-Sapu / Eradicate Garden Pests)
  const handleActionTrigger = () => {
    if (!worldRef.current) return;
    const currentPos = worldRef.current.playerPosition;

    // 0. Basmi Hama Tanaman di Kebun Warga (Garden Pest Eradication - extended 7.5m radius)
    const liveNearbyPest = worldRef.current.getNearestPest(currentPos, 7.5);
    if (liveNearbyPest) {
      sound.playSplash();
      worldRef.current.isCleaning = true;
      setTimeout(() => {
        if (worldRef.current) worldRef.current.isCleaning = false;
      }, 500);

      const cleared = worldRef.current.clearPest(liveNearbyPest.id);
      if (cleared) {
        sound.playReward();
        const nextTotal = pestsClearedCount + 1;
        setPestsClearedCount(nextTotal);
        const remainder = nextTotal % 3;
        if (remainder === 0) {
          triggerSalQuote(`🌾 3 Hama tanaman berhasil disingkirkan! Membuka Tantangan Kuis Sains SMA...`);
          setTimeout(() => {
            setShowSmaQuiz(true);
          }, 450);
        } else {
          triggerSalQuote(`🌱 Berhasil menyingkirkan ${liveNearbyPest.name} dari ${liveNearbyPest.plantName}! (${remainder}/3 menuju Kuis Sains SMA)`);
        }
      }
      return;
    }

    const liveNearbySapuSapu = sapuSapuSpots.find(
      (s) => s.active && Math.hypot(currentPos.x - s.x, currentPos.z - s.z) < 7.5
    );
    const liveNearbyTrash = trashItems.find(
      (t) => !t.collected && Math.hypot(currentPos.x - t.x, currentPos.z - t.z) < 12.5
    );

    // Tangkap ikan sapu-sapu HANYA saat ada event sapu-sapu aktif
    if (hasSapuSapuEvent && liveNearbySapuSapu) {
      if (equippedSlot !== 1) {
        setEquippedSlot(1);
      }
      sound.playSplash();
      worldRef.current.isCleaning = true;
      setTimeout(() => {
        if (worldRef.current) worldRef.current.isCleaning = false;
      }, 600);

      worldRef.current.animatePickupMesh(
        liveNearbySapuSapu.id,
        new THREE.Vector3(liveNearbySapuSapu.x, 0.04, liveNearbySapuSapu.z),
        () => {
          setSapuSapuSpots((prev) =>
            prev.map((s) => (s.id === liveNearbySapuSapu.id ? { ...s, active: false } : s))
          );
        }
      );

      const bounty = 35000;
      setMoney((prev) => prev + bounty);
      sound.playReward();

      const remainingSapu = sapuSapuSpots.filter((s) => s.id !== liveNearbySapuSapu.id && s.active).length;

      if (currentDay === 2) advanceMissionStep('d2_s2', 1);
      if (currentDay === 4) advanceMissionStep('d4_s3', 1);

      if (remainingSapu === 0) {
        setTimeout(() => {
          triggerSalQuote('sapu sapu itu ikan invasi harus di basmi supaya ngga merusak ekosistem');
        }, 600);
      } else {
        triggerSalQuote(`Tangkap 1 Ikan Sapu-Sapu! (+Rp ${bounty.toLocaleString('id-ID')} dinas kebersihan)`);
      }
      return;
    }

    if (liveNearbyTrash) {
      // Auto-equip serokan when picking up trash
      if (equippedSlot !== 0) {
        setEquippedSlot(0);
      }

      if (inventory.trashBagCount >= inventory.maxTrashBag) {
        triggerSalQuote(`Kantung sampah sudah penuh (${inventory.trashBagCount}/${inventory.maxTrashBag})! Setor dulu ke TPS Pos Jaga Sungai!`);
        sound.playDialogBlip('sal');
        return;
      }

      const duration = inventory.scoopLevel === 3 ? 300 : inventory.scoopLevel === 2 ? 500 : 700;
      worldRef.current.isCleaning = true;
      sound.playSplash();

      worldRef.current.animatePickupMesh(
        liveNearbyTrash.id,
        new THREE.Vector3(liveNearbyTrash.x, 0.04, liveNearbyTrash.z),
        () => {
          setTrashItems((prev) => prev.filter((t) => t.id !== liveNearbyTrash.id));
          setInventory((prev) => {
            const nextCount = prev.trashBagCount + 1;
            return { ...prev, trashBagCount: nextCount };
          });

          setCollectedWaste((prev) => {
            const cat = liveNearbyTrash.category || 'anorganik';
            return {
              ...prev,
              [cat]: (prev[cat] || 0) + 1,
              rawItems: [
                ...prev.rawItems,
                {
                  id: liveNearbyTrash.id,
                  type: liveNearbyTrash.type,
                  name: liveNearbyTrash.name,
                  category: liveNearbyTrash.category,
                  icon: getTrashIcon(liveNearbyTrash.type),
                },
              ],
            };
          });

          // Advance mission steps if current day includes trash collection
          if (currentDay === 1) advanceMissionStep('d1_s2', 1);
          if (currentDay === 4) advanceMissionStep('d4_s2', 1);
          if (currentDay === 5) advanceMissionStep('d5_s2', 1);

          if (!isMissionAccepted) {
            triggerSalQuote(`Serok 1 sampah sungai! Kantung: ${inventory.trashBagCount + 1}/${inventory.maxTrashBag}. Sowan ke Pak RT untuk arahan misi resmi!`);
          } else {
            triggerSalQuote(`Serok 1 sampah sungai! Kantung: ${inventory.trashBagCount + 1}/${inventory.maxTrashBag}`);
          }
        }
      );

      setTimeout(() => {
        if (worldRef.current) worldRef.current.isCleaning = false;
      }, duration);
      return;
    }

    // If near the river and holding serokan/net or pressing F, swing with splash and pick up trash up to 14.0m
    if (equippedSlot === 0 || (hasSapuSapuEvent && equippedSlot === 1) || isNearRiver || nearbyTrash) {
      if (equippedSlot !== 0 && !hasSapuSapuEvent) {
        setEquippedSlot(0);
      }
      worldRef.current.isCleaning = true;
      sound.playSplash();
      setTimeout(() => {
        if (worldRef.current) worldRef.current.isCleaning = false;
      }, 500);

      // Check if there's any trash in the river (up to 14.0m) to scoop
      const closestTrash = trashItems.find(
        (t) => !t.collected && Math.hypot(currentPos.x - t.x, currentPos.z - t.z) < 14.0
      );
      if (closestTrash) {
        if (inventory.trashBagCount >= inventory.maxTrashBag) {
          triggerSalQuote(`Kantung sampah sudah penuh (${inventory.trashBagCount}/${inventory.maxTrashBag})! Setor dulu ke TPS Pos Jaga Sungai!`);
          sound.playDialogBlip('sal');
          return;
        }
        worldRef.current.animatePickupMesh(
          closestTrash.id,
          new THREE.Vector3(closestTrash.x, 0.04, closestTrash.z),
          () => {
            setTrashItems((prev) => prev.filter((t) => t.id !== closestTrash.id));
            setInventory((prev) => ({ ...prev, trashBagCount: prev.trashBagCount + 1 }));
            setCollectedWaste((prev) => {
              const cat = closestTrash.category || 'anorganik';
              return {
                ...prev,
                [cat]: (prev[cat] || 0) + 1,
                rawItems: [
                  ...prev.rawItems,
                  {
                    id: closestTrash.id,
                    type: closestTrash.type,
                    name: closestTrash.name,
                    category: closestTrash.category,
                    icon: getTrashIcon(closestTrash.type),
                  },
                ],
              };
            });
            if (currentDay === 1) advanceMissionStep('d1_s2', 1);
            if (currentDay === 4) advanceMissionStep('d4_s2', 1);
            if (currentDay === 5) advanceMissionStep('d5_s2', 1);
            triggerSalQuote(`Berhasil serok sampah dari sungai! Kantung: ${inventory.trashBagCount + 1}/${inventory.maxTrashBag}`);
          }
        );
      } else {
        triggerSalQuote('Ayo cari dan dekati sampah yang mengapung di sungai untuk diserok!');
      }
    }
  };

  // Open Fishing Minigame (Bisa di Sungai Desa & Empang)
  const handleOpenFishing = () => {
    if (!isNearRiver && !isNearEmpang) {
      triggerSalQuote('Memancing hanya bisa dilakukan di pinggir sungai atau empang desa!');
      sound.playDialogBlip('sal');
      return;
    }
    // Validasi: harus memegang alat pancing (slot 2)
    if (equippedSlot !== 2) {
      setEquippedSlot(2);
      if (worldRef.current) {
        const rod = inventory.equippedRod;
        const color =
          rod === 'legendary' ? '#F59E0B' : rod === 'high' ? '#2563EB' : rod === 'medium' ? '#D4AF37' : '#8B5A2B';
        worldRef.current.player.setHeldTool('rod', color);
      }
      triggerSalQuote('Pegang alat pancing dulu di tangan! Tekan [F] untuk mulai memancing!');
      sound.playDialogBlip('sal');
      return;
    }

    if (inventory.baitCount <= 0) {
      setInventory((prev) => ({ ...prev, baitCount: 5 }));
      triggerSalQuote('Dapat cacing tanah di dekat air! Siap memancing.');
    }
    sound.playSplash();
    setShowFishing(true);
    if (worldRef.current) {
      worldRef.current.isFishing = true;
      const rod = inventory.equippedRod;
      const color =
        rod === 'legendary' ? '#F59E0B' : rod === 'high' ? '#2563EB' : rod === 'medium' ? '#D4AF37' : '#8B5A2B';
      worldRef.current.player.setHeldTool('rod', color);
    }
  };

  const handleFishCaught = useCallback((fish: CaughtFish) => {
    sessionCaughtFishCount.current += 1;
    setInventory((prev) => ({
      ...prev,
      baitCount: Math.max(0, prev.baitCount - 1),
      caughtFish: [...prev.caughtFish, fish],
    }));

    if (currentDay === 3) advanceMissionStep('d3_s2', 1);
    if (currentDay === 5 && (fish.rarity === 'super_rare' || fish.rarity === 'legendary')) {
      advanceMissionStep('d5_s3', 1);
    }
  }, [currentDay, advanceMissionStep]);

  const handleCloseFishing = useCallback(() => {
    setShowFishing(false);
    if (worldRef.current) {
      worldRef.current.isFishing = false;
      if (equippedSlot === 2) {
        const rod = inventory.equippedRod;
        const color =
          rod === 'legendary' ? '#F59E0B' : rod === 'high' ? '#2563EB' : rod === 'medium' ? '#D4AF37' : '#8B5A2B';
        worldRef.current.player.setHeldTool('rod', color);
      } else if (equippedSlot === 0) {
        worldRef.current.player.setHeldTool('scoop');
      } else if (equippedSlot === 1) {
        worldRef.current.player.setHeldTool('net');
      } else {
        worldRef.current.player.setHeldTool('none');
      }
    }
  }, [equippedSlot, inventory.equippedRod]);

  // Handle Day Transition
  const handleNextDay = () => {
    if (!canSleepNextDay) return;

    const nextDayNumber = currentDay + 1;
    const daySalary = activeMission?.salary || 150000;
    const totalGaji = daySalary + (activeMission?.bonus || 0);

    sound.playFanfare();

    const newMoney = money + totalGaji;
    setMoney(newMoney);

    if (nextDayNumber > 5) {
      triggerSalQuote('🏆 SELAMAT! Seluruh misi 5 hari sukses diselesaikan! Desa Berseri kini asri, lestari, dan memenangkan penghargaan desa terbaik!');
      triggerAutoSave(5, newMoney, inventory);
      return;
    }

    setCurrentDay(nextDayNumber);
    setTimeOfDay(7.5);
    timeOfDayRef.current = 7.5;

    spawnTrashForDay(nextDayNumber);
    spawnSapuSapuForDay(nextDayNumber);

    if (worldRef.current) {
      worldRef.current.playerPosition.set(WORLD_LOCATIONS.DEPAN_RUMAH_SAL.x, 0, WORLD_LOCATIONS.DEPAN_RUMAH_SAL.z);
      worldRef.current.playerRotationY = 0;
      worldRef.current.targetPlayerRotationY = 0;
      worldRef.current.playerVelocity.set(0, 0);
      setPlayerPos(worldRef.current.playerPosition.clone());
    }

    triggerAutoSave(nextDayNumber, newMoney, inventory);
    triggerSalQuote(`HARI ${nextDayNumber} DIMULAI! Gaji harian Rp ${totalGaji.toLocaleString('id-ID')} masuk dompet! Sowan ke Rumah Pak RT untuk tugas baru.`);
  };

  const handleInteractTriggerRef = useRef(handleInteractTrigger);
  const handleActionTriggerRef = useRef(handleActionTrigger);
  const handleOpenFishingRef = useRef(handleOpenFishing);
  const hasSapuSapuEventRef = useRef(hasSapuSapuEvent);
  const equippedSlotRef = useRef(equippedSlot);
  const showFishingRef = useRef(showFishing);
  const canFishRef = useRef(canFish);
  const canInteractRef = useRef(canInteract);
  const canCleanRef = useRef(canClean);
  const canClearPestRef = useRef(canClearPest);
  const nearbyTrashRef = useRef(nearbyTrash);
  const isNearSapuSapuNeedNetRef = useRef(isNearSapuSapuNeedNet);

  useEffect(() => {
    handleInteractTriggerRef.current = handleInteractTrigger;
    handleActionTriggerRef.current = handleActionTrigger;
    handleOpenFishingRef.current = handleOpenFishing;
    hasSapuSapuEventRef.current = hasSapuSapuEvent;
    equippedSlotRef.current = equippedSlot;
    showFishingRef.current = showFishing;
    canFishRef.current = canFish;
    canInteractRef.current = canInteract;
    canCleanRef.current = canClean;
    canClearPestRef.current = canClearPest;
    nearbyTrashRef.current = nearbyTrash;
    isNearSapuSapuNeedNetRef.current = isNearSapuSapuNeedNet;
  });

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Pause Menu via Escape key
      if (e.key === 'Escape') {
        if (!showPrologue) {
          setIsPaused((prev) => !prev);
          sound.playDialogBlip('sal');
        }
        return;
      }

      // Toggle Camera Mode via [LeftAlt], [Alt], or [Tab] (Roblox LockCenter toggle)
      if (e.code === 'AltLeft' || e.code === 'AltRight' || e.key === 'Alt' || e.code === 'Tab') {
        e.preventDefault();
        keysPressed.current = {};
        toggleCameraLock();
        return;
      }

      // Never latch movement keys when modifier shortcuts (Ctrl/Meta/Alt) or modals are active
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !isModalOpenRef.current && !isPausedRef.current) {
        if (e.code) {
          keysPressed.current[e.code] = true;
        }
      }

      // Hotbar numbers: Tekan slot yang sedang aktif untuk kedua kalinya akan otomatis beralih ke tangan kosong (-1)
      if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        let targetSlot = -1;
        if (!hasSapuSapuEventRef.current) {
          if (e.code === 'Digit1') targetSlot = 0; // Serokan
          else if (e.code === 'Digit2') targetSlot = 2; // Alat Pancing
          else if (e.code === 'Digit3') targetSlot = 3; // Umpan Cacing
        } else {
          targetSlot = parseInt(e.code.replace('Digit', '')) - 1;
        }

        if (targetSlot !== -1) {
          setEquippedSlot((prev) => (prev === targetSlot ? -1 : targetSlot));
          sound.playDialogBlip('sal');
        }
      }

      // Quick Keybind [E] for Interact
      if (e.code === 'KeyE' || e.key === 'e' || e.key === 'E') {
        if (dialogueQueueRef.current || isModalOpenRef.current) {
          return;
        }
        handleInteractTriggerRef.current();
      }

      // Quick Keybind [F] for Action & Fishing (Mengambil sampah, membasmi hama, menangkap sapu-sapu, atau mancing)
      if (e.code === 'KeyF' || e.key === 'f' || e.key === 'F') {
        if (showFishingRef.current || dialogueQueueRef.current || isModalOpenRef.current) {
          return;
        }
        if (canFishRef.current && equippedSlotRef.current === 2) {
          handleOpenFishingRef.current();
        } else {
          handleActionTriggerRef.current();
        }
      }

      // Quick Keybind [V] to toggle Camera Perspective (First-Person vs Third-Person)
      if (e.code === 'KeyV' || e.key === 'v' || e.key === 'V') {
        if (!dialogueQueueRef.current && !isModalOpenRef.current && !showFishingRef.current) {
          togglePerspective();
        }
      }

      // Quick Keybind [Space] for Jumping!
      if (e.code === 'Space' && !isModalOpenRef.current && !showFishingRef.current) {
        e.preventDefault();
        if (jumpStateRef.current.offset <= 0.02) {
          jumpStateRef.current.isJumping = true;
          jumpStateRef.current.velocity = 7.2;
          sound.playFootstep('dirt');
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code) {
        keysPressed.current[e.code] = false;
      }
    };

    const clearAllKeys = () => {
      keysPressed.current = {};
      if (worldRef.current) {
        worldRef.current.isMoving = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearAllKeys();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearAllKeys);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearAllKeys);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [toggleCameraLock]);

  // Mouse Move & Multi-Touch Camera Look / Tap & Wheel Zoom Event Listeners
  useEffect(() => {
    let activeCamTouchId: number | null = null;
    let camStartX = 0;
    let camStartY = 0;
    let camLastX = 0;
    let camLastY = 0;
    let camStartTime = 0;
    let camMovedDist = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (!worldRef.current) return;

      // 1. Camera Lock mode (Laptop / PC Free Look without clicking)
      if (isCameraLockedRef.current) {
        worldRef.current.rotateCameraBy(e.movementX, e.movementY);
        return;
      }

      // 2. Fallback: Dragging mouse to orbit camera when in Cursor Mode
      if (isDraggingMouse.current) {
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
        worldRef.current.rotateCameraBy(dx * 1.5, dy * 1.5);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      // Right Click (button 2): Cukup klik kanan untuk keluar dari kamera toggle!
      if (e.button === 2) {
        e.preventDefault();
        if (isCameraLockedRef.current) {
          toggleCameraLock(false);
        }
        return;
      }

      // Left Click: If clicking directly on 3D canvas while in cursor mode, allow click-drag
      if (e.button === 0 && e.target === canvasRef.current) {
        isDraggingMouse.current = true;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      // Cukup klik kanan untuk keluar dari mode kamera
      if (isCameraLockedRef.current) {
        toggleCameraLock(false);
      }
    };

    const handleMouseUp = () => {
      isDraggingMouse.current = false;
    };

    const handleWheel = (e: WheelEvent) => {
      if (worldRef.current) {
        worldRef.current.zoomCamera(e.deltaY * 0.005);
      }
    };

    // Multi-touch safe camera look: claim only touches directly on 3D canvas so left analog & HUD taps stay isolated
    const handleTouchStart = (e: TouchEvent) => {
      if (isModalOpenRef.current || activeCamTouchId !== null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.target === canvasRef.current) {
          activeCamTouchId = touch.identifier;
          camStartX = touch.clientX;
          camStartY = touch.clientY;
          camLastX = touch.clientX;
          camLastY = touch.clientY;
          camStartTime = performance.now();
          camMovedDist = 0;
          break;
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (activeCamTouchId === null || !worldRef.current || isModalOpenRef.current) return;
      for (let i = 0; i < e.touches.length; i++) {
        const touch = e.touches[i];
        if (touch.identifier === activeCamTouchId) {
          const dx = touch.clientX - camLastX;
          const dy = touch.clientY - camLastY;
          camLastX = touch.clientX;
          camLastY = touch.clientY;
          camMovedDist += Math.hypot(dx, dy);
          worldRef.current.rotateCameraBy(dx * 1.8, dy * 1.8);
          break;
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (activeCamTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === activeCamTouchId) {
          const elapsed = performance.now() - camStartTime;
          const totalMoved = Math.max(camMovedDist, Math.hypot(touch.clientX - camStartX, touch.clientY - camStartY));
          activeCamTouchId = null;

          // Short clean tap on the 3D world triggers contextual action / raycast pickup
          if (totalMoved < 14 && elapsed < 280 && !isModalOpenRef.current && !showFishingRef.current) {
            if (worldRef.current) {
              const hitPestId = worldRef.current.getPestAtScreenPoint(touch.clientX, touch.clientY);
              const hitTrashId = worldRef.current.getTrashAtScreenPoint(touch.clientX, touch.clientY);
              if (hitPestId || hitTrashId) {
                handleActionTriggerRef.current();
                return;
              }
            }
            if (canClearPestRef.current || canCleanRef.current || nearbyTrashRef.current) {
              handleActionTriggerRef.current();
            } else if (isNearSapuSapuNeedNetRef.current) {
              triggerSalQuote('Pegang jaring dulu cuy! Tap item Jaring Sapu-Sapu di bawah.');
              sound.playDialogBlip('sal');
            } else if (canInteractRef.current) {
              handleInteractTriggerRef.current();
            } else if (canFishRef.current && equippedSlotRef.current === 2) {
              handleOpenFishingRef.current();
            }
          }
          break;
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [toggleCameraLock, triggerSalQuote]);

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none bg-slate-950 font-sans cursor-default">
      {/* Custom Game Cursor when in selection/cursor mode (hidden on touch devices) */}
      <GameCursor enabled={!isCameraLocked && !isTouchDevice} />

      {/* 3D WebGL Canvas */}
      <canvas
        ref={canvasRef}
        onClick={(e) => {
          if (isModalOpenRef.current || isTouchDeviceRef.current) return;

          // Free cursor raycast directly against trash items and pests:
          if (worldRef.current) {
            const hitPestId = worldRef.current.getPestAtScreenPoint(e.clientX, e.clientY);
            const hitTrashId = worldRef.current.getTrashAtScreenPoint(e.clientX, e.clientY);
            if (hitPestId || hitTrashId) {
              handleActionTrigger();
              return;
            }
          }

          // If near pest, trash, or active sapu-sapu: left-click immediately acts!
          if (canClearPest || canClean || nearbyTrash) {
            handleActionTrigger();
            return;
          }

          if (isNearSapuSapuNeedNet) {
            triggerSalQuote('Pegang jaring dulu cuy! Tekan [2] untuk menangkap ikan sapu-sapu.');
            sound.playDialogBlip('sal');
            return;
          }

          // Otherwise, left-clicking locks mouse into camera mode (Roblox LockCenter)
          if (!isCameraLockedRef.current && e.button === 0) {
            toggleCameraLock(true);
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          if (isCameraLockedRef.current) {
            toggleCameraLock(false);
          }
        }}
        className="w-full h-full block touch-none"
      />

      {/* HUD OVERLAY (TOP & BOTTOM BARS WITH CLEAN DOCKED MINIMAP) */}
      <HUD
        timeOfDay={timeOfDay}
        currentDay={currentDay}
        money={money}
        activeMission={activeMission}
        inventory={inventory}
        equippedSlot={equippedSlot}
        onSelectSlot={(slot) => {
          setEquippedSlot((prev) => (prev === slot ? -1 : slot));
          sound.playDialogBlip('sal');
        }}
        onOpenShop={() => setShowShop(true)}
        onNextDay={handleNextDay}
        canSleepNextDay={canSleepNextDay}
        isMuted={isMuted}
        onToggleMute={() => {
          const next = sound.toggleMute();
          setIsMuted(next);
        }}
        salQuote={salQuote}
        saveNotice={saveNotice}
        isCameraLocked={isCameraLocked}
        onToggleCameraLock={toggleCameraLock}
        isFirstPerson={isFirstPerson}
        onTogglePerspective={togglePerspective}
        hasSapuSapuEvent={hasSapuSapuEvent}
        pestsClearedCount={pestsClearedCount}
        onPauseClick={() => setIsPaused(true)}
        currentWeather={currentWeather}
        onToggleWeather={handleToggleWeather}
        graphicsQuality={graphicsQuality}
        onCycleGraphicsQuality={handleCycleGraphicsQuality}
        minimapNode={
          <Minimap
            playerPos={playerPos}
            playerRotationY={playerRotationY}
            trashItems={trashItems}
            sapuSapuSpots={hasSapuSapuEvent ? sapuSapuSpots : []}
          />
        }
      />

      {/* First-Person Precision Crosshair Reticle (Titik Bidik Halus saat FPP) */}
      {isFirstPerson && !dialogueQueue && !isModalOpenRef.current && !showFishing && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-20">
          <div className="relative flex items-center justify-center">
            {/* Center dot */}
            <div className="w-1.5 h-1.5 rounded-full bg-white/90 shadow-[0_0_3px_rgba(0,0,0,0.9)] border border-black/40" />
            {/* Subtle crosshair brackets */}
            <div className="absolute w-5 h-px bg-white/40 shadow-sm" />
            <div className="absolute h-5 w-px bg-white/40 shadow-sm" />
          </div>
        </div>
      )}

      {/* CONTEXTUAL ACTION BADGE (Clean text prompt without bubble / floating animation) */}
      {!isModalOpenRef.current && (canInteract || canClearPest || canClean || (canFish && equippedSlot === 2) || (canSleepNextDay && !isAtDepanRumah)) && (
        <div className="fixed bottom-26 left-1/2 -translate-x-1/2 z-30 pointer-events-auto select-none flex flex-col items-center gap-1">
          {canSleepNextDay && !isAtDepanRumah && (
            <div className="text-emerald-400 font-game text-xs font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] flex items-center gap-1.5">
              <span>🏡</span>
              <span>Tugas selesai! Kembali ke Depan Rumah untuk istirahat & terima gaji</span>
            </div>
          )}
          {canClearPest && liveNearbyPest && (
            <button
              onClick={handleActionTrigger}
              className="text-lime-300 hover:text-lime-200 font-game text-sm sm:text-base font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] flex items-center gap-2 cursor-pointer transition-colors bg-slate-900/90 px-4 py-2 rounded-xl border border-lime-400/60 ring-2 ring-lime-400/20"
            >
              <span className="text-lime-400 font-mono font-bold">[F]</span>
              <span>Basmi {liveNearbyPest.name} ({liveNearbyPest.plantName}) — {pestsClearedCount % 3}/3</span>
            </button>
          )}
          {canInteract && !canClearPest && (
            <button
              onClick={handleInteractTrigger}
              className="text-amber-300 hover:text-amber-200 font-game text-sm sm:text-base font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span className="text-amber-400 font-mono font-bold">[E]</span>
              <span>
                {canSleepNextDay && isAtDepanRumah
                  ? `Istirahat di Depan Rumah & Terima Gaji (Rp ${((activeMission?.salary || 150000) + (activeMission?.bonus || 0)).toLocaleString('id-ID')})`
                  : distToLemariMushola < 3.8
                  ? 'Interaksi dengan Lemari'
                  : distToTempatWudhu < 4.5
                  ? 'Wudhu (Bersuci)'
                  : distToEmpangSign < 3.8
                  ? 'Baca Papan Petuah'
                  : distToBulletin < 5.2
                  ? 'Baca Papan Pengumuman Isu Alam & Petisi'
                  : distToPosJaga < 5.2
                  ? 'Buka Pusat Daur Ulang Sampah (TPS)'
                  : distToLeaderboard < 4.5
                  ? 'Lihat Papan Peringkat Kuis'
                  : `Bicara dengan ${interactLabel}`}
              </span>
            </button>
          )}
          {!canInteract && !canClearPest && canClean && (
            <button
              onClick={handleActionTrigger}
              className={`font-game text-sm sm:text-base font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] flex items-center gap-2 cursor-pointer transition-colors ${
                isSapuSapuAction ? 'text-rose-400 hover:text-rose-300' : 'text-emerald-400 hover:text-emerald-300'
              }`}
            >
              <span className="font-mono font-bold">[F]</span>
              <span>
                {isSapuSapuAction ? 'Tangkap Ikan Sapu-Sapu' : 'Serok Sampah Sungai'}
              </span>
            </button>
          )}
          {!canInteract && !canClearPest && !canClean && canFish && equippedSlot === 2 && (
            <button
              onClick={handleOpenFishing}
              className="font-game text-sm sm:text-base font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] flex items-center gap-2 cursor-pointer transition-colors text-sky-300 hover:text-sky-200"
            >
              <span className="font-mono font-bold">[F]</span>
              <span>Lempar Kail & Mulai Mancing</span>
            </button>
          )}
        </div>
      )}

      {/* MOBILE VIRTUAL ANALOG + ACTION CLUSTER (Auto-enabled on phones/tablets) */}
      {isTouchDevice && !isModalOpenRef.current && !showFishing && !dialogueQueue && (
        <MobileControls
          showAnalog
          onMove={(moveRight, moveForward) => {
            mobileMoveRef.current.right = moveRight;
            mobileMoveRef.current.forward = moveForward;
          }}
          onJump={() => {
            if (jumpStateRef.current.offset <= 0.02) {
              jumpStateRef.current.isJumping = true;
              jumpStateRef.current.velocity = 7.2;
              sound.playFootstep('dirt');
            }
          }}
          onInteract={handleInteractTrigger}
          onAction={handleActionTrigger}
          onFish={handleOpenFishing}
          onSprintToggle={(running) => {
            isMobileSprintRef.current = running;
          }}
          canInteract={canInteract}
          canClean={canClean}
          canFish={canFish && equippedSlot === 2}
          canClearPest={canClearPest}
          onClearPest={handleActionTrigger}
          interactLabel={interactLabel}
        />
      )}

      {/* ON-SCREEN JUMP BUTTON (Desktop / non-touch fallback) */}
      {!isTouchDevice && !isModalOpenRef.current && !showFishing && (
        <button
          onClick={() => {
            if (jumpStateRef.current.offset <= 0.02) {
              jumpStateRef.current.isJumping = true;
              jumpStateRef.current.velocity = 7.2;
              sound.playFootstep('dirt');
            }
          }}
          className="fixed bottom-24 right-5 sm:right-8 z-30 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-slate-900/90 border-2 border-amber-400 text-amber-300 shadow-2xl backdrop-blur-md flex flex-col items-center justify-center hover:bg-slate-800 active:scale-90 transition-all cursor-pointer pointer-events-auto select-none"
          title="Lompat [Space]"
        >
          <span className="text-base sm:text-lg leading-none">🦘</span>
          <span className="text-[9px] font-mono font-bold leading-tight mt-0.5">Lompat</span>
        </button>
      )}

      {/* DIALOGUE MODAL */}
      {dialogueQueue && (
        <DialogueModal
          dialogues={dialogueQueue}
          onComplete={() => {
            setDialogueQueue(null);
            if (worldRef.current) {
              worldRef.current.isDialogFocus = false;
            }
          }}
        />
      )}

      {/* FISHING MINIGAME */}
      {showFishing && (
        <FishingMinigame
          equippedRod={inventory.equippedRod}
          hasBait={inventory.baitCount > 0}
          onFishCaught={handleFishCaught}
          onClose={handleCloseFishing}
        />
      )}

      {/* KOPERASI / UPGRADE SHOP */}
      {showShop && (
        <UpgradeModal
          money={money}
          inventory={inventory}
          onUpdateInventory={(newInv, newMoney) => {
            setInventory(newInv);
            setMoney(newMoney);
            triggerAutoSave(currentDay, newMoney, newInv);
          }}
          onClose={() => setShowShop(false)}
        />
      )}

      {/* PROLOGUE & INTRO MODAL */}
      {showPrologue && (
        <PrologueModal
          onStartGame={() => {
            setShowPrologue(false);
            isModalOpenRef.current = false;
            window.focus();
            if (!isTouchDeviceRef.current) {
              toggleCameraLock(true);
            }
          }}
        />
      )}

      {/* PAUSE MENU MODAL */}
      <PauseModal
        isOpen={isPaused}
        onResume={() => setIsPaused(false)}
        onReturnToMainMenu={() => {
          setIsPaused(false);
          setShowPrologue(true);
        }}
        isMuted={isMuted}
        onToggleMute={() => {
          const next = sound.toggleMute();
          setIsMuted(next);
        }}
        graphicsQuality={graphicsQuality}
        recommendedQuality={recommendedQuality}
        onChangeGraphicsQuality={handleChangeGraphicsQuality}
      />

      {/* WUDHU MODAL (Tata Cara & Urutan Wudhu dengan Gerakan 3D Nyata) */}
      <WudhuModal
        isOpen={isWudhuModalOpen}
        onClose={() => {
          setIsWudhuModalOpen(false);
          worldRef.current?.setWudhuActive(false, 0);
        }}
        onStepChange={(step) => {
          worldRef.current?.setWudhuActive(true, step);
        }}
        onComplete={() => {
          setIsWudhuModalOpen(false);
          setHasWudhu(true);
          hasWudhuRef.current = true;
          worldRef.current?.setWudhuActive(false, 0);
          sound.playReward();
          triggerSalQuote('Alhamdulillah, badan sudah bersih dan suci berwudhu. Sekarang siap masuk ke Mushola!');
        }}
        playSplashSound={() => sound.playSplash()}
      />

      {/* LEMARI MUSHOLA MODAL (Kain Sarung, Al-Qur'an Banyak Ayat, Mukena) */}
      <LemariMusholaModal
        isOpen={isLemariModalOpen}
        onClose={() => setIsLemariModalOpen(false)}
        isWearingSarung={isWearingSarung}
        onToggleSarung={(wearing) => {
          setIsWearingSarung(wearing);
          if (worldRef.current) {
            worldRef.current.player.setWearingSarung(wearing);
          }
          sound.playReward();
          if (wearing) {
            triggerSalQuote('Memakai sarung santri yang rapi untuk sholat dan mengaji di mushola.');
          } else {
            triggerSalQuote('Kembali mengenakan celana kerja dinas kebersihan desa.');
          }
        }}
        isHoldingQuran={isHoldingQuran}
        onToggleHoldingQuran={(holding) => {
          setIsHoldingQuran(holding);
          sound.playReward();
          if (holding) {
            triggerSalQuote('Mengambil dan memegang Mushaf Al-Qur\'an dari lemari mushola.');
          } else {
            triggerSalQuote('Menaruh kembali Mushaf Al-Qur\'an ke dalam lemari.');
          }
        }}
        onTadarusComplete={(surah) => {
          sound.playReward();
          triggerSalQuote(`Alhamdulillah, selesai membaca ${surah}. Hati terasa sejuk.`);
        }}
      />

      {/* NATURE QUIZ MODAL (Kuis Tantangan Alam 10 Soal Bersama Penguji Anindya) */}
      <NatureQuizModal
        isOpen={showNatureQuiz}
        onClose={() => {
          setShowNatureQuiz(false);
          if (worldRef.current) {
            worldRef.current.isDialogFocus = false;
          }
        }}
        onCompleteQuiz={handleCompleteQuiz}
        onOpenLeaderboard={() => {
          setShowNatureQuiz(false);
          setShowLeaderboard(true);
        }}
      />

      {/* LEADERBOARD MODAL (Papan Peringkat Transkrip Nilai Tantangan Alam) */}
      <LeaderboardModal
        isOpen={showLeaderboard}
        onClose={() => {
          setShowLeaderboard(false);
          if (worldRef.current) {
            worldRef.current.isDialogFocus = false;
          }
        }}
        leaderboard={leaderboardData}
        onStartQuiz={() => {
          setShowLeaderboard(false);
          setShowNatureQuiz(true);
        }}
      />

      {/* RECYCLING CENTER MODAL (COLLECT -> SORT -> REFINE -> PRODUCT) */}
      {showRecyclingCenter && (
        <RecyclingCenterModal
          isOpen={showRecyclingCenter}
          onClose={() => {
            setShowRecyclingCenter(false);
            if (worldRef.current) {
              worldRef.current.isDialogFocus = false;
            }
          }}
          collectedWaste={collectedWaste}
          onUpdateCollectedWaste={(newWaste) => setCollectedWaste(newWaste)}
          onAddMoney={(amount, reason) => {
            setMoney((prev) => prev + amount);
            triggerSalQuote(`Terima pembayaran ${reason}: +Rp ${amount.toLocaleString('id-ID')}!`);
          }}
          onTriggerQuote={(q) => triggerSalQuote(q)}
        />
      )}

      {/* ENVIRONMENTAL BULLETIN MODAL (Papan Pengumuman Isu Terkini Alam & Kritik SDA) */}
      {showBulletinModal && (
        <EnvironmentalBulletinModal
          isOpen={showBulletinModal}
          onClose={() => {
            setShowBulletinModal(false);
            if (worldRef.current) {
              worldRef.current.isDialogFocus = false;
            }
          }}
          hasSignedPetition={hasSignedPetition}
          onSignPetition={() => setHasSignedPetition(true)}
          onTriggerQuote={(q) => triggerSalQuote(q)}
        />
      )}

      {/* WUDHU REQUIREMENT BANNER WARNING */}
      {wudhuNotice && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-amber-950/95 border-2 border-amber-400 text-amber-200 font-game text-xs sm:text-sm font-bold shadow-2xl backdrop-blur-md flex items-center gap-3 animate-bounce">
          <span className="text-xl">⚠️</span>
          <span>{wudhuNotice}</span>
        </div>
      )}

      {/* MUSHAF AL-QUR'AN BANNER REMINDER */}
      {isHoldingQuran && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-5 py-2.5 rounded-2xl bg-emerald-950/95 border-2 border-emerald-400 text-emerald-200 font-game text-xs sm:text-sm font-bold shadow-2xl backdrop-blur-md flex items-center gap-2.5">
          <span className="text-xl">📖</span>
          <span>Mushaf Al-Qur'an sedang dipegang — Kembalikan ke lemari mushola sebelum keluar dari masjid!</span>
        </div>
      )}

      {/* SMA SCIENCE QUIZ MODAL (Muncul Setiap Menyingkirkan 3 Hama di Kebun Warga) */}
      <SmaQuizModal
        isOpen={showSmaQuiz}
        questionIndex={smaQuestionIndex}
        onAnswer={(isCorrect, rewardPoints) => {
          if (isCorrect) {
            setMoney((prev) => prev + 25000);
            sound.playReward();
            triggerSalQuote(`Luar biasa! Jawaban Kuis Sains SMA tepat! (+Rp 25.000 & Wawasan Berbobot)`);
          } else {
            sound.playDialogBlip('sal');
            triggerSalQuote(`Tetap semangat! Pelajari pembahasan ilmiahnya demi kelestarian agrosistem desa.`);
          }
          setSmaQuestionIndex((prev) => prev + 1);
        }}
        onClose={() => setShowSmaQuiz(false)}
      />
    </div>
  );
}
