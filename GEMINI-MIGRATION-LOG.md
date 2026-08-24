# Sentiero — Gemini Migration Log

## 2026-08-21 — LAB baseline

**Build di partenza:** `v60S.271.1 · 2026-08-20` (`generazione 271001`, cache `sentiero-v60s-271-1`).

### Integrità

Gli SHA-256 di `index.html`, `sw.js`, `manifest.json`, `privacy.html`, `guida.html` e `inizia.html` coincidono con `MANIFEST-v271.1.json`. L'originale caricato resta intatto; questa directory è la copia di lavoro separata.

### Audit IA — baseline

- Anthropic remoto: motore centralizzato `callAnthropic()` più una chiamata diretta separata per il test chiave.
- Distillazione principale: `askClaude()` con contratto JSON, prefill `{` e parsing difensivo.
- Flussi generativi vivi individuati: distillazione, frutto, osservatrice, OCR, sussurro, desiderio, pietra, distillazione periodo, sfida, seme, capitolo; la domanda Terra ha un ramo generativo presente ma intenzionalmente disinnescato nella build corrente.
- Local ML #1: `@huggingface/transformers@3.5.1` + `Xenova/all-MiniLM-L6-v2`, classificatore semantico aggiuntivo per `peso` con soglie non calibrate.
- Local ML #2: `@mlc-ai/web-llm` + `Qwen2.5-0.5B-Instruct-q4f16_1-MLC`, voce locale opzionale per il sussurro.
- Il motore deterministico locale, inclusi `pesoLocale()` e `sussurroLocale()`, è separato dai due modelli ML e deve restare.

### Decisioni architetturali

1. Provider-neutral `aiCall(...)` come unico ingresso del dominio.
2. Adapter Gemini via REST **Interactions API** (`/v1beta/interactions`), senza SDK JavaScript remoto.
3. Routing iniziale:
   - `gemini-3.6-flash`: task pesanti/qualitativi e multimodali;
   - `gemini-3.5-flash-lite`: task frequenti/brevi/structured JSON.
4. Structured Outputs / JSON Schema per i contratti JSON; niente prefill dell'assistente.
5. Nessun `temperature`, `top_p` o `top_k` sui modelli 3.6/3.5 correnti: sono deprecati.
6. Chiave Gemini separata dallo state Sentiero (`localStorage` dedicato) per impedire che finisca nei backup dello state; non viene mai loggata o esportata.
7. Rimozione di MiniLM/Transformers e Qwen/WebLLM. In Base rimangono i fallback deterministici. In Generativa il giudizio semantico `peso` resta nel contratto di distillazione Gemini.
8. Service worker: bypass esplicito di `generativelanguage.googleapis.com`; nessuna risposta Gemini in cache.

### Fonti Google verificate il 2026-08-21

- Latest Gemini models: https://ai.google.dev/gemini-api/docs/latest-model
- Gemini 3.6 Flash: https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash
- Gemini 3.5 Flash-Lite: https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite
- Interactions API: https://ai.google.dev/api/interactions-api
- Structured outputs: https://ai.google.dev/gemini-api/docs/structured-output
- API key security: https://ai.google.dev/gemini-api/docs/api-key
- Rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
- Gemini API Terms: https://ai.google.dev/gemini-api/terms

### BLOCKER / vincoli aperti

**Distribuzione EEA:** i Gemini API Additional Terms efficaci dal 23 marzo 2026 dichiarano che gli API Client messi a disposizione di utenti nello SEE/EEA, Svizzera o Regno Unito possono usare solo Paid Services; inoltre il servizio è descritto per sviluppatori che costruiscono per scopi professionali/business, non consumer. Questo LAB BYOK può essere implementato e testato tecnicamente, ma la futura pubblicazione della variante “Free Tier per gli utenti in Italia” non è considerata validata.

**Client-side key:** la documentazione Google raccomanda esplicitamente di non esporre API key in web/mobile client in produzione e di usare un backend proxy. Il LAB BYOK resta quindi un compromesso dichiarato, non una soluzione equivalente a un backend.

## 2026-08-21 — gemini-lab.1 implementation milestone

### Web verification update

- `gemini-3.7-flash` is the current stable heavy route (Google model page updated 2026-08-13); it supports text/image/video/audio/PDF, structured outputs and thinking levels low/medium/high.
- `gemini-3.5-flash-lite` remains the stable low-latency/high-throughput route for small structured jobs.
- Both currently show free-of-charge input/output in the published Free Tier pricing, subject to project-specific limits and the separate EEA Terms restriction below.
- Interactions API request/response and image blocks were checked against the current official reference. LAB uses the stable `/v1/interactions` endpoint.
- Structured output schemas use the documented JSON Schema subset; nullable strings use `type:["string","null"]`, which Google explicitly documents.

### Implemented

- LAB-local storage namespace; no automatic sharing of state with mainline.
- Gemini key stored separately from Sentiero state and excluded from backup/export/diagnostics.
- MiniLM/Transformers and Qwen/WebLLM removed, including dead settings/startup/download paths.
- Deterministic Base engine preserved (`pesoLocale`, local extraction/fallbacks, local whisper).
- Provider-neutral `aiCall()` with Gemini adapter, priority queue, concurrency limit, timeout, abort, retry/backoff/jitter, model fallback and error mapping.
- Structured output contracts for distillation and compact JSON tasks.
- OCR migrated to Gemini image input; OCR text remains visible/editable before collection.
- `peso` hardened client-side: `peso:true` blocks quest/ritual creation and behavioral/mastery updates even if the model returns contradictory fields.
- Service worker isolated from mainline caches and Gemini network traffic bypasses PWA caching.
- Manifest renamed `Sentiero — Gemini Lab` to distinguish installation.
- Privacy, guide and start page migrated from Anthropic/local-ML descriptions to the actual Gemini LAB behavior.

