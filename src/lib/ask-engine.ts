import rawKnowledge from "@/content/knowledge.json";

export interface KnowledgeDoc {
  id: string;
  title: string;
  category: string;
  artifactId: string;
  href: string;
  tags: string[];
  content: string;
  weight: number;
}

export interface AskCitation {
  id: string;
  title: string;
  category: string;
  artifactId: string;
  href: string;
  score: number;
  snippet: string;
  matchedTerms: string[];
}

export interface AskResponsePayload {
  query: string;
  answer: string;
  citations: AskCitation[];
  confidence: number;
  mode: "hybrid-lexical-weighted";
  latencyMs: number;
}

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "in", "on", "at", "to", "for",
  "of", "and", "or", "with", "about", "what", "who", "how", "does", "do", "can",
  "tell", "me", "his", "ashutosh", "ashu", "swain", "you", "your", "this", "that",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.\-\s]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function isFuzzyMatch(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length >= 4 && b.startsWith(a)) return true;
  if (b.length >= 4 && a.startsWith(b)) return true;
  if (Math.abs(a.length - b.length) > 1 || a.length < 4 || b.length < 4) return false;
  let mismatches = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) mismatches += 1;
    if (mismatches > 1) return false;
  }
  return mismatches <= 1;
}

export function runAskRetrieval(query: string): AskResponsePayload {
  const start = performance.now();
  const docs = rawKnowledge as KnowledgeDoc[];
  const qLower = query.toLowerCase().trim();
  const rawTokens = query
    .toLowerCase()
    .replace(/[^a-z0-9+.\-\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  const terms = tokenize(query);
  const activeTerms = terms.length > 0 ? terms : rawTokens;

  const avgDocLen =
    docs.reduce((acc, d) => acc + tokenize(`${d.title} ${d.content} ${d.tags.join(" ")}`).length, 0) /
    Math.max(1, docs.length);

  const scored = docs.map((doc) => {
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const titleTokens = tokenize(doc.title);
    const bodyTokens = tokenize(doc.content);
    const tagTokens = doc.tags.flatMap((t) => t.toLowerCase().split(/\s+/));
    const docLen = titleTokens.length + bodyTokens.length + tagTokens.length;

    let score = 0;
    const matchedTerms = new Set<string>();

    // Exact phrase bonus
    if (qLower.length >= 4 && (titleLower.includes(qLower) || contentLower.includes(qLower))) {
      score += 4.2;
    }

    for (const term of activeTerms) {
      let termTf = 0;
      const titleHit = titleTokens.some((t) => isFuzzyMatch(term, t));
      const tagHit = tagTokens.some((t) => isFuzzyMatch(term, t));
      const bodyHits = bodyTokens.filter((t) => isFuzzyMatch(term, t)).length;

      if (titleHit) {
        score += 3.2;
        termTf += 1.5;
        matchedTerms.add(term);
      }
      if (tagHit) {
        score += 2.6;
        termTf += 1.2;
        matchedTerms.add(term);
      }
      if (bodyHits > 0) {
        termTf += bodyHits;
        matchedTerms.add(term);
      }

      if (termTf > 0) {
        // Lightweight BM25-style length-normalized saturation
        const k1 = 1.2;
        const b = 0.75;
        const bm25 = (termTf * (k1 + 1)) / (termTf + k1 * (1 - b + b * (docLen / Math.max(1, avgDocLen))));
        score += bm25 * 1.9;
      }
    }

    // Coverage bonus
    if (activeTerms.length > 0 && matchedTerms.size > 0) {
      score += (matchedTerms.size / activeTerms.length) * 2.4;
    }

    // Apply document editorial weight
    score *= doc.weight;

    return {
      doc,
      rawScore: score,
      matchedTerms: Array.from(matchedTerms),
    };
  });

  scored.sort((a, b) => b.rawScore - a.rawScore);

  const positive = scored.filter((s) => s.rawScore > 0.25);
  const top = (positive.length > 0 ? positive : scored).slice(0, 4);
  const maxRaw = Math.max(top[0]?.rawScore ?? 1, 1);

  const citations: AskCitation[] = top.map((item, idx) => {
    const normalized = positive.length > 0
      ? Math.min(99, Math.max(18, Math.round((item.rawScore / maxRaw) * (idx === 0 ? 96 : 92))))
      : Math.max(12, 26 - idx * 5);

    return {
      id: item.doc.id,
      title: item.doc.title,
      category: item.doc.category,
      artifactId: item.doc.artifactId,
      href: item.doc.href,
      score: normalized,
      snippet: item.doc.content,
      matchedTerms: item.matchedTerms,
    };
  });

  let answer: string;
  if (positive.length === 0) {
    answer =
      "I couldn't find an exact match for that query in Ashutosh's verified studio knowledge base. Try asking about TradeOS (GST billing & udhaar), Veritas Policy Agent (hybrid RRF, BM25, 50-case regression gate, 62 unit tests), the HRMS Platform, or his tech stack.";
  } else if (positive.length === 1) {
    answer = positive[0]!.doc.content;
  } else if (positive[0]!.doc.artifactId === positive[1]!.doc.artifactId) {
    // Avoid repeating identical facts when the top 2 chunks belong to the same project
    const first = positive[0]!.doc.content;
    const extraSentences = positive[1]!.doc.content
      .split(/(?<=\.)\s+/)
      .filter((s) => !first.includes(s.slice(0, 22)) && !/50-case regression gate and 62 unit tests/i.test(s));
    answer = extraSentences.length > 0 ? `${first} ${extraSentences.join(" ")}` : first;
  } else {
    const lead = positive[0]!.doc.content;
    const secondary = positive[1]!.doc.content;
    answer = `${lead} ${secondary}`;
  }

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const confidence = positive.length > 0 ? citations[0]?.score ?? 0 : 18;

  return {
    query,
    answer,
    citations,
    confidence,
    mode: "hybrid-lexical-weighted",
    latencyMs,
  };
}
