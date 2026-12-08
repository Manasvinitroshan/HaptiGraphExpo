# HaptiGraph

Explore mathematical graphs through sound and vibration. Type a function and the phone plays it from left to right: pitch follows the height of the curve, vibration follows the slope, and distinct cues mark peaks, valleys and zero crossings.

Built with Expo (SDK 58) and React Native. It runs in **Expo Go**, so you don't need Xcode or Android Studio.

---

## Research summary

HaptiGraph is a research prototype for nonvisual graph comprehension. It asks whether blind and low-vision users can understand the shape of a mathematical function from sound and vibration on an ordinary phone, and whether vibration, or vibration that adapts to the user, helps beyond sound alone. It compares three conditions:

| Condition | Sound | Vibration |
|-----------|-------|-----------|
| Sound only | yes | off |
| Fixed | yes | slope and landmark vibration at one fixed strength |
| Adaptive | yes | as Fixed, but a bandit picks the vibration strength for each trial |

### Design choices

Numbers in brackets refer to the [references](#references) below.

- **Pitch shows height.** Higher on the curve means higher pitch, as in earlier function and graph sonification work [1–4]. The range is 220–880 Hz on a log (musical) scale, because perceived pitch grows more slowly than frequency [5]. It spans two octaves, narrower than the 3.7 octaves in [4], whose authors suggest the changing pitch may have stretched participants' sense of the graph's scale.
- **Vibration rhythm shows direction.** Rising is one pulse and falling is two. Slope size alone doesn't tell you whether the curve is going up or down. In tacton studies, rhythm was the most reliably identified vibration parameter (93% in [6], 96.7% in [7]).
- **Vibration strength shows steepness.** There are only two levels, moderate and steep, plus a light tick on flat stretches. In [7], three-parameter tactons were identified 81% of the time with two roughness levels but only 48% with three. Steepness is the angle of the curve as displayed, so the levels match what the graph looks like rather than raw slope values.
- **Landmarks get their own cues.** Peaks, valleys and zero crossings each get one distinct cue, following the earcons for minima, maxima and axis intersections in [1] and the bell for axis intersections in [3]. Vibration patterns differ by rhythm [6, 8], and sounds can share a vibration's rhythm, as in crossmodal icons [9]. Users can change the cues. Letting people choose their own tactile signals did not improve recall in [10], so every trial logs the cues it used rather than assuming custom cues help.
- **No concavity cue (yet).** The second derivative is left out of the pilot to keep the number of things to learn small, since identification falls as dimensions and levels are added [7]. It can be added later as a separate factor.
- **One encoder for all conditions.** The three conditions differ only in the vibration channel, so a comparison tests that one variable. Strength presets (Light, Normal, Heavy) change only how strong the vibration feels, never the sound, timing or rhythm.
- **Adaptation per trial, not per point.** The bandit is the ε-greedy method with sample-average value estimates described by Sutton and Barto [12, Ch. 2]. It chooses one preset per trial and is rewarded once, with that trial's question accuracy. It logs the probability of each choice so policies can be evaluated offline later [14]. Sample averages assume rewards stay stable over time [12, Sec. 2.5], and bandit guarantees need many trials [13], but a short pilot with practice effects gives neither. The adaptive condition is therefore exploratory, and no personalization benefit is claimed.
- **Structured questions instead of typed equations.** Participants answer questions about direction at each end, the number of peaks, valleys and zeros, where the highest point is, and which end is higher. These cover the locate, browse, identify and compare task types of [11]. In study sessions they also rebuild the curve by hand, following the Wikki Stix reconstruction task in [4]. Typing an equation would test typing skill, not understanding.
- **Clean study sessions.** The function is never shown or spoken, each function is used once, test trials give no feedback, and condition order is counterbalanced. Every event goes to an append-only log on the phone. Claude mode is blocked during sessions, so no participant data leaves the device.
- **User control.** A stop control is always available. In learning mode, users can switch to sound only and adjust vibration strength.

Most of these findings come from dedicated actuators, desktop setups or sighted participants. Whether they hold on phone vibration motors for blind and low-vision users is what device testing and the pilot will check.

### Future work: LLM-driven personalization

Jiang et al. [15] built an LLM-powered assistant that dynamically controls and personalizes electrotactile feedback to help blind and low-vision people preview maps and routes. HaptiGraph's learning mode includes an early Claude-based prototype that suggests a vibration preset from a user's recent practice rounds (see [Optional: Claude mode](#optional-claude-mode)). It is not part of the study, and it is blocked during study sessions for privacy and reproducibility.

Bringing LLM-driven personalization into the study is future work. This includes adapting feedback to a user's specific comprehension errors and comparing it with the bandit, which would need ethics approval for sending data to a third party.

**Status:** the pilot has not been run. Testing on real phones and institutional approval come first.

### References

1. D. Ahmetovic, C. Bernareggi, J. Guerreiro, S. Mascetti, A. Capietto. 2019. AudioFunctions.web: Multimodal Exploration of Mathematical Function Graphs. [doi:10.1145/3315002.3317560](https://doi.org/10.1145/3315002.3317560)
2. D. Fan, A. F. Siu, W.-S. A. Law, R. R. Zhen, S. O'Modhrain, S. Follmer. 2022. Slide-Tone and Tilt-Tone: 1-DOF Haptic Techniques for Conveying Shape Characteristics of Graphs to Blind Users. [doi:10.1145/3491102.3517790](https://doi.org/10.1145/3491102.3517790)
3. S. Gatto, O. Gaggi, L. Grosseti, L. Guiotto Nai Fovino. 2024. Accessible Mathematics: Representation of Functions Through Sound and Touch. [doi:10.1109/ACCESS.2024.3448509](https://doi.org/10.1109/ACCESS.2024.3448509)
4. W. J. Robinson-Moore, M. Kalal, J. L. Tennison, N. A. Giudice, J. L. Gorlewicz. 2024. Spatial Audio-Enhanced Multimodal Graph Rendering for Efficient Data Trend Learning on Touchscreen Devices. [doi:10.1145/3613904.3641959](https://doi.org/10.1145/3613904.3641959)
5. B. N. Walker. 2002. Magnitude Estimation of Conceptual Data Dimensions for Use in Sonification. [doi:10.1037/1076-898X.8.4.211](https://doi.org/10.1037/1076-898X.8.4.211)
6. L. M. Brown, S. A. Brewster, H. C. Purchase. 2005. A First Investigation into the Effectiveness of Tactons. [doi:10.1109/WHC.2005.6](https://doi.org/10.1109/WHC.2005.6)
7. L. M. Brown, S. A. Brewster, H. C. Purchase. 2006. Multidimensional Tactons for Non-Visual Information Presentation in Mobile Devices. [doi:10.1145/1152215.1152265](https://doi.org/10.1145/1152215.1152265)
8. S. Brewster, L. M. Brown. 2004. Tactons: Structured Tactile Messages for Non-Visual Information Display. [eprints.gla.ac.uk/3443](https://eprints.gla.ac.uk/3443)
9. E. Hoggan. 2010. Crossmodal Audio and Tactile Interaction with Mobile Touchscreens. PhD thesis, University of Glasgow. [theses.gla.ac.uk/1863](https://theses.gla.ac.uk/1863)
10. M. Enriquez, K. MacLean. 2008. The Role of Choice in Longitudinal Recall of Meaningful Tactile Signals. [cs.ubc.ca/labs/spin/node/100](https://www.cs.ubc.ca/labs/spin/node/100)
11. M. Brehmer, T. Munzner. 2013. A Multi-Level Typology of Abstract Visualization Tasks. [doi:10.1109/TVCG.2013.124](https://doi.org/10.1109/TVCG.2013.124)
12. R. S. Sutton, A. G. Barto. 2018. Reinforcement Learning: An Introduction, 2nd ed. MIT Press. Chapter 2: Multi-armed Bandits. [incompleteideas.net/book/the-book-2nd.html](http://incompleteideas.net/book/the-book-2nd.html)
13. P. Auer, N. Cesa-Bianchi, P. Fischer. 2002. Finite-Time Analysis of the Multiarmed Bandit Problem. [doi:10.1023/A:1013689704352](https://doi.org/10.1023/A:1013689704352)
14. L. Li, W. Chu, J. Langford, R. E. Schapire. 2010. A Contextual-Bandit Approach to Personalized News Article Recommendation. [doi:10.1145/1772690.1772758](https://doi.org/10.1145/1772690.1772758)
15. C. Jiang, Y. Fan, J. Xie, E. Kuang, K. Zhang, M. Fan. 2026. LLM-Powered Assistant with Electrotactile Feedback to Assist Blind and Low Vision People with Maps and Routes Preview. *International Journal of Human-Computer Studies* 207. [HKUST research portal](https://researchportal.hkust.edu.hk/en/publications/llm-powered-assistant-with-electrotactile-feedback-to-assist-blin/)

---

## Requirements

- Node.js 18 or newer, with npm
- A phone with **Expo Go** (App Store or Google Play)
- Phone and computer on the same Wi-Fi

Use a real phone: simulators don't vibrate.

---

## Run the app

```bash
git clone https://github.com/Manasvinitroshan/HaptiGraphExpo.git
cd HaptiGraphExpo
npm install
npx expo start
```

Scan the QR code with Expo Go (iPhone: use the Camera app). The app opens on your phone.

Useful variants:

```bash
npx expo start --clear        # clear the bundler cache if something looks stale
npx expo start --port 8082    # if port 8081 is busy
npx expo start --tunnel       # if the phone can't reach your computer on the local network
```

---

## Optional: Claude mode

The learning screen can ask Claude to suggest a vibration setting. This is an early prototype for future work, and it isn't used in study sessions. It needs a small local server that holds your Anthropic API key, so the key never ships inside the app.

```bash
npm run advisor:install                              # first time only
echo "ANTHROPIC_API_KEY=sk-ant-..." > server/.env    # git-ignored
npm run dev                                          # starts the server and Expo together
```

`npm run dev` replaces `npx expo start`, and Ctrl+C stops both. Extra Expo flags go after `--`, e.g. `npm run dev -- --clear`. With `--tunnel`, also set `EXPO_PUBLIC_ADVISOR_URL=http://<your-computer-ip>:8787`.

Everything else works without the server.

---

## Using the app

On the home screen:

- **Type a function** (e.g. `x^2 - 4`, `sin(x)`, `2*x + 1`) or tap an example, then tap **Generate Graph** to open the **learning screen**. There you can:
  - play, pause or stop the graph;
  - choose sound only or sound and vibration;
  - pick a vibration strength (Light, Normal, Heavy), or let the Bandit or Claude choose it;
  - change the peak, valley and zero-crossing cues;
  - answer practice questions about the shape.
- **Feedback Key:** tap a row to hear or feel each cue.
- **Draw a Function:** sketch a curve with your finger and the app guesses the function.
- **Research study mode:** guided sessions run by a researcher. The function stays hidden, and results can be exported from the Research data screen.

**Stop sound and vibration** is always on screen while something is playing.

---

## Tests

```bash
npm test
```

---

## Troubleshooting

- **No sound:** turn the volume up, and on iPhone check the silent switch. The first sound can take a second or two while the audio engine starts.
- **No vibration:** make sure you're on a real phone and that system haptics are enabled.
- **"Project is incompatible with this version of Expo Go":** update Expo Go. The project uses SDK 58.
- **Claude mode can't connect:** make sure `npm run dev` (or `npm run advisor`) is running and the phone is on the same Wi-Fi.

---

## Project structure

```
App.js            screen flow
src/screens/      home, learning, draw, study and data screens
src/components/   graph input, graph view, Feedback Key, cue settings, audio engine
src/feedback/     turns a graph into sound and vibration cues
src/study/        study sessions
src/research/     on-device session log and export
src/ml/           bandit and Claude-mode client
src/utils/        equation parser, landmark cues, sound bridge
server/           optional Claude server
__tests__/        Jest tests
```
