/**
 * useLandmarkCues.js
 *
 * The participant's current landmark cues (see utils/landmarkCues.js).
 * Re-renders whenever they change, so every screen shows the same choice.
 */

import { useSyncExternalStore } from 'react';
import { getLandmarkCues, subscribeLandmarkCues } from '../utils/landmarkCues';

export default function useLandmarkCues() {
  return useSyncExternalStore(subscribeLandmarkCues, getLandmarkCues, getLandmarkCues);
}