### Automated verification

- Baseline original hashes: PASS (6/6 files checked against `MANIFEST-v271.1.json`).
- Inline JavaScript syntax: PASS.
- Service worker syntax: PASS.
- Anthropic/local-ML eradication scan on live app/docs: PASS.
- Secret isolation / backup stripping static assertions: PASS.
- SW cache isolation assertions: PASS.
- Deterministic `peso` corpus smoke test: PASS (8/8 cases).

### Open blockers

1. **Missing baseline assets (RESOLVED in gemini-lab.2)**: Lab 1 did not contain the icons, splash PNGs or language packages. They were restored from the user-supplied project ZIP in Lab 2.
2. **Real Gemini calls not executed**: no user API key was requested or used. Connection, structured outputs, OCR and quota behavior require a local user test.
3. **iPhone/Safari not executed**: standalone install, camera, microphone, service worker update and offline behavior require real-device testing.
4. **EEA/public distribution**: current Google terms require Paid Services when an API Client is made available to users in the EEA and describe these developer services as professional/business rather than consumer use. Public Italian distribution of this BYOK Free-Tier design is therefore not cleared by this migration.
5. **Client-side BYOK**: Google explicitly advises not exposing API keys client-side in production and recommends a backend proxy. The LAB documents this threat model rather than pretending otherwise.


## 2026-08-21 — gemini-lab.2 asset restoration + export-secret contract

### Input restored

- User supplied the 3 icons, 6 iOS splash images and language packages.
- The ZIP contained two Italian base files. The root `base-it.json` matched the baseline v271.1 manifest SHA-256; the nested copy was tagged v271 and was rejected as stale.
- The verified v271.1 base was copied to `lingue/base-it.json` and retagged `v60S.271.1-gemini-lab.2`, preserving the existing cross-generation safety check instead of silently forcing fallback to `BASE_MINIMA`.

### Export/import key behavior

User requirement: backup/export must skip the Gemini key automatically so nobody has to remember special handling.

Implemented:

- `GEMINI_KEY` remains in dedicated `sentiero-gemini-lab-gemini-key` storage, outside `S`.
- Added centralized `jsonExportSenzaSegreti(...)`; backup JSON always passes through it.
- The scrubber removes known provider-secret field names even if a legacy/future state accidentally reintroduces them.
- Export does **not** clear or move the local key.
- Import does **not** call `setGeminiKey()` and cannot overwrite the local key from backup content.
- UI/guide/privacy now say the actual behavior: same-device export/import leaves the key in place; a new device needs the key once because the backup intentionally contains no secret.

### PWA generation

- APP version: `v60S.271.1-gemini-lab.2 · 2026-08-21`.
- LAB service-worker cache: `sentiero-gemini-lab-271-2`.
- All referenced static assets now present.

### Automated verification

PASS:

- baseline SHA-256 6/6;
- `static_audit.py --require-assets`;
- JS/service-worker syntax;
- provider/local-ML eradication;
- Gemini adapter + schema contract tests;
- deterministic `peso` and whisper regressions;
- new `export_secret_contract.js`: secret fields stripped, ordinary data preserved, import handler cannot touch the local Gemini key.

### Remaining external blockers

1. Real Gemini calls/OCR/real-project quota behavior still require the user's own key locally.
2. Physical iPhone Safari/PWA behavior still requires real-device execution.
3. EEA/public distribution and client-side BYOK constraints remain unchanged.


## 2026-08-21 — gemini-lab.3 microphone UX + toast safe-area milestone

### Real-device feedback received

The user executed Lab 2 on a physical iPhone and reported:

- Gemini connection test: **PASS**, UI reported `gemini-3.5-flash-lite`;
- real distillation: **PASS** for “Domani alle 18 voglio fare una passeggiata di mezz'ora” — diary text preserved, one scheduled quest created for the next day at 18:00, duration detail preserved, no duplicate observed;
- `peso` grief case: **PASS** — diary text preserved and no synthetic quest/action created;
- microphone interaction: **FAIL UX** — starting/stopping required too much gesture precision; swipe-up lock was the only interaction perceived as reliable;
- in-app toast placement: **FAIL UX** — toast could render under the fixed bottom navigation and only a fragment was visible.

### Microphone interaction correction

The primary voice interaction is now deliberately banal:

```text
first tap  -> start + remain open
second tap -> stop
```

The recently added advanced gestures are preserved rather than deleted:

- long press + release -> stop, for compatibility with the old press-to-talk path;
- swipe up -> keep recording open;
- swipe left beyond discard threshold -> discard with undo;
- iOS `pointercancel` during an upward gesture -> keep open instead of losing the recording.
- the old double-tap-on-microphone ensō export conflicted directly with the new primary tap semantics, so the export function was preserved and moved to a visible `Altro › Dati › Salva l’ensō di oggi` action instead of being silently deleted.

The end-of-gesture policy is centralized in pure `esitoFineGestoVoce(...)`, making the state transition testable without microphone hardware. User-facing copy, onboarding/start page and guide now teach tap-to-start / tap-to-stop first; advanced gestures are optional.

### Toast correction

The bug was structural, not cosmetic:

- bottom navigation: `z-index:60`;
- Lab 2 toast: `z-index:50`;
- short-screen media rule moved the toast down to `safe-area + 22px`, directly into the navigation zone.

