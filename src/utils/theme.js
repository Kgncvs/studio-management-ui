// Açık veya koyu temayı uygular ve seçimi bu tarayıcıda saklar.
const KEY = 'kirmizi-kose-tema';

// Kişi seçim yapmadıysa cihazın ayarı kullanılır.
export function currentTheme() {
  return document.documentElement.dataset.theme
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  // Gizli pencerede saklama kapalı olabilir; tema yine de bu oturumda çalışır.
  try { localStorage.setItem(KEY, theme); } catch { /* saklanamadı */ }
}

export function restoreTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
  } catch { /* okunamadı; cihaz ayarı kalır */ }
}
