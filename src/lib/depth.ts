// Content of the depth sections (M5). Every claim carries its source: a file captured verbatim at the pinned sha and
// a quote that tests/depth.test.ts finds in it. Numbers shown must appear in the source they cite (§7.4 e).

export type Src = { file: 'RESULTS.md' | 'CAUSAL_RESULTS.md' | 'README.md' | 'FEATURES_AND_LIMITATIONS.md' | 'ENGINEERING_LOG.md' | 'ARCHITECTURE.md'; quote: string };

// ---- How it works ------------------------------------------------------------------------------------

export const pipeline = [
  { title: 'Your program', body: 'node with the recorder preloaded: async_hooks (who created each resource, what triggered it, when a promise settled), console, http.Server including the first res.end() call, uncaughtExceptionMonitor. With --watch, an AST rewrite of the watched variables’ writes and reads.', chips: ['recorder/recorder.js', 'recorder/instrument.js'] },
  { title: 'NDJSON', body: 'One event per line into .rewind/runs/<id>.ndjson. The raw file is kept.', chips: [] },
  { title: 'Ingest', body: 'When the process exits, one transaction into .rewind/rewind.db (SQLite, WAL), plus a snapshot of the source files that ran, checked against load-time hashes.', chips: ['rewind/store.py'] },
  { title: 'Analysis', body: 'Pure functions over one Run index (creation attribution, promise waits): tree, why, response paths (why -r), pending, state at a seq (at), diff.', chips: ['rewind/analysis.py'] },
  { title: 'Two front ends', body: 'The same analysis behind both: Typer commands with Rich output, and a Textual terminal app (rewind, or rewind ui). Recording is shared code.', chips: ['rewind/cli.py', 'rewind/render.py', 'rewind/recording.py', 'rewind/tui/app.py', 'rewind/tui/views.py'] },
];
export const architectureSource: Src = { file: 'ARCHITECTURE.md', quote: 'rewind/tui/                Textual app over the same analysis' };
export const pipelineSource: Src = { file: 'ARCHITECTURE.md', quote: 'The Node side only writes facts. All interpretation happens in Python.' };
export const keepAlive: Src = { file: 'ARCHITECTURE.md', quote: 'Node\'s own `HTTPINCOMINGMESSAGE` is per connection, so without this, keep-alive requests are attributed to each other.' };

// ---- Built on evidence -------------------------------------------------------------------------------

/** spikes/RESULTS.md, E0–E7: the question each experiment answered, its verdict, and the figure behind it. */
export const experiments: { id: string; q: string; verdict: string; figure: string; src: Src }[] = [
  { id: 'E0', q: 'Does the Python 3.15 stack work?', verdict: 'PASS', figure: 'typer 0.29.2, rich 15.0.0, pytest 9.2.0, SQLite 3.53.4', src: { file: 'RESULTS.md', quote: '## E0 — Python 3.15 stack: PASS' } },
  { id: 'E1', q: 'Can async causality be walked back to its root?', verdict: 'PASS', figure: 'fs.readFile is 4 chained FSREQCALLBACK hops; only the first has user frames, so frameless hops are collapsed', src: { file: 'RESULTS.md', quote: '## E1 — async causality tree: PASS' } },
  { id: 'E2', q: 'Which callback threw, for sync throws and rejections?', verdict: 'PASS (two different mechanisms)', figure: 'uncaughtExceptionMonitor only: it observes without changing crash semantics or exit codes', src: { file: 'RESULTS.md', quote: '## E2 — exception context: PASS (two different mechanisms)' } },
  { id: 'E3', q: 'Does request attribution survive await?', verdict: 'PASS', figure: 'two concurrent requests, each log attributed to its own request root only', src: { file: 'RESULTS.md', quote: '**Request attribution through `await` works.**' } },
  { id: 'E4', q: 'Does the recorder record itself?', verdict: 'PASS', figure: 'zero async resources attributed to the recorder; seq contiguous, no lost or duplicated lines', src: { file: 'RESULTS.md', quote: 'creates zero async resources attributed to the recorder' } },
  { id: 'E5', q: 'Does a run survive crashes?', verdict: 'PASS', figure: 'run.end flushed on all four exit paths; 201k rows into SQLite (WAL) in 0.32s', src: { file: 'RESULTS.md', quote: 'E5b: 201k rows written to SQLite (WAL mode) in the OneDrive folder in 0.32s' } },
  { id: 'E6', q: 'What does recording cost?', verdict: 'PASS', figure: '1.1× without promise stacks, 1.9× with them (the default); about 330 events per request', src: { file: 'RESULTS.md', quote: '| stacks incl. promises | 1.12s | 1.9 | 99k | 11.9 MB |' } },
  { id: 'E7', q: 'How should writes to a variable be tracked?', verdict: 'AST rewrite: SHIP', figure: '0.14µs per watched write; four approaches compared (below)', src: { file: 'RESULTS.md', quote: '0.14µs per watched write (1M writes, warm)' } },
];
export const experimentsStatus: Src = { file: 'RESULTS.md', quote: '**Status: 39/39 checks pass, plus E0, E5b, E6 and E7.** The first run was 17/33.' };
export const overheadWorkload: Src = { file: 'RESULTS.md', quote: 'Workload: 300 HTTP requests (fs read + timer + `Promise.all`), median of 3 runs.' };

