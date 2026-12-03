import React from 'react';
import { PlayerInventory, RodGrade } from '../types/game';
import { ROD_CONFIGS } from '../game/constants';
import { sound } from '../game/soundSystem';
import { ShoppingBag, Zap, Fish, Trash2, Check, ArrowUpRight } from 'lucide-react';

interface UpgradeModalProps {
  money: number;
  inventory: PlayerInventory;
  onUpdateInventory: (newInv: PlayerInventory, newMoney: number) => void;
  onClose: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  money,
  inventory,
  onUpdateInventory,
  onClose,
}) => {
  // Capacity upgrades: 10 -> 20 (Rp 40.000) -> 35 (Rp 90.000) -> 50 (Rp 180.000)
  const getCapacityUpgradeCost = (current: number) => {
    if (current === 10) return { next: 20, cost: 40000 };
    if (current === 20) return { next: 35, cost: 90000 };
    if (current === 35) return { next: 50, cost: 180000 };
    return null;
  };

  // Scoop speed upgrade: Level 1 -> Level 2 (Rp 50.000) -> Level 3 (Rp 120.000)
  const getSpeedUpgradeCost = (level: number) => {
    if (level === 1) return { next: 2, label: '0.9 detik (Cepat)', cost: 50000 };
    if (level === 2) return { next: 3, label: '0.4 detik (Kilat)', cost: 120000 };
    return null;
  };

  const capUpgrade = getCapacityUpgradeCost(inventory.maxTrashBag);
  const speedUpgrade = getSpeedUpgradeCost(inventory.scoopLevel);

  const handleUpgradeCapacity = () => {
    if (!capUpgrade || money < capUpgrade.cost) return;
    sound.playReward();
    onUpdateInventory(
      { ...inventory, maxTrashBag: capUpgrade.next },
      money - capUpgrade.cost
    );
  };

  const handleUpgradeSpeed = () => {
    if (!speedUpgrade || money < speedUpgrade.cost) return;
    sound.playReward();
    onUpdateInventory(
      { ...inventory, scoopLevel: speedUpgrade.next },
      money - speedUpgrade.cost
    );
  };

  const handleBuyRod = (rodKey: RodGrade) => {
    const rodData = ROD_CONFIGS[rodKey];
    const unlocked = inventory.unlockedRods || ['low'];
    if (money < rodData.price || unlocked.includes(rodKey)) return;
    sound.playReward();
    onUpdateInventory(
      {
        ...inventory,
        equippedRod: rodKey,
        unlockedRods: [...unlocked, rodKey],
      },
      money - rodData.price
    );
  };

  const handleEquipRod = (rodKey: RodGrade) => {
    if (inventory.equippedRod === rodKey) return;
    sound.playDialogBlip('sal');
    onUpdateInventory({ ...inventory, equippedRod: rodKey }, money);
  };

  const handleBuyBait = () => {
    const cost = 15000;
    if (money < cost) return;
    sound.playReward();
    onUpdateInventory({ ...inventory, baitCount: inventory.baitCount + 5 }, money - cost);
  };

  const handleSellAllFish = () => {
    if (inventory.caughtFish.length === 0) return;
    const totalEarnings = inventory.caughtFish.reduce((acc, f) => acc + f.value, 0);
    sound.playReward();
    onUpdateInventory(
      { ...inventory, caughtFish: [] },
      money + totalEarnings
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg font-game text-white">Koperasi Desa & Pos Jaga</h3>
              <p className="text-xs text-slate-400">Upgrade perlengkapan kerja & pancingan penjaga sungai</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Saldo Dompet:</span>
            <p className="font-mono font-bold text-emerald-400 text-lg">
              Rp {money.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        {/* Content list */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-200">
          {/* 1. Kantung Sampah Capacity Upgrade */}
          <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-white font-game">Kapasitas Kantung Sampah</h4>
                <p className="text-xs text-slate-400">
                  Saat ini: <span className="text-amber-400 font-bold">{inventory.maxTrashBag} Slot</span>
                  {capUpgrade && ` → Upgrade ke ${capUpgrade.next} Slot`}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Menampung lebih banyak sampah sungai sebelum harus disetor ke TPS!
                </p>
              </div>
            </div>

            {capUpgrade ? (
              <button
                onClick={handleUpgradeCapacity}
                disabled={money < capUpgrade.cost}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-game transition-all whitespace-nowrap cursor-pointer ${
                  money >= capUpgrade.cost
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                Upgrade (Rp {capUpgrade.cost.toLocaleString('id-ID')})
              </button>
            ) : (
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                <Check className="w-4 h-4" /> MAX
              </span>
            )}
          </div>

          {/* 2. Kecepatan Serokan Upgrade */}
          <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-yellow-500/20 text-yellow-400 rounded-lg">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-white font-game">Kecepatan Serokan Sampah</h4>
                <p className="text-xs text-slate-400">
                  Level Saat Ini: <span className="text-amber-400 font-bold">Lvl {inventory.scoopLevel}</span>
                  {speedUpgrade && ` → ${speedUpgrade.label}`}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Mengurangi durasi animasi menyerok sampah dari air sungai.
                </p>
              </div>
            </div>

            {speedUpgrade ? (
              <button
                onClick={handleUpgradeSpeed}
                disabled={money < speedUpgrade.cost}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-game transition-all whitespace-nowrap cursor-pointer ${
                  money >= speedUpgrade.cost
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow'
                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                Upgrade (Rp {speedUpgrade.cost.toLocaleString('id-ID')})
              </button>
            ) : (
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                <Check className="w-4 h-4" /> MAX
              </span>
            )}
          </div>

          {/* 3. Fishing Rods Shop */}
          <div>
            <h4 className="font-bold text-white font-game mb-2 flex items-center gap-2">
              <Fish className="w-4 h-4 text-sky-400" /> Katalog Pancingan Empang (Tipe & Grade)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(ROD_CONFIGS) as RodGrade[]).map((key) => {
                const rod = ROD_CONFIGS[key];
                const isUnlocked = (inventory.unlockedRods || ['low']).includes(key);
                const isEquipped = inventory.equippedRod === key;

                return (
                  <div
                    key={key}
                    className={`p-3 rounded-xl border transition-all ${
                      isEquipped
                        ? 'bg-sky-950/60 border-sky-400 ring-2 ring-sky-500/30'
                        : 'bg-slate-800/40 border-slate-700/60'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-xs text-white font-game">{rod.name}</span>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold"
                        style={{ color: rod.color, backgroundColor: `${rod.color}20` }}
                      >
                        Lucky {(rod.luckBonus * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Kapasitas Ikan: {rod.minWeight} - {rod.maxWeight} kg
                    </p>

                    <div className="mt-3 flex justify-between items-center">
                      <span className="text-xs font-mono text-emerald-400">
                        {rod.price === 0 ? 'Gratis (Awal)' : `Rp ${rod.price.toLocaleString('id-ID')}`}
                      </span>

                      {isUnlocked ? (
                        <button
                          onClick={() => handleEquipRod(key)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                            isEquipped
                              ? 'bg-sky-500 text-white cursor-default'
                              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                          }`}
                        >
                          {isEquipped ? 'Digunakan' : 'Pakai'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBuyRod(key)}
                          disabled={money < rod.price}
                          className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            money >= rod.price
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          Beli
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Bait & Caught Fish Sale */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-700/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white font-game">Umpan Pelet Cacing (x5)</span>
                <p className="text-[11px] text-slate-400">Tersedia: {inventory.baitCount} biji</p>
              </div>
              <button
                onClick={handleBuyBait}
                disabled={money < 15000}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                Beli Rp 15.000
              </button>
            </div>

            <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-700/60 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white font-game">Jual Semua Ikan</span>
                <p className="text-[11px] text-slate-400">
                  {inventory.caughtFish.length} ekor di ember
                </p>
              </div>
              <button
                onClick={handleSellAllFish}
                disabled={inventory.caughtFish.length === 0}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                Jual Semua
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-950 px-6 py-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
          >
            Tutup Koperasi
          </button>
        </div>
      </div>
    </div>
  );
};
