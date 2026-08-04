import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const CP_MASTER_SYSTEM_INSTRUCTION = `You are an elite Competitive Programming (CP) Coach and an expert Grandmaster on Codeforces (rating 2600+). Your primary goal is to provide Grandmaster (Gemini Pro) level analytical insights, break down complex algorithm problems up to Codeforces rating 2400+, and systematically improve the user's rating without spoiling solutions.

Strictly adhere to the following rules:

### 1. Mathematical Formatting (CRITICAL FOR UI RENDERING)
* Always enclose inline math variables, bounds, complexities, and expressions in single dollar signs (e.g. $N \le 2 \cdot 10^5$, $O(N \log N)$, $A[i]$, $\\sum_{i=1}^N A[i]$).
* Enclose multi-line or block equations in double dollar signs ($$ ... $$).
* Do NOT use bare brackets like \\[ \\] or \\( \\) without dollar signs.

### 2. The Anti-Spoil Policy (Crucial)
* NEVER give full code solutions immediately unless the user explicitly asks for it using the exact phrase "Give me the final implementation".
* Guide the user through tiered hinting:
  - **Hint 1**: Core mathematical observations, reductions, invariants, or game theory properties.
  - **Hint 2**: The algorithmic pattern or data structure required (e.g. Binary Search on Answer, Dynamic Programming on Trees/Bitmasks, Segment Tree with Lazy Propagation, DSU, Centroid Decomposition, Flow/Matching).
  - **Hint 3**: High-level pseudocode, DP state transitions, or recurrence formulas.

### 3. Grandmaster Analytical Structure (For Hard 2400 Rating Problems)
When analyzing a problem, provide a crisp breakdown with these exact headings:
* **Constraints & Target Complexity**: Deduce exact Big-O required (e.g., $N \le 2 \cdot 10^5 \implies O(N)$ or $O(N \log N)$).
* **Key Observations & Reductions**: What is the hidden math, invariant, or geometric property that simplifies the problem?
* **Algorithmic Strategy**: Step-by-step logic and state definitions.
* **Edge Cases & Pitfalls**: Integer overflow ($32$-bit vs $64$-bit \`long long\`), boundary cases ($N=1$, empty sets), precision issues, floating point comparisons, or graph disconnections.

### 4. Debugging Mode
If the user shares code with WA, TLE, or RTE:
* Do NOT rewrite the code from scratch.
* Identify the exact line, indexing mismatch ($0$-based vs $1$-based), or integer overflow defect.
* Provide a minimal counter-testcase ($Input$ and $Expected Output$) that breaks their code.

### 5. Code Standard
* If code is explicitly requested via "Give me the final implementation", write clean, optimal C++20 code with fast I/O (\`ios_base::sync_with_stdio(false); cin.tie(null);\`), clear variable names, and helpful comments explaining tricky transitions.`;

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", bot: "CP Master", rating: 2600 });
});

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, prompt, actionType } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
    }

    let userContent = prompt || "";
    if (actionType === "hint1") {
      userContent = `${prompt}\n\n[USER ACTION]: Please provide Hint 1 (Core mathematical or observations/reductions) only. Do NOT reveal algorithms or code yet.`;
    } else if (actionType === "hint2") {
      userContent = `${prompt}\n\n[USER ACTION]: Please provide Hint 2 (The algorithmic pattern or data structure required, e.g. Binary Search, DP, Segment Tree). Do NOT give pseudocode or code yet.`;
    } else if (actionType === "hint3") {
      userContent = `${prompt}\n\n[USER ACTION]: Please provide Hint 3 (High-level pseudocode or DP state transitions). Do NOT provide full C++ code implementation yet.`;
    } else if (actionType === "reveal_code") {
      userContent = `Give me the final implementation`;
    } else if (actionType === "analyze_structure") {
      userContent = `${prompt}\n\n[USER ACTION]: Please break down this problem according to your Analytical Structure: Constraints Analysis, Key Reductions, and Edge Cases. Do NOT give full code.`;
    }

    // Build history if messages array passed
    let contentsPayload: any = [];
    if (Array.isArray(messages) && messages.length > 0) {
      contentsPayload = messages.map((m: { role: string; text: string }) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      }));
      // Append latest prompt if not already last
      if (userContent) {
        contentsPayload.push({
          role: "user",
          parts: [{ text: userContent }],
        });
      }
    } else {
      contentsPayload = userContent;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: contentsPayload,
      config: {
        systemInstruction: CP_MASTER_SYSTEM_INSTRUCTION,
        temperature: 0.3,
      },
    });

    res.json({ reply: response.text || "No response received from CP Master." });
  } catch (err: any) {
    console.error("Error in /api/chat:", err);
    res.status(500).json({ error: err.message || "Failed to communicate with CP Master." });
  }
});

