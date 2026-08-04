import React, { useState } from 'react';
import { PracticeLog } from '../types';
import { Trophy, Plus, CheckCircle, Lightbulb, Flame, Award, Calendar, Trash2 } from 'lucide-react';
import { getRatingColorClass } from '../utils/cf';

interface TrackerViewProps {
  logs: PracticeLog[];
  setLogs: React.Dispatch<React.SetStateAction<PracticeLog[]>>;
  totalHintsUnlocked: number;
}

export const TrackerView: React.FC<TrackerViewProps> = ({
  logs,
  setLogs,
  totalHintsUnlocked,
}) => {
  const [problemName, setProblemName] = useState('');
  const [problemId, setProblemId] = useState('');
  const [rating, setRating] = useState<number>(1200);
  const [tags, setTags] = useState('dp, binary search');
  const [status, setStatus] = useState<PracticeLog['status']>('solved_unassisted');
  const [hintsUnlocked, setHintsUnlocked] = useState(0);
  const [notes, setNotes] = useState('');

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemName.trim()) return;

    const newLog: PracticeLog = {
      id: Date.now().toString(),
      problemId: problemId || 'Custom',
      problemName,
      rating,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      status,
      hintsUnlocked,
      date: new Date().toLocaleDateString(),
      notes,
    };

    setLogs([newLog, ...logs]);
    setProblemName('');
    setProblemId('');
    setNotes('');
  };

  const handleDeleteLog = (id: string) => {
    setLogs(logs.filter((l) => l.id !== id));
  };

  const totalSolved = logs.filter((l) => l.status === 'solved_unassisted' || l.status === 'solved_with_hints').length;
  const unassistedSolved = logs.filter((l) => l.status === 'solved_unassisted').length;
  const avgRating = logs.length > 0 ? Math.round(logs.reduce((acc, curr) => acc + curr.rating, 0) / logs.length) : 0;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Stats Summary Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-white">{totalSolved}</div>
            <div className="text-xs text-slate-400">Total Solved Problems</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-emerald-400">{unassistedSolved}</div>
            <div className="text-xs text-slate-400">Solved Unassisted</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-amber-400">{totalHintsUnlocked}</div>
            <div className="text-xs text-slate-400">Total Hints Unlocked</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center space-x-3">
          <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-purple-400">{avgRating || 1200}</div>
            <div className="text-xs text-slate-400">Avg Practice Rating</div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Log Form */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Plus className="w-4 h-4 text-red-400" />
            <h3 className="text-sm font-bold text-slate-200 font-mono">Log Solved Problem</h3>
          </div>

          <form onSubmit={handleAddLog} className="space-y-3">
            <div>
              <label className="text-[11px] font-mono text-slate-400">Problem Name</label>
              <input
                type="text"
                required
                value={problemName}
                onChange={(e) => setProblemName(e.target.value)}
                placeholder="e.g. K-th Not Divisible by n"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-mono text-slate-400">CF ID</label>
                <input
                  type="text"
                  value={problemId}
                  onChange={(e) => setProblemId(e.target.value)}
                  placeholder="1352C"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400">Difficulty Rating</label>
                <input
                  type="number"
                  step="100"
                  value={rating}
                  onChange={(e) => setRating(parseInt(e.target.value, 10) || 1200)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400">Outcome Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 font-mono"
              >
                <option value="solved_unassisted">✅ Solved Unassisted</option>
                <option value="solved_with_hints">💡 Solved With CP Master Hints</option>
                <option value="viewed_solution">📖 Viewed Final Implementation</option>
                <option value="in_progress">⏳ In Progress</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-mono text-slate-400">Hints Unlocked</label>
                <select
                  value={hintsUnlocked}
                  onChange={(e) => setHintsUnlocked(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 font-mono"
                >
                  <option value={0}>0 Hints</option>
                  <option value={1}>1 Hint (Math)</option>
                  <option value={2}>2 Hints (DS/Pattern)</option>
                  <option value={3}>3 Hints (Pseudocode)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400">Topic Tags</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="dp, math"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400">Key takeaway / Lesson learned</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Always check 64-bit integer overflow when multiplying N * (N-1)"
                className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 resize-none h-20"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-red-600 hover:bg-red-500 text-white font-medium text-xs rounded transition-all shadow"
            >
              Save to Practice Log
            </button>
          </form>
        </div>

        {/* Practice Logs List */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 font-mono">Recent Solved Problem History</h3>
            <span className="text-xs text-slate-400 font-mono">{logs.length} Logged</span>
          </div>

          <div className="space-y-3">
            {logs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 font-mono text-xs">
                No practice logs recorded yet. Add your solved problems to track your progress towards 1900+ Expert/Master rating!
              </div>
            ) : (
              logs.map((log) => {
                const style = getRatingColorClass(log.rating);
                return (
                  <div
                    key={log.id}
                    className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-2 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-red-400">{log.problemId}</span>
                        <h4 className="text-xs font-bold text-slate-100">{log.problemName}</h4>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${style.bg} ${style.text} ${style.border}`}>
                          {log.rating}
                        </span>
                        <button
                          onClick={() => handleDeleteLog(log.id)}
                          className="text-slate-500 hover:text-red-400 transition-colors"
                          title="Delete Log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="text-emerald-400 font-mono bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
                        {log.status === 'solved_unassisted' && '✅ Solved Unassisted'}
                        {log.status === 'solved_with_hints' && `💡 Solved (${log.hintsUnlocked} Hint)`}
                        {log.status === 'viewed_solution' && '📖 Solution Viewed'}
                        {log.status === 'in_progress' && '⏳ In Progress'}
                      </span>

                      <span className="text-slate-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {log.date}
                      </span>

                      {log.tags.map((t) => (
                        <span key={t} className="text-[10px] font-mono bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>

                    {log.notes && (
                      <p className="text-xs text-slate-300 bg-slate-900/80 p-2 rounded border border-slate-800/80 italic font-sans">
                        "{log.notes}"
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
