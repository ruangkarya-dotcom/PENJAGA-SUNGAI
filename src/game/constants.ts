import { RodConfig, FishSpecies, DayMission, FlowerItem, CharacterId, CharacterAffinity } from '../types/game';

export const ROD_CONFIGS: Record<string, RodConfig> = {
  low: {
    id: 'low',
    name: 'Pancing Ranting Bambu',
    luckBonus: 0.05, // 5%
    minWeight: 1.0,
    maxWeight: 5.0,
    color: '#8B5A2B',
    price: 0,
    description: 'Pancingan sederhana dari ranting kayu kering. Lucky 5%, target ikan 1-5 kg.',
  },
  medium: {
    id: 'medium',
    name: 'Pancing Bambu Kuning',
    luckBonus: 0.15, // 15%
    minWeight: 3.0,
    maxWeight: 10.0,
    color: '#D4AF37',
    price: 75000,
    description: 'Bambu pilihan dengan senar nilon kuat. Lucky 15%, target ikan 3-10 kg.',
  },
  high: {
    id: 'high',
    name: 'Pancing Fiber Pro Karbon',
    luckBonus: 0.35, // 35%
    minWeight: 5.0,
    maxWeight: 25.0,
    color: '#2563EB',
    price: 180000,
    description: 'Joran karbon dengan reel putar presisi. Lucky 35%, target ikan 5-25 kg.',
  },
  legendary: {
    id: 'legendary',
    name: 'Pancing Emas Legenda Sultan',
    luckBonus: 0.60, // 60%
    minWeight: 10.0,
    maxWeight: 50.0,
    color: '#F59E0B',
    price: 450000,
    description: 'Joran bertatahkan emas murni legenda empang. Lucky 60%, target ikan 10-50 kg!',
  },
};

export const FISH_SPECIES: FishSpecies[] = [
  {
    id: 'mujair',
    name: 'Ikan Mujair Empang',
    rarity: 'common',
    minWeight: 0.8,
    maxWeight: 2.2,
    basePrice: 15000,
    color: '#94A3B8',
    description: 'Ikan air tawar lincah yang gurih bila digoreng garing.',
  },
  {
    id: 'wader',
    name: 'Ikan Wader Pari',
    rarity: 'common',
    minWeight: 0.5,
    maxWeight: 1.5,
    basePrice: 12000,
    color: '#CBD5E1',
    description: 'Ikan kecil renyah favorit warga kampung.',
  },
  {
    id: 'nila_merah',
    name: 'Ikan Nila Merah',
    rarity: 'common',
    minWeight: 1.2,
    maxWeight: 3.5,
    basePrice: 22000,
    color: '#F87171',
    description: 'Ikan nila merah montok dan sisik mengkilap.',
  },
  {
    id: 'lele_babon',
    name: 'Lele Babon Kumis Emas',
    rarity: 'rare',
    minWeight: 3.5,
    maxWeight: 7.0,
    basePrice: 45000,
    color: '#334155',
    description: 'Lele raksasa bertenaga besar dengan kumis panjang.',
  },
  {
    id: 'bawal_bintang',
    name: 'Ikan Bawal Air Tawar',
    rarity: 'rare',
    minWeight: 3.0,
    maxWeight: 6.5,
    basePrice: 50000,
    color: '#64748B',
    description: 'Bentuk pipih gepeng dan tarikan joran sangat agresif!',
  },
  {
    id: 'gabus_monster',
    name: 'Gabus Raksasa Hulu',
    rarity: 'super_rare',
    minWeight: 6.0,
    maxWeight: 14.0,
    basePrice: 120000,
    color: '#047857',
    description: 'Predator empang misterius berkulit loreng gelap.',
  },
  {
    id: 'baung_mahakam',
    name: 'Ikan Baung Babon',
    rarity: 'super_rare',
    minWeight: 7.5,
    maxWeight: 18.0,
    basePrice: 140000,
    color: '#B45309',
    description: 'Ikan licin tanpa sisik dengan daging lezat berduri tajam.',
  },
  {
    id: 'dewa_mas',
    name: 'Ikan Dewa Mas Sukamaju',
    rarity: 'legendary',
    minWeight: 15.0,
    maxWeight: 35.0,
    basePrice: 350000,
    color: '#F59E0B',
    description: 'Ikan keramat penjaga mata air empang dengan sisik keemasan!',
  },
  {
    id: 'arapaima_kali',
    name: 'Arapaima Raksasa Nyasar',
    rarity: 'legendary',
    minWeight: 25.0,
    maxWeight: 48.0,
    basePrice: 500000,
    color: '#DC2626',
    description: 'Ikan purba raksasa legendaris yang sempat lepas ke perairan!',
  },
];

