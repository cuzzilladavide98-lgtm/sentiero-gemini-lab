from pathlib import Path
import json,re
ROOT=Path('/mnt/data/SENTIERO_GEMINI_LAB')

def once(s,old,new,label):
    c=s.count(old)
    if c!=1: raise AssertionError(f'{label}: expected 1 got {c}')
    return s.replace(old,new,1)

# --- service worker: origin-safe LAB cache + Gemini bypass ------------------
p=ROOT/'sw.js'; s=p.read_text(encoding='utf-8')
s=once(s,"const CACHE = 'sentiero-v60s-271-1';",
"const CACHE = 'sentiero-gemini-lab-271-1';\nconst LAB_CACHE_PREFIX = 'sentiero-gemini-lab-';",'sw cache')
s=once(s,"caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))",
"caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(LAB_CACHE_PREFIX) && k !== CACHE).map(k => caches.delete(k))))",'sw cleanup')
s=once(s,"  const url = e.request.url;\n  if (url.includes('api.anthropic.com')) return; // l'IA va sempre in rete",
"  const url = e.request.url;\n  try {\n    const u = new URL(url);\n    if (u.hostname === 'generativelanguage.googleapis.com') return; // l'IA non entra mai nella cache PWA\n  } catch (_) {}",'sw provider bypass')
# Cache reads are scoped to the LAB cache so another PWA on the same origin can never satisfy them.
s=s.replace("fetch(e.request).then(res => {\n        const copy = res.clone();\n        caches.open(CACHE).then(c => c.put(e.request, copy));\n        return res;\n      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))",
"fetch(e.request).then(res => {\n        const copy = res.clone();\n        caches.open(CACHE).then(c => c.put(e.request, copy));\n        return res;\n      }).catch(() => caches.open(CACHE).then(c => c.match(e.request).then(r => r || c.match('./index.html'))))")
s=s.replace("    caches.match(e.request).then(cached => {",
            "    caches.open(CACHE).then(c => c.match(e.request)).then(cached => {")
s=s.replace('(sentiero-v60s-270-1 -> 271001)', '(sentiero-gemini-lab-271-1 -> 271001)')
p.write_text(s,encoding='utf-8')

# --- manifest: visually distinguish the install -----------------------------
p=ROOT/'manifest.json'; m=json.loads(p.read_text(encoding='utf-8'))
m['name']='Sentiero — Gemini Lab'; m['short_name']='Sentiero Lab'
m['description']='Branch sperimentale di Sentiero: motore locale preservato, funzioni generative tramite Google Gemini BYOK.'
p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

# --- privacy ----------------------------------------------------------------
p=ROOT/'privacy.html'; s=p.read_text(encoding='utf-8')
start=s.index('  <h2>Se usi la versione Generativa</h2>')
end=s.index('  <h2>La foto di una pagina</h2>',start)
new='''  <h2>Se usi la versione Generativa — Gemini Lab</h2>
  <p>La seconda marcia si accende <strong>solo</strong> se incolli nelle
  impostazioni una chiave Gemini che hai creato tu nel tuo progetto Google.
  Quando una funzione generativa serve davvero, Sentiero invia direttamente a
  <strong>generativelanguage.googleapis.com</strong> soltanto il contenuto
  necessario a quella funzione e riceve la risposta. Non c'è un server di
  Sentiero nel mezzo.</p>
  <ul>
    <li>La chiave non è precompilata e non viene mai chiesta in chat: la inserisci tu nell'app.</li>
    <li>La chiave è conservata separatamente dallo stato del diario sul dispositivo. Non entra nei backup, negli export o nel registro diagnostico.</li>
    <li>Resta comunque una chiave in un'app client-side: non ha la protezione di un backend. Chi controlla il dispositivo o riesce a eseguire codice nella stessa pagina potrebbe leggerla. Google raccomanda un proxy server per le app client-side di produzione.</li>
    <li>Se togli la chiave, le chiamate Gemini smettono. <strong>La modalità Base continua a funzionare</strong> con il motore deterministico locale.</li>
    <li>Questa è una build di laboratorio. I termini Google in vigore dal 23 marzo 2026 prevedono condizioni specifiche nello SEE: quando un API Client viene reso disponibile agli utenti nello SEE, Google richiede l'uso di Paid Services. Per questo il fatto che alcuni modelli mostrino una quota gratuita non equivale, da solo, al via libera per distribuire pubblicamente questa branch in Italia.</li>
  </ul>
  <p class="nota">Riferimenti Google:
  <a href="https://ai.google.dev/gemini-api/terms" rel="noopener">Gemini API Terms</a> ·
  <a href="https://ai.google.dev/gemini-api/docs/api-key" rel="noopener">sicurezza delle chiavi API</a> ·
  <a href="https://ai.google.dev/gemini-api/docs/pricing" rel="noopener">prezzi e Free Tier</a>.</p>

'''
s=s[:start]+new+s[end:]
s=s.replace('<strong>api.anthropic.com</strong> per essere','<strong>Google Gemini API</strong> per essere')
s=s.replace('nessun server mio, nessuno che non sia Anthropic.','nessun server mio: per quella funzione la richiesta va direttamente a Google Gemini API.')
# English generative summary
estart=s.index('  <h2>If you use the Generative version</h2>')
eend=s.index('  <h2>How long, and your rights</h2>',estart)
enew='''  <h2>If you use the Generative version — Gemini Lab</h2>
  <p>It turns on <strong>only</strong> if you paste a Gemini API key created in
  your own Google project. When a generative feature is needed, the content
  required for that feature is sent directly to the Google Gemini API; Sentiero
  has no backend in the middle. The key is stored separately from diary state
  and is excluded from backups, exports and diagnostics. It is still a secret
  kept in a client-side app, not protected like a backend secret. Remove it and
  Gemini calls stop; the deterministic Base mode keeps working. This is an
  experimental LAB build: Google's current terms impose specific Paid Services
  requirements when API Clients are made available to users in the EEA.</p>

'''
s=s[:estart]+enew+s[eend:]
s=s.replace('Last updated: 10 August 2026','Last updated: 21 August 2026')
s=s.replace('Ultimo aggiornamento: 10 agosto 2026','Ultimo aggiornamento: 21 agosto 2026')
p.write_text(s,encoding='utf-8')

