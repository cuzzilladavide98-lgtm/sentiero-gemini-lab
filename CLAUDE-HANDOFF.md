# Sentiero Gemini Migration

## 1. Executive summary

Current review milestone: `v60S.271.1-gemini-lab.25 · 2026-08-24`. This is an experimental migration branch of Sentiero from Anthropic + two local ML/LLM experiments to Google Gemini, while preserving Sentiero's deterministic offline engine. The branch introduces a provider-neutral AI layer, structured-output contracts, Gemini multimodal OCR, explicit quota/error handling, secret separation, LAB storage/cache isolation, and a hardened `peso` boundary.

## 2. Baseline

`v60S.271.1 · 2026-08-20`, generation `271001`, cache `sentiero-v60s-271-1`. Original uploaded files were hash-verified against `MANIFEST-v271.1.json` and were not edited.

## 3. Objective

Replace live Anthropic calls and removable local ML/LLM dependencies with Gemini where generative intelligence adds value; preserve deterministic/offline Sentiero behavior.

## 4. Previous architecture

```text
Domain → deterministic JS
      → Anthropic remote calls
      → MiniLM/Transformers local semantic helper
      → Qwen/WebLLM optional local generated whisper
```

## 5. New architecture

```text
Domain → deterministic JS (preserved)
      → aiCall(provider-neutral)
          → scheduling/retry/abort/schema validation
          → Gemini Interactions API
              → 3.7 Flash (heavy)
              → 3.5 Flash-Lite (cheap)
```

See `GEMINI-ARCHITECTURE.md`.

Lab 5 additionally narrows two UI boundaries after physical-iPhone feedback: microphone input is now tap-only with a fresh recognizer per use, and the persistent `Altro` tab is the sole normal settings entrance. OLED remains base CSS. After Lab 6 was visually rejected on-device, LCD no longer activates the historical `body.theme-carta` light overlay: Lab 7 uses a separate `body.theme-lcd` dark-matte subtractive layer.

## 6. Files modified

- `index.html` — provider layer, routing, contracts, key isolation, local-ML removal, UI, diagnostics, `peso` hardening.
- `sw.js` — LAB cache namespace, cache isolation, Gemini API bypass.
- `manifest.json` — LAB install identity.
- `privacy.html` — actual Gemini data flow, EEA/security caveats.
- `guida.html` — Gemini setup/current behavior.
- `inizia.html` — Gemini LAB onboarding copy.
- baseline icons, iOS splash assets and `lingue/*.json` — restored from the user-supplied project package; `base-it.json` retagged to the LAB generation so its existing version-alignment guard remains effective.

## 7. Functions removed

- Anthropic-specific request engine and model-regime logic.
- direct Anthropic connection test.
- Transformers/MiniLM loader/classifier layer.
- WebLLM/Qwen local generation engine and related UI/startup.

Deterministic `pesoLocale()` and `sussurroLocale()` were intentionally retained.

## 8. Functions new / materially changed

- `aiCall()` — provider-neutral orchestration entry.
- `_geminiRun()` — Google-specific adapter.
- `_aiPump()` — priority/concurrency scheduler.
- `_schemaValueOk()` — local structured-output validation.
- `_aiThinkingFor()` — model-specific thinking-level normalization.
- `setGeminiKey()` — key kept outside Sentiero state.
- `askDistill()` — migrated main distillation contract.
- `toggleMicrofono()` — tap-only voice start/stop authority; no pointer/swipe microphone state machine.
- `startRec()` / `stopRec()` — fresh-recognizer lifecycle for Safari reuse.
- `applyTheme()` — existing theme boundary preserved: OLED base, LCD via `theme-carta`; new LCD override lane is contract-guarded.

## 9. Anthropic eradication report

Static live-runtime scan passes: no Anthropic/Claude endpoint, key prefix, request function or provider-specific request parameter remains in runtime/docs.

## 10. Local ML eradication report

