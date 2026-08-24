# Sentiero Gemini Lab — Architecture

Current LAB build: `v60S.271.1-gemini-lab.25 · 2026-08-24`.

## Baseline

`v60S.271.1` used three different intelligence paths:

```text
Sentiero domain
├─ deterministic JS engine (offline, authoritative fallbacks)
├─ Anthropic API (remote generative functions)
├─ MiniLM / Transformers (local semantic weight helper)
└─ Qwen / WebLLM (optional local generated whisper)
```

## LAB target

```text
Sentiero domain
├─ deterministic JS engine (preserved)
│  ├─ local extraction / proposals
│  ├─ pesoLocale
│  ├─ local observer logic
│  └─ sussurroLocale
│
└─ AI orchestration
   └─ aiCall({ task, system, user, schema, reasoning, maxOutputTokens,
              timeout, signal, priority })
      ├─ priority queue / concurrency 2
      ├─ timeout + AbortController
      ├─ retry / exponential backoff / jitter
      ├─ normalized errors
      ├─ structured-output validation
      ├─ diagnostics without secrets
      └─ Gemini adapter
         ├─ heavy: gemini-3.7-flash
         └─ cheap: gemini-3.5-flash-lite
```

Only the adapter knows Google's endpoint, headers, response timeline and model-specific thinking constraints.

## Routing

| Task family | Balanced first model | Reason |
|---|---|---|
| Distillation | Gemini 3.7 Flash | domain-critical extraction + `peso` |
| Observer | Gemini 3.7 Flash | long temporal context |
| Fruit | Gemini 3.7 Flash | synthesis quality |
| OCR — Bilanciato | Gemini 3.5 Flash-Lite → 3.7 Flash | proven reachable key path first; multimodal document parsing + fallback |
| OCR — Massimo | Gemini 3.7 Flash → 3.5 Flash-Lite | quality-first, with real fallback |
| Period distillation | Gemini 3.7 Flash | long synthesis |
| Whisper / challenge / seed / chapter / desire helpers | Gemini 3.5 Flash-Lite | short, frequent, bounded outputs |

`Massimo` starts 3.7 Flash for heavy/OCR work. `Bilanciato` and `Veloce` start Flash-Lite and keep 3.7 as fallback. Lab 7 fixes the earlier bug where Bilanciato and Massimo were identical for heavy tasks.

## UI theme boundary

```text
shared DOM + shared domain/behavior
├─ OLED/classico = base CSS
└─ LCD/carta     = body.theme-carta override layer
```

LCD-only canvas modes additionally require the `_lcd` guard. Future LCD visual experiments belong in the marked LCD override lane and are contract-tested for `body.theme-carta` scoping. This deliberately avoids refactoring the mature OLED base.

## Voice input boundary

The SpeechRecognition engine and its transcript/recovery behavior are shared. The microphone input layer is deliberately tiny in Lab 5: semantic click toggles `startRec()` / `stopRec()`; gesture swipes/locks are not part of voice ownership. A new SpeechRecognition object is created for every use.

## Structured outputs

Structured JSON contracts are declared in `AI_SCHEMAS`. The adapter asks Gemini for `application/json`, parses it, and validates required fields/types/ranges locally before the domain sees it. Prompt-only JSON prefilling was removed.

## Secret/export boundary

```text
Gemini key
└─ dedicated localStorage key (outside Sentiero state)

Sentiero state S
└─ backup/export
   └─ jsonExportSenzaSegreti(...)
      └─ JSON file with no provider key
```

Export and import on the same device do not touch the dedicated Gemini-key entry. Import also ignores any provider-key fields carried by old backup JSON. On a new device the key must be entered once because the backup deliberately transports no secret.

## `peso` boundary

`peso` is not trusted merely because Gemini returns it. The domain applies an independent guard:

```text
peso:true
→ save diary text with weight marker
→ no new/updated action from that response
→ no recurring task creation
→ no mastery / attrition / reading update from that response
```

Base mode keeps the deterministic `pesoLocale()` safety net.

## Key / state boundary

```text
localStorage sentiero-gemini-lab-v1
→ diary/state/settings (exportable)

localStorage sentiero-gemini-lab-gemini-key
→ Gemini secret only (never copied into state/export/diagnostics)
```

