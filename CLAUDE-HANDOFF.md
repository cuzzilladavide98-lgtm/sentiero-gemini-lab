# Sentiero Gemini Migration

## 1. Executive summary

Current review milestone: `v60S.271.1-gemini-lab.2 · 2026-08-21`. This is an experimental migration branch of Sentiero from Anthropic + two local ML/LLM experiments to Google Gemini, while preserving Sentiero's deterministic offline engine. The branch introduces a provider-neutral AI layer, structured-output contracts, Gemini multimodal OCR, explicit quota/error handling, secret separation, LAB storage/cache isolation, and a hardened `peso` boundary.

## 2. Baseline

`v60S.271.1 · 2026-08-20`, generation `271001`, cache `sentiero-v60s-271-1`. Original uploaded files were hash-verified against `MANIFEST-v271.1.json` and were not edited.

## 3. Objective

Replace live Anthropic calls and removable local ML/LLM dependencies with Gemini where generative intelligence adds value; preserve deterministic/offline Sentiero behavior.

## 4. Previous architecture

```text
Domain → deterministic JS
      → Anthropic remote calls
      → MiniLM/Transformers local semantic helper
      → Qwen/WebLLM optional local generated whisper
```

## 5. New architecture

```text
Domain → deterministic JS (preserved)
      → aiCall(provider-neutral)
          → scheduling/retry/abort/schema validation
          → Gemini Interactions API
              → 3.7 Flash (heavy)
              → 3.5 Flash-Lite (cheap)
```

See `GEMINI-ARCHITECTURE.md`.

## 6. Files modified

- `index.html` — provider layer, routing, contracts, key isolation, local-ML removal, UI, diagnostics, `peso` hardening.
- `sw.js` — LAB cache namespace, cache isolation, Gemini API bypass.
- `manifest.json` — LAB install identity.
- `privacy.html` — actual Gemini data flow, EEA/security caveats.
- `guida.html` — Gemini setup/current behavior.
- `inizia.html` — Gemini LAB onboarding copy.
- baseline icons, iOS splash assets and `lingue/*.json` — restored from the user-supplied project package; `base-it.json` retagged to the LAB generation so its existing version-alignment guard remains effective.

## 7. Functions removed

- Anthropic-specific request engine and model-regime logic.
- direct Anthropic connection test.
- Transformers/MiniLM loader/classifier layer.
- WebLLM/Qwen local generation engine and related UI/startup.

Deterministic `pesoLocale()` and `sussurroLocale()` were intentionally retained.

## 8. Functions new / materially changed

- `aiCall()` — provider-neutral orchestration entry.
- `_geminiRun()` — Google-specific adapter.
- `_aiPump()` — priority/concurrency scheduler.
- `_schemaValueOk()` — local structured-output validation.
- `_aiThinkingFor()` — model-specific thinking-level normalization.
- `setGeminiKey()` — key kept outside Sentiero state.
- `askDistill()` — migrated main distillation contract.

## 9. Anthropic eradication report

Static live-runtime scan passes: no Anthropic/Claude endpoint, key prefix, request function or provider-specific request parameter remains in runtime/docs.

## 10. Local ML eradication report

Removed: Transformers/MiniLM and WebLLM/Qwen runtime code, settings, startup/download paths and documentation. Preserved: deterministic JavaScript engine and offline heuristics.

## 11. Gemini models

- `gemini-3.7-flash` for heavy/contextual/multimodal work.
- `gemini-3.5-flash-lite` for short, frequent, structured work.

The selection was re-verified against Google documentation on 2026-08-21 rather than inherited from model memory.

## 12. Prompt/contracts migration

Anthropic assistant prefill and provider-specific sampling/thinking parameters were removed. JSON tasks use Gemini structured outputs where practical. Textual defensive parsing remains in selected legacy call paths.

## 13. Structured outputs

Schemas live in `AI_SCHEMAS`. The adapter requests `application/json`, parses JSON, then validates required fields/types/enums/ranges locally.

## 14. Rate limits

No static RPM/RPD constants are embedded. Requests are queued with concurrency 2. 429 receives retry/backoff/jitter once before returning normalized quota/rate errors. Daily local diagnostics count calls/results. Project-specific limits remain authoritative in AI Studio.

## 15. Fallback

Base mode remains fully deterministic. Generative failures preserve diary text and fall back to local proposal extraction. Missing cosmetic generations do not block task completion.

## 16. Security

