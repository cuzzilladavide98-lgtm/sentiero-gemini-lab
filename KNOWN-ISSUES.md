# Known Issues — Gemini Lab 20

## RESOLVED — Baseline static assets

The user supplied the missing project assets on 2026-08-21. The LAB contains the three icons, six iOS splash images and both language packages. Image dimensions were verified and the supplied root `base-it.json` / `en.json` matched the baseline manifest hashes before the LAB language-version tag was applied. `tests/static_audit.py --require-assets` passes.

## BLOCKER — EEA public distribution model

Google's Gemini API Additional Terms currently state that API Clients made available to users in the EEA, Switzerland or UK may use only Paid Services, and describe AI Studio/Gemini API developer use as professional/business rather than consumer use. This LAB does not claim that a publicly distributed Italian consumer PWA using per-user unpaid quota is compliant.

## HIGH — Client-side BYOK threat model

The key is separated from Sentiero state and is never exported/logged, but it still lives in browser storage. Any successful same-origin script/XSS or a person with sufficient device/browser access can potentially obtain it. Google's production guidance recommends a backend proxy.

## HIGH — Real API behavior partially verified

Physical-iPhone tests with the user's own key have passed for connection, one ordinary structured distillation and one high-risk grief/`peso` case. Still pending:

- broader `peso` golden/adversarial set against Gemini;
- observer/fruit/whisper quality;
- **Lab 6 OCR image request FAILED on physical iPhone before any tokens were returned; Lab 7 route/fallback correction awaits re-test**;
- 429/quota behavior from an actual project.

## RESOLVED — iPhone microphone

Lab 5 rebuilt the input layer as a semantic tap-only button while preserving the improved transcription lifecycle. On 2026-08-21 the user tested **two consecutive recordings on the physical Home Screen iPhone PWA**:

1. tap → speak → tap → stop;
2. immediate second tap → speak → tap → stop.

Both passed. Swipe/hold semantics remain deleted; `Butta` / `Tieni` are the only post-recording keep/discard actions. This regression is closed unless new real-device evidence appears.

## RESOLVED — Redundant settings shortcuts

The persistent bottom `Altro` destination is now the only normal user-facing entrance to settings. The duplicate world/top-right and Diary settings shortcuts were removed. Internal programmatic navigation to settings is intentionally preserved for guided flows.

## HIGH — Lab 7 LCD needs physical visual acceptance

Lab 6's LCD claim was rejected by the physical-iPhone test: it still activated the historical light `body.theme-carta` overlay and was perceptually unchanged. Lab 7 retires that runtime class and introduces `body.theme-lcd`: dark graphite substrate, OLED/base structure minus emission, flat-pigment sky and no glow/blur lane. Automated isolation/delta contracts pass, but **do not mark the LCD redesign resolved until the user sees a material difference on the actual LCD iPhone**.

## RESOLVED — Toast under bottom navigation

Lab 3 moved toast placement above `--barra-h` and raised its stack order. The user subsequently confirmed on the physical iPhone that **the toast is correct**. This regression is closed.

## MEDIUM — Automatic monthly ensō archive: code-level PASS, month-boundary device test pending

The manual Data-section ensō-export button has been removed. When a monthly chapter closes, the LAB now:

1. derives the month ensō from the same stored chapter/pietre data;
2. renders it in the monthly chapter itself;
3. silently stores a PNG representation in LAB-local IndexedDB under a deterministic month key;
4. regenerates the derived archive opportunistically after import/render if it is missing.

The image is derived data and does not enter Sentiero state or backup JSON. Browser security prevents a PWA from silently writing arbitrary files into Photos/Files without a user gesture, so “automatic” is implemented as a true in-app archive rather than a hidden download. Contract tests pass; a real first-of-month closure has not yet been observed on-device.

## HIGH — Remaining iPhone/PWA validation

Still pending or not fully verified:

- Lab 7 camera/photo picker + OCR re-test after Lab 6 failed;
- service-worker upgrade/coexistence behavior across further releases;
- abort while backgrounding an active Gemini request.

**Offline reload/base engine is now PASS on the physical iPhone:** the app reopened offline, microphone text was preserved to Diary, and manually entered quests remained available in Oggi.

## MEDIUM — Free-tier limits are not hardcoded

Google applies rate limits per project/tier and exposes current limits in AI Studio. LAB deliberately handles 429/quota generically instead of embedding numbers that can change.

## Lab 8 — punti ancora da verificare