Lab 3 anchors the toast to `calc(var(--barra-h) + gap)` and raises it to `z-index:80`. The short-screen rule now preserves the same invariant. The toast therefore owns a lane **above** the bottom bar rather than competing with it.

### PWA generation

- APP version: `v60S.271.1-gemini-lab.3 · 2026-08-21`.
- LAB service-worker cache: `sentiero-gemini-lab-271-3`.
- language-generation stamp aligned to Lab 3.

### Automated verification

PASS:

- all pre-existing static/provider/schema/export/`peso` tests;
- `mic_ux_contract.js`: tap-open, second-tap state, long-press compatibility, swipe-up lock, iOS pointercancel lock, left-discard priority, lateral-movement disambiguation;
- toast contract: positioned above `--barra-h`, stack order above bottom navigation, old short-screen under-bar rule absent.

### Still requires the user's physical iPhone

The code-level correction is complete, but microphone gestures and toast geometry are interaction/layout features. Lab 3 must be re-tested on the real iPhone before marking these two regressions resolved.


## 2026-08-21 — gemini-lab.4 microphone stop authority + automatic monthly ensō

### Real-device feedback received from Lab 3

- Toast correction: **PASS** on the physical iPhone. The toast is now fully visible above the bottom navigation.
- Microphone stop: **FAIL UX**. Recording still did not reliably stop with the intended second tap; the user reported stopping it only “a tentoni”.

### Root cause / microphone correction

Lab 3 still allowed the gesture-lock variable `_fermo` to participate in deciding whether a new contact meant “stop”. On iOS Safari, pointer cancellation and tiny trajectories can mutate gesture state independently of the actual speech-recognition state. That made the visual/gesture state capable of disagreeing with `recording`.

Lab 4 makes `recording` the authority:

```text
recording === false + fresh mic contact -> START
recording === true  + fresh mic contact -> STOP immediately
```

Additional guarantees:

- the visible `ferma` control now calls `stopRec()` directly;
- `_fermo` remains only as gesture/presentation state and cannot veto the next stop contact;
- keyboard/VoiceOver semantic click follows the same start/stop toggle;
- swipe-up lock and swipe-left discard remain optional advanced paths.

`tests/mic_ux_contract.js` was strengthened to assert the ordering of the stop branch and the direct stop controls.

### Automatic monthly ensō

The previous Lab 3 compromise — moving the old double-tap export to a visible Data button — was rejected as product UX. The monthly ensō must be automatic and require no button.

The current baseline has no separate `enso.html`; the live monthly recap surface is `capitoli`. Lab 4 therefore integrates the behavior at the real month-closure boundary:

1. `maybeChiudiCapitolo()` creates the canonical monthly chapter;
2. `archiviaEnsoCapitolo(cap)` derives a PNG silently;
3. the PNG is stored in LAB-local IndexedDB under deterministic key `mese:<YYYY-MM>`;
4. `renderCapitoli()` renders the same derived ensō as SVG in the visible monthly recap;
5. `assicuraEnsoCapitolo()` regenerates the derived archive after import/render if the IndexedDB copy is missing.

The PNG is not added to state/backup because the chapter already contains the data needed to reproduce it. Browser security does not allow a PWA to silently write arbitrary files into iOS Photos/Files without a user gesture; therefore the automatic archive is app-local, not a hidden download.

The manual `btn-enso-export` UI and handler are removed.

### PWA generation

- APP version: `v60S.271.1-gemini-lab.4 · 2026-08-21`.
- LAB service-worker cache: `sentiero-gemini-lab-271-4`.
- language-generation stamp aligned to Lab 4.

### Automated verification

PASS:

- baseline integrity/static audit/assets;
- inline JS + service-worker syntax;
- provider/local-ML eradication;
- Gemini adapter/contracts;
- export-secret contract;
- deterministic `peso`;
- strengthened `mic_ux_contract.js`;
- new `enso_auto_contract.js`;
- new `ocr_contract.js` covering resize/compression/orientation, image input, transcription-only prompt, editable truth, raw preservation, abort and photo non-persistence;
- toast invariant.

### Physical-device status

- toast: **RESOLVED / PASS**;
- Lab 4 microphone stop: **pending re-test**;
- automatic monthly ensō: code-level/contract PASS, real month-boundary archival pending.


## 2026-08-21 — gemini-lab.5 microphone input rewrite + navigation cleanup + LCD isolation

### Physical-iPhone evidence from Lab 4

The user tested `v60S.271.1-gemini-lab.4` as a Home Screen PWA on an iPhone. The diagnostic reports a 375×647 viewport, `inHome=1`, and the Lab 4 HTML generation. Speech recognition repeatedly reached `mav` (start requested) and `mon` (recognizer really open), while no JavaScript `err` event was recorded. The product failure was nevertheless clear:

- tap-to-start: **PASS**;
- swipe-up: **PASS but product-redundant**, because a tap already leaves the microphone hands-free;
- swipe-left discard: **FAIL** in real use;
- normal stop: **FAIL UX**, requiring secondary/accidental paths;
- immediate reuse for a second recording: **FAIL UX**.

This changes the diagnosis: the recent SpeechRecognition lifecycle improvements are valuable, but the microphone **input/gesture state machine is over-engineered**. The repair target is the input layer, not Gemini and not the transcription engine.

### Microphone: input layer rebuilt as one button

Lab 5 removes microphone-specific pointer/hold/swipe semantics completely.

```text
idle      + tap/click -> startRec()
recording + tap/click -> stopRec()
```

Properties:

