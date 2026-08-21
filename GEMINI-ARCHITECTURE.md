# Sentiero Gemini Lab — Architecture

Current LAB build: `v60S.271.1-gemini-lab.2 · 2026-08-21`.

## Baseline

`v60S.271.1` used three different intelligence paths:

```text
Sentiero domain
├─ deterministic JS engine (offline, authoritative fallbacks)
├─ Anthropic API (remote generative functions)
├─ MiniLM / Transformers (local semantic weight helper)
└─ Qwen / WebLLM (optional local generated whisper)
```

## LAB target

```text
Sentiero domain
├─ deterministic JS engine (preserved)
│  ├─ local extraction / proposals
│  ├─ pesoLocale
│  ├─ local observer logic
│  └─ sussurroLocale
│
└─ AI orchestration
   └─ aiCall({ task, system, user, schema, reasoning, maxOutputTokens,
              timeout, signal, priority })
      ├─ priority queue / concurrency 2
      ├─ timeout + AbortController
      ├─ retry / exponential backoff / jitter
      ├─ normalized errors
      ├─ structured-output validation
      ├─ diagnostics without secrets
      └─ Gemini adapter
         ├─ heavy: gemini-3.7-flash
         └─ cheap: gemini-3.5-flash-lite
```

Only the adapter knows Google's endpoint, headers, response timeline and model-specific thinking constraints.

## Routing

| Task family | Balanced first model | Reason |
|---|---|---|
| Distillation | Gemini 3.7 Flash | domain-critical extraction + `peso` |
| Observer | Gemini 3.7 Flash | long temporal context |
| Fruit | Gemini 3.7 Flash | synthesis quality |
| OCR | Gemini 3.7 Flash | multimodal accuracy |
| Period distillation | Gemini 3.7 Flash | long synthesis |
| Whisper / challenge / seed / chapter / desire helpers | Gemini 3.5 Flash-Lite | short, frequent, bounded outputs |

`Massimo` starts 3.7 Flash for all tasks. `Veloce` starts Flash-Lite and keeps 3.7 as fallback.

## Structured outputs

Structured JSON contracts are declared in `AI_SCHEMAS`. The adapter asks Gemini for `application/json`, parses it, and validates required fields/types/ranges locally before the domain sees it. Prompt-only JSON prefilling was removed.

## Secret/export boundary

```text
Gemini key
└─ dedicated localStorage key (outside Sentiero state)

Sentiero state S
└─ backup/export
   └─ jsonExportSenzaSegreti(...)
      └─ JSON file with no provider key
```

Export and import on the same device do not touch the dedicated Gemini-key entry. Import also ignores any provider-key fields carried by old backup JSON. On a new device the key must be entered once because the backup deliberately transports no secret.

## `peso` boundary

`peso` is not trusted merely because Gemini returns it. The domain applies an independent guard:

```text
peso:true
→ save diary text with weight marker
→ no new/updated action from that response
→ no recurring task creation
→ no mastery / attrition / reading update from that response
```

Base mode keeps the deterministic `pesoLocale()` safety net.

## Key / state boundary

```text
localStorage sentiero-gemini-lab-v1
→ diary/state/settings (exportable)

localStorage sentiero-gemini-lab-gemini-key
→ Gemini secret only (never copied into state/export/diagnostics)
```

This separation prevents an export from accidentally carrying the key. It does **not** make a browser-stored key equivalent to a server-side secret.

## PWA boundary

The LAB uses `sentiero-gemini-lab-*` storage/cache namespaces. The service worker deletes only LAB caches, reads only its named LAB cache, and bypasses `generativelanguage.googleapis.com` entirely.


## Voice interaction boundary

The speech-recognition engine is not part of Gemini and remains a browser/device capability. Lab 3 changes only its interaction state machine:

```text
Tap #1 -> start + hands-free recording
Tap #2 -> stop -> existing review/collect flow

Optional retained gestures:
hold/release -> stop
swipe up -> keep open
swipe left -> discard + undo
```

The gesture-end decision is centralized in pure `esitoFineGestoVoce(...)` so touch semantics can be regression-tested without microphone hardware.

Toast placement uses the PWA navigation geometry (`--barra-h`) as an invariant; notification UI must render above the fixed bottom bar, including short iPhone layouts.
