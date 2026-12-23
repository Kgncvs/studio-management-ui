// Fotoğraf yerine gösterilen baş harfleri bulur: "Selin Aydın" için "SA".
export function initials(name) {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? words[0][0] + words.at(-1)[0] : words[0].slice(0, 1);
  return letters.toLocaleUpperCase('tr-TR');
}