This separation prevents an export from accidentally carrying the key. It does **not** make a browser-stored key equivalent to a server-side secret.

## PWA boundary

The LAB uses `sentiero-gemini-lab-*` storage/cache namespaces. The service worker deletes only LAB caches, reads only its named LAB cache, and bypasses `generativelanguage.googleapis.com` entirely.


## Voice interaction boundary

The speech-recognition engine is not part of Gemini and remains a browser/device capability. Lab 4 treats the boolean `recording` state as the sole authority for start/stop; gesture-lock state is presentation only:

```text
not recording + fresh mic contact -> start recording
recording + fresh mic contact     -> stop immediately
visible “ferma”                  -> stopRec() directly
semantic click / VoiceOver       -> same start/stop toggle

Optional retained gestures while starting/holding:
swipe up   -> keep recording open
swipe left -> discard + undo
```

This change follows a real Lab 3 iPhone failure where stop still depended indirectly on `_fermo` and remained unreliable. `_fermo` may influence gesture presentation but can no longer veto the next stop contact.

Toast placement uses the PWA navigation geometry (`--barra-h`) as an invariant; notification UI renders above the fixed bottom bar. This is now confirmed on the physical iPhone.

## Monthly ensō derived-data boundary

The monthly ensō is not a user-secret or canonical state field. It is deterministic derived media from the stored monthly chapter/pietre data:

```text
monthly chapter closes
        ↓
chapter/pietre data (canonical in S)
        ├─> ensō SVG shown inside monthly recap
        └─> PNG derived silently
              ↓
     LAB-local IndexedDB archive
     key: mese:<YYYY-MM>
```

There is no manual ensō-export button. If the IndexedDB copy is missing after import/render, the image can be regenerated from the canonical chapter. The PNG does not enter backup JSON, avoiding data duplication. A browser PWA cannot silently write arbitrary files into Photos/Files without a user gesture, so automatic persistence is intentionally app-local rather than a hidden OS download.


## LCD subtractive rendering

OLED/classico remains the base rendering and is not refactored for LCD work. `body.theme-carta` is the LCD overlay. In Lab 6 the previous `ink-mondo` and `ink-giardino` experiments are automatically enabled whenever LCD is selected; they are no longer user-facing toggles.

The LCD lane follows a subtraction rule:

- remove glow/bloom/backdrop blur/luminous shadows/decorative gradients;
- render sky and microphone through their ink/pigment canvas paths;
- keep color when it communicates state;
- keep motion when it communicates state;
- do not modify OLED selectors to achieve LCD appearance.

`--lcd-supporto` isolates the substrate color from the rendering philosophy: the current support is light paper, but a future dark/mid-tone reflective simulation can change the substrate without reintroducing emission effects.


## Media endpoint

Lab 7 separates transport version from domain routing: ordinary text/structured calls retain the already device-proven `https://generativelanguage.googleapis.com/v1/interactions`; media/OCR uses `https://generativelanguage.googleapis.com/v1beta/interactions`, matching Google's current REST multimodal examples. Both remain behind the same provider-neutral `aiCall()` adapter.

## Lab 8 — profile fidelity

La leva Massimo/Bilanciato/Veloce controlla ora tre dimensioni: ordine dei modelli, thinking level e fedeltà multimodale. Questo evita un difetto emerso in Lab 6/7: una leva visibile che non cambiava davvero il lavoro eseguito.

Per OCR il dominio continua a chiedere semplicemente `task:'ocr'`; il provider layer riceve un image content block con `resolution` Gemini 3. La preparazione locale conserva più dettaglio in Max e meno in Fast, mentre il testo corretto dall'utente rimane la fonte di verità.

## Lab 9 — OCR Max asincrono e pulizia server

Il test reale Lab 8 ha mostrato due timeout di `gemini-3.7-flash` a ~60.0 s, mentre Bilanciato/Flash-Lite ha chiuso l'OCR in ~8.9 s. Non aumentiamo semplicemente il timeout della `fetch`: l'Interactions API documenta che le connessioni HTTP standard possono chiudersi intorno ai 60 secondi e offre `background=true` per i lavori lunghi.

Solo `task=ocr` + profilo `max` + modello `gemini-3.7-flash` usa quindi questo flusso:

