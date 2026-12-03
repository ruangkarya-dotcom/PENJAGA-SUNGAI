import React, { useState } from 'react';
import { BookOpen, Shirt, X, Check, BookMarked } from 'lucide-react';

interface LemariMusholaModalProps {
  isOpen: boolean;
  onClose: () => void;
  isWearingSarung: boolean;
  onToggleSarung: (wearing: boolean) => void;
  isHoldingQuran?: boolean;
  onToggleHoldingQuran?: (holding: boolean) => void;
  onTadarusComplete: (surahName: string) => void;
}

export interface AyatItem {
  id: string;
  surah: string;
  arabic: string;
  translit: string;
  artian: string;
}

const AYAT_COLLECTION: AyatItem[] = [
  {
    id: 'fatihah',
    surah: 'QS. Al-Fatihah (1-7)',
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    translit: 'Bismillahir-rahmanir-rahim. Alhamdu lillahi rabbil-alamin. Ar-rahmanir-rahim. Maliki yawmid-din. Iyyaka na\'budu wa iyyaka nasta\'in. Ihdinas-siratal-mustaqim. Siratalladhina an\'amta \'alayhim ghayril-maghdubi \'alayhim wa lad-dallin.',
    artian: '“Dengan nama Allah Yang Maha Pengasih, Maha Penyayang. Segala puji bagi Allah, Tuhan semesta alam. Maha Pengasih, Maha Penyayang. Pemilik hari pembalasan. Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami memohon pertolongan. Tunjukilah kami jalan yang lurus...”',
  },
  {
    id: 'kursi',
    surah: 'QS. Al-Baqarah: 255 (Ayat Kursi)',
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    translit: 'Allahu la ilaha illa huwal-hayyul-qayyum, la ta\'khudhuhu sinatun wa la nawm, lahu ma fis-samawati wa ma fil-ard...',
    artian: '“Allah, tidak ada tuhan selain Dia. Yang Mahahidup, Yang terus-menerus mengurus makhluk-Nya, tidak mengantuk dan tidak tidur. Milik-Nya apa yang ada di langit dan apa yang ada di bumi...”',
  },
  {
    id: 'baqarah286',
    surah: 'QS. Al-Baqarah: 286',
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا',
    translit: 'La yukallifullahu nafsan illa wus\'aha, laha ma kasabat wa \'alayha maktasabat...',
    artian: '“Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya...”',
  },
  {
    id: 'insyirah',
    surah: 'QS. Al-Insyirah (1-8)',
    arabic: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ ۝ وَوَضَعْنَا عَنكَ وِزْرَكَ ۝ الَّذِي أَنقَضَ ظَهْرَكَ ۝ وَرَفَعْنَا لَكَ ذِكْرَكَ ۝ فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ فَإِذَا فَرَغْتَ فَانصَبْ ۝ وَإِلَىٰ رَبِّكَ فَارْغَب',
    translit: 'Alam nasyrah laka sadrak. Wa wada\'na \'anka wizrak. Alladhi anqada zahrak. Wa rafa\'na laka dhikrak. Fa inna ma\'al-\'usri yusra. Inna ma\'al-\'usri yusra. Fa idha faraghta fansab. Wa ila rabbika farghab.',
    artian: '“Bukankah Kami telah melapangkan dadamu? Dan Kami telah menurunkan bebanmu... Maka sesungguhnya bersama kesulitan ada kemudahan, sesungguhnya bersama kesulitan ada kemudahan.”',
  },
  {
    id: 'dhuha',
    surah: 'QS. Ad-Dhuha (1-11)',
    arabic: 'وَالضُّحَىٰ ۝ وَاللَّيْلِ إِذَا سَجَىٰ ۝ مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ۝ وَلَلْآخِرَةُ خَيْرٌ لَّكَ مِنَ الْأُولَىٰ ۝ وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ',
    translit: 'Wad-duha. Wal-layli idha saja. Ma wadda\'aka rabbuka wa ma qala. Wa lal-akhiratu khayrul laka minal-ula...',
    artian: '“Demi waktu dhuha, dan demi malam apabila telah sunyi. Tuhanmu tidak meninggalkan engkau dan tidak pula membencimu...”',
  },
  {
    id: 'waqiah',
    surah: 'QS. Al-Waqi’ah (68-70)',
    arabic: 'أَفَرَأَيْتُمُ الْمَاءَ الَّذِي تَشْرَبُونَ ۝ أَأَنتُمْ أَنزَلْتُمُوهُ مِنَ الْمُزْنِ أَمْ نَحْنُ الْمُنزِلُونَ ۝ لَوْ نَشَاءُ جَعَلْنَاهُ أُجَاجًا فَلَوْلَا تَشْكُرُونَ',
    translit: 'A-fa-ra\'aytumul-ma\'alladhi tashrabun. A\'antum anzaltumuhu minal-muzni am nahnul-munzilun...',
    artian: '“Pernahkah kamu memperhatikan air yang kamu minum? Kamukah yang menurunkannya dari awan ataukah Kami yang menurunkan? Sekiranya Kami menghendaki, niscaya Kami menjadikannya asin, mengapa kamu tidak bersyukur?”',
  },
  {
    id: 'ibrahim7',
    surah: 'QS. Ibrahim: 7',
    arabic: 'وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ ۖ وَلَئِن كَفَرْتُمْ إِنَّ عَذَابِي لَشَدِيدٌ',
    translit: 'Wa idh ta\'adh-dhana rabbukum la\'in shakartum la\'azidannakum wa la\'in kafartum inna \'adhabi lashadid.',
    artian: '“Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu, tetapi jika kamu mengingkari (nikmat-Ku), maka pasti azab-Ku sangat berat.”',
  },
  {
    id: 'rahman',
    surah: 'QS. Ar-Rahman (1-13)',
    arabic: 'الرَّحْمَٰنُ ۝ عَلَّمَ الْقُرْآنَ ۝ خَلَقَ الْإِنسَانَ ۝ عَلَّمَهُ الْبَيَانَ ۝ الشَّمْسُ وَالْقَمَرُ بِحُسْبَانٍ ۝ فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ',
    translit: 'Ar-Rahman. \'Allamal-Qur\'an. Khalaqal-insan. \'Allamahul-bayan. Ash-shamsu wal-qamaru bihusban... Fa bi\'ayyi ala\'i rabbikuma tukadh-dhiban.',
    artian: '“(Allah) Yang Maha Pengasih, Yang telah mengajarkan Al-Qur\'an. Dia menciptakan manusia, mengajarnya pandai berbicara... Maka nikmat Tuhanmu yang manakah yang kamu dustakan?”',
  },
  {
    id: 'mulk',
    surah: 'QS. Al-Mulk (1-2)',
    arabic: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ ۝ الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا',
    translit: 'Tabarakalladhi biyadihil-mulku wa huwa \'ala kulli shay\'in qadir. Alladhi khalaqal-mawta wal-hayata liyabluwakum ayyukum ahsanu \'amala...',
    artian: '“Mahasuci Allah yang di tangan-Nya lah segala kerajaan, dan Dia Mahakuasa atas segala sesuatu. Yang menciptakan mati dan hidup untuk menguji kamu, siapa di antara kamu yang lebih baik amalnya.”',
  },
  {
    id: 'ikhlas',
    surah: 'QS. Al-Ikhlas (1-4)',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    translit: 'Qul huwallahu ahad. Allahus-samad. Lam yalid wa lam yulad. Wa lam yakul-lahu kufuwan ahad.',
    artian: '“Katakanlah: Dialah Allah, Yang Maha Esa. Allah tempat meminta segala sesuatu. Dia tidak beranak dan tidak pula diperanakkan. Dan tidak ada sesuatu yang setara dengan Dia.”',
  },
  {
    id: 'falaq',
    surah: 'QS. Al-Falaq (1-5)',
    arabic: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    translit: 'Qul a\'udhu bi rabbil-falaq. Min sharri ma khalaq. Wa min sharri ghasiqin idha waqab. Wa min sharrin-naffathati fil-\'uqad. Wa min sharri hasidin idha hasad.',
    artian: '“Katakanlah: Aku berlindung kepada Tuhan yang menguasai subuh, dari kejahatan makhluk-Nya, dan dari kejahatan malam apabila telah gelap gulita...”',
  },
  {
    id: 'nas',
    surah: 'QS. An-Nas (1-6)',
    arabic: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    translit: 'Qul a\'udhu bi rabbin-nas. Malikin-nas. Ilahin-nas. Min sharril-waswasil-khannas. Alladhi yuwaswisu fi sudurin-nas. Minal-jinnati wan-nas.',
    artian: '“Katakanlah: Aku berlindung kepada Tuhannya manusia, Raja manusia, Sembahan manusia, dari kejahatan bisikan setan yang bersembunyi...”',
  },
];

