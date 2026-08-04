import React from 'react';
import { ActiveTab } from '../types';
import { 
  MessageSquare, 
  BookOpen, 
  Bug, 
  Trophy, 
  Code2, 
  Calculator, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  hintsUnlockedCount: number;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'chat', label: 'CP Master Chat', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'curated', label: 'Problem Set', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'debug', label: 'WA/TLE Debugger', icon: <Bug className="w-4 h-4" /> },
    { id: 'tracker', label: 'Practice Tracker', icon: <Trophy className="w-4 h-4" /> },
    { id: 'templates', label: 'C++ Templates', icon: <Code2 className="w-4 h-4" /> },
    { id: 'complexity', label: 'Complexity Estimator', icon: <Calculator className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 flex-shrink-0 z-50">
      <div className="max-w-[1700px] mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo & Persona Info */}
          <div className="flex items-center space-x-2.5 sm:space-x-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-red-600 via-orange-500 to-amber-400 p-0.5 shadow-lg shadow-red-500/20 flex-shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-1.5 sm:space-x-2 flex-wrap">
                <h1 className="font-bold text-sm sm:text-lg tracking-tight text-white flex items-center gap-1.5 sm:gap-2">
                  CP Master
                  <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-mono">
                    2600+ Grandmaster
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono shadow-sm">
                    for IIT students
                  </span>
                </h1>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-400 hidden xs:flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400 inline" />
                Anti-Spoil Tiered Hints & Complexity Analysis
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center space-x-1">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-red-500/10 text-red-400 border border-red-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Target Rating Tag */}
          <div className="flex items-center space-x-2">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] font-mono text-slate-400">Target Rating</div>
              <div className="text-xs font-bold text-amber-400 font-mono">1400 → 1900+</div>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Bar */}
        <div className="flex lg:hidden overflow-x-auto pb-2 space-x-1 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-red-500/10 text-red-400 border border-red-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-800/40'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