1. `POST /v1beta/interactions` con `background:true` e `store:true`;
2. ricezione immediata dell'`interaction.id`;
3. polling `GET /v1beta/interactions/{id}` ogni ~3 s;
4. limite applicativo totale 210 s;
5. `DELETE /v1beta/interactions/{id}` subito dopo un risultato terminale;
6. su annullamento: `POST .../{id}/cancel`, poi `DELETE`;
7. se 3.7 non chiude entro il limite o fallisce, fallback a Flash-Lite.

`store:true` è una eccezione confinata a questo percorso perché Google dichiara `store=false` incompatibile con background execution. Le normali chiamate restano `store:false`. La Diagnostica registra solo `background`, numero di poll e riuscita/fallimento della delete; non registra prompt, immagine o risposta.

## Lab 9 — continuità LCD

Il tratto dell'ensō/mondo in `theme-lcd` era deliberatamente limitato a 8 fps. Sul dispositivo reale il risultato veniva percepito come piccoli riavvii/scatti. Il percorso LCD visibile passa a ~24 fps (42 ms), senza reintrodurre glow, bloom o altri segnali emissivi. L'OLED resta sul percorso originario.


## Lab 10 — ownership del contratto Observer

Il runtime aveva già adottato la regola architetturale corretta: **il COSA appartiene a Sentiero; Gemini scrive il COME**. Il contratto strutturato era però rimasto indietro e richiedeva anche `detectedPatterns` e `summary`. Il test fisico Lab 9 ha esposto il disallineamento: 3.7 ha risposto, ma la validazione client ha bocciato il JSON.

Dal Lab 10:
- `observer` schema = `{ "note": string }`, `additionalProperties:false`;
- il prompt riceve il fatto già selezionato localmente;
- `detectedPatterns`, memoria del contenuto e summary applicativo restano costruiti dal client;
- su schema failure la diagnostica può registrare solo la **forma** (`schema:object:...` / `schema:parse`), mai valori.

Questo restringe la superficie generativa e rende il contratto coerente con l'ownership del dominio.

## Lab 10 — cadenza del mondo LCD

L'aspetto LCD approvato resta invariato. La continuità cambia solo nel ramo `theme-lcd`:
- il cielo attivo passa dal timer `setTimeout(33)` a `requestAnimationFrame`, sincronizzato col refresh del display;
- la linea ensō/ink non è più limitata a ~24 fps;
- il ramo OLED conserva il scheduler storico.

Il cambiamento è deliberatamente di **tempo**, non di stile.

## Lab 10 — diagnostica background

Lab 9 calcolava `background`, `polls` e `deleted` nell'adapter ma `regCantiere()` non li persisteva. Lab 10 chiude questo buco: il prossimo test OCR Max potrà dire davvero se l'interazione è partita in background, quante volte è stata interrogata e se il DELETE finale è riuscito.


## Lab 11: use JSON only when structure has semantic value

A one-field object is not automatically a useful structured-output contract. For Observer, Sentiero's deterministic engine already owns *what* is being said, and Gemini owns only the wording. The adapter therefore requests plain text for Observer. Multi-field tasks such as distillation and desire/stone continue to use JSON schema. Remaining structured outputs are parsed tolerantly (fences / recoverable outer braces) and then strictly validated against the local schema.

LCD rendering now has two explicit layers: a static pigment sky and a live pigment river. OLED radial star sprites, diffraction spikes, twinkle pulses and the voice-nucleus bloom are forbidden in the LCD live layer.


## Lab 12: semantic parity before visual style

LCD is not allowed to replace the meaning of an interaction. The daily ensō therefore shares the OLED progress semantics (`_ensoTarget` on the same `A0 + ARCO*p` geometry) and changes only rendering material: pigment instead of emission. The legacy Carta spiral was an architectural leak and is no longer on the LCD path.

Interactions response extraction now mirrors the documented final-output behavior: only the last useful `model_output` contributes user-visible text. Structured requests use `response_format` as an array. Max reasoning is routed by task instead of by a single heavy/cheap switch.


## Lab 13 — separare struttura e voce

Il principio dell'adapter viene reso più stretto: structured output si usa solo quando il dominio richiede più valori distinti. Un task che deve produrre una sola riga non viene più incapsulato in un JSON monofield.

