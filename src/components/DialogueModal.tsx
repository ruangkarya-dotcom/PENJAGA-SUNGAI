import React, { useState, useEffect, useRef } from 'react';
import { sound } from '../game/soundSystem';

export interface DialogueLine {
  speaker: 'sal' | 'pak_rt' | 'bas' | 'bu_tejo' | 'kunti' | 'system' | 'senja' | 'ustadz' | 'raim' | 'anindya' | 'warga';
  speakerName: string;
  avatarColor: string;
  avatarIcon: string;
  text: string;
  onFinish?: () => void;
}

interface DialogueModalProps {
  dialogues: DialogueLine[];
  onComplete: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({ dialogues, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const typingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentLine = dialogues[currentIndex];

  useEffect(() => {
    if (!currentLine) return;

    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }

    setDisplayedText('');
    setIsTyping(true);
    let charIndex = 0;
    const fullText = currentLine.text;

    const interval = setInterval(() => {
      if (charIndex < fullText.length) {
        setDisplayedText(fullText.slice(0, charIndex + 1));
        if (charIndex % 2 === 0) {
          sound.playDialogBlip(
            currentLine.speaker === 'pak_rt'
              ? 'pak_rt'
              : currentLine.speaker === 'bas'
              ? 'bas'
              : currentLine.speaker === 'senja'
              ? 'senja'
              : currentLine.speaker === 'raim'
              ? 'raim'
              : currentLine.speaker === 'sal'
              ? 'sal'
              : 'npc'
          );
        }
        charIndex++;
      } else {
        setIsTyping(false);
        if (typingIntervalRef.current) {
          clearInterval(typingIntervalRef.current);
          typingIntervalRef.current = null;
        }
      }
    }, 24);

    typingIntervalRef.current = interval;

    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }
    };
  }, [currentIndex, currentLine]);

  // Keep references to prevent stale closures and avoid re-binding key listeners
  const currentIndexRef = useRef(currentIndex);
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  const dialoguesRef = useRef(dialogues);
  useEffect(() => {
    dialoguesRef.current = dialogues;
  }, [dialogues]);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Reset index when a new dialogue queue arrives
  useEffect(() => {
    setCurrentIndex(0);
  }, [dialogues]);

  const handleNext = React.useCallback(() => {
    const list = dialoguesRef.current;
    const idx = currentIndexRef.current;
    const line = list[idx];

    // If still typing, complete the text immediately first
    if (isTyping && line) {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }
      setDisplayedText(line.text);
      setIsTyping(false);
      return;
    }

    // Call onFinish outside of any setState updater to avoid "Cannot update a component while rendering a different component"
    if (line?.onFinish) {
      try {
        line.onFinish();
      } catch (err) {
        console.error(err);
      }
    }

    if (idx + 1 < list.length) {
      setCurrentIndex(idx + 1);
    } else {
      onCompleteRef.current();
    }
  }, [isTyping]);

  // Support pressing [E] or [Enter] to advance dialogue smoothly (tidak menggunakan spasi)
  // Use capture phase (true) so this handler runs before any other window keydown handlers
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' || e.key === 'e' || e.key === 'E' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [handleNext]);

  if (!currentLine) return null;

  return (
    <div
      onClick={handleNext}
      className="fixed inset-x-0 bottom-0 z-50 w-full bg-linear-to-t from-slate-950 via-slate-950/90 to-transparent pt-8 pb-5 px-6 sm:px-12 flex justify-center cursor-pointer select-none pointer-events-auto"
    >
      <div className="w-full max-w-4xl flex flex-col gap-1.5">
        {/* Speaker Name Tag - Simple & Clean Text */}
        <div className="flex items-center justify-between">
          <span className="font-bold text-sm sm:text-base font-game tracking-wider uppercase text-amber-400 drop-shadow-md">
            [{currentLine.speakerName}]
          </span>
          <span className="text-[11px] font-mono text-slate-400/90 flex items-center gap-1.5">
            {isTyping ? 'Mengetik...' : 'Tekan [E] / Klik untuk lanjut ▶'}
          </span>
        </div>

        {/* Pure Clean Dialogue Text - Subtitle Style (Tidak melayang, murni tulisan) */}
        <p className="text-white text-base sm:text-lg leading-relaxed font-medium drop-shadow-md min-h-[48px]">
          "{displayedText}"
        </p>
      </div>
    </div>
  );
};