export const INITIAL_DAY_MISSIONS: DayMission[] = [
  {
    day: 1,
    title: 'Hari 1: Panggilan Pertama Penjaga Sungai',
    description: 'Sowan ke rumah Pak RT untuk mengambil arahan tugas, lalu bersihkan sampah di Sungai Utama.',
    salary: 120000,
    bonus: 30000,
    isCompleted: false,
    steps: [
      {
        id: 'd1_s1',
        text: 'Kunjungi Rumah Pak RT untuk menerima panggilan misi',
        target: 1,
        current: 0,
        completed: false,
      },
      {
        id: 'd1_s2',
        text: 'Bersihkan sampah di Sungai Utama',
        target: 6,
        current: 0,
        completed: false,
      },
      {
        id: 'd1_s3',
        text: 'Setor sampah ke TPS Pos Jaga Sungai & lapor ke Pak RT',
        target: 1,
        current: 0,
        completed: false,
      },
    ],
  },
  {
    day: 2,
    title: 'Hari 2: Ancaman Invasi Ikan Sapu-Sapu',
    description: 'Ikan sapu-sapu merusak tebing sungai dan memangsa telur ikan lokal. Basmi hama sungai dan jelajahi jalan menuju empang!',
    salary: 150000,
    bonus: 50000,
    isCompleted: false,
    steps: [
      {
        id: 'd2_s1',
        text: 'Temui Pak RT untuk arahan penanganan hama sungai',
        target: 1,
        current: 0,
        completed: false,
      },
      {
        id: 'd2_s2',
        text: 'Tangkap 3 Ikan Sapu-Sapu di sungai dengan Jaring Khusus',
        target: 3,
        current: 0,
        completed: false,
      },
      {
        id: 'd2_s3',
        text: 'Jelajahi jalan tanah pepohonan rimbun ke Empang & sapa Bas',
        target: 1,
        current: 0,
        completed: false,
      },
    ],
  },
  {
    day: 3,
    title: 'Hari 3: Ikan Segar Sungai Desa',
    description: 'Pak RT mengizinkan Sal rehat sejenak sambil berpatroli dan memancing ikan segar di aliran sungai desa.',
    salary: 170000,
    bonus: 60000,
    isCompleted: false,
    steps: [
      {
        id: 'd3_s1',
        text: 'Bicara ke Pak RT untuk mengambil izin mancing di sungai',
        target: 1,
        current: 0,
        completed: false,
      },
      {
        id: 'd3_s2',
        text: 'Pancing minimal 3 ekor ikan di Sungai Desa',
        target: 3,
        current: 0,
        completed: false,
      },
      {
        id: 'd3_s3',
        text: 'Sapa Bas dan jelajahi tepi sungai',
        target: 1,
        current: 0,
        completed: false,
      },
    ],
  },
  {
    day: 4,
    title: 'Hari 4: Kiriman Sampah Banjir Hulu',
    description: 'Hujan deras semalam di hulu membawa tumpukan sampah plastik dan gerombolan sapu-sapu ke Sungai Cabang Pos Jaga.',
    salary: 200000,
    bonus: 80000,
    isCompleted: false,
    steps: [
      {
        id: 'd4_s1',
        text: 'Terima instruksi darurat dari Pak RT',
        target: 1,
        current: 0,
        completed: false,
      },
      {
        id: 'd4_s2',
        text: 'Bersihkan 8 sampah di aliran Sungai Cabang Pos Jaga',
        target: 8,
        current: 0,
        completed: false,
      },
      {
        id: 'd4_s3',
        text: 'Basmi 4 gerombolan Ikan Sapu-Sapu liar di sungai',
        target: 4,
        current: 0,
        completed: false,
      },
    ],
  },
  {
    day: 5,
    title: 'Hari 5: Puncak Desa Berseri & Legenda Sungai',
    description: 'Hari penilaian Desa Berseri! Tuntaskan pembersihan akbar dan taklukkan Ikan Langka di Sungai Desa!',
    salary: 300000,
    bonus: 150000,
    isCompleted: false,
    steps: [
      {
        id: 'd5_s1',
        text: 'Sowan ke Pak RT untuk persiapan Hari Jadi Desa Berseri',
        target: 1,
        current: 0,
        completed: false,
      },
      {
        id: 'd5_s2',
        text: 'Bersihkan seluruh sisa sampah di sungai (5 titik)',
        target: 5,
        current: 0,
        completed: false,
      },
      {
        id: 'd5_s3',
        text: 'Pancing Ikan Langka / Super Rare di Sungai Desa & rayakan dengan Pak RT',
        target: 1,
        current: 0,
        completed: false,
      },
    ],
  },
];

// Landmark key coordinates in 3D world space
export const WORLD_LOCATIONS = {
  RUMAH_SAL: { x: 0, z: -12, name: 'Rumah Sal' },
  DEPAN_RUMAH_SAL: { x: 0, z: -5.5, name: 'Depan Rumah Sal' },
  RUMAH_PAK_RT: { x: 28, z: -10, name: 'Rumah Pak RT' },
  PAPAN_PENGUMUMAN_ALAM: { x: 14, z: -12, name: 'Papan Pengumuman Isu Alam' },
  POS_JAGA: { x: -33, z: 16, name: 'Pusat Daur Ulang (Recycling Center)' },
  SUNGAI_UTAMA: { x: 0, z: 25, name: 'Sungai Utama' },
  SUNGAI_CABANG: { x: 0, z: 25, name: 'Sungai Utama' },
  DIRT_ROAD_START: { x: 22, z: 32, name: 'Jalan Tanah Empang' },
  KUNTI_FOREST: { x: 36, z: 46, name: 'Pepohonan Rimbun (Misteri Malam)' },
  EMPANG_DOCK: { x: 22.0, z: 62.0, name: 'Dermaga Pinggir Empang' },
  EMPANG_SIGN: { x: 19.0, z: 58.5, name: 'Papan Petuah Empang' },
  WARUNG_BU_TEJO: { x: -14, z: -8, name: 'Warung Bu Tejo' },
  POS_RONDA: { x: 12, z: 10, name: 'Pos Ronda / Kamling' },
  TAMAN_SENJA: { x: 58.5, z: 0, name: 'Taman Saja' },
  MUSHOLA: { x: -48, z: 0, name: 'Mushola Al-Barokah' },
  PINTU_MUSHOLA: { x: -44, z: 0, name: 'Pintu Masuk Mushola' },
  TEMPAT_WUDHU: { x: -44.5, z: -8.8, name: 'Tempat Wudhu' },
  USTADZ: { x: -50.5, z: -1.5, name: 'Ustadz Mansur' },
  LEMARI_MUSHOLA: { x: -44.8, z: 3.5, name: 'Lemari Mushola' },
  SAJADAH_IMAM: { x: -52.5, z: 0, name: 'Sajadah Mushola' },
  POS_PENGETAHUAN: { x: -2.0, z: 12.0, name: 'Pos Pengetahuan Alam (Anindya)' },
  ANINDYA: { x: -2.0, z: 12.0, name: 'Anindya (Penguji Alam)' },
  LEADERBOARD_BOARD: { x: 3.5, z: 12.0, name: 'Papan Peringkat Tantangan Alam' },
  KEBUN_WARGA: { x: -42.0, z: 58.0, name: 'Kebun Sayur & Hama Tanaman' },
  TOKO_BUNGA: { x: 42.0, z: -12.0, name: 'Toko Bunga Mekar Asri' },
  HANA: { x: 41.5, z: -7.5, name: 'Mbak Hana (Florist)' },
};

