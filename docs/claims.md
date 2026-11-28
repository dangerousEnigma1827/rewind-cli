# Claims table

Every claim the site makes, with its source and provenance class (plan §9.4). No source means no claim.
Sources are files of Rewind at the captured sha (see `src/data/capture/manifest.json`), quoted verbatim, or the
capture artifacts themselves. Figures, seqs, ids, times and counts in the UI come from the artifacts and are not
repeated here; `tests/` checks them (integrity, depth and site tests).

Classes: **observed / derived / inferred** = Rewind's own levels, shown as it printed them · **cited** = stated in a
Rewind document · **artifact** = read from the capture · **authored** = written or drawn by us (◇).

## Hero (§4.1 #1)

| claim | source | class |
|---|---|---|
| "Postmortem debugging for Node.js applications." | `rewind/render.py:TAGLINE` → `source/render.json` | artifact (verbatim) |
| Headline "Record a Node.js run once. Then ask *why*." | approved copy (plan §4.1) | authored |
| "A stack trace says where an error surfaced. Rewind says which request caused it, who scheduled the failing work, what it waited on, and who changed the state it read." | README.md:8–14 — "which request the failing work belonged to", "which callback scheduled it, and from where", "what an `await` waited on, and which callback (possibly another request's) settled that promise", "who last changed the state it used" | cited |
| excerpt of `why bad --evidence` (findings only; the title line with the run id is left out) | `terminal/why-bad.<w>.ansi`; `tests/site.test.ts` checks every line is verbatim and in order | artifact |
| fact: Zero application code changes; Rewind records the run through Node.js preloading | `rewind/cli.py:84` — `subprocess.Popen([node, "--require", str(RECORDER), *cmd[1:]], env=env)`; README.md commands table — "runs the program with the recorder preloaded" | cited (code) |
| benefit: the crash traced back to its request and order | `findings/why-bad.json` (request), `runs/bad.json` (error event), order mapping as in the Scenario | derived (Rewind) |
| benefit: the overcharge (charged vs expected), no error | `runs/bad.json` log event; expected from prices.json | observed + authored |
| feature 3: findings graded; a wait on another request's settled promise is ◆ derived and the dependency ? inferred | README.md "Evidence levels" table; `findings/why-shared.json` (◆ "waited on work started by request #1", ? "depends on request #1 GET /a's shared in-flight work") | cited + derived/inferred (Rewind) |
| not on Home (moved or dropped): events recorded → story lines varies per capture (425–515 recorded across runs; `timeline bad` shows "16 events shown of 451 recorded"); the test count belongs to the captured commit (`manifest.json` `pytest`, shown in Documentation → Evidence) | `runs/*.json`, `manifest.json` | — |

## Investigation page: The Wrong Order Total Bug (formerly called the Phantom Discount)

| claim | source | class |
|---|---|---|
| orders, items, send times, payment times | `source/traffic.js`, `source/prices.json` | artifact |
| expected totals | prices summed, coupon as `checkout.js:24` (`Math.round(total * 0.9)`) | authored (computed) |
| request numbers of the orders; #1 is GET /health | `runs/bad.json` events (`request`) | derived (Rewind) |
| lines marked shared / write / use | found in `source/checkout.js` by pattern at build time | authored marks on verbatim source |
| charged column (wrong total, crash, correct total) | `runs/bad.json` log and error events (`charged()`) | observed |
| notes on the plain trace (no order id, no request, no loadCart, nothing flags the total) | `terminal/plain-node.txt`; `tests/site.test.ts` checks each note against it | authored, tested |

## Investigation (§4.1 #3)

| claim | source | class |
|---|---|---|
| every terminal block | `terminal/*.ansi` | observed (Rewind output) |
| swimlane events and times; cart writes | `runs/<label>.json` events, mutations | observed |
| lane membership; writer of each write | `runs/<label>.json` `request`, `writer` | derived (Rewind) |
| cart holder between writes | computed from observed writes | derived (site) |
| "used here" ticks: log/crash times | log and error events | observed |
| ◌ read markers in the lanes, and "value read" in the event detail | `runs/<label>.json` `read` events (`name`, `data.loc`, `data.value`), recorded only for `--watch` variables | observed |
| DiffView tokens and alignment | `findings/diff-good-bad.json` | derived (Rewind) |
| DiffView connectors | identical token text, A-only ↔ B-only | authored (explanatory) |
| expected vs charged (step 8) | `source/prices.json` + logs of `bad` and `fixed` | authored + observed |

