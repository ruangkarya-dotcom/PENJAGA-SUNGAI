import React, { useState, useEffect } from 'react';
import { NATURE_QUIZ_QUESTIONS } from '../game/constants';
import { sound } from '../game/soundSystem';
import { User, GraduationCap, Play, AlertCircle, ArrowRight, RotateCcw, Trophy, CheckCircle2, XCircle } from 'lucide-react';

interface NatureQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteQuiz: (
    score: number,
    grade: 'A+' | 'A' | 'B' | 'C' | 'D',
    studentName: string,
    studentClass: string
  ) => void;
  onOpenLeaderboard: () => void;
}

export const NatureQuizModal: React.FC<NatureQuizModalProps> = ({
  isOpen,
  onClose,
  onCompleteQuiz,
  onOpenLeaderboard,
}) => {
  // Step state: 'register' (input nama & kelas) -> 'answering' -> 'completed'
  const [quizStep, setQuizStep] = useState<'register' | 'answering' | 'completed'>('register');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [nameError, setNameError] = useState('');
  const [classError, setClassError] = useState('');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedKey, setSelectedKey] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [, setUserAnswers] = useState<Record<number, { selected: string; correct: boolean }>>({});

  // Reset to registration form whenever modal opens freshly
  useEffect(() => {
    if (isOpen) {
      setQuizStep('register');
      setCurrentIdx(0);
      setSelectedKey(null);
      setIsAnswerRevealed(false);
      setScore(0);
      setUserAnswers({});
      setNameError('');
      setClassError('');

      // Load saved student identity from previous sessions if available
      try {
        const savedName = localStorage.getItem('penjaga_sungai_student_name') || '';
        const savedClass = localStorage.getItem('penjaga_sungai_student_class') || '';
        if (savedName) setStudentName(savedName);
        if (savedClass) setStudentClass(savedClass);
      } catch (err) {}
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentQ = NATURE_QUIZ_QUESTIONS[currentIdx];
  const totalQuestions = NATURE_QUIZ_QUESTIONS.length;

  const commonClassPresets = ['7A', '7B', '8A', '8B', '9A', '9B', '10 IPA', '11 IPA', '12 IPA'];

  const handleStartAnswering = () => {
    let hasError = false;
    if (!studentName.trim()) {
      setNameError('Nama lengkap wajib diisi!');
      hasError = true;
    } else {
      setNameError('');
    }

    if (!studentClass.trim()) {
      setClassError('Kelas wajib diisi!');
      hasError = true;
    } else {
      setClassError('');
    }

    if (hasError) {
      sound.playEerieSpooky();
      return;
    }

    // Save identity for convenience
    try {
      localStorage.setItem('penjaga_sungai_student_name', studentName.trim());
      localStorage.setItem('penjaga_sungai_student_class', studentClass.trim());
    } catch (err) {}

    sound.playReward();
    setCurrentIdx(0);
    setSelectedKey(null);
    setIsAnswerRevealed(false);
    setScore(0);
    setUserAnswers({});
    setQuizStep('answering');
  };

  const handleSelectOption = (key: 'A' | 'B' | 'C' | 'D') => {
    if (isAnswerRevealed) return;
    setSelectedKey(key);
    sound.playDialogBlip('sal');
  };

  const handleConfirmAnswer = () => {
    if (!selectedKey || isAnswerRevealed) return;

    const isCorrect = selectedKey === currentQ.correctKey;
    if (isCorrect) {
      sound.playReward();
      setScore((prev) => prev + 10);
    } else {
      sound.playEerieSpooky();
    }

    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.id]: { selected: selectedKey, correct: isCorrect },
    }));

    setIsAnswerRevealed(true);
  };

  const handleNextQuestion = () => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedKey(null);
      setIsAnswerRevealed(false);
    } else {
      // Quiz Finished!
      const finalScore = score;
      let grade: 'A+' | 'A' | 'B' | 'C' | 'D' = 'D';
      if (finalScore === 100) grade = 'A+';
      else if (finalScore >= 80) grade = 'A';
      else if (finalScore >= 70) grade = 'B';
      else if (finalScore >= 50) grade = 'C';
      else grade = 'D';

      sound.playFanfare();
      setQuizStep('completed');
      onCompleteQuiz(finalScore, grade, studentName.trim() || 'Sal', studentClass.trim() || 'Umum');
    }
  };

  const handleRestartQuiz = () => {
    // Every time the player restarts the quiz, return to the Registration step to confirm/update name and class!
    setQuizStep('register');
    setCurrentIdx(0);
    setSelectedKey(null);
    setIsAnswerRevealed(false);
    setScore(0);
    setUserAnswers({});
  };

  const getGrade = (finalScore: number): 'A+' | 'A' | 'B' | 'C' | 'D' => {
    if (finalScore === 100) return 'A+';
    if (finalScore >= 80) return 'A';
    if (finalScore >= 70) return 'B';
    if (finalScore >= 50) return 'C';
    return 'D';
  };

  const grade = getGrade(score);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn select-none font-sans">
      <div className="relative w-full max-w-2xl bg-slate-900 border-2 border-teal-500/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Anindya */}
        <div className="p-4 sm:p-5 border-b border-teal-700/40 bg-teal-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-teal-700 border-2 border-amber-300 flex items-center justify-center shadow-lg text-2xl sm:text-3xl shrink-0">
              👩‍🔬
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-amber-300 tracking-wide">
                  Anindya
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-800 text-teal-200 border border-teal-400/40">
                  Penguji Pengetahuan Alam
                </span>
              </div>
              <p className="text-xs sm:text-sm text-teal-100/90 font-medium">
                Kuis Konservasi Alam & Ekosistem Sungai (10 Soal Pilihan Ganda)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-rose-900 text-slate-300 hover:text-rose-200 border border-slate-700 flex items-center justify-center font-bold text-lg transition-colors cursor-pointer"
            title="Tutup Kuis"
          >
            ✕
          </button>
        </div>

        {/* STEP 1: REGISTRATION / INPUT IDENTITAS NAMA & KELAS */}
        {quizStep === 'register' && (
          <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-5 animate-fadeIn">
            <div className="border-b border-slate-800 pb-3">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-400">
                TAHAP PENDAFTARAN PESERTA
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                Masukkan Identitas Peserta
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Harap masukkan <strong className="text-amber-300">Nama</strong> dan <strong className="text-amber-300">Kelas</strong> kamu sebelum memulai pengerjaan soal. Identitas ini akan tercetak pada transkrip nilai dan papan peringkat desa.
              </p>
            </div>

            {/* Input Form Fields */}
            <div className="space-y-4">
              {/* Field 1: Nama Lengkap */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-teal-300 mb-1.5 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-teal-400" />
                  <span>Nama Lengkap / Nama Panggilan:</span>
                  <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Contoh: Budi Santoso / Sal"
                  maxLength={35}
                  className={`w-full px-4 py-3 rounded-xl bg-slate-800 border text-white font-medium placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400 transition-all ${
                    nameError ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-700 focus:border-teal-400'
                  }`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleStartAnswering();
                  }}
                />
                {nameError && (
                  <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{nameError}</span>
                  </p>
                )}
              </div>

              {/* Field 2: Kelas */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-teal-300 mb-1.5 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-teal-400" />
                  <span>Kelas / Rombel / Tingkat:</span>
                  <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={studentClass}
                  onChange={(e) => {
                    setStudentClass(e.target.value);
                    if (classError) setClassError('');
                  }}
                  placeholder="Contoh: 7A, 8B, 9C, atau 10 IPA 1"
                  maxLength={25}
                  className={`w-full px-4 py-3 rounded-xl bg-slate-800 border text-white font-medium placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400 transition-all ${
                    classError ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-700 focus:border-teal-400'
                  }`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleStartAnswering();
                  }}
                />
                {classError && (
                  <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{classError}</span>
                  </p>
                )}

                {/* Quick Class Selection Chips */}
                <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-slate-400 mr-1">Pilihan Cepat:</span>
                  {commonClassPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setStudentClass(preset);
                        if (classError) setClassError('');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all border ${
                        studentClass === preset
                          ? 'bg-teal-600 text-white border-teal-400'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Briefing Box */}
            <div className="p-4 rounded-2xl bg-slate-800/80 border border-teal-700/40 text-xs text-slate-200 space-y-2">
              <div className="font-bold text-amber-300 flex items-center gap-1.5 text-sm">
                <span>📋 Ketentuan Ujian:</span>
              </div>
              <ul className="space-y-1 text-slate-300 pl-2">
                <li>• Kuis terdiri dari <strong>10 soal pilihan ganda</strong> (A, B, C, D).</li>
                <li>• Setiap jawaban benar bernilai <strong>10 Poin</strong> (Skor Maksimal: 100 Poin).</li>
                <li>• Bonus upah tunai dari Dinas Lingkungan Desa: <strong>Rp 500 per poin</strong>.</li>
                <li>• Hasil kuis akan langsung dicatat ke <strong>Papan Peringkat Desa</strong>.</li>
              </ul>
            </div>

            {/* Start Button */}
            <button
              onClick={handleStartAnswering}
              className="w-full py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-500 active:bg-teal-700 text-white font-black text-sm sm:text-base tracking-wider font-game shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all border border-teal-400/50"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>MULAI KERJAKAN KUIS</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* STEP 2: ANSWERING QUESTIONS */}
        {quizStep === 'answering' && (
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 animate-fadeIn">
            {/* Identity & Progress Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800/80 p-3 rounded-2xl border border-teal-800/50">
              <div className="flex items-center gap-2 text-xs">
                <span className="w-6 h-6 rounded-lg bg-teal-800 text-white flex items-center justify-center text-xs font-bold">
                  👤
                </span>
                <span className="font-bold text-white">{studentName}</span>
                <span className="px-2 py-0.5 rounded-full bg-teal-900 text-teal-300 border border-teal-600/40 text-[11px] font-mono font-bold">
                  Kelas {studentClass}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs sm:text-sm font-mono font-bold">
                <span className="text-teal-300">
                  Soal {currentIdx + 1}/{totalQuestions}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-900 text-emerald-300 border border-emerald-500/40">
                  Nilai: {score} Poin
                </span>
              </div>
            </div>

            {/* Progress indicator */}
            <div className="bg-slate-800 rounded-full h-2.5 overflow-hidden border border-teal-800">
              <div
                className="bg-teal-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / totalQuestions) * 100}%` }}
              />
            </div>

            {/* Question Box */}
            <div className="bg-slate-800 border-2 border-teal-600/40 rounded-2xl p-4 sm:p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-teal-400 mb-1.5 flex items-center gap-1.5">
                <span>🌱</span>
                <span>Pertanyaan #{currentIdx + 1}</span>
              </div>
              <p className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
                {currentQ.question}
              </p>
            </div>

            {/* Options A, B, C, D */}
            <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
              {currentQ.options.map((opt) => {
                const isSelected = selectedKey === opt.key;
                const isCorrectOption = opt.key === currentQ.correctKey;

                let btnStyle =
                  'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200';
                let badgeStyle = 'bg-slate-700 text-slate-300 border-slate-600';

                if (isAnswerRevealed) {
                  if (isCorrectOption) {
                    btnStyle =
                      'bg-emerald-950 border-emerald-400 text-emerald-100 ring-2 ring-emerald-400/40';
                    badgeStyle = 'bg-emerald-500 text-slate-950 font-black border-emerald-300';
                  } else if (isSelected && !isCorrectOption) {
                    btnStyle = 'bg-rose-950 border-rose-500 text-rose-100';
                    badgeStyle = 'bg-rose-600 text-white border-rose-400';
                  } else {
                    btnStyle = 'bg-slate-900/60 border-slate-800 text-slate-500 opacity-50';
                    badgeStyle = 'bg-slate-800 text-slate-500 border-slate-700';
                  }
                } else if (isSelected) {
                  btnStyle =
                    'bg-teal-950 border-amber-400 text-amber-200 ring-2 ring-amber-400/50';
                  badgeStyle = 'bg-amber-400 text-slate-950 font-black border-amber-300';
                }

                return (
                  <button
                    key={opt.key}
                    onClick={() => handleSelectOption(opt.key)}
                    disabled={isAnswerRevealed}
                    className={`w-full text-left p-3 sm:p-4 rounded-xl border flex items-center gap-3 sm:gap-4 transition-all duration-200 cursor-pointer ${btnStyle}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm border shrink-0 ${badgeStyle}`}
                    >
                      {opt.key}
                    </span>
                    <span className="text-xs sm:text-sm font-medium flex-1 leading-snug">
                      {opt.text}
                    </span>
                    {isAnswerRevealed && isCorrectOption && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    {isAnswerRevealed && isSelected && !isCorrectOption && (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation Dialogue from Anindya when revealed */}
            {isAnswerRevealed && (
              <div
                className={`p-3.5 sm:p-4 rounded-2xl border flex items-start gap-3 animate-fadeIn ${
                  selectedKey === currentQ.correctKey
                    ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200'
                    : 'bg-amber-950/90 border-amber-500/60 text-amber-200'
                }`}
              >
                <span className="text-2xl shrink-0">
                  {selectedKey === currentQ.correctKey ? '🎉' : '💡'}
                </span>
                <div className="text-xs sm:text-sm">
                  <span className="font-bold block mb-0.5">
                    {selectedKey === currentQ.correctKey
                      ? 'Tepat Sekali!'
                      : `Jawaban yang benar adalah (${currentQ.correctKey})`}
                  </span>
                  <p className="text-slate-300 font-normal leading-relaxed">
                    {currentQ.explanation}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: RESULT / TRANSKRIP SCREEN */}
        {quizStep === 'completed' && (
          <div className="p-5 sm:p-8 overflow-y-auto flex-1 flex flex-col items-center text-center space-y-6 animate-fadeIn">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-teal-600 flex items-center justify-center text-5xl border-4 border-amber-300">
                {score >= 80 ? '🏆' : score >= 60 ? '📜' : '🌱'}
              </div>
              <span className="absolute -bottom-2 -right-2 px-3 py-1 rounded-full text-xs font-black bg-emerald-700 text-white border-2 border-emerald-300 shadow">
                Predikat {grade}
              </span>
            </div>

            <div>
              <h3 className="text-2xl sm:text-3xl font-black text-amber-300">
                Transkrip Nilai Kuis Alam
              </h3>
              <p className="text-sm text-teal-200 mt-1.5 flex items-center justify-center gap-2">
                <span>Peserta:</span>
                <strong className="text-white bg-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-700">
                  {studentName}
                </strong>
                <span>•</span>
                <span className="text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-lg border border-amber-600/40 font-mono font-bold">
                  Kelas {studentClass}
                </span>
              </p>
            </div>

            {/* Score & Evaluation Card */}
            <div className="w-full max-w-md bg-slate-850 border border-teal-600/50 rounded-2xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-around border-b border-slate-700 pb-4">
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase">Nilai Akhir</div>
                  <div className="text-3xl sm:text-4xl font-black text-emerald-400">
                    {score}<span className="text-lg text-slate-400">/100</span>
                  </div>
                </div>
                <div className="w-px h-10 bg-slate-700" />
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase">Predikat</div>
                  <div className="text-3xl sm:text-4xl font-black text-amber-300">
                    {grade}
                  </div>
                </div>
              </div>

              {/* Anindya's Feedback Message */}
              <div className="text-left bg-slate-900 p-3.5 rounded-xl border border-teal-800/40 text-xs sm:text-sm text-teal-100 leading-relaxed">
                <span className="font-bold text-amber-300 block mb-1">
                  🌿 Catatan Penguji Anindya:
                </span>
                {score === 100
                  ? `Luar biasa sempurna, ${studentName}! Pengetahuanmu tentang ekosistem air dan konservasi sungai sungguh setara peneliti ahli. Nilaimu langsung dicatat ke puncak Papan Peringkat Desa Sukamaju!`
                  : score >= 80
                  ? `Sangat memuaskan, ${studentName} dari kelas ${studentClass}! Kamu menguasai wawasan alam dengan sangat baik dan siap menjadi pelopor kelestarian lingkungan di Desa Sukamaju!`
                  : score >= 60
                  ? `Bagus sekali, ${studentName}! Pemahaman dasarmu tentang lingkungan cukup baik, teruslah belajar dan menjaga kebersihan sungai desa!`
                  : `Tetap semangat, ${studentName}! Konservasi alam adalah proses belajar bersama. Pelajari kembali materi dan ikuti kuis ini kembali kapan saja!`}
              </div>
            </div>

            {/* Actions in Result Screen */}
            <div className="flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
              <button
                onClick={onOpenLeaderboard}
                className="flex-1 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Trophy className="w-4 h-4" />
                <span>Lihat Papan Peringkat</span>
              </button>

              <button
                onClick={handleRestartQuiz}
                className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-200 border border-teal-700 font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ulangi Kuis</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer Navigation (Only during answering) */}
        {quizStep === 'answering' && (
          <div className="p-4 border-t border-teal-800/40 bg-slate-900 flex items-center justify-between">
            <button
              onClick={onOpenLeaderboard}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-amber-400/40 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Papan Peringkat</span>
            </button>

            {!isAnswerRevealed ? (
              <button
                onClick={handleConfirmAnswer}
                disabled={!selectedKey}
                className={`px-6 py-2.5 rounded-xl font-black text-sm transition-all cursor-pointer flex items-center gap-2 ${
                  selectedKey
                    ? 'bg-teal-600 hover:bg-teal-500 text-white shadow-lg'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                <span>Kunci Jawaban</span>
                <span>➔</span>
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-lg flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>{currentIdx < totalQuestions - 1 ? 'Soal Berikutnya' : 'Lihat Hasil Akhir'}</span>
                <span>➔</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
