// Homepage facts: the two metrics, the command showcase and their real output, and the preview's data.
import { describe, expect, it } from 'vitest';
import { ALSO, COMMANDS, eventMetric, preview, showcase, testMetric } from '../src/lib/home';
import { commands } from '../src/lib/depth';
import tests from '../src/data/verify/rewind-tests.json';
import { manifest, read, runs } from './capture';

describe('metrics', () => {
  it('the test count is the verified run at the captured commit, and agrees with the capture manifest', () => {
    expect(tests.rewind_sha).toBe(manifest.rewind.sha);
    expect(manifest.pytest).toBe(`${tests.passed} passed`);
    expect(testMetric.big).toBe(String(tests.passed));
    expect(tests.real_process).toBeLessThan(tests.passed); // not every test starts a real process
    expect(testMetric.text).toContain(`${tests.real_process} of them`);
  });

  it('the event metric quotes RESULTS.md (E6) verbatim, conditions included', () => {
    const results = read('source/RESULTS.md');
    for (const q of eventMetric.quotes) expect(results).toContain(q);
    for (const n of eventMetric.text.match(/\d+(?:\.\d+)?/g)!) expect(results, n).toContain(n);
    expect(results).toContain(eventMetric.big.replace('~', ''));
  });
});

describe('command showcase', () => {
  it('covers every command in Rewind\'s README table: shown with output, or named beneath (runs, the app)', () => {
    const readmeCmds = commands(read('source/README.md')).map(([c]) => c.split(' ')[1]);
    const shown = new Set(COMMANDS.map((c) => c.name.split(' ')[0]));
    for (const c of COMMANDS) expect(readmeCmds, c.name).toContain(c.name.split(' ')[0]);
    expect(readmeCmds.filter((c) => !shown.has(c))).toEqual([...ALSO]);
  });

  it.each(showcase().map((c) => [c.name, c] as const))('rewind %s shows its own real output', (name, c) => {
    const [cmd, flag] = name.split(' ');
    expect(c.command).toBe(manifest.views[c.view].command);
    expect(c.command.split(' ')[1]).toBe(cmd);
    if (flag) expect(c.command.split(' ')).toContain(flag);
    for (const w of manifest.widths) {
      const txt = read(`terminal/${c.view}.${w}.txt`);
      expect(c.ansi[w]).toBe(read(`terminal/${c.view}.${w}.ansi`));
      // the capture is that command's own output: its first line names it (record prints "recording")
      expect(txt.split('\n')[0]).toContain(cmd === 'record' ? '◂◂ recording' : `◂◂ ${cmd === 'tree' ? 'async tree' : cmd}`);
    }
  });

  it('why -r is the response-origin view: it opens on request #2’s response', () => {
    expect(read('terminal/why-bad-r2.110.txt').split('\n')[0]).toContain('response of request #2');
  });
});

describe('investigation preview', () => {
  const p = preview();
  it('is the three checkout requests of the captured run, with neutral labels', () => {
    expect(p.lanes.map((l) => l.label)).toEqual(['Customer A', 'Customer B', 'Customer C']);
    expect(p.lanes.every((l) => l.name === 'POST /order')).toBe(true);
    expect(p.runId).toBe(manifest.runs.bad.id);
  });
  it('highlights the recorded overwrite and the recorded crash, in that order', () => {
    const ev = (s: number) => runs.bad.events.find((e: any) => e.seq === s);
    expect(ev(p.overwrite.seq).kind).toBe('mutation');
    expect(ev(p.crash.seq).kind).toMatch(/^error\./);
    expect(p.overwrite.seq).toBeLessThan(p.crash.seq);
    expect(p.overwrite.by).not.toBe(p.crash.lane);
  });
});
