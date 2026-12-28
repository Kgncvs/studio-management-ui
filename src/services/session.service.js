// Ders oturumlarını okur, oluşturur ve günceller; program filtrelerini API’ye iletir.
import { request } from '../api.js';

export function getTodaySessions(options) {
  return request('/api/sessions/getTodaySessions', options);
}

export function getSessions({ date, endDate, roomId } = {}, options) {
  // Seçilen filtreler adrese eklenir; endDate haftalık görünümde son gündür.
  const query = new URLSearchParams();
  if (date) query.set('date', date);
  if (endDate) query.set('endDate', endDate);
  if (roomId) query.set('roomId', roomId);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/sessions/getSessions${suffix}`, options);
}

export function getSessionById(id, options) {
  return request(`/api/sessions/getSessionById/${id}`, options);
}

// Formdaki saati ve numaraları API’nin beklediği biçime çevirir.
function toSessionBody(values) {
  return {
    date: values.date,
    time: values.time.replace(':', '.'),
    lessonTypeId: Number(values.lessonTypeId),
    roomId: Number(values.roomId),
    trainerId: Number(values.trainerId),
    durationMinutes: Number(values.durationMinutes),
  };
}

export function createSession(values) {
  return request('/api/sessions/createSession', { method: 'POST', body: toSessionBody(values) });
}

export function updateSession(id, values) {
  return request(`/api/sessions/updateSession/${id}`, { method: 'PUT', body: toSessionBody(values) });
}

export function deleteSession(id) {
  return request(`/api/sessions/deleteSession/${id}`, { method: 'DELETE' });
}

// Haftanın herhangi bir günü yeterlidir; pazartesiyi API bulur.
export function copyWeek({ sourceDate, targetDate }) {
  return request('/api/sessions/copyWeek', { method: 'POST', body: { sourceDate, targetDate } });
}

export function getSessionMembers(sessionId, options) {
  return request(`/api/sessions/getSessionMembers/${sessionId}`, options);
}

export function addSessionMember(sessionId, memberId) {
  return request(`/api/sessions/addSessionMember/${sessionId}`, { method: 'POST', body: { memberId: Number(memberId) } });
}

// İki kimlik birlikte gider; böylece yalnızca bu üyenin bu oturumdaki kaydı kalkar.
export function removeSessionMember(sessionId, memberId) {
  return request(`/api/sessions/removeSessionMember/${sessionId}/${memberId}`, { method: 'DELETE' });
}

// attended: true geldi, false gelmedi, null işareti kaldırır.
export function updateAttendance(sessionId, memberId, attended) {
  return request(`/api/sessions/updateAttendance/${sessionId}/${memberId}`, { method: 'PUT', body: { attended } });
}
