import { Check } from 'lucide-react';
import { useId } from 'react';
import styles from './inputs.module.css';

// C-23 Checkbox on the web: box 22, `primary` when ticked, label `body`.
export function Checkbox({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label className={styles.checkbox} htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        className={styles.checkboxInput}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className={styles.checkboxBox} aria-hidden>
        {checked && <Check size={16} strokeWidth={3} />}
      </span>
      <span>{label}</span>
    </label>
  );
}
