# Sentiero Gemini Lab — AI task matrix

Build: `v60S.271.1-gemini-lab.24`

Questa mappa descrive le chiamate vive del runtime. Il dominio continua a funzionare senza Gemini; le righe sotto sono arricchimenti generativi o trasformazioni che hanno un fallback/uscita sicura.

| Task | Trigger reale | Classe | Output | Max output | Reasoning richiesto dal dominio | Priorità | Fallback applicativo |
|---|---|---|---|---:|---|---:|---|
| `connection-test` | pulsante Prova connessione | cheap | testo `ok` | 8 | minimal | 60 | nessuna mutazione di stato |
| `distill` | Raccogli/parlato/testo | heavy | JSON strutturato | 1500 | medium | 40 | testo grezzo/diario preservato + motore Base |
| `ocr` | Stanza → foto | heavy/media | trascrizione | 4000 | low, poi profilo | 40 | testo manuale; foto non entra nello stato |
| `observer` | Mente Osservatrice giornaliera | heavy | testo | 420 | medium | 30 | osservatrice locale/silenzio |
| `observer-distill` | distillazione osservatrice su periodo | heavy | testo | 600 | medium | 30 | output locale/silenzio |
| `fruit` | frutto del mattino | heavy | testo | 900 | medium | 25 | frutto di casa / silenzio su `peso` |
| `desiderio` | desiderio grande nella Stanza | cheap | protocollo testuale `T1..T4/P` su entrambi i modelli | 900 | low / minimal | 20 | giuria locale 3–4 tappe + limiti parole; nessuna mutazione se il wire non valida |
| `pietra` | prossima pietra del desiderio | cheap | testo discriminato `COMPIUTO` / `PIETRA:` | 120 | low | 15 | una sola decisione semanticamente; parser locale e limite 9 parole |
| `capitolo` | chiusura del mese | cheap | testo | 200 | low | 12 | capitolo locale |
| `sfida` | rituale stabile → forma alzata | cheap | testo | 100 | minimal | 10 | forma manuale/locale |
| `seme` | semina/riflessione | cheap | testo | 150 | minimal | 8 | nessun seme generativo |
| `terra` | Chiamata a terra | cheap | testo | 200 | low | 8 | contenuto locale |
| `observer-line` | spunta significativa dopo gate locale | cheap | testo breve | 600 | low | 5 | sussurro locale o silenzio |

## Profili Lab 10

- **Massimo**: `gemini-3.7-flash` → `gemini-3.5-flash-lite`; sui task heavy alza il reasoning (`high`, OCR `medium`). Per OCR 3.7 usa background execution fino a 210 s, poi fallback.
- **Bilanciato**: `gemini-3.5-flash-lite` → `gemini-3.7-flash`; conserva il reasoning richiesto dal dominio. È il profilo che ha già superato distillazione e OCR su iPhone reale.
- **Veloce**: solo `gemini-3.5-flash-lite`; task cheap `minimal`, heavy `low`.

## OCR Lab 10

- ordine multimodale: **istruzione testuale → immagine**;
- `resolution: high` in Massimo/Bilanciato, `medium` in Veloce;
- preprocessing: Max 2200 px / JPEG .90, Bilanciato 1800 / .86, Veloce 1400 / .80;
- la trascrizione resta modificabile prima di Raccogli;
- il testo corretto dall'utente prevale sempre sul raw OCR.

## Economia delle chiamate

`observer-line` non chiama Gemini a ogni spunta. Prima passa da `sussurroServeGemini()`, un gate locale che richiede un filo significativo (ritorno, attrito, patto, desiderio, seme, memoria pertinente, ecc.). Le richieste obsolete vengono abortite e la coda ha priorità/concurrency limit.


## Banco read-only Lab 10

Il pulsante **Prova altre voci** usa soltanto materiale reale e non salva output di prodotto:
- `observer`: il motore locale sceglie prima il **COSA**, poi Gemini scrive soltanto `note`, esattamente come nella catena reale;
- `observer-distill`: rilegge il vero pacchetto degli ultimi giorni;
- `fruit`: parte soltanto se ieri ha davvero materiale. Se ieri è vuoto compare **non testato** e non viene fatta alcuna chiamata.

Il Lab 10 elimina quindi il falso test visto nel Lab 9, dove il Frutto sembrava aver scelto il silenzio pur non avendo mai chiamato Gemini.


## Esito reale che ha portato al Lab 10

Il banco Lab 9 su iPhone ha raggiunto `gemini-3.7-flash` due volte (circa 13–14 s) ma il client ha registrato `errore:schema`: il modello aveva risposto, mentre il contratto chiedeva tre campi (`note`, `detectedPatterns`, `summary`) che non appartengono più tutti al modello. Dal Lab 10 `observer` richiede solo `{note}`: pattern, famiglia e sintesi restano proprietà del motore locale che ha già scelto il fatto da dire.