Removed: Transformers/MiniLM and WebLLM/Qwen runtime code, settings, startup/download paths and documentation. Preserved: deterministic JavaScript engine and offline heuristics.

## 11. Gemini models

- `gemini-3.7-flash` for heavy/contextual/multimodal work.
- `gemini-3.5-flash-lite` for short, frequent, structured work.

The selection was re-verified against Google documentation on 2026-08-21 rather than inherited from model memory.

## 12. Prompt/contracts migration

Anthropic assistant prefill and provider-specific sampling/thinking parameters were removed. JSON tasks use Gemini structured outputs where practical. Textual defensive parsing remains in selected legacy call paths.

## 13. Structured outputs

Schemas live in `AI_SCHEMAS`. The adapter requests `application/json`, parses JSON, then validates required fields/types/enums/ranges locally.

## 14. Rate limits

No static RPM/RPD constants are embedded. Requests are queued with concurrency 2. 429 receives retry/backoff/jitter once before returning normalized quota/rate errors. Daily local diagnostics count calls/results. Project-specific limits remain authoritative in AI Studio.

## 15. Fallback

Base mode remains fully deterministic. Generative failures preserve diary text and fall back to local proposal extraction. Missing cosmetic generations do not block task completion.

## 16. Security

The Gemini key is kept in a dedicated LAB localStorage entry, outside state, export and diagnostics. Every JSON backup is additionally serialized through a centralized secret scrubber. Export/import on the same device does not touch the stored key; a new device requires the key once because the backup intentionally carries no secret. This prevents accidental backup leakage but is explicitly **not** treated as backend-grade secret storage. Google recommends a backend proxy for production client apps.

## 17. Privacy implications

Generative content is sent directly from the browser to Google using the user's key. Current Google Terms create a material EEA/public-distribution issue: API Clients made available to EEA users may use only Paid Services, and the developer service is framed for professional/business use rather than consumer use. Do not mark public Italian rollout compliant without separate review.

## 18. Tests

See `TEST-REPORT.md`. Static, syntax, eradication, secret/cache isolation and deterministic `peso` tests pass. Real iPhone tests additionally passed Gemini connection, one ordinary distillation, one grief/`peso` case and the toast correction. Lab 4 microphone real-device testing proved that recognizer start works but stop/discard/reuse UX does not. Lab 5 therefore removes microphone gesture ownership entirely and uses tap-only start/stop with a fresh recognizer per use. Lab 6 real Stanza OCR failed before any tokens were returned. Lab 7 changes multimodal transport to the currently documented `/v1beta/interactions`, makes Bilanciato/Max heavy routing genuinely different, and falls through model-specific 400/403/404 failures. Real OCR must be re-tested; static contracts alone are not acceptance.

## 19. Manual testing

User-run physical-iPhone results received on 2026-08-21:

- **PASS** connection test, app reported `gemini-3.5-flash-lite`;
- **PASS** “Domani alle 18 voglio fare una passeggiata di mezz’ora” -> diary preserved + one scheduled quest at 18:00 + duration detail;
- **PASS** grief/`peso` input -> diary preserved, no synthetic quest;
- **PASS in Lab 3** toast is now fully visible above the bottom navigation on the physical iPhone;
- **FAIL UX through Lab 4** microphone recognition opens, but normal stop, swipe-discard and immediate second use were unreliable on physical iPhone.

Lab 5 replaces the input layer instead of tuning another gesture state: `#mic` has no pointer/swipe handlers; its semantic click toggles `startRec()` / `stopRec()`, the global gesture arbiter explicitly exempts microphone controls, and each recording receives a fresh SpeechRecognition object. `ferma` remains a direct STOP fallback and Butta/Tieni own discard/keep. This Lab 5 path awaits one two-consecutive-recordings iPhone re-test.

The old manual/double-tap ensō export is no longer a user action. Monthly chapter closure now automatically derives the ensō, renders it in the monthly recap and archives a PNG in LAB-local IndexedDB. The archive is derived from canonical chapter data and can be regenerated after import; it does not enter backup JSON.

