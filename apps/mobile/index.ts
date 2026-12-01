import { registerGlobals } from '@livekit/react-native';
import { registerRootComponent } from 'expo';
import App from './src/app/App';
// REQ-DMVC-01 AC2: the call push task must exist before any push wakes the app headless.
import './src/app/callPushTask';

// LiveKit needs WebRTC globals before any Room is made (SRS 7.3.5).
registerGlobals();
registerRootComponent(App);
