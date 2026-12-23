// Her ders türüne bir renk verir; aynı ad her ekranda aynı rengi alır.
const colors = ['teal', 'violet', 'pink', 'orange'];
const known = { boks: 'orange', 'jiu jitsu': 'teal', mma: 'violet' };

export function lessonColor(name) {
  const key = name.trim().toLocaleLowerCase('tr-TR');
  if (Object.hasOwn(known, key)) return known[key];
  let sum = 0;
  for (const letter of key) sum = (sum * 31 + letter.codePointAt(0)) % 9973;
  return colors[sum % colors.length];
}