### Lab 11 routing note
- `observer`: plain text response; deterministic engine selects the fact, Gemini writes only the wording. No JSON envelope.
- Structured JSON resta dove porta valore reale: `distill` e il percorso primario 3.7 di `desiderio`. `pietra` e una decisione singola e usa un protocollo testuale discriminato; Flash-Lite per `desiderio` usa un protocollo lineare compatto dopo evidenza fisica di structured output `incomplete`.
- OCR routing/background behavior is unchanged from Lab 9/10 pending the evening physical test.


### Lab 12 routing / validation note

- `observer` returns to a minimal structured envelope (`{note}`), now using the current Interactions `response_format` array shape; the deterministic engine still owns the selected fact.
- Max reasoning is task-specific: `observer` and `observer-line` use low thinking; OCR uses medium; distillation can use high. Max no longer means high thinking for every heavy task.
- successful HTTP output is not automatically product-quality output: Observer rejects prompt/meta leakage locally and live production falls back to the deterministic wording.
- the read-only voice bench now also exercises the active `seme` family when the real local candidate exists.


### Lab 13 — one value, one text

Il test fisico Lab 12 ha mostrato che `observer` e `seme` producevano un buon risultato solo dopo fallback: `gemini-3.7-flash` rispondeva ma il client registrava `schema:parse`, poi Flash-Lite completava. Per i task che devono restituire **un solo valore testuale** lo schema JSON non aggiunge informazione e aggiunge una superficie di guasto.

Da Lab 19 `observer`, `fruit`, `sfida`, `seme`, `terra`, `capitolo`, `pietra` e `desiderio` usano trasporti testuali compatti con giudice locale quando il dominio non ha bisogno di un vero documento JSON. `distill` resta structured: e il lavoro multi-campo per cui lo schema aggiunge valore reale. Gli errori structured continuano a registrare soltanto firme tecniche sicure, mai contenuto.

Il banco read-only aggiunge **Sussurro**: rigioca un pacchetto reale già conservato dalle spunte, passa dal gate `sussurroServeGemini()`, chiama `observer-line`, applica `raffinaRiga()` + `rigaDaButtare()` e non persiste l'output.


### Lab 14 — structured multi-field bench

Il test fisico Lab 13 ha finalmente dimostrato che i task monofield possono essere serviti direttamente da `gemini-3.7-flash`: Observer e Seme hanno chiuso con una sola chiamata ciascuno, nessun fallback.

Lab 14 sposta quindi il banco sul problema rimasto: i lavori **davvero strutturati**. La distillazione viene rigiocata read-only su una voce reale non marcata `peso`; Pietra viene chiamata soltanto se esiste un desiderio attivo e non c'è gia una pietra viva; Sfida soltanto se `sfidaCandidate()` produce davvero una nuova forma da generare. Sussurro continua a non essere forzato se nessun pacchetto reale supera il gate.

Per i JSON multi-field il client usa ora il `response_format` singolo canonico `{type:'text', mime_type:'application/json', schema:...}` e, in difesa, accetta soltanto un `model_output` che sia JSON valido **e** superi lo schema locale. Se il JSON valido si trova in un model_output precedente, la diagnostica registra `json-step:N` senza salvare il contenuto.

### Lab 15 — prossimo structured job: Desiderio

- **Distillazione**: PASS fisico diretto su `gemini-3.7-flash`, schema multi-field valido.
- **Desiderio**: nuovo helper puro `askDesiderioResult()` + banco manuale read-only. Input richiesto alla persona: desiderio reale + ostacolo reale. Output: `cresta[3..4]` + `pietra`. Nessuna mutazione.
- **Pietra**: resta gate-dependent sullo stato reale; non si simula che una pietra sia stata spostata.
- **Seme**: testo vuoto = nessuna domanda emessa; in produzione subentra il vivaio locale, non un errore tecnico.
\n\n## Lab 16 — Desiderio structured + Capitolo read-only\n\n- `desiderio`: resta multi-campo e quindi structured. Il wire schema non usa più `minItems/maxItems`; la richiesta descrive “3 o 4 tappe”, mentre `_desiderioPayloadOk()` impone localmente 3–4 elementi e una prima pietra non vuota prima che il risultato possa entrare nel prodotto. Motivo: il test fisico Lab 15 ha prodotto output JSON tronchi con **entrambi** i modelli, mentre Distill structured passava sullo stesso device.\n- `capitolo`: aggiunto al banco read-only soltanto se `capitoloCandidati()` trova davvero un mese arretrato non ancora rilegato. Riusa `capitoloFotografia()` + `askCapitolo()` e non salva capitolo/ensō.\n- `terra`: rimane codice generativo scollegato dalla UI (`preparaDomandaTerra()` ritorna subito dalla v271); non viene forzato in laboratorio perché non è una chiamata viva del prodotto.\n

