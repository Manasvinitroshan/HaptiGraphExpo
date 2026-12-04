# Physical-device testing checklist (iOS and Android)

**Status:** NOT YET RUN (2026-12-04). This checklist must be completed on every phone model used in the pilot before any participant session. Automated tests (`npm test`, 163 passing) verify logic, data and screen content only. They cannot verify vibration strength, timing, audio output or screen-reader behaviour.

Record results in a copy of this file per device: `device-tests/<date>_<model>_<os>.md`. A failed item blocks the pilot until it is fixed and re-tested.

## 0. Device record

- [ ] Model, OS version, app build (`expo export` commit hash), headphones model
- [ ] Settings at test time: volume, ringer/silent switch, Low Power / Battery Saver, Focus / Do Not Disturb
- [ ] iOS: Settings → Sounds & Haptics → **System Haptics ON**. Android: Settings → Accessibility → Vibration & haptics → **touch/haptic feedback ON**; note the intensity level
- [ ] Build type: development build or release build. Expo Go is not acceptable for the pilot, because haptics and audio may differ

## 1. Audio (pitch = height)

- [ ] Sound plays with the **iOS ringer switch on silent**. The tones come from Web Audio inside a WebView, which may be muted by the silent switch. If muted, fix the audio session before the pilot
- [ ] Learning mode, `x`: pitch rises steadily left to right; `-x`: falls
- [ ] `-x^2+4`: pitch rises to a high point in the middle, then falls
- [ ] Highest and lowest tones are comfortable at the participant's normal volume through the study headphones (no distortion at 880 Hz, audible at 220 Hz)
- [ ] One earbud only: the height information is still fully available (it is not carried by stereo)
- [ ] The landmark sounds (rising chime, falling chime, tick) are distinguishable from each other and from the tone

## 2. Vibration (rhythm = direction, strength = steepness)

Bench test with **≥3 team members**, eyes closed, phone held as participants will hold it. Use Feedback key previews in learning mode.

- [ ] **Direction:** in blind trials, single vs double pulses are identified correctly in ≥ 90% of trials (≥ 20 trials per person)
- [ ] **Steepness:** gentle vs steep pulses are distinguished in ≥ 90% of trials for the **normal** preset; record the rate separately for light and heavy
- [ ] **Flat tick** is felt (not missed) and is not confused with a gentle pulse in ≥ 90% of trials
- [ ] Landmark vibrations (peak, valley, zero) are distinguishable from slope pulses and from each other
- [ ] No vibration at all in **Sound only** (learning toggle) and in the study's **Sound only** part, including at landmarks
- [ ] Android: compare Light / Medium / Heavy impacts and the selection tick. If two feel identical on a model, record it, because the two-level steepness encoding is then invalid on that model

If the device cannot reliably render the levels, adjust `src/constants/encodingConfig.js` / `hapticPresets.js` and repeat. Do not proceed on assumption.

## 3. Timing and synchrony

Record a 240 fps slow-motion video of the phone on a table next to a microphone or contact mic while playing `sin(x)` in learning mode.

- [ ] Haptic onset lags the tone by ≤ ~30 ms, and **haptics never lead audio** (P07 p.15 found that haptics leading audio is noticeable)
- [ ] The falling-slope double pulse is two separate pulses ~60 ms apart, not merged into one
- [ ] Playback is steady (no stalls > 200 ms) for the whole 201-point stream on the slowest pilot phone
- [ ] `tan(x)` in learning mode: an audible pause occurs at each discontinuity

## 4. Stop and control

- [ ] **Stop sound and vibration** silences tones, vibration and landmark speech within ~100 ms, with VoiceOver/TalkBack ON
- [ ] Pause / Resume work. Leaving the screen mid-playback stops all output
- [ ] Study: "I am done listening" is disabled until the graph has been played once
- [ ] Study: "End session (researcher)" asks for confirmation and ends the session. The data so far is kept

## 5. Screen readers (VoiceOver on iOS, TalkBack on Android)

Run the whole study flow (participant 1 and participant 2, adaptive off) with the screen reader ON.

- [ ] **No leakage:** at no point is an equation, function name or stimulus id (e.g. "A-wave") spoken. Swipe through every element on every screen, including the trial intro, exploration, questions, reconstruction and trial-done screens
- [ ] Every control is reachable by swipe navigation and announces a meaningful label and role ("button", "radio button", "header")
- [ ] The trial label and vibration setting are announced when a trial starts
- [ ] Questions: the prompt is read before the options; options are read as buttons; practice feedback ("Correct." / "Not quite…") is announced
- [ ] Disabled buttons are announced as dimmed or disabled
- [ ] Double-tap activation works for every button. There are no custom gestures in the study flow, so check there is no conflict with the screen reader's own gestures
- [ ] Text remains usable at the largest OS text size (no clipped labels); check with Bold Text and High Contrast as well
- [ ] Learning mode: the equation **is** announced (intended), and the feedback key previews work with the screen reader on

## 6. Data persistence and export

- [ ] Run a partial session, **force-quit the app** mid-trial, relaunch: Research data lists the session as "incomplete" and its events up to the quit are present
- [ ] Complete a session: listed as "complete"; trial count = 2 × (2 practice + 4 test) for two conditions
- [ ] Export the trials CSV, answers CSV and JSON via the share sheet to an approved destination; files open in a spreadsheet; the study code is present; there are no names
- [ ] Airplane mode ON for the entire study session: everything works (no network needed). Confirm no network activity in study mode (e.g., proxy or router log), if your institution requires it
- [ ] The "log write error" warning never appears. If it does, stop and investigate

## 7. Comfort and safety

- [ ] Ten minutes of continuous playback: no discomfort at default settings (team members); the phone does not overheat
- [ ] Volume and vibration remain user-adjustable (OS volume; haptic preset in learning mode). Document the participant-facing comfort check in the protocol

## 8. Sign-off

| Device | Tester | Date | All items pass? | Issues / tickets |
|---|---|---|---|---|
| | | | | |
