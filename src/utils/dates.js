// Takvim hesapları: gün kaydırma, haftanın başı ve sonu, dönem adı.

// Verilen tarihten gün sayısı kadar ileri veya geri gider.
export function shiftDate(date, days) {
  const day = new Date(`${date}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

// Tarihin içinde bulunduğu haftanın yedi gününü pazartesiden başlayarak verir.
export function weekDays(date) {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay(); // 0 pazar, 1 pazartesi
  const monday = shiftDate(date, weekday === 0 ? -6 : 1 - weekday);
  return Array.from({ length: 7 }, (_, i) => shiftDate(monday, i));
}

const format = (options) => {
  const formatter = new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC', ...options });
  return (date) => formatter.format(new Date(`${date}T12:00:00Z`));
};

export const weekdayLabel = format({ weekday: 'long' });
export const shortDate = format({ day: 'numeric', month: 'short' });
// Dakikayı "2 sa 15 dk" biçiminde yazar.
export function durationLabel(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} sa`, (rest || !hours) && `${rest} dk`].filter(Boolean).join(' ');
}

const monthYear = format({ month: 'long', year: 'numeric' });
// "2026-12" dönemini "Aralık 2026" olarak yazar.
export const periodLabel = (period) => monthYear(`${period}-01`);
