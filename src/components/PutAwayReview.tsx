import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Volume2, Mic, CheckCircle2, Trophy, RotateCcw, Sparkles } from 'lucide-react';
import {
  CollectedHit,
  GAME_GROUPS,
  GameGroupId,
  KitchenWord,
  VOCAB_ITEMS,
} from '../data/kitchenVocab';
import {
  audioEngine,
  isSpeechRecognitionSupported,
  listenForKitchenWord,
  speakEnglish,
  speakSingleWord,
} from '../utils/audioEngine';
import { KitchenItemSvg } from './KitchenItemSvg';

interface TrayItem {
  uid: string;
  word: KitchenWord;
  placed: boolean;
  spoken: boolean;
}

interface PutAwayReviewProps {
  groupId: GameGroupId;
  slingshotScore: number;
  collectedHits: CollectedHit[];
  shotsFired: number;
  targetHitsCount: number;
  onSaveScore: (payload: {
    studentName: string;
    readAloudScore: number;
    spokenCount: number;
    accuracyPct: number;
    hitsCount: number;
  }) => void;
  onPlayAgain: () => void;
}

export const PutAwayReview: React.FC<PutAwayReviewProps> = ({
  groupId,
  slingshotScore,
  collectedHits,
  shotsFired,
  targetHitsCount,
  onSaveScore,
  onPlayAgain,
}) => {
  // Build tray items from what the student knocked down, or fallback starter set if 0 hits
  const initialTray: TrayItem[] = useMemo(() => {
    if (collectedHits.length > 0) {
      // Cap at 10 items to keep classroom pacing crisp (~1-2 mins)
      return collectedHits.slice(0, 10).map((h) => ({
        uid: h.uid,
        word: h.word,
        placed: false,
        spoken: false,
      }));
    }
    return GAME_GROUPS[groupId].shelfItems.map((word, idx) => ({
      uid: `starter-${idx}-${word}`,
      word,
      placed: false,
      spoken: false,
    }));
  }, [collectedHits, groupId]);

  const [items, setItems] = useState<TrayItem[]>(initialTray);
  const [selectedUid, setSelectedUid] = useState<string | null>(initialTray[0]?.uid ?? null);
  const [awaitingSpeechUid, setAwaitingSpeechUid] = useState<string | null>(null);
  const [readAloudScore, setReadAloudScore] = useState(0);
  const [shelfFeedback, setShelfFeedback] = useState<string>(
    'Pick a dish below, then tap its matching shelf spot to put it away and read aloud!'
  );
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [micStatusText, setMicStatusText] = useState<string | null>(null);
  const [studentName, setStudentName] = useState('');
  const [saved, setSaved] = useState(false);

  const stopMicRef = useRef<(() => void) | null>(null);
  const micSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  useEffect(() => {
    return () => {
      stopMicRef.current?.();
    };
  }, []);

  // Determine which shelf slots to display
  const shelfSlots: KitchenWord[] = useMemo(() => {
    const base = new Set<KitchenWord>(GAME_GROUPS[groupId].shelfItems);
    items.forEach((it) => base.add(it.word));
    const order: KitchenWord[] = ['bowl', 'plate', 'glass', 'cup', 'bottle'];
    return order.filter((w) => base.has(w));
  }, [groupId, items]);

  const selectedItem = items.find((i) => i.uid === selectedUid && !i.placed) ?? null;
  const activeSpeechItem = items.find((i) => i.uid === awaitingSpeechUid) ?? null;

  const placedCount = items.filter((i) => i.placed).length;
  const spokenCount = items.filter((i) => i.spoken).length;
  const allCompleted = items.length > 0 && placedCount === items.length && !awaitingSpeechUid;

  const accuracyPct =
    shotsFired > 0 ? Math.min(100, Math.round((targetHitsCount / shotsFired) * 100)) : 100;

  const handlePlaceOnShelf = (slotWord: KitchenWord) => {
    if (awaitingSpeechUid) {
      setShelfFeedback('Please finish reading the current word aloud first!');
      return;
    }

    // If user clicked a shelf slot without clicking a tray item first, auto-pick a matching unplaced item if any
    let targetItem = selectedItem;
    if (!targetItem) {
      targetItem = items.find((i) => !i.placed && i.word === slotWord) ?? null;
      if (!targetItem) {
        setShelfFeedback('Select an item from your tray below first.');
        return;
      }
    }

    if (targetItem.word !== slotWord) {
      audioEngine.playWrong();
      setShelfFeedback(
        `Oops! That item is a "${targetItem.word}". Find the "${targetItem.word}" shelf!`
      );
      speakEnglish(`That is a ${targetItem.word}.`, 0.9);
      return;
    }

    // Correct shelf placement!
    audioEngine.playShelfPlace();
    setItems((prev) =>
      prev.map((it) => (it.uid === targetItem!.uid ? { ...it, placed: true } : it))
    );
    setAwaitingSpeechUid(targetItem.uid);
    setMicStatusText(null);
    setShelfFeedback(`Placed ${slotWord}! Now read "${slotWord}" aloud together!`);
    speakSingleWord(slotWord);
  };

  const completeReadAloud = (bonus: number, heardNote?: string) => {
    if (!activeSpeechItem) return;
    const completedUid = activeSpeechItem.uid;
    const wordJustRead = activeSpeechItem.word;

    audioEngine.playSuccess();
    setReadAloudScore((s) => s + bonus);

    const updated = items.map((it) =>
      it.uid === completedUid ? { ...it, spoken: true } : it
    );
    setItems(updated);
    setAwaitingSpeechUid(null);
    setIsListeningMic(false);
    setMicStatusText(null);

    const nextUnplaced = updated.find((it) => !it.placed);
    setSelectedUid(nextUnplaced ? nextUnplaced.uid : null);

    if (nextUnplaced) {
      setShelfFeedback(
        heardNote ||
          `Awesome reading "${wordJustRead}"! +${bonus} pts. Pick the next dish!`
      );
    } else {
      audioEngine.playRoundEnd();
      setShelfFeedback('All kitchen items are neatly back on the shelf! Save your score!');
      speakEnglish('Wonderful job! All dishes are put away!', 0.92);
    }
  };

  const handleMicCheck = () => {
    if (!activeSpeechItem || isListeningMic) return;
    setIsListeningMic(true);
    setMicStatusText(`Listening... say "${activeSpeechItem.word}"!`);

    stopMicRef.current = listenForKitchenWord(
      activeSpeechItem.word,
      (matched, heard) => {
        if (matched) {
          completeReadAloud(
            30,
            `Great pronunciation! Heard "${heard || activeSpeechItem.word}" (+30 pts)`
          );
        } else {
          audioEngine.playWrong();
          setMicStatusText(
            heard
              ? `Heard "${heard}". Try saying "${activeSpeechItem.word}" clearly!`
              : `Didn't catch that. Try again or tap "We Read It!"`
          );
        }
      },
      () => {
        setIsListeningMic(false);
      }
    );
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (saved) return;
    const cleanName = studentName.trim() || 'Team Star';
    onSaveScore({
      studentName: cleanName,
      readAloudScore,
      spokenCount,
      accuracyPct,
      hitsCount: collectedHits.length,
    });
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      {/* Header Summary Bar */}
      <div className="bg-white border border-[#E7E2DA] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#64748B]">
            Step 2 · Put Away &amp; Read Aloud ({GAME_GROUPS[groupId].title})
          </div>
          <h2 className="font-display text-2xl font-bold text-[#1F2421] mt-0.5">
            Put each dish on the shelf &amp; read its English word!
          </h2>
        </div>

        <div className="flex items-center gap-6 tabular-nums">
          <div>
            <div className="text-xs text-[#64748B]">Slingshot</div>
            <div className="font-mono text-xl font-bold text-[#1F2421]">{slingshotScore}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Read Aloud</div>
            <div className="font-mono text-xl font-bold text-[#059669]">+{readAloudScore}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Shelf Progress</div>
            <div className="font-mono text-xl font-bold text-[#E14B32]">
              {placedCount}/{items.length}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Zone Stage: Wooden Shelf + Read-Aloud Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 cols: Kitchen Shelf */}
        <div className="lg:col-span-7 bg-white border border-[#E7E2DA] rounded-2xl p-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-bold text-[#1F2421]">
                Kitchen Shelf (Tap matching slot)
              </h3>
              <span className="text-xs text-[#64748B]">
                {selectedItem
                  ? `Selected: ${selectedItem.word}`
                  : 'Tap an item in the tray below'}
              </span>
            </div>

            {/* Shelf Slots */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#F6EFE4] border border-[#E5D7C3] rounded-xl p-4">
              {shelfSlots.map((slotWord) => {
                const placedHere = items.filter(
                  (i) => i.placed && i.word === slotWord
                );
                const isHintMatch = selectedItem?.word === slotWord;

                return (
                  <button
                    key={slotWord}
                    type="button"
                    onClick={() => handlePlaceOnShelf(slotWord)}
                    className={`group rounded-xl p-3 border-2 transition-all text-center flex flex-col items-center justify-between min-h-[132px] cursor-pointer ${
                      isHintMatch
                        ? 'bg-white border-[#E14B32] shadow-sm'
                        : 'bg-[#FFFDF9] border-[#DECBB0] hover:border-[#B6976E]'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 flex-wrap min-h-[64px]">
                      {placedHere.length > 0 ? (
                        placedHere.map((p) => (
                          <KitchenItemSvg
                            key={p.uid}
                            item={p.word}
                            className="w-12 h-12"
                          />
                        ))
                      ) : (
                        <div className="opacity-30 group-hover:opacity-55 transition-opacity">
                          <KitchenItemSvg item={slotWord} className="w-12 h-12" />
                        </div>
                      )}
                    </div>
                    <div className="w-full pt-2 border-t border-[#EFE5D6]">
                      <div className="font-display text-base font-bold text-[#1F2421]">
                        {slotWord}
                      </div>
                      <div className="text-[11px] text-[#64748B] tabular-nums">
                        {placedHere.length} placed
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback line */}
          <div className="text-sm font-medium text-[#334155] bg-[#FAF8F5] border border-[#E7E2DA] rounded-xl px-4 py-2.5">
            {shelfFeedback}
          </div>

          {/* Bottom Tray of Knocked-Down Items */}
          <div>
            <div className="text-xs font-semibold text-[#64748B] mb-2">
              Your Knocked-Down Kitchen Tray ({items.filter((i) => !i.placed).length} left)
            </div>
            <div className="flex flex-wrap gap-2.5">
              {items.map((item) => {
                const isSelected = selectedUid === item.uid && !item.placed;
                return (
                  <button
                    key={item.uid}
                    type="button"
                    disabled={item.placed || Boolean(awaitingSpeechUid)}
                    onClick={() => {
                      setSelectedUid(item.uid);
                      speakSingleWord(item.word);
                    }}
                    className={`px-3 py-2 rounded-xl border transition-all flex items-center gap-2 ${
                      item.placed
                        ? 'bg-[#F4F1EA] border-[#E7E2DA] opacity-45 cursor-default'
                        : isSelected
                          ? 'bg-[#FFF1EE] border-[#E14B32] shadow-xs cursor-pointer'
                          : 'bg-white border-[#E7E2DA] hover:border-[#CBD5E1] cursor-pointer'
                    }`}
                  >
                    <KitchenItemSvg item={item.word} className="w-9 h-9" />
                    <span className="font-display text-sm font-bold text-[#1F2421]">
                      {item.word}
                    </span>
                    {item.spoken && (
                      <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Read-Aloud Spotlight / Final Save Score */}
        <div className="lg:col-span-5 bg-white border border-[#E7E2DA] rounded-2xl p-6 flex flex-col justify-between">
          {activeSpeechItem ? (
            <div className="space-y-5 text-center my-auto">
              <div className="text-xs font-semibold text-[#E14B32]">
                Read Aloud Step · Follow Along!
              </div>

              <div className="w-28 h-28 mx-auto rounded-2xl bg-[#FAF8F5] border border-[#E7E2DA] flex items-center justify-center">
                <KitchenItemSvg item={activeSpeechItem.word} className="w-24 h-24" />
              </div>

              <div>
                <h3 className="font-display text-4xl font-bold text-[#1F2421]">
                  {activeSpeechItem.word}
                </h3>
                <div className="text-sm text-[#64748B] mt-1">
                  <span className="font-mono">{VOCAB_ITEMS[activeSpeechItem.word].phonetic}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{VOCAB_ITEMS[activeSpeechItem.word].zhHint}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => speakSingleWord(activeSpeechItem.word)}
                  className="w-full py-2.5 px-4 bg-[#F4F1EA] hover:bg-[#EAE5DB] text-[#1F2421] font-semibold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen Again (&ldquo;{activeSpeechItem.word}&rdquo;)</span>
                </button>

                {micSupported && (
                  <button
                    type="button"
                    onClick={handleMicCheck}
                    disabled={isListeningMic}
                    className={`w-full py-3 px-4 font-semibold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      isListeningMic
                        ? 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]'
                        : 'bg-[#1F2421] hover:bg-[#333B36] text-white'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>
                      {isListeningMic
                        ? `Listening for "${activeSpeechItem.word}"...`
                        : `Speak into Mic: "${activeSpeechItem.word}" (+30)`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => completeReadAloud(25)}
                  className="w-full py-3 px-4 bg-[#10B981] hover:bg-[#059669] text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>We Read &ldquo;{activeSpeechItem.word}&rdquo;! (+25 pts)</span>
                </button>
              </div>

              {micStatusText && (
                <p className="text-xs font-medium text-[#475569]">{micStatusText}</p>
              )}
            </div>
          ) : allCompleted ? (
            <div className="space-y-5 my-auto">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center mx-auto">
                  <Trophy className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#1F2421]">
                  Round Complete!
                </h3>
                <p className="text-sm text-[#475569]">
                  You placed every dish back on the shelf and practiced reading aloud.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-[#FAF8F5] border border-[#E7E2DA] rounded-xl p-4 text-center tabular-nums">
                <div>
                  <div className="text-xs text-[#64748B]">Total Score</div>
                  <div className="font-mono text-xl font-bold text-[#E14B32]">
                    {slingshotScore + readAloudScore}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">Words Read</div>
                  <div className="font-mono text-xl font-bold text-[#059669]">
                    {spokenCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">Accuracy</div>
                  <div className="font-mono text-xl font-bold text-[#1F2421]">
                    {accuracyPct}%
                  </div>
                </div>
              </div>

              {!saved ? (
                <form onSubmit={handleSaveSubmit} className="space-y-3">
                  <div>
                    <label
                      htmlFor="student-name-input"
                      className="block text-xs font-semibold text-[#475569] mb-1.5"
                    >
                      Student or Team Name for Leaderboard
                    </label>
                    <input
                      id="student-name-input"
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g., Mia / Team Apple"
                      maxLength={28}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#E14B32] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-[#E14B32] hover:bg-[#C93D26] text-white font-semibold rounded-xl text-sm cursor-pointer"
                  >
                    Save Score to Class Leaderboard
                  </button>
                </form>
              ) : (
                <div className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] rounded-xl p-3.5 text-sm font-semibold text-center">
                  Score saved to the Class Leaderboard!
                </div>
              )}

              <button
                type="button"
                onClick={onPlayAgain}
                className="w-full py-2.5 px-4 bg-[#F4F1EA] hover:bg-[#EAE5DB] text-[#1F2421] font-semibold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Another Round</span>
              </button>
            </div>
          ) : (
            <div className="text-center space-y-3 my-auto py-8">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF1EE] text-[#E14B32] flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#1F2421]">
                Ready for Put-Away Reading!
              </h3>
              <p className="text-sm text-[#475569] max-w-xs mx-auto">
                Click any dish in the tray on the left, then click its matching shelf spot. Every time you place one, read its English word aloud!
              </p>
              {selectedItem && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handlePlaceOnShelf(selectedItem.word)}
                    className="px-4 py-2.5 bg-[#E14B32] hover:bg-[#C93D26] text-white font-semibold rounded-xl text-sm cursor-pointer"
                  >
                    Quick Place &ldquo;{selectedItem.word}&rdquo; on Shelf
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