/** E7: the four mutation-tracking approaches, as RESULTS.md measured them. */
export const approaches: { name: string; cost: string; verdict: string; src: Src }[] = [
  { name: 'AST rewrite of watched names', cost: '0.14µs per watched write', verdict: 'Ship, as --watch', src: { file: 'RESULTS.md', quote: '**SHIP** as `--watch name[,name]`' } },
  { name: 'Inspector logpoint', cost: '~39µs per hit', verdict: 'Reject: about 100× slower, and still needs an AST', src: { file: 'RESULTS.md', quote: 'Reject: about 100× slower and still needs an AST to pick the lines' } },
  { name: 'Deep Proxy via rewind.track(obj)', cost: '0.65µs per write', verdict: 'Stretch goal only: breaks identity, needs code edits', src: { file: 'RESULTS.md', quote: 'Stretch goal only, documented hazard' } },
  { name: 'Out-of-process CDP pause', cost: 'not built', verdict: 'Reject: pausing changes the timing that causes the race', src: { file: 'RESULTS.md', quote: 'Pausing per write changes timing, which would hide the very race the demo is about.' } },
];

/** spikes/causal/RESULTS.md, S1–S4: the causal-reconstruction experiments behind F15. Spike results on fixtures, not
 *  product guarantees. */
const C = 'CAUSAL_RESULTS.md' as const;
export const causalExperiments: { id: string; q: string; verdict: string; figure: string; src: Src }[] = [
  { id: 'S1', q: 'When is a promise settled, and by which callback?', verdict: 'PASS (1 AMBIGUOUS)', figure: 'timers, adoption, Promise.all and race, rejections, thenables; awaiting an already-settled promise is told apart from a wait. Fulfilled vs rejected is not recorded (the ambiguous check)', src: { file: C, quote: '## S1: promise settlement timing — PASS (1 AMBIGUOUS)' } },
  { id: 'S2', q: 'Does every resource record the execution that created it?', verdict: 'PASS', figure: '8/8 creation contexts; on the fixtures that existed before, creation and trigger links give all 197 story events the same request', src: { file: C, quote: '## S2: `eid` on `async.init` — PASS' } },
  { id: 'S3', q: 'Which shared async patterns can be reconstructed?', verdict: 'PASS (1 LIMIT)', figure: 'in-flight cache, settled cache hit, mutex, events.once, shared rejection; trigger links misattributed three of them. A listener one request registers and another calls synchronously cannot be linked (the limit)', src: { file: C, quote: '## S3: shared async patterns — PASS (1 LIMIT)' } },
  { id: 'S4', q: 'Which callback called res.end()?', verdict: 'PASS', figure: '5 routes, one where another request’s handler ends the response; until then the response event always carried the request itself as its context (6/6)', src: { file: C, quote: '## S4: `res.end()` call context — PASS' } },
];
export const causalStatus: Src = { file: C, quote: '`check.py` still gives 38 checks: 36 PASS, 1 AMBIGUOUS, 1 LIMIT.' };
export const causalStatusFirst: Src = { file: C, quote: '**Status: 38 checks: 36 PASS, 0 FAIL, 1 AMBIGUOUS, 1 LIMIT.**' };

