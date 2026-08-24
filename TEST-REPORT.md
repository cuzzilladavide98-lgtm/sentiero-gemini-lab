# Test Report — Sentiero Gemini Lab 21

Date: 2026-08-22  
Baseline: `v60S.271.1 · 2026-08-20`  
LAB: `v60S.271.1-gemini-lab.25 · 2026-08-24`

## Automated tests executed

### 1. Baseline integrity — PASS

The six supplied baseline runtime/document files still match `MANIFEST-v271.1.json`: **6/6 SHA-256**. The original files were not edited.

### 2. Restored static assets — PASS

All referenced static assets are present: 3 icons, 6 iOS splash images and 2 language JSON files. PNG dimensions match their filenames/manifest purposes. `tests/static_audit.py --require-assets` reports no missing local references.

### 3. Provider eradication — PASS

Live runtime/docs contain no active/reference residue for Anthropic/Claude, Anthropic endpoint/key prefix, Hugging Face Transformers/MiniLM, or WebLLM/Qwen. Migration/test fixtures that intentionally mention legacy names are excluded from the live-runtime assertion.

### 4. JavaScript / service-worker syntax — PASS

All three inline script blocks extracted from `index.html` pass `node --check`; `sw.js` also passes.

### 5. Secret isolation + export/import contract — PASS

Assertions verify:

- Gemini key lives in its own localStorage entry, outside `S`;
- backup JSON uses centralized `jsonExportSenzaSegreti(...)`;
- known provider-secret fields are stripped from exported JSON;
- import never calls `setGeminiKey()` and therefore cannot replace/remove the locally saved key;
- diagnostics never contain the key value.

Result: same-device export/import leaves the Gemini key in place while the exported file contains no key.

### 6. PWA cache isolation — PASS

LAB uses cache generation `sentiero-gemini-lab-271-25`; activation deletes only LAB-prefixed caches; static lookup is scoped to the LAB cache; Gemini API traffic bypasses the service worker.

### 7. Gemini adapter/contracts — PASS

Adapter/contract tests cover success, stable `/v1/interactions`, structured output, 429 retry/backoff, daily-quota classification, model fallback, auth error, malformed structured response, pre-abort/offline zero-network behavior, schema required/type/range/additionalProperties/nullability, and thinking normalization.

### 8. Deterministic `peso` / whisper regressions — PASS

`peso_contract.js`: **8/8** high-level cases pass. Client-side `peso:true` guards block quest/ritual/mastery updates independently of model compliance.

## Real-device tests reported by the user

On 2026-08-21 the user ran the LAB on a physical iPhone with their own Gemini key; the key was never shared in chat.

- Gemini connection: **PASS**, app reported `gemini-3.5-flash-lite`.
- Ordinary real distillation: **PASS** — “Domani alle 18 voglio fare una passeggiata di mezz'ora” preserved the diary text and produced one next-day 18:00 quest with duration detail and no observed duplicate.
- Grief/`peso` golden case: **PASS** — diary entry preserved, no generated quest/action.
- Lab 3 toast correction: **PASS** — user explicitly confirmed the toast is now correctly visible above the bottom bar.
- Lab 4 microphone: **FAIL UX** — recognizer start works, but normal stop, swipe-discard and immediate reuse were unreliable. This is the direct input for the Lab 5 input-layer rewrite below.

## 9. Microphone interaction contract — PASS (Lab 5 automated)

Real-device Lab 4 is recorded as **FAIL UX** despite normal SpeechRecognition starts: stop, swipe-discard and immediate reuse were unreliable. Lab 5 therefore deletes the microphone gesture machine instead of adding another threshold.

`tests/mic_ux_contract.js` verifies:

- tap/click is the single primary microphone input;
- `recording` is the only start/stop authority;
- no microphone pointer/hold/swipe handlers remain;
- every start creates a fresh `SpeechRecognition`;
- stale recognizers are aborted before start;
- stop detaches the global recognizer before `stop()`/`abort()`;
- visible `ferma` calls `stopRec()` directly;
- the historical click arbiter cannot veto `#mic`/`#btn-fermo` after iOS pointer cancellation;
- obsolete swipe-left instruction copy is absent.

