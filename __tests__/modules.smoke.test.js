/**
 * Smoke test: every app module imports under the Expo Jest preset (catches
 * broken imports and syntax errors in files that have no dedicated tests).
 */
jest.mock('react-native-webview', () => ({ WebView: () => null }));

const MODULES = [
  '../src/feedback/player', '../src/hooks/useCuePlayback', '../src/components/HapticLegend',
  '../src/constants/hapticPresets', '../src/utils/soundEngine', '../src/utils/functionFamily',
];

test.each(MODULES)('%s imports', (m) => {
  expect(() => require(m)).not.toThrow();
});
