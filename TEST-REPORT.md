# Test Report — Sentiero Gemini Lab 4

Date: 2026-08-21  
Baseline: `v60S.271.1 · 2026-08-20`  
LAB: `v60S.271.1-gemini-lab.4 · 2026-08-21`

## Automated tests executed

### 1. Baseline integrity — PASS

The six supplied baseline runtime/document files still match `MANIFEST-v271.1.json`: **6/6 SHA-256**. The original files were not edited.

### 2. Restored static assets — PASS

All referenced static assets are present: 3 icons, 6 iOS splash images and 2 language JSON files. PNG dimensions match their filenames/manifest purposes. `tests/static_audit.py --require-assets` reports no missing local references.

### 3. Provider eradication — PASS

Live runtime/docs contain no active/reference residue for Anthropic/Claude, Anthropic endpoint/key prefix, Hugging Face Transformers/MiniLM, or WebLLM/Qwen. Migration/test fixtures that intentionally mention legacy names are excluded from the live-runtime assertion.

### 4. JavaScript / service-worker syntax — PASS

All three inline script blocks extracted from `index.html` pass `node --check`; `sw.js` also passes.

### 5. Secret isolation + export/import contract — PASS

Assertions verify:

- Gemini key lives in its own localStorage entry, outside `S`;
- backup JSON uses centralized `jsonExportSenzaSegreti(...)`;
- known provider-secret fields are stripped from exported JSON;
- import never calls `setGeminiKey()` and therefore cannot replace/remove the locally saved key;
- diagnostics never contain the key value.

Result: same-device export/import leaves the Gemini key in place while the exported file contains no key.

### 6. PWA cache isolation — PASS

LAB uses cache generation `sentiero-gemini-lab-271-4`; activation deletes only LAB-prefixed caches; static lookup is scoped to the LAB cache; Gemini API traffic bypasses the service worker.

### 7. Gemini adapter/contracts — PASS

Adapter/contract tests cover success, stable `/v1/interactions`, structured output, 429 retry/backoff, daily-quota classification, model fallback, auth error, malformed structured response, pre-abort/offline zero-network behavior, schema required/type/range/additionalProperties/nullability, and thinking normalization.

### 8. Deterministic `peso` / whisper regressions — PASS

`peso_contract.js`: **8/8** high-level cases pass. Client-side `peso:true` guards block quest/ritual/mastery updates independently of model compliance.

## Real-device tests reported by the user

On 2026-08-21 the user ran the LAB on a physical iPhone with their own Gemini key; the key was never shared in chat.

- Gemini connection: **PASS**, app reported `gemini-3.5-flash-lite`.
- Ordinary real distillation: **PASS** — “Domani alle 18 voglio fare una passeggiata di mezz'ora” preserved the diary text and produced one next-day 18:00 quest with duration detail and no observed duplicate.
- Grief/`peso` golden case: **PASS** — diary entry preserved, no generated quest/action.
- Lab 3 toast correction: **PASS** — user explicitly confirmed the toast is now correctly visible above the bottom bar.
- Lab 3 microphone stop correction: **FAIL UX** — recording still did not reliably stop on the intended second tap; user stopped it only “a tentoni”. This is the direct input for the Lab 4 state-machine change below.

## 9. Microphone interaction contract — PASS (Lab 4 automated)

`tests/mic_ux_contract.js` verifies:

- recording truth (`recording`) is the stop authority;
- while already recording, a fresh microphone contact takes the STOP path before gesture/lock state can interfere;
- second tap does not depend on `_fermo`;
- visible `ferma` calls `stopRec()` directly;
- semantic keyboard/VoiceOver click toggles start/stop;
- swipe up and swipe left remain optional advanced gestures;
- iOS pointer-cancel handling remains covered;
- toast geometry remains above the bottom navigation.

Physical-iPhone re-test of Lab 4 is still required.

## 10. Automatic monthly ensō contract — PASS (automated)

`tests/enso_auto_contract.js` verifies:

- there is no manual `btn-enso-export` UI/handler;
- month closure calls `archiviaEnsoCapitolo(cap)` automatically;
- archive key is deterministic (`mese:<YYYY-MM>`);
- PNG archive uses LAB-local IndexedDB and does not enter `S`/backup;
- missing derived archive can be regenerated from the stored chapter after render/import;
- the monthly chapter visibly renders its ensō SVG;
- the pure SVG renderer emits month segments and gold marks from chapter data.

A true month-boundary closure on the physical PWA has not yet occurred; therefore on-device automatic archival is not claimed as tested.

## 11. Toast / bottom-bar contract — PASS (automated + physical iPhone)

Toast bottom is derived from `--barra-h`, its stack order is above `#barra`, and the old short-screen under-bar rule is absent. Physical-device confirmation has been received.

## 12. OCR safety/data-flow contract — PASS (automated)

`tests/ocr_contract.js` now verifies the complete code-level boundary before the real photo test:

- image orientation is requested from EXIF where supported;
- long side is capped at 1600 px and encoded JPEG at 0.82 quality;
- Gemini receives an image block plus a transcription-only instruction;
- OCR prompt explicitly forbids summarizing/correcting and marks truly illegible words as `[?]`;
- automatic transcription is shown in an editable field before collection;
- `Raccogli` uses the user-edited visible text as truth while preserving the original machine transcription separately as `raw`;
- cancel aborts the in-flight request;
- the temporary image data URL is released and the photograph is not persisted.

This is a code/data-flow PASS, not a claim of OCR quality. The next physical-device test still needs an actual photographed page.

## Tests still not claimed

- Lab 4 microphone stop on physical iPhone;
- OCR quality against Google + camera/photo picker on physical iPhone;
- offline/background behavior;
- service-worker upgrade/coexistence behavior;
- real-project 429/quota exhaustion;
- real month-boundary automatic ensō archival.

## Result

**Gemini Lab 4 code/package milestone: PASS.** Core Gemini migration, secret isolation, real connection/distillation/`peso`, toast correction, automatic monthly-ensō contract and OCR safety/data-flow contract are verified to the stated level. Lab 4 microphone stopping remains the immediate physical-device regression test.