Physical-iPhone two-consecutive-recording re-test is still required.

## 10. Automatic monthly ensō contract — PASS (automated)

`tests/enso_auto_contract.js` verifies:

- there is no manual `btn-enso-export` UI/handler;
- month closure calls `archiviaEnsoCapitolo(cap)` automatically;
- archive key is deterministic (`mese:<YYYY-MM>`);
- PNG archive uses LAB-local IndexedDB and does not enter `S`/backup;
- missing derived archive can be regenerated from the stored chapter after render/import;
- the monthly chapter visibly renders its ensō SVG;
- the pure SVG renderer emits month segments and gold marks from chapter data.

A true month-boundary closure on the physical PWA has not yet occurred; therefore on-device automatic archival is not claimed as tested.

## 11. Toast / bottom-bar contract — PASS (automated + physical iPhone)

Toast bottom is derived from `--barra-h`, its stack order is above `#barra`, and the old short-screen under-bar rule is absent. Physical-device confirmation has been received.

## 12. OCR safety/data-flow contract — PASS (automated)

`tests/ocr_contract.js` now verifies the complete code-level boundary before the real photo test:

- image orientation is requested from EXIF where supported;
- long side is capped at 1600 px and encoded JPEG at 0.82 quality;
- Gemini receives an image block plus a transcription-only instruction;
- OCR prompt explicitly forbids summarizing/correcting and marks truly illegible words as `[?]`;
- automatic transcription is shown in an editable field before collection;
- `Raccogli` uses the user-edited visible text as truth while preserving the original machine transcription separately as `raw`;
- cancel aborts the in-flight request;
- the temporary image data URL is released and the photograph is not persisted.

This is a code/data-flow PASS, not a claim of OCR quality. The next physical-device test still needs an actual photographed page.

## 13. Navigation + LCD/OLED isolation — PASS (automated)

The normal user-facing settings shortcuts in Parla/world and Diario are absent; persistent bottom `Altro` remains the settings destination. `tests/lcd_scope_contract.py` verifies that OLED is still the base theme, `theme-carta` is driven only by the LCD setting, ink canvas modes require LCD, and future rules in the dedicated LCD override lane cannot be unscoped.

## Tests still not claimed

- OCR quality against Google + camera/photo picker on physical iPhone;
- background/abort behavior during active Gemini request;
- service-worker upgrade/coexistence behavior;
- real-project 429/quota exhaustion;
- real month-boundary automatic ensō archival.

## Result

**Gemini Lab 6 code/package milestone: PASS.** Core Gemini migration, secret isolation, real connection/distillation/`peso`, toast correction, automatic monthly-ensō contract, OCR safety/data-flow, navigation cleanup and LCD/OLED isolation are verified to the stated level. The tap-only microphone rewrite now needs one physical two-consecutive-recording regression test.


## 14. Lab 6 physical/offline + LCD/persistence

### Physical iPhone — PASS

User-reported on the installed Home Screen PWA:

- two consecutive normal microphone recordings: PASS;
- offline reopen: PASS;
- offline microphone transcript saved to Diary: PASS;
- manual quests retained/usable in Oggi offline: PASS.

### Automated Lab 6 additions — PASS

- `lcd_subtractive_contract.js`: automatic ink mode, removed experimental toggles, scoped anti-emission overrides, prepaint ink classes;
- `lcd_scope_contract.py`: every selector in the LCD lane remains scoped to `body.theme-carta`;
- `persistence_contract.js`: pre-import snapshot, synchronous persistence verification, read-after-write verification, rollback and key isolation;
- diagnostics aggregate Gemini calls/tokens/retries without prompt/response content.

The Stanza/OCR physical test remains pending until the real evening gate opens.


## Lab 6 physical-device rejection / Lab 7 regression fix

### Lab 6 physical iPhone — FAIL

- LCD: user reported no perceptible change from previous Carta theme. Diagnostic confirms Lab 6 generation was actually loaded; this is not accepted as a cache issue.
- Stanza OCR: failed in both user-selected Bilanciato and Massimo, before token accounting. Safe diagnostics recorded one API request, zero success, zero input/output tokens.

### Root-cause tests added/fixed in Lab 7

