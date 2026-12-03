import React, { useState } from 'react';
import {
  Flame,
  AlertTriangle,
  FileText,
  ShieldAlert,
  Users,
  CheckCircle,
  ExternalLink,
  Megaphone,
  Trees,
  Droplets,
  HelpCircle,
  Award,
  Lightbulb,
  Sun,
  Type,
} from 'lucide-react';
import { sound } from '../game/soundSystem';

interface EnvironmentalBulletinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignPetition: () => void;
  hasSignedPetition: boolean;
  onTriggerQuote: (quote: string) => void;
}

export const EnvironmentalBulletinModal: React.FC<EnvironmentalBulletinModalProps> = ({
  isOpen,
  onClose,
  onSignPetition,
  hasSignedPetition,
  onTriggerQuote,
}) => {
  const [activeTab, setActiveTab] = useState<'karhutla' | 'sda_governance' | 'krisis_air' | 'petisi'>(
    'karhutla'
  );
  // Penerangan Lampu Baca & Kontrol Ukuran Teks agar sangat mudah dibaca
  const [isReadingLight, setIsReadingLight] = useState<boolean>(true);
  const [fontSizeMode, setFontSizeMode] = useState<'normal' | 'large'>('large');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className={`relative w-full max-w-4xl max-h-[94vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden font-sans transition-all duration-300 ${
        isReadingLight
          ? 'bg-gradient-to-b from-slate-900 via-slate-950 to-black border-2 border-amber-500/70 shadow-[0_0_50px_rgba(245,158,11,0.25)] text-slate-100'
          : 'bg-slate-950 border-2 border-red-800/60 text-slate-200'
      }`}>
        
        {/* Soft Ambient Overhead Reading Light Beam */}
        {isReadingLight && (
          <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-amber-400/20 via-amber-500/5 to-transparent pointer-events-none z-10" />
        )}

        {/* Header Banner - Warning & Advocacy Theme with Reading Light Indicator */}
        <div className="relative bg-gradient-to-r from-red-950 via-amber-950 to-emerald-950 px-4 sm:px-6 py-4 border-b border-amber-500/40 flex flex-wrap items-center justify-between gap-3 z-20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-2xl shadow-inner animate-pulse">
              📢
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-amber-300 tracking-wide uppercase drop-shadow">
                  Papan Pengumuman Isu Terkini Alam
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-red-600/50 text-red-100 border border-red-400/60">
                  SUARA WARGA DESA
                </span>
              </div>
              <p className="text-xs sm:text-sm text-amber-100/90 font-medium">
                Pusat Advokasi, Fakta Investigasi Karhutla & Kritik Tata Kelola Sumber Daya Alam
              </p>
            </div>
          </div>

          {/* Quick Toolbar: Lampu Penerangan & Ukuran Huruf */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playDialogBlip('sal');
                setIsReadingLight(!isReadingLight);
              }}
              title="Aktifkan / Matikan Lampu Penerangan Baca"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                isReadingLight
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow-md shadow-amber-950'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              <Lightbulb className={`w-4 h-4 ${isReadingLight ? 'text-amber-300 fill-amber-300' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">Penerangan:</span>
              <span>{isReadingLight ? 'ON (Terang)' : 'OFF'}</span>
            </button>

            <button
              onClick={() => {
                sound.playDialogBlip('sal');
                setFontSizeMode(fontSizeMode === 'large' ? 'normal' : 'large');
              }}
              title="Ubah Ukuran Huruf"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                fontSizeMode === 'large'
                  ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              <Type className="w-4 h-4 text-sky-300" />
              <span>{fontSizeMode === 'large' ? 'Teks: Besar' : 'Teks: Normal'}</span>
            </button>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-900/80 hover:bg-red-600/40 text-slate-300 hover:text-white border border-slate-700/60 flex items-center justify-center transition-all font-bold text-lg ml-1"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-900/95 px-3 sm:px-5 py-2.5 border-b border-slate-800 flex items-center gap-2 overflow-x-auto z-20">
          <button
            onClick={() => {
              setActiveTab('karhutla');
              sound.playDialogBlip('sal');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'karhutla'
                ? 'bg-red-600 text-white shadow-lg shadow-red-950 border border-red-400 scale-[1.02]'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-300" />
            <span>Tragedi Karhutla & Hutan</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('sda_governance');
              sound.playDialogBlip('sal');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'sda_governance'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-950 border border-amber-400 scale-[1.02]'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-yellow-300" />
            <span>Kritik Tata Kelola SDA & Oligarki</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('krisis_air');
              sound.playDialogBlip('sal');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'krisis_air'
                ? 'bg-sky-600 text-white shadow-lg shadow-sky-950 border border-sky-400 scale-[1.02]'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Droplets className="w-4 h-4 text-cyan-300" />
            <span>Krisis Air & Sungai Desa</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('petisi');
              sound.playDialogBlip('sal');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === 'petisi'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950 border border-emerald-400 scale-[1.02]'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Megaphone className="w-4 h-4 text-emerald-300" />
            <span>Petisi & Aksi Warga</span>
            {hasSignedPetition && <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full">✓ Ditandatangani</span>}
          </button>
        </div>

        {/* Content Body with High-Legibility & Reading Illumination */}
        <div className={`p-4 sm:p-7 overflow-y-auto flex-1 space-y-6 z-20 ${
          fontSizeMode === 'large' ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
        }`}>
          
          {/* TAB 1: KARHUTLA & DEFORESTASI */}
          {activeTab === 'karhutla' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950/80 via-red-900/40 to-slate-900 border-2 border-red-500/60 shadow-lg">
                <div className="flex items-center gap-3 text-red-300 font-black text-lg sm:text-xl mb-2">
                  <Flame className="w-6 h-6 text-red-500 animate-bounce" />
                  <span>DARURAT KARHUTLA: Bencana Buatan Demi Ekspansi Lahan Korporasi</span>
                </div>
                <p className="text-red-100/90 leading-relaxed font-medium">
                  Kebakaran Hutan dan Lahan (Karhutla) bukan semata peristiwa alam kering, melainkan <b>99% akibat pembakaran terencana secara sengaja</b> demi membuka lahan perkebunan sawit monokultur dan konsesi tambang dengan biaya murah tanpa memikirkan nasib rakyat.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900/95 border-2 border-amber-600/50 space-y-3 shadow-md">
                  <span className="text-xs sm:text-sm font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-400" /> Fakta Kerusakan Ekologis Nyata
                  </span>
                  <ul className="text-slate-100 space-y-2.5 list-disc list-inside leading-relaxed">
                    <li><b className="text-amber-300">1,2+ Juta Hektar Hangus:</b> Lahan gambut kaya karbon terbakar, melepaskan ratusan juta ton emisi gas rumah kaca ke atmosfer dunia.</li>
                    <li><b className="text-amber-300">Kepunahan Satwa Endemik:</b> Habitat Orangutan, Harimau Sumatera, dan Gajah terdesak hebat hingga ke pemukiman warga.</li>
                    <li><b className="text-amber-300">Hilangnya Daya Serap Air:</b> Lapisan gambut rusak total, memicu banjir bandang destruktif saat musim hujan tiba.</li>
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/95 border-2 border-red-600/50 space-y-3 shadow-md">
                  <span className="text-xs sm:text-sm font-black text-red-400 uppercase tracking-wider flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-red-400" /> Dampak Kemanusiaan & Kesehatan Warga
                  </span>
                  <ul className="text-slate-100 space-y-2.5 list-disc list-inside leading-relaxed">
                    <li><b className="text-red-300">Kabut Asap Beracun PM2.5:</b> Partikel mikro beracun melumpuhkan sekolah, bandara, dan aktivitas ekonomi harian.</li>
                    <li><b className="text-red-300">Ratusan Ribu Korban ISPA:</b> Anak-anak balita dan kelompok lansia rentan terserang infeksi pernapasan akut hingga kehilangan nyawa.</li>
                    <li><b className="text-red-300">Kerugian Ekonomi Triliunan:</b> Rakyat menanggung beban biaya kesehatan, sementara pelaku pembakaran mengeruk keuntungan bersih.</li>
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-amber-950/60 border-2 border-amber-500/60 flex items-start gap-3.5 shadow-md">
                <span className="text-3xl">🔥</span>
                <div className="leading-relaxed space-y-1.5">
                  <b className="text-amber-300 font-black block text-base sm:text-lg">Ketimpangan Hukum & Aktor Intelektual:</b>
                  <p className="text-amber-100 font-medium">
                    Banyak korporasi besar pemilik konsesi yang terbukti terbakar lolos dari sanksi pidana dan denda pemulihan ekologis, sementara masyarakat adat dan petani kecil sering kali dikambinghitamkan. Pengawasan dan penegakan hukum harus menyasar aktor intelektual korporasi pembakar!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KRITIK TATA KELOLA SDA & OLIGARKI */}
          {activeTab === 'sda_governance' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/80 via-amber-900/40 to-slate-900 border-2 border-amber-500/60 shadow-lg">
                <div className="flex items-center gap-3 text-amber-300 font-black text-lg sm:text-xl mb-2">
                  <ShieldAlert className="w-6 h-6 text-amber-400" />
                  <span>Kritik Terbuka: Tata Kelola Sumber Daya Alam yang Mengorbankan Masa Depan Rakyat</span>
                </div>
                <p className="text-amber-100/90 leading-relaxed font-medium">
                  Pasal 33 UUD 1945 mengamanatkan: <i>"Bumi dan air dan kekayaan alam yang terkandung di dalamnya dikuasai oleh negara dan dipergunakan untuk sebesar-besar kemakmuran rakyat."</i> Namun praktiknya di lapangan kerap dibajak demi keuntungan segelintir oligarki.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-slate-900/95 border-2 border-red-700/60 flex items-start gap-4 shadow-md">
                  <div className="w-10 h-10 rounded-xl bg-red-900/60 text-red-200 border border-red-500/60 flex items-center justify-center font-black text-lg shrink-0">
                    1
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h4 className="font-black text-red-300 text-base sm:text-lg">Obral Izin Tambang & Pelemahan Regulasi Lingkungan</h4>
                    <p className="text-slate-200 leading-relaxed font-medium">
                      Pelonggaran regulasi Analisis Mengenai Dampak Lingkungan (AMDAL) dan izin usaha pertambangan (IUP) yang diobral ugal-ugalan tanpa kajian daya dukung ekologis. Kawasan hutan lindung, hulu sungai, dan pulau-pulau kecil dikeruk habis demi keuntungan segelintir konglomerat.
                    </p>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/95 border-2 border-amber-700/60 flex items-start gap-4 shadow-md">
                  <div className="w-10 h-10 rounded-xl bg-amber-900/60 text-amber-200 border border-amber-500/60 flex items-center justify-center font-black text-lg shrink-0">
                    2
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h4 className="font-black text-amber-300 text-base sm:text-lg">Perampasan Ruang Hidup & Kriminalisasi Pejuang Lingkungan</h4>
                    <p className="text-slate-200 leading-relaxed font-medium">
                      Warga desa dan masyarakat adat yang mempertahankan tanah leluhur, hutan adat, serta sumber mata air dari invasi industri perusak kerap dihadapi dengan intimidasi aparat dan kriminalisasi hukum, alih-alih dilindungi hak konstitusionalnya.
                    </p>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/95 border-2 border-emerald-700/60 flex items-start gap-4 shadow-md">
                  <div className="w-10 h-10 rounded-xl bg-emerald-900/60 text-emerald-200 border border-emerald-500/60 flex items-center justify-center font-black text-lg shrink-0">
                    3
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h4 className="font-black text-emerald-300 text-base sm:text-lg">Beban Ekologis Ditinggalkan, Keuntungan Dibawa Kabur</h4>
                    <p className="text-slate-200 leading-relaxed font-medium">
                      Ribuan lubang bekas tambang batu bara dan nikel dibiarkan menganga tanpa reklamasi, menelan korban nyawa anak-anak dan meracuni air tanah. Royalti yang diterima kas daerah sering kali jauh lebih kecil dibandingkan biaya penanggulangan bencana ekologis yang harus ditanggung rakyat.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KRISIS AIR & SUNGAI DESA */}
          {activeTab === 'krisis_air' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-5 rounded-2xl bg-gradient-to-r from-sky-950/80 via-sky-900/40 to-slate-900 border-2 border-sky-500/60 shadow-lg">
                <div className="flex items-center gap-3 text-sky-300 font-black text-lg sm:text-xl mb-2">
                  <Droplets className="w-6 h-6 text-sky-400" />
                  <span>Krisis Sungai Kita: Dari Urat Nadi Kehidupan Menjadi Saluran Limbah</span>
                </div>
                <p className="text-sky-100/90 leading-relaxed font-medium">
                  Sungai Desa tempat Sal menjaga kebersihan adalah cerminan dari seluruh daerah aliran sungai (DAS) nasional. Lebih dari <b>80% sungai di Indonesia kini berstatus tercemar sedang hingga berat</b> akibat pelepasan limbah tanpa pengawasan.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900/95 border-2 border-sky-600/50 space-y-2.5 shadow-md">
                  <div className="text-3xl">🏭</div>
                  <h4 className="font-black text-sky-300 text-base">Limbah Industri Liar (B3)</h4>
                  <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                    Pabrik-pabrik nakal membuang limbah cair kimia (B3) langsung ke aliran sungai di malam hari demi menghemat biaya instalasi pengolahan limbah (IPAL).
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/95 border-2 border-sky-600/50 space-y-2.5 shadow-md">
                  <div className="text-3xl">🗑️</div>
                  <h4 className="font-black text-sky-300 text-base">Sampah Plastik Sekali Pakai</h4>
                  <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                    Kurangnya infrastruktur TPS desa membuat jutaan ton plastik masuk ke sungai, terpecah menjadi mikroplastik beracun yang meracuni rantai makanan manusia.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/95 border-2 border-sky-600/50 space-y-2.5 shadow-md">
                  <div className="text-3xl">🐟</div>
                  <h4 className="font-black text-sky-300 text-base">Kepunahan Ikan Endemik</h4>
                  <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                    Ikan asli sungai (Gabus, Baung, Bilis, Mas) punah akibat racun air dan invasi spesies pemakan bangkai. Menjaga sungai adalah mempertahankan ekosistem masa depan.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PETISI & AKSI WARGA */}
          {activeTab === 'petisi' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-emerald-900/40 to-slate-900 border-2 border-emerald-500/60 shadow-lg">
                <div className="flex items-center gap-3 text-emerald-300 font-black text-lg sm:text-xl mb-2">
                  <Megaphone className="w-6 h-6 text-emerald-400" />
                  <span>Petisi Rakyat: Hentikan Perusakan Alam Demi Kepentingan Oligarki!</span>
                </div>
                <p className="text-emerald-100/90 leading-relaxed font-medium">
                  Papan pengumuman ini menampung suara Sal dan seluruh warga desa untuk mendesak pemerintah menjalankan reforma tata kelola lingkungan yang adil, tegas, dan berpihak seutuhnya kepada bumi dan generasi mendatang.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/95 border-2 border-emerald-600/60 space-y-4 shadow-lg">
                <h4 className="font-black text-amber-300 text-base sm:text-lg flex items-center gap-2">
                  📜 4 Tuntutan Bersama Warga Desa:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                  <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/90 text-slate-100">
                    <b className="text-emerald-300">1. Moratorium Total Izin Tambang & Sawit</b> di kawasan hulu sungai, hutan lindung, dan lahan gambut.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/90 text-slate-100">
                    <b className="text-emerald-300">2. Cabut Izin Korporasi Pembakar Hutan</b> dan sita seluruh aset untuk pemulihan kerugian lingkungan hidup warga.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/90 text-slate-100">
                    <b className="text-emerald-300">3. Kembalikan Hutan Adat</b> dan berikan hak pengelolaan penuh kepada masyarakat lokal penjaga alam.
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/90 text-slate-100">
                    <b className="text-emerald-300">4. Transparansi Dokumen AMDAL</b> & hapus impunitas bagi pejabat yang kongkalikong dengan korporasi perusak.
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-slate-300">
                    Status Partisipasi Anda:{' '}
                    {hasSignedPetition ? (
                      <span className="text-emerald-400 font-black">✓ Petisi Sudah Berhasil Ditandatangani!</span>
                    ) : (
                      <span className="text-amber-400 font-bold">Belum Menandatangani</span>
                    )}
                  </div>

                  {hasSignedPetition ? (
                    <div className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-950 border-2 border-emerald-400 text-emerald-200 font-black text-sm shadow-md">
                      <CheckCircle className="w-5 h-5 text-emerald-400" />
                      <span>Terima Kasih! Suara Anda Resmi Membela Kelestarian Alam Desa</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        sound.playFanfare();
                        onSignPetition();
                        onTriggerQuote('Sal resmi menandatangani petisi warga! Suara kita untuk hutan dan sungai yang lestari!');
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 via-amber-600 to-emerald-600 hover:from-red-500 hover:to-emerald-500 text-white font-black text-sm sm:text-base shadow-xl shadow-red-950/60 transition-all transform hover:scale-[1.03]"
                    >
                      <Award className="w-5 h-5 text-amber-300" />
                      <span>TANDATANGANI PETISI LINDUNGI ALAM</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-900/95 px-5 py-3.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm z-20">
          <div className="text-slate-400 flex items-center gap-2 font-medium">
            <span>🌿</span>
            <span>Didirikan oleh Warga Peduli Sungai & Alam Desa Sukamaju</span>
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold transition-all border border-slate-700"
          >
            Tutup Papan Informasi
          </button>
        </div>

      </div>
    </div>
  );
};
export default EnvironmentalBulletinModal;
