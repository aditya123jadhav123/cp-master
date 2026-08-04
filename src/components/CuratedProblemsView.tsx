import React, { useState, useEffect } from 'react';
import { CFProblem, ActiveTab } from '../types';
import { SAMPLE_PROBLEMS, getRatingColorClass } from '../utils/cf';
import { Search, Filter, MessageSquare, ExternalLink, Sparkles, Trophy, Tag, CheckCircle2, RefreshCw } from 'lucide-react';

interface CuratedProblemsViewProps {
  onSelectProblem: (problem: CFProblem) => void;
  setActiveTab: (tab: ActiveTab) => void;
}

export const CuratedProblemsView: React.FC<CuratedProblemsViewProps> = ({
  onSelectProblem,
  setActiveTab,
}) => {
  const [problems, setProblems] = useState<CFProblem[]>(SAMPLE_PROBLEMS as CFProblem[]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRating, setSelectedRating] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchCodeforcesProblems();
  }, []);

  const fetchCodeforcesProblems = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/codeforces/problems');
      if (res.ok) {
        const data = await res.json();
        if (data.problems && data.problems.length > 0) {
          setProblems(data.problems);
        }
      }
    } catch (e) {
      console.warn('Using local fallback set');
    } finally {
      setIsLoading(false);
    }
  };

  const ratingsList = ['all', '800', '1100', '1200', '1300', '1400', '1600', '1700', '1900', '2100+'];
  const popularTags = ['all', 'dp', 'greedy', 'binary search', 'math', 'graphs', 'data structures', 'two pointers', 'strings', 'brute force'];

  const filteredProblems = problems.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    let matchesRating = true;
    if (selectedRating !== 'all') {
      const num = parseInt(selectedRating, 10);
      if (selectedRating === '2100+') {
        matchesRating = (p.rating || 0) >= 2100;
      } else {
        matchesRating = p.rating === num;
      }
    }

    let matchesTag = true;
    if (selectedTag !== 'all') {
      matchesTag = p.tags.includes(selectedTag);
    }

    return matchesSearch && matchesRating && matchesTag;
  });

  const handleAskCoach = (p: CFProblem) => {
    onSelectProblem(p);
    setActiveTab('chat');
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-slate-100">Codeforces Problem Set & Rating ladder</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Browse targeted Codeforces problems. Click "Ask CP Master" to start receiving Anti-Spoil hints and structural complexity breakdowns.
          </p>
        </div>

        <button
          onClick={fetchCodeforcesProblems}
          disabled={isLoading}
          className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-2 self-start md:self-auto border border-slate-700 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Fetch Live CF Problems
        </button>
      </div>

      {/* Filter Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problem name, ID (e.g., 1352C), tag..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500/60"
            />
          </div>

          {/* Rating Ladder Selector */}
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span className="text-xs font-mono text-slate-400 flex-shrink-0">Rating:</span>
            <select
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 font-mono"
            >
              {ratingsList.map((r) => (
                <option key={r} value={r}>
                  {r === 'all' ? 'All Ratings (800 - 2400+)' : `${r} Rating`}
                </option>
              ))}
            </select>
          </div>

          {/* Tag Filter */}
          <div className="flex items-center space-x-2">
            <Tag className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span className="text-xs font-mono text-slate-400 flex-shrink-0">Topic:</span>
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 font-mono capitalize"
            >
              {popularTags.map((t) => (
                <option key={t} value={t}>
                  {t === 'all' ? 'All Algorithmic Topics' : t}
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Problems Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProblems.length === 0 ? (
          <div className="col-span-full bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs font-mono">
            No problems found matching your rating or search parameters. Try adjusting filters.
          </div>
        ) : (
          filteredProblems.map((problem) => {
            const style = getRatingColorClass(problem.rating);
            return (
              <div
                key={problem.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 flex flex-col justify-between space-y-4 transition-all shadow-sm group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                      CF {problem.id}
                    </span>
                    <span
                      className={`text-xs font-bold font-mono px-2 py-0.5 rounded border ${style.bg} ${style.text} ${style.border}`}
                    >
                      {problem.rating ? `${problem.rating} • ${style.label}` : 'Unrated'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-100 group-hover:text-red-400 transition-colors">
                    {problem.name}
                  </h3>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {problem.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-800"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  {problem.contestId ? (
                    <a
                      href={`https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 font-mono transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      CF Page
                    </a>
                  ) : (
                    <span className="text-[10px] text-slate-500 font-mono">Curated CP</span>
                  )}

                  <button
                    onClick={() => handleAskCoach(problem)}
                    className="px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-500 text-white text-xs font-medium flex items-center space-x-1.5 transition-all shadow-sm shadow-red-600/20"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask CP Master</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