- L'aumento di fedeltà OCR (`resolution: high` + preprocessing maggiore) è conforme alla documentazione Gemini 3, ma il guadagno sulla calligrafia reale va misurato sul dispositivo: **PENDING A/B**.
- Il tema LCD è ora ulteriormente sottrattivo; le rifiniture restano una valutazione percettiva dell'utente e non devono trascinare modifiche nell'OLED.
- Frutto, capitolo mensile, desiderio/pietre, observer/observer-distill e alcune chiamate rare non hanno ancora tutte un PASS fisico nella branch Gemini; i contratti e fallback sono coperti automaticamente, ma resta il protocollo manuale progressivo.

## Lab 9 — da verificare su dispositivo reale

- **OCR Massimo background:** implementato per superare il timeout reale a 60 s, ma GET/cancel/DELETE cross-origin devono essere verificati sulla PWA iPhone reale. Bilanciato resta la strada già verificata.
- **Pulizia background:** Sentiero invia DELETE appena recupera/annulla l'interazione. Se la delete fallisce, la diagnostica mostra `deleted:-1`; in quel caso si applica la retention Google del progetto.
- **Fluidità LCD:** il tratto visibile è salito da ~8 a ~24 fps; serve conferma percettiva che gli scatti siano spariti senza impatto evidente su batteria/reattività.
- **Banco altre voci:** è laboratorio read-only per valutare qualità e latenza di Osservatrice/Frutto. Registra soltanto la telemetria tecnica già prevista dalle chiamate Gemini.


## Lab 10 — stato aperto

- **OCR Max background**: implementato nel Lab 9 ma non ancora validato fisicamente perché la Stanza è time-gated; il test resta PENDING fino alla prossima finestra serale.
- **LCD continuity**: Lab 9 non ha eliminato il micro-scattare percepito. Lab 10 sposta il cielo LCD su `requestAnimationFrame` e porta l'ensō ink alla cadenza del display. Richiede nuova verifica fisica.
- **Observer**: Lab 9 FAIL per schema, non per rete/modello. Lab 10 corregge il contratto a `{note}` e richiede retest.
- **Fruit**: il risultato Lab 9 “ieri vuoto” non è un test Gemini. Dal Lab 10 l'interfaccia lo dichiara esplicitamente.


### Lab 11 pending physical checks
- Observer plain-text path: pending physical iPhone retest. Lab 10 failure was `schema:parse`, not network/model failure.
- LCD star-river continuity: pending physical iPhone retest. Lab 10 still showed a subtle hitch; code audit found OLED `spr/spk` glow sprites in the LCD live overlay.
- OCR Max background: still pending an evening Stanza window; no additional OCR behavior was changed in Lab 11.


### Lab 12 pending physical checks

- LCD daily ensō: verify on iPhone that partial progress is visibly incremental and the sealed state has no inner spiral while OLED remains unchanged.
- Observer: retest Max; a meta/prompt fragment must never be shown. If 3.7 violates the minimal `{note}` contract, the chain may fall through or production must use the deterministic local wording.
- Seed bench: morning/evening candidacy is data/time dependent; `non testato` is correct when `seminaCandidate()` returns null.
- OCR Max background remains pending a Stanza-available test.


## Lab 13 — aperti

- **Progressione intermedia cerchio LCD:** la geometria chiusa è passata sul telefono reale; l'incremento durante un nuovo giorno non è ancora stato osservato fisicamente perché il 22 agosto il cerchio era già sigillato. Retest previsto al primo completamento del giorno successivo.
- **Structured output multi-field:** Distill has a physical 3.7 PASS; Desire and Pietra no longer require JSON envelopes because their semantic payloads are smaller. Flash-Lite Distill can still occasionally end `incomplete`; Lab 20 adds one bounded recovery before deterministic local fallback. La diagnostica Lab 13 registra una forma tecnica sicura se ricapita.
- **OCR Max background:** ancora PENDING fino a una Stanza realmente disponibile; nessuna modifica al percorso background in Lab 13.
- **Frutto:** il 22 agosto il test era impossibile perché il giorno precedente era vuoto. Dopo le attività reali del 22, il primo test significativo sarà il mattino seguente.


## Lab 14 — aperti / chiusi