/** Bugs found and fixed while building (docs/handover/ENGINEERING_LOG.md). */
export const bugs: { id: string; title: string; found: string; fix: string; test: string; src: Src }[] = [
  { id: 'B12', title: 'Keep-alive requests attributed to each other', found: 'Requests on one keep-alive connection shared an anchor, because Node’s HTTPINCOMINGMESSAGE is per connection.', fix: 'A per-request AsyncResource(\'REWIND_REQUEST\'); the req/res events run in its scope.', test: 'test_keepalive_requests_get_distinct_anchors', src: { file: 'ENGINEERING_LOG.md', quote: '### B12. Keep-alive requests attributed to each other' } },
  { id: 'B13', title: 'Nondeterministic HTTP date-cache timer in diff', found: 'Diffs of two good runs diverged: Node’s HTTP date-cache timer fires nondeterministically.', fix: 'Callbacks with no observable effect are excluded from the steps compared.', test: 'test_diff_of_two_good_runs_has_no_divergence', src: { file: 'ENGINEERING_LOG.md', quote: '### B13. Nondeterministic HTTP date-cache timer in `diff`' } },
  { id: 'B18', title: 'Trigger-only attribution moved work between requests', found: 'Found in spike S3: with a promise shared by two requests, request #2’s own log was missing from its timeline and tree, and a shared rejection’s logged error in #2 was attributed to #1. For an await, the trigger link is the awaited promise, which #1 created.', fix: 'Attribution walks the execution that created each resource; the trigger walk is kept to report when the two disagree.', test: 'test_shared_in_flight_promise_keeps_each_requests_work_in_that_request', src: { file: 'ENGINEERING_LOG.md', quote: '### B18. Trigger-only attribution moved work between requests' } },
];

// ---- Limits --------------------------------------------------------------------------------------------