- runtime LCD class is `theme-lcd`; `theme-carta` is explicitly removed and cannot prepaint;
- LCD substrate differs from OLED and the dedicated lane contains only `body.theme-lcd` selectors;
- Bilanciato OCR starts Flash-Lite, Max OCR starts 3.7;
- media requests route to `/v1beta/interactions`;
- preferred-model 403 falls through to the second model;
- 401 remains a terminal key failure;
- safe diagnostics expose last technical Gemini task/model/status records without prompt/response/key.

Automated regression suite: PASS. Physical Lab 7 LCD/OCR acceptance: **PENDING**.

## Lab 8 — API profiles / multimodal fidelity / LCD subtraction

### Risultati manuali ereditati dal Lab 7

- LCD sottrattivo: **PASS su iPhone reale**, con richiesta di ulteriori rifiniture minori.
- OCR Bilanciato: **PASS su iPhone reale** anche su calligrafia difficile; trascrizione non perfetta ma utilizzabile.
- Diagnostica dopo la prova: 2 operazioni Gemini, 2 richieste, 2 successi, 0 fallimenti, 0 retry, 3405 token input, 248 output.

### Nuovi contratti automatici Lab 8

- tre profili Gemini realmente distinti;
- OCR text-before-image;
- media resolution high/medium esplicita;
- preprocessing immagine differenziato per profilo;
- diagnostica per-call con profilo, latency, input/output/thinking token e risoluzione;
- LCD elimina halo del microfono, scie satelliti e scintille decorative senza modificare OLED.

Tutti i test automatici della migration continuano a passare. Le modifiche OCR Lab 8 richiedono comunque confronto fisico A/B sullo stesso tipo di pagina prima di dichiarare un miglioramento qualitativo.

## Lab 9 — delta da Lab 8

### Evidenza reale in ingresso
- OCR Bilanciato / Flash-Lite: PASS, 8.860 ms, `resolution=high`.
- OCR Massimo / Gemini 3.7 Flash: FAIL a 60.018 ms e 60.001 ms; nessun token contabilizzato nel client prima dell'abort.
- Tema LCD: PASS; resta solo un micro-scattare storico nel mondo.

### Contratti aggiunti
- background execution confinata a OCR Max + 3.7;
- `background:true` implica `store:true`, mentre le richieste normali restano `store:false`;
- polling GET, cancel e delete presenti;
- limite totale 210 s prima del fallback;
- diagnostica priva di contenuti con contatori background/poll/delete;
- world LCD visibile <= 42 ms tra frame (~24 fps), senza modifica del ramo OLED;
- banco Osservatrice/Frutto non scrive in `observerNotes` o `frutti`.

### Automated result after Lab 9 patch

**PASS** — static migration checks, full static audit, asset integrity, LCD/OLED scope + visual delta + subtractive contract + 24 fps smoothing contract, Gemini adapter/error/fallback tests, structured output contracts, export secret isolation, automatic ensō, microphone UX, OCR preprocessing, Max background create/delete contract, transactional persistence, `peso`, profile routing and read-only voice bench.

Physical iPhone acceptance remains pending for: Max background OCR completion/cleanup, LCD world smoothness, and the real Observer/Fruit bench outputs.


## Lab 10 — 2026-08-22

### Evidenza dispositivo ricevuta
- Lab 9 su iPhone Home Screen PWA confermato.
- Observer Max / `gemini-3.7-flash`: due risposte ricevute (~13.1 s, ~14.1 s), entrambe respinte localmente come `schema`.
- Fruit: **NOT TESTED**, perché il pacchetto di ieri era vuoto e nessuna richiesta Gemini è partita.
- LCD: look approvato, continuità ancora FAIL per micro-scattare percepito/video.
- OCR Max background: PENDING (Stanza non disponibile al mattino).

### Correzioni e contratti automatici
- Observer structured schema ridotto a `{note}`.
- Safe schema-shape diagnostics.
- Read-only bench allineato alla catena reale + `observer-distill`.
- Fruit vuoto marcato non-test.
- LCD sky rAF solo sotto `theme-lcd`; OLED scheduler storico preservato.
- Ensō LCD non più limitato a 24 fps.
- Persistenza metadati background/poll/delete in registro tecnico.