- testo semplice + giudice locale: `observer`, `observer-line`, `observer-distill`, `fruit`, `sfida`, `seme`, `terra`, `capitolo`, OCR;
- JSON Schema + validazione locale: `distill`, `desiderio`, `pietra`.

Motivo empirico: sul Lab 12 fisico, in profilo Massimo sia Observer sia Seme hanno effettuato due chiamate; 3.7 ha fallito `schema:parse` e Flash-Lite ha prodotto la risposta finale. La nuova divisione evita di trasformare una singola stringa in un problema di serializzazione e permette di verificare se Massimo usa davvero 3.7.

Per i task multi-field rimasti strutturati, `_geminiSafeShape()` annota soltanto la forma tecnica di un output non parsabile (numero di model output, text item, lunghezza e presenza dei delimitatori), mai il testo.


## Lab 14 — JSON multi-field: formato canonico + estrazione validata

I test fisici Lab 13 hanno chiuso il problema monofield: Observer e Seme arrivano direttamente da 3.7 quando il profilo è Massimo. Il residuo architetturale è quindi limitato ai task che hanno davvero più campi (`distill`, `desiderio`, `pietra`).

Per questi task Lab 14 usa un singolo `response_format` text/application-json come object, mantenendo schema JSON e validazione locale. La risposta non viene più presa alla cieca dal solo ultimo step: i `model_output` vengono esaminati dal più recente al più vecchio e soltanto un candidato che sia parseabile e conforme allo schema viene accettato. Qualunque altro frammento resta un fallimento del modello e può attivare il fallback.

Il banco read-only usa la stessa funzione `askDistill()` su una voce reale non `peso`; Pietra riusa una funzione pura `askPietraResult()` e non muta lo stato; Sfida riusa `sfidaCandidate()` e `askSfida()` solo quando la produzione chiederebbe davvero una frase nuova.

## Lab 15 — structured Desiderio senza mutazione + silenzio Seme

La distillazione multi-field è ora fisicamente validata con `gemini-3.7-flash`, quindi il prossimo structured job da isolare è **Desiderio**. Il percorso di produzione è stato separato in due fasi:

1. `askDesiderioResult(testo, ostacolo)` — puro: chiama `aiCall()` con `AI_SCHEMAS.desiderio`, valida `cresta` (3–4 elementi) e `pietra`, restituisce output + metadati del modello;
2. `esprimiDesiderio()` — mutante: soltanto dopo un risultato valido crea `S.desiderio` e la prima quest-monte.

Il laboratorio usa esclusivamente la fase 1. Questo rende possibile provare un **desiderio reale** senza costruire dati sintetici e senza contaminare lo stato del prodotto.

Per `Seme`, un'interazione HTTP 200 con testo vuoto non è più elevata a errore. La semantica di prodotto era già resiliente: assenza di domanda generativa → vivaio deterministico locale. Lab 15 rende il banco coerente con questa realtà.
\n\n## Lab 16 — schema wire semplice, semantica locale severa\n\nIl fallimento fisico Lab 15 del Desiderio non era rete: 3.7 e Flash-Lite hanno entrambi restituito HTTP/API success ma testo structured tronco. La Distillazione multi-campo, più grande, aveva già passato direttamente su 3.7; quindi Lab 16 non smonta lo structured output. Riduce soltanto il contratto **trasmesso**: `cresta` resta array di stringhe ma senza `minItems/maxItems` sul wire schema.\n\nLa legge di prodotto non si indebolisce: `_desiderioPayloadOk()` accetta solo 3–4 tappe non vuote e una `pietra` non vuota. In altre parole: **schema remoto più semplice, validazione locale più severa**. Questo mantiene Google come generatore e Sentiero come autorità sullo stato.\n\nIl banco delle altre voci include anche `Capitolo`, ma solo attraverso il gate reale dei mesi candidati. Nessuna simulazione di rollover mensile viene inserita nello stato.\n

## Lab 17 quota governor

`aiCall()` now treats 429 as flow control rather than as a reason to immediately repeat the same request. Cooldown is per Gemini model and stored under the LAB-only key `sentiero-gemini-lab-rate-v1`. The stored value contains only model name, error kind/code and expiry.

