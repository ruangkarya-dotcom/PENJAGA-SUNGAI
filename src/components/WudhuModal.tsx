import React, { useState, useEffect } from 'react';
import { Droplets, X, Check, ArrowRight } from 'lucide-react';

interface WudhuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  onStepChange?: (step: number) => void;
  playSplashSound?: () => void;
}

const WUDHU_STEPS = [
  {
    step: 1,
    title: '1. Niat & Membasuh Telapak Tangan (3x)',
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    translit: 'Bismillahir-rahmanir-rahim',
    desc: 'Membaca Basmalah dan membasuh kedua telapak tangan hingga pergelangan dan sela-sela jari tangan (3 kali).',
  },
  {
    step: 2,
    title: '2. Berkumur-kumur (3x)',
    arabic: 'الْمَضْمَضَةُ ثَلَاثًا',
    translit: 'Madhmadhah tsalatsan',
    desc: 'Memasukkan air ke dalam mulut dan berkumur-kumur membersihkan rongga mulut (3 kali).',
  },
  {
    step: 3,
    title: '3. Membersihkan Lubang Hidung (3x)',
    arabic: 'الِاسْتِنْشَاقُ وَالِاسْتِنْثَارُ',
    translit: 'Al-istinsyaq wal istintsar',
    desc: 'Menghirup air sedikit ke dalam lubang hidung lalu mengeluarkannya (3 kali).',
  },
  {
    step: 4,
    title: '4. Membasuh Muka / Wajah (3x)',
    arabic: 'نَوَيْتُ الْوُضُوءَ لِرَفْعِ الْحَدَثِ الْأَصْغَرِ فَرْضًا لِلَّهِ تَعَالَى',
    translit: "Nawaitul wudhuu-a liraf'il hadatsil ashghari fardhal lillaahi ta'aala",
    desc: 'Membasuh seluruh permukaan wajah dari batas rambut hingga dagu dan kedua telinga sambil berniat (3 kali).',
  },
  {
    step: 5,
    title: '5. Membasuh Kedua Tangan hingga Siku (3x)',
    arabic: 'غَسْلُ الْيَدَيْنِ إِلَى الْمِرْفَقَيْنِ',
    translit: 'Ghaslul yadayni ilal mirfaqayni',
    desc: 'Membasuh tangan kanan dari ujung jari hingga melebihi siku (3 kali), dilanjutkan tangan kiri (3 kali).',
  },
  {
    step: 6,
    title: '6. Mengusap Sebagian Kepala (3x)',
    arabic: 'مَسْحُ الرَّأْسِ',
    translit: "Mas-hur ra'si",
    desc: 'Membasahi telapak tangan lalu mengusapkannya ke sebagian kepala atau rambut bagian depan (3 kali).',
  },
  {
    step: 7,
    title: '7. Mengusap Kedua Daun Telinga (3x)',
    arabic: 'مَسْحُ الْأُذُنَيْنِ',
    translit: 'Mas-hul udzunaini',
    desc: 'Mengusap bagian dalam dan luar kedua daun telinga secara bersamaan (3 kali).',
  },
  {
    step: 8,
    title: '8. Membasuh Kedua Kaki hingga Mata Kaki (3x)',
    arabic: 'غَسْلُ الرِّجْلَيْنِ إِلَى الْكَعْبَيْنِ',
    translit: "Ghaslur rijlayni ilal ka'bayni",
    desc: 'Membasuh kaki kanan hingga mata kaki dan menyela-nyela jari (3 kali), dilanjutkan kaki kiri (3 kali).',
  },
  {
    step: 9,
    title: '9. Tertib & Doa Sesudah Wudhu',
    arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    translit: "Asyhadu allā ilāha illallāh wahdahū lā syarīka lah, wa asyhadu anna Muhammadan 'abduhū wa rasūluh.",
    desc: 'Menghadap kiblat dengan tenang dan membaca doa sesudah wudhu. Kini Anda dalam keadaan suci.',
  },
];

export const WudhuModal: React.FC<WudhuModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  onStepChange,
  playSplashSound,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Sync 3D Character wudhu gesture whenever step changes
  useEffect(() => {
    if (isOpen && onStepChange) {
      onStepChange(currentStepIndex + 1);
    }
  }, [isOpen, currentStepIndex, onStepChange]);

  if (!isOpen) return null;

  const currentStep = WUDHU_STEPS[currentStepIndex];
  const isLast = currentStepIndex === WUDHU_STEPS.length - 1;

  const handleNext = () => {
    if (playSplashSound) playSplashSound();
    if (isLast) {
      if (onStepChange) onStepChange(0);
      onComplete();
    } else {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      if (onStepChange) onStepChange(nextIdx + 1);
    }
  };

  const handleQuickComplete = () => {
    if (playSplashSound) playSplashSound();
    if (onStepChange) onStepChange(0);
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Simple Header */}
        <div className="px-4 py-3 bg-slate-800 text-white flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-emerald-400" />
            <h2 className="font-semibold text-sm sm:text-base text-slate-100">
              Tempat Wudhu
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-1.5">
          <div
            className="bg-emerald-500 h-1.5 transition-all duration-300"
            style={{ width: `${((currentStepIndex + 1) / WUDHU_STEPS.length) * 100}%` }}
          />
        </div>

        {/* Step Content */}
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400">
              Langkah {currentStep.step} dari {WUDHU_STEPS.length}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              [Keran Air Menyala]
            </span>
          </div>

          <h3 className="text-sm font-semibold text-slate-100">
            {currentStep.title}
          </h3>

          {/* Arabic & Translation Box */}
          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2">
            <p className="text-base sm:text-lg font-serif text-amber-100/95 leading-relaxed text-right dir-rtl">
              {currentStep.arabic}
            </p>
            <p className="text-xs text-emerald-300/90 italic font-mono">
              "{currentStep.translit}"
            </p>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-300 leading-relaxed bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/60">
            {currentStep.desc}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-2">
          <button
            onClick={handleQuickComplete}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
          >
            Selesai Cepat
          </button>

          <button
            onClick={handleNext}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isLast ? (
              <>
                <Check className="w-4 h-4" />
                <span>Selesai Bersuci</span>
              </>
            ) : (
              <>
                <span>Langkah Selanjutnya</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
