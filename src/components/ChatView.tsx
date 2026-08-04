import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, CFProblem } from '../types';
import { SAMPLE_PROBLEMS } from '../utils/cf';
import { 
  Send, 
  Lightbulb, 
  Binary, 
  Code2, 
  Key, 
  Cpu, 
  Sparkles, 
  Trash2, 
  Bot, 
  User, 
  Copy, 
  Check, 
  FileCode,
  Flame,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Menu,
  X
} from 'lucide-react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

interface ChatViewProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  selectedProblem: CFProblem | null;
  setSelectedProblem: (problem: CFProblem | null) => void;
  onUnlockHint: (level: number) => void;
}

// Format math symbols so LaTeX brackets are converted to standard dollar sign math delimiters for KaTeX
function formatMathText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\\\[/g, '$$$$')
    .replace(/\\\]/g, '$$$$')
    .replace(/\\\(/g, '$')
    .replace(/\\\)/g, '$');
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  setMessages,
  selectedProblem,
  setSelectedProblem,
  onUnlockHint,
}) => {
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Load selected problem template into prompt input
  useEffect(() => {
    if (selectedProblem && selectedProblem.statement) {
      const template = `Codeforces Problem ${selectedProblem.id}: ${selectedProblem.name} (${selectedProblem.rating} rating)
Tags: ${selectedProblem.tags.join(', ')}
Constraints: ${selectedProblem.constraints || 'N <= 2*10^5'}

Problem Statement:
${selectedProblem.statement}`;
      setInputPrompt(template);
    }
  }, [selectedProblem]);

  const handleSendMessage = async (customPrompt?: string, actionType?: string) => {
    const textToSend = customPrompt || inputPrompt;
    if (!textToSend.trim() && !actionType) return;

    const userMsgId = Date.now().toString();
    const newMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    if (!customPrompt) setInputPrompt('');
    setIsLoading(true);
    if (isMobileDrawerOpen) setIsMobileDrawerOpen(false);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, text: m.text })),
          prompt: textToSend,
          actionType,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to get response');

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, botMsg]);

      if (actionType === 'hint1') onUnlockHint(1);
      if (actionType === 'hint2') onUnlockHint(2);
      if (actionType === 'hint3') onUnlockHint(3);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: `⚠️ **CP Master Error**: ${err.message || 'Something went wrong while analyzing. Please check your connection or backend status.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleQuickLoadProblem = (prob: typeof SAMPLE_PROBLEMS[0]) => {
    setSelectedProblem(prob as CFProblem);
    const template = `Codeforces Problem ${prob.id}: ${prob.name} (${prob.rating} rating)
Tags: ${prob.tags.join(', ')}
Constraints: ${prob.constraints}

Problem Statement:
${prob.statement}

Sample Input:
${prob.sampleInput}

