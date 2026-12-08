# HaptiGraph

Explore mathematical graphs through sound and vibration. Type a function and the phone plays it from left to right: pitch follows the height of the curve, vibration follows the slope, and distinct cues mark peaks, valleys and zero crossings.

Built with Expo (SDK 58) and React Native. It runs in **Expo Go**, so you don't need Xcode or Android Studio.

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

The learning screen can ask Claude to suggest a vibration setting. This needs a small local server that holds your Anthropic API key, so the key never ships inside the app.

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