- **CHIUSO — monofield Max/3.7:** Lab 13 ha servito Observer e Seme direttamente da `gemini-3.7-flash`, una sola chiamata ciascuno, nessun fallback.
- **PENDING — structured output 3.7 multi-field:** Lab 14 usa il response format canonico e un estrattore schema-validato. Il banco Distillazione strutturata deve confermare sul telefono `api:1` e nessun `schema:parse`.
- **PENDING — Sussurro:** nessun pacchetto reale ha ancora superato il gate; non va forzato.
- **PENDING — Pietra/Sfida:** il banco le chiama solo quando lo stato reale rende la chiamata legittima.
- **PENDING — OCR Max background:** resta da provare nella Stanza serale.
- **PENDING — incremento cerchio LCD:** cerchio chiuso PASS; avanzamento parziale da verificare nel primo giorno aperto utile.

## Lab 15 — aperti / chiusi

- **CHIUSO — Distill structured 3.7:** PASS fisico, una API call, nessun fallback.
- **CHIUSO — Seme `errore: vuoto` fuorviante:** un output vuoto riuscito viene ora mostrato come assenza di domanda; la produzione ricade sul vivaio locale.
- **PENDING — Desiderio structured 3.7:** pronto banco read-only con input reale inserito manualmente; deve confermare schema `cresta+pietra` e modello servente senza creare stato.
- **PENDING / GATE-DEPENDENT — Pietra, Sfida, Sussurro:** nessun test sintetico; aspettano condizioni reali.
- **PENDING — OCR Max background:** richiede Stanza disponibile e test fisico.
- **PENDING — LCD ring increment:** chiusura PASS; andamento intermedio da osservare in una giornata non già sigillata.
\n\n## Lab 16 — aperti / chiusi\n\n- **Desiderio structured Lab 15:** FAIL fisico. 3.7 e Flash-Lite hanno entrambi prodotto JSON tronco con lo schema 3..4 sul wire.\n- **Desiderio Lab 16:** PENDING fisico. Wire schema semplificato; vincolo 3–4 mantenuto localmente.\n- **Capitolo read-only:** PENDING / gate-dependent. Parte solo se esiste davvero un mese arretrato non rilegato.\n- **OCR Max background:** ancora PENDING, da testare nella Stanza serale.\n- **LCD incrementale 0→parziale→chiuso:** PENDING fino a giornata nuova.\n

## RESOLVED IN LAB 17 — 429 amplification in the laboratory

Physical iPhone diagnostics from Lab 16 showed five logical operations producing ten API requests, all `HTTP 429`, because each operation retried the same model once and the multi-voice bench continued after quota exhaustion. This was one quota/rate condition multiplied by client behaviour, not five independent product bugs.

Lab 17 adds a per-model quota governor. A 429 never immediately retries the same model. The affected model enters a namespaced local cooldown; a different fallback model may be tried once if available. When every model in the current chain is cooling down, subsequent `aiCall()` operations are stopped locally with zero network requests. The laboratory stops the remaining batch instead of producing a column of RATE errors. Machine-readable `rate_limit_exceeded` and `quota_exceeded` codes are distinguished when present; `Retry-After` is honoured, and a daily-quota cooldown is held through the next Pacific quota reset. No prompt, response, key, or user content is stored in the cooldown state.


## Lab 18 — Desire still pending 3.7 physical completion

Lab 17 did **not** produce a clean 3.7 Desire result: 3.7 was rate-limited before token processing. Flash-Lite then returned an HTTP-success Interaction marked `incomplete`, with truncated structured text. Lab 18 therefore keeps 3.7 structured and changes only the Flash-Lite fallback transport to a compact line protocol with strict local validation.

Pending physical check: rerun the same `Mangiare` / `La voglia di essere asciutto` read-only Desire. A PASS can be either `gemini-3.7-flash · json` or `gemini-3.5-flash-lite · linee`, provided the local 3–4/word-limit validator accepts it and state remains unchanged.


## Lab 19 — Desire transport resolved, period distillation hardened

Physical Lab 18 evidence: the Desire feature produced a valid 3-step crest + first stone through `gemini-3.5-flash-lite` using the compact line protocol. The preceding 3.7 structured attempt again ended `incomplete/schema:parse`. Lab 19 therefore removes structured output from Desire entirely: both models use the same compact wire and converge through the strict local domain validator. This avoids one known-fragile call in Max while preserving 3.7-first routing.

Period distillation now excludes every `peso` day from diary text and behavioral denominators and no longer sends global streak/last-seal fields that could indirectly encode a suspended grief day. Physical quality of `observer-distill` remains pending.


## Lab 20 observations

