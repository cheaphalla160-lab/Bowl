import React, { useState } from 'react';
import { Music, VolumeX, Play, Volume2 } from 'lucide-react';
import {
  CollectedHit,
  GAME_GROUPS,
  GameGroupId,
  KitchenWord,
  LeaderboardEntry,
  PromptMode,
  VOCAB_ITEMS,
  clearLeaderboard,
  loadLeaderboard,
  removeLeaderboardEntry,
  saveLeaderboardEntry,
} from './data/kitchenVocab';
import { audioEngine, speakSingleWord } from './utils/audioEngine';
import { SlingshotArena } from './components/SlingshotArena';
import { PutAwayReview } from './components/PutAwayReview';
import { VocabGallery } from './components/VocabGallery';
import { LeaderboardView } from './components/LeaderboardView';
import { TeacherGuide } from './components/TeacherGuide';
import { KitchenItemSvg } from './components/KitchenItemSvg';

type NavTab = 'play' | 'cards' | 'leaderboard' | 'guide';
type PlayPhase = 'MENU' | 'SLINGSHOT' | 'PUT_AWAY';

const CORE_FOUR: KitchenWord[] = ['bowl', 'plate', 'glass', 'cup'];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('play');
  const [playPhase, setPlayPhase] = useState<PlayPhase>('MENU');

  const [selectedGroup, setSelectedGroup] = useState<GameGroupId>('group1');
  const [promptMode, setPromptMode] = useState<PromptMode>('listen_only');
  const [durationSec, setDurationSec] = useState<number>(60);
  const [musicOn, setMusicOn] = useState<boolean>(true);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

  const [roundKey, setRoundKey] = useState(0);
  const [slingshotResult, setSlingshotResult] = useState<{
    slingshotScore: number;
    collectedHits: CollectedHit[];
    shotsFired: number;
    targetHitsCount: number;
  } | null>(null);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard()
  );

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    audioEngine.setMusicEnabled(next);
  };

  const startRound = (groupOverride?: GameGroupId) => {
    const targetGroup = groupOverride ?? selectedGroup;
    if (groupOverride) {
      setSelectedGroup(groupOverride);
    }
    audioEngine.unlock();
    if (musicOn) {
      audioEngine.startMusic();
    }
    setSlingshotResult(null);
    setRoundKey((k) => k + 1);
    setActiveTab('play');
    setPlayPhase('SLINGSHOT');
  };

  const handleRoundComplete = (result: {
    slingshotScore: number;
    collectedHits: CollectedHit[];
    shotsFired: number;
    targetHitsCount: number;
  }) => {
    setSlingshotResult(result);
    setPlayPhase('PUT_AWAY');
  };

  const handleSaveScore = (payload: {
    studentName: string;
    readAloudScore: number;
    spokenCount: number;
    accuracyPct: number;
    hitsCount: number;
  }) => {
    const slingScore = slingshotResult?.slingshotScore ?? 0;
    const entry: LeaderboardEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentName: payload.studentName,
      groupId: selectedGroup,
      slingshotScore: slingScore,
      readAloudScore: payload.readAloudScore,
      totalScore: slingScore + payload.readAloudScore,
      hitsCount: payload.hitsCount,
      spokenCount: payload.spokenCount,
      accuracyPct: payload.accuracyPct,
      createdAt: new Date().toISOString(),
    };
    setLeaderboard(saveLeaderboardEntry(entry));
  };

  const handleNavClick = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== 'play' && playPhase === 'SLINGSHOT') {
      setPlayPhase('MENU');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1F2421]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="bg-white border-b border-[#E7E2DA]">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('play');
              setPlayPhase('MENU');
            }}
            className="font-display text-2xl font-bold tracking-tight text-[#1F2421] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kitchen Bird
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
            {(
              [
                { id: 'play', label: 'Play Game' },
                { id: 'cards', label: 'Word Cards' },
                { id: 'leaderboard', label: 'Leaderboard' },
                { id: 'guide', label: 'Lesson Guide' },
              ] as const
            ).map((nav) => {
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => handleNavClick(nav.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#E14B32] text-[#1F2421]'
                      : 'border-transparent text-[#64748B] hover:text-[#1F2421]'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleMusic}
              className={`px-4 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                musicOn
                  ? 'bg-[#1F2421] hover:bg-[#333B36] text-white'
                  : 'bg-[#EFECE6] hover:bg-[#E4DFD5] text-[#475569]'
              }`}
            >
              {musicOn ? <Music className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{musicOn ? 'Music: On' : 'Music: Off'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Row (keeps desktop strictly 3-zone) */}
        <div className="flex md:hidden items-center justify-around border-t border-[#EFECE6] px-4 py-2 text-xs font-semibold">
          {(
            [
              { id: 'play', label: 'Play' },
              { id: 'cards', label: 'Cards' },
              { id: 'leaderboard', label: 'Scores' },
              { id: 'guide', label: 'Guide' },
            ] as const
          ).map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => handleNavClick(nav.id)}
              className={`px-2 py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === nav.id ? 'text-[#E14B32]' : 'text-[#64748B]'
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-8">
        {activeTab === 'play' && playPhase === 'MENU' && (
          <div className="space-y-8">
            {/* Hero 2-Column Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Column: Setup & Launch Controls */}
              <div className="lg:col-span-7 bg-white border border-[#E7E2DA] rounded-2xl p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#64748B]">
                    <span>Elementary English</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>bowl / plate / glass / cup / bottle</span>
                  </div>
                  <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1F2421] leading-[1.12] [text-wrap:balance]">
                    Listen, Launch &amp; Read Aloud in the Kitchen
                  </h1>
                  <p className="text-base text-[#475569] leading-relaxed max-w-xl">
                    Hear the English word, pull back the slingshot bird to hit the matching kitchenware within 60 seconds, then put every dish back on the shelf while reading each word aloud!
                  </p>
                </div>

                {/* Round Configuration Controls */}
                <div className="space-y-4">
                  {/* Group Selection */}
                  <div>
                    <div className="text-xs font-semibold text-[#475569] mb-2">
                      1. Choose Word Group
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {(['group1', 'group2', 'mix'] as GameGroupId[]).map((gid) => {
                        const grp = GAME_GROUPS[gid];
                        const active = selectedGroup === gid;
                        return (
                          <button
                            key={gid}
                            type="button"
                            onClick={() => setSelectedGroup(gid)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-[#FFF1EE] border-[#E14B32] text-[#1F2421]'
                                : 'bg-[#FAF8F5] border-[#E7E2DA] hover:border-[#CBD5E1] text-[#475569]'
                            }`}
                          >
                            <div className="font-display text-sm font-bold text-[#1F2421]">
                              {gid === 'group1'
                                ? 'Group 1'
                                : gid === 'group2'
                                  ? 'Group 2'
                                  : 'All-Star Mix'}
                            </div>
                            <div className="text-xs text-[#64748B] mt-0.5">
                              {grp.targets.join(' · ')}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Prompt Mode & Timer Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div>
                      <div className="text-xs font-semibold text-[#475569] mb-1.5">
                        2. Listening Support
                      </div>
                      <div className="inline-flex items-center gap-1 p-1 bg-[#EFECE6] rounded-xl">
                        <button
                          type="button"
                          onClick={() => setPromptMode('listen_only')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            promptMode === 'listen_only'
                              ? 'bg-white text-[#1F2421] shadow-xs'
                              : 'text-[#64748B] hover:text-[#1F2421]'
                          }`}
                        >
                          Listen Only
                        </button>
                        <button
                          type="button"
                          onClick={() => setPromptMode('listen_and_word')}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            promptMode === 'listen_and_word'
                              ? 'bg-white text-[#1F2421] shadow-xs'
                              : 'text-[#64748B] hover:text-[#1F2421]'
                          }`}
                        >
                          Listen + Word
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-[#475569] mb-1.5">
                        3. Round Timer
                      </div>
                      <div className="inline-flex items-center gap-1 p-1 bg-[#EFECE6] rounded-xl tabular-nums">
                        {[45, 60, 90].map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => setDurationSec(sec)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                              durationSec === sec
                                ? 'bg-white text-[#1F2421] shadow-xs'
                                : 'text-[#64748B] hover:text-[#1F2421]'
                            }`}
                          >
                            {sec}s
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Primary CTA */}
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => startRound()}
                    className="px-7 py-3.5 bg-[#E14B32] hover:bg-[#C93D26] active:scale-[0.99] text-white font-display text-lg font-bold rounded-xl transition-all flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>Start {durationSec}s Round</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('cards')}
                    className="px-4 py-3 text-sm font-semibold text-[#334155] hover:text-[#1F2421] cursor-pointer whitespace-nowrap"
                  >
                    Preview Word Cards →
                  </button>
                </div>
              </div>

              {/* Right Column: Storybook Mascot Artwork */}
              <div className="lg:col-span-5 bg-white border border-[#E7E2DA] rounded-2xl overflow-hidden flex flex-col">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/kitchen_bird_mascot_1796797729806.jpg"
                    alt="Cheerful little red chef bird sitting beside a colorful bowl and cup"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-72 lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-72 lg:h-full bg-[#FFF7ED] flex flex-col items-center justify-center p-8 text-center gap-4">
                    <div className="flex items-center gap-4">
                      <KitchenItemSvg item="bowl" className="w-20 h-20" />
                      <KitchenItemSvg item="cup" className="w-20 h-20" />
                    </div>
                    <div className="font-display text-xl font-bold text-[#1F2421]">
                      Kitchen Bird Vocabulary Arena
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 4-Column Quick Pronunciation Warm-Up Strip */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#1F2421]">
                  Quick Sound Warm-Up (Tap to Hear)
                </h2>
                <span className="text-xs text-[#64748B]">
                  Group 1: bowl, plate · Group 2: glass, cup
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {CORE_FOUR.map((word) => {
                  const info = VOCAB_ITEMS[word];
                  return (
                    <button
                      key={word}
                      type="button"
                      onClick={() => {
                        audioEngine.unlock();
                        audioEngine.playItemHit(word);
                        speakSingleWord(word);
                      }}
                      className="bg-white border border-[#E7E2DA] hover:border-[#E14B32] rounded-2xl p-4 flex items-center gap-4 text-left transition-colors cursor-pointer group"
                    >
                      <div
                        className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: info.bgTint }}
                      >
                        <KitchenItemSvg item={word} className="w-14 h-14" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-[#64748B]">
                          {info.groupLabel} · {info.zhHint}
                        </div>
                        <div className="font-display text-2xl font-bold text-[#1F2421] flex items-center gap-2">
                          <span>{info.word}</span>
                          <Volume2 className="w-4 h-4 text-[#94A3B8] group-hover:text-[#E14B32] transition-colors" />
                        </div>
                        <div className="font-mono text-xs text-[#64748B]">
                          {info.phonetic}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'play' && playPhase === 'SLINGSHOT' && (
          <SlingshotArena
            key={roundKey}
            groupId={selectedGroup}
            promptMode={promptMode}
            durationSec={durationSec}
            onRoundComplete={handleRoundComplete}
            onExitToMenu={() => setPlayPhase('MENU')}
          />
        )}

        {activeTab === 'play' && playPhase === 'PUT_AWAY' && slingshotResult && (
          <PutAwayReview
            groupId={selectedGroup}
            slingshotScore={slingshotResult.slingshotScore}
            collectedHits={slingshotResult.collectedHits}
            shotsFired={slingshotResult.shotsFired}
            targetHitsCount={slingshotResult.targetHitsCount}
            onSaveScore={handleSaveScore}
            onPlayAgain={() => setPlayPhase('MENU')}
          />
        )}

        {activeTab === 'cards' && <VocabGallery />}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            entries={leaderboard}
            onRemoveEntry={(id) => setLeaderboard(removeLeaderboardEntry(id))}
            onClearAll={() => setLeaderboard(clearLeaderboard())}
            onPlayNow={() => {
              setActiveTab('play');
              setPlayPhase('MENU');
            }}
          />
        )}

        {activeTab === 'guide' && (
          <TeacherGuide
            onStartGroup1={() => startRound('group1')}
            onStartGroup2={() => startRound('group2')}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#E7E2DA] bg-white mt-auto">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>Kitchen Bird · Elementary English Vocabulary Practice</span>
          <span>bowl · plate · glass · cup · bottle</span>
        </div>
      </footer>
    </div>
  );
}