- `#mic` is a semantic `<button>` with `touch-action:manipulation`;
- no microphone `pointerdown`, `pointermove`, `pointerup` or `pointercancel` handlers remain;
- no swipe-up lock and no swipe-left discard path remain;
- after stop, the already-existing visible `Butta` / `Tieni` controls are the only discard/keep decision;
- visible `ferma` remains as an explicit redundant STOP control and calls `stopRec()` directly;
- the historical global gesture arbiter explicitly exempts `#mic` and `#btn-fermo`, so an iOS `pointercancel` cannot veto the subsequent semantic click;
- every new recording creates a fresh `SpeechRecognition` instance; any stale recognizer is detached/aborted before start;
- `stopRec()` detaches the global recognizer reference before requesting stop, so the next recording cannot accidentally reuse a ended Safari object.

The transcription engine itself — continuous iOS recognition, pause-to-paragraph behavior, interim/final handling, recovery, wake lock, transcript preservation — is intentionally preserved.

### Navigation cleanup

The persistent four-destination bar is now the normal navigation contract:

```text
Parla | Oggi | Diario | Altro
```

Redundant user-facing settings shortcuts were removed from Parla/world, Oggi and Diario. `Altro` is the only normal visible entrance to settings. Internal programmatic routing to settings remains for flows that must focus a specific field (for example Gemini-key setup).

### OLED / LCD isolation contract

The existing architecture is retained rather than refactored dangerously:

- **OLED/classico is the base CSS** and default rendering;
- **LCD/carta is an overlay** activated by `body.theme-carta`;
- `applyTheme()` adds/removes that class from `settings.uiTheme`;
- canvas ink modes are guarded by `_lcd` and cannot leak into OLED;
- a dedicated `LCD-LAB-OVERRIDES-START/END` lane is established for future LCD-only refinements;
- `tests/lcd_scope_contract.py` fails if future CSS added in that lane is not scoped to `body.theme-carta`.

This makes it safe to keep refining the LCD theme without touching OLED pixels. Shared behavior fixes (voice, navigation, state) still intentionally apply to both themes.

### PWA generation

- APP version: `v60S.271.1-gemini-lab.5 · 2026-08-21`.
- LAB service-worker cache: `sentiero-gemini-lab-271-5`.
- language-generation stamp aligned to Lab 5.

### Automated verification

PASS:

- immutable baseline hashes and complete assets;
- JavaScript/service-worker syntax;
- Anthropic/local-ML eradication;
- Gemini provider/contracts/retries/abort;
- key/export/import isolation;
- deterministic `peso` corpus;
- OCR contract;
- automatic monthly ensō contract;
- toast invariant;
- **new tap-only/reusable microphone contract**;
- **new LCD/OLED isolation contract**;
- navigation shortcut removal.

### Still requires physical iPhone

Lab 5 deliberately changes the physical input path, so one real-device sequence remains necessary before closing microphone HIGH:

1. tap microphone;
2. speak;
3. tap microphone to stop;
4. choose Butta or Tieni;
5. immediately tap again and complete a second recording.

The Stanza/OCR physical test remains time-gated by the product until the evening window opens.


## 2026-08-21 — gemini-lab.6 subtractive LCD + transactional persistence

### Real-device evidence incorporated

- Lab 5 microphone: **PASS** on two consecutive physical-iPhone recordings.
- Offline PWA/base engine: **PASS** on physical iPhone.
- Offline microphone transcript is retained in Diary.
- Manual quests remain available in Oggi offline.
- Stanza/OCR remains pending behind the real evening gate.

### LCD theme

- OLED remains the base CSS and is unchanged by this milestone.
- Removed the two experimental user-facing ink toggles.
- LCD automatically activates `ink-mondo` and `ink-giardino` canvas paths.
- Added a scoped subtractive LCD lane that removes bloom/glow/backdrop blur/luminous shadows and decorative gradients from LCD surfaces while preserving informative color/state motion.
- Introduced `--lcd-supporto` so the substrate color can later change independently from the anti-emission rendering rule.
- Added `lcd_subtractive_contract.js` and updated `lcd_scope_contract.py`.

### Persistence/import

- `_scriviStato()` / `salvaSubito()` now return persistence success.
- Import snapshots the current state before mutation, sanitizes the new state, persists synchronously, performs read-after-write JSON verification, and rolls back on failure.
- `load()` can recover from the pre-import snapshot if both current state and normal backup are unreadable.
- Gemini key remains outside the transaction and cannot be overwritten by import.
- Safe diagnostics now aggregate today's Gemini operation/API/token/retry counts without prompts or user content.

### Version

- APP: `v60S.271.1-gemini-lab.6 · 2026-08-21`
- SW cache: `sentiero-gemini-lab-271-6`


## 2026-08-21 — gemini-lab.7: Lab 6 device failure correction

### Physical-iPhone evidence that invalidated two Lab 6 claims

The user tested the actual `gemini-lab.6` Home Screen PWA after the 19:00 Stanza gate. Diagnostics reported HTML generation 6000 / Lab 6 and service worker `271006`, so this was **not a stale-cache false negative**.

- **LCD visual result: FAIL.** User reported it was perceptually identical to the prior Carta theme. Root cause: Lab 6 kept activating the historical `body.theme-carta` light overlay and merely made already-existing ink prototypes automatic. On a state where those prototypes had already been used, the visible delta could be effectively zero.
- **Stanza OCR: FAIL.** Both user-selected Bilanciato and Massimo failed before any tokens were returned. Diagnostics showed 1 Gemini operation / 1 API request / 0 success / 0 input-output tokens. Root causes found in code:
  1. `balanced.heavy` and `max.heavy` were identical (`3.7 -> 3.5-lite`), so changing the UI lever did not actually change OCR's first model;
  2. media calls used the generic `/v1/interactions` path although current Google multimodal REST examples document `/v1beta/interactions`;
  3. a model-specific 403 was classified as a dead key and stopped fallback, even though the same key had already been proven against Flash-Lite;
  4. safe diagnostics aggregated failures but did not preserve the last task/model/HTTP class, making the first device failure unnecessarily opaque.

