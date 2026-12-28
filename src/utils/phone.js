// 05001234567 numarasını "0500 123 45 67" biçiminde yazar; yurt dışı numarasına dokunmaz.
export function phoneLabel(phone) {
  return phone?.replace(/^(0\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4') ?? '';
}
