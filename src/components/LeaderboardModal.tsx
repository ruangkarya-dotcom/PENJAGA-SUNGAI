import React from 'react';
import { LeaderboardEntry } from '../types/game';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  leaderboard: LeaderboardEntry[];
  onStartQuiz: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  leaderboard,
  onStartQuiz,
}) => {
  if (!isOpen) return null;

  // Ensure entries are sorted strictly by score descending (highest at top, lowest at bottom)
  const sortedEntries = [...leaderboard].sort((a, b) => b.score - a.score);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn select-none font-sans">
      <div className="relative w-full max-w-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/60 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.25)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-amber-600/30 bg-gradient-to-r from-amber-950/80 via-slate-900 to-teal-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 border-2 border-amber-200 flex items-center justify-center shadow-lg text-2xl sm:text-3xl shrink-0">
              🏆
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-black text-amber-300 tracking-wide flex items-center gap-2">
                <span>Papan Peringkat Tantangan Alam</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                Transkrip Nilai Kuis Pengetahuan & Konservasi Lingkungan Desa Sukamaju
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800/80 hover:bg-rose-900/80 text-slate-300 hover:text-rose-200 border border-slate-700 flex items-center justify-center font-bold text-lg transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Info Banner */}
        <div className="bg-teal-950/60 border-b border-teal-800/40 px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs text-teal-200">
          <span className="flex items-center gap-1.5 font-medium">
            <span>🌿</span>
            <span>Diuji langsung oleh: <strong>Anindya (Penguji Pengetahuan Alam)</strong></span>
          </span>
          <span className="text-slate-400 hidden sm:inline">
            Urutan: Nilai Tertinggi (Atas) → Terendah (Bawah)
          </span>
        </div>

        {/* Table Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-3">
          {sortedEntries.length > 0 ? (
            <>
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-2 px-4 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-[11px] sm:text-xs font-black uppercase tracking-wider text-slate-400">
                <div className="col-span-2 sm:col-span-1 text-center">Pos</div>
                <div className="col-span-6 sm:col-span-6">Nama Peserta</div>
                <div className="col-span-2 sm:col-span-3 text-center">Nilai</div>
                <div className="col-span-2 sm:col-span-2 text-center">Predikat</div>
              </div>

              {/* Table Rows */}
              <div className="space-y-2">
                {sortedEntries.map((entry, index) => {
                  const rank = index + 1;
                  const isPlayer = entry.isPlayer;
                  const isTop1 = rank === 1;
                  const isTop2 = rank === 2;
                  const isTop3 = rank === 3;

                  let rowBorder = 'border-slate-800/80';
                  let rowBg = index % 2 === 0 ? 'bg-slate-900/60' : 'bg-slate-800/30';
                  let rankBadge = (
                    <span className="text-slate-400 font-mono font-bold text-sm">
                      #{rank}
                    </span>
                  );

                  if (isTop1) {
                    rowBorder = 'border-amber-400/60';
                    rowBg = 'bg-gradient-to-r from-amber-950/40 via-slate-900/80 to-slate-900/60';
                    rankBadge = (
                      <span className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                        🥇
                      </span>
                    );
                  } else if (isTop2) {
                    rowBorder = 'border-slate-400/60';
                    rowBg = 'bg-gradient-to-r from-slate-800/50 via-slate-900/80 to-slate-900/60';
                    rankBadge = (
                      <span className="w-7 h-7 rounded-full bg-slate-300 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                        🥈
                      </span>
                    );
                  } else if (isTop3) {
                    rowBorder = 'border-amber-700/60';
                    rowBg = 'bg-gradient-to-r from-amber-950/30 via-slate-900/80 to-slate-900/60';
                    rankBadge = (
                      <span className="w-7 h-7 rounded-full bg-amber-600 text-white font-black flex items-center justify-center text-sm shadow-md">
                        🥉
                      </span>
                    );
                  }

                  if (isPlayer) {
                    rowBorder = 'border-sky-400 ring-2 ring-sky-400/40';
                    rowBg = 'bg-gradient-to-r from-sky-950/70 via-slate-900/90 to-sky-950/50 shadow-lg';
                  }

                  return (
                    <div
                      key={entry.id || `${entry.name}-${index}`}
                      className={`grid grid-cols-12 gap-2 items-center px-4 py-3 rounded-2xl border transition-all ${rowBg} ${rowBorder}`}
                    >
                      {/* Position */}
                      <div className="col-span-2 sm:col-span-1 flex items-center justify-center">
                        {rankBadge}
                      </div>

                      {/* Name & Title */}
                      <div className="col-span-6 sm:col-span-6 flex flex-col justify-center">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`font-black text-xs sm:text-sm ${
                              isPlayer
                                ? 'text-sky-300'
                                : isTop1
                                ? 'text-amber-200'
                                : 'text-slate-100'
                            }`}
                          >
                            {entry.name}
                          </span>
                          {entry.studentClass && (
                            <span className="px-1.5 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-500/40 text-[10px] font-mono font-bold">
                              Kelas {entry.studentClass}
                            </span>
                          )}
                          {isPlayer && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-500 text-slate-950 uppercase tracking-wider">
                              Anda
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 line-clamp-1">
                          {entry.title || 'Peserta Kuis'}
                        </span>
                      </div>

                      {/* Score */}
                      <div className="col-span-2 sm:col-span-3 text-center flex flex-col items-center justify-center">
                        <span
                          className={`font-black font-mono text-sm sm:text-base ${
                            entry.score >= 80
                              ? 'text-emerald-400'
                              : entry.score >= 60
                              ? 'text-amber-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {entry.score}
                          <span className="text-[10px] text-slate-400">/100</span>
                        </span>
                        <span className="text-[10px] text-slate-500 hidden sm:inline">
                          {entry.date}
                        </span>
                      </div>

                      {/* Grade Badge */}
                      <div className="col-span-2 sm:col-span-2 flex items-center justify-center">
                        <span
                          className={`px-3 py-1 rounded-xl font-black text-xs sm:text-sm border shadow-sm ${
                            entry.grade === 'A+' || entry.grade === 'A'
                              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/60'
                              : entry.grade === 'B'
                              ? 'bg-amber-950/80 text-amber-300 border-amber-500/60'
                              : entry.grade === 'C'
                              ? 'bg-yellow-950/80 text-yellow-300 border-yellow-500/60'
                              : 'bg-rose-950/80 text-rose-300 border-rose-500/60'
                          }`}
                        >
                          {entry.grade}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* Empty state when no participants have completed the quiz yet */
            <div className="py-12 px-6 flex flex-col items-center text-center space-y-4 bg-slate-900/60 rounded-2xl border border-slate-800">
              <div className="w-20 h-20 rounded-full bg-teal-950 border-2 border-teal-500/40 flex items-center justify-center text-4xl shadow-inner">
                🌿
              </div>
              <div className="max-w-md">
                <h3 className="text-lg sm:text-xl font-black text-amber-300">
                  Belum Ada Peserta Terdaftar
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                  Papan peringkat masih kosong menunggu peserta pertama! Ikuti 10 soal kuis tantangan alam bersama Penguji Anindya untuk mencatatkan namamu di posisi puncak.
                </p>
              </div>
              <button
                onClick={onStartQuiz}
                className="mt-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black text-sm shadow-lg shadow-teal-500/30 flex items-center gap-2 cursor-pointer transition-all"
              >
                <span>🌱</span>
                <span>Ikuti Tantangan Kuis Sekarang</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Nilai kuis diperbarui secara otomatis ke papan pengumuman 3D desa.
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs sm:text-sm border border-slate-700 transition-colors cursor-pointer"
            >
              Tutup
            </button>
            <button
              onClick={onStartQuiz}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-teal-500/25 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>🌿</span>
              <span>Ikuti Tantangan Kuis</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
