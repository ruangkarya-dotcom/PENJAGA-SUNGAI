import React from 'react';
import { sound } from '../game/soundSystem';
import { GraphicsQuality } from '../types/game';
import { Play, Home, Gauge, Volume2, VolumeX } from 'lucide-react';

interface PauseModalProps {
  isOpen: boolean;
  onResume: () => void;
  onReturnToMainMenu: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  graphicsQuality: GraphicsQuality;
  recommendedQuality: GraphicsQuality;
  onChangeGraphicsQuality: (quality: GraphicsQuality) => void;
}

const QUALITY_OPTIONS: {
  id: GraphicsQuality;
  label: string;
  desc: string;
}[] = [
  { id: 'low', label: 'Low', desc: 'Paling ringan & stabil untuk HP/GPU standar' },
  { id: 'medium', label: 'Medium', desc: 'Seimbang, bayangan halus & hemat baterai' },
  { id: 'high', label: 'High', desc: 'Detail penuh, bayangan tajam & cahaya malam' },
  { id: 'ultra', label: 'Ultra', desc: 'Jarak pandang jauh, resolusi & efek maksimal' },
];

export const PauseModal: React.FC<PauseModalProps> = ({
  isOpen,
  onResume,
  onReturnToMainMenu,
  isMuted,
  onToggleMute,
  graphicsQuality,
  recommendedQuality,
  onChangeGraphicsQuality,
}) => {
  if (!isOpen) return null;

  const activeOption = QUALITY_OPTIONS.find((q) => q.id === graphicsQuality) || QUALITY_OPTIONS[1];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn select-none font-sans">
      <div className="relative w-full max-w-md bg-slate-900 border-2 border-teal-500/50 rounded-3xl shadow-[0_0_50px_rgba(20,184,166,0.3)] p-6 sm:p-8 text-white overflow-hidden">
        {/* Decorative ambient glows */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-teal-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-sky-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="text-center mb-5 border-b border-slate-800 pb-4">
          <span className="text-xs uppercase tracking-widest text-teal-400 font-bold font-mono">
            SIMULASI PAUSE
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-game text-amber-300 tracking-wide mt-1">
            Permainan Dijeda
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Tarik napas sejenak, Penjaga Sungai!
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3.5 mb-5">
          {/* Resume */}
          <button
            onClick={() => {
              sound.playReward();
              onResume();
            }}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 font-black text-slate-950 text-base tracking-wider font-game shadow-lg shadow-teal-900/30 flex items-center justify-center gap-3 cursor-pointer transition-all active:scale-98"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>Lanjutkan Bermain</span>
          </button>

          {/* Adaptive Graphics Quality Selector */}
          <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
                <Gauge className="w-4 h-4 text-sky-400" />
                <span>Kualitas Grafis Adaptif</span>
              </div>
              <span className="text-[10px] font-mono text-sky-300 bg-sky-950/80 border border-sky-700/60 px-2 py-0.5 rounded-md">
                Saran: {recommendedQuality.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {QUALITY_OPTIONS.map((opt) => {
                const isSelected = graphicsQuality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sound.playDialogBlip('sal');
                      onChangeGraphicsQuality(opt.id);
                    }}
                    className={`py-2 px-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-teal-500 text-slate-950 border-teal-300 shadow-md'
                        : 'bg-slate-900/75 text-slate-300 border-slate-700 hover:bg-slate-700/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-400 leading-snug">
              {activeOption.desc}
            </p>
          </div>

          {/* Sound / Mute Toggle */}
          <button
            onClick={() => {
              onToggleMute();
            }}
            className="w-full py-3 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-700/85 border border-slate-700 text-slate-200 font-bold text-sm flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              <span>Efek Suara & Audio</span>
            </div>
            <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${isMuted ? 'bg-rose-950 text-rose-300 border border-rose-600/50' : 'bg-emerald-950 text-emerald-300 border border-emerald-600/50'}`}>
              {isMuted ? 'Mati (Mute)' : 'Aktif'}
            </span>
          </button>
        </div>

        {/* Main Menu Return */}
        <div className="border-t border-slate-800 pt-4">
          <button
            onClick={() => {
              sound.playDialogBlip('sal');
              onReturnToMainMenu();
            }}
            className="w-full py-3 px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/70 text-rose-200 hover:text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Menu Utama</span>
          </button>
        </div>
      </div>
    </div>
  );
};
