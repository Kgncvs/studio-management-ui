// Üye listesinin sıralama seçenekleri. Sıralama yalnızca ekrandadır; üye numaraları değişmez.
const byName = (a, b) => a.name.localeCompare(b.name, 'tr-TR') || a.id - b.id;
// Tarihler yyyy-MM-dd biçiminde olduğu için metin olarak karşılaştırılır.
const byJoined = (a, b) => (a.joinedOn || '').localeCompare(b.joinedOn || '') || a.id - b.id;
// Kayıt tarihi olmayan üye, yön ne olursa olsun sona gider.
const undatedLast = (compare) => (a, b) => !a.joinedOn - !b.joinedOn || compare(a, b);

export const memberSorts = [
  { id: 'name', label: 'Ada göre (A-Z)', compare: byName },
  { id: 'name-desc', label: 'Ada göre (Z-A)', compare: (a, b) => byName(b, a) },
  { id: 'joined-desc', label: 'Kayıt tarihi (önce yeni)', compare: undatedLast((a, b) => byJoined(b, a)) },
  { id: 'joined', label: 'Kayıt tarihi (önce eski)', compare: undatedLast(byJoined) },
  { id: 'fee-desc', label: 'Aidat (önce yüksek)', compare: (a, b) => b.monthlyFee - a.monthlyFee || byName(a, b) },
  { id: 'fee', label: 'Aidat (önce düşük)', compare: (a, b) => a.monthlyFee - b.monthlyFee || byName(a, b) },
];

// API'den gelen diziyi değiştirmez, sıralanmış bir kopya döndürür.
export function sortMembers(members, sortId) {
  return [...members].sort(memberSorts.find((sort) => sort.id === sortId).compare);
}
