# Sentiero Gemini Lab — AI task matrix

Build: `v60S.271.1-gemini-lab.9`

Questa mappa descrive le chiamate vive del runtime. Il dominio continua a funzionare senza Gemini; le righe sotto sono arricchimenti generativi o trasformazioni che hanno un fallback/uscita sicura.

| Task | Trigger reale | Classe | Output | Max output | Reasoning richiesto dal dominio | Priorità | Fallback applicativo |
|---|---|---|---|---:|---|---:|---|
| `connection-test` | pulsante Prova connessione | cheap | testo `ok` | 8 | minimal | 60 | nessuna mutazione di stato |
| `distill` | Raccogli/parlato/testo | heavy | JSON strutturato | 1500 | medium | 40 | testo grezzo/diario preservato + motore Base |
| `ocr` | Stanza → foto | heavy/media | trascrizione | 4000 | low, poi profilo | 40 | testo manuale; foto non entra nello stato |
| `observer` | Mente Osservatrice giornaliera | heavy | JSON strutturato | 700 | medium | 30 | osservatrice locale/silenzio |
| `observer-distill` | distillazione osservatrice su periodo | heavy | testo | 600 | medium | 30 | output locale/silenzio |
| `fruit` | frutto del mattino | heavy | JSON strutturato | 900 | medium | 25 | frutto di casa / silenzio su `peso` |
| `desiderio` | desiderio grande nella Stanza | cheap | JSON strutturato | 400 | medium | 20 | funzione non procede senza generativa |
| `pietra` | prossima pietra del desiderio | cheap | JSON strutturato | 200 | low | 15 | stato esistente non viene corrotto |
| `capitolo` | chiusura del mese | cheap | JSON strutturato | 200 | low | 12 | capitolo locale |
| `sfida` | rituale stabile → forma alzata | cheap | JSON strutturato | 100 | minimal | 10 | forma manuale/locale |
| `seme` | semina/riflessione | cheap | JSON strutturato | 150 | minimal | 8 | nessun seme generativo |
| `terra` | Chiamata a terra | cheap | JSON strutturato | 200 | low | 8 | contenuto locale |
| `observer-line` | spunta significativa dopo gate locale | cheap | testo breve | 600 | low | 5 | sussurro locale o silenzio |

## Profili Lab 9

- **Massimo**: `gemini-3.7-flash` → `gemini-3.5-flash-lite`; sui task heavy alza il reasoning (`high`, OCR `medium`). Per OCR 3.7 usa background execution fino a 210 s, poi fallback.
- **Bilanciato**: `gemini-3.5-flash-lite` → `gemini-3.7-flash`; conserva il reasoning richiesto dal dominio. È il profilo che ha già superato distillazione e OCR su iPhone reale.
- **Veloce**: solo `gemini-3.5-flash-lite`; task cheap `minimal`, heavy `low`.

## OCR Lab 9

- ordine multimodale: **istruzione testuale → immagine**;
- `resolution: high` in Massimo/Bilanciato, `medium` in Veloce;
- preprocessing: Max 2200 px / JPEG .90, Bilanciato 1800 / .86, Veloce 1400 / .80;
- la trascrizione resta modificabile prima di Raccogli;
- il testo corretto dall'utente prevale sempre sul raw OCR.

## Economia delle chiamate

`observer-line` non chiama Gemini a ogni spunta. Prima passa da `sussurroServeGemini()`, un gate locale che richiede un filo significativo (ritorno, attrito, patto, desiderio, seme, memoria pertinente, ecc.). Le richieste obsolete vengono abortite e la coda ha priorità/concurrency limit.


## Banco read-only Lab 9

Il pulsante **Prova altre voci** esegue `observer` e, quando esiste materiale utile, `fruit` sullo stato corrente ma non inserisce il risultato in `observerNotes`, `frutti`, Diario o quest. Serve per A/B e diagnostica prima di promuovere il routing dei singoli task.
