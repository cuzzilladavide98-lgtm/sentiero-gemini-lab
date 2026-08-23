# Sentiero — Base linguistica

## Scopo

La base linguistica non è un dizionario generale e non insegna a Gemini l'italiano. È il **confine locale** con cui Sentiero misura e filtra la propria voce, sia quando la frase nasce dal motore di casa sia quando arriva da Gemini.

Regola: un dato esterno può **misurare o restringere**, mai concedere nuovi permessi.

## Stato Lab 22

- base incorporata: sempre disponibile offline;
- `lingue/base-it.json`: file statico, identico per tutti, validato contro la generazione dell'HTML;
- caricamento: verificato anche all'avvio quando c'è rete;
- nessun testo della persona viene inviato per aggiornare questa base;
- contratto condiviso: lode/biasimo/consolazione, prescrizione, gergo di sistema, pronomi/deissi;
- naturalezza: ancora sospesa (`peso 0`) finché non viene collegata una fonte reale.

## Cosa NON fare

Non aumentare semplicemente il numero di parole per far sembrare la base “più intelligente”. Il vecchio nucleo e i vecchi bigrammi derivano in larga parte dalla prosa già scritta da Sentiero: usarli come misura della lingua reale sarebbe circolare.

Non incorporare dizionari/corpora perché sono reperibili online senza aver prima chiarito:
1. licenza di riuso/redistribuzione;
2. epoca e dominio del corpus;
3. quale decisione dell'app quel dato deve misurare;
4. test che dimostri che il nuovo criterio migliora davvero la selezione.

## Fonti candidate verificate il 22/08/2026

### PAISÀ

Corpus di circa 250 milioni di token da testi web raccolti nel 2010, con versioni annotate e liste di frequenza. Il progetto dichiara il corpus compilato e le informazioni derivate sotto Creative Commons Attribution-NonCommercial-ShareAlike.

Uso plausibile: **frequenza diagnostica** di lemmi/sequenze, non giudizio di qualità.

Limiti: web 2010; il frequente non è necessariamente naturale per la voce di Sentiero; vincolo non-commerciale da accettare esplicitamente.

### CoLFIS

Corpus e Lessico di Frequenza dell'Italiano Scritto di CNR/SNS; liste lessicali disponibili gratuitamente. Il materiale di riferimento deriva soprattutto da quotidiani, periodici e libri degli anni 1992–1994.

Uso plausibile: controllo di frequenza nello **scritto**.

Limiti: datato; non rappresenta il parlato quotidiano contemporaneo.

### Nuovo Vocabolario di Base (NVdB)

Circa settemila vocaboli del vocabolario di base di De Mauro, versione 2016, pubblicati online da Internazionale.

Uso plausibile: fascia di comprensibilità lessicale.

Limite operativo Lab 22: la pagina pubblica consente la consultazione dell'elenco, ma non è stata assunta come prova sufficiente di una licenza di redistribuzione compatibile con il bundle della PWA. Non viene incorporato.

## Prossimo esperimento linguistico consigliato

Prima di collegare un corpus esterno, costruire un banco su frasi **reali prodotte da Sentiero**:

- candidato A / candidato B;
- veto locale;
- Gulpease;
- presenza di prescrizione/gergo/giudizio;
- scelta umana alla cieca.

Solo dopo si aggiunge una frequenza esterna come **una variabile diagnostica** e si misura se predice meglio la preferenza umana. Se non la migliora, resta fuori dal ranking.


## Lab 22 — dal dizionario alla policy di voce

La base ora serve piu famiglie, ma **non con la stessa severita**. Questo evita il falso principio "una parola e sempre vietata":

- Osservatrice/Sussurro/Frutto/Scritto/Capitolo: prescrizione e gergo sono hard veto; lode/biasimo/consolazione sono veto dove il mestiere deve restare testimone neutrale.
- Seme: giudizio e gergo sono vietati; gli attacchi imperativi sono vietati, ma non si censura alla cieca un verbo interrogativo nel mezzo di una domanda.
- Sfida: l'imperativo e parte del prodotto, quindi prescrizione ammessa; gergo e verdetti sulla persona restano vietati.
- OCR: nessun filtro linguistico: trascrivere non significa riscrivere.

Inoltre la base pubblicata puo essere recuperata dalla cache PWA anche offline. Il timbro `per_versione` resta il confine: una base vecchia non entra mai in una sessione nuova.


## Lab 23 — service-worker handoff

A physical Lab 22 diagnostic showed that the new HTML could start while the previous worker still controlled the first static fetch. The generation contract correctly rejected the mismatched `base-it.json`, but the session then stayed on the embedded base. Lab 23 keeps the rejection (coherence first) and adds a forced re-read after `controllerchange`, when the current worker is actually in control.


## Lab 24 — il caso Sussurro

L'archivio reale ha mostrato il limite piu chiaramente di qualunque corpus: una voce puo essere grammaticalmente corretta ma parlare la lingua del laboratorio invece della lingua della persona.

Da Lab 24 il Sussurro:

- riceve `quasi vuota` invece del vecchio classificatore `rara`;
- non viene piu invitato a "nominare il pattern";
- ha nel gergo controllato `pattern`, `trend`, `plateau`, `giornata rara`, `settimana rara`, `giorni rari`, `seme piantato`;
- prova una traduzione locale solo per equivalenze sicure e univoche, poi applica comunque il veto;
- separa il titolo scritto dalla persona dalla prosa scelta da Sentiero prima di giudicare gergo/prescrizione.

Questo e il principio da mantenere: **i dati interni possono avere nomi tecnici; la voce esterna no**.