export const EMPANG_BOUNDS = {
  minX: 5,
  maxX: 39,
  minZ: 58,
  maxZ: 94,
};

export const EMPANG_QUOTE = 'jangan lupa bersyukur apa yang kau dapat hari ini karna ituu adalah hasil kesabaran dan usahamu -admin';

// 10 Soal Kuis Tantangan Pengetahuan Alam Standar SMA (Biologi & Sains Lingkungan Berbobot)
// User Request: "untuk quiz pengetahuan alam buat pertanyaan nya lebih berbobot untuk anak sma dan untuk jawabannya di buah lebih mengocok pikiran"
export const NATURE_QUIZ_QUESTIONS = [
  {
    id: 1,
    question:
      'Pengukuran kualitas perairan sungai menunjukkan lonjakan Biochemical Oxygen Demand (BOD) dan Chemical Oxygen Demand (COD) yang signifikan, disertai penurunan drastis Dissolved Oxygen (DO). Fenomena biogeokimia manakah yang paling akurat menjelaskan korelasi antar ketiga parameter tersebut?',
    options: [
      {
        key: 'A' as const,
        text: 'Peningkatan populasi fitoplankton secara langsung mengubah oksigen bebas (O₂) menjadi gas ozon terlarut melalui fotokatalisis air.',
      },
      {
        key: 'B' as const,
        text: 'Tingginya BOD menandakan oksidasi senyawa anorganik berlangsung spontan tanpa enzimatis bakteri, menghasilkan panas yang menguapkan gas oksigen.',
      },
      {
        key: 'C' as const,
        text: 'Dekomposisi bahan organik berlebih oleh mikroba aerobik mengonsumsi oksigen terlarut melampaui laju reaerasi alami perairan, memicu kondisi hipoksia.',
      },
      {
        key: 'D' as const,
        text: 'Surfaktan detergen bereaksi eksotermik dengan ion kalsium sehingga memanaskan air dan mendesak keluar seluruh molekul gas terlarut.',
      },
    ],
    correctKey: 'C' as const,
    explanation:
      'Tingginya BOD dan COD mencerminkan beban limbah organik dan kimiawi yang melimpah. Bakteri aerobik bekerja keras mendekomposisi bahan organik tersebut sehingga menguras persediaan Oksigen Terlarut (DO) air hingga memicu defisit oksigen kritis (hipoksia/anoksia).',
  },
  {
    id: 2,
    question:
      'Senyawa polutan persisten karsinogenik seperti PCB (Polychlorinated Biphenyls) dan metilmerkuri di perairan sungai bersifat sangat lipofilik dan sulit terurai. Jika rantai trofik perairan adalah Fitoplankton → Zooplankton → Ikan Wader → Ikan Gabus (Predator Puncak), peristiwa apa yang terjadi?',
    options: [
      {
        key: 'A' as const,
        text: 'Konsentrasi toksin tertinggi selalu berada pada fitoplankton karena rasio luas permukaan membran terhadap volume sel alga yang paling besar.',
      },
      {
        key: 'B' as const,
        text: 'Toksin mengalami biomagnifikasi trofik: terakumulasi di jaringan lipid dan kadarnya meningkat berlipat ganda secara eksponensial di predator puncak.',
      },
      {
        key: 'C' as const,
        text: 'Terjadi biodilusi alami pada konsumen tingkat tinggi karena kapasitas filtrasi ginjal dan enzim sitokrom P450 hewan vertebrata yang lebih canggih.',
      },
      {
        key: 'D' as const,
        text: 'Ikan herbivora mengakumulasi toksin lebih banyak daripada karnivora karena laju respirasi dan laju makan harian herbivora jauh lebih cepat.',
      },
    ],
    correctKey: 'B' as const,
    explanation:
      'Polutan organoklorin dan logam berat metilmerkuri bersifat resisten terhadap degradasi biologis dan larut dalam lemak (lipofilik). Melalui proses Biomagnifikasi, konsentrasi toksin per gram biomassa terakumulasi berlipat ganda pada setiap tingkatan trofik hingga mencapai kadar paling mematikan pada predator puncak.',
  },
  {
    id: 3,
    question:
      'Tumbuhan mangrove (Rhizophora sp. dan Avicennia sp.) hidup di substrat lumpur muara sungai yang anaerob dan memiliki salinitas fluktuatif tinggi. Mekanisme adaptasi fisiologis dan anatomis apa yang memungkinkan kelangsungan hidupnya di habitat ekstrem tersebut?',
    options: [
      {
        key: 'A' as const,
        text: 'Menutup stomata selama 24 jam penuh dan mengganti seluruh reaksi terang-gelap fotosintesis dengan kemosintesis sulfur anaerob oleh bakteri endofit.',
      },
      {
        key: 'B' as const,
        text: 'Menyerap air laut secara pasif tanpa filtrasi kemudian mensekresikan kristal garam langsung melalui rongga lentisel kulit batang yang telah mati.',
      },
      {
        key: 'C' as const,
        text: 'Mengubah getah floem menjadi larutan asam hipotonik untuk melisiskan ion natrium klorida menjadi ion klor bebas di dalam sitoplasma sel daun.',
      },
      {
        key: 'D' as const,
        text: 'Memiliki akar napas (pneumatofor) dengan jaringan aerenkim untuk aerasi internal, serta membran akar berdaya ultrafiltrasi tinggi dan kelenjar ekskresi garam di daun.',
      },
    ],
    correctKey: 'D' as const,
    explanation:
      'Mangrove mengatasi hipoksia lumpur melalui pneumatofor berlentisel dengan ruang udara (aerenkim). Untuk mengatasi stres hiperosmotik air payau/asin, mangrove menerapkan ultrafiltrasi pada membran sel akar (eksklusi garam) serta kelenjar sekresi garam khusus pada permukaan daun (sekresi garam aktif).',
  },
  {
    id: 4,
    question:
      'Gas rumah kaca (seperti CO₂, CH₄, dan N₂O) sering kali disalahpahami sebagai "selimut penahan sinar matahari langsung". Berdasarkan hukum radiasi benda hitam dan fisika atmosfer bumi, bagaimanakah mekanisme sebenarnya gas-gas tersebut memicu pemanasan global?',
    options: [
      {
        key: 'A' as const,
        text: 'Molekul gas rumah kaca transparan terhadap radiasi surya gelombang pendek, namun menyerap kuat dan meradiasikan balik radiasi inframerah gelombang panjang yang dipancarkan permukaan bumi.',
      },
      {
        key: 'B' as const,
        text: 'Gas rumah kaca memantulkan seluruh radiasi sinar ultraviolet matahari sebelum gelombang tersebut sempat menyentuh permukaan atmosfer bumi.',
      },
      {
        key: 'C' as const,
        text: 'Terjadi pemutusan ikatan kovalen molekul gas oleh foton cahaya tampak, melepaskan energi panas eksotermik langsung ke udara troposfer.',
      },
      {
        key: 'D' as const,
        text: 'Gas rumah kaca merusak lapisan ozon stratosfer sehingga seluruh spektrum radiasi kosmik dan sinar gamma matahari memanaskan inti air samudera.',
      },
    ],
    correctKey: 'A' as const,
    explanation:
      'Permukaan bumi menyerap radiasi matahari gelombang pendek (shortwave), lalu memancarkan kembali energi tersebut dalam bentuk radiasi termal inframerah gelombang panjang (longwave). Gas rumah kaca memiliki ikatan molekul yang bervibrasi pada frekuensi inframerah, menyerap radiasi balik ini dan meradiasikannya kembali ke biosfer bumi (efek rumah kaca alami yang teramplifikasi).',
  },
  {
    id: 5,
    question:
      'Dalam studi biomonitoring perairan sungai, penemuan melimpahnya larva serangga dari ordo Ephemeroptera (mayfly), Plecoptera (stonefly), dan Trichoptera (caddisfly) — dikenal sebagai indeks taksa EPT — mengindikasikan bahwa perairan tersebut...',
    options: [
      {
        key: 'A' as const,
        text: 'Mengalami pencemaran organik berat karena larva serangga EPT membutuhkan senyawa amonia pekat sebagai sumber nutrisi pertumbuhan.',
      },
      {
        key: 'B' as const,
        text: 'Berada dalam kondisi hipoksia parah karena larva EPT memiliki pigmen pernapasan cadangan yang mampu mengikat oksigen pada tekanan mendekati nol.',
      },
      {
        key: 'C' as const,
        text: 'Berada dalam kondisi ekologis sangat baik, jernih, dan kaya oksigen terlarut, karena taksa EPT memiliki sensitivitas fisiologis amat tinggi terhadap sedimentasi dan defisit DO.',
      },
      {
        key: 'D' as const,
        text: 'Memiliki kadar logam berat yang mematikan predator puncak sehingga populasi serangga air mengalami ledakan demografis tanpa terkontrol.',
      },
    ],
    correctKey: 'C' as const,
    explanation:
      'Larva Ephemeroptera, Plecoptera, dan Trichoptera (EPT) bernapas menggunakan insang trakea halus yang sangat rentan tersumbat oleh partikel lumpur sedimentasi dan cepat mati lemas jika oksigen terlarut (DO) turun. Kehadirannya merupakan bioindikator emas air sungai yang bersih dan alami.',
  },
  {
    id: 6,
    question:
      'Spesies ikan sapu-sapu (Pterygoplichthys sp.) yang terlepas ke sungai tropis mampu mendesak populasi ikan endemik hingga terancam punah lokal. Berdasarkan Prinsip Eksklusi Kompetitif Gause (Competitive Exclusion Principle), mengapa spesies invasif ini selalu mendominasi?',
    options: [
      {
        key: 'A' as const,
        text: 'Menghasilkan racun alelopati konsentrasi tinggi dari kelenjar lendirnya yang membunuh telur dan larva ikan lain secara selektif.',
      },
      {
        key: 'B' as const,
        text: 'Memiliki tumpang tindih relung (niche overlap) yang dominan dengan ikan lokal, disertai toleransi hipoksia ekstrem, perisai sisik keras (armor), dan nir-predator alami.',
      },
      {
        key: 'C' as const,
        text: 'Mengubah strategi reproduksinya menjadi partenogenesis obligat di mana satu individu betina dapat melahirkan ratusan ribu klon tanpa perkawinan.',
      },
      {
        key: 'D' as const,
        text: 'Mensekresikan asam kuat yang mengubah pH perairan menjadi asam ekstrem sehingga seluruh flora mikroskopis musnah seketika.',
      },
    ],
    correctKey: 'B' as const,
    explanation:
      'Dua spesies dengan relung ekologi yang identik tidak dapat hidup berdampingan secara stabil tanpa diferensiasi relung. Ikan sapu-sapu mengikis perifiton dan telur ikan lain, memiliki usus bervaskular yang mampu menyerap oksigen atmosfer saat air hipoksia, serta dilindungi lempeng dermal keras tanpa predator pemangsa alami di ekosistem introduksi.',
  },
  {
    id: 7,
    question:
      'Pada daur biogeokimia nitrogen di lahan basah dan perairan sungai, senyawa amonia (NH₄⁺/NH₃) beracun dirombak secara mikrobiologis hingga terlepas kembali menjadi gas nitrogen bebas (N₂) ke atmosfer. Urutan tahapan biokimia yang tepat adalah...',
    options: [
      {
        key: 'A' as const,
        text: 'Amonifikasi oleh ragi → Asimilasi langsung oleh alga hijau → Evaporasi spontan molekul N₂ saat terkena panas terik matahari siang.',
      },
      {
        key: 'B' as const,
        text: 'Fiksasi N₂ oleh Rhizobium anaerob → Pembentukan asam amino bebas → Dekarboksilasi eksotermik menjadi gas dinitrogen monoksida.',
      },
      {
        key: 'C' as const,
        text: 'Reduksi nitrat menjadi amonia oleh mikroba kemoautotrof → Pembentukan urea cair di sedimen → Pelepasan ion nitrogen oleh alga pirang.',
      },
      {
        key: 'D' as const,
        text: 'Nitrifikasi aerob (oksidasi amonia menjadi nitrit oleh Nitrosomonas, lalu menjadi nitrat oleh Nitrobacter), dilanjutkan denitrifikasi anaerob oleh Pseudomonas menjadi gas N₂.',
      },
    ],
    correctKey: 'D' as const,
    explanation:
      'Proses pembersihan senyawa nitrogen di perairan mengandalkan Nitrifikasi (2 tahap aerobik: Amonia dioksidasi menjadi Nitrit oleh Nitrosomonas, kemudian Nitrit dioksidasi menjadi Nitrat oleh Nitrobacter), disusul Denitrifikasi pada zona sedimen anaerobik di mana bakteri seperti Pseudomonas mereduksi Nitrat menjadi gas dinitrogen (N₂) yang aman ke atmosfer.',
  },
  {
    id: 8,
    question:
      'Ekosistem sungai memiliki daya lenting (assimilative capacity / self-purification) untuk memulihkan kejernihannya dari cemaran organik ringan. Kondisi batas ambang manakah yang menyebabkan kapasitas asimilasi alami ini kolaps secara permanen?',
    options: [
      {
        key: 'A' as const,
        text: 'Beban Biochemical Oxygen Demand melampaui kapasitas pasokan oksigen kritis, menggeser dekomposisi ke jalur anaerobik obligat yang menghasilkan gas H₂S, metana, dan zona septik.',
      },
      {
        key: 'B' as const,
        text: 'Suhu air sungai turun di bawah 18°C sehingga enzim seluler seluruh bakteri pengurai membeku dan kehilangan struktur kuartener selamanya.',
      },
      {
        key: 'C' as const,
        text: 'Debit arus air sungai meningkat drastis melebihi kecepatan suara di air sehingga memecah molekul klorofil produsen menjadi uap air.',
      },
      {
        key: 'D' as const,
        text: 'Fotosintesis alga menghasilkan kadar oksigen jenuh melebihi 100% yang menyebabkan seluruh membran sel bakteri meledak karena tekanan turgor.',
      },
    ],
    correctKey: 'A' as const,
    explanation:
      'Berdasarkan kurva kelengkungan oksigen (Oxygen Sag Curve Streeter-Phelps), jika beban dekomposisi organik melebihi laju reaerasi atmosferik, titik defisit oksigen kritis tercapai (DO mendekati 0 mg/L). Perairan beralih total ke jalur dekomposisi anaerob yang menghasilkan gas beracun (H₂S, NH₃, CH₄) dan meruntuhkan jaring-jaring makanan aerobik.',
  },
  {
    id: 9,
    question:
      'Sampah plastik yang terdegradasi secara fotolitik dan mekanik menjadi partikel mikroplastik (<5 mm) menimbulkan ancaman sitologis dan trofik yang jauh lebih mematikan daripada plastik makro utuh. Mengapa demikian?',
    options: [
      {
        key: 'A' as const,
        text: 'Mikroplastik bereaksi spontan dengan garam air tawar membentuk senyawa kloroform pekat yang mengikis epitel lambung organisme.',
      },
      {
        key: 'B' as const,
        text: 'Partikel mikroplastik membelah diri secara biner di dalam peredaran darah seperti bakteri patogen sintetis.',
      },
      {
        key: 'C' as const,
        text: 'Sifat hidrofobik mikroplastik memekatkan polutan organik persisten (POPs) di permukaannya, serta ukurannya mampu translokasi menembus epitel usus menuju sistem vaskular dan organ vital.',
      },
      {
        key: 'D' as const,
        text: 'Mikroplastik menyerap seluruh mineral esensial kalsium dan magnesium di kolom air sehingga memicu kelumpuhan osifikasi kerangka tulang ikan.',
      },
    ],
    correctKey: 'C' as const,
    explanation:
      'Mikroplastik bertindak sebagai "vektor racun ganda": permukaan non-polarnya mengadsorpsi polutan beracun (seperti pestisida DDT, dioksin, dan logam berat) dari air. Selain itu, partikel mikro dan nanoplastik dapat mengalami translokasi endositik melintasi dinding usus, masuk ke peredaran darah, memicu stres oksidatif intraseluler dan translokasi trofik hingga ke manusia.',
  },
  {
    id: 10,
    question:
      'Pada badan air tergenang seperti empang dalam atau danau waduk di musim kemarau terik, terbentuk stratifikasi termal (Epilimnion hangat di atas, Hipolimnion dingin di dasar). Bahaya ekologis fatal apa yang terjadi saat terjadi fenomena turnover (pembalikan massa air dasar) mendadak akibat hujan badai dingin?',
    options: [
      {
        key: 'A' as const,
        text: 'Lapisan epilimnion yang kaya oksigen terdorong ke dasar lumpur dan memicu letusan termal spontan pada sedimen tanah liat.',
      },
      {
        key: 'B' as const,
        text: 'Massa air hipolimnion anoksik yang sarat gas tereduksi beracun (H₂S, NH₃, CH₄) teraduk serentak ke permukaan, memicu anoksia akut dan kematian massal ikan secara mendadak (fish kill).',
      },
      {
        key: 'C' as const,
        text: 'Kenaikan suhu permukaan secara adiabatik hingga titik didih yang merebus seluruh larva serangga dan benih ikan dalam sekejap.',
      },
      {
        key: 'D' as const,
        text: 'Hilangnya tegangan permukaan air dan gaya apung hidrostatis Archimedes yang mengakibatkan seluruh nekton tenggelam tanpa daya.',
      },
    ],
    correctKey: 'B' as const,
    explanation:
      'Selama musim panas terik, lapisan dasar (Hipolimnion) terisolasi tanpa sinar matahari, menjadi anoksik (tanpa oksigen), dan mengumpulkan gas-gas beracun hasil fermentasi anaerobik (H₂S dan amonia). Ketika hujan dingin mendadak mendinginkan air permukaan, terjadi pembalikan massa air (turnover/upwelling maut) yang membawa air beracun tanpa oksigen ke seluruh kolom air, menyebabkan kematian massal ikan seketika (fish kill).',
  },
];

