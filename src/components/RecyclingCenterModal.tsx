import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Coins,
  Cpu,
  Trash2,
  RefreshCw,
  Package,
  Layers,
  Leaf,
  Boxes,
  Zap,
  Flame,
  Award,
} from 'lucide-react';
import { CollectedWaste, RecycledProduct, WasteCategory, TrashItemType } from '../types/game';
import { sound } from '../game/soundSystem';

interface RecyclingCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  collectedWaste: CollectedWaste;
  onUpdateCollectedWaste: (waste: CollectedWaste) => void;
  onAddMoney: (amount: number, reason: string) => void;
  onTriggerQuote: (quote: string) => void;
}

export const RecyclingCenterModal: React.FC<RecyclingCenterModalProps> = ({
  isOpen,
  onClose,
  collectedWaste,
  onUpdateCollectedWaste,
  onAddMoney,
  onTriggerQuote,
}) => {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);

  // Sorting state (items distributed into bins)
  const [sortedOrganik, setSortedOrganik] = useState<number>(0);
  const [sortedAnorganik, setSortedAnorganik] = useState<number>(0);
  const [sortedB3, setSortedB3] = useState<number>(0);

  // Refining state
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [refineProgress, setRefineProgress] = useState<number>(0);
  const refineIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup refining interval on unmount or when modal closes
  useEffect(() => {
    return () => {
      if (refineIntervalRef.current) {
        clearInterval(refineIntervalRef.current);
        refineIntervalRef.current = null;
      }
    };
  }, []);

  // Inventory of finished crafted products
  const [products, setProducts] = useState<RecycledProduct[]>([
    {
      id: 'kompos',
      name: 'Pupuk Kompos Organik Super',
      category: 'organik',
      count: 0,
      unitPrice: 35000,
      description: 'Pupuk kaya nutrisi hasil fermentasi sampah organik dan dedaunan.',
      icon: '🌱',
    },
    {
      id: 'paving',
      name: 'Eco-Paving Block Premium',
      category: 'anorganik',
      count: 0,
      unitPrice: 65000,
      description: 'Paving block kuat & estetik dari lelehan plastik PET & cacahan kaleng.',
      icon: '🧱',
    },
    {
      id: 'battery_eco',
      name: 'Komponen Logam Stabil & Eco-Token',
      category: 'b3',
      count: 0,
      unitPrice: 110000,
      description: 'Logam berat ternetralisir aman untuk industri baterai ramah lingkungan.',
      icon: '🔋',
    },
  ]);

  const [lastSoldTotal, setLastSoldTotal] = useState<number | null>(null);

  // Initialize sorted counts from collected waste when modal opens
  useEffect(() => {
    if (isOpen) {
      setSortedOrganik(collectedWaste.organik);
      setSortedAnorganik(collectedWaste.anorganik);
      setSortedB3(collectedWaste.b3);
      setRefineProgress(0);
      setIsRefining(false);
      setLastSoldTotal(null);

      // Auto start on step 2 if player already has waste
      const totalWaste = collectedWaste.organik + collectedWaste.anorganik + collectedWaste.b3;
      if (totalWaste > 0) {
        setActiveStep(2);
      } else {
        setActiveStep(1);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalRawWaste = collectedWaste.organik + collectedWaste.anorganik + collectedWaste.b3;
  const totalSorted = sortedOrganik + sortedAnorganik + sortedB3;

  // Auto-Sort function
  const handleAutoSort = () => {
    sound.playReward();
    setSortedOrganik(collectedWaste.organik);
    setSortedAnorganik(collectedWaste.anorganik);
    setSortedB3(collectedWaste.b3);
    onTriggerQuote('Sampah berhasil dipilah otomatis menjadi Organik, Anorganik, dan B3!');
  };

  // Run Refining process
  const handleStartRefine = () => {
    if (totalSorted === 0) {
      onTriggerQuote('Belum ada sampah yang dipilah untuk diproses!');
      return;
    }

    if (refineIntervalRef.current) {
      clearInterval(refineIntervalRef.current);
    }

    setIsRefining(true);
    setRefineProgress(0);
    sound.playSplash();

    let currentProgress = 0;
    refineIntervalRef.current = setInterval(() => {
      currentProgress += 15;
      if (currentProgress >= 100) {
        if (refineIntervalRef.current) {
          clearInterval(refineIntervalRef.current);
          refineIntervalRef.current = null;
        }

        setRefineProgress(100);
        setIsRefining(false);

        // Calculate produced products (1 product per 2 raw waste units, minimum 1 if > 0)
        const newKompos = Math.max(0, Math.ceil(sortedOrganik * 0.8));
        const newPaving = Math.max(0, Math.ceil(sortedAnorganik * 0.8));
        const newB3Token = Math.max(0, Math.ceil(sortedB3 * 0.8));

        setProducts((prevProd) =>
          prevProd.map((p) => {
            if (p.id === 'kompos') return { ...p, count: p.count + newKompos };
            if (p.id === 'paving') return { ...p, count: p.count + newPaving };
            if (p.id === 'battery_eco') return { ...p, count: p.count + newB3Token };
            return p;
          })
        );

        // Clear sorted and raw waste
        setSortedOrganik(0);
        setSortedAnorganik(0);
        setSortedB3(0);

        onUpdateCollectedWaste({
          organik: 0,
          anorganik: 0,
          b3: 0,
          rawItems: [],
        });

        sound.playFanfare();
        setActiveStep(4);
        onTriggerQuote('Mesin daur ulang selesai bekerja! Produk ramah lingkungan siap dipanen!');
      } else {
        setRefineProgress(currentProgress);
      }
    }, 180);
  };

  // Sell single product
  const handleSellProduct = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod || prod.count <= 0) return;

    const earned = prod.count * prod.unitPrice;
    sound.playReward();
    onAddMoney(earned, `Penjualan ${prod.name}`);
    onTriggerQuote(`Berhasil menjual ${prod.count}x ${prod.name} seharga Rp ${earned.toLocaleString('id-ID')}!`);

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, count: 0 } : p))
    );
  };

  // Sell all products
  const handleSellAll = () => {
    const totalEarned = products.reduce((acc, p) => acc + p.count * p.unitPrice, 0);
    if (totalEarned <= 0) {
      onTriggerQuote('Tidak ada produk yang bisa dijual saat ini.');
      return;
    }

    sound.playFanfare();
    onAddMoney(totalEarned, 'Penjualan Seluruh Produk Daur Ulang');
    setLastSoldTotal(totalEarned);
    onTriggerQuote(`Luar biasa! Hasil daur ulang terjual total Rp ${totalEarned.toLocaleString('id-ID')}!`);

    setProducts((prev) => prev.map((p) => ({ ...p, count: 0 })));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-slate-900 border-2 border-amber-600/60 rounded-3xl shadow-2xl overflow-hidden text-slate-100">
        
        {/* Top Header with Theme Branding */}
        <div className="relative bg-gradient-to-r from-orange-950 via-amber-900 to-emerald-950 px-5 py-4 border-b border-amber-600/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-2xl shadow-inner">
              ♻️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-amber-300 tracking-wide uppercase">
                  Recycling Center
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-200 border border-amber-400/40">
                  TPS Desa
                </span>
              </div>
              <p className="text-xs text-amber-200/80 font-medium">
                Pusat Pengolahan & Daur Ulang Sampah Liar Menjadi Produk Bernilai
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-red-500/30 text-slate-300 hover:text-white border border-slate-700/60 flex items-center justify-center transition-all font-bold text-lg"
          >
            ✕
          </button>
        </div>

        {/* FLOWCHART PROCESS BAR (Exact Flowchart: COLLECT -> SORT -> REFINE -> PRODUCT) */}
        <div className="bg-slate-950/80 px-4 py-3 border-b border-slate-800">
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2 max-w-3xl mx-auto">
            {[
              { step: 1, label: 'COLLECT', sub: 'Koleksi Sampah', icon: '🧹' },
              { step: 2, label: 'SORT', sub: 'Pilah 3 Jenis', icon: '📦' },
              { step: 3, label: 'REFINE', sub: 'Mesin Daur Ulang', icon: '⚙️' },
              { step: 4, label: 'PRODUCT', sub: 'Produk & Cuan', icon: '💎' },
            ].map((s) => {
              const isActive = activeStep === s.step;
              const isPast = activeStep > s.step;
              return (
                <button
                  key={s.step}
                  onClick={() => !isRefining && setActiveStep(s.step as any)}
                  disabled={isRefining}
                  className={`relative flex flex-col items-center py-2 px-1 sm:px-2 rounded-xl transition-all border text-center ${
                    isActive
                      ? 'bg-amber-600/30 border-amber-400 text-amber-200 shadow-lg shadow-amber-950/50 scale-[1.02]'
                      : isPast
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span className="text-sm">{s.icon}</span>
                    <span className="font-extrabold text-xs tracking-wider">{s.label}</span>
                  </div>
                  <span className="text-[10px] hidden sm:block opacity-80 mt-0.5">{s.sub}</span>
                  {isActive && (
                    <span className="absolute -bottom-1 w-6 h-1 bg-amber-400 rounded-full animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP CONTENT BODY */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* ================= STEP 1: COLLECT WASTE ================= */}
          {activeStep === 1 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-700/40 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-600/20 text-3xl flex items-center justify-center">
                    🧺
                  </div>
                  <div>
                    <h3 className="font-bold text-amber-200 text-base sm:text-lg">
                      1. Status Sampah Terkumpul di Kantung Sal
                    </h3>
                    <p className="text-xs text-amber-300/70">
                      Total sampah liar yang berhasil diangkat dari aliran sungai dan daratan desa.
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-black text-amber-300">
                    {totalRawWaste} <span className="text-xs font-normal text-amber-200/60">Item</span>
                  </div>
                </div>
              </div>

              {/* 3 Categories Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Organik */}
                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-600/40">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🌿</span>
                      <span className="font-bold text-emerald-300 text-sm">Organik</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-900/60 text-emerald-300">
                      {collectedWaste.organik} Item
                    </span>
                  </div>
                  <p className="text-xs text-emerald-200/70">
                    Sisa makanan, dedaunan kering, ranting, dan kulit buah yang mudah terurai.
                  </p>
                  <div className="mt-3 text-[11px] text-emerald-400 font-medium">
                    ➔ Diolah menjadi: <b className="text-emerald-200">Pupuk Kompos Super</b>
                  </div>
                </div>

                {/* Anorganik */}
                <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-600/40">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">♻️</span>
                      <span className="font-bold text-blue-300 text-sm">Anorganik</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-900/60 text-blue-300">
                      {collectedWaste.anorganik} Item
                    </span>
                  </div>
                  <p className="text-xs text-blue-200/70">
                    Botol plastik PET, kaleng aluminium, botol kaca, kresek, dan styrofoam.
                  </p>
                  <div className="mt-3 text-[11px] text-blue-400 font-medium">
                    ➔ Diolah menjadi: <b className="text-blue-200">Eco-Paving Block</b>
                  </div>
                </div>

                {/* B3 */}
                <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-600/40">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">☣️</span>
                      <span className="font-bold text-rose-300 text-sm">Limbah B3</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-900/60 text-rose-300">
                      {collectedWaste.b3} Item
                    </span>
                  </div>
                  <p className="text-xs text-rose-200/70">
                    Baterai bekas, jerigen oli, kaleng semprotan, dan bahan kimia beracun.
                  </p>
                  <div className="mt-3 text-[11px] text-rose-400 font-medium">
                    ➔ Diolah menjadi: <b className="text-rose-200">Logam Stabil & Token</b>
                  </div>
                </div>
              </div>

              {totalRawWaste === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-800/40 border border-dashed border-slate-700 text-center space-y-2">
                  <span className="text-4xl">🌊</span>
                  <h4 className="font-bold text-slate-300">Kantung Sampah Sedang Kosong</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Gunakan serokan sampah di pinggir sungai atau sekeliling desa untuk mengumpulkan sampah liar, lalu bawa ke sini!
                  </p>
                </div>
              ) : (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setActiveStep(2)}
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black shadow-lg shadow-amber-950 transition-all transform hover:scale-[1.02]"
                  >
                    <span>Lanjut ke Tahap 2: SORT (Pemilahan)</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= STEP 2: SORT (PEMILAHAN) ================= */}
          {activeStep === 2 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700">
                <div>
                  <h3 className="font-bold text-amber-300 text-sm sm:text-base">
                    2. Stasiun Pemilahan Sampah (*Sorting Station*)
                  </h3>
                  <p className="text-xs text-slate-300">
                    Pastikan sampah dipilah ke dalam 3 tong warna khusus agar siap masuk mesin daur ulang.
                  </p>
                </div>
                <button
                  onClick={handleAutoSort}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Pilah Otomatis Cerdas</span>
                </button>
              </div>

              {/* 3 Interactive Sorting Bins */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Organik Green Bin */}
                <div className="p-4 rounded-2xl bg-gradient-to-b from-emerald-950/60 to-emerald-900/30 border-2 border-emerald-500/50 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-3xl shadow-inner">
                    🌿
                  </div>
                  <div>
                    <h4 className="font-black text-emerald-300 text-base">TONG ORGANIK</h4>
                    <p className="text-[11px] text-emerald-200/70">Sisa Makanan & Daun</p>
                  </div>
                  <div className="py-2 px-3 rounded-xl bg-emerald-950/80 border border-emerald-600/40">
                    <span className="text-2xl font-black text-emerald-300">{sortedOrganik}</span>
                    <span className="text-xs text-emerald-400 ml-1">Tersortir</span>
                  </div>
                </div>

                {/* Anorganik Blue Bin */}
                <div className="p-4 rounded-2xl bg-gradient-to-b from-blue-950/60 to-blue-900/30 border-2 border-blue-500/50 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-500/20 border border-blue-400 flex items-center justify-center text-3xl shadow-inner">
                    ♻️
                  </div>
                  <div>
                    <h4 className="font-black text-blue-300 text-base">TONG ANORGANIK</h4>
                    <p className="text-[11px] text-blue-200/70">Plastik, Kaleng & Kaca</p>
                  </div>
                  <div className="py-2 px-3 rounded-xl bg-blue-950/80 border border-blue-600/40">
                    <span className="text-2xl font-black text-blue-300">{sortedAnorganik}</span>
                    <span className="text-xs text-blue-400 ml-1">Tersortir</span>
                  </div>
                </div>

                {/* B3 Red/Orange Bin */}
                <div className="p-4 rounded-2xl bg-gradient-to-b from-rose-950/60 to-rose-900/30 border-2 border-rose-500/50 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/20 border border-rose-400 flex items-center justify-center text-3xl shadow-inner">
                    ☣️
                  </div>
                  <div>
                    <h4 className="font-black text-rose-300 text-base">TONG LIMBAH B3</h4>
                    <p className="text-[11px] text-rose-200/70">Baterai & Jerigen Oli</p>
                  </div>
                  <div className="py-2 px-3 rounded-xl bg-rose-950/80 border border-rose-600/40">
                    <span className="text-2xl font-black text-rose-300">{sortedB3}</span>
                    <span className="text-xs text-rose-400 ml-1">Tersortir</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setActiveStep(1)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                >
                  Kembali
                </button>
                <button
                  onClick={() => setActiveStep(3)}
                  disabled={totalSorted === 0}
                  className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 text-white font-black shadow-lg shadow-amber-950 transition-all transform hover:scale-[1.02]"
                >
                  <span>Lanjut ke Tahap 3: REFINE (Daur Ulang)</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP 3: REFINE (MESIN PENGOLAHAN) ================= */}
          {activeStep === 3 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-600/40">
                <h3 className="font-bold text-amber-300 text-sm sm:text-base mb-1">
                  3. Mesin Daur Ulang & Bio-Digester (*Refinery Unit*)
                </h3>
                <p className="text-xs text-slate-300">
                  Mesin akan memanaskan, meremah, dan memproses sampah tersortir menjadi komoditas siap jual.
                </p>
              </div>

              {/* Machinery Chambers Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-slate-800/60 border border-emerald-600/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">🌱</span>
                      <h4 className="font-bold text-emerald-300 text-sm">Bio-Digester Kompos</h4>
                    </div>
                    <p className="text-xs text-slate-400">
                      Memfermentasi {sortedOrganik}x sampah organik menjadi pupuk kaya hara.
                    </p>
                  </div>
                  <div className="mt-3 text-xs font-bold text-emerald-400 bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-800/40">
                    Est. Hasil: {Math.max(0, Math.ceil(sortedOrganik * 0.8))} Karung
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/60 border border-blue-600/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">🧱</span>
                      <h4 className="font-bold text-blue-300 text-sm">Thermal Shredder</h4>
                    </div>
                    <p className="text-xs text-slate-400">
                      Melebur {sortedAnorganik}x botol & kaleng menjadi balok paving ramah lingkungan.
                    </p>
                  </div>
                  <div className="mt-3 text-xs font-bold text-blue-400 bg-blue-950/60 px-3 py-1.5 rounded-lg border border-blue-800/40">
                    Est. Hasil: {Math.max(0, Math.ceil(sortedAnorganik * 0.8))} Blok Paving
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/60 border border-rose-600/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">🔋</span>
                      <h4 className="font-bold text-rose-300 text-sm">B3 Neutralizer</h4>
                    </div>
                    <p className="text-xs text-slate-400">
                      Menetralkan {sortedB3}x baterai & oli menjadi logam industri stabil.
                    </p>
                  </div>
                  <div className="mt-3 text-xs font-bold text-rose-400 bg-rose-950/60 px-3 py-1.5 rounded-lg border border-rose-800/40">
                    Est. Hasil: {Math.max(0, Math.ceil(sortedB3 * 0.8))} Komponen
                  </div>
                </div>
              </div>

              {/* Refining Action Box / Progress */}
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-4">
                {isRefining ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-3">
                      <RefreshCw className="w-7 h-7 text-amber-400 animate-spin" />
                      <span className="text-lg font-black text-amber-300">
                        MEMPROSES SAMPAH... ({refineProgress}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-3.5 overflow-hidden border border-slate-700">
                      <div
                        className="bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500 h-full rounded-full transition-all duration-200"
                        style={{ width: `${refineProgress}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 italic">
                      Gilingan mesin sedang mengekstraksi dan mencetak produk daur ulang...
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="text-slate-300 text-sm">
                      Total sampah siap diproses:{' '}
                      <b className="text-amber-400 font-extrabold text-base">{totalSorted} Item</b>
                    </div>
                    <button
                      onClick={handleStartRefine}
                      disabled={totalSorted === 0}
                      className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-base shadow-xl shadow-emerald-950/60 transition-all transform hover:scale-[1.03] disabled:opacity-50"
                    >
                      ⚙️ JALANKAN MESIN DAUR ULANG (REFINE NOW)
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setActiveStep(2)}
                  disabled={isRefining}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                >
                  Kembali ke Sorting
                </button>
                <button
                  onClick={() => setActiveStep(4)}
                  disabled={isRefining}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                >
                  Lihat Gudang Produk ➔
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP 4: PRODUCT & REWARDS ================= */}
          {activeStep === 4 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl bg-emerald-950/40 border border-emerald-600/50 gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-3xl flex items-center justify-center">
                    💎
                  </div>
                  <div>
                    <h3 className="font-black text-emerald-300 text-base sm:text-lg">
                      4. Gudang Produk Daur Ulang (*Eco-Warehouse*)
                    </h3>
                    <p className="text-xs text-emerald-200/80">
                      Jual produk ramah lingkungan ini ke dinas kebersihan / warga untuk menghasilkan uang!
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleSellAll}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs shadow-lg transition-all transform hover:scale-[1.02]"
                >
                  <Coins className="w-4 h-4" />
                  <span>JUAL SEMUA PRODUK</span>
                </button>
              </div>

              {lastSoldTotal !== null && (
                <div className="p-3.5 rounded-xl bg-emerald-900/60 border border-emerald-400 text-emerald-200 text-xs font-bold flex items-center justify-between">
                  <span>🎉 Berhasil Menjual Produk!</span>
                  <span className="text-amber-300 font-extrabold text-sm">
                    +Rp {lastSoldTotal.toLocaleString('id-ID')}
                  </span>
                </div>
              )}

              {/* Product Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/80 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-3xl">{prod.icon}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-slate-900 text-amber-300 border border-amber-500/40">
                          {prod.count} Unit
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-100 text-sm">{prod.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">{prod.description}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Harga Satuan</span>
                        <span className="text-xs font-bold text-emerald-400">
                          Rp {prod.unitPrice.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <button
                        onClick={() => handleSellProduct(prod.id)}
                        disabled={prod.count <= 0}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs transition-all shadow"
                      >
                        Jual ({prod.count})
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setActiveStep(1)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                >
                  Daur Ulang Lagi ↺
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-black shadow-md transition-all"
                >
                  Selesai & Tutup
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
