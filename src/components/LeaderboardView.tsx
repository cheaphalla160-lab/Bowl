import React, { useState } from 'react';
import { Trophy, Trash2 } from 'lucide-react';
import { GAME_GROUPS, GameGroupId, LeaderboardEntry } from '../data/kitchenVocab';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  onRemoveEntry: (id: string) => void;
  onClearAll: () => void;
  onPlayNow: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  onRemoveEntry,
  onClearAll,
  onPlayNow,
}) => {
  const [filter, setFilter] = useState<'all' | GameGroupId>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered =
    filter === 'all' ? entries : entries.filter((e) => e.groupId === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#1F2421]">
            Class Score Leaderboard
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            Tracks student and team scores across slingshot listening hits and put-away read-aloud bonuses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {entries.length > 0 && (
            !confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#DC2626] bg-white border border-[#E7E2DA] rounded-xl cursor-pointer whitespace-nowrap"
              >
                Clear Board
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-[#FEF2F2] border border-[#FECACA] px-3 py-1.5 rounded-xl">
                <span className="text-xs font-semibold text-[#991B1B]">Clear all scores?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1 text-xs font-semibold bg-[#DC2626] text-white rounded-lg cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 text-xs font-semibold text-[#475569] hover:text-[#1F2421] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )
          )}
        </div>
      </div>

      {/* Group Filter Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] rounded-xl">
        {(
          [
            { id: 'all', label: 'All Groups' },
            { id: 'group1', label: 'Group 1 · Bowl & Plate' },
            { id: 'group2', label: 'Group 2 · Glass & Cup' },
            { id: 'mix', label: 'All-Star Mix' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === tab.id
                ? 'bg-white text-[#1F2421] shadow-xs'
                : 'text-[#64748B] hover:text-[#1F2421]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white border border-[#E7E2DA] rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#E7E2DA] text-[#D97706] flex items-center justify-center mx-auto">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#1F2421]">
              No scores recorded yet
            </h3>
            <p className="text-sm text-[#475569] max-w-md mx-auto">
              Complete a 1-minute slingshot round and the Put-Away Read-Aloud review to post the first class score!
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onPlayNow}
                className="px-5 py-2.5 bg-[#E14B32] hover:bg-[#C93D26] text-white font-semibold text-sm rounded-xl cursor-pointer"
              >
                Start a Round
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E7E2DA] bg-[#FAF8F5] text-xs font-semibold text-[#64748B]">
                  <th className="py-3.5 px-4 w-16">Rank</th>
                  <th className="py-3.5 px-4">Student / Team</th>
                  <th className="py-3.5 px-4">Group</th>
                  <th className="py-3.5 px-4 text-right">Slingshot</th>
                  <th className="py-3.5 px-4 text-right">Read Aloud</th>
                  <th className="py-3.5 px-4 text-right">Total</th>
                  <th className="py-3.5 px-4 text-right">Words Read</th>
                  <th className="py-3.5 px-4 text-right">Accuracy</th>
                  <th className="py-3.5 px-4 w-12" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-sm">
                {filtered.map((entry, idx) => {
                  const rank = idx + 1;
                  return (
                    <tr key={entry.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold tabular-nums text-[#1F2421]">
                        {rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : `#${rank}`}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#1F2421]">
                        {entry.studentName}
                      </td>
                      <td className="py-3.5 px-4 text-[#475569] text-xs">
                        {GAME_GROUPS[entry.groupId].title}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#475569]">
                        {entry.slingshotScore}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#059669]">
                        +{entry.readAloudScore}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-[#E14B32]">
                        {entry.totalScore}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#1F2421]">
                        {entry.spokenCount}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#475569]">
                        {entry.accuracyPct}%
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveEntry(entry.id)}
                          aria-label={`Remove ${entry.studentName} from leaderboard`}
                          className="p-1.5 text-[#94A3B8] hover:text-[#DC2626] rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