export const INITIAL_LEADERBOARD: {
  id: string;
  name: string;
  title: string;
  score: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  date: string;
  isPlayer?: boolean;
}[] = [];

// ==========================================
// TOKO BUNGA MEKAR ASRI - KATALOG BUNGA SEGAR
// ==========================================
export const FLOWERS_CATALOG: FlowerItem[] = [
  {
    id: 'mawar',
    name: 'Bunga Mawar Merah',
    price: 15000,
    icon: '🌹',
    color: '#E11D48',
    description: 'Kelopak merah merona dengan semerbak aroma klasik yang melambangkan ketulusan dan kehangatan.',
    meaning: 'Sangat disukai oleh Senja & Bu Tejo',
    favoriteCharacters: ['senja', 'bu_tejo'],
  },
  {
    id: 'anggrek',
    name: 'Bunga Anggrek Bulan',
    price: 25000,
    icon: '🌸',
    color: '#C084FC',
    description: 'Anggrek bulan putih keunguan eksotis yang anggun, berwibawa, dan tahan lama.',
    meaning: 'Sangat disukai oleh Pak RT & Mbak Hana',
    favoriteCharacters: ['pak_rt', 'hana'],
  },
  {
    id: 'melati',
    name: 'Bunga Melati Wangi',
    price: 10000,
    icon: '🌼',
    color: '#FDE047',
    description: 'Kuncup melati putih harum semerbak lambang kesucian, kesederhanaan, dan ketenangan jiwa nusantara.',
    meaning: 'Sangat disukai oleh Ustadz Mansur & Senja',
    favoriteCharacters: ['ustadz', 'senja'],
  },
  {
    id: 'matahari',
    name: 'Bunga Matahari Ceria',
    price: 18000,
    icon: '🌻',
    color: '#FACC15',
    description: 'Bunga kuning cerah mekar merekah menghadap mentari, memancarkan aura optimisme dan keceriaan.',
    meaning: 'Sangat disukai oleh Raim & Bas',
    favoriteCharacters: ['raim', 'bas'],
  },
  {
    id: 'lavender',
    name: 'Bunga Lavender Relaksasi',
    price: 20000,
    icon: '🪻',
    color: '#A855F7',
    description: 'Tangkai ungu aromatik dengan wangi menenangkan, membantu menjernihkan pikiran dan meredakan penat.',
    meaning: 'Sangat disukai oleh Anindya & Mbak Hana',
    favoriteCharacters: ['anindya', 'hana'],
  },
];

