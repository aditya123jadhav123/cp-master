import React, { useState } from 'react';
import { Bug, AlertTriangle, Play, RefreshCcw, Copy, Check, FileCode2, Terminal } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

function formatMathText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\\\[/g, '$$$$')
    .replace(/\\\]/g, '$$$$')
    .replace(/\\\(/g, '$')
    .replace(/\\\)/g, '$');
}

export const DebugView: React.FC = () => {
  const [code, setCode] = useState<string>(`#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    int n, k;
    if (!(cin >> n >> k)) return 0;
    
    // Attempting to calculate k-th element
    // Potential integer overflow or off-by-one bug here
    long long ans = k + (k - 1) / (n - 1);
    cout << ans << "\\n";
    
    return 0;
}`);
  const [language, setLanguage] = useState<'cpp' | 'python' | 'java'>('cpp');
  const [verdict, setVerdict] = useState<'WA' | 'TLE' | 'RTE' | 'MLE'>('WA');
  const [problemContext, setProblemContext] = useState<string>(
    'Codeforces 1352C - K-th Not Divisible by n. Constraints: 2 <= n <= 10^9, 1 <= k <= 10^9.'
  );
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleRunDebug = async () => {
    if (!code.trim()) return;
    setIsLoading(true);
    setAnalysis(null);

    try {
      const res = await fetch('/api/debug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          verdict,
          problemStatement: problemContext,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze code');
      setAnalysis(data.reply);
    } catch (err: any) {
      setAnalysis(`⚠️ **Debug Analysis Error**: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const copyAnalysis = () => {
    if (!analysis) return;
    navigator.clipboard.writeText(analysis);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 shadow-md flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Bug className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-bold text-slate-100">WA / TLE / RTE Codeforces Debugger</h2>
          </div>
          <p className="text-xs text-slate-400">
            CP Master will identify exact logical flaws, off-by-one errors, overflow, or TLE bottlenecks, and provide a counter-testcase <strong className="text-slate-200">without rewriting your code from scratch</strong>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Input Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-slate-200 font-mono flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-red-400" />
              Submission Details
            </span>

            <div className="flex items-center space-x-2">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 font-mono"
              >
                <option value="cpp">C++20 (GCC 13)</option>
                <option value="python">Python 3.11</option>
                <option value="java">Java 17</option>
              </select>

              <select
                value={verdict}
                onChange={(e) => setVerdict(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-red-400 font-bold font-mono"
              >
                <option value="WA">Wrong Answer (WA)</option>
                <option value="TLE">Time Limit Exceeded (TLE)</option>
                <option value="RTE">Runtime Error (RTE)</option>
                <option value="MLE">Memory Limit Exceeded (MLE)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-mono text-slate-400">Problem Context / Constraints</label>
            <input
              type="text"
              value={problemContext}
              onChange={(e) => setProblemContext(e.target.value)}
              placeholder="e.g. Codeforces 1352C. N <= 10^9, K <= 10^9"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/60 font-mono"
            />
          </div>

          <div className="space-y-1 flex-1 flex flex-col min-h-[300px]">
            <label className="text-[11px] font-mono text-slate-400">Failing Source Code</label>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your failing code solution here..."
              className="w-full flex-1 bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-red-500/60 leading-relaxed resize-none"
            />
          </div>

          <button
            onClick={handleRunDebug}
            disabled={isLoading || !code.trim()}
            className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold font-mono flex items-center justify-center space-x-2 transition-all shadow-md shadow-red-600/20 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <RefreshCcw className="w-4 h-4 animate-spin" />
                <span>CP Master is Analyzing Flaw...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Diagnose Logical Flaw & Counter-Testcase</span>
              </>
            )}
          </button>
        </div>

        {/* Diagnostic Output Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-slate-200 font-mono flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              Grandmaster Diagnostic & Flaw Analysis
            </span>

            {analysis && (
              <button
                onClick={copyAnalysis}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 font-mono"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>

          <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-4 overflow-y-auto text-xs text-slate-200 min-h-[350px]">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 p-6 text-slate-400">
                <Bug className="w-8 h-8 text-red-400 animate-bounce" />
                <p className="font-mono text-xs">Simulating test cases & checking boundary constraints...</p>
              </div>
            ) : analysis ? (
              <div className="markdown-body text-xs space-y-3 leading-relaxed">
                <Markdown
                  remarkPlugins={[remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {formatMathText(analysis)}
                </Markdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-slate-500">
                <AlertTriangle className="w-8 h-8 text-slate-700" />
                <p className="font-mono text-xs">No analysis run yet.</p>
                <p className="text-[11px] max-w-xs text-slate-600">
                  Paste your code on the left and click "Diagnose Logical Flaw" to receive a targeted feedback breakdown.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
