# Physical video observations — 2026-08-24 — Lab 24 → Lab 25

Two real iPhone recordings were reviewed frame-by-frame before Lab 25.

## Recording chronology (use the iPhone status-bar clock, not the WhatsApp filenames)

### ~07:44–07:45

- Sentiero opens into the morning world.
- The new `CARICAMENTO / IL FRUTTO DI IERI / tocca per entrare subito` threshold appears and is understandable.
- It remains for roughly six seconds.
- It then closes and the ordinary app becomes interactive **without the Fruit appearing**.
- The person opens Oggi, chooses the morning promise and checks Meditation.
- The golden ember leaves the checked row; several seconds later the LCD Sussurro arrives in its matte jade dialogue frame.

### ~07:46

- Sentiero is launched again.
- After the opening/dawn sequence the Fruit appears, despite the previous loading screen having already closed in the earlier session.
- This is the exact delayed-next-launch regression Lab 25 fixes.

## Root cause: Fruit threshold was timing out independently from Fruit generation

Lab 24 had `SOGLIA_ATTESA=6000` in `apriSoglia()`.

The timeout closed only the front-end threshold. `fruttoDiOggi()` kept awaiting Gemini underneath. When the response later arrived it was saved with `visto:false`. On the next launch `apriSoglia()` found that saved Fruit and displayed it, making loading and delivery look unrelated.

## Lab 25 Fruit contract

- Fruit work starts **before** waiting for the dawn/splash to finish, so opening animation time is useful generation time.
- If the Fruit is ready during dawn, it is shown directly: no fake loading flash.
- If generation is still pending, the loading threshold stays until the real result (or the API's own timeout path) resolves.
- `tocca per entrare subito` is now an explicit, day-sticky skip. A late result cannot ambush the user on the next launch.
- The loader's `pointerdown` handler is detached before the Fruit controls become interactive, so Share/Enter are not pre-empted by an old loading gesture.

## Second front-end issue visible in the recordings: a real Observer note was still treated as splash copy

The ~07:46 launch briefly shows a full Observer sentence in amber in the opening threshold (e.g. a line about the email client waiting for a couple of weeks). It lasts about 2.6 s before the next morning surface.

This is not decorative opening copy: it is product content. It matches the user's earlier report that some amber lines are meaningful but too fleeting to understand.

Lab 25 therefore restores a strict separation:

- opening threshold = short ritual/greeting only;
- real Observer note = persistent in-app banner with `L’Osservatrice` identity and explicit ×;
- on LCD the Observer banner uses matte graphite + jade ink, not amber glow;
- banners are now a small FIFO queue, so an unread Observer note cannot be overwritten by a later Perla or Dono;
- an Observer note is marked `vista` only after real banner visibility or explicit × dismissal, not after a blind 2.6-second timer.

## Sussurro in the second recording

The Sussurro itself is visually coherent in Lab 24: the checked task emits the golden ember, the ember travels/settles while the network work is pending, and the result appears in the LCD jade dialogue frame. The total delay is still several seconds, but the front-end already exposes an in-flight causal animation. Lab 25 does **not** reduce Gemini reasoning or remove that animation just to chase latency; the visible quality/causal link is preserved.

