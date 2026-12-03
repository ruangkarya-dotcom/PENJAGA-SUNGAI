import React, { useState } from 'react';
import { sound } from '../game/soundSystem';
import { Play, ShieldAlert, Navigation, ChevronLeft, ChevronRight } from 'lucide-react';

interface PrologueModalProps {
  onStartGame: () => void;
}

export const PrologueModal: React.FC<PrologueModalProps> = ({ onStartGame }) => {
  const [activeSlide, setActiveSlide] = useState<1 | 2>(1);

  const handleStart = () => {
    sound.playReward();
    onStartGame();
  };

  const switchSlide = (slide: 1 | 2) => {
    sound.playDialogBlip('sal');
    setActiveSlide(slide);
  };

  // Dynamic solid flat colors (No gradients, no blurs, no glowing halos)
  const isSlide1 = activeSlide === 1;
  const modalBorder = isSlide1 ? 'border-emerald-500' : 'border-amber-500';
  const actionButton = isSlide1
    ? 'bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950'
    : 'bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      {/* Main Card: Solid Flat Background & Solid Border */}
      <div className={`w-full max-w-lg bg-slate-900 border-2 ${modalBorder} rounded-2xl p-5 sm:p-6 text-white relative overflow-hidden max-h-[94vh] flex flex-col`}>
        {/* Slide Content Box (Flat Solid Cards) */}
        <div className="flex-1 overflow-y-auto mb-3">
          {activeSlide === 1 && (
            <div className="bg-slate-800 border-2 border-emerald-500 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                <div className="flex items-center gap-2 text-emerald-400 font-black text-xs uppercase tracking-wide">
                  <Navigation className="w-4 h-4 text-emerald-400" />
                  <span>CARA BERMAIN</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-900 text-emerald-200 border border-emerald-500 font-bold">
                  Halaman 1 dari 2
                </span>
              </div>
              <ul className="text-xs space-y-2 text-slate-100 font-medium pl-1">
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Pemain dapat menggerakkan karakter menggunakan tombol navigasi atau keyboard (W, A, S, D).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Jelajahi seluruh area yang tersedia pada map desa.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Kunjungi bangunan dan tempat-tempat yang tersedia di desa.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Ikuti tanda jalur bercahaya yang muncul di tanah menuju tujuan misi aktif.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Selesaikan misi atau tantangan yang diberikan.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Kumpulkan poin serta koin upah dari setiap misi yang berhasil diselesaikan!</span>
                </li>
              </ul>
            </div>
          )}

          {activeSlide === 2 && (
            <div className="bg-slate-800 border-2 border-amber-500 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                <div className="flex items-center gap-2 text-amber-400 font-black text-xs uppercase tracking-wide">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <span>ATURAN PERMAINAN</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-900 text-amber-200 border border-amber-500 font-bold">
                  Halaman 2 dari 2
                </span>
              </div>
              <ul className="text-xs space-y-2 text-slate-100 font-medium pl-1">
                <li className="flex items-start gap-2.5">
                  <span className="text-amber-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Pemain harus mengikuti instruksi yang diberikan oleh Pak RT dan warga.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-amber-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Pemain tidak boleh melewatkan tahapan misi secara berurutan.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-amber-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Pemain harus menyelesaikan tantangan untuk mendapatkan poin dan upah.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-amber-400 font-bold text-sm leading-tight">•</span>
                  <span className="leading-relaxed">Jika salah menjawab kuis atau gagal tantangan, pemain dapat mencoba kembali.</span>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Slide Pagination & Next/Prev Controls */}
        <div className="flex items-center justify-between mb-3 px-1">
          <button
            onClick={() => switchSlide(1)}
            disabled={activeSlide === 1}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer border ${
              activeSlide === 1
                ? 'opacity-30 cursor-not-allowed text-slate-500 border-slate-700 bg-slate-800'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border-slate-600'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => switchSlide(1)}
              className={`h-2.5 rounded-full cursor-pointer border ${
                activeSlide === 1 ? 'bg-emerald-500 border-emerald-400 w-7' : 'bg-slate-700 border-slate-600 hover:bg-slate-500 w-2.5'
              }`}
              title="Halaman 1: Cara Bermain"
            />
            <button
              type="button"
              onClick={() => switchSlide(2)}
              className={`h-2.5 rounded-full cursor-pointer border ${
                activeSlide === 2 ? 'bg-amber-500 border-amber-400 w-7' : 'bg-slate-700 border-slate-600 hover:bg-slate-500 w-2.5'
              }`}
              title="Halaman 2: Aturan Permainan"
            />
          </div>

          {activeSlide === 1 ? (
            <button
              onClick={() => switchSlide(2)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1 cursor-pointer border border-emerald-400"
            >
              <span>Lanjut ke Aturan</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => switchSlide(1)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-1 cursor-pointer border border-amber-400"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Kembali ke Cara Main</span>
            </button>
          )}
        </div>

        {/* Keybinds / Controls Help (Flat Solid Cards) */}
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-200 mb-3.5 font-mono">
          <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
            <span className="text-amber-400 font-bold">W, A, S, D:</span> Jalan / Gerak
          </div>
          <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
            <span className="text-emerald-400 font-bold">[E]:</span> Bicara & Interaksi
          </div>
          <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
            <span className="text-sky-400 font-bold">[F]:</span> Serok Sampah / Hama
          </div>
          <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
            <span className="text-yellow-400 font-bold">Mouse / Drag:</span> Putar Kamera
          </div>
        </div>

        {/* Dynamic Start Button - 100% Solid Flat Color */}
        <button
          onClick={handleStart}
          className={`w-full py-3 rounded-xl ${actionButton} font-black text-sm sm:text-base tracking-wider font-game flex items-center justify-center gap-2 cursor-pointer active:scale-98 shrink-0 border border-white/20`}
        >
          <Play className="w-5 h-5 fill-current" /> MULAI HARI 1 SEKARANG!
        </button>
      </div>
    </div>
  );
};
