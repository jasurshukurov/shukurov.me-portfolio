export const papers = [
  {
    id: "2404.08669",
    title: "Combining PatternRank with Huffman Coding: A Novel Compression Algorithm",
    author: "Jasurbek Shukurov",
    date: "2024-04-02",
    topic: "Data compression",
    description:
      "Android backups often contain repeating XML tags. This paper explores two ways to find recurring patterns and pairs them with Huffman coding to shrink the archive.",
    bibKey: "shukurov2024patternrank",
    category: "cs.IR",
  },
  {
    id: "2404.00043",
    title: "Improve accessibility for Low Vision and Blind people using Machine Learning and Computer Vision",
    author: "Jasur Shukurov",
    date: "2024-03-24",
    topic: "Accessible technology",
    description:
      "What can a phone tell you about your surroundings without a screen? This project uses speech and vibration to read signs, describe nearby objects and count currency.",
    bibKey: "shukurov2024accessibility",
    category: "cs.HC",
  },
];

export type Paper = (typeof papers)[number];
export const scholarRecord =
  "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=A_Rnh0EAAAAJ&citation_for_view=A_Rnh0EAAAAJ:WF5omc3nYNoC";
export const paperUrl = (paper: Paper) => "https://arxiv.org/abs/" + paper.id;
export const paperLink = (paper: Paper) => "/scholar#" + paper.bibKey;

export function matchPapers(query: string) {
  const input = query.trim().toLowerCase();
  if (input.length < 3) return [];
  const words = input.match(/[a-z0-9]+/g) ?? [];
  if (!words.length) return [];
  return papers.filter((paper) => {
    if (input.includes(paper.id)) return true;
    const terms = (paper.title + " " + paper.topic + " " + paper.author + " arxiv paper preprint")
      .toLowerCase()
      .split(/[^a-z0-9]+/);
    return words.every((word) => terms.some((term) => term.startsWith(word)));
  });
}

export function citation(paper: Paper) {
  return [
    "@misc{" + paper.bibKey + ",",
    "  author = {" + paper.author + "},",
    "  title = {{" + paper.title + "}},",
    "  year = {" + paper.date.slice(0, 4) + "},",
    "  archivePrefix = {arXiv},",
    "  eprint = {" + paper.id + "},",
    "  primaryClass = {" + paper.category + "},",
    "  doi = {10.48550/arXiv." + paper.id + "},",
    "  url = {" + paperUrl(paper) + "}",
    "}",
  ].join("\n");
}
