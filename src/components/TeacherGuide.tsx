import React from 'react';
import { Volume2, Crosshair, BookOpen, Trophy } from 'lucide-react';

interface TeacherGuideProps {
  onStartGroup1: () => void;
  onStartGroup2: () => void;
}

export const TeacherGuide: React.FC<TeacherGuideProps> = ({
  onStartGroup1,
  onStartGroup2,
}) => {
  const steps = [
    {
      num: '01',
      icon: Volume2,
      title: 'Warm-Up with Word Cards',
      desc: 'Open Word Cards on the classroom screen. Tap bowl, plate, glass, cup, and bottle so students hear native pronunciation and connect each word with its clear illustration.',
    },
    {
      num: '02',
      icon: Crosshair,
      title: '1-Minute Slingshot Listening Round',
      desc: 'Start with Group 1 (bowl & plate), then Group 2 (glass & cup). Select "Listen Only" mode for listening comprehension, or "Listen + Word" for beginners. Students listen to the spoken word and launch the bird within 60 seconds.',
    },
    {
      num: '03',
      icon: BookOpen,
      title: 'Put-Away & Chorus Read-Aloud',
      desc: 'After the 60-second timer ends, every item knocked down (bowl, plate, glass, cup, bottle) appears in the kitchen tray. Each time a student places an item back onto the shelf, the whole class reads the English word aloud together!',
    },
    {
      num: '04',
      icon: Trophy,
      title: 'Post to the Class Leaderboard',
      desc: 'Enter the student or team name to record their combined slingshot + read-aloud score on the Class Leaderboard and cheer on their progress.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E7E2DA] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-semibold text-[#E14B32]">
            Elementary English Lesson Companion · 备课流程建议
          </div>
          <h2 className="font-display text-3xl font-bold text-[#1F2421]">
            Classroom Teaching Flow (10–15 Minutes)
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Designed for Grades 1–3 English classes learning kitchen equipment vocabulary
            (<span className="font-semibold text-[#1F2421]">bowl, plate, glass, cup</span>, plus bonus{' '}
            <span className="font-semibold text-[#1F2421]">bottle</span>). Combines auditory discrimination, visual targeting, and spoken repetition.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartGroup1}
            className="px-4 py-2.5 bg-[#E14B32] hover:bg-[#C93D26] text-white font-semibold text-sm rounded-xl cursor-pointer whitespace-nowrap"
          >
            Launch Group 1 (Bowl &amp; Plate)
          </button>
          <button
            type="button"
            onClick={onStartGroup2}
            className="px-4 py-2.5 bg-[#1F2421] hover:bg-[#333B36] text-white font-semibold text-sm rounded-xl cursor-pointer whitespace-nowrap"
          >
            Launch Group 2 (Glass &amp; Cup)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.num}
              className="bg-white border border-[#E7E2DA] rounded-2xl p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#E14B32]">
                  Step {s.num}
                </span>
                <Icon className="w-5 h-5 text-[#64748B]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#1F2421]">{s.title}</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
