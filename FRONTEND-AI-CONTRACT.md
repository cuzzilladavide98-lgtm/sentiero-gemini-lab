# Sentiero — Frontend ↔ Gemini contract

Build: `v60S.271.1-gemini-lab.25 · 2026-08-24`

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


## Front-end Lab 24 — Sussurro e Frutto

### Sussurro

Percorso di produzione verificato:

`spunta -> observerLineFor -> gate locale -> askObserverLine/sussurroLocale -> raffinaRiga -> rigaDaButtare -> obsLines -> _whisper`

La UI ora dichiara due rese, senza contaminazione:

- **OLED:** pannello sospeso, morbido, emissivo; comportamento storico preservato.
- **LCD:** dialogo grafite opaco con bordo giada a inchiostro, nessun blur/glow/shadow; etichetta discreta `SUSSURRO` per rendere comprensibile la provenienza della riga.

Il reveal carattere-per-carattere passa da 16 ms a 10 ms e il debounce prima della richiesta da 800 ms a 420 ms. Non cambia il routing Gemini: si riduce soltanto latenza UI evitabile.

Il confine linguistico traduce prima del veto alcune etichette storiche univoche (`pattern`, `rituale`, `giornata rara`, `seme piantato`) e poi applica la base linguistica. Le parole scritte dalla persona nel titolo della cosa completata vengono mascherate prima del veto: il dizionario giudica la prosa scelta da Sentiero, non il nome dato dall'utente.

### Frutto

Il pre-Frutto non e piu una linea pulsante quasi vuota. Dice esplicitamente `CARICAMENTO`, specifica `il frutto di ieri` e rende visibile che un tocco entra subito nell'app. L'omaggio e solo nella grammatica visiva (grande serif dorato + scena di attesa), senza asset o copie da opere esterne.

OLED conserva un leggero fascio luminoso; LCD usa lo stesso grafite del tema sottrattivo e rimuove il fascio.


## Lab 25 — time is part of the contract

A result is not correctly wired merely because it eventually reaches a DOM node. The physical morning recordings established a stronger invariant:

`trigger -> visible in-flight state -> result on the same causal surface (or explicit user skip)`

For the Fruit, a loading screen that closes before the result and a result that appears on the next launch is a wiring failure even when both backend and final renderer are individually correct. For opening Observer content, rendering a real sentence for 2.6 s is also a delivery failure even if the sentence is technically visible. Lab 25 adds regression tests for both classes.
