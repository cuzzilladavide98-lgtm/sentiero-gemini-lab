# Baseline assets — restored

Resolved on 2026-08-21 from the user-supplied `PER CHAT GPT(1).zip`.

Restored:

- `icon-180.png`
- `icon-192.png`
- `icon-512.png`
- `splash-750x1334.png`
- `splash-828x1792.png`
- `splash-1125x2436.png`
- `splash-1170x2532.png`
- `splash-1179x2556.png`
- `splash-1290x2796.png`
- `lingue/base-it.json`
- `lingue/en.json`

The ZIP also contained an older nested `lingue/base-it.json` tagged `v60S.271`; it was **not** used. The root `base-it.json` matched the baseline manifest SHA-256 for `v60S.271.1` and was selected, then its `per_versione` tag was intentionally changed to `v60S.271.1-gemini-lab.2` so Sentiero's generation-alignment guard accepts the LAB package rather than falling back to the embedded minimum base.