# --- guide ------------------------------------------------------------------
p=ROOT/'guida.html'; s=p.read_text(encoding='utf-8')
s=s.replace('    <li><strong>La domanda della sera</strong> è scritta sui tuoi ultimi giorni,\n    invece che scelta fra quelle pronte.</li>\n','')
s=s.replace('''  <h3>Quanto costa, e come si mette</h3>
  <p class="calmo">Il consumo lo paghi tu, direttamente ad Anthropic, con un tuo
  account. La chiave resta sul tuo telefono e nessun altro la vede. Si toglie
  quando vuoi e non perdi niente di quello che hai scritto.</p>
  <ul>
    <li>Tre puntini <span class="tasto">•••</span> → <strong>La versione Generativa</strong>.</li>
    <li>Incolla la chiave (comincia per <em>sk-ant-</em>).</li>
    <li><span class="tasto">Salva chiave</span>, poi <span class="tasto">Prova connessione</span>.</li>
  </ul>
  <p class="calmo">In fondo alle impostazioni c’è scritto quale delle due stai
  usando: <em>Sentiero</em> oppure <em>Sentiero — versione Generativa</em>.</p>''',
'''  <h3>Come si mette</h3>
  <p class="calmo">Crei una chiave Gemini nel tuo progetto Google e la incolli
  soltanto dentro Sentiero. Non mandarla a nessuno e non incollarla in chat.
  La chiave non entra nel backup. Questa branch è un laboratorio: prima di una
  distribuzione pubblica nello SEE vanno riesaminati i termini Google applicabili.</p>
  <ul>
    <li>Tre puntini <span class="tasto">•••</span> → <strong>La versione Generativa</strong>.</li>
    <li>Incolla la tua <strong>chiave Gemini</strong>.</li>
    <li><span class="tasto">Salva chiave</span>, poi <span class="tasto">Prova connessione</span>.</li>
  </ul>
  <p class="calmo">In fondo alle impostazioni leggi <em>Sentiero — Gemini Lab</em>
  oppure <em>Sentiero — Gemini Lab · Generativa</em>.</p>''')
p.write_text(s,encoding='utf-8')

# --- getting started ---------------------------------------------------------
p=ROOT/'inizia.html'; s=p.read_text(encoding='utf-8')
s=s.replace('''  <p class="calmo">C'è una seconda marcia, e si chiama <em>Sentiero &mdash; versione
  Generativa</em>. Con una chiave di Anthropic incollata nelle impostazioni, le
  cose da fare nascono da sole mentre parli, con il giorno e l'ora; la domanda
  della sera te la scrive un modello sui tuoi ultimi giorni; al mattino trovi una
  lettura più larga.</p>''',
'''  <p class="calmo">C'è una seconda marcia, e in questa branch si chiama
  <em>Sentiero &mdash; Gemini Lab · Generativa</em>. Con una chiave Gemini incollata
  nelle impostazioni, le cose da fare possono nascere dal parlato con giorno e
  ora; le voci generative usano Gemini e una foto di pagina può essere trascritta
  prima che tu corregga e salvi il testo.</p>''')
s=s.replace('''  <p class="calmo">Il consumo lo paghi tu, direttamente ad Anthropic: noi non
  vediamo la chiave e non ci passa in mezzo niente. Ed è una scelta, non un
  seguito obbligato: <strong>senza chiave l'app si chiama Sentiero e funziona per
  intero.</strong></p>''',
'''  <p class="calmo">La chiave appartiene al tuo progetto Google e le chiamate
  vanno direttamente a Gemini, senza un server di Sentiero nel mezzo. Non
  condividere la chiave: in questa PWA resta comunque un segreto client-side.
  <strong>Senza chiave la modalità Base continua a funzionare.</strong> Questa è
  una branch di laboratorio; la futura pubblicazione nello SEE richiede una
  verifica separata dei termini Google.</p>''')
p.write_text(s,encoding='utf-8')

print('support files migrated')
