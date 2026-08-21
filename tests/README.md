# Tests

Authoritative checks for the current LAB milestone:

- `static_checks.py`
- `static_audit.py --require-assets`
- `asset_contract.py`
- `adapter.test.js`
- `contracts.test.js`
- `peso_contract.js`
- `export_secret_contract.js`

`migrate_gemini.py` and `migrate_support.py` are retained as **historical LAB 1 bootstrap scripts** showing how the original v271.1 upload was transformed. They are not the authoritative build system for LAB 2; LAB 2 additionally restores user-supplied baseline assets, retags the Italian language package to the LAB generation, and hardens the export/import secret contract. Review the committed LAB files and manifest as the source of truth.
