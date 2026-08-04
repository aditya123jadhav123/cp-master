/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ActiveTab, ChatMessage, CFProblem, PracticeLog } from './types';
import { Header } from './components/Header';
import { ChatView } from './components/ChatView';
import { CuratedProblemsView } from './components/CuratedProblemsView';
import { DebugView } from './components/DebugView';
import { TrackerView } from './components/TrackerView';
import { TemplatesView } from './components/TemplatesView';
import { ComplexityCalculator } from './components/ComplexityCalculator';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [selectedProblem, setSelectedProblem] = useState<CFProblem | null>(null);
  const [totalHintsUnlocked, setTotalHintsUnlocked] = useState<number>(0);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Hello! I am **CP Master**, your dedicated competitive programming coach and Codeforces Grandmaster (rating 2600+). 

### How I Coach You:
1. **The Anti-Spoil Policy**: I won't spoil full solutions right away. I'll guide you through tiered hints:
   - **Hint 1**: Core math observations / reductions.
   - **Hint 2**: Algorithmic pattern & data structure required.
   - **Hint 3**: High-level pseudocode & DP transitions.
   - *To reveal full code, click the button or say "Give me the final implementation".*
2. **Analytical Structure**: Send me any Codeforces problem statement to receive a breakdown of **Constraints Analysis**, **Key Reductions**, and **Edge Cases**.
3. **Debugging Mode**: If your code gives WA, TLE, or RTE, share it with me in the **WA/TLE Debugger** tab — I'll identify the logical flaw and give a counter-testcase without rewriting your code.

Paste a problem statement or choose one from the **Problem Set** tab to begin!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [logs, setLogs] = useState<PracticeLog[]>([
    {
      id: '1',
      problemId: '1352C',
      problemName: 'K-th Not Divisible by n',
      rating: 1200,
      tags: ['binary search', 'math'],
      status: 'solved_with_hints',
      hintsUnlocked: 1,
      date: new Date().toLocaleDateString(),
      notes: 'Offset formula for skipped multiples: ans = k + (k - 1) / (n - 1)',
    },
  ]);

  const handleUnlockHint = (level: number) => {
    setTotalHintsUnlocked((prev) => prev + 1);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-red-500/30 selection:text-red-200">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hintsUnlockedCount={totalHintsUnlocked}
      />

      <main className="flex-1 overflow-hidden flex flex-col min-h-0 relative p-1 sm:p-2 md:p-3">
        {activeTab === 'chat' && (
          <ChatView
            messages={messages}
            setMessages={setMessages}
            selectedProblem={selectedProblem}
            setSelectedProblem={setSelectedProblem}
            onUnlockHint={handleUnlockHint}
          />
        )}

        {activeTab === 'curated' && (
          <div className="h-full overflow-y-auto">
            <CuratedProblemsView
              onSelectProblem={(prob) => {
                setSelectedProblem(prob);
                setActiveTab('chat');
              }}
              setActiveTab={setActiveTab}
            />
          </div>
        )}

        {activeTab === 'debug' && (
          <div className="h-full overflow-y-auto">
            <DebugView />
          </div>
        )}

        {activeTab === 'tracker' && (
          <div className="h-full overflow-y-auto">
            <TrackerView
              logs={logs}
              setLogs={setLogs}
              totalHintsUnlocked={totalHintsUnlocked}
            />
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="h-full overflow-y-auto">
            <TemplatesView />
          </div>
        )}

        {activeTab === 'complexity' && (
          <div className="h-full overflow-y-auto">
            <ComplexityCalculator />
          </div>
        )}
      </main>
    </div>
  );
}
