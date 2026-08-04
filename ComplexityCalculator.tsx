import React, { useState } from 'react';
import { Calculator, Cpu, Zap, AlertCircle, CheckCircle2, Flame } from 'lucide-react';

interface ComplexityAdvice {
  targetComplexity: string;
  maxOps: string;
  allowedAlgorithms: string[];
  explanation: string;
  warning?: string;
}

export const ComplexityCalculator: React.FC = () => {
  const [nVal, setNVal] = useState<string>('200000');
  const [timeLimitSec, setTimeLimitSec] = useState<number>(1.0);

  const getNAdvice = (n: number, timeLimit: number): ComplexityAdvice => {
    const opsLimit = timeLimit * 1e8; // ~10^8 ops/sec in C++20

    if (n <= 12) {
      return {
        targetComplexity: 'O(N!) or O(2^N * N)',
        maxOps: `~${n <= 12 ? [1,1,2,6,24,120,720,5040,40320,362880,3628800,39916800,479001600][n] || '4.7*10^8' : 'Too large'} ops`,
        allowedAlgorithms: ['Brute force permutations (std::next_permutation)', 'Bitmask DP', 'Backtracking with pruning'],
        explanation: 'Very small constraint. Exhaustive search over all permutations is feasible.',
      };
    } else if (n <= 22) {
      return {
        targetComplexity: 'O(2^N) or O(2^N * N)',
        maxOps: `~${Math.pow(2, n).toLocaleString()} ops`,
        allowedAlgorithms: ['Bitmask DP / Subset DP', 'Meet-in-the-Middle (N <= 40 -> 2^(N/2) = 2^20)', 'Exhaustive Subset Generation'],
        explanation: 'Constraints N <= 20-22 mean exponential algorithms fit under time limit.',
      };
    } else if (n <= 100) {
      return {
        targetComplexity: 'O(N^4) or O(N^3)',
        maxOps: `~${Math.pow(n, 3).toLocaleString()} ops`,
        allowedAlgorithms: ['Floyd-Warshall Shortest Path', '3D / 4D Dynamic Programming', 'Matrix Multiplication'],
        explanation: 'O(N^3) yields 1,000,000 operations, comfortably passing 1.0s.',
      };
    } else if (n <= 2000) {
      return {
        targetComplexity: 'O(N^2)',
        maxOps: `~${Math.pow(n, 2).toLocaleString()} ops`,
        allowedAlgorithms: ['2D Dynamic Programming', 'All-Pairs Shortest Path (N iterations Dijkstra)', 'Nested Loops Brute Force', 'Bubble/Insertion Sort'],
        explanation: 'N = 2,000 gives 4 * 10^6 operations. Fits in 1.0s easily. Note: N = 5,000 -> 2.5 * 10^7 (borderline).',
      };
    } else if (n <= 300000) {
      return {
        targetComplexity: 'O(N log N) or O(N)',
        maxOps: `~${(n * Math.log2(n)).toFixed(0)} ops (N log N)`,
        allowedAlgorithms: [
          'Binary Search / Two Pointers',
          'Sorting + Greedy',
          'Segment Tree / Fenwick Tree / DSU',
          'Dijkstra / BFS / DFS Graph Traversal',
          'Prefix Sums / HashMap / Frequency Arrays'
        ],
        explanation: `N = ${n.toLocaleString()} requires O(N) or O(N log N). Standard Codeforces 10^5 to 3*10^5 constraint.`,
      };
    } else if (n <= 10000000) {
      return {
        targetComplexity: 'O(N) or O(N log log N)',
        maxOps: `~${n.toLocaleString()} ops`,
        allowedAlgorithms: [
          'Linear Scan / Single Pass Greedy',
          'Sieve of Eratosthenes (Prime Sieve)',
          'Two Pointers / Sliding Window',
          'Fast I/O Required!'
        ],
        explanation: 'N = 10^7 requires strictly O(N) single pass. Avoid map/set (O(log N) overhead). Use raw arrays/vectors.',
        warning: 'Use ios_base::sync_with_stdio(false); cin.tie(NULL); and \\n instead of std::endl!',
      };
    } else {
      return {
        targetComplexity: 'O(log N) or O(1)',
        maxOps: `~${Math.log2(n).toFixed(0)} ops`,
        allowedAlgorithms: [
          'Binary Search on Answer / Mathematical Reduction',
          'Digit DP / Matrix Exponentiation',
          'Euclidean GCD / Modulo Arithmetic',
          'Direct Formula (O(1))'
        ],
        explanation: 'Large constraints (N >= 10^9) mean you cannot iterate through N. Must solve mathematically or via binary search.',
      };
    }
  };

  const parsedN = parseInt(nVal.replace(/[^0-9]/g, ''), 10) || 200000;
  const advice = getNAdvice(parsedN, timeLimitSec);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 shadow-md flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <Calculator className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-bold text-slate-100">Time Complexity & Constraint Deductions</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Determine target Big-O time complexity and algorithm candidates directly from Codeforces problem constraints.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Input Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-200 font-mono border-b border-slate-800 pb-3 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-red-400" />
            Input Problem Constraints
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-mono text-slate-400">Value of N (Input Size)</label>
              <input
                type="text"
                value={nVal}
                onChange={(e) => setNVal(e.target.value)}
                placeholder="200000"
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-red-500/60"
              />
              <div className="flex flex-wrap gap-1 mt-2">
                {['20', '500', '2000', '200000', '1000000', '1000000000'].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setNVal(preset)}
                    className="text-[10px] font-mono px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-all"
                  >
                    N = {parseInt(preset).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400">Codeforces Time Limit (Seconds)</label>
              <select
                value={timeLimitSec}
                onChange={(e) => setTimeLimitSec(parseFloat(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-red-500/60"
              >
                <option value={0.5}>0.5 Seconds (~5 * 10^7 ops)</option>
                <option value={1.0}>1.0 Second (~1 * 10^8 ops - Standard)</option>
                <option value={2.0}>2.0 Seconds (~2 * 10^8 ops)</option>
                <option value={3.0}>3.0 Seconds (~3 * 10^8 ops)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Analysis Output */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 font-mono flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Target Complexity Breakdown for N = {parsedN.toLocaleString()}
            </h3>
            <span className="text-xs font-bold font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-800/60">
              Target: {advice.targetComplexity}
            </span>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2">
              <div className="text-xs font-mono text-slate-400">Estimated Operations</div>
              <div className="text-base font-bold font-mono text-amber-400">{advice.maxOps}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{advice.explanation}</p>
            </div>

            {advice.warning && (
              <div className="bg-red-950/40 border border-red-800/60 rounded-lg p-3 text-xs text-red-300 flex items-start gap-2 font-mono">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <span>{advice.warning}</span>
              </div>
            )}

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-200 font-mono">Recommended Algorithmic Approaches & Data Structures:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {advice.allowedAlgorithms.map((algo) => (
                  <div
                    key={algo}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-300 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>{algo}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