### Lab 7 LCD correction

- Persistent setting value remains `uiTheme:"carta"` only for state compatibility.
- Runtime no longer activates `body.theme-carta`. That historical light/ivory CSS remains dormant.
- LCD now activates `body.theme-lcd`, starting from OLED/base CSS and subtracting emission.
- New substrate is dark matte graphite (`#151612` / `#181915`), not white paper.
- Backdrop blur, surface glow, luminous shadows and decorative bloom are removed in a dedicated LCD lane.
- Sky LCD branch now draws flat pigment dots only: no halos, rings or diffraction crosses.
- Garden pigment palette is remapped for a dark reflective substrate while staying non-glowing.
- OLED selectors/runtime remain outside the LCD lane.

### Lab 7 OCR correction

- Text/structured calls keep the already device-proven `/v1/interactions` route.
- Media/OCR calls use Google's currently documented multimodal REST route `/v1beta/interactions`.
- `Bilanciato` heavy routing now starts with multimodal `gemini-3.5-flash-lite`, which the user's key already proved reachable; fallback is 3.7.
- `Massimo` starts with `gemini-3.7-flash` and falls back to Flash-Lite. The two modes therefore finally differ for OCR.
- 400/403/404 model/capability failures fall through to the next configured model instead of prematurely declaring the key invalid. 401 remains terminal key failure.
- Safe diagnostics now include the last eight Gemini technical records (task/model/error class/HTTP/attempt count only; no prompt, response or key).

### Verification

Automated suites pass after the correction: baseline hashes, syntax, Anthropic/local-ML eradication, provider contracts, media endpoint routing, model fallback including preferred-model 403, OCR data-flow, `peso`, microphone, offline/state contracts, ensō, LCD/OLED isolation and assets. Physical iPhone re-test is still required for both Lab 7 LCD perception and real OCR.

## 2026-08-21 — gemini-lab.8

- Confermati su iPhone reale Lab 7 LCD e OCR Bilanciato; diagnostica: 2/2 operazioni Gemini riuscite, zero retry.
- LCD: ulteriore sottrazione di emissione su microfono e satelliti (niente respiro/halo/scie/rivelazione a scintille in `theme-lcd`); OLED non toccato.
- Gemini profiles: Massimo/Bilanciato/Veloce sono ora tre comportamenti distinti anche per reasoning e fallback, non solo etichette UI.
- OCR: prompt prima dell'immagine; `resolution` Gemini 3 impostata a high (Max/Balanced) o medium (Fast); preprocessing differenziato 2200/.90, 1800/.86, 1400/.80.
- Diagnostica: aggiunti ms, token input/output/thinking, profilo e media resolution per le ultime operazioni, senza contenuti utente.
- Banco righe: conserva profilo/modello/latency/token per confronti A/B sullo stesso pacchetto reale.
- Aggiunto `AI-TASK-MATRIX.md` con call map completa del runtime.

## 2026-08-21 — Lab 9

- Risultato reale Lab 8: LCD promosso a PASS percettivo; OCR Bilanciato PASS (`gemini-3.5-flash-lite`, 8860 ms); OCR Massimo FAIL per due timeout quasi esatti a 60 s (`60018` e `60001` ms).
- Causa corretta: il limite non viene trattato come prova che 3.7 sia incapace; è compatibile con il limite delle connessioni HTTP lunghe documentato da Google.
- OCR Massimo/3.7 spostato su Interactions background execution con polling fino a 210 s, cancel su abort e DELETE immediato del record server.
- Privacy aggiornata: background richiede temporaneamente `store:true`; tutte le altre chiamate restano `store:false`.
- Diagnostica estesa con `background`, `poll`, `deleted` senza contenuti personali.
- Il tratto LCD del mondo passa da 8 fps a ~24 fps per colmare gli scatti percepiti senza ripristinare effetti OLED.
- Aggiunto banco read-only “Prova altre voci”: Mente Osservatrice + Frutto vengono chiamati realmente ma l'output non viene persistito nelle rispettive aree di prodotto.


## 2026-08-22 — Lab 10: Observer contract + LCD cadence + second live voice

Evidenza reale Lab 9:
- PWA fisica iPhone, build 9000;
- `observer` su `gemini-3.7-flash` ha restituito output due volte in ~13.1 s e ~14.1 s, ma entrambe sono state respinte dal client con `errore:schema`;
- `fruit` non era stato testato: `ieri vuoto` aveva chiuso deterministicamente prima della rete;
- il micro-scattare del mondo LCD è ancora percepibile nel video reale;
- OCR Max background resta da provare quando la Stanza è disponibile.

Correzioni Lab 10:
1. Observer schema ristretto a `{note}`. Il modello non decide più metadata che il client possiede già.
2. Il banco Observer ricostruisce il vero `fatto_scelto` con `_ossFatti/_scegliCosa`, poi chiede solo il COME.
3. Aggiunto al banco read-only `observer-distill` su dati reali.
4. Fruit senza ieri viene mostrato come `non testato`, non come silenzio del modello.
5. LCD sky attivo sincronizzato via `requestAnimationFrame`; OLED timer invariato. Ensō ink a cadenza display.
6. Schema failures registrano solo la forma tecnica, non i contenuti.
7. Persistiti nel registro `background/poll/deleted`, finora calcolati ma persi.