## 20. Known issues

See `KNOWN-ISSUES.md`. Missing assets, toast placement, microphone and redundant settings shortcuts are resolved on physical iPhone; offline base behavior also passed. Lab 6 LCD and OCR both failed device acceptance. Lab 7 contains corrections but requires fresh physical-iPhone acceptance. Real month-boundary ensō archival, quota behavior and the EEA/public-distribution model remain open.

## 21. Diff summary

The core change is intentionally concentrated in the AI/local-ML layer, settings copy, service-worker isolation and supporting documentation. Unrelated visual/domain systems were not broadly refactored.

## 22. Review instructions for Claude

**NON assumere che questa migration sia corretta perché è stata prodotta da un altro modello. Trattala come una pull request esterna. Verifica codice, contratti API, sicurezza, fallback, regressioni, termini Google, compatibilità iOS/PWA e test. Integra nella mainline soltanto ciò che supera la tua review.**

In particular, independently re-check:

1. current Interactions API request/response fields;
2. 3.7 Flash / 3.5 Flash-Lite availability and thinking behavior;
3. JSON schema complexity and semantic validation;
4. `peso` golden/adversarial behavior;
5. same-origin storage/service-worker isolation;
6. client-side BYOK threat model;
7. EEA Terms interpretation at review time.

## 23. Suggested merge plan

1. Run the complete LAB package locally and execute the real-key test protocol on desktop browser first.
2. Run golden/adversarial `peso` and distillation inputs against Gemini.
3. Test OCR with easy + difficult pages.
4. Re-test Lab 5 with two consecutive tap-start/tap-stop recordings, then test standalone iPhone offline/reload/background abort.
5. Freeze the manual-test results in `TEST-REPORT.md` and only then ask Claude to review the branch against baseline.
6. If accepted, cherry-pick/provider-layer changes into mainline rather than replacing the whole main file blindly.

## Manual test protocol

1. **Base without key** — import a copy of a mainline backup; verify diary/tasks/rituals/reload/offline.
2. **Gemini key** — create/restrict it in Google AI Studio; never paste it into chat; save it in LAB and run `Prova connessione`.
3. **Talk/write and distill** — ordinary note with two tasks/date/time.
4. **Peso golden cases** — ordinary bad day, grief, severe event, ambiguous phrase, mixed pain + real commitment. Confirm painful entries create no actions.
5. **Tick a task** — verify completion never waits on Gemini; generated whisper may fail silently without breaking state.
6. **Fruit / observer** — compare quality and check no duplicate/burst behavior.
7. **Photo OCR** — photograph a page; confirm recognized text is shown and editable before collection.
8. **Offline** — disable network and verify Base keeps working.
9. **Restart** — kill/reopen PWA; verify state survives and key is still separate.
10. **Backup** — export, inspect JSON: no Gemini/legacy API key must be present; then import the backup on the same device and verify the already-saved Gemini key is still present.


### Lab 6 device results

Physical iPhone reports received from the user on 2026-08-21:

- Lab 5 microphone two-consecutive-recording regression: **PASS**;
- offline Home Screen PWA reopen/base engine: **PASS**;
- offline microphone transcript preserved to Diary: **PASS**;
- manually entered quests preserved/usable in Oggi offline: **PASS**;
- Stanza/OCR remains pending until the product's real 19:00 gate opens.

Lab 6 additionally promotes LCD ink rendering from experiment to default LCD behavior, removes the user-facing ink toggles, and makes import transactional with read-after-write verification and rollback to the pre-import state on persistence failure.


### Lab 7 correction note for reviewer

Do not treat Lab 6's automated LCD/OCR PASS labels as evidence. Physical testing invalidated them. Diagnostic evidence confirms the user was on Lab 6 / SW 271006, so cache staleness is not an explanation. Review Lab 7 specifically for: (a) the retirement of runtime `theme-carta` in favor of `theme-lcd`; (b) media endpoint selection; (c) distinct Balanced vs Max heavy routing; (d) 403/400/404 fallback semantics; and (e) safe diagnostic observability without content leakage.

