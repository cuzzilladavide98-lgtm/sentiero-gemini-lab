# Known Issues — Gemini Lab 5

## RESOLVED — Baseline static assets

The user supplied the missing project assets on 2026-08-21. The LAB contains the three icons, six iOS splash images and both language packages. Image dimensions were verified and the supplied root `base-it.json` / `en.json` matched the baseline manifest hashes before the LAB language-version tag was applied. `tests/static_audit.py --require-assets` passes.

## BLOCKER — EEA public distribution model

Google's Gemini API Additional Terms currently state that API Clients made available to users in the EEA, Switzerland or UK may use only Paid Services, and describe AI Studio/Gemini API developer use as professional/business rather than consumer use. This LAB does not claim that a publicly distributed Italian consumer PWA using per-user unpaid quota is compliant.

## HIGH — Client-side BYOK threat model

The key is separated from Sentiero state and is never exported/logged, but it still lives in browser storage. Any successful same-origin script/XSS or a person with sufficient device/browser access can potentially obtain it. Google's production guidance recommends a backend proxy.

## HIGH — Real API behavior partially verified

Physical-iPhone tests with the user's own key have passed for connection, one ordinary structured distillation and one high-risk grief/`peso` case. Still pending:

- broader `peso` golden/adversarial set against Gemini;
- observer/fruit/whisper quality;
- OCR image request;
- 429/quota behavior from an actual project.

## HIGH — iPhone microphone: Lab 5 input rewrite awaits one physical re-test

Real-device Lab 4 evidence showed that SpeechRecognition itself opens, but the gesture layer made STOP/discard/reuse unreliable. Lab 5 removes microphone swipe/hold/pointer semantics entirely. The microphone is now a semantic button: first tap starts, second tap stops; `ferma` is an explicit direct STOP fallback; Butta/Tieni handle the post-recording decision. Each start creates a fresh recognizer and stop detaches the old recognizer immediately.

Automated contract tests pass. The issue remains HIGH until the physical iPhone completes **two consecutive recordings** with normal taps.

## RESOLVED — Redundant settings shortcuts

The persistent bottom `Altro` destination is now the only normal user-facing entrance to settings. The duplicate world/top-right and Diary settings shortcuts were removed. Internal programmatic navigation to settings is intentionally preserved for guided flows.

## RESOLVED / GUARDED — OLED vs LCD theme boundary

OLED/classico remains the base CSS. LCD/carta remains a `body.theme-carta` overlay. A dedicated LCD-only override lane plus `lcd_scope_contract.py` protects future LCD refinements from leaking into OLED.

## RESOLVED — Toast under bottom navigation

Lab 3 moved toast placement above `--barra-h` and raised its stack order. The user subsequently confirmed on the physical iPhone that **the toast is correct**. This regression is closed.

## MEDIUM — Automatic monthly ensō archive: code-level PASS, month-boundary device test pending

The manual Data-section ensō-export button has been removed. When a monthly chapter closes, the LAB now:

1. derives the month ensō from the same stored chapter/pietre data;
2. renders it in the monthly chapter itself;
3. silently stores a PNG representation in LAB-local IndexedDB under a deterministic month key;
4. regenerates the derived archive opportunistically after import/render if it is missing.

The image is derived data and does not enter Sentiero state or backup JSON. Browser security prevents a PWA from silently writing arbitrary files into Photos/Files without a user gesture, so “automatic” is implemented as a true in-app archive rather than a hidden download. Contract tests pass; a real first-of-month closure has not yet been observed on-device.

## HIGH — Remaining iPhone/PWA validation

Still pending or not fully verified:

- Lab 5 tap-stop + immediate second-recording behavior;
- camera/photo picker + OCR;
- offline reload;
- service-worker upgrade/coexistence behavior;
- abort while backgrounding the PWA.

## MEDIUM — Free-tier limits are not hardcoded

Google applies rate limits per project/tier and exposes current limits in AI Studio. LAB deliberately handles 429/quota generically instead of embedding numbers that can change.