export const LemariMusholaModal: React.FC<LemariMusholaModalProps> = ({
  isOpen,
  onClose,
  isWearingSarung,
  onToggleSarung,
  isHoldingQuran = false,
  onToggleHoldingQuran,
  onTadarusComplete,
}) => {
  const [activeTab, setActiveTab] = useState<'sarung' | 'quran'>('sarung');
  const [selectedAyatId, setSelectedAyatId] = useState<string>('fatihah');
  const [tadarusNotice, setTadarusNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentAyat = AYAT_COLLECTION.find((a) => a.id === selectedAyatId) || AYAT_COLLECTION[0];

  const handleBacaAyat = () => {
    onTadarusComplete(currentAyat.surah);
    setTadarusNotice(`Selesai membaca ${currentAyat.surah}`);
    setTimeout(() => setTadarusNotice(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Simple Header */}
        <div className="px-4 py-3 bg-slate-800 text-white flex items-center justify-between border-b border-slate-700">
          <h2 className="font-semibold text-sm sm:text-base text-slate-100">
            Lemari Mushola
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 p-1 gap-1">
          <button
            onClick={() => setActiveTab('sarung')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'sarung'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shirt className="w-4 h-4" />
            <span>Kain Sarung</span>
          </button>

          <button
            onClick={() => setActiveTab('quran')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'quran'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Al-Qur'an</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          {/* TAB 1: KAIN SARUNG */}
          {activeTab === 'sarung' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-slate-800/60 border border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Pakaian Karakter:</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    isWearingSarung ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-700 text-slate-300'
                  }`}>
                    {isWearingSarung ? 'Memakai Sarung' : 'Memakai Celana Dinas'}
                  </span>
                </div>

                <button
                  onClick={() => onToggleSarung(!isWearingSarung)}
                  className={`w-full py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isWearingSarung
                      ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{isWearingSarung ? 'Lepas Sarung (Kembali ke Celana)' : 'Pakai Sarung'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: AL-QUR'AN */}
          {activeTab === 'quran' && (
            <div className="space-y-3">
              {/* Ambil / Pegang Mushaf */}
              {onToggleHoldingQuran && (
                <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-700 flex items-center justify-between gap-2">
                  <div className="text-xs text-slate-300">
                    <span>Mushaf Al-Qur'an: </span>
                    <strong className={isHoldingQuran ? 'text-emerald-300' : 'text-slate-400'}>
                      {isHoldingQuran ? 'Sedang Dipegang' : 'Di Dalam Lemari'}
                    </strong>
                  </div>
                  <button
                    onClick={() => onToggleHoldingQuran(!isHoldingQuran)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                      isHoldingQuran
                        ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isHoldingQuran ? 'Kembalikan ke Lemari' : 'Pegang Mushaf'}
                  </button>
                </div>
              )}

              {/* Pilihan Surah Dropdown/Select */}
              <div>
                <label className="block text-xs text-slate-400 mb-1">Pilih Surah / Ayat:</label>
                <select
                  value={selectedAyatId}
                  onChange={(e) => setSelectedAyatId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  {AYAT_COLLECTION.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.surah}
                    </option>
                  ))}
                </select>
              </div>

              {/* Teks Ayat */}
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2.5">
                <div className="text-right">
                  <p className="text-lg sm:text-xl font-serif text-amber-100/90 leading-relaxed dir-rtl select-text">
                    {currentAyat.arabic}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-1">
                  <p className="text-xs text-emerald-300/90 italic font-mono leading-relaxed">
                    {currentAyat.translit}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {currentAyat.artian}
                  </p>
                </div>
              </div>

              {tadarusNotice && (
                <div className="p-2 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs text-center">
                  {tadarusNotice}
                </div>
              )}

              <button
                onClick={handleBacaAyat}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <BookMarked className="w-4 h-4" />
                <span>Baca & Tadarus Ayat Ini</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
