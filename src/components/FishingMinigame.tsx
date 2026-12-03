import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RodGrade, CaughtFish, FishSpecies } from '../types/game';
import { ROD_CONFIGS, FISH_SPECIES } from '../game/constants';
import { sound } from '../game/soundSystem';
import confetti from 'canvas-confetti';

interface FishingMinigameProps {
  equippedRod: RodGrade;
  hasBait: boolean;
  onFishCaught: (fish: CaughtFish) => void;
  onClose: () => void;
}

export const FishingMinigame: React.FC<FishingMinigameProps> = ({
  equippedRod,
  hasBait,
  onFishCaught,
  onClose,
}) => {
  // Phases: 'waiting' -> 'strike' -> 'reeling' -> 'caught' | 'escaped'
  const [phase, setPhase] = useState<'waiting' | 'strike' | 'reeling' | 'caught' | 'escaped'>('waiting');
  const [progress, setProgress] = useState(45); // 0 to 100%
  const [fishPos, setFishPos] = useState(50);
  const [barPos, setBarPos] = useState(50);
  const [isPressingReel, setIsPressingReel] = useState(false);
  const [caughtFishData, setCaughtFishData] = useState<CaughtFish | null>(null);

  // Keep latest callbacks in refs to prevent stale closures and avoid triggering effects
  const onFishCaughtRef = useRef(onFishCaught);
  useEffect(() => {
    onFishCaughtRef.current = onFishCaught;
  }, [onFishCaught]);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const isPressingReelRef = useRef(false);
  useEffect(() => {
    isPressingReelRef.current = isPressingReel;
  }, [isPressingReel]);

  // Live game loop physics refs
  const progressRef = useRef(45);
  const fishPosRef = useRef(50);
  const barPosRef = useRef(50);
  const barVelocityRef = useRef(0);
  const fishTargetPosRef = useRef(50);
  const fishSpeedRef = useRef(0.85);

  const rod = ROD_CONFIGS[equippedRod] || ROD_CONFIGS.low;

  // 1. Starting fishing immediately on open (Mulai Memancing...)
  useEffect(() => {
    sound.playSplash();
    // Fast, responsive bite delay: 1.0 to 2.2 seconds
    const biteDelay = 1000 + Math.random() * 1200;
    const timer = setTimeout(() => {
      setPhase('strike');
      sound.playStrike();
    }, biteDelay);

    return () => clearTimeout(timer);
  }, []);

  // Handle striking / hooking the fish
  const handleStrike = useCallback(() => {
    sound.playReelClick();
    progressRef.current = 50;
    fishPosRef.current = 50;
    barPosRef.current = 50;
    barVelocityRef.current = 0;
    setProgress(50);
    setFishPos(50);
    setBarPos(50);
    setPhase('reeling');
  }, []);

  // If player doesn't strike within 3.5 seconds, fish escapes!
  useEffect(() => {
    if (phase !== 'strike') return;
    const escapeTimer = setTimeout(() => {
      setPhase('escaped');
      sound.playSplash();
      setTimeout(() => {
        onCloseRef.current();
      }, 1600);
    }, 3500);

    return () => clearTimeout(escapeTimer);
  }, [phase]);

  // Caught success logic - executed purely outside any setState updater
  const handleCaughtSuccess = useCallback(() => {
    const luckRoll = Math.random() + rod.luckBonus + (hasBait ? 0.15 : 0);

    let candidates: FishSpecies[];
    if (luckRoll > 1.35) {
      candidates = FISH_SPECIES.filter((f) => f.rarity === 'legendary');
    } else if (luckRoll > 0.95) {
      candidates = FISH_SPECIES.filter((f) => f.rarity === 'super_rare');
    } else if (luckRoll > 0.55) {
      candidates = FISH_SPECIES.filter((f) => f.rarity === 'rare');
    } else {
      candidates = FISH_SPECIES.filter((f) => f.rarity === 'common');
    }

    if (candidates.length === 0) candidates = [FISH_SPECIES[0]];
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];

    const minW = Math.max(rod.minWeight, chosen.minWeight);
    const maxW = Math.min(rod.maxWeight, chosen.maxWeight);
    const weight = Number((minW + Math.random() * (maxW - minW)).toFixed(1));
    const value = Math.round(chosen.basePrice * (weight / chosen.minWeight));

    const result: CaughtFish = {
      id: `fish_${Date.now()}`,
      speciesName: chosen.name,
      rarity: chosen.rarity,
      weight,
      value,
      timestamp: Date.now(),
    };

    setCaughtFishData(result);
    sound.playFanfare();
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.3 },
    });
    setPhase('caught');

    // Notify parent safely outside of render phase
    onFishCaughtRef.current(result);

    // Auto-dismiss after 3.2 seconds
    setTimeout(() => {
      onCloseRef.current();
    }, 3200);
  }, [rod, hasBait]);

  // Reeling game loop - decoupled physics interval
  useEffect(() => {
    if (phase !== 'reeling') return;

    const interval = setInterval(() => {
      // 1. Move fish target dynamically
      if (Math.random() < 0.08) {
        fishTargetPosRef.current = 15 + Math.random() * 70;
        fishSpeedRef.current = 0.8 + Math.random() * 1.1;
      }

      const diff = fishTargetPosRef.current - fishPosRef.current;
      const move = Math.sign(diff) * Math.min(Math.abs(diff), fishSpeedRef.current * 1.8);
      const nextFish = Math.max(10, Math.min(90, fishPosRef.current + move));
      fishPosRef.current = nextFish;

      // 2. Physics for catch bar
      if (isPressingReelRef.current) {
        barVelocityRef.current = Math.min(barVelocityRef.current + 0.55, 3.2);
        sound.playReelClick();
      } else {
        barVelocityRef.current = Math.max(barVelocityRef.current - 0.45, -2.8);
      }
      const nextBar = barPosRef.current + barVelocityRef.current;
      if (nextBar <= 12 || nextBar >= 88) {
        barVelocityRef.current = 0;
      }
      const clampedBar = Math.max(12, Math.min(88, nextBar));
      barPosRef.current = clampedBar;

      // 3. Check if bar overlaps fish
      const barWidth = 30;
      const isOverlapping = Math.abs(clampedBar - nextFish) < barWidth / 2;
      const nextProgress = Math.max(0, Math.min(100, progressRef.current + (isOverlapping ? 2.0 : -0.5)));
      progressRef.current = nextProgress;

      // Update state for UI display
      setFishPos(nextFish);
      setBarPos(clampedBar);
      setProgress(nextProgress);

      // Check win/loss conditions outside of state setter functions
      if (nextProgress >= 100) {
        clearInterval(interval);
        handleCaughtSuccess();
      } else if (nextProgress <= 0) {
        clearInterval(interval);
        setPhase('escaped');
        sound.playSplash();
        setTimeout(() => {
          onCloseRef.current();
        }, 1600);
      }
    }, 24);

    return () => clearInterval(interval);
  }, [phase, handleCaughtSuccess]);

  // Keyboard shortcut listener ([F] and [Space] for Strike, Hook & Reeling)
  useEffect(() => {
    const isFishActionKey = (e: KeyboardEvent) =>
      e.code === 'KeyF' || e.key === 'f' || e.key === 'F' || e.code === 'Space' || e.code === 'Enter';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFishActionKey(e)) {
        e.preventDefault();
        if (phase === 'strike') {
          handleStrike();
        } else if (phase === 'reeling') {
          setIsPressingReel(true);
        } else if (phase === 'caught') {
          onCloseRef.current();
        }
      }
      if (e.code === 'Escape') {
        onCloseRef.current();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (isFishActionKey(e)) {
        setIsPressingReel(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [phase, handleStrike]);

  return (
    // Clean floating indicator without modal backdrop box
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center pointer-events-auto select-none">
      {/* 1. Indikator: Mulai Memancing... */}
      {phase === 'waiting' && (
        <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-slate-900/90 border border-sky-400/80 shadow-2xl backdrop-blur-md text-white animate-pulse">
          <span className="text-xl">🎣</span>
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-bold text-sky-300 font-game">Mulai Memancing...</span>
            <span className="text-[10px] text-slate-300">Menunggu ikan menyambar... (Tekan [F] saat menyambar)</span>
          </div>
          <button
            onClick={() => onCloseRef.current()}
            className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Tarik Joran
          </button>
        </div>
      )}

      {/* 2. Indikator: Ikan Menyambar! */}
      {phase === 'strike' && (
        <button
          onClick={handleStrike}
          className="flex items-center gap-3 px-6 py-3 rounded-full bg-linear-to-r from-amber-500 via-orange-500 to-amber-600 border-2 border-yellow-300 shadow-2xl backdrop-blur-md text-white font-game text-sm sm:text-base font-black animate-bounce cursor-pointer active:scale-95 transition-all"
        >
          <span className="text-xl">⚡</span>
          <span>IKAN MENYAMBAR! TEKAN [F] / KLIK TARIK!</span>
          <span className="text-xl">⚡</span>
        </button>
      )}

      {/* 3. Indikator: Reeling Timing Bar (Ramping & Elegan) */}
      {phase === 'reeling' && (
        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-900/90 border border-sky-400/60 shadow-2xl backdrop-blur-md w-72 sm:w-80">
          <div className="flex justify-between items-center w-full text-[11px] font-game">
            <span className="text-amber-300 flex items-center gap-1">
              <span>🎣</span> Tahan [F] / Klik Tarik!
            </span>
            <span className="text-emerald-400 font-bold font-mono">{Math.round(progress)}%</span>
          </div>

          {/* Catch Progress Bar */}
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div
              className="h-full bg-emerald-500 transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Reel Tension Tracker */}
          <div
            onMouseDown={() => setIsPressingReel(true)}
            onMouseUp={() => setIsPressingReel(false)}
            onTouchStart={() => setIsPressingReel(true)}
            onTouchEnd={() => setIsPressingReel(false)}
            className="relative w-full h-10 bg-slate-950/80 rounded-xl border border-sky-500/40 overflow-hidden flex items-center cursor-pointer shadow-inner"
          >
            {/* Green catch bar */}
            <div
              className="absolute top-0 bottom-0 bg-emerald-500/40 border-2 border-emerald-400 rounded-lg shadow-md pointer-events-none transition-transform"
              style={{
                width: '26%',
                left: `${barPos - 13}%`,
              }}
            />

            {/* Fish icon */}
            <div
              className="absolute text-lg select-none pointer-events-none transition-all duration-75"
              style={{
                left: `${fishPos - 3}%`,
              }}
            >
              🐟
            </div>
          </div>
        </div>
      )}

      {/* 4. Indikator: Dapat Ikan! */}
      {phase === 'caught' && (
        <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-slate-900/95 border-2 border-emerald-400 shadow-2xl backdrop-blur-md text-white font-game animate-in fade-in zoom-in duration-200">
          <span className="text-2xl">🎉</span>
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-bold text-emerald-300">
              Dapat Ikan: {caughtFishData?.speciesName}!
            </span>
            <span className="text-[11px] text-amber-300 font-sans">
              Berat: {caughtFishData?.weight} kg · Nilai Jual Rp {caughtFishData?.value.toLocaleString('id-ID')}
            </span>
          </div>
          <button
            onClick={() => onCloseRef.current()}
            className="ml-2 px-3 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950 font-sans cursor-pointer transition-colors"
          >
            Mantap!
          </button>
        </div>
      )}

      {/* 5. Indikator: Ikan Lepas! */}
      {phase === 'escaped' && (
        <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900/95 border border-rose-500 shadow-2xl backdrop-blur-md text-white font-game">
          <span className="text-xl">💨</span>
          <span className="text-xs sm:text-sm font-bold text-rose-300">Ikan Lepas! Coba lempar umpan lagi.</span>
          <button
            onClick={() => onCloseRef.current()}
            className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}
    </div>
  );
};
