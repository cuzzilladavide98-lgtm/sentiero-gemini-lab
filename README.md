# Sentiero Gemini Lab — test suite

Run from the LAB root:

```bash
python tests/static_audit.py --require-assets
python tests/static_checks.py
node tests/adapter.test.js
node tests/contracts.test.js
node tests/export_secret_contract.js
node tests/peso_contract.js
node tests/ocr_contract.js
node tests/enso_auto_contract.js
node tests/mic_ux_contract.js
node tests/api_profiles_contract.js
node tests/background_ocr_contract.js
node tests/lcd_smooth_contract.js
node tests/lcd_ring_contract.js
node tests/read_only_voice_bench_contract.js
node tests/observer_schema_contract.js
node tests/single_field_text_contract.js
node tests/structured_multifield_contract.js
node tests/desiderio_bench_contract.js
node tests/capitolo_bench_contract.js
node tests/diagnostics_contract.js
node tests/linguistic_base_contract.js
node tests/lab24_language_runtime_contract.js
python tests/lcd_scope_contract.py
python tests/lcd_visual_delta_contract.py
node tests/lcd_subtractive_contract.js
node tests/persistence_contract.js
node tests/pietra_protocol_contract.js
node tests/period_peso_contract.js
node tests/lab20_resilience_contract.js
node tests/rate_governor_contract.js
node tests/lcd_garden_contract.js
node tests/rare_banner_contract.js
node tests/front_ai_contract.js
node tests/lab24_language_runtime_contract.js
node tests/lab24_whisper_fruit_contract.js
node tests/lab25_fruit_causality_contract.js
node tests/lab25_opening_observer_contract.js
python tests/asset_contract.py
```

The suite checks the original-baseline hashes when mounted, Anthropic/local-ML eradication, Gemini adapter/contracts, secret/export isolation, `peso`, OCR data flow, automatic monthly ensō archive, PWA assets/cache isolation, the tap-only reusable microphone input contract, and the explicit LCD/OLED style boundary, a measurable LCD visual delta, subtractive anti-emission rules, and transactional persistence/rollback.

Physical iPhone tests are still required for Web Speech/Safari behavior, Home Screen PWA lifecycle, camera permissions/OCR image quality, and the time-gated Stanza.

### Lab 8 additions

- `api_profiles_contract.js`: Max/Balanced/Fast are behaviorally distinct; OCR media resolution and safe diagnostics metadata are present.
- `ocr_contract.js`: profile-specific preprocessing plus text-before-image and Gemini 3 media resolution.
- `lcd_subtractive_contract.js`: microphone halo, satellite trails and decorative reveal sparks are removed only inside LCD lane.

Lab 9 aggiunge `background_ocr_contract.js`, `lcd_smooth_contract.js` e `read_only_voice_bench_contract.js`: verificano rispettivamente l'OCR Max asincrono con delete, la cadenza LCD ~24 fps e il banco Osservatrice/Frutto senza mutazioni di prodotto.


### Lab 10 additions

- `observer_schema_contract.js`: the Observatrice structured output now asks Gemini only for `note`; pattern/summary ownership stays local.
- `read_only_voice_bench_contract.js`: the laboratory mirrors the real Observer selection, adds the read-only Scritto distillato call, and labels empty Fruit as `non testato`.
- `lcd_smooth_contract.js`: LCD sky is display-synchronized with `requestAnimationFrame`; OLED keeps its prior scheduler, and the ensō ink path is no longer visibly throttled.
- `diagnostics_contract.js`: background OCR lifecycle counters are actually persisted into the technical register; schema failures record only structural field names, never content.


### Lab 11 additions

- `observer_schema_contract.js`: Observer no longer uses a one-field JSON envelope; Gemini returns the wording directly while the deterministic engine keeps ownership of the selected fact.
- adapter structured parsing now recovers harmless fence/outer-brace damage and still validates the result against the local schema.
- `lcd_smooth_contract.js`: the LCD live star river uses flat pigment points, no OLED `spr/spk` radial sprites, no twinkle pulse, and no voice-nucleus bloom; OLED retains the original sprite branch.


### Lab 12 additions

- `lcd_ring_contract.js`: LCD keeps OLED ensō progress/closure semantics but removes the legacy Carta spiral and emissive seal ornaments.
- `observer_schema_contract.js`: final Interactions output extraction, current response-format shape, quality gate and structured fallback.
- `api_profiles_contract.js`: Max uses per-task thinking levels.
- `read_only_voice_bench_contract.js`: adds the active Seed family read-only.


### Lab 13
`single_field_text_contract.js` blocca la regressione che trasformerebbe nuovamente una singola riga in JSON monofield. `read_only_voice_bench_contract.js` include anche il Sussurro su pacchetto reale.


### Lab 14

- `structured_multifield_contract.js`: i task realmente multi-campo usano il `response_format` JSON canonico e recuperano solo un `model_output` che superi anche la validazione locale dello schema.
- `read_only_voice_bench_contract.js`: il banco read-only esercita Distillazione strutturata, Pietra e Sfida soltanto quando i rispettivi gate reali di prodotto lo consentono.
- La regressione chiave da impedire è doppia: niente envelope JSON per i task monofield; niente promozione di JSON multi-field non validato nello stato di Sentiero.

