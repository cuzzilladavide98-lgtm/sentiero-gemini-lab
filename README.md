# Sentiero Gemini Lab — test suite

Run from the LAB root:

```bash
python tests/static_audit.py --require-assets
python tests/static_checks.py
node tests/adapter.test.js
node tests/contracts.test.js
node tests/export_secret_contract.js
node tests/peso_contract.js
node tests/ocr_contract.js
node tests/enso_auto_contract.js
node tests/mic_ux_contract.js
python tests/lcd_scope_contract.py
python tests/lcd_visual_delta_contract.py
node tests/lcd_subtractive_contract.js
node tests/persistence_contract.js
python tests/asset_contract.py
```

The suite checks the original-baseline hashes when mounted, Anthropic/local-ML eradication, Gemini adapter/contracts, secret/export isolation, `peso`, OCR data flow, automatic monthly ensō archive, PWA assets/cache isolation, the tap-only reusable microphone input contract, and the explicit LCD/OLED style boundary, a measurable LCD visual delta, subtractive anti-emission rules, and transactional persistence/rollback.

Physical iPhone tests are still required for Web Speech/Safari behavior, Home Screen PWA lifecycle, camera permissions/OCR image quality, and the time-gated Stanza.

### Lab 8 additions

- `api_profiles_contract.js`: Max/Balanced/Fast are behaviorally distinct; OCR media resolution and safe diagnostics metadata are present.
- `ocr_contract.js`: profile-specific preprocessing plus text-before-image and Gemini 3 media resolution.
- `lcd_subtractive_contract.js`: microphone halo, satellite trails and decorative reveal sparks are removed only inside LCD lane.

Lab 9 aggiunge `background_ocr_contract.js`, `lcd_smooth_contract.js` e `read_only_voice_bench_contract.js`: verificano rispettivamente l'OCR Max asincrono con delete, la cadenza LCD ~24 fps e il banco Osservatrice/Frutto senza mutazioni di prodotto.
