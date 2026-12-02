import {
  COLOR_NAMES,
  COLORS,
  RADII,
  SPACING,
  TYPE_ROLES,
} from '../../shared/theme/tokens';
import { useTheme } from '../../shared/theme/theme';
import { usePageTitle } from '../shell/usePageTitle';
import styles from './TokenGallery.module.css';

// Dev only (P4-A3.3): every token in the current theme, to set beside the .pen variables.
export function TokenGallery() {
  usePageTitle('Token gallery');
  const { preference } = useTheme();
  const theme =
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Token gallery</h1>
      <p className={styles.note}>
        Theme: {theme} (chọn: {preference}). Đổi ở menu tài khoản.
      </p>

      <h2 className={styles.section}>Màu</h2>
      <div className={styles.swatches}>
        {COLOR_NAMES.map((name) => (
          <div key={name} className={styles.swatch}>
            <span
              className={styles.chip}
              style={{ background: `var(--color-${name})` }}
            />
            <span className={styles.swatchName}>{name}</span>
            <code className={styles.hex}>{COLORS[theme][name]}</code>
          </div>
        ))}
      </div>

      <h2 className={styles.section}>Chữ</h2>
      <div className={styles.types}>
        {Object.entries(TYPE_ROLES).map(([name, t]) => (
          <div key={name} className={styles.typeRow}>
            <code className={styles.hex}>
              {name} · {t.fontWeight} {t.fontSize}/{t.lineHeight}
            </code>
            <span style={{ font: `var(--font-${name})` }}>
              Ôn thi Giải tích 2 · 1.284 · 18/10/2026 20:07
            </span>
          </div>
        ))}
      </div>

      <h2 className={styles.section}>Khoảng cách</h2>
      <div className={styles.types}>
        {Object.entries(SPACING).map(([name, value]) => (
          <div key={name} className={styles.typeRow}>
            <code className={styles.hex}>
              {name} · {value}
            </code>
            <span className={styles.bar} style={{ width: value }} />
          </div>
        ))}
      </div>

      <h2 className={styles.section}>Bo góc</h2>
      <div className={styles.swatches}>
        {Object.entries(RADII).map(([name, value]) => (
          <div key={name} className={styles.swatch}>
            <span
              className={styles.radius}
              style={{ borderRadius: `var(--radius-${name})` }}
            />
            <code className={styles.hex}>
              {name} · {value}
            </code>
          </div>
        ))}
      </div>
    </div>
  );
}