const F = 'FEATURES_AND_LIMITATIONS.md' as const, R = 'README.md' as const;
export const captures: { text: string; src: Src }[] = [
  { text: 'Async causality: the execution that created each resource, with creation sites and callback names', src: { file: F, quote: '- Tree: creation ancestry (the execution that scheduled each resource) with creation sites and callback names' } },
  { text: 'Which request every event belongs to, for Node’s http server, including keep-alive', src: { file: R, quote: '- HTTP attribution covers Node\'s `http` server, including keep-alive.' } },
  { text: 'Timers, immediates, fs callbacks, promises and async/await chains, including promises shared between requests', src: { file: F, quote: '- Timers, immediates, fs callbacks, promises and `async`/`await` chains (attribution through `await` verified in M0 E3, and through promises shared between requests in F15).' } },
  { text: 'Promise settlement: what an await waited on, and which callback (possibly another request’s) settled it, but not whether it fulfilled or rejected', src: { file: R, quote: '- what an `await` waited on, and which callback (possibly another request\'s) settled that promise' } },
  { text: 'The first res.end() call of each response: the callback and source line that sent it', src: { file: F, quote: '`http.end` records the first `res.end()` call.' } },
  { text: 'Logs, uncaught throws and unhandled rejections in Node’s default throw mode', src: { file: F, quote: '- Sync uncaught throws and unhandled rejections in Node\'s default `--unhandled-rejections=throw` mode.' } },
  { text: 'With --watch: every syntactic write to a top-level CommonJS variable, with its location, its request and JSON previews of before and after (200 chars max)', src: { file: F, quote: 'Records every **syntactic** write to a watched variable declared at the top level of a CommonJS file, with location, writer request (via `eid`) and JSON previews of before/after (≤200 chars).' } },
  { text: 'With --watch: reads of the watched variables in instrumented code, with location, request and the value read, once per location per callback run', src: { file: R, quote: 'Every expression that reads a watched variable is recorded too: its location, the callback and request' } },
  { text: 'With --watch: each watched variable’s value at the moment of an uncaught error', src: { file: R, quote: 'When an uncaught error happens, the recorder also takes a **snapshot** of every watched variable\'s current value,' } },
  { text: 'A snapshot of the source files that ran, checked against hashes taken as Node loaded them', src: { file: R, quote: 'along with a snapshot of your source files, checked against hashes taken as Node loaded them.' } },
  { text: 'Normal exit, process.exit, crashes, SIGINT/SIGTERM; a SIGKILLed run is kept and marked crashed', src: { file: F, quote: '- Normal exit, `process.exit(n)`, crashes, SIGINT/SIGTERM; SIGKILL → partial run marked `crashed`.' } },
];
export const notCaptured: { text: string; src: Src }[] = [
  { text: 'Reads of variables that are not watched with --watch. Even watched, reads through an alias made earlier, reads in node_modules or ES modules, and reads inside functions the value was passed to', src: { file: F, quote: '- **Not seen:** reads through an alias made earlier, reads in `node_modules`/ESM, and reads inside functions the value was passed to.' } },
  { text: 'Whether a settled promise fulfilled or rejected: the settlement carries no outcome, so Rewind says “settled”', src: { file: F, quote: '- "Settled", never "resolved"/"rejected": `promiseResolve` fires for both and records no outcome.' } },
  { text: 'A listener one request registers and another request’s code calls synchronously (an EventEmitter listener, a callback kept in an array): it counts as the caller’s work, and the registration is not seen', src: { file: F, quote: '- A listener registered by one request and invoked synchronously by another\'s code runs in the invoker\'s context.' } },
  { text: 'The real sender behind middleware that wraps res.end (compression, for example): the call is recorded where the wrapper calls the original', src: { file: F, quote: '- Middleware that wraps `res.end` itself (e.g. compression) is recorded when it calls the original `end`, which may be in its own callback.' } },
  { text: 'Every function call or variable value; there is no stepping backwards', src: { file: R, quote: 'doesn\'t capture every function call or variable value, can\'t set breakpoints, and has no web UI.' } },
  { text: 'Breakpoints or a web UI', src: { file: F, quote: '- Not a full time-travel debugger: no per-function-call tracing, no arbitrary variable values, no stepping backwards, no breakpoints, no web UI.' } },
  { text: 'With --watch: writes through aliases, destructuring targets, node_modules, ESM files, writes inside functions the value is passed to, same-named locals', src: { file: R, quote: '- writes through aliases (`const c = currentCart; c.x = 1`)' } },
  { text: 'https, http2, outgoing HTTP clients as request anchors, worker threads, child processes', src: { file: F, quote: '- `https`, `http2`, outgoing HTTP clients as request anchors, worker threads, child processes: not instrumented.' } },
  { text: 'Unhandled rejections in --unhandled-rejections=warn or none mode', src: { file: F, quote: '- `--unhandled-rejections=warn|none`: rejections not recorded.' } },
  { text: 'After SIGKILL: up to the last 256 buffered non-error events (errors are written at once)', src: { file: F, quote: '- SIGKILL: abrupt termination can lose up to the last 256 buffered non-error events; error events are written immediately, and the run is marked `crashed`.' } },
];
export const untested: { text: string; src: Src }[] = [
  { text: 'macOS', src: { file: F, quote: 'macOS not tested.' } },
  { text: 'Python 3.13 and 3.14 (the suite has run on 3.15.2 and 3.12.3)', src: { file: F, quote: '- Python ≥ 3.12 per `pyproject.toml`; the suite has run on 3.15.2 (Windows) and 3.12.3 (Ubuntu 24.04, WSL2). 3.13/3.14 not run.' } },
  { text: 'Node 20 and 22: requires Node ≥ 20, developed on v24.22.1', src: { file: F, quote: '- Node.js ≥ 20 (developed on v24.22.1), CommonJS apps, Node core `http` servers including keep-alive.' } },
  { text: 'Causal reconstruction outside Node 24 on Windows, and with for await, async generators, AbortSignal, worker threads, or libraries that manage async context themselves', src: { file: F, quote: '- Measured only on Node 24 on Windows. `for await`, async generators, `AbortSignal`, worker threads and libraries that manage async context themselves are untested.' } },
];
export const overhead: { text: string; src: Src } = {
  text: 'About 1.9× wall time with promise creation stacks (the default) and 1.1× without them, on an HTTP-heavy benchmark: 300 requests, each an fs read, a timer and Promise.all, median of 3 runs. About 330 events per request.',
  src: { file: F, quote: '- Promise creation stacks cost ~1.9× wall time on an HTTP-heavy benchmark (1.1× with `REWIND_PROMISE_STACKS=0`, losing `async` function names in chains).' },
};
/** A separate, later A/B of one recorder change on the same workload; not a general overhead figure. */
export const endOverhead: { text: string; src: Src } = {
  text: 'Recording the first res.end() call (one event per response) was measured separately on the same 300-request workload: median +3.4% over 9 interleaved runs, inside that machine’s run-to-run spread but not clearly zero.',
  src: { file: C, quote: 'median 1.499 s vs 1.550 s (+3.4%)' },
};