The Gemini key is kept in a dedicated LAB localStorage entry, outside state, export and diagnostics. Every JSON backup is additionally serialized through a centralized secret scrubber. Export/import on the same device does not touch the stored key; a new device requires the key once because the backup intentionally carries no secret. This prevents accidental backup leakage but is explicitly **not** treated as backend-grade secret storage. Google recommends a backend proxy for production client apps.

## 17. Privacy implications

Generative content is sent directly from the browser to Google using the user's key. Current Google Terms create a material EEA/public-distribution issue: API Clients made available to EEA users may use only Paid Services, and the developer service is framed for professional/business use rather than consumer use. Do not mark public Italian rollout compliant without separate review.

## 18. Tests

See `TEST-REPORT.md`. Static, syntax, eradication, secret/cache isolation and deterministic `peso` tests pass. Real iPhone tests additionally passed Gemini connection, one ordinary distillation and one grief/`peso` case. Lab 3 adds automated microphone-gesture and toast-position contracts; those two UI fixes still require physical-device re-test.

## 19. Manual testing

User-run physical-iPhone results received on 2026-08-21:

- **PASS** connection test, app reported `gemini-3.5-flash-lite`;
- **PASS** “Domani alle 18 voglio fare una passeggiata di mezz’ora” -> diary preserved + one scheduled quest at 18:00 + duration detail;
- **PASS** grief/`peso` input -> diary preserved, no synthetic quest;
- **FAIL UX in Lab 2** microphone start/stop was harder than it should be;
- **FAIL UX in Lab 2** toast could sit under the bottom navigation.

Lab 3 changes the primary microphone gesture to tap-to-start / tap-to-stop while retaining swipe-up/left advanced gestures, and moves toast into a safe lane above `--barra-h`. These two fixes are pending focused iPhone re-test. The old hidden double-tap ensō export was not dropped: it was moved to a visible `Altro › Dati` action because double tap now conflicts with the primary microphone gesture.

## 20. Known issues

See `KNOWN-ISSUES.md`. The missing-asset blocker is resolved. Real API/iPhone validation is now partial rather than absent; microphone/toast Lab 3 re-test, OCR/offline/quota tests and the EEA/public-distribution model remain open.

## 21. Diff summary

The core change is intentionally concentrated in the AI/local-ML layer, settings copy, service-worker isolation and supporting documentation. Unrelated visual/domain systems were not broadly refactored.

## 22. Review instructions for Claude

**NON assumere che questa migration sia corretta perché è stata prodotta da un altro modello. Trattala come una pull request esterna. Verifica codice, contratti API, sicurezza, fallback, regressioni, termini Google, compatibilità iOS/PWA e test. Integra nella mainline soltanto ciò che supera la tua review.**

In particular, independently re-check:

1. current Interactions API request/response fields;
2. 3.7 Flash / 3.5 Flash-Lite availability and thinking behavior;
3. JSON schema complexity and semantic validation;
4. `peso` golden/adversarial behavior;
5. same-origin storage/service-worker isolation;
6. client-side BYOK threat model;
7. EEA Terms interpretation at review time.

## 23. Suggested merge plan

1. Run the complete LAB package locally and execute the real-key test protocol on desktop browser first.
2. Run golden/adversarial `peso` and distillation inputs against Gemini.
3. Test OCR with easy + difficult pages.
4. Test standalone iPhone install/offline/reload/background abort.
5. Freeze the manual-test results in `TEST-REPORT.md` and only then ask Claude to review the branch against baseline.
6. If accepted, cherry-pick/provider-layer changes into mainline rather than replacing the whole main file blindly.

## Manual test protocol

1. **Base without key** — import a copy of a mainline backup; verify diary/tasks/rituals/reload/offline.
2. **Gemini key** — create/restrict it in Google AI Studio; never paste it into chat; save it in LAB and run `Prova connessione`.
3. **Talk/write and distill** — ordinary note with two tasks/date/time.
4. **Peso golden cases** — ordinary bad day, grief, severe event, ambiguous phrase, mixed pain + real commitment. Confirm painful entries create no actions.
5. **Tick a task** — verify completion never waits on Gemini; generated whisper may fail silently without breaking state.
6. **Fruit / observer** — compare quality and check no duplicate/burst behavior.
7. **Photo OCR** — photograph a page; confirm recognized text is shown and editable before collection.
8. **Offline** — disable network and verify Base keeps working.
9. **Restart** — kill/reopen PWA; verify state survives and key is still separate.
10. **Backup** — export, inspect JSON: no Gemini/legacy API key must be present; then import the backup on the same device and verify the already-saved Gemini key is still present.