// ==========================================
// DATA KEAKRABAN KARAKTER AWAL (AFFINITY SYSTEM)
// ==========================================
export const INITIAL_CHARACTER_AFFINITIES: Record<CharacterId, CharacterAffinity> = {
  pak_rt: {
    characterId: 'pak_rt',
    name: 'Pak RT',
    role: 'Ketua Lingkungan & Pengayom Warga',
    avatarIcon: '👴',
    avatarColor: 'bg-amber-700',
    level: 1,
    points: 15,
    favoriteFlower: 'anggrek',
    lastClaimedPerkDay: {},
  },
  bas: {
    characterId: 'bas',
    name: 'Bas',
    role: 'Sahabat Mancing & Penjaga Empang',
    avatarIcon: '🎣',
    avatarColor: 'bg-sky-600',
    level: 1,
    points: 20,
    favoriteFlower: 'matahari',
    lastClaimedPerkDay: {},
  },
  ustadz: {
    characterId: 'ustadz',
    name: 'Ustadz Mansur',
    role: 'Imam Masjid Al-Barokah',
    avatarIcon: '👳‍♂️',
    avatarColor: 'bg-emerald-700',
    level: 1,
    points: 10,
    favoriteFlower: 'melati',
    lastClaimedPerkDay: {},
  },
  bu_tejo: {
    characterId: 'bu_tejo',
    name: 'Bu Tejo',
    role: 'Pemilik Warteg Bahari',
    avatarIcon: '☕',
    avatarColor: 'bg-amber-600',
    level: 1,
    points: 15,
    favoriteFlower: 'mawar',
    lastClaimedPerkDay: {},
  },
  senja: {
    characterId: 'senja',
    name: 'Senja',
    role: 'Gadis Bunga di Taman Senja',
    avatarIcon: '🌸',
    avatarColor: 'bg-rose-500',
    level: 1,
    points: 25,
    favoriteFlower: 'mawar',
    lastClaimedPerkDay: {},
  },
  raim: {
    characterId: 'raim',
    name: 'Raim',
    role: 'Musisi Saung di Pos Ronda',
    avatarIcon: '🎸',
    avatarColor: 'bg-blue-600',
    level: 1,
    points: 15,
    favoriteFlower: 'matahari',
    lastClaimedPerkDay: {},
  },
  anindya: {
    characterId: 'anindya',
    name: 'Anindya',
    role: 'Penguji Pengetahuan Alam',
    avatarIcon: '🧪',
    avatarColor: 'bg-teal-600',
    level: 1,
    points: 20,
    favoriteFlower: 'lavender',
    lastClaimedPerkDay: {},
  },
  hana: {
    characterId: 'hana',
    name: 'Mbak Hana',
    role: 'Florist Toko Bunga Mekar Asri',
    avatarIcon: '💐',
    avatarColor: 'bg-emerald-500',
    level: 1,
    points: 30,
    favoriteFlower: 'anggrek',
    lastClaimedPerkDay: {},
  },
};