- Lab 19 physical diagnostics: the many `non testato` cards were not failures; only Desire wire parsing and a Flash-Lite structured Distill fallback failed.
- Desire truncation had a measurable budget signature (roughly 250 thought tokens plus only 6–9 visible tokens under a 260-token cap). Lab 20 raises the cap and lowers Flash-Lite thinking for this task. Physical retest pending.
- Structured Distill on Flash-Lite can occasionally return an `incomplete` Interaction. Lab 20 adds one bounded schema-recovery call; if it still fails, Sentiero saves the diary and uses its deterministic local proposal engine rather than accepting partial JSON.


## Lab 21 — base linguistica: ciò che resta volutamente aperto

- `naturalezza` resta diagnostica a peso zero: le sequenze incorporate sono storicamente auto-derivate e non devono fingere di essere frequenza dell'italiano.
- PAISÀ è un candidato utile per frequenze d'uso (corpus web 2010, licenza del corpus/frequency lists CC BY-NC-SA); l'età e il vincolo non-commerciale vanno accettati esplicitamente prima di incorporare dati derivati.
- CoLFIS offre liste di frequenza gratuite e autorevoli per italiano scritto, ma il corpus è anni 1992–1994 e non rappresenta il parlato contemporaneo.
- NVdB è ottimo concettualmente per il vocabolario di base, ma la pagina di pubblicazione non basta da sola a dimostrare una licenza di redistribuzione adatta al bundle. Nessun dato NVdB viene incorporato in Lab 21.


## Lab 22 — aperti / chiusi

- **CHIUSO — diagnostica al cambio giorno:** gli ultimi eventi Gemini non vengono piu persi dalla vista alle 00:00; restano disponibili come metadati tecnici in `geminiUltimi`, con riepilogo `geminiIeri`.
- **CHIUSO — base pubblicata offline:** un primo avvio senza rete puo usare `base-it.json` gia precaricato dal service worker; una generazione non allineata viene scartata.
- **PENDING fisico — base linguistica Lab 22:** dopo un avvio online/offline controllare in Diagnostica `baseLingua.origine/versione/canale`.
- **PENDING gate-dependent:** Frutto, Sussurro, Pietra, Sfida, Capitolo continuano a essere testati solo quando lo stato reale apre il relativo gate.


## Lab 23 — front-end pass

- **PENDING physical — LCD Garden:** automated contract confirms graphite/pigment path and OLED isolation; verify on iPhone that no paper-white hidden garden remains and that the hearth/cairn no longer glow.
- **PENDING physical — readable rare messages:** Perla/Dono now persist in an in-app banner until ×; verify real rare event or use code-level contract only until one naturally appears.
- **PENDING physical — published language base after SW handoff:** Lab 22 diagnostic showed `baseLingua.origine=incorporata`, `ultimoEsito=scartata`, with `bgv=1` after an old worker controlled startup. Lab 23 retries after `controllerchange`.
- **PASS automated — front/back wiring:** every live Gemini family has a concrete front/state consumer; `terra` remains intentionally disconnected and excluded.


## Lab 24 — aperti / chiusi

- **CHIUSO automated — Sussurro LCD:** resa grafite/giada esplicita, senza ereditare supporto carta o glow OLED. PENDING soltanto verifica estetica fisica su iPhone.
- **CHIUSO automated — pre-Frutto ambiguo:** la schermata di attesa dice cosa sta facendo e come saltarla. PENDING resa fisica e tempi reali.
- **CHIUSO — gergo storico Sussurro in input/output:** `rara/pattern/rituale/seme piantato` non vengono piu incoraggiati come lingua visibile; riparazione + veto locale.
- **CHIUSO — backup senza base ma con timestamp:** l'import non puo piu saltare il refresh linguistico per un vecchio `baseLingQuando` privo di `baseLing`.
- **NON RISCRITTO:** le vecchie righe del Sussurro gia presenti nel backup restano storia. Lab 24 cambia cio che Sentiero dira da ora in avanti, non falsifica l'archivio.
- **PENDING physical:** Sussurro reale con un gate naturale, Frutto al prossimo avvio eleggibile, incremento parziale LCD.


## Lab 25 — physical morning sequence

- **CLOSED — Fruit loading detached from Fruit delivery:** the Lab 24 six-second UI cutoff could close before Gemini completed, causing the Fruit to reappear on a later launch.
- **CLOSED — loader gesture leaking into Fruit controls:** the loading `pointerdown` listener is removed before Share/Enter are active.
- **CLOSED — Observer note as fleeting amber splash:** real Observer content is queued into the persistent in-app banner; the opening threshold contains ritual copy only.
- **PENDING physical:** confirm on iPhone that a slow morning Fruit now follows the visible loading screen in the same launch, and that `L’Osservatrice` remains until read/dismissed in Oggi.
