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

`migrate_gemini.py` and `migrate_support.py` are retained as **historical LAB 1 bootstrap scripts** showing how the original v271.1 upload was transformed. They are not the authoritative build system for LAB 3. LAB 2 restored the user-supplied baseline assets and hardened the export/import secret contract. LAB 3 adds the tap-first microphone interaction state machine and the bottom-bar-safe toast contract.

Review the committed LAB files, current manifest and test report as the source of truth.
