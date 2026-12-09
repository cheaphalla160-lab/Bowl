import React, { useMemo, useRef, useState } from 'react';
import { Volume2, Mic, CheckCircle2 } from 'lucide-react';
import { KitchenWord, VOCAB_ITEMS } from '../data/kitchenVocab';
import {
  audioEngine,
  isSpeechRecognitionSupported,
  listenForKitchenWord,
  speakEnglish,
  speakSingleWord,
} from '../utils/audioEngine';
import { KitchenItemSvg } from './KitchenItemSvg';

const WORD_ORDER: KitchenWord[] = ['bowl', 'plate', 'glass', 'cup', 'bottle'];

export const VocabGallery: React.FC = () => {
  const [practicingWord, setPracticingWord] = useState<KitchenWord | null>(null);
  const [verifiedWords, setVerifiedWords] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const stopMicRef = useRef<(() => void) | null>(null);
  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  const handleCardListen = (word: KitchenWord) => {
    audioEngine.unlock();
    audioEngine.playItemHit(word);
    speakSingleWord(word);
  };

  const handleHearSentence = (word: KitchenWord) => {
    audioEngine.unlock();
    speakEnglish(`${word}. ${VOCAB_ITEMS[word].sentence}`, 0.88);
  };

  const handlePracticeMic = (word: KitchenWord) => {
    if (practicingWord) {
      stopMicRef.current?.();
      setPracticingWord(null);
      return;
    }
    setPracticingWord(word);
    setFeedback(`Listening... say "${word}"!`);
    stopMicRef.current = listenForKitchenWord(
      word,
      (matched, heard) => {
        if (matched) {
          audioEngine.playSuccess();
          setVerifiedWords((prev) => ({ ...prev, [word]: true }));
          setFeedback(`Great job! Heard "${heard || word}"!`);
        } else {
          audioEngine.playWrong();
          setFeedback(
            heard
              ? `Heard "${heard}". Let's try "${word}" one more time!`
              : `Didn't hear "${word}" clearly. Try again!`
          );
        }
      },
      () => {
        setPracticingWord(null);
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#1F2421]">
            Kitchen Vocabulary Cards
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            Tap any picture to hear the word clearly, then practice reading aloud together before launching the slingshot!
          </p>
        </div>
        {feedback && (
          <div className="text-sm font-semibold text-[#1F2421] bg-white border border-[#E7E2DA] rounded-xl px-4 py-2">
            {feedback}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {WORD_ORDER.map((word) => {
          const item = VOCAB_ITEMS[word];
          const isPracticing = practicingWord === word;
          const isVerified = Boolean(verifiedWords[word]);

          return (
            <div
              key={word}
              className="bg-white border border-[#E7E2DA] rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-[#64748B]">
                    <span>{item.groupLabel}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{item.zhHint}</span>
                  </div>
                  <h3 className="font-display text-3xl font-bold text-[#1F2421] mt-1">
                    {item.word}
                  </h3>
                  <div className="font-mono text-xs text-[#64748B] mt-0.5">
                    {item.phonetic}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCardListen(word)}
                  aria-label={`Play ${word} illustration sound`}
                  className="w-24 h-24 rounded-2xl border border-[#E7E2DA] flex items-center justify-center shrink-0 transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                  style={{ backgroundColor: item.bgTint }}
                >
                  <KitchenItemSvg item={word} className="w-20 h-20" />
                </button>
              </div>

              <p className="text-sm text-[#475569] leading-relaxed">{item.sentence}</p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleCardListen(word)}
                  className="px-3.5 py-2 bg-[#E14B32] hover:bg-[#C93D26] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Say Word</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleHearSentence(word)}
                  className="px-3.5 py-2 bg-[#F4F1EA] hover:bg-[#EAE5DB] text-[#1F2421] text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap"
                >
                  Sentence
                </button>

                {micSupported && (
                  <button
                    type="button"
                    onClick={() => handlePracticeMic(word)}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      isPracticing
                        ? 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]'
                        : isVerified
                          ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                          : 'bg-[#FAF8F5] hover:bg-[#F1ECE2] text-[#334155] border border-[#E7E2DA]'
                    }`}
                  >
                    {isVerified ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                    <span>{isPracticing ? 'Listening...' : isVerified ? 'Great!' : 'Speak'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
