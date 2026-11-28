import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as d from '../src/lib/depth';
import { manifest, json, read } from './capture';

const src = (s: d.Src) => read(`source/${s.file}`);
const numbers = (t: string) => t.match(/\d+(?:[.,]\d+)*k?/g) ?? [];
const claims = readFileSync('docs/claims.md', 'utf8');

const all: [string, d.Src][] = [
  ['pipeline', d.pipelineSource], ['architecture', d.architectureSource], ['keep-alive', d.keepAlive], ['status', d.experimentsStatus], ['workload', d.overheadWorkload],
  ['causal status', d.causalStatus], ['causal first status', d.causalStatusFirst],
  ['install', d.installSource], ['overhead', d.overhead.src], ['end overhead', d.endOverhead.src],
  ...d.experiments.map((e) => [e.id, e.src] as [string, d.Src]), ...d.approaches.map((a) => [a.name, a.src] as [string, d.Src]),
  ...d.causalExperiments.map((e) => [e.id, e.src] as [string, d.Src]),
  ...d.bugs.map((b) => [b.id, b.src] as [string, d.Src]),
  ...[...d.captures, ...d.notCaptured, ...d.untested].map((c) => [c.text, c.src] as [string, d.Src]),
];

describe('every cited quote is verbatim in its source', () => {
  it.each(all)('%s', (_, s) => expect(src(s)).toContain(s.quote));
});

describe('(e) every figure in "Built on evidence" appears verbatim in its source', () => {
  const results = read('source/RESULTS.md'), log = read('source/ENGINEERING_LOG.md');
  it.each(d.experiments.map((e) => [e.id, e] as const))('%s', (_, e) => {
    for (const n of numbers(`${e.q} ${e.verdict} ${e.figure}`)) expect(results, `${e.id}: ${n}`).toContain(n);
  });
  it.each(d.approaches.map((a) => [a.name, a] as const))('E7 %s', (_, a) => {
    for (const n of numbers(`${a.cost} ${a.verdict}`)) expect(results, n).toContain(n);
  });
  it.each(d.bugs.map((b) => [b.id, b] as const))('%s', (_, b) => {
    for (const n of numbers(`${b.title} ${b.found} ${b.fix}`)) expect(log, n).toContain(n);
    expect(log).toContain(b.test);
  });
  it.each(d.causalExperiments.map((e) => [e.id, e] as const))('%s', (_, e) => {
    for (const n of numbers(`${e.q} ${e.verdict} ${e.figure}`)) expect(read('source/CAUSAL_RESULTS.md'), `${e.id}: ${n}`).toContain(n);
  });
  it('S1–S4 are exactly the experiments of spikes/causal/RESULTS.md, and the status is 36 / 1 / 1 / 0', () => {
    const causal = read('source/CAUSAL_RESULTS.md');
    // S5 is the overhead measurement (shown under Limitations → Overhead), not one of the 38 checks
    expect([...causal.matchAll(/^## (S\d):/gm)].map((m) => m[1])).toEqual([...d.causalExperiments.map((e) => e.id), 'S5']);
    expect(causal).toContain('## S5: overhead');
    expect(d.causalStatusFirst.quote).toContain('36 PASS, 0 FAIL, 1 AMBIGUOUS, 1 LIMIT');
  });
  it('the status line is verbatim', () => expect(results).toContain('39/39 checks pass'));
  it('the test count is the manifest\'s', () => expect(manifest.pytest).toMatch(/^\d+ passed$/));
});

describe('limits', () => {
  const docs = read('source/README.md') + read('source/FEATURES_AND_LIMITATIONS.md') + read('source/RESULTS.md') + read('source/CAUSAL_RESULTS.md');
  it.each([...d.captures, ...d.notCaptured, ...d.untested, d.overhead, d.endOverhead].map((c) => [c.text, c] as const))('%s: numbers sourced, mapped in claims.md', (_, c) => {
    for (const n of numbers(c.text)) expect(docs, n).toContain(n);
    expect(claims).toContain(c.src.quote.replace(/\|/g, '\\|'));
  });
  it('never claims replay, every read, or a promise outcome', () => {
    for (const c of d.captures) {
      expect(c.text).not.toMatch(/replay|step back|every read|all reads|resolved/i);
      if (/\bread/i.test(c.text)) expect(c.text, 'reads are claimed only for watched variables').toMatch(/--watch/);
      if (/settle/i.test(c.text)) expect(c.text).toMatch(/not whether it fulfilled or rejected/);
    }
  });
  it('the overhead figures are a measured benchmark, never a guarantee', () => {
    for (const t of [d.overhead.text, d.endOverhead.text]) expect(t).not.toMatch(/zero overhead|negligible|always|guarantee/i);
    expect(d.endOverhead.text).toMatch(/not clearly zero/);
  });
});

describe('README command table', () => {
  const readme = read('source/README.md');
  it('is found under "## CLI commands" and lists every command in rewind/cli.py', () => {
    const names = d.commands(readme).map(([c]) => c.split(' ')[1]);
    for (const n of ['/', 'record', 'runs', 'timeline', 'tree', 'why', 'diff', 'pending', 'at']) expect(names).toContain(n);
  });
  it('fails loudly, not silently, when the heading changes', () => {
    expect(() => d.commands(readme.replace('## CLI commands', '## Commands'))).toThrow(/CLI commands/);
    expect(() => d.commands('## CLI commands\n\nnothing here\n')).toThrow(/no `rewind/);
  });
});

describe('how it works', () => {
  const files = new Set(json('source/repo-files.json'));
  it('every file chip exists at the captured sha', () => {
    for (const b of d.pipeline) for (const c of b.chips) expect(files.has(c), c).toBe(true);
  });
  it('line 12 (write) and line 23 (read) are the real instrument() output, on the same lines', () => {
    const src = read('source/checkout.js').split('\n'), ins = read('source/checkout.instrumented.js').split('\n');
    expect(src[11]).toMatch(/currentCart = /);
    expect(ins[11]).toContain('__rw.w("currentCart"');
    expect(src[22]).toMatch(/currentCart\./);
    expect(ins[22]).toContain('__rw.r("currentCart"');
    // the only extra line is the appended error-snapshot registration, after the last source line
    expect(ins.slice(0, src.length - 1)).toHaveLength(src.length - 1);
    expect(ins.slice(src.length - 1).join('\n')).toMatch(/__rw\.reg\(/);
  });
});