## Lab 11 — 2026-08-22 — Observer plain text + LCD moving pigment

Physical Lab 10 evidence: Observer reached `gemini-3.7-flash` and returned in ~16.7 s, but the client rejected the six-token output as `schema:parse`. The one-field JSON envelope added fragility without adding information: the deterministic engine had already selected the fact; Gemini owned only the wording. Lab 11 removes structured output from Observer and accepts the returned text directly, while keeping a backward-compatible JSON note parser. Structured tasks that genuinely need multiple fields now use `parseLooseJson()` before strict schema validation.

The physical LCD video also confirmed the user's diagnosis: the base LCD sky was pigment-only, but the live star river still reused OLED radial sprites (`spr`/`spk`) and twinkle. Lab 11 keeps the moving river but renders its LCD layer as flat pigment dots, disables pulse/twinkle/nucleus bloom on LCD, lowers the extra particle budget, and keeps all OLED sprite/glow code unchanged.


## Lab 12 — 2026-08-22 — LCD ring semantics + Interactions final output + Seed bench

Physical Lab 11 evidence split transport success from product quality. Diagnostics showed three successful Gemini requests (two `observer-line`, one `observer`), but the read-only Observer surfaced a meta fragment (`Wait, does the prompt say…`). This was not a network failure. Two adapter mismatches were corrected: Sentiero had been concatenating every `model_output` step instead of reading the final model output semantics, and structured output still used the older object-shaped `response_format` instead of the current Interactions array shape. Observer is therefore back to a minimal `{note}` schema, with low thinking in Max, final-output extraction, local prompt/meta leakage rejection, and schema fallthrough to the next model when available.

The LCD ring bug was separate and visual: Lab 7 had correctly made the world subtractive but also promoted the old Carta `disegnaFilo()` spiral into the LCD ensō. Lab 12 removes that renderer from the active code. LCD now reads the same `_ensoTarget`, `A0`, `ARCO` and `R` as OLED and draws one flat pigment progress arc. Closed means the same completed arc, not a second inner spiral. OLED seal-wave/spark/breathe ornaments are disabled only in LCD.

The next live Gemini family added to the read-only bench is `seme`: the bench uses the real `seminaCandidate()` and `semeDigest()`, calls `askSeme()` only when production would have a candidate, applies the same `semeFiltro()`, and never persists the result.


## 2026-08-22 — Lab 13

- Conferma fisica Lab 12: cerchio LCD chiuso senza spirale legacy; Observer e Seme producono output utilizzabile; avanzamento intermedio del cerchio rimandato al nuovo giorno.
- Diagnostica Lab 12: 2 operazioni di prodotto, 4 richieste API; entrambe completate da `gemini-3.5-flash-lite` dopo `gemini-3.7-flash:schema:parse`. Il profilo Max quindi funzionava grazie al fallback, non grazie al modello preferito.
- Cambio architetturale: i task a valore testuale singolo non usano più un envelope JSON. Observer, Fruit, Sfida, Seme, Terra e Capitolo diventano plain text con validazione/giudizio locale.
- Restano structured: Distill, Desiderio e Pietra.
- Aggiunta diagnostica `safe shape` per i fallimenti structured multi-field, senza contenuti personali.
- Banco read-only ampliato con Sussurro su pacchetto reale conservato, gate e giudice identici alla produzione.
- Il banco mostra ora anche il **modello realmente servente** per Observer, Seme, Sussurro, Frutto e Scritto distillato, evitando l'ambiguità `profilo Max != risposta 3.7`.


## 2026-08-22 — Lab 14

### Evidenza fisica ricevuta dal Lab 13
- `observer`: PASS diretto su `gemini-3.7-flash`, ~22.39 s, una sola API call, nessun fallback.
- `seme`: PASS diretto su `gemini-3.7-flash`, ~6.07 s, una sola API call, nessun fallback.
- `sussurro`: NOT TESTED, perché nessun pacchetto reale aveva un filo abbastanza forte; zero chiamate Gemini per quella sezione.
- structured monofield workaround: chiuso; non serve più JSON per una singola frase.

### Modifiche Lab 14
- single JSON output usa `response_format` object canonico invece dell'array equivalente;
- parser strutturato scandisce i model_output in ordine inverso e accetta solo un JSON che passa lo schema locale;
- recovery da model_output non finale viene marcato `json-step:N` in diagnostica;
- banco read-only aggiunge **Distillazione strutturata** su una voce reale non `peso`;
- banco aggiunge **Pietra** soltanto se esiste desiderio e non esiste pietra viva;
- banco aggiunge **Sfida** soltanto se il motore locale segnala un rituale maturo che necessita davvero una nuova forma;
- nessun output di banco viene persistito nel prodotto.

### Obiettivo del prossimo test fisico
Verificare se `gemini-3.7-flash` chiude la distillazione multi-field con `api:1`, `format:json`, senza `schema:parse` e senza fallback. Questo è il test più importante prima di giudicare Desiderio/Pietra.

## 2026-08-22 — Lab 15

### Evidenza fisica Lab 14
- Distillazione strutturata: PASS reale su iPhone, `gemini-3.7-flash`, una sola API call, JSON valido, nessun fallback/retry (~5,98 s).
- Osservatrice: PASS reale diretto su `gemini-3.7-flash` (~1,61 s).
- Seme: HTTP/API riuscita su `gemini-3.7-flash` ma zero testo emesso (`tout:0`); il laboratorio lo mostrava come `errore: vuoto`, pur non essendo un errore di rete/schema.
- Sussurro/Pietra/Sfida: correttamente NOT TESTED per gate reali non soddisfatti.

