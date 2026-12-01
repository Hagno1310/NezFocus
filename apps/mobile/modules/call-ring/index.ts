import { requireOptionalNativeModule } from 'expo';

// Local Expo module (android/…/CallRingModule.kt). null in a dev client built before it was
// added: the call still shows, it just does not ring.
export type CallRingNative = {
  start(): void;
  stop(): void;
};

export default requireOptionalNativeModule<CallRingNative>('CallRing');
