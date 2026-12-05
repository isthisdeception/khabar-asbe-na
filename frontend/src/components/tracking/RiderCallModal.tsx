import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Phone,
  PhoneOff,
  Volume2,
  VolumeX,
  X,
  ShieldAlert,
} from 'lucide-react';

const RIDER_VOICE_URL = '/audio/Asad.m4a';

interface RiderCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  dialogueText?: string;
  riderName?: string;
}

export const RiderCallModal: React.FC<RiderCallModalProps> = ({
  isOpen,
  onClose,
  dialogueText = '“হ্যালো ভাই! আসসালামু আলাইকুম! আমি তো আপনার গলির মোড়ে আইসা পড়ছিলাম, কিন্তু হঠাৎ দেখি সামনের কালভার্টের কাজ চলতাছে! একটু চা খাইয়া রওনা দিতাছি, টেনশন নিয়েন না!”',
  riderName = 'রফিক ভাই (বাঙালি জ্যাম যোদ্ধা)',
}) => {
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isMutedRef = useRef<boolean>(false);

  const stopAllAudio = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore audio stop errors
      }
      audioRef.current = null;
    }
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speech synthesis errors
    }
  }, []);

  const speakFallback = useCallback(() => {
    if (isMutedRef.current || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        dialogueText.replace(/[“”"']/g, '')
      );
      utterance.lang = 'bn-BD';
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Fallback gracefully to visual captions
    }
  }, [dialogueText]);

  const playRiderVoice = useCallback(() => {
    if (isMutedRef.current) return;
    stopAllAudio();

    try {
      const audio = new Audio(RIDER_VOICE_URL);
      audio.preload = 'auto';
      audio.onerror = () => {
        if (audioRef.current === audio) {
          speakFallback();
        }
      };
      audioRef.current = audio;
      audio.play().catch((err) => {
        if (audioRef.current === audio && err?.name !== 'AbortError' && err?.name !== 'NotAllowedError') {
          speakFallback();
        }
      });
    } catch {
      speakFallback();
    }
  }, [stopAllAudio, speakFallback]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Reset answered state, lock body scroll, and listen for Escape key
  useEffect(() => {
    if (!isOpen) {
      setIsAnswered(false);
      stopAllAudio();
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopAllAudio();
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    // Auto connect call to rider after brief ringing (700ms)
    const connectTimer = setTimeout(() => {
      setIsAnswered(true);
      playRiderVoice();
    }, 700);

    return () => {
      clearTimeout(connectTimer);
      stopAllAudio();
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, playRiderVoice, stopAllAudio]);

  if (!isOpen) return null;

  const handleAnswer = () => {
    setIsAnswered(true);
    playRiderVoice();
  };

  const handleDecline = () => {
    stopAllAudio();
    onClose();
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (next) {
        stopAllAudio();
      } else if (isAnswered) {
        playRiderVoice();
      }
      return next;
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="রাইডারের কল"
      className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-sm rounded-3xl bg-card-surface border-2 border-brand-primary/30 p-6 sm:p-8 shadow-2xl space-y-6 text-center animate-in zoom-in-95 duration-200">
        {/* Top Dismiss Button */}
        <button
          type="button"
          onClick={handleDecline}
          className="absolute top-4 right-4 p-2 rounded-xl text-main-text/50 hover:text-main-text hover:bg-page-bg transition-colors"
          aria-label="কল বন্ধ করুন"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Call Status Header */}
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-bold animate-pulse motion-reduce:animate-none">
            <Phone className="w-3.5 h-3.5" />
            <span>
              {isAnswered ? 'কল চলছে...' : 'ইনকামিং কল...'}
            </span>
          </span>
          <p className="text-xs text-main-text/60 font-mono">
            ইনকামিং কল • 01700-জ্যাম-আটকা
          </p>
        </div>

        {/* Caller Avatar */}
        <div className="relative flex justify-center py-2">
          <div
            className={`w-28 h-28 rounded-full bg-gradient-to-br from-brand-primary to-brand-primary-hover flex items-center justify-center text-white text-5xl shadow-warm-lg ${
              !isAnswered ? 'ring-8 ring-brand-primary/20 animate-pulse motion-reduce:animate-none' : ''
            }`}
          >
            🛵
          </div>
        </div>

        {/* Caller Details */}
        <div className="space-y-1">
          <h3 className="text-xl font-extrabold text-main-text">{riderName}</h3>
          <p className="text-xs text-amber-800 font-semibold bg-amber-50 py-1 px-3 rounded-full inline-block border border-amber-200">
            ★ ৪.৯ (অজুহাত ও নাটক করায় পারদর্শী)
          </p>
        </div>

        {/* Answered State Captions */}
        {isAnswered ? (
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-left text-xs sm:text-sm text-main-text/90 leading-relaxed shadow-xs">
              <span className="font-extrabold text-amber-950 block mb-1">
                🗣️ রাইডারের বক্তব্য (ক্যাপশন):
              </span>
              <p className="italic">{dialogueText}</p>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={toggleMute}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-page-bg border border-border-muted text-main-text hover:bg-card-surface transition-colors"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-red-500" />
                    <span>শব্দ অন করুন</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-emerald-600" />
                    <span>নিঃশব্দ করুন</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDecline}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors"
              >
                <PhoneOff className="w-4 h-4" />
                <span>কল কাটুন</span>
              </button>
            </div>
          </div>
        ) : (
          /* Incoming Call Buttons */
          <div className="pt-2 flex flex-col items-center gap-4">
            <div className="flex items-center justify-around w-full px-4">
              {/* Decline Button */}
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={handleDecline}
                  className="w-14 h-14 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg hover:bg-rose-600 active:scale-95 transition-all motion-reduce:transition-none"
                  aria-label="কল কেটে দিন"
                >
                  <PhoneOff className="w-6 h-6" />
                </button>
                <span className="text-xs font-bold text-main-text/75">কেটে দিন</span>
              </div>

              {/* Answer Button */}
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={handleAnswer}
                  className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg hover:bg-emerald-600 active:scale-95 transition-all animate-bounce motion-reduce:animate-none"
                  aria-label="কল রিসিভ করুন"
                >
                  <Phone className="w-6 h-6" />
                </button>
                <span className="text-xs font-bold text-main-text/75">রিসিভ করুন</span>
              </div>
            </div>

            {/* 'এখন নয়' (Later) text button */}
            <button
              type="button"
              onClick={handleDecline}
              className="text-xs text-main-text/60 hover:text-main-text underline pt-1 font-semibold"
            >
              এখন নয়
            </button>
          </div>
        )}

        {/* Notice Disclaimer */}
        <div className="pt-2 text-xs text-amber-950 bg-amber-50/80 p-3 rounded-xl border border-amber-200 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span className="text-left">
            এটি ওয়েবসাইট-ভিত্তিক সিমুলেশন। কোনো আসল ফোন কল বা খরচ নেই।
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};