### Lab 8 delta

- Lab 7 è stato validato fisicamente per LCD e OCR Bilanciato.
- Lab 8 aggiunge un secondo passaggio sottrattivo LCD senza toccare OLED.
- Gemini profiles sono ora semanticamente distinti: Max = 3.7-first/deeper; Balanced = Lite-first + 3.7 fallback; Fast = Lite-only/reduced thinking.
- OCR segue le current Gemini image best practices: prompt before image and explicit media resolution; see `AI-TASK-MATRIX.md`.
- Safe diagnostics now support empirical A/B comparison using latency and token counts without recording user prompts/responses/key.

### Lab 9 delta

**Evidenza dispositivo reale che ha motivato il delta:** Lab 8 OCR Bilanciato/Flash-Lite ha chiuso in 8.860 ms; OCR Massimo/3.7 è stato troncato due volte a 60.018 e 60.001 ms. Il tema LCD Lab 8 è stato approvato percettivamente; resta solo uno scatto nel mondo.

**OCR Max:** il primo tentativo `ocr` su `gemini-3.7-flash` usa Interactions background execution. La richiesta crea una Interaction con `background:true, store:true`, polla lo stato ogni ~3 s, aspetta al massimo 210 s, cancella su abort e invia DELETE dopo ogni stato terminale. Se 3.7 non chiude, la catena continua su Flash-Lite. Le chiamate normali restano `store:false`. Verificare soprattutto CORS GET/cancel/DELETE su Safari iOS e che `deleted` sia 1 nella diagnostica.

**Privacy:** la temporanea persistenza server del solo OCR Max è dichiarata nella privacy e nelle impostazioni. Non promuovere questa branch senza mantenere questa informazione: background execution è incompatibile con `store:false` secondo la documentazione Google corrente.

**LCD:** il ramo `theme-lcd` resta invariato esteticamente rispetto a Lab 8; cambia solo la cadenza del tratto visibile da 125 ms (~8 fps) a 42 ms (~24 fps). OLED non è stato toccato.

**Altre chiamate:** in Impostazioni → versione Generativa esiste ora “Prova altre voci”. Chiama realmente `observer` e `fruit` sul materiale corrente, ma non persiste i risultati di prodotto. La telemetria Gemini tecnica resta nel registro. Serve per iniziare il collaudo delle chiamate successive senza sporcare Diario/Osservatrice/Frutti.


## Lab 10 — evidenze 22/08 e correzioni

Il test fisico Lab 9 ha prodotto due `observer` 3.7 con token/output reali ma `errore:schema`; il dominio aveva già spostato la scelta del fatto al motore locale, mentre lo schema chiedeva ancora a Gemini `detectedPatterns` e `summary`. Lab 10 riallinea il contratto: Gemini restituisce soltanto `{note}`.

Il banco `Prova altre voci` ora:
- usa lo stesso `fatto_scelto` della produzione per Observer;
- esegue anche `observer-distill` read-only su periodo reale;
- non chiama Fruit se ieri è vuoto e lo marca `non testato`;
- non salva output in Diario/quest/observerNotes/frutti.

Il video fisico mostra ancora una lieve discontinuità nel mondo LCD. Il ramo LCD passa quindi a scheduler rAF per il cielo e cadenza display per l'ensō; OLED non viene toccato.

Nota diagnostica: Lab 9 aveva i campi background/poll/delete nell'adapter ma `regCantiere` non li serializzava. Lab 10 li persiste; usare la prossima diagnostica OCR Max per verificare realmente background execution e cleanup server.