Tutti i test statici e contrattuali devono passare prima del packaging; i tre punti sopra (Observer, LCD continuity, OCR background) restano soggetti a retest fisico.


## Lab 11 additions
- Observer plain-text ownership contract: PASS (static/unit).
- Generic tolerant-then-strict structured parser contract: PASS.
- LCD live river cannot use OLED glow sprites / twinkle / nucleus bloom: PASS (static).
- OLED glow/sprite branch preserved: PASS (static).
- Physical iPhone verification for Observer and LCD continuity: PENDING.
- OCR Max background physical verification: PENDING.


## Lab 12 additions

- `lcd_ring_contract.js`: legacy Carta spiral renderer is absent; LCD reads the same progress target and arc geometry as OLED; seal wave/sparks/breathe are LCD-only removals.
- `observer_schema_contract.js`: current array-shaped Interactions `response_format`, final `model_output` extraction, prompt/meta leakage gate, schema fallback.
- `api_profiles_contract.js`: Max reasoning is task-specific instead of globally high for every heavy task.
- `read_only_voice_bench_contract.js`: adds the real Seed candidate/digest/API/filter path without product-state writes.
- existing baseline, secret isolation, peso, microphone, offline architecture, OCR/background, persistence and LCD/OLED isolation contracts remain green.


## Lab 13 — delta tests

**Esito automatico: PASS.**

- `observer_schema_contract.js`: Observer plain-text + quality gate; structured infrastructure preserved for multi-field jobs.
- `single_field_text_contract.js`: Observer/Fruit/Sfida/Seme/Terra/Capitolo are text; Distill/Desiderio/Pietra remain schema-bound.
- `read_only_voice_bench_contract.js`: production-like Observer + Seed + Sussurro; Sussurro uses a real stored packet, real gate, real final judge, zero product persistence.
- adapter regression suite: stable v1 text, structured JSON, final model-output extraction, schema fallback, 403 model fallback, 429 retry/quota, offline/abort all PASS.
- all previous LCD ring/smooth/subtractive, microphone, peso, OCR/background, persistence, secret isolation, ensō and asset contracts remain PASS.

**Esiti fisici ereditati:** Lab 12 LCD closed-ring semantics PASS; Observer visible quality PASS; Seed visible quality PASS. Diagnostics revealed both visible outputs were served by Flash-Lite fallback after 3.7 schema parse; Lab 13 is the retest that must prove actual 3.7 serving for monofield voice tasks.


## Lab 14 — structured multi-field delta

### Evidenza fisica Lab 13
- Observer: PASS, actual serving model `gemini-3.7-flash`, 22.390 ms, 1 API call.
- Seme: PASS, actual serving model `gemini-3.7-flash`, 6.070 ms, 1 API call.
- Total: 2 operations / 2 API requests / 2 successes / 0 failures / 0 retry.
- Sussurro: NOT TESTED; gate locale non soddisfatto, nessuna chiamata.

### Nuovi contratti automatici Lab 14
- `adapter.test.js`: response_format structured singolo come object + recovery di un model_output precedente solo se schema-validato.
- `structured_multifield_contract.js`: canonical response format, parser validato, Distill/Pietra restano multi-field JSON.
- `read_only_voice_bench_contract.js`: Distill reale non-peso + Observer/Seed/Sussurro + Pietra/Sfida con gate reali e senza persistenza prodotto.
- `single_field_text_contract.js`: i task a singolo valore restano testo; Desiderio/Pietra/Distill restano strutturati.
- tutti i contratti precedenti (baseline, secret, peso, mic, OCR/background, LCD/OLED, ensō, persistence) restano richiesti.

### Acceptance fisica Lab 14
PENDING: Distillazione strutturata deve mostrare JSON valido e, idealmente, `gemini-3.7-flash` senza fallback. Pietra/Sfida/Sussurro possono legittimamente restare NOT TESTED quando i gate reali non sono soddisfatti.

## Lab 15 — Desiderio structured + semantica Seme vuoto