Sample Output:
${prob.sampleOutput}`;
    setInputPrompt(template);
    if (isMobileDrawerOpen) setIsMobileDrawerOpen(false);
  };

  return (
    <div className="w-full h-full max-w-[1700px] mx-auto flex flex-col lg:flex-row gap-3 overflow-hidden min-h-0">
      
      {/* Desktop Left Sidebar (Visible only on lg screens) */}
      <div 
        className={`hidden lg:flex flex-col gap-3 h-full overflow-y-auto pr-1 transition-all duration-300 ${
          isSidebarCollapsed ? 'w-16' : 'w-80 flex-shrink-0'
        }`}
      >
        {/* Anti-Spoil Coach Control Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            {!isSidebarCollapsed && (
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Flame className="w-4 h-4 text-orange-500" />
                Anti-Spoil Controls
              </span>
            )}
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-all ml-auto"
              title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {!isSidebarCollapsed && (
            <>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                CP Master provides tiered hints without spoiling full code unless requested.
              </p>

              <div className="space-y-2 pt-1">
                <button
                  onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 1 for this problem?', 'hint1')}
                  disabled={isLoading}
                  className="w-full text-left px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-center justify-between transition-all disabled:opacity-50"
                >
                  <span className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    Hint 1: Math & Invariants
                  </span>
                  <span className="text-[10px] bg-amber-500/20 px-1.5 py-0.5 rounded font-mono">Tier 1</span>
                </button>

                <button
                  onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 2 for this problem?', 'hint2')}
                  disabled={isLoading}
                  className="w-full text-left px-3 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-medium flex items-center justify-between transition-all disabled:opacity-50"
                >
                  <span className="flex items-center gap-2">
                    <Binary className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    Hint 2: Algorithm & DS
                  </span>
                  <span className="text-[10px] bg-cyan-500/20 px-1.5 py-0.5 rounded font-mono">Tier 2</span>
                </button>

                <button
                  onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 3 for this problem?', 'hint3')}
                  disabled={isLoading}
                  className="w-full text-left px-3 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-medium flex items-center justify-between transition-all disabled:opacity-50"
                >
                  <span className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-purple-400 flex-shrink-0" />
                    Hint 3: Pseudocode & DP
                  </span>
                  <span className="text-[10px] bg-purple-500/20 px-1.5 py-0.5 rounded font-mono">Tier 3</span>
                </button>

                <button
                  onClick={() => handleSendMessage(inputPrompt || 'Please analyze the constraints and reductions for this problem.', 'analyze_structure')}
                  disabled={isLoading}
                  className="w-full text-left px-3 py-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-medium flex items-center justify-between transition-all disabled:opacity-50"
                >
                  <span className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-blue-400 flex-shrink-0" />
                    Analyze Structure
                  </span>
                  <span className="text-[10px] bg-blue-500/20 px-1.5 py-0.5 rounded font-mono">2400+</span>
                </button>

                <div className="pt-2 border-t border-slate-800">
                  <button
                    onClick={() => handleSendMessage('Give me the final implementation', 'reveal_code')}
                    disabled={isLoading}
                    className="w-full text-left px-3 py-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-800/60 text-red-300 text-xs font-semibold flex items-center justify-between transition-all disabled:opacity-50"
                  >
                    <span className="flex items-center gap-2">
                      <Key className="w-4 h-4 text-red-400 flex-shrink-0" />
                      Give me final implementation
                    </span>
                    <span className="text-[10px] text-red-400 font-mono">C++20</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {isSidebarCollapsed && (
            <div className="flex flex-col gap-2 items-center pt-2">
              <button 
                onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 1 for this problem?', 'hint1')} 
                className="p-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg"
                title="Hint 1: Math & Observations"
              >
                <Lightbulb className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 2 for this problem?', 'hint2')} 
                className="p-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-lg"
                title="Hint 2: Algorithmic Pattern"
              >
                <Binary className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 3 for this problem?', 'hint3')} 
                className="p-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-lg"
                title="Hint 3: Pseudocode & Recurrence"
              >
                <Code2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleSendMessage('Give me the final implementation', 'reveal_code')} 
                className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg"
                title="Give me final implementation"
              >
                <Key className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Quick Problem Selector */}
        {!isSidebarCollapsed && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-sm flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1">
                <FileCode className="w-3.5 h-3.5 text-red-400" />
                Sample Problems
              </span>
            </div>

            <div className="space-y-1.5 overflow-y-auto pr-1 flex-1 text-xs">
              {SAMPLE_PROBLEMS.map((prob) => (
                <button
                  key={prob.id}
                  onClick={() => handleQuickLoadProblem(prob)}
                  className={`w-full text-left p-2 rounded-lg border transition-all flex flex-col space-y-1 ${
                    selectedProblem?.id === prob.id
                      ? 'bg-red-500/10 border-red-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-bold font-mono text-red-400">{prob.id}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 font-mono text-amber-400 font-semibold">
                      {prob.rating}
                    </span>
                  </div>
                  <div className="font-medium truncate text-slate-200 text-[11px]">{prob.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Main Session Screen (Fills 100% height on Mobile and Laptop) */}
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-full overflow-hidden shadow-2xl relative min-h-0">
        
        {/* Session Header Bar */}
        <div className="px-3 sm:px-5 py-2.5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-2.5 sm:space-x-3">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 shadow-sm flex-shrink-0">
              <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-slate-100 flex items-center gap-1.5">
                CP Master Session
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono truncate max-w-[180px] sm:max-w-none">
                2600+ Grandmaster • KaTeX Enabled
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {/* Mobile Hints & Problems Drawer Trigger */}
            <button
              onClick={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
              className="lg:hidden text-xs text-amber-300 px-2.5 py-1.5 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 flex items-center gap-1 transition-all"
              title="Toggle Hints & Problems Drawer"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span className="font-mono text-[11px]">Hints</span>
            </button>

            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="hidden lg:flex text-xs text-slate-300 hover:text-white px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 items-center gap-1.5 transition-all"
              title="Toggle Sidebar Size"
            >
              {isSidebarCollapsed ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              <span className="font-mono">{isSidebarCollapsed ? "Expand View" : "Maximize Screen"}</span>
            </button>

            <button
              onClick={() => setMessages([])}
              className="text-xs text-slate-400 hover:text-red-400 px-2 sm:px-2.5 py-1.5 rounded bg-slate-800/50 hover:bg-red-500/10 border border-slate-700/50 flex items-center gap-1 transition-all"
              title="Clear Session History"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Hint Bar (Always reachable at top on mobile) */}
        <div className="lg:hidden bg-slate-950/80 border-b border-slate-800/80 px-2 py-1.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-shrink-0">
          <button
            onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 1 for this problem?', 'hint1')}
            disabled={isLoading}
            className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-mono whitespace-nowrap flex items-center gap-1 flex-shrink-0"
          >
            <Lightbulb className="w-3 h-3 text-amber-400" /> Hint 1
          </button>
          <button
            onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 2 for this problem?', 'hint2')}
            disabled={isLoading}
            className="px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono whitespace-nowrap flex items-center gap-1 flex-shrink-0"
          >
            <Binary className="w-3 h-3 text-cyan-400" /> Hint 2
          </button>
          <button
            onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 3 for this problem?', 'hint3')}
            disabled={isLoading}
            className="px-2.5 py-1 rounded bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-mono whitespace-nowrap flex items-center gap-1 flex-shrink-0"
          >
            <Code2 className="w-3 h-3 text-purple-400" /> Hint 3
          </button>
          <button
            onClick={() => handleSendMessage('Give me the final implementation', 'reveal_code')}
            disabled={isLoading}
            className="px-2.5 py-1 rounded bg-red-950/60 border border-red-800/60 text-red-300 text-[10px] font-mono font-semibold whitespace-nowrap flex items-center gap-1 flex-shrink-0"
          >
            <Key className="w-3 h-3 text-red-400" /> Final Code
          </button>
        </div>

        {/* Mobile Modal Drawer for Sample Problems & Anti-Spoil */}
        {isMobileDrawerOpen && (
          <div className="lg:hidden absolute inset-0 z-40 bg-slate-950/95 p-4 flex flex-col space-y-4 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider font-mono flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                Anti-Spoil & Sample Problems
              </span>
              <button
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1 rounded bg-slate-800 text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-300 font-mono">Tiered Anti-Spoil Actions</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 1 for this problem?', 'hint1')}
                  className="p-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded text-xs font-mono text-left flex items-center gap-1.5"
                >
                  <Lightbulb className="w-4 h-4 text-amber-400" /> Hint 1: Math
                </button>
                <button
                  onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 2 for this problem?', 'hint2')}
                  className="p-2 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 rounded text-xs font-mono text-left flex items-center gap-1.5"
                >
                  <Binary className="w-4 h-4 text-cyan-400" /> Hint 2: Algo
                </button>
                <button
                  onClick={() => handleSendMessage(inputPrompt || 'Can you give me Hint 3 for this problem?', 'hint3')}
                  className="p-2 bg-purple-500/10 border border-purple-500/30 text-purple-300 rounded text-xs font-mono text-left flex items-center gap-1.5"
                >
                  <Code2 className="w-4 h-4 text-purple-400" /> Hint 3: DP
                </button>
                <button
                  onClick={() => handleSendMessage('Give me the final implementation', 'reveal_code')}
                  className="p-2 bg-red-950/60 border border-red-800 text-red-300 rounded text-xs font-mono text-left flex items-center gap-1.5"
                >
                  <Key className="w-4 h-4 text-red-400" /> Final Code
                </button>
              </div>
            </div>

            <div className="space-y-2 flex-1 flex flex-col min-h-0 pt-2 border-t border-slate-800">
              <span className="text-[11px] font-bold text-slate-300 font-mono">Select Sample Problem</span>
              <div className="space-y-2 overflow-y-auto max-h-60">
                {SAMPLE_PROBLEMS.map((prob) => (
                  <button
                    key={prob.id}
                    onClick={() => handleQuickLoadProblem(prob)}
                    className="w-full text-left p-2.5 rounded-lg border border-slate-800 bg-slate-900 text-xs text-slate-200 flex justify-between items-center"
                  >
                    <div>
                      <span className="font-mono text-red-400 font-bold mr-2">{prob.id}</span>
                      <span>{prob.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-amber-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                      {prob.rating}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Messages Body Area (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 md:p-6 space-y-4 sm:space-y-6 min-h-0">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-4 max-w-2xl mx-auto">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 shadow-xl shadow-red-500/10">
                <Sparkles className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-bold text-slate-100">CP Master Session Screen</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-lg mx-auto">
                  Paste any Codeforces problem statement (from $800$ to $2400+$ rating). Math notation like $O(N \log N)$ and {"$\\sum_{i=1}^N A[i]$"} will render in KaTeX math format.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left pt-2">
                <button
                  onClick={() => handleSendMessage('Can you break down Codeforces 1352C (K-th Not Divisible by n)?')}
                  className="p-3 bg-slate-950/70 hover:bg-slate-800/70 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all hover:border-red-500/50"
                >
                  <div className="font-semibold text-red-400 mb-0.5 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                    Ask for Observations
                  </div>
                  <div className="text-slate-400 text-[11px] truncate">"How to solve 1352C using binary search or math reduction?"</div>
                </button>

                <button
                  onClick={() => handleSendMessage('What is the optimal time complexity when N <= 2*10^5 and Time Limit is 1.0s?')}
                  className="p-3 bg-slate-950/70 hover:bg-slate-800/70 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all hover:border-red-500/50"
                >
                  <div className="font-semibold text-cyan-400 mb-0.5 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    Complexity Analysis
                  </div>
                  <div className="text-slate-400 text-[11px] truncate">"Target Big-O for N = 200,000"</div>
                </button>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-2.5 sm:space-x-3.5 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
                >
                  <div
                    className={`w-7 h-7 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                      isUser
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-red-500/20 text-red-400 border border-red-500/40 shadow-md'
                    }`}
                  >
                    {isUser ? <User className="w-4 h-4 sm:w-5 sm:h-5" /> : <Bot className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </div>

                  <div className={`space-y-1 max-w-[92%] sm:max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center space-x-2 px-1">
                      <span className="text-[11px] sm:text-xs font-bold text-slate-300">
                        {isUser ? 'You' : 'CP Master'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{msg.timestamp}</span>
                    </div>

                    <div
                      className={`p-3 sm:p-4 md:p-5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        isUser
                          ? 'bg-blue-600 text-white rounded-tr-none shadow-lg'
                          : 'bg-slate-950 border border-slate-800/90 text-slate-100 rounded-tl-none shadow-xl'
                      }`}
                    >
                      <div className="markdown-body text-xs sm:text-sm md:text-base leading-relaxed overflow-x-auto space-y-2.5 font-sans">
                        <Markdown
                          remarkPlugins={[remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {formatMathText(msg.text)}
                        </Markdown>
                      </div>

                      {!isUser && (
                        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                          <span className="text-[10px] font-mono text-slate-500">
                            Grandmaster Coach
                          </span>
                          <button
                            onClick={() => copyText(msg.text, msg.id)}
                            className="hover:text-slate-100 flex items-center gap-1 text-[10px] sm:text-[11px] font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {isLoading && (
            <div className="flex items-start space-x-2.5 sm:space-x-3.5">
              <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                <Bot className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
              </div>
              <div className="bg-slate-950 border border-slate-800 p-3 sm:p-4 rounded-2xl rounded-tl-none text-xs text-slate-300 flex items-center space-x-2.5 shadow-xl">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" />
                </div>
                <span className="font-mono text-slate-200 text-[11px] sm:text-xs">CP Master is analyzing problem reductions...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar (Always Pinned at the Bottom of Screen) */}
        <div className="p-2.5 sm:p-3 md:p-4 border-t border-slate-800 bg-slate-950 flex-shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Paste problem statement, ask about edge cases, or share code for CP Master..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-red-500/70 font-sans shadow-inner min-w-0"
            />
            <button
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white px-3.5 py-2.5 sm:px-5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition-all shadow-lg shadow-red-600/30 flex-shrink-0"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </form>
          <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5 px-1 font-mono">
            <span className="hidden sm:inline">Tip: Use Anti-Spoil controls for tiered hints.</span>
            <span className="sm:hidden text-slate-500">CP Master Grandmaster Coach</span>
            <span className="text-slate-300 font-semibold font-mono text-xs text-right">-by Aditya Jadhav</span>
          </div>
        </div>

      </div>

    </div>
  );
};
