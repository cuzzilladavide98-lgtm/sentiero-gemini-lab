# Known Issues — Gemini Lab 3

## RESOLVED — Baseline static assets

The user supplied the missing project assets on 2026-08-21. Gemini Lab 2 now contains the three icons, six iOS splash images and both language packages. Image dimensions were verified and the supplied root `base-it.json` / `en.json` matched the baseline manifest hashes before the LAB language-version tag was applied. `tests/static_audit.py --require-assets` now passes.

## BLOCKER — EEA public distribution model

Google's Gemini API Additional Terms currently state that API Clients made available to users in the EEA, Switzerland or UK may use only Paid Services, and describe AI Studio/Gemini API developer use as professional/business rather than consumer use. This LAB does not claim that a publicly distributed Italian consumer PWA using per-user unpaid quota is compliant.

## HIGH — Client-side BYOK threat model

The key is separated from Sentiero state and is never exported/logged, but it still lives in browser storage. Any successful same-origin script/XSS or a person with sufficient device/browser access can potentially obtain it. Google's production guidance recommends a backend proxy.

## HIGH — Real API behavior partially verified

Physical-iPhone tests with the user’s own key have now passed for connection, one ordinary structured distillation and one high-risk grief/`peso` case. Still pending:

- broader `peso` golden/adversarial set against Gemini;
- observer/fruit/whisper quality;
- OCR image request;
- 429/quota behavior from an actual project.

## HIGH — iPhone/PWA partially verified

The user has executed the LAB on a physical iPhone and completed real Gemini calls. Lab 2 exposed two concrete UI defects: microphone start/stop friction and toast overlap with the bottom bar. Lab 3 fixes both but they remain **pending re-test on the physical device**.

Still pending or not fully verified:

- Lab 3 microphone tap-to-start / tap-to-stop on iPhone;
- Lab 3 toast lane above bottom navigation on short screen;
- camera/photo picker + OCR;
- offline reload;
- service-worker upgrade/coexistence behavior;
- abort while backgrounding the PWA.

## MEDIUM — Free-tier limits are not hardcoded

Google applies rate limits per project/tier and exposes current limits in AI Studio. LAB deliberately handles 429/quota generically instead of embedding numbers that can change.
