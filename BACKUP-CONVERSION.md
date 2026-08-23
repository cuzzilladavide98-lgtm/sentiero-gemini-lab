# Backup conversion — real-history import for Lab 24

The real backup supplied on 2026-08-23 was converted outside the repository into `sentiero-backup-2026-08-23-gemini-lab24.json`.

## Preserved exactly

All story/product state sections were preserved exactly, including quests, diary, scheduled items, observer notes, Sussurro history (`obsLines`), Frutti, Capitoli, Semi, quest log, Desiderio/Desideri, checks/streak, patti, and unlock state.

Reference counts before/after conversion: 10 quests; 172 diary entries; 15 scheduled items; 50 observer notes; 12 Sussurri; 25 Frutti; 2 Capitoli; 3 Semi; 80 quest-log rows; 1 closed desire.

## Removed/reset deliberately

- legacy top-level `apiKey` field (it was empty; Lab Gemini key lives separately and must never travel in the backup);
- runtime diagnostics `_cantiere` and `_scatola`;
- retired settings `iaLocale` / `iaScrive`;
- `baseLing` reset to null and `baseLingQuando` to zero, so Lab 24 must validate/load its own generation-matched linguistic base.

No diary text, quest, Frutto, Sussurro, desire or personal-history item was rewritten. Old wording remains old wording; only future runtime output follows Lab 24 rules.