### Evidenza fisica ereditata da Lab 14
- Distillazione structured: PASS, `gemini-3.7-flash`, ~5.98 s, 1 API call, JSON valido, zero fallback/retry.
- Observer: PASS, `gemini-3.7-flash`, ~1.61 s.
- Seed: API success ma `tout:0`; il vecchio banco lo etichettava impropriamente come `errore: vuoto`.

### Nuovi contratti
- `desiderio_bench_contract.js`: helper structured puro, produzione che lo riusa, banco manuale senza mutazioni e gestione non-errore del Seed vuoto.
- `single_field_text_contract.js`: aggiornato per verificare lo schema Desiderio nel nuovo helper puro.
- tutti i contratti precedenti restano obbligatori.

### Acceptance fisica Lab 15
PENDING: inserire un desiderio reale e un ostacolo reale in **Prova un Desiderio**, verificare `gemini-3.7-flash` + cresta + prima pietra e allegare diagnostica. Nessun dato deve comparire in Oggi/Diario/Montagna dopo il test.
\n\n## Lab 16 — Desiderio wire schema semplificato\n\n### Evidenza fisica precedente\n\nLab 15: `desiderio` ha fallito su entrambi i modelli con `schema:parse`; nessun HTTP error e nessuna mutazione di stato.\n\n### Nuovi contratti\n\n- wire schema `desiderio` senza `minItems/maxItems`;\n- descrizione remota ancora “esattamente 3 o 4 tappe”;\n- `_desiderioPayloadOk()` obbligatoria localmente: 3–4 tappe + pietra;\n- helper read-only e produzione condividono la stessa call;\n- `Capitolo` read-only usa il gate reale e non persiste capitolo/ensō;\n- safe diagnostics aggiungono lo status Interaction quando disponibile.\n\n### Acceptance fisica Lab 16\n\n- Desiderio real-input structured: **PENDING**\n- Capitolo: **PENDING / gate-dependent**\n- OCR Max background: **PENDING**\n- LCD progress incrementale: **PENDING**\n

## Lab 17 — rate governor tests — PASS

- 429 on a single model causes one network request, zero same-model retry and a local cooldown.
- A second call during that cooldown performs zero network requests.
- 429 on the preferred model may fall through once to a different model.
- `quota_exceeded` is distinguished from transient `rate_limit_exceeded`.
- multi-voice laboratory stops when the configured chain is fully cooling down.
- cooldown-only operations are diagnostic `pausa:*`, not counted as independent API failures.
- full pre-existing JS contracts, static audit, syntax, asset, LCD/OLED, OCR/background, peso, microphone, persistence and secret-isolation checks remain PASS.

Physical status: **PENDING** for the new cooldown UX. Lab 16 physical evidence is the regression fixture: 5 logical operations → 10 HTTP calls, all 429.


## Lab 18 additions

Physical Lab 17 diagnostics: **rate-governor partial PASS** — one Desire test made 2 HTTP calls total: 3.7 returned 429 and was put in cooldown without same-model retry; Flash-Lite was attempted once. Flash-Lite returned 12 output tokens with Interaction `incomplete` and failed the structured parser.

Automated Lab 18 contracts add:
- 3.7 Desire JSON Schema + Flash-Lite compact line-protocol fallback, both converging on the same stricter local validator;
- Pietra `COMPIUTO`/`PIETRA:` parser and 9-word ceiling;
- 429 counting through fallback traces;
- safe incomplete-reason signature when exposed by the API.

Physical checks still pending: Desire Lab 18, OCR Max background, LCD partial ring progression, Fruit after a non-empty previous day, and gate-dependent Sussurro/Pietra/Sfida/Capitolo.


## Lab 19 additions

### Physical evidence inherited from Lab 18
- Desire overall: **PASS** — real input produced a valid crest and first stone via `gemini-3.5-flash-lite` compact lines, no product-state mutation in the lab.
- Desire 3.7 structured transport: **RETIRED after repeated physical `incomplete/schema:parse`**; this is a transport decision, not a claim that 3.7 cannot reason about the job.