// ==========================================
// DAFTAR PERK INTERAKSI KHUSUS PER LEVEL
// ==========================================
export const CHARACTER_PERKS_INFO: Record<
  CharacterId,
  {
    level2: { title: string; desc: string; buttonLabel: string; type: 'claim_cash' | 'claim_bait' | 'buff_speed' | 'buff_blessing' | 'play_song' | 'shop_discount' | 'quiz_hint' | 'perfume' };
    level3: { title: string; desc: string; buttonLabel: string; storyTitle: string };
    level4: { title: string; desc: string; buttonLabel: string; giftName: string };
    level5: { title: string; desc: string; buttonLabel: string; titleAward: string };
  }
> = {
  pak_rt: {
    level2: {
      title: 'Tunjangan Kas Kebersihan RT',
      desc: 'Pak RT memberikan insentif kas kebersihan desa sebesar Rp 25.000 setiap hari untuk mendukung Sal.',
      buttonLabel: 'Ambil Uang Kas RT (+Rp 25.000)',
      type: 'claim_cash',
    },
    level3: {
      title: 'Sejarah Asal Mula Desa Sukamaju',
      desc: 'Pak RT menceritakan riwayat tetua desa saat pertama kali membuka lahan dan menjaga aliran sungai.',
      buttonLabel: 'Dengarkan Sejarah Desa Sukamaju',
      storyTitle: 'Catatan Emas Pak RT: Sejarah Aliran Sungai Desa',
    },
    level4: {
      title: 'Pin Lencana Kehormatan RT',
      desc: 'Penyematan Pin Kehormatan RT berbahan kuningan tembaga ke seragam dinas Sal.',
      buttonLabel: 'Terima Pin Lencana Kehormatan RT',
      giftName: 'Pin Lencana Kehormatan RT 🎖️',
    },
    level5: {
      title: 'Mandat Tokoh Panutan Lingkungan',
      desc: 'Pak RT resmi mengumumkan Sal sebagai Warga Kehormatan Teladan Desa Sukamaju.',
      buttonLabel: 'Dengarkan Deklarasi Warga Teladan',
      titleAward: 'Warga Teladan Kehormatan Desa ⭐',
    },
  },
  bas: {
    level2: {
      title: 'Umpan Udang Rawa Rahasia',
      desc: 'Bas meracik 5 butir umpan mancing beraroma udang rawa segar gratis setiap hari untuk Sal.',
      buttonLabel: 'Ambil 5 Umpan Khusus Bas',
      type: 'claim_bait',
    },
    level3: {
      title: 'Kisah Mancing Raksasa di Empang',
      desc: 'Bas membagikan pengalaman seru menaklukkan ikan purba raksasa di dermaga empang saat badai.',
      buttonLabel: 'Dengarkan Kisah Legenda Empang Bas',
      storyTitle: 'Memoar Bas: Misteri Ikan Monster Penunggu Empang',
    },
    level4: {
      title: 'Topi Nelayan Keberuntungan Bas',
      desc: 'Topi pancing legendaris milik Bas yang konon membawa hoki strike ikan langka.',
      buttonLabel: 'Terima Topi Keberuntungan Bas',
      giftName: 'Topi Nelayan Keberuntungan Bas 🧢',
    },
    level5: {
      title: 'Peta Spot Ikan Legendaris',
      desc: 'Bas membocorkan sudut pusaran empang tempat berkumpulnya Ikan Mas Super dan Ikan Emas Ratu!',
      buttonLabel: 'Pelajari Spot Ikan Legendaris',
      titleAward: 'Duo Pemancing Sejati Empang 🎣',
    },
  },
  ustadz: {
    level2: {
      title: 'Doa Berkah Rezeki Lingkungan',
      desc: 'Ustadz Mansur membacakan doa keselamatan dan keberkahan untuk ikhtiar kebersihan Sal (+20% uang daur ulang).',
      buttonLabel: 'Mohon Doa Berkah Rezeki',
      type: 'buff_blessing',
    },
    level3: {
      title: 'Hikmah Gotong Royong Masjid Al-Barokah',
      desc: 'Tausiyah sejuk mengenai indahnya persaudaraan warga saat memikul batu pertama pembangunan mushola.',
      buttonLabel: 'Simak Tausiyah Persaudaraan',
      storyTitle: 'Tausiyah Ustadz: Menjaga Sungai sebagai Amanah Illahi',
    },
    level4: {
      title: 'Tasbih Kayu Cendana Harum',
      desc: 'Untaian 99 butir tasbih kayu cendana beraroma semerbak penyejuk qolbu hadiah dari Ustadz.',
      buttonLabel: 'Terima Tasbih Kayu Cendana',
      giftName: 'Tasbih Kayu Cendana Harum 📿',
    },
    level5: {
      title: 'Ikatan Ukhuwah Sejati Fillah',
      desc: 'Ustadz menyatakan Sal sebagai saudara sejati dalam kebajikan dan penjaga kemaslahatan umat desa.',
      buttonLabel: 'Dengarkan Pesan Persaudaraan Ustadz',
      titleAward: 'Saudara Sejati Fillah Al-Barokah 🤝',
    },
  },
  bu_tejo: {
    level2: {
      title: 'Kopi Jahe Susu Stamina',
      desc: 'Bu Tejo menyeduh segelas kopi jahe susu hangat rempah nusantara yang melipatgandakan stamina Sal!',
      buttonLabel: 'Minum Kopi Jahe Hangat (Kecepatan Lari Naik!)',
      type: 'buff_speed',
    },
    level3: {
      title: 'Rahasia Bumbu Rempah Warteg',
      desc: 'Bu Tejo curhat tentang jatuh bangun membuka warung dan resep legendaris tempe orek manis pedasnya.',
      buttonLabel: 'Dengarkan Curhat Bu Tejo & Resep Rahasia',
      storyTitle: 'Catatan Bu Tejo: Resep Kehidupan & Kuliner Bahari',
    },
    level4: {
      title: 'Cangkir Enamel Vintage Bu Tejo',
      desc: 'Cangkir seng enamel loreng hijau antik kebanggaan Bu Tejo sebagai tanda sobat akrab warteg.',
      buttonLabel: 'Terima Cangkir Enamel Bu Tejo',
      giftName: 'Cangkir Enamel Vintage Bu Tejo 🍵',
    },
    level5: {
      title: 'Makan Gratis Sepuasnya di Warteg',
      desc: 'Bu Tejo memberikan kehormatan makan aneka lauk gratis sepuasnya untuk Sal kapan pun lapar!',
      buttonLabel: 'Klaim Paket Makan Kenyang Gratis',
      titleAward: 'Pelanggan Kehormatan Nomor 1 Warteg 🍛',
    },
  },
  senja: {
    level2: {
      title: 'Minyak Wangi Kelopak Mawar Senja',
      desc: 'Senja menyemprotkan sari mawar alami segar yang membuat Sal wangi semerbak saat beraktivitas.',
      buttonLabel: 'Terima Kesegaran Sari Mawar',
      type: 'perfume',
    },
    level3: {
      title: 'Kisah Senja dan Taman Bunga Impian',
      desc: 'Senja menceritakan harapannya agar desa dipenuhi bebungaan mekar yang menenangkan hati setiap pejalan.',
      buttonLabel: 'Dengarkan Impian Hati Senja',
      storyTitle: 'Rintik Cerita Senja: Bunga di Bawah Langit Sore',
    },
    level4: {
      title: 'Mahkota Rangkaian Bunga Mawar Cantik',
      desc: 'Mahkota anyaman bunga mawar dan melati cantik buatan tangan Senja khusus dipersembahkan untuk Sal.',
      buttonLabel: 'Terima Mahkota Bunga Mawar Senja',
      giftName: 'Mahkota Bunga Mawar Cantik Senja 👑',
    },
    level5: {
      title: 'Senandung Puisi Merdu Senja',
      desc: 'Senja membacakan puisi kasih penuh kelembutan yang ia tulis khusus untuk mengapresiasi Sal.',
      buttonLabel: 'Dengarkan Puisi Senandung Senja',
      titleAward: 'Sahabat Sejiwa Taman Senja 🌸',
    },
  },
  raim: {
    level2: {
      title: 'Request Petikan Gitar Akustik',
      desc: 'Raim siap memainkan petikan gitar akustik merdu untuk menemani Sal melepas lelah di pos ronda.',
      buttonLabel: 'Request Lagu Akustik Raim (Melodi Santai)',
      type: 'play_song',
    },
    level3: {
      title: 'Kisah Musisi Kelana Raim',
      desc: 'Raim bercerita tentang petualangan musiknya dari panggung kota hingga menemukan kedamaian di saung desa.',
      buttonLabel: 'Dengarkan Cerita Perjalanan Raim',
      storyTitle: 'Lirik Kehidupan Raim: Petualangan Musisi Saung',
    },
    level4: {
      title: 'Harmonika Akustik Biru Raim',
      desc: 'Harmonika saku biru kesayangan Raim diserahkan kepada Sal agar Sal bisa ikut bermain nada santai.',
      buttonLabel: 'Terima Harmonika Biru Raim',
      giftName: 'Harmonika Akustik Biru Raim 🎵',
    },
    level5: {
      title: 'Balada Sal Sang Penjaga Desa',
      desc: 'Raim menyanyikan lagu karya orisinalnya yang menceritakan kegigihan Sal menjaga keindahan desa.',
      buttonLabel: 'Dengarkan Lagu: Balada Sal',
      titleAward: 'Duet Sahabat Harmoni Musisi Saung 🎸',
    },
  },
  anindya: {
    level2: {
      title: 'Petunjuk Kuis Sains Lingkungan',
      desc: 'Anindya membeberkan konsep biologi penting mengenai perputaran oksigen dan rantai makanan sungai.',
      buttonLabel: 'Simak Petunjuk Sains Anindya',
      type: 'quiz_hint',
    },
    level3: {
      title: 'Laporan Riset Konservasi Alam',
      desc: 'Diskusi ilmiah menarik mengenai mikroorganisme pengurai limbah dan indikator kesehatan air.',
      buttonLabel: 'Pelajari Jurnal Riset Anindya',
      storyTitle: 'Riset Anindya: Analisis Biodiversitas Sungai Berseri',
    },
    level4: {
      title: 'Kaca Pembesar Peneliti Lapangan',
      desc: 'Kaca pembesar optik presisi tinggi untuk mengamati detail tekstur flora dan fauna alam.',
      buttonLabel: 'Terima Kaca Pembesar Anindya',
      giftName: 'Kaca Pembesar Peneliti Lapangan 🔍',
    },
    level5: {
      title: 'Piagam Mitra Utama Sains Lingkungan',
      desc: 'Anindya menganugerahi Sal predikat Rekan Peneliti Sains Alam Terbaik Sepanjang Masa.',
      buttonLabel: 'Terima Piagam Rekan Peneliti',
      titleAward: 'Mitra Sains Alam Terbaik Anindya 🔬',
    },
  },
  hana: {
    level2: {
      title: 'Diskon Spesial Florist 25%',
      desc: 'Mbak Hana memberikan potongan harga 25% untuk seluruh pembelian bunga segar dan tanaman di Toko Bunga.',
      buttonLabel: 'Aktifkan Diskon Florist 25%',
      type: 'shop_discount',
    },
    level3: {
      title: 'Rahasia Merawat Bunga Abadi',
      desc: 'Mbak Hana mengajarkan teknik penyiraman, pemupukan organik, dan pemotongan tangkai agar bunga awet segar.',
      buttonLabel: 'Pelajari Rahasia Merawat Bunga',
      storyTitle: 'Buku Rahasia Florist: Seni Merawat Bunga Mekar Abadi',
    },
    level4: {
      title: 'Gunting Pruning Emas Florist',
      desc: 'Gunting pemangkas dahan bersepuh emas antik yang memancarkan pesona keanggunan florist sejati.',
      buttonLabel: 'Terima Gunting Pruning Emas',
      giftName: 'Gunting Pruning Emas Florist ✂️',
    },
    level5: {
      title: 'Buket Bunga Langka Nirwana Kasih',
      desc: 'Mbak Hana merangkai buket bunga langka beraroma surgawi yang melambangkan jalinan persahabatan abadi.',
      buttonLabel: 'Terima Buket Bunga Nirwana Kasih',
      titleAward: 'Sahabat Jiwa Florist Mekar Asri 💐',
    },
  },
};

