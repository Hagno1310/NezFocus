import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Corner } from '../../domain/calls/floatingTile';

// Spec 09 › Ô nổi: "app nhớ góc trên máy cho các cuộc gọi sau". Not secret → AsyncStorage.
const KEY = 'call.tileCorner';
const CORNERS: Corner[] = [
  'top-left',
  'top-right',
  'bottom-right',
  'bottom-left',
];

export const tileCorner = {
  async load(): Promise<Corner> {
    const v = await AsyncStorage.getItem(KEY).catch(() => null);
    return CORNERS.includes(v as Corner) ? (v as Corner) : 'bottom-right';
  },
  save: (c: Corner) => void AsyncStorage.setItem(KEY, c).catch(() => undefined),
};