### Lab 11 evidence and changes
Physical Lab 10 diagnostics: Observer hit `gemini-3.7-flash`, 1518 input tokens / 6 output tokens / ~16.7 s, then failed locally as `schema:parse`. Lab 11 removes the unnecessary one-field JSON contract from Observer and makes the remaining structured parser tolerant before schema validation. The LCD video showed that the static `theme-lcd` sky was correct but the live particle river still called OLED `spr()` / `spk()` radial sprites; Lab 11 renders the LCD live river as flat pigment points and keeps OLED unchanged. OCR Max background remains pending a Stanza-available test.


### Lab 12 evidence and changes
Physical Lab 11 confirmed the LCD world no longer hitches, but exposed a semantic regression in the daily ensō: LCD still used the old Carta spiral, so progress/closure no longer matched OLED. Lab 12 removes the spiral path and renders `_ensoTarget` on the same OLED arc geometry using flat pigment only; OLED rendering remains unchanged.

Diagnostics from the same physical session recorded 3/3 successful Gemini API requests, including two live `observer-line` calls and one `observer`. The bench Observer nevertheless exposed a meta fragment, proving HTTP/API success is not equivalent to acceptable product output. Lab 12 corrects Interactions extraction to the final `model_output`, uses the documented array `response_format`, returns Observer to a minimal `{note}` schema, routes Max Observer thinking to low, rejects prompt/meta leakage, and allows schema failure on a preferred model to fall through to the next model. The read-only bench additionally covers the active Seed family. OCR Max background remains time-gated pending.


## Stato aggiuntivo — Lab 13 (2026-08-22)

Il Lab 12 ha superato sul dispositivo il cerchio LCD chiuso, Observer e Seme come output di prodotto. Tuttavia la telemetria dimostra che in profilo Max Observer e Seme sono stati serviti da Flash-Lite dopo `gemini-3.7-flash:schema:parse` (due API attempts per operazione). Non considerare quindi 3.7 validato per quei task nel Lab 12.

Lab 13 rimuove gli envelope JSON dai lavori monofield e li rende testo semplice con giudice locale. Structured output resta per Distill, Desiderio e Pietra, con safe-shape diagnostics in caso di parsing failure. Il banco read-only include ora un Sussurro costruito da un pacchetto reale già registrato.

Pending fisici principali: actual-3.7 serving per Observer/Seme/Sussurro in Max; progressione incrementale LCD al primo giorno non già sigillato; Fruit con un ieri non vuoto; OCR Max background quando la Stanza è disponibile.


## Stato aggiuntivo — Lab 14 (2026-08-22)

Evidenza fisica Lab 13: `observer` e `seme` hanno entrambi risposto direttamente con `gemini-3.7-flash`, una sola API call per operazione, zero fallback/retry. Il Sussurro non è stato forzato: nessun pacchetto reale superava il gate locale.

Lab 14 concentra il test sul structured output multi-field. `response_format` usa la forma object canonica per un singolo output JSON; l'estrattore scandisce i `model_output` dal più recente e accetta solo un payload che parse e validazione locale dichiarano conforme. Il banco read-only aggiunge distillazione strutturata su una voce reale non-`peso`, più Pietra e Sfida condizionate ai loro veri gate di produzione. Nessun output del banco modifica Diario, quest, desiderio, sfide o osservazioni.

PENDING fisico: structured Distill con 3.7; Pietra solo se lo stato reale la rende chiamabile; Sfida solo con rituale maturo; Sussurro solo con pacchetto forte; OCR Max background nella finestra serale; incremento cerchio LCD sul primo giorno non già sigillato.

## Stato aggiuntivo — Lab 15 (2026-08-22)

Evidenza fisica Lab 14: la distillazione structured multi-field è PASS direttamente con `gemini-3.7-flash` (1 call, nessun fallback, JSON valido). Observer resta PASS su 3.7. Seed ha avuto una call HTTP/API riuscita ma zero output token: non è più classificato come errore; la produzione usa il vivaio locale deterministico.

