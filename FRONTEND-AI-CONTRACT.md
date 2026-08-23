# Sentiero — Frontend ↔ Gemini contract

Build: `v60S.271.1-gemini-lab.23 · 2026-08-23`

## Regola

Un backend riuscito non basta. Ogni famiglia generativa viva deve terminare in **uno** di questi esiti osservabili:

1. contenuto mostrato in un componente front preciso;
2. mutazione di stato validata che il front sa rendere;
3. silenzio/fallback esplicito, senza mutazione.

Una chiamata che produce output ma non ha consumatore e un bug, non una feature.

## Mappa

| Famiglia | Front / stato | Gate prima della rete |
|---|---|---|
| Distillazione | Diario, Proposte, Oggi | testo raccolto; `peso` blocca quest/rituali |
| OCR | Stanza, textarea editabile | foto scelta + chiave + rete |
| Osservatrice | observerNotes / Diario | motore locale sceglie prima il fatto |
| Sussurro | `#obs-whisper` | filo locale abbastanza forte |
| Frutto | `#frutto-soglia` | giorno precedente sicuro e con materia |
| Seme | day-line → Diario se piantato | candidato locale |
| Desiderio | Giardino | input esplicito della persona |
| Pietra | Giardino | desiderio attivo, nessuna pietra viva |
| Sfida | Oggi | rituale maturo |
| Capitolo | Capitoli/Diario + ensō | mese reale eleggibile |
| Terra | nessuno | **disattivata intenzionalmente** |

## Diagnostica

`diagnosticaSicura().frontAI` contiene solo booleani di wiring. Non contiene prompt, risposte, testo del Diario o chiave. Serve a distinguere "Gemini ha funzionato ma il front non e collegato" da un vero errore API.

## Front-end Lab 23

- LCD Garden: stesso linguaggio materico del mondo LCD; niente supporto carta.
- Perla/Dono: banner leggibile con ×, senza auto-scadenza.
- Seme: resta separato perche la riga e anche un comando per piantare la domanda.

`tests/front_ai_contract.js` non controlla soltanto che funzioni e nodi DOM esistano: blocca anche i passaggi di produzione `call -> state/DOM` (per esempio OCR -> textarea Stanza, Observer -> `observerNotes`, Capitolo -> `renderCapitoli`).
