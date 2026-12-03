import React, { useState } from 'react';
import { PlayerInventory, DayMission, WeatherType, GraphicsQuality } from '../types/game';
import { ROD_CONFIGS } from '../game/constants';
import {
  Sun,
  Sunset,
  Moon,
  CloudSun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  Volume2,
  VolumeX,
  ShoppingBag,
  BedDouble,
  Award,
  ChevronDown,
  ChevronUp,
  Gauge,
} from 'lucide-react';

interface HUDProps {
  timeOfDay: number;
  currentDay: number;
  money: number;
  activeMission: DayMission | null;
  inventory: PlayerInventory;
  equippedSlot: number;
  onSelectSlot: (slot: number) => void;
  onOpenShop: () => void;
  onNextDay: () => void;
  canSleepNextDay: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  salQuote: string | null;
  saveNotice: string | null;
  minimapNode?: React.ReactNode;
  isCameraLocked?: boolean;
  onToggleCameraLock?: () => void;
  isFirstPerson?: boolean;
  onTogglePerspective?: () => void;
  hasSapuSapuEvent?: boolean;
  pestsClearedCount?: number;
  onPauseClick?: () => void;
  currentWeather?: WeatherType;
  onToggleWeather?: () => void;
  graphicsQuality?: GraphicsQuality;
  onCycleGraphicsQuality?: () => void;
}

const QUALITY_BADGE_LABEL: Record<GraphicsQuality, string> = {
  low: 'Low',
  medium: 'Med',
  high: 'High',
  ultra: 'Ultra',
};