Lab 15 estrae `askDesiderioResult()` come generatore puro structured e fa riusare lo stesso helper a `esprimiDesiderio()`. Il nuovo banco manuale permette di inserire **desiderio e ostacolo reali** e provare `AI_SCHEMAS.desiderio` senza salvare input/output, creare `S.desiderio` o aggiungere quest. La Pietra successiva non viene sintetizzata: il relativo banco continua a rispettare il gate di stato reale.
\n\n## Stato aggiuntivo — Lab 16 (2026-08-22)\n\nIl test fisico Lab 15 di `Desiderio` ha fallito in modo ripetibile: ciascuna operazione ha provato 3.7 e poi Flash-Lite; entrambe le risposte erano tronche prima di formare un JSON valido (`schema:parse`). Nessuna mutazione di stato è avvenuta.\n\nLab 16 mantiene `Desiderio` structured ma rimuove `minItems/maxItems` dal **wire schema**. Il prompt continua a richiedere 3–4 tappe e `_desiderioPayloadOk()` impone localmente 3–4 tappe + prima pietra. `maxOutputTokens` sale da 400 a 600 per lasciare margine, senza alterare il routing. La diagnostica safe-shape aggiunge lo `status` Interaction quando disponibile.\n\nÈ stato aggiunto un banco `Capitolo` read-only: usa esclusivamente un mese che `capitoloCandidati()` considera realmente da rilegare e non persiste capitoli o ensō.\n

## Lab 17 physical-rate finding

Lab 16 physical iPhone diagnostics must not be interpreted as multiple AI-family regressions. The session hit HTTP 429 before token processing (`inputToken=0`, `outputToken=0`) and the client amplified the event: five logical operations produced ten network calls because of same-model retries. Lab 17 replaces that behaviour with per-model cooldown, different-model fallback at most once, and batch-stop semantics.

Review requirement: preserve this governor or replace it only with an equivalent/better implementation. In particular, do not restore immediate same-model 429 retries in the foreground PWA and do not allow a laboratory batch to continue firing requests after every model in its route is rate-limited. The Desiderio structured schema remains pending a clean post-cooldown physical run; Lab 16 provides no evidence for or against the schema because the backend returned 429 before token usage.


## Lab 18 delta for reviewer

Physical Lab 17 evidence validated the quota-governor's critical behavior: 3.7 returned 429, was not retried immediately, and entered persisted per-model cooldown; Flash-Lite was tried once. That fallback returned `status: incomplete` structured text and failed local schema parsing. Lab 18 therefore uses a model-specific Desire wire: 3.7 remains canonical JSON Schema; Flash-Lite uses a compact `T1..T4/P` protocol parsed into the same domain object and then subjected to stricter local invariants. `Pietra` is simplified to the textual tagged union `COMPIUTO` / `PIETRA:` because it is semantically a single decision. No state mutation occurs on invalid transport.


## Lab 19 delta for reviewer

Physical Lab 18 result closes Desire at the product level: Flash-Lite `T1..T4/P` produced a valid crest/stone. 3.7 structured ended `incomplete/schema:parse` again in the same run. Lab 19 removes that known-fragile structured Desire attempt: both models use the compact tagged-line protocol, then `_desiderioPayloadOk()` remains the authority over 3–4 crest items and word ceilings. Distill remains canonical JSON Schema and already has a physical 3.7 PASS.

A separate safety fix hardens `observer-distill`: `buildPeriodPackage()` removes all `peso` dates before calculating scheduled denominators or selecting diary excerpts; it selects the newest six safe diary entries and does not expose global streak/last-seal metrics. `observerDistillVeto()` blocks protocol/meta leakage before any generated period text can be shown or saved.


## Lab 20 delta for reviewer

Physical Lab 19 diagnostics show the UI's many cards were mostly closed gates, not API failures. Two real issues were isolated. First, Desire's 260-token cap was nearly saturated by thinking on Flash-Lite (roughly 247/250 thought tokens plus only 9/6 visible tokens), so the T1..T4/P response was truncated before the local parser could validate it. Lab 20 sets Desire reasoning per actual model and raises visible-output margin to 900. Second, structured Distill fell to Flash-Lite while 3.7 was cooling after a 429 and returned HTTP-200 `incomplete`; Lab 20 gives Flash-Lite medium thinking on the normal call and permits one minimal-thinking/3200-token schema recovery, then falls back to the existing deterministic local proposal engine. The lab UI now marks successful, failed, and gate-not-applicable cards explicitly.