### Modifiche Lab 15
- Il Seme tratta un output testuale vuoto come assenza di domanda, non come errore tecnico. In produzione questo lascia entrare il vivaio locale già esistente; non viene consumata una seconda call soltanto per riempire il silenzio.
- Estratta `askDesiderioResult(testo, ostacolo)`: stessa chiamata structured multi-field della Montagna, ma pura e senza mutazioni. `esprimiDesiderio()` ora riusa questo helper prima di modificare lo stato.
- Aggiunto banco manuale **Prova un Desiderio**: la persona inserisce un desiderio reale e un ostacolo reale; Gemini restituisce cresta + prima pietra tramite lo schema di produzione, ma Sentiero non salva input né output e non crea quest/desideri.
- Pietra resta testabile soltanto con un desiderio davvero attivo e senza pietra viva, per non inventare progressi di montagna.
\n\n## 2026-08-22 — Lab 16\n\n### Evidenza fisica che ha aperto il lavoro\n\n- Lab 15 Desiderio: FAIL. Due operazioni reali; ciascuna ha eseguito 3.7 → Flash-Lite e ha terminato `errore:schema`. Gli output erano strutturalmente tronchi (5/1 caratteri nella firma sicura), non errori HTTP.\n- Stato invariato: il banco era read-only e non ha creato desideri/quest.\n\n### Modifiche Lab 16\n\n- eliminati `minItems/maxItems` dal wire schema di `AI_SCHEMAS.desiderio`; il prompt conserva “3–4 tappe”;\n- aggiunta `_desiderioPayloadOk()` come giuria locale obbligatoria 3–4 + pietra;\n- budget Desiderio 400 → 600 output token;\n- `DESIDERIO_SYS` non duplica più il JSON letterale: lascia a `response_format` la sintassi;\n- diagnostica structured safe-shape include `data.status` quando presente;\n- aggiunto `Capitolo` al banco read-only con gate reale `capitoloCandidati()`.\n

## 2026-08-22 — LAB 17: quota governor after physical 429 burst

Physical iPhone Lab 16 diagnostics showed `5` logical Gemini operations, `10` API requests, `0` successes, `5` failures, `5` retries and `HTTP 429` on Desiderio/Distill/Observer. The content families were not independently broken: the client was amplifying a single rate/quota condition by retrying the same model and continuing the test batch.

Changes:
- 429 no longer retries the same model immediately;
- the affected model enters a per-model cooldown;
- a different model in the configured chain can be attempted once;
- when all models are cooling down, later calls return locally with `attempts:0`;
- `Retry-After` is honoured; machine-readable `rate_limit_exceeded` vs `quota_exceeded` is used when available;
- daily quota cooldown targets the next Pacific reset;
- `Prova altre voci` stops the batch when the chain is exhausted instead of hammering every family;
- Desiderio bench reports quota as quota, not as a schema/content failure;
- diagnostics distinguish real failures from locally suspended calls and expose only safe rate-code/wait metadata.

The Desiderio schema experiment remains **PENDING**: Lab 16 did not test it because the request was rejected by rate limiting before any input/output tokens were processed.


## 2026-08-22 — LAB 18: Desire transport split + Pietra simplification

### Physical evidence from Lab 17
- One read-only Desire attempt produced exactly two network calls: `gemini-3.7-flash` returned HTTP 429 and entered a ~32 s cooldown; no same-model retry occurred.
- The different-model fallback `gemini-3.5-flash-lite` returned HTTP 200 with 12 output tokens but `status: incomplete`; the safe-shape ended in `schema:parse`.
- Therefore the Lab 17 quota governor is physically validated for the no-same-model-retry path. The Desire semantic schema is **not** disproven on 3.7 because 3.7 never processed the request.

### Changes
- 3.7 Desire keeps the canonical Interactions `response_format` JSON Schema path.
- Flash-Lite Desire fallback uses a compact text protocol (`T1`, `T2`, `T3`, optional `T4`, `P`) and the same strict local domain validator.
- Local Desire validation now also enforces max 8 words per crest step and max 9 words for the first stone.
- Pietra becomes a strict textual tagged union: `COMPIUTO` or `PIETRA: ...`; JSON is removed because the job is one decision, not genuinely multi-field data.
- Safe structured diagnostics append an incomplete reason if Google exposes one, without logging response content.
- Daily diagnostics count 429 attempts embedded in fallback traces, not only the final HTTP code.


## 2026-08-22 — LAB 19: Desire wire convergence + safe period distillation

- Physical Lab 18: Desire succeeded through Flash-Lite compact lines; 3.7 structured again returned an incomplete structured response.
- Removed Desire JSON transport from 3.7; both models now use T1/T2/T3/[T4]/P and the same strict local domain validator.
- Hardened period distillation: peso dates are removed from diary text and behavioral denominators; global streak/seal metrics are omitted; newest safe diary entries are selected correctly.
- Added a final local quality/protocol gate to observer-distill.
- Added `period_peso_contract.js` and updated Desire/structured/single-value contracts.


## 2026-08-22 — Lab 20

Physical Lab 19 diagnostics separated two real failures from several correctly gated/non-applicable benches. Desire fallback calls returned 247/250 thinking tokens but only 9/6 visible tokens under a 260-token output cap: the protocol was being starved by reasoning. Lab 20 makes thinking model-aware (3.7 Desire=low, Flash-Lite Desire=minimal), raises Desire output margin to 900, and makes the line parser tolerant only to typographic variants while preserving the local 3–4-stage/word-count judge. Distill Flash-Lite in Max no longer inherits 3.7's high thinking; a single schema-recovery pass (minimal thinking, larger output margin) is allowed only after an HTTP-200 schema/incomplete failure, then the existing deterministic local fallback remains authoritative. Bench cards now visibly distinguish PASS, real FAIL and gate-not-applicable states.


