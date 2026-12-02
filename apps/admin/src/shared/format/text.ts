// SRS limits are in characters: an emoji counts as one, and a cap never splits it in half
// (String#length and maxLength count UTF-16 units). The backend counts the same way.
export const charCount = (text: string) => [...text].length;

export const capChars = (text: string, max: number) =>
  charCount(text) <= max ? text : [...text].slice(0, max).join('');
