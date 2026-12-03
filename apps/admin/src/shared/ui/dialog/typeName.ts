// C-53 type-name: the action unlocks only for the exact name — case and accents count, spaces
// at both ends do not. Vietnamese typed with a different input method can come as decomposed
// marks, so both sides are NFC first.
export function typedNameMatches(typed: string, name: string): boolean {
  const target = name.trim().normalize('NFC');
  return target !== '' && typed.trim().normalize('NFC') === target;
}