export const HUD: React.FC<HUDProps> = React.memo(({
  timeOfDay,
  currentDay,
  money,
  activeMission,
  inventory,
  equippedSlot,
  onSelectSlot,
  onOpenShop,
  onNextDay,
  canSleepNextDay,
  isMuted,
  onToggleMute,
  salQuote,
  saveNotice,
  minimapNode,
  isCameraLocked,
  onToggleCameraLock,
  isFirstPerson = true,
  onTogglePerspective,
  hasSapuSapuEvent = false,
  pestsClearedCount = 0,
  onPauseClick,
  currentWeather = 'cerah',
  onToggleWeather,
  graphicsQuality = 'high',
  onCycleGraphicsQuality,
}) => {
  const [isMissionCollapsed, setIsMissionCollapsed] = useState(false);

  // Format time of day into HH:MM WIB
  const hours = Math.floor(timeOfDay);
  const minutes = Math.floor((timeOfDay - hours) * 60);
  const formattedTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} WIB`;

  // Determine weather status
  let weatherName = 'Cerah Alami';
  let WeatherIcon = Sun;
  let weatherColor = 'text-amber-400';

  if (currentWeather === 'hujan') {
    weatherName = 'Hujan Rintik';
    WeatherIcon = CloudRain;
    weatherColor = 'text-cyan-300';
  } else if (currentWeather === 'pasca_hujan') {
    weatherName = 'Pasca Hujan (Berkabut)';
    WeatherIcon = CloudDrizzle;
    weatherColor = 'text-teal-300';
  } else if (currentWeather === 'mendung') {
    weatherName = 'Mendung Sejuk';
    WeatherIcon = Cloud;
    weatherColor = 'text-slate-300';
  } else if (currentWeather === 'berawan') {
    weatherName = 'Berawan Teduh';
    WeatherIcon = CloudSun;
    weatherColor = 'text-sky-300';
  } else if (timeOfDay >= 18.5 || timeOfDay < 5.8) {
    weatherName = 'Malam Syahdu';
    WeatherIcon = Moon;
    weatherColor = 'text-indigo-300';
  } else if (timeOfDay >= 15.5) {
    weatherName = 'Sore Golden Hour';
    WeatherIcon = Sunset;
    weatherColor = 'text-orange-400';
  } else if (timeOfDay >= 11 && timeOfDay < 14) {
    weatherName = 'Terik Siang';
    WeatherIcon = Sun;
    weatherColor = 'text-yellow-400';
  } else {
    weatherName = 'Pagi Cerah Segar';
    WeatherIcon = Sun;
    weatherColor = 'text-amber-300';
  }

  // Trash bag capacity percentage
  const trashPercent = Math.min(100, Math.round((inventory.trashBagCount / inventory.maxTrashBag) * 100));
  const isTrashAlmostFull = trashPercent >= 80;
  const isTrashFull = inventory.trashBagCount >= inventory.maxTrashBag;

  const currentRod = ROD_CONFIGS[inventory.equippedRod] || ROD_CONFIGS.low;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 select-none overflow-hidden">
      {/* Center Aim Crosshair when Camera is Locked (Laptop / PC Free Look mode) */}
      {isCameraLocked && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-10">
          <div className="w-2.5 h-2.5 rounded-full bg-white/70 border border-slate-900/60 shadow-xs" />
        </div>
      )}

      {/* TOP ZONE: Left Minimap & Mission Docked (NO OVERLAP) | Right Stats & Toggles */}
      <div className="flex items-start justify-between w-full gap-3">
        {/* TOP-LEFT COLUMN: Minimap first, then Mission Card underneath cleanly */}
        <div className="pointer-events-auto flex flex-col gap-2 max-w-[220px] sm:max-w-xs shrink-0">
          {/* Minimap Rendered Here */}
          {minimapNode && <div className="shrink-0">{minimapNode}</div>}

          {/* Mission Card Docked Under Minimap */}
          {activeMission && (
            <>
              {/* Jika belum bicara ke Pak RT: Tampilkan arahan sowan ke Pak RT terlebih dahulu */}
              {!activeMission.steps[0]?.completed ? (
                <div className="bg-slate-900/95 border border-amber-500/60 rounded-xl p-2.5 sm:p-3 shadow-lg flex flex-col gap-1.5 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1 font-game drop-shadow-sm">
                      <Award className="w-3.5 h-3.5 text-amber-400" /> {activeMission.title.split(':')[0] || 'Misi Harian'}
                    </span>
                    <span className="text-[10px] text-emerald-300 font-mono font-bold">
                      +Rp {activeMission.salary.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <p className="text-xs text-amber-200 font-medium leading-snug">
                      Sowan ke <strong className="text-amber-400">Rumah Pak RT</strong> untuk menerima arahan tugas hari ini.
                    </p>
                    <span className="text-[9px] text-amber-300/80 font-mono mt-1 block">
                      📍 Ikuti titik kuning [RT] di minimap
                    </span>
                  </div>
                </div>
              ) : (
                /* Jika sudah bicara dengan Pak RT: Script Misi & Checklist Resmi Muncul */
                <div className="bg-transparent p-2.5 sm:p-3 transition-all drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  <div
                    className="flex items-center justify-between gap-1 mb-1 pb-1 cursor-pointer"
                    onClick={() => setIsMissionCollapsed(!isMissionCollapsed)}
                  >
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1 font-game drop-shadow-sm">
                      <Award className="w-3.5 h-3.5 text-amber-400" /> {activeMission.title.split(':')[0] || 'Misi'}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-emerald-300 font-mono font-bold drop-shadow-sm">
                        +Rp {activeMission.salary.toLocaleString('id-ID')}
                      </span>
                      <button className="text-amber-200 hover:text-white p-0.5">
                        {isMissionCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {!isMissionCollapsed && (
                    <div className="space-y-1.5 text-xs mt-1 drop-shadow-md">
                      <p className="text-[10px] text-amber-100 font-semibold leading-tight drop-shadow-sm">
                        {activeMission.title.split(':')[1]?.trim() || activeMission.title}
                      </p>
                      {activeMission.steps.map((step) => (
                        <div
                          key={step.id}
                          className={`flex items-start gap-1.5 transition-colors ${
                            step.completed ? 'text-emerald-300 line-through opacity-75' : 'text-white'
                          }`}
                        >
                          <span className="text-[10px] mt-0.5 drop-shadow-sm">
                            {step.completed ? '✅' : '⚪'}
                          </span>
                          <div className="leading-tight flex-1 text-[11px] font-medium drop-shadow-sm">
                            <span>{step.text}</span>
                            {step.target > 1 && (
                              <span className="ml-1 font-mono font-bold text-amber-300">
                                ({step.current}/{step.target})
                              </span>
                            )}
                          </div>
                        </div>
                      ))}

                      {/* Info Jalur Misi */}
                      {!activeMission.isCompleted && (
                        <div className="mt-1 pt-1 border-t border-amber-500/20 flex items-center gap-1 text-[9px] text-emerald-300">
                          <span className="animate-pulse">✨</span>
                          <span>Ikuti tanda jalur bercahaya di tanah menuju target misi!</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Notifikasi Pulang ke Depan Rumah ketika semua tugas selesai */}
              {canSleepNextDay && (
                <div className="bg-emerald-950/95 border border-emerald-400/80 rounded-xl p-2 sm:p-2.5 shadow-lg flex flex-col gap-0.5 animate-pulse drop-shadow-md">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">🏡</span>
                    <span className="font-game font-bold text-emerald-300 text-[11px]">
                      Tugas Selesai!
                    </span>
                  </div>
                  <p className="text-[10px] text-white leading-snug">
                    Kembali ke <strong className="text-amber-300">Depan Rumah</strong> untuk istirahat & terima gaji!
                  </p>
                </div>
              )}
            </>
          )}

          {/* Indikator Kebun Warga & Pembasmian Hama (Kuis SMA setiap 3 hama) */}
          {pestsClearedCount > 0 && (
            <div className="bg-slate-900/95 border border-lime-500/60 rounded-xl p-2 sm:p-2.5 shadow-lg flex flex-col gap-1 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">🌱</span>
                  <span className="font-game font-bold text-lime-300 text-[11px]">
                    Kebun Warga (Hama)
                  </span>
                </div>
                <span className="font-mono font-bold text-[10px] text-lime-200">
                  {pestsClearedCount} Disingkirkan
                </span>
              </div>
              <div className="flex items-center justify-between text-[9px] text-slate-300 font-mono">
                <span>Menuju Kuis Sains SMA:</span>
                <span className="text-amber-300 font-bold">{pestsClearedCount % 3}/3 Hama</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-lime-500 to-emerald-400 h-full transition-all duration-300"
                  style={{ width: `${((pestsClearedCount % 3) / 3) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Indikator Kapasitas Sampah (Hanya muncul saat sudah menerima misi) */}
          {Boolean(activeMission && activeMission.steps[0]?.completed) && (
            <div className="bg-slate-900/95 border border-slate-700/60 rounded-xl p-2 sm:p-2.5 shadow-lg flex flex-col gap-1 transition-all animate-in fade-in zoom-in duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">🗑️</span>
                  <span className="font-game font-bold text-amber-300 text-[11px]">
                    Kapasitas Sampah
                  </span>
                </div>
                <span
                  className={`font-mono font-bold text-[11px] ${
                    isTrashFull
                      ? 'text-rose-400 font-black'
                      : isTrashAlmostFull
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {inventory.trashBagCount} / {inventory.maxTrashBag}
                </span>
              </div>

              {/* Progress Bar Kapasitas */}
              <div className="w-full h-2 bg-slate-950/80 rounded-full overflow-hidden border border-slate-700/60">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    isTrashFull
                      ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.7)] animate-pulse'
                      : isTrashAlmostFull
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${trashPercent}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[9px] text-slate-400">
                <span className={isTrashFull ? 'text-rose-400 font-bold' : ''}>
                  {isTrashFull ? '⚠️ Kantung Penuh!' : `${trashPercent}% Terisi`}
                </span>
                <span className="text-emerald-300/90 font-medium">Setor ke TPS Pos Jaga</span>
              </div>
            </div>
          )}
        </div>

        {/* TOP-RIGHT COLUMN: Clock, Day, Money, Koperasi */}
        <div className="pointer-events-auto flex flex-col items-end gap-2 shrink-0">
          {/* Status Capsule */}
          <div className="bg-slate-900/95 border border-slate-700/80 rounded-2xl p-2 sm:p-2.5 shadow-2xl flex items-center gap-2.5 sm:gap-3.5">
            {/* Clock & Weather */}
            <button
              onClick={onToggleWeather}
              title="Klik untuk ubah simulasi cuaca (Cerah, Mendung, Hujan)"
              className="flex items-center gap-1.5 pr-2.5 border-r border-slate-700/70 hover:bg-slate-800/60 p-1 rounded-xl transition-all active:scale-95 text-left cursor-pointer"
            >
              <WeatherIcon className={`w-4 h-4 sm:w-5 sm:h-5 ${weatherColor}`} />
              <div>
                <div className="font-mono font-bold text-white text-[11px] sm:text-xs">
                  {formattedTime}
                </div>
                <div className="text-[9px] text-slate-400">{weatherName}</div>
              </div>
            </button>

            {/* Current Day */}
            <div className="pr-2.5 border-r border-slate-700/70 text-center">
              <div className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Tugas</div>
              <div className="font-game font-bold text-amber-400 text-xs sm:text-sm">
                DAY {currentDay}
              </div>
            </div>

            {/* Money */}
            <div className="text-right">
              <div className="text-[9px] text-slate-400">Gaji & Kas:</div>
              <div className="font-mono font-bold text-emerald-400 text-xs sm:text-sm">
                Rp {money.toLocaleString('id-ID')}
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* Next Day Status Indicator (Kembali ke Depan Rumah) */}
            {canSleepNextDay && (
              <div
                className="px-2.5 py-1.5 rounded-xl bg-emerald-950/90 border border-emerald-400/80 text-emerald-300 font-game font-bold text-xs shadow-md flex items-center gap-1.5 animate-pulse"
                title="Semua tugas selesai! Kembali ke Depan Rumah untuk istirahat & terima gaji"
              >
                <BedDouble className="w-3.5 h-3.5 text-emerald-400" />
                <span>Pulang ke Depan Rumah</span>
              </div>
            )}




            {/* Graphics Quality Quick Toggle */}
            {onCycleGraphicsQuality && (
              <button
                onClick={onCycleGraphicsQuality}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900/95 hover:bg-slate-800 border border-sky-500/40 text-sky-300 shadow-md transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                title="Ubah Kualitas Grafis Adaptif (Low / Medium / High / Ultra)"
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>{QUALITY_BADGE_LABEL[graphicsQuality]}</span>
              </button>
            )}

            {/* Pause Menu Button */}
            {onPauseClick && (
              <button
                onClick={onPauseClick}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900/95 hover:bg-slate-800 border border-teal-500/40 text-teal-300 shadow-md transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                title="Jeda Permainan (Pause Menu)"
              >
                <span>⏸️</span>
                <span>Pause</span>
              </button>
            )}

            {/* Koperasi Shop button */}
            <button
              onClick={onOpenShop}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900/95 hover:bg-slate-800 border border-amber-500/40 text-amber-400 shadow-md transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              title="Koperasi & Upgrade"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Koperasi</span>
            </button>

            {/* Sound Toggle */}
            <button
              onClick={onToggleMute}
              className="p-1.5 rounded-xl bg-slate-900/95 hover:bg-slate-800 border border-slate-700 text-slate-300 shadow-md transition-colors cursor-pointer"
              title={isMuted ? 'Nyalakan Suara' : 'Bisukan Suara'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
          </div>

          {/* Auto-save notification banner */}
          {saveNotice && (
            <div className="bg-emerald-950/95 border border-emerald-500 text-emerald-200 px-3 py-1 rounded-xl text-[11px] font-semibold shadow-lg flex items-center gap-1.5">
              <span>💾</span> {saveNotice}
            </div>
          )}
        </div>
      </div>

      {/* Sal Quotes speech popup banner */}
      {salQuote && (
        <div className="self-center mb-2 px-4 py-2 rounded-2xl bg-slate-900/95 border-2 border-amber-400 text-white shadow-2xl animate-bounce max-w-md text-center pointer-events-auto">
          <span className="text-[11px] text-amber-400 font-bold block mb-0.5">👷‍♂️ Sal:</span>
          <span className="font-game font-semibold text-xs sm:text-sm text-yellow-100">
            "{salQuote}"
          </span>
        </div>
      )}

      {/* BOTTOM CENTER: INVENTORY HOTBAR (SEROKAN, JARING (IF EVENT ACTIVE), PANCING, UMPAN) */}
      <div
        onTouchStart={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="pointer-events-auto self-center mb-1 sm:mb-2 touch-manipulation"
      >
        <div className="bg-slate-950/65 sm:bg-transparent rounded-2xl p-1.5 sm:p-2 flex items-center gap-1.5 sm:gap-2 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
          {/* Slot 1: Serokan Sampah */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectSlot(0);
            }}
            className={`touch-manipulation min-w-[54px] h-14 sm:w-16 sm:h-16 rounded-xl flex flex-col items-center justify-center p-1 transition-all active:scale-95 cursor-pointer relative ${
              equippedSlot === 0
                ? 'bg-emerald-500/20 sm:bg-transparent border-2 border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)] scale-105'
                : 'bg-slate-900/30 sm:bg-transparent border border-white/30 hover:border-white hover:bg-white/10'
            }`}
            title={equippedSlot === 0 ? "Slot 1: Serokan Sampah (Klik lagi untuk Tangan Kosong)" : "Slot 1: Serokan Sampah Sungai"}
          >
            <span className="text-xl drop-shadow-sm">🧹</span>
            <span className="text-[9px] font-game text-white font-bold leading-none mt-1 drop-shadow-sm">Serokan</span>
            <span className="hidden sm:block absolute top-1 left-1.5 text-[8px] font-mono text-white/90 font-bold drop-shadow-sm">1</span>
          </button>

          {/* Slot: Jaring Sapu-Sapu (HANYA DITAMPILKAN SAAT ADA EVENT IKAN SAPU-SAPU) */}
          {hasSapuSapuEvent && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectSlot(1);
              }}
              className={`touch-manipulation min-w-[54px] h-14 sm:w-16 sm:h-16 rounded-xl flex flex-col items-center justify-center p-1 transition-all active:scale-95 cursor-pointer relative ${
                equippedSlot === 1
                  ? 'bg-rose-500/20 sm:bg-transparent border-2 border-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.5)] scale-105'
                  : 'bg-slate-900/30 sm:bg-transparent border border-white/30 hover:border-white hover:bg-white/10'
              }`}
              title={equippedSlot === 1 ? "Slot 2: Jaring Khusus (Klik lagi untuk Tangan Kosong)" : "Slot 2: Jaring Khusus Ikan Sapu-Sapu"}
            >
              <span className="text-xl drop-shadow-sm">🕸️</span>
              <span className="text-[9px] font-game text-white font-bold leading-none mt-1 drop-shadow-sm">Sapu-Sapu</span>
              <span className="hidden sm:block absolute top-1 left-1.5 text-[8px] font-mono text-white/90 font-bold drop-shadow-sm">2</span>
            </button>
          )}

          {/* Slot: Alat Pancing (Slot 3 jika ada event sapu-sapu, Slot 2 jika tidak ada event) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectSlot(2);
            }}
            className={`touch-manipulation min-w-[60px] h-14 sm:w-20 sm:h-16 rounded-xl flex flex-col items-center justify-center p-1 transition-all active:scale-95 cursor-pointer relative ${
              equippedSlot === 2
                ? 'bg-sky-500/20 sm:bg-transparent border-2 border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.5)] scale-105'
                : 'bg-slate-900/30 sm:bg-transparent border border-white/30 hover:border-white hover:bg-white/10'
            }`}
            title={
              equippedSlot === 2
                ? `Slot ${hasSapuSapuEvent ? '3' : '2'}: Joran Pancing (Klik lagi untuk Tangan Kosong)`
                : `Slot ${hasSapuSapuEvent ? '3' : '2'}: Joran Pancing Empang`
            }
          >
            <span className="text-xl drop-shadow-sm">🎣</span>
            <span className="text-[9px] font-game text-sky-200 font-bold leading-none mt-1 truncate max-w-[65px] drop-shadow-sm">
              {currentRod.name.split(' ')[1] || 'Pancing'}
            </span>
            <span className="text-[8px] font-mono text-white/90 font-bold leading-none drop-shadow-sm">
              {inventory.equippedRod === 'low'
                ? 'Lvl 1'
                : inventory.equippedRod === 'medium'
                ? 'Lvl 2'
                : inventory.equippedRod === 'high'
                ? 'Lvl 3'
                : 'Lvl MAX'}
            </span>
            <span className="hidden sm:block absolute top-1 left-1.5 text-[8px] font-mono text-white/90 font-bold drop-shadow-sm">
              {hasSapuSapuEvent ? '3' : '2'}
            </span>
          </button>

          {/* Slot: Umpan Cacing (Slot 4 jika ada event sapu-sapu, Slot 3 jika tidak ada event) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectSlot(3);
            }}
            className={`touch-manipulation min-w-[54px] h-14 sm:w-16 sm:h-16 rounded-xl flex flex-col items-center justify-center p-1 transition-all active:scale-95 cursor-pointer relative ${
              equippedSlot === 3
                ? 'bg-purple-500/20 sm:bg-transparent border-2 border-purple-400 shadow-[0_0_12px_rgba(192,132,252,0.5)] scale-105'
                : 'bg-slate-900/30 sm:bg-transparent border border-white/30 hover:border-white hover:bg-white/10'
            }`}
            title={
              equippedSlot === 3
                ? `Slot ${hasSapuSapuEvent ? '4' : '3'}: Umpan Cacing (Klik lagi untuk Tangan Kosong)`
                : `Slot ${hasSapuSapuEvent ? '4' : '3'}: Umpan Cacing Empang`
            }
          >
            <span className="text-xl drop-shadow-sm">🪱</span>
            <span className="text-[9px] font-mono font-bold text-white leading-none mt-1 drop-shadow-sm">
              x{inventory.baitCount}
            </span>
            <span className="hidden sm:block absolute top-1 left-1.5 text-[8px] font-mono text-white/90 font-bold drop-shadow-sm">
              {hasSapuSapuEvent ? '4' : '3'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
});
