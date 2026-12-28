// Seçilen renk temasını uygular ve seçimi bu tarayıcıda saklar.
const KEY = 'kirmizi-kose-tema';

// Renkler studio-theme.css içindedir; color yalnızca seçicideki noktadır.
export const themes = [
  { id: 'kobalt', label: 'Kobalt', color: '#2563eb' },
  { id: 'mor', label: 'Mor', color: '#8b5cf6' },
  { id: 'lime', label: 'Lime', color: '#c6f432' },
  { id: 'turuncu', label: 'Turuncu', color: '#ff5722' },
];

// Önceki sürüm "light" ve "dark" saklıyordu; o seçimler kaybolmasın diye yeni adlara çevrilir.
const oldNames = { light: 'kobalt', dark: 'lime' };

export function validTheme(saved) {
  const id = oldNames[saved] ?? saved;
  return themes.some((theme) => theme.id === id) ? id : null;
}

// Kişi seçim yapmadıysa cihazın ayarı kullanılır.
export function currentTheme() {
  return document.documentElement.dataset.theme
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'lime' : 'kobalt');
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  // Gizli pencerede saklama kapalı olabilir; tema yine de bu oturumda çalışır.
  try { localStorage.setItem(KEY, theme); } catch { /* saklanamadı */ }
}

export function restoreTheme() {
  try {
    const saved = validTheme(localStorage.getItem(KEY));
    if (saved) document.documentElement.dataset.theme = saved;
  } catch { /* okunamadı; cihaz ayarı kalır */ }
}