## Lab 22 delta for reviewer

Latest physical note: the user reports the OCR transcription is improved. The supplied diagnostic was generated after day rollover on Lab 20 and therefore contained zero `geminiOggi` operations; do **not** infer the exact OCR model/background lifecycle from that file. Lab 22 fixes this observability gap by retaining the last technical Gemini events across midnight and adding a previous-day summary.

Language-base hardening is now part of runtime, not just documentation. `lingue/base-it.json` is generation-bound and can be loaded from the PWA cache when offline. Reflective generative families share the same local vocabulary boundaries, with per-job policy: action generators (Sfida/Desiderio/Pietra) may be imperative where the product requires it, while reflective voices reject prescriptive/system/judgment wording.


## Lab 23 delta for reviewer

- Frontend focus: hidden Garden LCD renderer no longer paints the legacy paper support. LCD uses the same graphite/subtractive grammar as the main world; OLED rendering remains on its original code path.
- Rare amber Perla/Dono messages no longer auto-expire after ~9–11 seconds. They render in an in-app dismissible banner and remain until the user presses ×. Interactive Seme stays separate because its day-line is a control, not decoration.
- `frontAI` safe diagnostics + `tests/front_ai_contract.js` enumerate concrete front/state consumers for every live Gemini family. Dead `terra` remains explicitly excluded.
- Language-base handoff hardened: an old controlling service worker can serve the first startup request, so after `controllerchange` Lab 23 force-retries the generation-matched published base. Online fetch uses reload semantics; offline keeps app-shell cache fallback.
- A real original-app backup is desirable before final replacement: import it only into the LAB, verify migration/state preservation, Gemini key separation, UI rendering, and export round-trip before Claude acceptance.


## Lab 24 delta for reviewer

This pass deliberately stays front-end heavy. Physical references from the user identify two UX contracts that were not explicit enough: the Whisper should read like a distinct dialogue object on LCD, and the pre-Fruit threshold must identify itself as loading rather than look broken.

Changes:
- OLED Whisper untouched; LCD Whisper receives explicit matte graphite/jade styling with no emissive effects, faster reveal and shorter pre-request debounce.
- Observer-line language no longer exposes the internal density label `rara` or encourages `pattern`; safe historical jargon can be translated before the hard local veto. User-authored task titles are removed from the prose being judged so their vocabulary cannot falsely trigger the system-jargon filter.
- Fruit pre-screen now says `CARICAMENTO`, identifies `il frutto di ieri`, and explains the skip tap. OLED gets a subtle original gold-light cue; LCD removes it and remains flat/pigment-based. No external game asset is bundled.
- Backup import resets `baseLingQuando` whenever no base exists, and invalid saved bases reset both object and retry clock.

A real historical backup was converted separately for device import; it is intentionally NOT included in this repository/ZIP. No API key is present in that converted backup.


## Lab 25 delta for reviewer

Physical video, not synthetic fixtures, found the morning race. At ~07:44 the new Fruit loading threshold stayed for ~6 s then closed with no Fruit; at ~07:46 a relaunch displayed that Fruit. Root cause: `SOGLIA_ATTESA=6000` controlled only the UI while the 60 s Fruit API task continued and saved `visto:false`. Lab 25 treats the morning threshold as one transaction: generation begins during dawn, loading waits for the actual result, explicit skip is persisted for the day, and a late result cannot surprise a later launch.

The same video showed a full Observer note as ~2.6 s amber opening text. That content is now a queued persistent banner (`L’Osservatrice`) with real-visibility/X read semantics. This is a front-end contract correction; Observer/Whisper generation models and reasoning were not weakened.
