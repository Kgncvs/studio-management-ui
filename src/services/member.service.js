// Üye, ders kaydı ve aidat isteklerinin adreslerini ve gönderilen veriyi tanımlar.
import { request } from '../api.js';

// Üye listesi bu adresten alınır. Network'te getMembers olarak görünür.
export function getMembers(options) {
  return request('/api/members/getMembers', options);
}

export function getMemberById(memberId, options) {
  return request(`/api/members/getMemberById/${memberId}`, options);
}

// Profil sayfası için dersler, gelecek oturumlar ve aidat toplamları tek yanıtta gelir.
export function getMemberSummary(memberId, options) {
  return request(`/api/members/getMemberSummary/${memberId}`, options);
}

// Boş bırakılan alan null gider. API yeni üyeye bugünün tarihini yazar, güncellemede alanı boşaltır.
// Aylık aidat null giderse API kayıtlı tutarı korur.
function toMemberBody({ name, phone, joinedOn, monthlyFee }) {
  return {
    name: name.trim(),
    phone: phone?.trim() || null,
    joinedOn: joinedOn || null,
    monthlyFee: monthlyFee === undefined || monthlyFee === '' ? null : Number(monthlyFee),
  };
}

// Yeni üyenin bilgileri, POST isteğinin gövdesine yazılır.
export function createMember(values) {
  return request('/api/members/createMember', { method: 'POST', body: toMemberBody(values) });
}

export function updateMember(memberId, values) {
  return request(`/api/members/updateMember/${memberId}`, { method: 'PUT', body: toMemberBody(values) });
}

export function getMemberLessons(memberId, options) {
  return request(`/api/members/getMemberLessons/${memberId}`, options);
}

export function updateMemberLessons(memberId, lessonTypeIds) {
  return request(`/api/members/updateMemberLessons/${memberId}`, {
    method: 'PUT',
    body: { lessonTypeIds },
  });
}

export function getMemberMonthlyFee(memberId, options) {
  return request(`/api/members/getMemberMonthlyFee/${memberId}`, options);
}

export function updateMemberMonthlyFee(memberId, monthlyFee) {
  return request(`/api/members/updateMemberMonthlyFee/${memberId}`, {
    method: 'PUT',
    body: { monthlyFee: Number(monthlyFee) },
  });
}

export function getMemberDue(memberId, period, options) {
  return request(`/api/members/getMemberDue/${memberId}/${period}`, options);
}

export function updateMemberDue(memberId, period, { amount, isPaid }) {
  return request(`/api/members/updateMemberDue/${memberId}/${period}`, {
    method: 'PUT',
    body: { amount: Number(amount), isPaid },
  });
}

// Silinecek üye adıyla değil kimliğiyle belirtilir; aynı adlı başka üye etkilenmez.
export function deleteMember(memberId) {
  return request(`/api/members/deleteMember/${memberId}`, { method: 'DELETE' });
}

// Dönem veya durum boşsa o filtre gönderilmez ve tüm kayıtlar gelir.
export function getDues({ period, isPaid } = {}, options) {
  const query = new URLSearchParams();
  if (period) query.set('period', period);
  if (isPaid) query.set('isPaid', isPaid);
  return request(`/api/members/getDues${query.size ? `?${query}` : ''}`, options);
}

// Tutar boş bırakılırsa null gider; API üyenin aylık aidatını kullanır.
export function createMemberDue(memberId, { period, amount, isPaid }) {
  return request(`/api/members/createMemberDue/${memberId}`, {
    method: 'POST',
    body: { period, amount: amount === '' ? null : Number(amount), isPaid },
  });
}

// Dönemde kaydı olmayan ve aylık aidatı tanımlı bütün üyelere bekleyen aidat açar.
export function createPeriodDues(period) {
  return request('/api/members/createPeriodDues', { method: 'POST', body: { period } });
}

export function deleteMemberDue(memberId, period) {
  return request(`/api/members/deleteMemberDue/${memberId}/${period}`, { method: 'DELETE' });
}
