import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Trash2, Fish, Zap, Bug } from 'lucide-react';

interface MobileControlsProps {
  showAnalog?: boolean;
  onMove: (moveRight: number, moveForward: number) => void;
  onJump: () => void;
  onInteract: () => void;
  onAction: () => void;
  onFish: () => void;
  onSprintToggle: (running: boolean) => void;
  canInteract: boolean;
  canClean: boolean;
  canFish: boolean;
  canClearPest?: boolean;
  onClearPest?: () => void;
  interactLabel: string;
}

const MAX_STICK_RADIUS = 40;
const DEADZONE = 0.12;

export const MobileControls: React.FC<MobileControlsProps> = React.memo(({
  showAnalog = true,
  onMove,
  onJump,
  onInteract,
  onAction,
  onFish,
  onSprintToggle,
  canInteract,
  canClean,
  canFish,
  canClearPest,
  onClearPest,
  interactLabel,
}) => {
  const [isSprint, setIsSprint] = useState(false);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isAnalogActive, setIsAnalogActive] = useState(false);
  const [isFullTilt, setIsFullTilt] = useState(false);
  const activePointerIdRef = useRef<number | null>(null);
  const centerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      onMove(0, 0);
    };
  }, [onMove]);

  const updateStickFromClient = (clientX: number, clientY: number) => {
    const dx = clientX - centerRef.current.x;
    const dy = clientY - centerRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, MAX_STICK_RADIUS);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
    const ky = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

    setKnobPos({ x: kx, y: ky });

    const normMag = clampedDist / MAX_STICK_RADIUS;
    if (normMag <= DEADZONE) {
      setIsFullTilt(false);
      onMove(0, 0);
      return;
    }

    const scaledMag = (normMag - DEADZONE) / (1 - DEADZONE);
    const dirX = dist > 0.001 ? dx / dist : 0;
    const dirY = dist > 0.001 ? dy / dist : 0;
    const moveRight = dirX * scaledMag;
    const moveForward = -dirY * scaledMag; // Up on screen = forward (+1)

    setIsFullTilt(normMag >= 0.88);
    onMove(moveRight, moveForward);
  };

  const resetStick = () => {
    activePointerIdRef.current = null;
    setIsAnalogActive(false);
    setIsFullTilt(false);
    setKnobPos({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const handleStickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerIdRef.current !== null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    centerRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic touch environments
    }
    setIsAnalogActive(true);
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handleStickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerIdRef.current !== e.pointerId) return;
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handleStickPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerIdRef.current !== e.pointerId) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
    resetStick();
  };

  const toggleSprint = (e: React.MouseEvent | React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
    const next = !isSprint;
    setIsSprint(next);
    onSprintToggle(next);
  };

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      {/* LEFT VIRTUAL ANALOG JOYSTICK (Mobile / Touch Movement) */}
      {showAnalog && (
        <div className="pointer-events-none fixed bottom-22 sm:bottom-24 left-3 sm:left-6 z-30 select-none">
          <div
            onPointerDown={handleStickPointerDown}
            onPointerMove={handleStickPointerMove}
            onPointerUp={handleStickPointerEnd}
            onPointerCancel={handleStickPointerEnd}
            onLostPointerCapture={handleStickPointerEnd}
            onTouchStart={stopBubble}
            className={`pointer-events-auto relative w-28 h-28 rounded-full touch-none flex items-center justify-center transition-colors border-2 shadow-2xl ${
              isFullTilt
                ? 'bg-amber-950/75 border-amber-400/90 ring-4 ring-amber-400/25'
                : isAnalogActive
                ? 'bg-slate-900/85 border-emerald-400/80 ring-2 ring-emerald-400/20'
                : 'bg-slate-900/75 border-white/25'
            }`}
            aria-label="Analog Pergerakan"
          >
            {/* Subtle directional cross dots */}
            <span className="absolute top-2 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
            <span className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
            <span className="absolute left-2 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
            <span className="absolute right-2 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />

            {/* Inner draggable thumb knob */}
            <div
              style={{
                transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
              }}
              className={`w-12 h-12 rounded-full border-2 shadow-lg pointer-events-none transition-colors ${
                isFullTilt
                  ? 'bg-amber-400/90 border-amber-100'
                  : isAnalogActive
                  ? 'bg-emerald-400/85 border-white'
                  : 'bg-white/75 border-white/90'
              }`}
            />
            {isFullTilt && (
              <span className="absolute -top-5 text-[9px] font-mono font-bold text-amber-300 drop-shadow">
                LARI
              </span>
            )}
          </div>
        </div>
      )}

      {/* RIGHT ACTION, JUMP & SPRINT CLUSTER */}
      <div
        onTouchStart={stopBubble}
        onPointerDown={stopBubble}
        className="pointer-events-none fixed bottom-22 sm:bottom-24 right-3 sm:right-6 z-30 flex flex-col items-end gap-2.5 select-none"
      >
        {/* Sprint & Jump Row */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={stopBubble}
            onTouchStart={stopBubble}
            onClick={toggleSprint}
            className={`pointer-events-auto touch-manipulation w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer ${
              isSprint
                ? 'bg-amber-500 border-amber-300 text-slate-950 font-bold ring-2 ring-amber-400/50'
                : 'bg-slate-900/90 border-white/25 text-slate-200'
            }`}
            title="Lari Cepat"
          >
            <Zap className="w-5 h-5" />
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onJump();
            }}
            onTouchStart={stopBubble}
            className="pointer-events-auto touch-manipulation w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-slate-900/92 border-2 border-amber-400 text-amber-300 shadow-2xl flex flex-col items-center justify-center active:scale-90 transition-transform cursor-pointer"
            title="Lompat"
          >
            <span className="text-base leading-none">🦘</span>
            <span className="text-[8px] font-mono font-bold leading-tight mt-0.5">Lompat</span>
          </button>
        </div>

        {/* Contextual Action Buttons Row */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Basmi Hama Kebun Button */}
          {canClearPest && (
            <button
              type="button"
              onPointerDown={stopBubble}
              onTouchStart={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                (onClearPest || onAction)();
              }}
              className="pointer-events-auto touch-manipulation w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-lime-600 to-emerald-500 text-white font-game font-bold flex flex-col items-center justify-center shadow-xl border-2 border-lime-300 active:scale-95 transition-transform cursor-pointer ring-2 ring-lime-400/40"
              title="Basmi Hama Tanaman"
            >
              <Bug className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] sm:text-[10px] mt-0.5">Basmi</span>
            </button>
          )}

          {/* Mancing Button */}
          {canFish && (
            <button
              type="button"
              onPointerDown={stopBubble}
              onTouchStart={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                onFish();
              }}
              className="pointer-events-auto touch-manipulation w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 text-white font-game font-bold flex flex-col items-center justify-center shadow-xl border-2 border-sky-300 active:scale-95 transition-transform cursor-pointer"
              title="Mulai Mancing"
            >
              <Fish className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] sm:text-[10px] mt-0.5">Mancing</span>
            </button>
          )}

          {/* Clean / Scoop Trash Button */}
          {canClean && (
            <button
              type="button"
              onPointerDown={stopBubble}
              onTouchStart={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                onAction();
              }}
              className="pointer-events-auto touch-manipulation w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-game font-bold flex flex-col items-center justify-center shadow-xl border-2 border-emerald-300 active:scale-95 transition-transform cursor-pointer"
              title="Serok Sampah"
            >
              <Trash2 className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] sm:text-[10px] mt-0.5">Serok</span>
            </button>
          )}

          {/* Interact Button */}
          {canInteract && (
            <button
              type="button"
              onPointerDown={stopBubble}
              onTouchStart={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                onInteract();
              }}
              className="pointer-events-auto touch-manipulation px-3.5 sm:px-5 h-14 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 font-game font-bold flex items-center gap-2 shadow-xl border-2 border-amber-200 active:scale-95 transition-transform cursor-pointer"
              title="Bicara / Interaksi"
            >
              <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
              <div className="text-left">
                <div className="text-[11px] sm:text-xs uppercase tracking-wider font-black">
                  {interactLabel.includes('Pusat') || interactLabel.includes('Papan') || interactLabel.includes('Lemari') || interactLabel.includes('Wudhu')
                    ? 'Interaksi'
                    : 'Bicara'}
                </div>
                <div className="text-[9px] sm:text-[10px] opacity-85 max-w-[110px] truncate">{interactLabel}</div>
              </div>
            </button>
          )}
        </div>
      </div>
    </>
  );
});

