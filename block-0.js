
/* v231 - IL TEMA SI METTE PRIMA DI TUTTO IL RESTO.
   Prima l'aspetto scelto veniva rimesso da applyTheme(), che pero si raggiunge
   solo passando per renderSettings(), cioe in fondo al giro di disegno di tutta
   l'app. Due guai, tutti e due silenziosi:
   1) a ogni apertura c'era un lampo del tema sbagliato - su un LCD, chi ha
      scelto la Carta si prendeva in faccia mezzo secondo di schermo scuro;
   2) renderSettings gira dentro un try/catch che ingoia gli errori: se si fosse
      rotta una riga qualsiasi prima del punto in cui chiama applyTheme, il tema
      non sarebbe stato messo, senza errori e senza spiegazioni.
   Qui si legge la memoria e si veste il body subito, prima che venga dipinto
   qualcosa. E' l'unico pezzo di codice che tocca localStorage fuori dal giro
   normale, ed e apposta. */
(function(){ try{
  var raw = localStorage.getItem('sentiero-gemini-lab-v1'); if(!raw) return;
  var t = (JSON.parse(raw).settings||{}).uiTheme;
  /* i nomi si scrivono per intero e non si compongono con un '+': il lint dei
     muri cerca le classi che il codice mette e che nessuna regola veste, e
     una classe costruita a pezzi la vede come '.theme-', che non esiste. */
  if(t === 'carta') document.body.classList.add('theme-carta','ink-mondo','ink-giardino');
}catch(_){} })();
