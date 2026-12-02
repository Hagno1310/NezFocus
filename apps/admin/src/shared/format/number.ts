// Counts read "1.284" (C-44 › Tóm tắt).
const counts = new Intl.NumberFormat('vi-VN');

export const formatCount = (n: number) => counts.format(n);