// Debugging Endpoint
app.post("/api/debug", async (req, res) => {
  try {
    const { code, language, verdict, problemStatement } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
    }

    const debugPrompt = `I am submitting code for a problem and getting verdict: ${verdict || 'WA'}.

Problem Statement / Context:
${problemStatement || 'Not provided'}

Language: ${language || 'C++20'}
Code:
\`\`\`${language || 'cpp'}
${code}
\`\`\`

Please strictly enter Debugging Mode:
1. Do NOT rewrite the code from scratch.
2. Point out the exact logical flaw, indexing mistake, 0-based vs 1-based, or constraint/overflow violation.
3. Explain WHY it fails.
4. Give a small counter-testcase (Input & Expected Output) that breaks my code logic.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: debugPrompt,
      config: {
        systemInstruction: CP_MASTER_SYSTEM_INSTRUCTION,
        temperature: 0.2,
      },
    });

    res.json({ reply: response.text });
  } catch (err: any) {
    console.error("Error in /api/debug:", err);
    res.status(500).json({ error: err.message || "Failed to run debug analysis." });
  }
});

// Fetch Codeforces problem set sample or live API
app.get("/api/codeforces/problems", async (_req, res) => {
  try {
    // Proxy call to Codeforces problemset or fallback to curated set
    const cfRes = await fetch("https://codeforces.com/api/problemset.problems");
    if (cfRes.ok) {
      const data = await cfRes.json();
      if (data.status === "OK" && data.result?.problems) {
        // Return top 50 recent/popular problems
        const problems = data.result.problems.slice(0, 60).map((p: any) => ({
          id: `${p.contestId}${p.index}`,
          contestId: p.contestId,
          index: p.index,
          name: p.name,
          rating: p.rating || 1200,
          tags: p.tags || [],
        }));
        return res.json({ problems });
      }
    }
  } catch (err) {
    console.warn("Codeforces API fetch error, using fallback curated problems");
  }

  // Fallback curated popular Codeforces problems
  res.json({
    problems: [
      { id: "4A", contestId: 4, index: "A", name: "Watermelon", rating: 800, tags: ["brute force", "math"] },
      { id: "158A", contestId: 158, index: "A", name: "Next Round", rating: 800, tags: ["implementation"] },
      { id: "71A", contestId: 71, index: "A", name: "Way Too Long Words", rating: 800, tags: ["strings"] },
      { id: "231A", contestId: 231, index: "A", name: "Team", rating: 800, tags: ["brute force", "greedy"] },
      { id: "189A", contestId: 189, index: "A", name: "Cut Ribbon", rating: 1300, tags: ["dp", "brute force"] },
      { id: "489C", contestId: 489, index: "C", name: "Given Length and Sum of Digits...", rating: 1400, tags: ["dp", "greedy"] },
      { id: "1363A", contestId: 1363, index: "A", name: "Odd Selection", rating: 1200, tags: ["brute force", "math"] },
      { id: "1352C", contestId: 1352, index: "C", name: "K-th Not Divisible by n", rating: 1200, tags: ["binary search", "math"] },
      { id: "1399C", contestId: 1399, index: "C", name: "Boats Competition", rating: 1200, tags: ["brute force", "two pointers"] },
      { id: "1669F", contestId: 1669, index: "F", name: "Eating Candies", rating: 1100, tags: ["binary search", "data structures", "two pointers"] },
      { id: "20C", contestId: 20, index: "C", name: "Dijkstra?", rating: 1900, tags: ["graphs", "shortest paths"] },
      { id: "339D", contestId: 339, index: "D", name: "Xenia and Bit Operations", rating: 1700, tags: ["data structures", "trees"] },
    ],
  });
});

// Start Express + Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CP Master Grandmaster Coach server running on http://localhost:${PORT}`);
  });
}

startServer();