```text
request to preferred model
        │
        ├─ success → return
        │
        └─ 429 → mark that model cooling
                    │
                    ├─ another model available → try it once
                    │
                    └─ no model available → local-first return, zero further calls
```

`rate_limit_exceeded` uses a short cooldown (at least one minute, or longer if `Retry-After` says so). `quota_exceeded` is treated as daily quota and held until the next Pacific reset. This layer is intentionally provider-specific and remains inside the Gemini adapter; domain functions only see `limite`/`quota` and keep their local/offline behaviour.


## Lab 18 — format follows the job *and* the model

Structured output is not a religious constraint. The stable rule is: use JSON Schema when it reduces ambiguity **and the serving model has shown it can close that contract reliably**; otherwise use the smallest textual protocol that can be validated locally.

- `distill`: JSON Schema on all serving paths.
- `desiderio`: 3.7 JSON Schema; Flash-Lite compact `T1..T4/P` fallback after physical `status: incomplete` evidence on the small JSON contract. The domain validator is identical after either transport.
- `pietra`: `COMPIUTO` or `PIETRA: ...`; this is a tagged union with one semantic value, so JSON adds failure surface without adding information.

The provider-neutral boundary remains intact: domain code still receives validated domain objects. A transport format is never allowed to bypass the local judge.


## Lab 19 — use structure only where structure earns its cost

Repeated physical evidence separated two jobs that looked similar on paper. `distill` genuinely benefits from JSON Schema because it returns many independent fields and has passed on 3.7. `desiderio` needs only an ordered crest and one stone; its structured transport repeatedly ended incomplete while the compact line wire completed and passed local validation. Lab 19 therefore makes `T1..T4/P` the canonical Desire transport on every model. The provider still chooses wording/reasoning; the client reconstructs and validates the domain object.

The same principle is applied to reflection safety: `buildPeriodPackage()` is now a data-boundary function. Dates containing `peso:true` are removed before behavioral ratios or diary excerpts are built, and global streak/seal metrics are omitted from that package. The model never receives a performance-shaped shadow of a suspended grief day.


### Lab 20 — model-aware reasoning and bounded recovery

Thinking is no longer selected only from the UI profile. The adapter also accounts for the actual serving model: a Flash-Lite fallback must not inherit a reasoning depth chosen for 3.7 when that would consume the visible output budget. Desire uses low on 3.7 and minimal on Flash-Lite. Structured Distill uses high on 3.7 and medium on Flash-Lite; after an HTTP-200 structured `incomplete` from Flash-Lite, one and only one recovery pass uses minimal thinking plus a larger output margin. Failure after that returns to the deterministic local path.


## Lab 21 — la lingua è un confine locale, non una delega a Gemini

Ora che le principali route Gemini sono funzionanti, la qualità non può dipendere solo dal prompt. La base linguistica è promossa a infrastruttura locale condivisa:

1. **contenuto** — parole/locuzioni di contratto (giudizio, prescrizione, gergo interno);
2. **misure** — leggibilità e diagnostiche già locali;
3. **voce generativa** — ogni frase Gemini passa comunque dal giudice locale;
4. **fallback locale** — usa lo stesso confine, quindi Base e Generativa non possono divergere sulla lingua proibita.

Il file `lingue/base-it.json` resta statico e identico per tutti. Non riceve testo dell'utente. Viene validato per generazione e può restringere/misurare, mai concedere nuovi permessi.

Le liste di frequenza/corpora esterni restano un cantiere separato. In particolare la naturalezza resta sospesa (`peso 0`) finché non esiste una fonte con licenza e funzione dichiarate.


## Lab 23 — Frontend is a contract, not a screenshot

The migration now treats every live AI family as a pipeline with a named UI/state consumer. `diagnosticaSicura()` exposes a content-free `frontAI` map and `tests/front_ai_contract.js` fails if a live family loses its front consumer. `terra` is deliberately excluded because its runtime preparation function is intentionally short-circuited from v271.

The LCD hidden garden was also brought under the same subtractive visual grammar as the main world: graphite support, flat pigment, no paper renderer, no radial hearth/cairn/firefly glow on LCD. OLED keeps the original emissive path.
