import React, { useState } from 'react';
import { Copy, Check, Code2, Terminal, Zap, ShieldAlert } from 'lucide-react';

interface TemplateItem {
  id: string;
  title: string;
  description: string;
  complexity: string;
  code: string;
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'fast_io',
    title: 'C++20 Fast I/O & CP Starter Boilerplate',
    description: 'Standard Codeforces template with standard C++20 fast I/O, type shortcuts, and debug macros.',
    complexity: 'O(1) setup',
    code: `#include <bits/stdc++.h>
using namespace std;

#define FAST_IO ios_base::sync_with_stdio(false); cin.tie(NULL);
#define all(x) (x).begin(), (x).end()
#define pb push_back

using ll = long long;
using pii = pair<int, int>;
using pll = pair<long long, long long>;
using vi = vector<int>;
using vll = vector<long long>;

const int INF = 1e9 + 7;
const ll LINF = 1e18 + 7;
const int MOD = 1e9 + 7;

void solve() {
    int n;
    if (!(cin >> n)) return;
    vll a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }
    
    // Core Logic Here
    
}

int main() {
    FAST_IO;
    int t = 1;
    cin >> t; // Comment out if single testcase
    while (t--) {
        solve();
    }
    return 0;
}`
  },
  {
    id: 'binsearch',
    title: 'Binary Search on Answer Pattern',
    description: 'Monotonic predicate search for finding minimum/maximum valid parameter.',
    complexity: 'O(N log(MAX_VAL))',
    code: `ll low = 1, high = 1e18, ans = -1;

auto check = [&](ll mid) -> bool {
    // Return true if 'mid' satisfies problem condition
    ll count = 0;
    // ... calculate ...
    return count >= k;
};

while (low <= high) {
    ll mid = low + (high - low) / 2;
    if (check(mid)) {
        ans = mid;
        high = mid - 1; // Try smaller valid answer
    } else {
        low = mid + 1;  // Try larger answer
    }
}
cout << ans << "\\n";`
  },
  {
    id: 'dsu',
    title: 'Disjoint Set Union (DSU / Union-Find)',
    description: 'DSU with path compression and union by rank.',
    complexity: 'O(α(N)) per operation (~O(1))',
    code: `struct DSU {
    vector<int> parent, rank, sz;
    DSU(int n) {
        parent.resize(n + 1);
        iota(parent.begin(), parent.end(), 0);
        rank.assign(n + 1, 0);
        sz.assign(n + 1, 1);
    }
    int find(int i) {
        if (parent[i] == i) return i;
        return parent[i] = find(parent[i]);
    }
    bool unite(int i, int j) {
        int root_i = find(i);
        int root_j = find(j);
        if (root_i != root_j) {
            if (rank[root_i] < rank[root_j]) swap(root_i, root_j);
            parent[root_j] = root_i;
            sz[root_i] += sz[root_j];
            if (rank[root_i] == rank[root_j]) rank[root_i]++;
            return true;
        }
        return false;
    }
    bool same(int i, int j) { return find(i) == find(j); }
    int size(int i) { return sz[find(i)]; }
};`
  },
  {
    id: 'segtree',
    title: 'Segment Tree (Point Update, Range Sum Query)',
    description: '1-based Segment tree supporting O(log N) updates and range queries.',
    complexity: 'Build O(N), Query O(log N)',
    code: `struct SegTree {
    int n;
    vector<long long> tree;
    SegTree(int n) : n(n), tree(4 * n, 0) {}

    void update(int node, int start, int end, int idx, long long val) {
        if (start == end) {
            tree[node] = val;
            return;
        }
        int mid = (start + end) / 2;
        if (start <= idx && idx <= mid) update(2 * node, start, mid, idx, val);
        else update(2 * node + 1, mid + 1, end, idx, val);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }

    long long query(int node, int start, int end, int l, int r) {
        if (r < start || end < l) return 0;
        if (l <= start && end <= r) return tree[node];
        int mid = (start + end) / 2;
        return query(2 * node, start, mid, l, r) + query(2 * node + 1, mid + 1, end, l, r);
    }
};`
  },
  {
    id: 'dijkstra',
    title: 'Dijkstra Shortest Path algorithm',
    description: 'Priority queue implementation for weighted non-negative edge graphs.',
    complexity: 'O((V + E) log V)',
    code: `struct Edge {
    int to;
    long long weight;
};

const long long LINF = 1e18;

vector<long long> dijkstra(int start, int n, const vector<vector<Edge>>& adj) {
    vector<long long> dist(n + 1, LINF);
    using pli = pair<long long, int>;
    priority_queue<pli, vector<pli>, greater<pli>> pq;

    dist[start] = 0;
    pq.push({0, start});

    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();

        if (d > dist[u]) continue;

        for (const auto& edge : adj[u]) {
            if (dist[u] + edge.weight < dist[edge.to]) {
                dist[edge.to] = dist[u] + edge.weight;
                pq.push({dist[edge.to], edge.to});
            }
        }
    }
    return dist;
}`
  },
  {
    id: 'binpow',
    title: 'Modular Exponentiation & Inverse (nCr % MOD)',
    description: 'Binary exponentiation for large modular powering and Fermat Little Theorem modular inverse.',
    complexity: 'O(log EXP)',
    code: `long long binpow(long long a, long long b, long long mod = 1e9 + 7) {
    a %= mod;
    long long res = 1;
    while (b > 0) {
        if (b & 1) res = (__int128)res * a % mod;
        a = (__int128)a * a % mod;
        b >>= 1;
    }
    return res;
}

long long modInverse(long long n, long long mod = 1e9 + 7) {
    return binpow(n, mod - 2, mod);
}`
  }
];

export const TemplatesView: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 shadow-md flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <Code2 className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-bold text-slate-100">C++20 Fast I/O & Algorithm Templates</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Optimized C++20 standard competitive programming templates. Clean, modern, fast, and test-proven.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TEMPLATES.map((tmpl) => (
          <div
            key={tmpl.id}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 md:p-5 shadow-sm space-y-3 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-slate-100 font-mono">{tmpl.title}</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-amber-400 border border-slate-800">
                  {tmpl.complexity}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">{tmpl.description}</p>

              <div className="relative group">
                <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 font-mono overflow-x-auto max-h-[250px] leading-relaxed">
                  {tmpl.code}
                </pre>
                <button
                  onClick={() => copyCode(tmpl.code, tmpl.id)}
                  className="absolute top-2 right-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1 border border-slate-700 transition-all shadow"
                >
                  {copiedId === tmpl.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Template</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