### Lab 15

- `desiderio_bench_contract.js`: `askDesiderioResult()` è puro e structured, `esprimiDesiderio()` riusa esattamente quella call, il banco manuale non scrive nello stato.
- Seed HTTP/API riuscito con testo vuoto non è più classificato come errore; la produzione conserva il fallback deterministico al vivaio locale.

### Lab 16

- `desiderio_bench_contract.js`: il wire schema del Desiderio non affida più a `minItems/maxItems` il vincolo 3..4; il backend riceve una forma più semplice e la giuria locale continua a imporre 3–4 tappe + prima pietra.
- `capitolo_bench_contract.js`: aggiunge il Capitolo read-only, ma solo quando esiste davvero un mese che il prodotto considererebbe da rilegare.
- La diagnostica degli errori structured include anche lo `status` dell'Interaction, se presente, senza salvare contenuti.

### Lab 17

- `rate_governor_contract.js`: un 429 mette in cooldown il singolo modello, non ritenta subito lo stesso modello e ferma i banchi quando l'intera catena e in pausa.
- La diagnostica distingue chiamate sospese localmente da fallimenti di rete/API.

### Lab 18

- `desiderio_bench_contract.js`: 3.7 conserva JSON Schema; Flash-Lite usa un protocollo testuale compatto solo come fallback, dopo evidenza fisica di output structured `incomplete`. La stessa giuria locale impone 3-4 tappe, massimo 8 parole e una pietra massimo 9 parole.
- `pietra_protocol_contract.js`: la prossima Pietra usa il discriminante testuale `COMPIUTO` / `PIETRA: ...`, piu adatto a un output che semanticamente contiene una sola decisione.
- `rate_governor_contract.js`: i 429 avvenuti prima di un fallback riuscito entrano comunque nei contatori diagnostici.

### Lab 19

- `desiderio_bench_contract.js`: both Gemini models use the same compact `T1..T4/P` wire; the local 3–4/word-count judge remains authoritative.
- `period_peso_contract.js`: period distillation excludes `peso` days from both diary text and behavioural denominators, fixes newest-first diary selection, and applies a final protocol/quality gate.

### Lab 20

- `lab20_resilience_contract.js`: model-aware thinking, Desire visible-output margin, tolerant-but-validated Desire protocol parsing, bounded structured-Distill recovery, and explicit bench PASS/SKIP/FAIL markers.


### Lab 21

- `linguistic_base_contract.js`: published base is generation-addressed and checked at startup; prescription/system-jargon fields survive projection; local and generative judges share them; safe diagnostics expose only provenance/counts; live language files contain no legacy provider wording.


### Lab 22

- `lab24_language_runtime_contract.js`: offline cached base boot, cross-family language policy, neutral local fallbacks, and diagnostics that preserve recent Gemini metadata across day rollover.

### Lab 23

- `lcd_garden_contract.js`: il Giardino nascosto usa la stessa grammatica sottrattiva LCD del mondo principale: supporto grafite, pigmento piatto, niente carta avorio e niente bloom/radial glow nei rami LCD; OLED conserva i propri rami emissivi.
- `rare_banner_contract.js`: Perle e Doni non evaporano piu dopo 9–11 secondi; passano a un banner leggibile e chiudibile con ×. Il Seme resta nella riga del giorno perche e interattivo.
- `front_ai_contract.js`: ogni famiglia Gemini live ha un consumer reale nel front/state flow; `Terra` e esplicitamente esclusa perche disattivata dalla v271.
- `lab24_language_runtime_contract.js` conserva/estende il contratto introdotto in Lab 23: dopo un handoff del Service Worker la base linguistica viene riletta con il worker della generazione corrente; offline continua a usare la copia app-shell.

`migrate_gemini.py` e `migrate_support.py` sono **strumenti one-shot di migrazione**, non test di regressione. Non vanno lanciati contro un LAB gia migrato: cercano deliberatamente pattern del baseline pre-Gemini e devono fallire quando quei pattern non esistono piu.


### Lab 24

- `lab24_whisper_fruit_contract.js`: Sussurro LCD explicitly matte/jade and faster to reveal; accessible status semantics; common-language repair/veto; Frutto pre-screen says CARICAMENTO and is explicitly skippable; LCD Fruit loading has no OLED spotlight; backups without a valid linguistic base reset the stale refresh clock.


### Lab 25

- `lab25_fruit_causality_contract.js`: regression from the two real 24/08 videos: Fruit generation starts during dawn, the loading threshold cannot auto-close at 6 s, explicit skip is sticky for the day, late results cannot reappear on next launch, and the loading pointer handler is detached before Share/Enter.

- `lab25_opening_observer_contract.js`: the real Observer sentence seen in the 24/08 launch video is no longer a 2.6 s amber splash; it is queued in the persistent in-app banner, with truthful visibility/X read semantics and LCD-specific matte styling.
