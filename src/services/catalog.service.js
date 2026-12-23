// Salon ve ders türü isteklerini bir araya getirir.
import { request } from '../api.js';

export function getRooms(options) {
  return request('/api/rooms/getRooms', options);
}

// Formdan gelen kontenjan metindir; API sayı bekler.
const toRoomBody = ({ name, capacity }) => ({ name: name.trim(), capacity: Number(capacity) });

export function createRoom(values) {
  return request('/api/rooms/createRoom', { method: 'POST', body: toRoomBody(values) });
}

export function updateRoom(roomId, values) {
  return request(`/api/rooms/updateRoom/${roomId}`, { method: 'PUT', body: toRoomBody(values) });
}

export function deleteRoom(roomId) {
  return request(`/api/rooms/deleteRoom/${roomId}`, { method: 'DELETE' });
}

export function getLessonTypes(options) {
  return request('/api/lesson-types/getLessonTypes', options);
}

export function createLessonType({ name }) {
  return request('/api/lesson-types/createLessonType', { method: 'POST', body: { name: name.trim() } });
}

export function updateLessonType(lessonTypeId, { name }) {
  return request(`/api/lesson-types/updateLessonType/${lessonTypeId}`, { method: 'PUT', body: { name: name.trim() } });
}

export function deleteLessonType(lessonTypeId) {
  return request(`/api/lesson-types/deleteLessonType/${lessonTypeId}`, { method: 'DELETE' });
}