### Automated Lab 19 contracts
- both 3.7 and Flash-Lite use the same `T1..T4/P` Desire wire and the same strict local 3–4/word-count validator;
- period distillation excludes `peso` dates from diary text and check denominators;
- newest-first diary selection uses the newest six safe entries rather than the oldest six;
- streak/last-seal metrics are absent from the period package so a suspended peso day cannot leak indirectly;
- observer-distill strips protocol artifacts and passes a local quality gate before display/save.

Physical PENDING: observer-distill quality on the now-safe package, OCR Max background in the evening Stanza, LCD partial-ring progression on the next open day, Fruit on the next eligible safe prior day, and gate-dependent Sussurro/Pietra/Sfida/Capitolo.


## Lab 20 additions

- Physical Lab 19 diagnostics classified: one 3.7 429/cooldown, Desire protocol starvation, and one Flash-Lite structured Distill `incomplete`; gate-dependent `non testato` cards are not failures.
- New contracts verify model-aware thinking, Desire output budget/parser, and the single bounded Distill recovery.
- Laboratory result cards now distinguish success, real failure and temporarily non-applicable gates.


## Lab 21 — base linguistica / dizionario come infrastruttura

- La base linguistica pubblicata viene verificata all'avvio, non soltanto dopo una distillazione serale.
- La fetch usa un identificatore di generazione: una cache di un Service Worker precedente non può far accettare una base di una build diversa.
- `prescrizione` e gergo di sistema entrano nella base validata e vengono usati dal giudice locale e dal veto finale dei testi generativi.
- Il matching è su parola/locuzione intera: termini come `male` non possono colpire per sottostringa parole come `formale`.
- La diagnostica distingue base `incorporata` da base `pubblicata-validata`, con versione/impronta e soli conteggi tecnici.
- Rimossi i riferimenti provider obsoleti Anthropic dai pacchetti linguistici live.
- Nessun corpus esterno è stato incorporato: `naturalezza` resta peso zero finché una fonte reale e licenziata non viene scelta e testata.


## Lab 22 additions

- `lab24_language_runtime_contract.js`: base pubblicata caricabile da cache offline, policy di voce per famiglia, correzione delle due frasi locali fuori contratto, diagnostica Gemini cross-day.
- Physical OCR note is qualitative PASS/improved only; the supplied post-midnight Lab 20 diagnostic does not prove the serving model or background cleanup for that earlier call.


## Lab 23 additions

- LCD Garden contract: graphite canvas support, flat-pigment hearth/meteor/cairn/firefly path, OLED isolation.
- Rare-message banner contract: Perla/Dono persist until dismiss; Seme keeps interactive day-line.
- Front/AI wiring contract: live Gemini families map to concrete UI/state consumers; dead Terra excluded.
- Language-base SW handoff: online reload + post-controllerchange forced retry.

### Regression runner note

`tests/migrate_gemini.py` e `tests/migrate_support.py` sono tooling one-shot per trasformare il baseline pre-Gemini e non appartengono alla regression suite di un LAB gia migrato. La suite Lab 23 li esclude intenzionalmente; tutti i test di contratto/statici reali passano.


## Lab 24 additions

- `lab24_whisper_fruit_contract.js`: renderer Sussurro LCD separato dall'OLED, tempi UI ridotti, semantica accessibile, lingua comune + titolo utente protetto dal veto, pre-Frutto `CARICAMENTO` esplicito/skippabile, variante LCD senza spotlight, reset del clock di base linguistica nei backup senza base.
- Il backup reale e stato convertito **fuori dal repository**: nessun testo personale entra nei test o nel pacchetto Lab. La conversione preserva tutte le sezioni di storia e rimuove soltanto campo chiave legacy, diagnostiche runtime e stato tecnico della base linguistica da rigenerare.


## Lab 25 — video-derived regressions

- `lab25_fruit_causality_contract.js`: exact 24/08 physical regression — no independent 6 s threshold cutoff; Fruit starts during dawn; explicit skip is day-sticky; late result cannot reappear; loader pointer handler is detached before Share/Enter.
- `lab25_opening_observer_contract.js`: real Observer content no longer occupies a 2.6 s amber splash; persistent FIFO banner with truthful visibility/dismiss read semantics and LCD matte-jade styling.
- `VIDEO-OBSERVATIONS-2026-08-24.md` records the frame-level physical evidence and scope decisions.
