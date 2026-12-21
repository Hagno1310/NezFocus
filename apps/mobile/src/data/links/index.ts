import AsyncStorage from '@react-native-async-storage/async-storage';
import { createPendingLink } from '../../domain/links/pendingLink';

// SRS 7.3.2: local state that is not secret goes to AsyncStorage (not the keystore).
const KEY = 'link.pending';

export const pendingLink = createPendingLink({
  load: () => AsyncStorage.getItem(KEY),
  save: (raw) => AsyncStorage.setItem(KEY, raw),
  clear: () => AsyncStorage.removeItem(KEY),
});