## Quota policy (Lab 17)

Every task in the table shares the same adapter-level governor. A `429` cools the model that returned it and is **not** immediately retried on that same model. If a different fallback model remains available, it may be attempted once. If the whole route is cooling down, the task exits locally with zero network calls. Laboratory batch tests stop at that point. This prevents test/debug traffic from consuming the very quota needed by production flows.


### Lab 18 — model-specific wire contracts

- Evidenza fisica Lab 17: il rate governor ha evitato il retry dello stesso 3.7; una sola prova ha fatto 3.7→429 e poi un solo fallback Flash-Lite. Il cooldown 3.7 e stato persistito.
- Il fallback Flash-Lite ha risposto HTTP 200 ma con Interaction `incomplete` e JSON troncato (`schema:parse`): non e un problema di rete e non dimostra che 3.7 non sappia fare il Desiderio.
- `desiderio`: 3.7 conserva JSON Schema; Flash-Lite usa `T1/T2/T3/[T4]/P`, poi `_desiderioPayloadOk()` impone 3–4 tappe, max 8 parole/tappa e max 9 parole per la prima pietra.
- `pietra`: non e piu trattata come multi-field. Risponde `COMPIUTO` oppure `PIETRA: ...`; il parser locale accetta solo questi due esiti.


### Lab 19 — Desire line wire + period safety

- Evidenza fisica Lab 18: il Desiderio e PASS come funzione end-to-end grazie a Flash-Lite `T1..T4/P`; nello stesso run 3.7 structured ha chiuso ancora `incomplete/schema:parse`. Per questo il wire lineare diventa canonico anche su 3.7: Massimo prova 3.7 per primo, ma senza pagare un JSON fragile che non aggiunge semantica.
- `buildPeriodPackage()` sospende completamente i giorni `peso`: non entrano nel testo, nei giorni attivi, nei denominatori di costanza o nelle metriche globali di streak/sigillo.
- Il diario del periodo e newest-first e prende le sei voci sicure piu recenti (`slice(0,6)`), correggendo il vecchio `slice(-6)` che prendeva le piu antiche.
- `observer-distill` passa da un giudice finale locale contro protocollo/meta-output prima di essere mostrato o salvato. Il banco usa lo stesso pacchetto sicuro della produzione, senza una regola parallela.


## Lab 20 routing note

- `desiderio`: compact T1..T4/P on both models; 3.7 low thinking, Flash-Lite minimal; 900 max output tokens so thinking cannot starve the visible protocol.
- `distill`: structured JSON remains canonical; 3.7 high thinking, Flash-Lite medium. A single Flash-Lite `distill-recovery` call is allowed only after schema/incomplete, with minimal thinking and 3200 max output tokens. The deterministic local engine remains the final fallback.


## Lab 23 — front ↔ motore

Una chiamata e considerata **viva** solo se ha un consumatore concreto nel prodotto. La diagnostica espone `frontAI` come mappa booleana e la suite `front_ai_contract.js` protegge il collegamento statico.

| Famiglia | Uscita reale nel front |
|---|---|
| `distill` | Diario + `#proposte` + eventuali quest/rituali accettati |
| `ocr` | Stanza: testo editabile `#stanza-txt`, con indicazione `#st-letto` |
| `observer` | memoria Osservatrice + resa nel Diario |
| `observer-line` | sussurro `#obs-whisper`, solo dopo gate locale |
| `fruit` | soglia mattutina `#frutto-soglia` |
| `seme` | domanda nel giorno e, se piantata, Diario |
| `desiderio` | Giardino: cresta + prima pietra |
| `pietra` | Giardino: passo vivo / conclusione |
| `sfida` | Oggi, come forma alzata del rituale |
| `capitolo` | Diario / `#capitoli` + ensō mensile locale |
| `terra` | **scollegata intenzionalmente** dalla v271; non viene contata come chiamata live |

Regola: se una famiglia non ha un posto visibile o una mutazione di stato esplicita e validata, non deve chiamare Gemini in produzione.


## Lab 24 — output UX note

- `observer-line` / Sussurro: backend route unchanged. Local preflight still decides whether a call is worth making; after response, jargon-safe refinement + local veto precede persistence/render. UI-only latency reduced (debounce/reveal), not model timeouts or quota policy.
- `frutto`: route unchanged. The wait state before the result now has an explicit frontend contract (`CARICAMENTO` + object name + skip affordance); no extra Gemini call is introduced.
