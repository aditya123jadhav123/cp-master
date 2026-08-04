export function getRatingColorClass(rating?: number): { text: string; bg: string; border: string; label: string } {
  if (!rating) return { text: "text-gray-400", bg: "bg-gray-800/60", border: "border-gray-700", label: "Unrated" };
  if (rating < 1200) return { text: "text-gray-300", bg: "bg-gray-800/80", border: "border-gray-600", label: "Newbie" };
  if (rating < 1400) return { text: "text-emerald-400", bg: "bg-emerald-950/50", border: "border-emerald-800/50", label: "Pupil" };
  if (rating < 1600) return { text: "text-cyan-400", bg: "bg-cyan-950/50", border: "border-cyan-800/50", label: "Specialist" };
  if (rating < 1900) return { text: "text-blue-400", bg: "bg-blue-950/50", border: "border-blue-800/50", label: "Expert" };
  if (rating < 2100) return { text: "text-purple-400", bg: "bg-purple-950/50", border: "border-purple-800/50", label: "Candidate Master" };
  if (rating < 2300) return { text: "text-amber-400", bg: "bg-amber-950/50", border: "border-amber-800/50", label: "Master" };
  if (rating < 2400) return { text: "text-orange-400", bg: "bg-orange-950/50", border: "border-orange-800/50", label: "International Master" };
  if (rating < 3000) return { text: "text-red-400", bg: "bg-red-950/50", border: "border-red-800/50", label: "Grandmaster" };
  return { text: "text-red-500 font-extrabold animate-pulse", bg: "bg-red-950/80", border: "border-red-600", label: "Legendary Grandmaster" };
}

export const SAMPLE_PROBLEMS = [
  {
    id: "4A",
    contestId: 4,
    index: "A",
    name: "Watermelon",
    rating: 800,
    tags: ["brute force", "math"],
    constraints: "1 <= w <= 100",
    statement: "One hot summer day Pete and his friend Billy decided to buy a watermelon. They chose the biggest and the ripest one, in their opinion. After that the watermelon was weighed, and the scales showed w kilos. They rushed home, dying of thirst, and decided to divide the berry, however they faced a hard problem.\n\nPete and Billy are great fans of even numbers, that's why they want to divide the watermelon in such a way that each of the two parts weighs even number of kilos, at the same time it is not obligatory that the parts are equal. Pete and Billy are extremely tired and want to start their meal as soon as possible, that's why you should help them and find out, if they can divide the watermelon the way they want. For sure, each of them should get a part of positive weight.\n\nOutput 'YES' if they can divide the watermelon into two parts, each weighing an even number of kilos; and 'NO' in the opposite case.",
    sampleInput: "8",
    sampleOutput: "YES"
  },
  {
    id: "158A",
    contestId: 158,
    index: "A",
    name: "Next Round",
    rating: 800,
    tags: ["implementation"],
    constraints: "1 <= k <= n <= 50, 0 <= a_i <= 100",
    statement: "\"Contestant who earns a score equal to or greater than the k-th place finisher's score will advance to the next round, as long as the contestant earns a positive score...\" — an excerpt from contest rules.\n\nA total of n contestants took part in the contest (n >= k), and you already know their scores. Calculate how many contestants will advance to the next round.",
    sampleInput: "8 5\n10 9 8 7 7 7 5 5",
    sampleOutput: "6"
  },
  {
    id: "189A",
    contestId: 189,
    index: "A",
    name: "Cut Ribbon",
    rating: 1300,
    tags: ["dp", "brute force"],
    constraints: "1 <= n, a, b, c <= 4000",
    statement: "Katya has a ribbon of length n. She wants to cut the ribbon into pieces such that the length of each piece is a, b, or c, and the total number of pieces is maximized.\n\nHelp Katya find the maximum number of ribbon pieces she can get.",
    sampleInput: "5 5 3 2",
    sampleOutput: "2"
  },
  {
    id: "1352C",
    contestId: 1352,
    index: "C",
    name: "K-th Not Divisible by n",
    rating: 1200,
    tags: ["binary search", "math"],
    constraints: "1 <= t <= 10^4, 2 <= n <= 10^9, 1 <= k <= 10^9",
    statement: "You are given two positive integers n and k. Print the k-th positive integer that is not divisible by n.\n\nFor example, if n=3 and k=7, then all numbers that are not divisible by 3 are: 1, 2, 4, 5, 7, 8, 10, 11, 13, 14, ... The 7-th number among them is 10.",
    sampleInput: "6\n3 7\n4 12\n2 1000000000\n20 84\n12 1000000000\n7 97",
    sampleOutput: "10\n15\n1999999999\n88\n1090909090\n113"
  },
  {
    id: "1669F",
    contestId: 1669,
    index: "F",
    name: "Eating Candies",
    rating: 1100,
    tags: ["binary search", "data structures", "two pointers"],
    constraints: "1 <= t <= 10^4, 1 <= n <= 2*10^5, 1 <= w_i <= 10^4",
    statement: "There are n candies in a row, numbered 1 to n from left to right. Alice eats candies from left to right, and Bob eats candies from right to left. They want to eat the exact same total weight of candies. Find the maximum total number of candies Alice and Bob can eat combined.",
    sampleInput: "1\n9\n2 1 4 2 4 1 5 3 7",
    sampleOutput: "6"
  },
  {
    id: "20C",
    contestId: 20, index: "C",
    name: "Dijkstra?",
    rating: 1900,
    tags: ["graphs", "shortest paths"],
    constraints: "2 <= n <= 10^5, 0 <= m <= 10^5, 1 <= w_i <= 10^6",
    statement: "You are given a weighted undirected graph. The vertices are numbered 1 to n. Find the shortest path between vertex 1 and vertex n, or print -1 if no such path exists.",
    sampleInput: "5 6\n1 2 2\n2 5 5\n2 3 4\n1 4 1\n4 3 3\n3 5 1",
    sampleOutput: "1 4 3 5"
  }
];