## 2026-08-22 — Lab 21: linguistic base

Dopo PASS fisico di Lab 20 per Desiderio e structured Distill fallback, il lavoro si sposta sulla qualità trasversale della voce.

Audit:
- `baseLinguistica:0` in diagnostica significava soltanto che `S.baseLing` non era ancora stato popolato; `_baseLing()` stava comunque usando la base minima incorporata.
- l'aggiornamento della base partiva quasi solo dopo una distillazione, quindi un utente poteva usare a lungo soltanto la minima pur essendo online;
- `prescrizione` esisteva in `base-it.json` ma veniva scartata durante la trasformazione e duplicata in regex hardcoded;
- il pacchetto linguistico conteneva ancora testo provider Anthropic obsoleto.

Lab 21:
- validazione della base all'avvio con URL versionato;
- prescrizione + gergo entrano nel contratto validato;
- giudice e veto generativo leggono la stessa base;
- diagnostica espone origine/versione/conteggi, senza testo personale;
- provider legacy rimosso dai pacchetti lingua;
- nessun corpus esterno incorporato senza decisione esplicita su licenza/ruolo.


## Lab 22 — 2026-08-23 — lingua come infrastruttura + diagnostica oltre mezzanotte

- Il test OCR fisico successivo e stato giudicato migliorato dall'utente. La diagnostica fornita era stata scaricata dopo il cambio di giorno e mostrava `geminiOggi=0`, quindi non consente di attribuire retroattivamente quel test a modello/background specifici. Lab 22 corregge questa perdita di evidenza: `geminiUltimi` attraversa la mezzanotte e viene aggiunto `geminiIeri`.
- La base linguistica pubblicata puo ora essere caricata anche offline dalla cache PWA (`lingue/base-it.json` bare URL); la validazione `per_versione` resta obbligatoria, quindi una cache vecchia viene scartata in favore della base incorporata.
- La base non e piu usata soltanto dall'Osservatrice: Frutto, Scritto distillato, Seme, Capitolo, Sussurro/Observer via `rigaDaButtare`, e Sfida (con imperativo ammesso) condividono una policy locale per gergo/giudizio/prescrizione coerente col mestiere.
- Corrette due righe locali che violavano il nuovo contratto (`va bene cosi` nel Frutto di casa; `cerca solo di...` nel Capitolo locale).


## Lab 23 — 2026-08-23 — front-end contract, Garden LCD, readable rare messages

- Physical Lab 22 screenshot exposed the last conceptual `theme-carta` survivor: the hidden Garden canvas still painted an ivory support in LCD. LCD Garden now paints graphite and removes radial glow constructs while OLED keeps its original path.
- Perla/Dono rare lines no longer disappear on timers: they use a persistent, dismissible in-app banner. Seme remains on the day-line because it is interactive.
- Added safe `frontAI` diagnostics and `front_ai_contract.js` to prove live AI families have concrete UI/state consumers. `terra` is intentionally dead and excluded.
- Lab 22 physical diagnostic also showed the published language base being correctly rejected (`bgv=1`) during a mixed service-worker handoff. Lab 23 retries the base after `controllerchange` and uses reload semantics online.


## Lab 24 — 2026-08-23 — Sussurro leggibile, Frutto comprensibile, backup reale

- Il backup storico reale ha confermato che il Frutto era stato pensato da tempo come esperienza d'apertura, non come contenuto nascosto nel cassetto. Lab 24 rende quindi autoesplicativa anche la sua fase di attesa.
- Lo stesso backup contiene vecchie righe del Sussurro con gergo di officina (`pattern`, `rituale`, `giornata/settimana rara`, `seme piantato`) e precedenti segnalazioni di accoppiamenti temporali sbagliati. Il nuovo lavoro linguistico non e cosmetico: nasce da difetti realmente osservati nell'uso.
- Sussurro LCD ha ora un renderer CSS esplicito, separato dall'OLED, sulla grammatica grafite + giada del mondo/Giardino LCD.
- Reveal 16 -> 10 ms/carattere; debounce 800 -> 420 ms. Nessuna modifica al modello o al rate governor.
- Il pacchetto del Sussurro usa `quasi vuota` al posto di `rara`; prompt e giuria impediscono il gergo analitico; una piccola riparazione locale salva frasi semanticamente buone prima del veto.
- Il titolo scritto dalla persona non viene scambiato per gergo dell'app durante il veto finale.
- Import backup: se `baseLing` e assente/invalidata, `baseLingQuando` viene azzerato; un vecchio tentativo non puo impedire alla nuova build di caricare la propria base linguistica.


## 2026-08-24 — Lab 25 — causal morning front-end from physical video

Two physical iPhone recordings exposed a front-end race that static/API tests could not: the 6-second Fruit loading threshold closed while `fruttoDiOggi()` kept running. The completed Fruit was persisted unseen and surfaced on the next launch. Lab 25 starts Fruit work during dawn, binds loading to real completion, makes explicit skip sticky for the day, and detaches the loading gesture before Fruit controls. The same recordings also showed a real Observer note being used as 2.6-second amber splash copy; it now goes to a persistent queued `L’Osservatrice` banner with truthful read semantics. See `VIDEO-OBSERVATIONS-2026-08-24.md`.
