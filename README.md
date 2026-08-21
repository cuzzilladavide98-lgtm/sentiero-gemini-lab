# Tests

Authoritative checks for the current LAB milestone:

- `static_checks.py`
- `static_audit.py --require-assets`
- `asset_contract.py`
- `adapter.test.js`
- `contracts.test.js`
- `peso_contract.js`
- `export_secret_contract.js`
- `mic_ux_contract.js`
- `enso_auto_contract.js`
- `ocr_contract.js`

`migrate_gemini.py` and `migrate_support.py` are retained as **historical LAB 1 bootstrap scripts** showing how the original v271.1 upload was transformed. They are not the authoritative build system for LAB 3. LAB 2 restored the user-supplied baseline assets and hardened the export/import secret contract. LAB 3 introduced tap-first microphone interaction and the bottom-bar-safe toast contract. LAB 4 makes stop depend on the real recording state, adds an explicit FERMA fallback, and restores automatic no-button ensō preservation through the monthly chapter archive.

Review the committed LAB files, current manifest and test report as the source of truth.
