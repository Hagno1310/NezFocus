import { Image } from 'react-native';

// S-AUTH-01: six sample people around the ring, clockwise from 12 o'clock.
export const PEOPLE = [
  { name: 'Bình', face: require('../../../assets/welcome/binh.png') },
  { name: 'Chi', face: require('../../../assets/welcome/chi.png') },
  { name: 'Dũng', face: require('../../../assets/welcome/dung.png') },
  { name: 'Giang', face: require('../../../assets/welcome/giang.png') },
  { name: 'Hà', face: require('../../../assets/welcome/ha.png') },
  { name: 'Khánh', face: require('../../../assets/welcome/khanh.png') },
].map((p) => ({ ...p, uri: Image.resolveAssetSource(p.face)?.uri }));
