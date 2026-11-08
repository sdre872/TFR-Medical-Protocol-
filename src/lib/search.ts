import Fuse, { type FuseResult } from 'fuse.js';
import { DOSING_ENTRIES } from '@/data/dosingEntries';
import { getDrug } from '@/data/drugBox';
import { BYPASS_RULES, HOSPITALS } from '@/data/hospitals';
import { PROTOCOLS, type ToolId } from '@/data/protocols';
import { routes, type AppHref } from './routes';
import type { DoseRule } from './types';

export type SearchKind = 'protocol' | 'dose' | 'hospital' | 'tool' | 'destination';

export interface SearchDoc {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  body: string;
  keywords: string;
  href: AppHref;
}

function ruleText(r: DoseRule, unit: string): string {
  const amt = (a: number | readonly [number, number]) => (typeof a === 'number' ? `${a}` : `${a[0]}-${a[1]}`);
  switch (r.kind) {
    case 'perKg':
      return `${amt(r.perKg)} ${unit}/kg ${r.route}`;
    case 'fixed':
      return `${amt(r.amount)} ${unit} ${r.route}`;
    case 'band':
      return r.bands.map((b) => `${b.label}: ${amt(b.amount)} ${unit}`).join('; ') + ` ${r.route}`;
    case 'schedule':
      return r.doses.map((d) => `${d.label} ${d.amount} ${unit}`).join(', ') + ` ${r.route}`;
  }
}

const TOOLS: { id: ToolId; title: string; keywords: string }[] = [
  { id: 'dsi', title: 'DSI / RSI Checklist & Timers', keywords: 'intubation preoxygenation rocuronium 90 seconds attempts airway' },
  { id: 'adult-trauma', title: 'Adult Trauma Scorecard', keywords: 'trauma alert points red blue gcs bmr fracture' },
  { id: 'peds-trauma', title: 'Pediatric Trauma Scorecard', keywords: 'pediatric trauma alert 11 kg child' },
  { id: 'stroke', title: 'FAST-ED / CVA Checklist', keywords: 'stroke lvo last known well bgl destination' },
  { id: 'sepsis', title: 'Sepsis Alert Screen', keywords: 'sirs infection etco2 fever' },
  { id: 'drip', title: 'Vasopressor Drip Calculator', keywords: 'norepinephrine levophed epinephrine infusion mcg/min ml/hr drip rate' },
];

export function buildDocs(): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const p of PROTOCOLS) {
    const body = p.sections
      .flatMap((s) => [s.heading, ...(s.items ?? []), ...(s.table?.rows.flat() ?? []), s.callout?.text ?? ''])
      .join(' ');
    docs.push({
      id: `protocol:${p.id}`,
      kind: 'protocol',
      title: p.title,
      subtitle: `${p.category} · ${p.level}`,
      body: `${p.summary} ${body}`,
      keywords: (p.keywords ?? []).join(' '),
      href: routes.protocol(p.id),
    });
  }

  for (const e of DOSING_ENTRIES) {
    const drug = getDrug(e.drugId);
    if (!drug) continue;
    const adult = e.adult.map((r) => ruleText(r, drug.unit)).join('; ');
    const peds = e.peds.map((r) => ruleText(r, drug.unit)).join('; ');
    docs.push({
      id: `dose:${e.id}`,
      kind: 'dose',
      title: `${drug.name} — ${e.indication}`,
      subtitle: `${e.group} · Adult ${adult || 'n/a'}${peds ? ` · Peds ${peds}` : ''}`,
      body: [adult, peds, ...(e.warnings ?? []).map((w) => w.text), e.minSbp ? `contraindicated SBP < ${e.minSbp}` : ''].join(' '),
      keywords: [drug.name, e.group, ...(e.keywords ?? [])].join(' '),
      href: routes.calculator(e.id),
    });
  }

  for (const h of HOSPITALS) {
    docs.push({
      id: `hospital:${h.id}`,
      kind: 'hospital',
      title: h.name,
      subtitle: h.capabilities.join(' · ') || 'Emergency Department',
      body: `${h.address} ${h.area} ${h.notes ?? ''}`,
      keywords: `${h.shortName} ${h.capabilities.join(' ')} hospital destination`,
      href: routes.hospitals(h.id),
    });
  }

  for (const b of BYPASS_RULES) {
    docs.push({
      id: `destination:${b.id}`,
      kind: 'destination',
      title: b.condition,
      subtitle: b.destination,
      body: `${b.destination} ${b.notes ?? ''}`,
      keywords: `bypass destination ${b.capabilities.join(' ')}`,
      href: routes.hospitals(),
    });
  }

  for (const t of TOOLS) {
    docs.push({ id: `tool:${t.id}`, kind: 'tool', title: t.title, subtitle: 'Interactive tool', body: '', keywords: t.keywords, href: routes.tool(t.id) });
  }

  return docs;
}

export type SearchIndex = Fuse<SearchDoc>;

export function buildSearchIndex(docs: SearchDoc[] = buildDocs()): SearchIndex {
  return new Fuse(docs, {
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.38,
    minMatchCharLength: 2,
    keys: [
      { name: 'title', weight: 3 },
      { name: 'keywords', weight: 2 },
      { name: 'subtitle', weight: 1 },
      { name: 'body', weight: 1 },
    ],
  });
}

/** Classic Levenshtein distance, early-exits when it exceeds `max`. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min((prev[j] ?? 0) + 1, (cur[j - 1] ?? 0) + 1, (prev[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length] ?? max + 1;
}

const tokenize = (t: string) => t.toLowerCase().split(/[^a-z0-9:]+/).filter(Boolean);

/**
 * Boost docs whose title/keywords contain a WHOLE WORD matching each query term
 * (exact, prefix, or ≤ 1 typo). Fuse matches substrings, so without this a
 * typo like "versd" can rank "Uni-versal" above "versed".
 */
function wordBoost(doc: SearchDoc, terms: string[]): number {
  const words = tokenize(`${doc.title} ${doc.keywords}`);
  let boost = 0;
  for (const t of terms) {
    const tol = t.length >= 5 ? 1 : 0;
    if (words.some((w) => w === t || w.startsWith(t) || editDistance(w, t, tol) <= tol)) boost += 0.25;
  }
  return boost;
}

export function search(index: SearchIndex, query: string, limit = 40): FuseResult<SearchDoc>[] {
  const q = query.trim();
  if (q.length < 2) return [];
  const terms = tokenize(q).filter((t) => t.length >= 2);
  // Search the whole phrase, then each token, merging by best score.
  const best = new Map<string, FuseResult<SearchDoc>>();
  const runs = [q, ...terms.filter((t) => t.length >= 3 && t !== q.toLowerCase())];
  runs.forEach((term, i) => {
    for (const r of index.search(term, { limit })) {
      // Penalize token-only matches so whole-phrase matches rank first.
      const score = (r.score ?? 1) + (i === 0 ? 0 : 0.15);
      const prev = best.get(r.item.id);
      if (!prev || score < (prev.score ?? 1)) best.set(r.item.id, { ...r, score });
    }
  });
  return [...best.values()]
    .map((r) => ({ ...r, score: (r.score ?? 1) - wordBoost(r.item, terms) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit);
}
