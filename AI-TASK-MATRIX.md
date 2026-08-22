# Sentiero Gemini Lab — AI task matrix

Build: `v60S.271.1-gemini-lab.12`

Questa mappa descrive le chiamate vive del runtime. Il dominio continua a funzionare senza Gemini; le righe sotto sono arricchimenti generativi o trasformazioni che hanno un fallback/uscita sicura.

| Task | Trigger reale | Classe | Output | Max output | Reasoning richiesto dal dominio | Priorità | Fallback applicativo |
|---|---|---|---|---:|---|---:|---|
| `connection-test` | pulsante Prova connessione | cheap | testo `ok` | 8 | minimal | 60 | nessuna mutazione di stato |
| `distill` | Raccogli/parlato/testo | heavy | JSON strutturato | 1500 | medium | 40 | testo grezzo/diario preservato + motore Base |
| `ocr` | Stanza → foto | heavy/media | trascrizione | 4000 | low, poi profilo | 40 | testo manuale; foto non entra nello stato |
| `observer` | Mente Osservatrice giornaliera | heavy | JSON strutturato `{note}` | 420 | medium | 30 | osservatrice locale/silenzio |
| `observer-distill` | distillazione osservatrice su periodo | heavy | testo | 600 | medium | 30 | output locale/silenzio |
| `fruit` | frutto del mattino | heavy | JSON strutturato | 900 | medium | 25 | frutto di casa / silenzio su `peso` |
| `desiderio` | desiderio grande nella Stanza | cheap | JSON strutturato | 400 | medium | 20 | funzione non procede senza generativa |
| `pietra` | prossima pietra del desiderio | cheap | JSON strutturato | 200 | low | 15 | stato esistente non viene corrotto |
| `capitolo` | chiusura del mese | cheap | JSON strutturato | 200 | low | 12 | capitolo locale |
| `sfida` | rituale stabile → forma alzata | cheap | JSON strutturato | 100 | minimal | 10 | forma manuale/locale |
| `seme` | semina/riflessione | cheap | JSON strutturato | 150 | minimal | 8 | nessun seme generativo |
| `terra` | Chiamata a terra | cheap | JSON strutturato | 200 | low | 8 | contenuto locale |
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
- Structured JSON remains for tasks with multiple semantic fields (`distill`, `desiderio`, `pietra`, etc.).
- OCR routing/background behavior is unchanged from Lab 9/10 pending the evening physical test.


### Lab 12 routing / validation note

- `observer` returns to a minimal structured envelope (`{note}`), now using the current Interactions `response_format` array shape; the deterministic engine still owns the selected fact.
- Max reasoning is task-specific: `observer` and `observer-line` use low thinking; OCR uses medium; distillation can use high. Max no longer means high thinking for every heavy task.
- successful HTTP output is not automatically product-quality output: Observer rejects prompt/meta leakage locally and live production falls back to the deterministic wording.
- the read-only voice bench now also exercises the active `seme` family when the real local candidate exists.