### Limits (§4.1 #6)

Line numbers are omitted: each quote is checked verbatim against the file at the captured sha by `tests/depth.test.ts`.

| claim | source | class |
|---|---|---|
| captures: Async causality: the execution that created each resource, with creation sites and callback names | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Tree: creation ancestry (the execution that scheduled each resource) with creation sites and callback names” | cited |
| captures: Which request every event belongs to, for Node’s http server, including keep-alive | README.md — “- HTTP attribution covers Node's `http` server, including keep-alive.” | cited |
| captures: Timers, immediates, fs callbacks, promises and async/await chains, including promises shared between requests | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Timers, immediates, fs callbacks, promises and `async`/`await` chains (attribution through `await` verified in M0 E3, and through promises shared between requests in F15).” | cited |
| captures: Promise settlement: what an await waited on, and which callback settled it, but not whether it fulfilled or rejected | README.md — “- what an `await` waited on, and which callback (possibly another request's) settled that promise” | cited |
| captures: The first res.end() call of each response: the callback and source line that sent it | docs/handover/FEATURES_AND_LIMITATIONS.md — “`http.end` records the first `res.end()` call.” | cited |
| captures: Logs, uncaught throws and unhandled rejections in Node’s default throw mode | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Sync uncaught throws and unhandled rejections in Node's default `--unhandled-rejections=throw` mode.” | cited |
| captures: With --watch: every syntactic write to a top-level CommonJS variable, with location, request and before/after previews (200 chars max) | docs/handover/FEATURES_AND_LIMITATIONS.md — “Records every **syntactic** write to a watched variable declared at the top level of a CommonJS file, with location, writer request (via `eid`) and JSON previews of before/after (≤200 chars).” | cited |
| captures: With --watch: reads of the watched variables in instrumented code, with location, request and value, once per location per callback run | README.md — “Every expression that reads a watched variable is recorded too: its location, the callback and request” | cited |
| captures: With --watch: each watched variable’s value at the moment of an uncaught error | README.md — “When an uncaught error happens, the recorder also takes a **snapshot** of every watched variable's current value,” | cited |
| captures: A snapshot of the source files that ran, checked against load-time hashes | README.md — “along with a snapshot of your source files, checked against hashes taken as Node loaded them.” | cited |
| captures: Normal exit, process.exit, crashes, SIGINT/SIGTERM; a SIGKILLed run is kept and marked crashed | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Normal exit, `process.exit(n)`, crashes, SIGINT/SIGTERM; SIGKILL → partial run marked `crashed`.” | cited |
| does not capture: Reads of unwatched variables; even watched, reads through an earlier alias, in node_modules or ES modules, or inside functions the value was passed to | docs/handover/FEATURES_AND_LIMITATIONS.md — “- **Not seen:** reads through an alias made earlier, reads in `node_modules`/ESM, and reads inside functions the value was passed to.” | cited |
| does not capture: Whether a settled promise fulfilled or rejected | docs/handover/FEATURES_AND_LIMITATIONS.md — “- "Settled", never "resolved"/"rejected": `promiseResolve` fires for both and records no outcome.” | cited |
| does not capture: A listener one request registers and another request’s code calls synchronously | docs/handover/FEATURES_AND_LIMITATIONS.md — “- A listener registered by one request and invoked synchronously by another's code runs in the invoker's context.” | cited |
| does not capture: The real sender behind middleware that wraps res.end | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Middleware that wraps `res.end` itself (e.g. compression) is recorded when it calls the original `end`, which may be in its own callback.” | cited |
| does not capture: Every function call or variable value; there is no stepping backwards | README.md — “doesn't capture every function call or variable value, can't set breakpoints, and has no web UI.” | cited |
| does not capture: Breakpoints or a web UI | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Not a full time-travel debugger: no per-function-call tracing, no arbitrary variable values, no stepping backwards, no breakpoints, no web UI.” | cited |
| does not capture: With --watch: writes through aliases, destructuring targets, node_modules, ESM files, writes inside functions the value is passed to, same-named locals | README.md — “- writes through aliases (`const c = currentCart; c.x = 1`)” | cited |
| does not capture: https, http2, outgoing HTTP clients as request anchors, worker threads, child processes | docs/handover/FEATURES_AND_LIMITATIONS.md — “- `https`, `http2`, outgoing HTTP clients as request anchors, worker threads, child processes: not instrumented.” | cited |
| does not capture: Unhandled rejections in --unhandled-rejections=warn or none mode | docs/handover/FEATURES_AND_LIMITATIONS.md — “- `--unhandled-rejections=warn\|none`: rejections not recorded.” | cited |
| does not capture: After SIGKILL: up to the last 256 buffered non-error events (errors are written at once) | docs/handover/FEATURES_AND_LIMITATIONS.md — “- SIGKILL: abrupt termination can lose up to the last 256 buffered non-error events; error events are written immediately, and the run is marked `crashed`.” | cited |
| not tested: macOS | docs/handover/FEATURES_AND_LIMITATIONS.md — “macOS not tested.” | cited |
| not tested: Python 3.13 and 3.14 (the suite has run on 3.15.2 and 3.12.3) | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Python ≥ 3.12 per `pyproject.toml`; the suite has run on 3.15.2 (Windows) and 3.12.3 (Ubuntu 24.04, WSL2). 3.13/3.14 not run.” | cited |
| not tested: Node 20 and 22: requires Node ≥ 20, developed on v24.22.1 | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Node.js ≥ 20 (developed on v24.22.1), CommonJS apps, Node core `http` servers including keep-alive.” | cited |
| not tested: causal reconstruction outside Node 24 on Windows; for await, async generators, AbortSignal, worker threads, libraries managing async context | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Measured only on Node 24 on Windows. `for await`, async generators, `AbortSignal`, worker threads and libraries that manage async context themselves are untested.” | cited |
| overhead: About 1.9× wall time with promise creation stacks (the default) and 1.1× without them, on an HTTP-heavy benchmark: 300 requests, each an fs read, a timer and Promise.all, median of 3 runs. About 330 events per request. | docs/handover/FEATURES_AND_LIMITATIONS.md — “- Promise creation stacks cost ~1.9× wall time on an HTTP-heavy benchmark (1.1× with `REWIND_PROMISE_STACKS=0`, losing `async` function names in chains).” | cited |
| overhead workload | spikes/RESULTS.md — “Workload: 300 HTTP requests (fs read + timer + `Promise.all`), median of 3 runs.” | cited |
| overhead of res.end() recording: median +3.4% over 9 interleaved runs on the same workload, inside the run-to-run spread, not clearly zero (a separate A/B, not a general figure) | spikes/causal/RESULTS.md — “median 1.499 s vs 1.550 s (+3.4%)” | cited |

### Built on evidence (§4.1 #5)

| claim | source | class |
|---|---|---|
| status line | spikes/RESULTS.md:6 — “**Status: 39/39 checks pass, plus E0, E5b, E6 and E7.** The first run was 17/33.” | cited (verbatim) |
| S1–S4 status | spikes/causal/RESULTS.md — “**Status: 38 checks: 36 PASS, 0 FAIL, 1 AMBIGUOUS, 1 LIMIT.**” and, after F15, “`check.py` still gives 38 checks: 36 PASS, 1 AMBIGUOUS, 1 LIMIT.” | cited (verbatim) |
| S1: When is a promise settled, and by which callback? PASS (1 AMBIGUOUS); fulfilled vs rejected not recorded | spikes/causal/RESULTS.md — “## S1: promise settlement timing — PASS (1 AMBIGUOUS)” | cited |
| S2: Does every resource record the execution that created it? PASS; 8/8 contexts; 197 story events agree | spikes/causal/RESULTS.md — “## S2: `eid` on `async.init` — PASS” | cited |
| S3: Which shared async patterns can be reconstructed? PASS (1 LIMIT); trigger links misattributed three; sync listener hand-off is the limit | spikes/causal/RESULTS.md — “## S3: shared async patterns — PASS (1 LIMIT)” | cited |
| S4: Which callback called res.end()? PASS; 5 routes; the response event carried the request itself (6/6) before | spikes/causal/RESULTS.md — “## S4: `res.end()` call context — PASS” | cited |
| the S1–S4 results describe fixtures on Node 24 / Windows, not product guarantees | spikes/causal/RESULTS.md "Remaining uncertainties" — “**Only measured on Windows / Node 24.**” | cited |
| E0: Does the Python 3.15 stack work? PASS; typer 0.29.2, rich 15.0.0, pytest 9.2.0, SQLite 3.53.4 | spikes/RESULTS.md:8 — “## E0 — Python 3.15 stack: PASS” | cited |
| E1: Can async causality be walked back to its root? PASS; fs.readFile is 4 chained FSREQCALLBACK hops; only the first has user frames, so frameless hops are collapsed | spikes/RESULTS.md:12 — “## E1 — async causality tree: PASS” | cited |
| E2: Which callback threw, for sync throws and rejections? PASS (two different mechanisms); uncaughtExceptionMonitor only: it observes without changing crash semantics or exit codes | spikes/RESULTS.md:19 — “## E2 — exception context: PASS (two different mechanisms)” | cited |
| E3: Does request attribution survive await? PASS; two concurrent requests, each log attributed to its own request root only | spikes/RESULTS.md:31 — “**Request attribution through `await` works.**” | cited |
| E4: Does the recorder record itself? PASS; zero async resources attributed to the recorder; seq contiguous, no lost or duplicated lines | spikes/RESULTS.md:35 — “creates zero async resources attributed to the recorder” | cited |
| E5: Does a run survive crashes? PASS; run.end flushed on all four exit paths; 201k rows into SQLite (WAL) in 0.32s | spikes/RESULTS.md:40 — “E5b: 201k rows written to SQLite (WAL mode) in the OneDrive folder in 0.32s” | cited |
| E6: What does recording cost? PASS; 1.1× without promise stacks, 1.9× with them (the default); about 330 events per request | spikes/RESULTS.md:50 — “\| stacks incl. promises \| 1.12s \| 1.9 \| 99k \| 11.9 MB \|” | cited |
| E7: How should writes to a variable be tracked? AST rewrite: SHIP; 0.14µs per watched write; four approaches compared (below) | spikes/RESULTS.md:60 — “0.14µs per watched write (1M writes, warm)” | cited |
| E7 AST rewrite of watched names: 0.14µs per watched write; Ship, as --watch | spikes/RESULTS.md:60 — “**SHIP** as `--watch name[,name]`” | cited |
| E7 Inspector logpoint: ~39µs per hit; Reject: about 100× slower, and still needs an AST | spikes/RESULTS.md:61 — “Reject: about 100× slower and still needs an AST to pick the lines” | cited |
| E7 Deep Proxy via rewind.track(obj): 0.65µs per write; Stretch goal only: breaks identity, needs code edits | spikes/RESULTS.md:62 — “Stretch goal only, documented hazard” | cited |
| E7 Out-of-process CDP pause: not built; Reject: pausing changes the timing that causes the race | spikes/RESULTS.md:63 — “Pausing per write changes timing, which would hide the very race the demo is about.” | cited |
| B12 Keep-alive requests attributed to each other: Requests on one keep-alive connection shared an anchor, because Node’s HTTPINCOMINGMESSAGE is per connection. A per-request AsyncResource('REWIND_REQUEST'); the req/res events run in its scope. (test_keepalive_requests_get_distinct_anchors) | docs/handover/ENGINEERING_LOG.md:307 — “### B12. Keep-alive requests attributed to each other” | cited |
| B18 Trigger-only attribution moved work between requests: found in spike S3; a shared promise put #2's log and a shared rejection's logged error into #1. Attribution now walks the creating execution; the trigger walk reports disagreement. (test_shared_in_flight_promise_keeps_each_requests_work_in_that_request) | docs/handover/ENGINEERING_LOG.md — “### B18. Trigger-only attribution moved work between requests” | cited |
| B13 Nondeterministic HTTP date-cache timer in diff: Diffs of two good runs diverged: Node’s HTTP date-cache timer fires nondeterministically. Callbacks with no observable effect are excluded from the steps compared. (test_diff_of_two_good_runs_has_no_divergence) | docs/handover/ENGINEERING_LOG.md:317 — “### B13. Nondeterministic HTTP date-cache timer in `diff`” | cited |

### How it works (§4.1 #4)

| claim | source | class |
|---|---|---|
| pipeline: Node writes facts, Python interprets | docs/ARCHITECTURE.md:20 — “The Node side only writes facts. All interpretation happens in Python.” | authored diagram of a cited structure |
| pipeline blocks: recorder incl. creation/trigger/settlement, first res.end(), watched writes and reads; source snapshots at ingest; analysis incl. response paths, pending, state_at; two front ends (CLI, Textual app) sharing rewind/recording.py | docs/ARCHITECTURE.md diagram and "Interactive app (`rewind/tui/`)": “rewind/tui/                Textual app over the same analysis”; file chips checked against `source/repo-files.json` | authored diagram of a cited structure |
| attribution follows the creating execution, not trigger links; a trigger walk misattributes shared promises | docs/ARCHITECTURE.md "Attribution" (`request_of` walks creation links; “Until F15 it walked `tid`”); README.md "Causal reconstruction" | cited |
| watched write at checkout.js:12 and read at checkout.js:23, before/after instrument() | `source/checkout.instrumented.js` lines 12 and 23 (`__rw.w`, `__rw.r`); seqs from `findings/why-bad.json` observed findings | artifact |
| causal reconstruction: created by vs waited on; settled, never resolved/rejected; two-link diagram | README.md "Causal reconstruction"; `findings/why-shared.json` (each node parsed from a finding by `sharedPromise()`, checked by `tests/site.test.ts`); `terminal/why-shared.*` | cited + observed/derived/inferred (Rewind) |
| the shared-promise example is Rewind's own fixture `tests/fixtures/shared_inflight.js`, recorded by the capture | `source/shared_inflight.js`; `manifest.json` `runs.shared` | artifact |
| keep-alive: HTTPINCOMINGMESSAGE is per connection | docs/ARCHITECTURE.md:31 — “Node's own `HTTPINCOMINGMESSAGE` is per connection, so without this, keep-alive requests are attributed to each other.” | cited |
| Get started: install commands | README.md — “npm install --prefix recorder # needed for --watch” | cited; verified by the M6 fresh-clone run |
| Get started: the tour (record, why --evidence, why -r 2, timeline, pending, record --sequential, diff, rewind) and what each shows | README.md "Record and inspect a run", "Investigate interactively"; each output is captured (`manifest.views`) except bare `rewind`, the interactive app | cited + artifact |

## Investigation step copy (§3.6, `src/lib/investigation.ts`)

| claim | source | class |
|---|---|---|
| 1: N orders arrive at overlapping times; one request crashes; the trace names no order and no request; nothing flags the wrong total | `source/traffic.js` (count, `at`); `terminal/plain-node.txt` (checked by `tests/site.test.ts`) | authored, tested |
| 2: preloaded with --require, no change to the app; same crash, now recorded | `rewind/cli.py:84`; `terminal/record-bad.*` | cited + observed |
| 3: findings are graded ● ◆ ? with the event seqs behind them | README.md:7–13; `terminal/why-bad.*` | cited + observed |
| 4: the A-101 log line belongs to request #2 | `runs/bad.json` (log event `request`), interpolated at build | derived (Rewind) |
| 5: any event can be explained; Rewind cites #2's recorded read at checkout.js:23 and derives it was #3's value; the race stays inferred. `why -r 2`: res.end() in the paymentConfirmed timer at checkout.js:36; most of the time passed before that timer ran | `findings/why-bad-seq.json` (● read, ◆ "it read request #3's value", ? race), `findings/why-bad-r2.json` (● "res.end() was called in …", ◆ "most of the time (…)"); every value parsed by `overcharge()` | observed + derived + inferred (Rewind) |
| 6: without --watch Rewind claims no write, points at the module-level name, suggests --watch | `analysis.py:303–311`; `findings/why-nowatch.json` | derived + inferred (Rewind) |
| 7: orders one at a time pass; same code path, different interleaving | `manifest.json` good run exit 0; diff finding "the interleaving changed, not the code path" | observed + derived (Rewind) |
| 8: the patch passes each request its own cart; why reports no errors; every total right | `source/fix.patch`; `terminal/why-fixed.*`; `tests/investigation.test.ts` totals | observed + authored |

## Other authored copy

| claim | source | class |
|---|---|---|
| Section lede, How it works: the recorder writes facts, Python interprets | ARCHITECTURE.md:17 (row below) | cited |
| Section lede, Built on evidence: the main design choices were tested in experiments before they were built | spikes/RESULTS.md: "Decisions locked for production" after E0–E7 | cited |
| How it works: Rewind follows creation links up to a request anchor; a stack trace stops at the timer | `rewind/analysis.py` `request_of` (“the creation chain reaches its handler”); `terminal/plain-node.txt` | cited (code) + observed |
| How it works: which requests share a connection varies from run to run | `capture/SCHEMA.md` "Known run-to-run variation": #1+#2 in one capture, #1+#2+#4 in another (M1, re-seen in M6) | observed by us across captures |
| How it works: the line number is unchanged, so stack traces are too | `source/checkout.instrumented.js` has the same line count; README.md "Line numbers in your stack traces are unchanged." | artifact + cited |
| Built on evidence: RESULTS.md calls the overwrite observed; the engine labels the writer derived | RESULTS.md:68 vs `analysis.py:330` (`DERIVED`); plan §2.8 | cited |
| Get started: Set-ExecutionPolicy -Scope Process RemoteSigned lets the venv activate under the Restricted default | verified in M6 (below) | verified |

## Verification of Get started and the tour (M6, 2026-11-23)

Historical record at `388fe45`. The site now cites `f8fb827`; that commit was re-captured and its test suite re-run (2026-11-28, Windows 11), but the PowerShell and WSL fresh-clone install routes below were not repeated at `f8fb827`.

| route | result |
|---|---|
| Windows PowerShell 5.1, fresh `git clone` of Rewind.git (main = `388fe45`), every published command | all succeed; bad: A-101 $161, #3 TypeError; good: $128/$186/$11; diff "14 of 21 (A) / 20 (B)", "3 step(s) later"; `why --seq` "not proven"; nowatch claims no write; `git apply demo/fix.patch` applies; fixed: $128/$186/$11, "no errors recorded" |
| Windows PowerShell 5.1 under the Restricted policy | `.venv/Scripts/activate` refused; works after `Set-ExecutionPolicy -Scope Process RemoteSigned` (now in the published note) |
| bash, WSL Ubuntu, Python 3.12.3, Node 24.22.2, clone of `388fe45` | the same outcomes for the whole sequence, `git apply` included. `python3 -m venv` needs the python3-venv package (stated in the note; not installable here without sudo, so Rewind's B17 route made the venv) |
| website fresh clone, no Python on PATH | `npm ci && npm run build && npm test`: build complete, 370 tests pass |
| re-capture from the fresh Windows clone (to a scratch folder, committed artifacts untouched) | findings, diff tokens and opcodes, per-run stories and writers, and the `tree -r 3` shape identical; keep-alive grouping and counts vary, as documented |

Both repositories are public: [github.com/dangerousEnigma1827/Rewind](https://github.com/dangerousEnigma1827/Rewind) (`main` = `f8fb827` on 2026-11-28, the captured sha) and [github.com/dangerousEnigma1827/rewind_demo_website](https://github.com/dangerousEnigma1827/rewind_demo_website) (this site; Rewind's README links it as `rewind-cli`, which resolves to the same repository). The judge-facing demo is [github.com/dangerousEnigma1827/rewind-demo-test](https://github.com/dangerousEnigma1827/rewind-demo-test). Checked anonymously with `git ls-remote` on 2026-11-28.

## Home showcase (refinement, 2026-11-23)

| claim | source | class |
|---|---|---|
| 154 tests pass; 104 of them start real Node.js processes | `src/data/verify/rewind-tests.json`: `pytest -q -p nodespy` (`capture/nodespy.py`) in a fresh local clone at `f8fb827` (2026-11-28); agrees with `manifest.json` `pytest` (checked by `tests/home.test.ts`) | observed (verification run) |
| ~330 events per HTTP request, in a 300-request benchmark (fs read + timer + Promise.all, median of 3 runs); overhead 1.1×, 1.9× with promise stacks | spikes/RESULTS.md:43, :48, :50, :53 (E6); figures checked by `tests/home.test.ts` | cited |
| Showcase: record, why, why -r, timeline, tree, pending, at, diff with output; runs and the interactive app (bare `rewind` / `rewind ui`) named beneath | README.md "## CLI commands" table at f8fb827; `tests/home.test.ts` checks every README command is shown or named | cited |
| each command's output in the showcase | `terminal/{record-bad,why-bad,why-bad-r2,timeline-bad,tree-bad,pending-bad,at-bad,diff-good-bad}.<w>.ansi`; `tests/home.test.ts` checks command ↔ capture | artifact |
| First run: `rewind record -- node app.js`, `rewind why` | `rewind/render.py:253` (landing screen's "record your first run"); `why` defaults to the latest run (`cli.py`, RUN default `last`) | cited (code) |
| Preview: three customers order at nearly the same time; C’s request overwrote the shared order data, B’s request then read it at checkout.js:23 and failed; ● recorded write, read and failure; ◆ B read C’s order data; ? the overwrite caused the failure | `runs/bad.json` lanes, mutations, read and error; the overwrite and the read are `why-bad.json`'s observed evidence, "it read request #4's value" its derived finding, the quote its inferred one; Customer A/B/C = the POST /order requests in arrival order (authored labels) | observed + derived + inferred; labels authored |
| No licence line | neither Rewind nor this repository has a licence file at the captured sha | — |
