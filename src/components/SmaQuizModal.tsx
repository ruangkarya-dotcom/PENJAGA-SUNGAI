import React, { useState } from 'react';
import { Leaf, Award, CheckCircle2, XCircle, HelpCircle, Sparkles, BookOpen } from 'lucide-react';

export interface SmaQuestion {
  id: number;
  topic: string;
  question: string;
  options: { key: string; text: string }[];
  correctAnswer: string;
  explanation: string;
  curriculumLevel: string;
}

export const SMA_QUESTIONS: SmaQuestion[] = [
  {
    id: 1,
    topic: 'Ekologi & Pengendalian Hama Terpadu (PHT)',
    curriculumLevel: 'SMA Kelas X - Bab Ekosistem & Dinamika Populasi',
    question:
      'Dalam konsep Pengendalian Hama Terpadu (PHT), petani disarankan memanfaatkan kumbang koksi (Coccinellidae) untuk mengendalikan populasi kutu daun (aphid) daripada menyemprotkan insektisida kimia spektrum luas. Mengapa strategi biologis ini lebih berkelanjutan secara ekologis?',
    options: [
      {
        key: 'A',
        text: 'Insektisida spektrum luas dapat membasmi musuh alami dan memicu resistensi hama serta ledakan hama sekunder (pest resurgence).',
      },
      {
        key: 'B',
        text: 'Kumbang koksi mampu mengubah kutu daun menjadi pupuk organik cair langsung di atas permukaan daun.',
      },
      {
        key: 'C',
        text: 'Insektisida kimia tidak mampu diserap oleh sel kutu daun karena dinding sel kutu daun mengandung lignin tebal.',
      },
      {
        key: 'D',
        text: 'Kumbang koksi mengeluarkan feromon yang mengubah siklus fotosintesis tanaman menjadi lebih kebal.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'Insektisida spektrum luas membunuh serangga tanpa pandang bulu, termasuk predator alami (musuh alami hama). Ketika predator mati dan sebagian kecil hama yang membawa mutasi resisten bertahan hidup, populasi hama akan meledak kembali tanpa ada predator pengontrol alami (dikenal sebagai fenomena pest resurgence).',
  },
  {
    id: 2,
    topic: 'Toksikologi Lingkungan & Rantai Makanan',
    curriculumLevel: 'SMA Kelas X - Pencemaran Lingkungan & Bioakumulasi',
    question:
      'Senyawa pestisida sintetis jenis organoklorin (seperti DDT) sulit terurai di alam (rekalsitran) dan bersifat larut dalam lemak. Mengapa konsentrasi senyawa racun ini ditemukan paling tinggi pada predator puncak (konsumen tingkat tertinggi/tersier)?',
    options: [
      {
        key: 'A',
        text: 'Predator puncak mengonsumsi pestisida langsung dari air hujan secara terus-menerus.',
      },
      {
        key: 'B',
        text: 'Terjadi proses biomagnifikasi, di mana racun yang terakumulasi di jaringan lemak mangsa berpindah dan terpekatkan ke tingkat trofik yang lebih tinggi.',
      },
      {
        key: 'C',
        text: 'Produsen (tanaman) memiliki enzim detoksifikasi yang menghancurkan 99% residu racun sebelum dimakan herbivora.',
      },
      {
        key: 'D',
        text: 'Tubuh predator tingkat atas menyerap pestisida melalui stomata dan kutikula epidermisnya.',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Biomagnifikasi adalah peningkatan konsentrasi zat toksik yang persisten dan larut dalam lemak (seperti DDT) pada setiap tingkatan trofik dalam rantai makanan. Karena konsumen puncak memakan banyak individu dari tingkat trofik di bawahnya selama hidupnya, konsentrasi racun di tubuhnya menjadi berlipat ganda paling tinggi.',
  },
  {
    id: 3,
    topic: 'Fisiologi Tumbuhan & Jaringan Vaskular',
    curriculumLevel: 'SMA Kelas XI - Jaringan Tumbuhan & Transportasi Nutrisi',
    question:
      'Hama wereng batang cokelat dan kutu daun memiliki tipe alat mulut penusuk-penghisap (haustorium/stylet) yang secara presisi menembus batang hingga mencapai pembuluh tapis (floem). Mengapa hama tersebut mengincar jaringan floem, bukan jaringan xilem?',
    options: [
      {
        key: 'A',
        text: 'Floem kaya akan getah cairan bertekanan positif yang mengandung sukrosa dan asam amino hasil translokasi fotosintesis.',
      },
      {
        key: 'B',
        text: 'Xilem tersusun atas sel-sel hidup yang menghasilkan racun alkaloid mematikan bagi serangga.',
      },
      {
        key: 'C',
        text: 'Floem mengalirkan air dan mineral murni dari akar yang dibutuhkan serangga untuk metabolisme anaerob.',
      },
      {
        key: 'D',
        text: 'Tekanan negatif pada floem mempermudah serangga menghisap cairan tanpa perlu memompa otot faringnya.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'Floem (pembuluh tapis) mengangkut hasil fotosintesis (terutama gula sukrosa terlarut dan asam amino organik) dari daun ke seluruh bagian tumbuhan dengan tekanan turgor positif. Ini adalah sumber energi cair siap pakai yang sangat kaya bagi serangga penghisap.',
  },
  {
    id: 4,
    topic: 'Siklus Biogeokimia & Mikrobiologi Tanah',
    curriculumLevel: 'SMA Kelas X & XII - Siklus Nitrogen & Bioteknologi Pertanian',
    question:
      'Pada sistem tumpang sari (intercropping), menanam tanaman kacang-kacangan (famili Fabaceae/Leguminosae) di sela tanaman sayur dapat menyuburkan tanah tanpa pupuk urea berlebih. Mekanisme biokimia apa yang mendasari fenomena ini?',
    options: [
      {
        key: 'A',
        text: 'Simbiosis mutualisme dengan bakteri Rhizobium pada bintil akar yang memiliki enzim nitrogenase untuk memfiksasi gas N₂ atmosfer menjadi amonium.',
      },
      {
        key: 'B',
        text: 'Akar legum mengeluarkan senyawa antibiotik yang membunuh semua fungi dekomposer di rizosfer.',
      },
      {
        key: 'C',
        text: 'Daun tanaman kacang-kacangan menyerap nitrat langsung dari udara bebas melalui kloroplasnya.',
      },
      {
        key: 'D',
        text: 'Bakteri Nitrosomonas di daun mengubah amonia menjadi gas oksigen murni untuk respirasi tanaman sayur.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'Tanaman legum bersimbiosis dengan bakteri Rhizobium pada bintil akar. Bakteri ini memiliki enzim nitrogenase yang mampu memutus ikatan kovalen rangkap tiga gas N₂ di udara dan mengubahnya menjadi bentuk nitrogen yang dapat diserap tanaman (NH₄⁺/NO₃⁻), menghemat pemakaian pupuk sintetis.',
  },
  {
    id: 5,
    topic: 'Genetika Populasi & Evolusi Mikro',
    curriculumLevel: 'SMA Kelas XII - Teori Evolusi & Seleksi Alam',
    question:
      'Seorang petani menyemprotkan pestisida sintetis dosis tinggi setiap minggu. Pada awalnya 99% hama mati, namun setelah 6 bulan pestisida tersebut sama sekali tidak mempan lagi. Menurut prinsip seleksi alam Darwin, apa yang sebenarnya terjadi?',
    options: [
      {
        key: 'A',
        text: 'Pestisida memicu mutasi genetik acak pada setiap individu hama secara sengaja untuk bertahan hidup.',
      },
      {
        key: 'B',
        text: 'Pemberian pestisida bertindak sebagai agen seleksi alam; individu langka yang memiliki alel resisten alami bertahan hidup dan mewariskan alel tersebut ke generasi berikutnya.',
      },
      {
        key: 'C',
        text: 'Hama secara sadar melatih sistem kekebalan tubuhnya (imunitas adaptif) seperti halnya respon antibodi mamalia.',
      },
      {
        key: 'D',
        text: 'Pestisida kehilangan kandungan kimianya karena bereaksi dengan gas karbon dioksida di stomata daun.',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Resistensi pestisida adalah contoh nyata seleksi alam mikroevolusi. Variasi genetik resisten sudah ada secara acak pada sedikit individu sebelum pestisida diaplikasikan. Ketika pestisida membunuh hama yang peka, hanya individu resisten yang bertahan dan bereproduksi, sehingga frekuensi gen resisten meningkat drastis di populasi berikutnya.',
  },
  {
    id: 6,
    topic: 'Ekologi Pertanian & Keanekaragaman Hayati',
    curriculumLevel: 'SMA Kelas X - Keseimbangan Ekosistem & Polikultur',
    question:
      'Pertanian monokultur (hanya menanam 1 jenis tanaman secara masif) terbukti jauh lebih rapuh terhadap wabah hama dibandingkan sistem pertanian polikultur/agroforestri. Faktor ekologis utama apa yang menyebabkan kerentanan tersebut?',
    options: [
      {
        key: 'A',
        text: 'Keseragaman genetik dan spasial menyediakan sumber pakan melimpah tanpa hambatan barier biologis, serta hilangnya habitat musuh alami hama.',
      },
      {
        key: 'B',
        text: 'Tanaman monokultur tidak mampu melakukan respirasi seluler pada malam hari.',
      },
      {
        key: 'C',
        text: 'Polikultur memancarkan radiasi elektromagnetik yang menolak kedatangan serangga herbivora.',
      },
      {
        key: 'D',
        text: 'Hama hanya memiliki enzim pencernaan yang mampu mengurai satu genus tumbuhan saja di muka bumi.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'Monokultur menghilangkan keanekaragaman struktural dan biologis. Hama spesifik menemukan hamparan pakan tak terbatas tanpa rintangan tanaman non-inang (barier fisik/kimia), sementara mikrohabitat untuk predator dan parasitoid alami (seperti burung, laba-laba, dan tawon parasitoid) lenyap.',
  },
  {
    id: 7,
    topic: 'Bioteknologi Pertanian & Bioinsektisida',
    curriculumLevel: 'SMA Kelas XII - Bioteknologi Modern & Transgenik',
    question:
      'Bakteri tanah Bacillus thuringiensis (Bt) banyak dimanfaatkan sebagai biopestisida ramah lingkungan dan gen penyandinya dimasukkan ke dalam tanaman jagung transgenik. Bagaimanakah cara kerja protein kristal Cry endotoksin Bt dalam membasmi hama ulat penggerek?',
    options: [
      {
        key: 'A',
        text: 'Protein Cry terlarut di pH basa usus serangga, diaktifkan oleh protease usus, lalu melisiskan membran sel epitel saluran pencernaan hama.',
      },
      {
        key: 'B',
        text: 'Protein Cry memblokir saluran napas spirakel serangga sehingga hama mati lemas dalam hitungan detik.',
      },
      {
        key: 'C',
        text: 'Bakteri Bt menghasilkan gas metana di daun yang membakar antena dan mata faset serangga.',
      },
      {
        key: 'D',
        text: 'Protein Bt menghentikan replikasi DNA mitokondria tanaman inang sehingga daun tidak lagi mengandung glukosa.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'Protein kristal Cry Bt bersifat sangat spesifik dan aman bagi vertebrata (karena lambung mamalia asam). Di usus tengah serangga yang bersuasana basa (alkali), kristal Cry terurai menjadi pro-toksin aktif yang mengikat reseptor khusus pada membran mikrovili sel epitel usus, membentuk pori/lubang litik hingga usus bocor dan hama mati.',
  },
  {
    id: 8,
    topic: 'Aliran Energi & Termodinamika Ekosistem',
    curriculumLevel: 'SMA Kelas X - Piramida Ekologi & Hukum 10%',
    question:
      'Berdasarkan Hukum 10% Lindeman tentang efisiensi transfer energi antar tingkat trofik, jika produsen kebun (tanaman sayur) mengikat 10.000 kkal energi kimia, berapakah perkiraan energi yang dapat dimanfaatkan oleh konsumen sekunder (burung pemangsa belalang)?',
    options: [
      {
        key: 'A',
        text: '1.000 kkal',
      },
      {
        key: 'B',
        text: '100 kkal',
      },
      {
        key: 'C',
        text: '10 kkal',
      },
      {
        key: 'D',
        text: '5.000 kkal',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Rata-rata hanya sekitar 10% energi dari satu tingkat trofik yang berhasil ditransfer ke tingkat trofik berikutnya (sisanya hilang sebagai panas metabolisme, respirasi, dan biomassa tak tercerna). Produsen: 10.000 kkal -> Konsumen Primer (Belalang): 1.000 kkal -> Konsumen Sekunder (Burung): 100 kkal.',
  },
  {
    id: 9,
    topic: 'Fisiologi Fotosintesis & Adaptasi Ekologis',
    curriculumLevel: 'SMA Kelas XII - Jalur Fiksasi Karbon C3, C4, dan CAM',
    question:
      'Tanaman jagung (Zea mays) termasuk golongan tumbuhan C4 yang sangat produktif di iklim tropis cerah. Keunggulan anatomi dan biokimia apa yang membuat tanaman C4 lebih hemat air dan minim fotorespirasi dibanding tumbuhan C3?',
    options: [
      {
        key: 'A',
        text: 'Memiliki anatomi Kranz dengan pemisahan spasial: fiksasi awal CO₂ oleh enzim PEP karboksilase di sel mesofil, lalu siklus Calvin terjadi di sel seludang pembuluh.',
      },
      {
        key: 'B',
        text: 'Stomata tanaman C4 hanya terbuka pada tengah malam dan tertutup rapat sepanjang siang hari.',
      },
      {
        key: 'C',
        text: 'Tanaman C4 tidak membutuhkan enzim Rubisco sama sekali dalam sintesis glukosa.',
      },
      {
        key: 'D',
        text: 'Sel mesofil tanaman C4 mampu mengubah molekul air menjadi glukosa tanpa bantuan foton cahaya matahari.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'Tanaman C4 memiliki struktur anatomi Kranz. Enzim PEP karboksilase di sel mesofil memiliki afinitas sangat tinggi terhadap CO₂ (tanpa mengikat O₂). Karbon dipompa ke sel seludang pembuluh (bundle sheath) dalam bentuk malat, menjaga konsentrasi CO₂ lokal tetap tinggi bagi Rubisco dan menekan laju fotorespirasi yang merugikan.',
  },
  {
    id: 10,
    topic: 'Dinamika Perairan & Eutrofikasi Pertanian',
    curriculumLevel: 'SMA Kelas X & XI - Pencemaran Perairan & Kualitas Air',
    question:
      'Penggunaan pupuk nitrogen (urea) dan fosfat kimiawi berlebih di lahan pertanian sering kali tercuci aliran air hujan menuju sungai dan empang, memicu fenomena eutrofikasi. Mengapa ledakan alga (algal bloom) pada akhirnya menyebabkan kematian massal ikan di perairan?',
    options: [
      {
        key: 'A',
        text: 'Saat alga mati massal, bakteri dekomposer aerob mengonsumsi oksigen terlarut (DO) air secara drastis untuk proses pembusukan sehingga memicu kondisi anoksia.',
      },
      {
        key: 'B',
        text: 'Alga hijau menyerap seluruh molekul hidrogen dari air sungai sehingga air berubah menjadi gas hidrogen murni.',
      },
      {
        key: 'C',
        text: 'Ikan memakan terlalu banyak selulosa alga sehingga organ lambung ikan mengalami mutasi genetik.',
      },
      {
        key: 'D',
        text: 'Alga meningkatkan kadar garam (salinitas) air tawar hingga mendekati kadar air laut mati.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'Limpasan hara nitrat dan fosfat menyebabkan peledakan populasi fitoplankton/alga. Ketika populasi alga mencapai batas hidup dan mati serentak, bakteri pengurai (dekomposer aerob) melonjak jumlahnya dan menghabiskan oksigen terlarut (Dissolved Oxygen / DO) di air untuk respirasi, menyebabkan kondisi hipoksia/anoksia fatal bagi ikan.',
  },
];

interface SmaQuizModalProps {
  isOpen: boolean;
  questionIndex: number;
  onAnswer: (isCorrect: boolean, rewardPoints: number) => void;
  onClose: () => void;
}

export const SmaQuizModal: React.FC<SmaQuizModalProps> = ({
  isOpen,
  questionIndex,
  onAnswer,
  onClose,
}) => {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentQ = SMA_QUESTIONS[questionIndex % SMA_QUESTIONS.length];

  const handleSelectOption = (key: string) => {
    if (isAnswered) return;
    setSelectedKey(key);
    setIsAnswered(true);
  };

  const isCorrect = selectedKey === currentQ.correctAnswer;

  const handleContinue = () => {
    onAnswer(isCorrect, isCorrect ? 100 : 25);
    setSelectedKey(null);
    setIsAnswered(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border-2 border-emerald-500/50 rounded-2xl shadow-2xl shadow-emerald-950/60 overflow-hidden flex flex-col text-slate-100">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-700 to-emerald-900 px-6 py-4 flex items-center justify-between border-b border-emerald-500/30">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-950/60 rounded-xl border border-emerald-400/40 text-emerald-300">
              <Leaf className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  Tantangan Kebun Sains SMA
                </span>
                <span className="text-xs text-emerald-200/80">3 Hama Disingkirkan!</span>
              </div>
              <h2 className="text-lg font-extrabold text-white mt-0.5">{currentQ.topic}</h2>
            </div>
          </div>
          <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 bg-black/30 rounded-lg text-xs font-mono text-emerald-300 border border-emerald-500/20">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>{currentQ.curriculumLevel.split('-')[0]}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Question Box */}
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 shadow-inner">
            <div className="flex items-start space-x-3">
              <HelpCircle className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
              <p className="text-slate-100 text-sm sm:text-base leading-relaxed font-medium">
                {currentQ.question}
              </p>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQ.options.map((opt) => {
              const isSelected = selectedKey === opt.key;
              const isThisCorrect = opt.key === currentQ.correctAnswer;

              let btnStyle =
                'bg-slate-800/70 border-slate-700 hover:border-emerald-400 hover:bg-slate-800 text-slate-200';

              if (isAnswered) {
                if (isThisCorrect) {
                  btnStyle =
                    'bg-emerald-900/60 border-emerald-400 text-emerald-100 ring-2 ring-emerald-500/50';
                } else if (isSelected && !isThisCorrect) {
                  btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-200 ring-2 ring-rose-500/50';
                } else {
                  btnStyle = 'bg-slate-800/40 border-slate-700/40 text-slate-400 opacity-60';
                }
              }

              return (
                <button
                  key={opt.key}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(opt.key)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start space-x-3 ${btnStyle} cursor-pointer disabled:cursor-default`}
                >
                  <span
                    className={`font-bold font-mono px-2 py-0.5 rounded-md text-xs mt-0.5 shrink-0 ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {opt.key}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed">{opt.text}</span>
                  {isAnswered && isThisCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 ml-auto shrink-0" />
                  )}
                  {isAnswered && isSelected && !isThisCorrect && (
                    <XCircle className="w-5 h-5 text-rose-400 ml-auto shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Box when answered */}
          {isAnswered && (
            <div
              className={`p-4 rounded-xl border animate-in fade-in duration-300 ${
                isCorrect
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/50 border-amber-500/40 text-amber-200'
              }`}
            >
              <div className="flex items-center space-x-2 font-bold mb-1.5">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="text-emerald-300">
                      Jawaban Tepat! (+100 Poin Ekologi & Rp 25.000)
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-amber-400" />
                    <span className="text-amber-300">
                      Kurang Tepat, Jawaban Benar: {currentQ.correctAnswer} (+25 Poin)
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed pl-7">
                {currentQ.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-400 flex items-center space-x-1">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Jaga ekosistem kebun dari hama dengan metode ramah lingkungan!</span>
          </div>
          {isAnswered ? (
            <button
              onClick={handleContinue}
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-700/40 transition-transform active:scale-95 cursor-pointer flex items-center space-x-2"
            >
              <Award className="w-4 h-4" />
              <span>Lanjutkan Merawat Kebun</span>
            </button>
          ) : (
            <span className="text-xs text-slate-500 italic">Pilih satu jawaban yang paling tepat</span>
          )}
        </div>
      </div>
    </div>
  );
};
