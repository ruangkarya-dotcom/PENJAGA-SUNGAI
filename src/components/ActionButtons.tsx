import React from 'react';
import { MessageSquare, Trash2, Fish, Zap, Bug } from 'lucide-react';

interface ActionButtonsProps {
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

export const ActionButtons: React.FC<ActionButtonsProps> = ({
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
  const [isSprint, setIsSprint] = React.useState(false);

  const toggleSprint = () => {
    const next = !isSprint;
    setIsSprint(next);
    onSprintToggle(next);
  };

  // Only render if there is an available action or sprint
  if (!canInteract && !canClean && !canFish && !canClearPest) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-end items-end p-4 sm:p-6 select-none pb-24">
      <div className="pointer-events-auto flex flex-col items-end gap-3">
        {/* Sprint Toggle */}
        <button
          onClick={toggleSprint}
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer ${
            isSprint
              ? 'bg-amber-500 border-amber-300 text-slate-950 font-bold ring-2 ring-amber-400/50'
              : 'bg-slate-900/80 border-white/20 text-slate-300 hover:bg-slate-800'
          }`}
          title="Lari Cepat [Shift]"
        >
          <Zap className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Basmi Hama Kebun Button */}
          {canClearPest && (
            <button
              onClick={onClearPest || onAction}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-lime-600 to-emerald-500 text-white font-game font-bold flex flex-col items-center justify-center shadow-xl border-2 border-lime-300 animate-bounce active:scale-95 transition-transform cursor-pointer ring-2 ring-lime-400/40"
              title="Basmi Hama Tanaman [F]"
            >
              <Bug className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] sm:text-[10px] mt-0.5">Basmi [F]</span>
            </button>
          )}

          {/* Mancing Button */}
          {canFish && (
            <button
              onClick={onFish}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 text-white font-game font-bold flex flex-col items-center justify-center shadow-xl border-2 border-sky-300 animate-pulse active:scale-95 transition-transform cursor-pointer"
              title="Mulai Mancing [F]"
            >
              <Fish className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] sm:text-[10px] mt-0.5">Mancing [F]</span>
            </button>
          )}

          {/* Clean / Scoop Trash Button */}
          {canClean && (
            <button
              onClick={onAction}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-game font-bold flex flex-col items-center justify-center shadow-xl border-2 border-emerald-300 animate-bounce active:scale-95 transition-transform cursor-pointer"
              title="Serok Sampah [F]"
            >
              <Trash2 className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[9px] sm:text-[10px] mt-0.5">Serok [F]</span>
            </button>
          )}

          {/* Interact Button */}
          {canInteract && (
            <button
              onClick={onInteract}
              className="px-4 sm:px-5 h-14 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 font-game font-bold flex items-center gap-2 shadow-xl border-2 border-amber-200 active:scale-95 transition-transform cursor-pointer hover:brightness-105"
              title="Bicara / Interaksi [E]"
            >
              <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6" />
              <div className="text-left">
                <div className="text-[11px] sm:text-xs uppercase tracking-wider font-black">
                  {interactLabel.includes('Pusat') || interactLabel.includes('Papan') || interactLabel.includes('Lemari') || interactLabel.includes('Wudhu')
                    ? 'Interaksi [E]'
                    : 'Bicara [E]'}
                </div>
                <div className="text-[9px] sm:text-[10px] opacity-85 max-w-[120px] truncate">{interactLabel}</div>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