// ---- Get started (commands verified by the M6 fresh-clone run) ----------------------------------------

export const install = [
  { cmd: 'git clone https://github.com/dangerousEnigma1827/Rewind.git', note: '' },
  { cmd: 'cd Rewind', note: '' },
  { cmd: 'python -m venv .venv', note: 'Linux: python3; Ubuntu/Debian may need python3-venv' },
  { cmd: '.venv/Scripts/activate', note: 'Windows PowerShell; if it says running scripts is disabled, run Set-ExecutionPolicy -Scope Process RemoteSigned first (this session only). Git Bash: source .venv/Scripts/activate. Linux/macOS: source .venv/bin/activate' },
  { cmd: 'pip install -e ".[dev]"', note: '' },
  { cmd: 'npm install --prefix recorder', note: 'only needed for --watch' },
];
export const tour = [
  { cmd: 'rewind record -l bad -w currentCart -- node demo/traffic.js', note: 'records the concurrent run, watching the shared cart' },
  { cmd: 'rewind why bad --evidence', note: 'the crash: its request, its causal chain, the read and the write behind it, with event seqs' },
  { cmd: 'rewind why bad -r 2', note: 'request #2’s response: which callback called res.end(), and the path from arrival to it' },
  { cmd: 'rewind timeline bad', note: 'every request’s logs, reads, writes and errors in order' },
  { cmd: 'rewind pending bad', note: 'which requests never got a response, and what they were still waiting on' },
  { cmd: 'rewind record -l good -w currentCart -- node demo/traffic.js --sequential', note: 'the same orders, one at a time' },
  { cmd: 'rewind diff good bad --evidence', note: 'where the two runs first part ways' },
  { cmd: 'rewind', note: 'the same investigation in the interactive terminal app' },
];
export const installSource: Src = { file: R, quote: 'npm install --prefix recorder # needed for --watch' };

// ---- Usage and commands -----------------------------------------------------------------------------

/** The README's "## CLI commands" table as [command, description] rows, verbatim (backticks removed from the command).
 *  Throws rather than return nothing when the heading or its rows are missing, so a README change fails the build. */
export function commands(readme: string): [string, string][] {
  const head = /^## CLI commands[ \t]*$/m.exec(readme);
  if (!head) throw new Error('README.md: no "## CLI commands" section');
  const section = readme.slice(head.index + head[0].length).split('\n## ')[0];
  const rows = section.split('\n').filter((l) => /^\| `rewind/.test(l))
    .map((l) => { const [, cmd, what] = l.split('|').map((c) => c.trim()); return [cmd.replace(/`/g, ''), what] as [string, string]; });
  if (!rows.length) throw new Error('README.md: "## CLI commands" has no `rewind …` rows');
  return rows;
}
