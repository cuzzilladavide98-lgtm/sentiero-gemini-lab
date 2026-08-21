# Test Report — Sentiero Gemini Lab 2

Date: 2026-08-21
Baseline: `v60S.271.1 · 2026-08-20`
LAB: `v60S.271.1-gemini-lab.2 · 2026-08-21`

## Automated tests executed

### 1. Baseline integrity — PASS

The six supplied baseline runtime/document files still match `MANIFEST-v271.1.json`: **6/6 SHA-256**. The original files were not edited.

### 2. Restored static assets — PASS

The user-supplied package restored all referenced static assets: 3 icons, 6 iOS splash images and 2 language JSON files. PNG dimensions match their filenames/manifest purposes. The root `base-it.json` and `en.json` supplied by the user matched the baseline manifest hashes before `base-it.json` was retagged for the LAB build. `tests/static_audit.py --require-assets` reports no missing local references.

### 3. Provider eradication — PASS

Live runtime/docs contain no active/reference residue for Anthropic/Claude, Anthropic endpoint/key prefix, Hugging Face Transformers/MiniLM, or WebLLM/Qwen. Migration scripts are excluded because they intentionally contain old source-match strings.

### 4. JavaScript / service-worker syntax — PASS

Three inline script blocks extracted from `index.html` pass `node --check`; `sw.js` also passes.

### 5. Secret isolation + export/import contract — PASS

Assertions verify:

- Gemini key lives in its own localStorage entry, outside `S`;
- backup JSON uses centralized `jsonExportSenzaSegreti(...)`;
- legacy/future top-level or nested fields named `apiKey`, `geminiKey`, `anthropicKey`, `aiKey` or `providerKey` are removed from exported JSON;
- ordinary data and token-count fields are preserved;
- the import handler never calls `setGeminiKey()` and therefore does not replace/remove the locally saved key;
- diagnostics never include the key value.

Result: **export/import on the same device leaves the Gemini key in place while the exported file contains no key.** A new device still requires the key once, because transporting it in the backup would defeat the safety boundary.

### 6. PWA cache isolation — PASS

LAB uses cache generation `sentiero-gemini-lab-271-2`; activation deletes only LAB-prefixed caches; static lookup is scoped to the LAB cache; Gemini API traffic bypasses the service worker.

### 7. Gemini adapter/contracts — PASS

Automated adapter/contract tests cover success, stable `/v1/interactions`, structured output, 429 retry/backoff, daily-quota classification, model fallback, auth error, malformed structured response, pre-abort/offline zero-network behavior, schema required/type/range/additionalProperties/nullability, and thinking normalization.

### 8. Deterministic `peso` / whisper regressions — PASS

`peso_contract.js`: **8/8** high-level cases pass. Adapter regression fixtures add 11 `pesoLocale` cases and 7 local-whisper gate cases. Client-side `peso:true` guards still block quest/ritual/mastery updates independently of model compliance.

## Tests not claimed

No real Gemini key or physical iPhone was used here. This report therefore does **not** claim successful real API calls, OCR against Google, Safari standalone installation, microphone/camera permission behavior, or real-project 429/quota exhaustion.

## Result

**Gemini Lab 2 static/package milestone: PASS.** The previous missing-asset blocker is resolved. The branch is ready for user-run real-key + iPhone tests, while EEA/public-distribution and client-side-BYOK constraints remain open.
