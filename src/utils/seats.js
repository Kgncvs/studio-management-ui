// Oturumun doluluğunu yazar: "2/8 kişi" veya kontenjan aşıldıysa "3/3 kişi, 1 bekliyor".
export function seatsLabel({ memberCount, capacity }) {
  const waiting = Math.max(0, memberCount - capacity);
  return `${memberCount - waiting}/${capacity} kişi${waiting ? `, ${waiting} bekliyor` : ''}`;
}
