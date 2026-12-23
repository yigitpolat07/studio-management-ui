// Ders oturumlarını okur, oluşturur ve günceller; program filtrelerini API’ye iletir.
import { request } from '../api.js';

export function getTodaySessions(options) {
  return request('/api/sessions/getTodaySessions', options);
}

export function getSessions({ date, roomId } = {}, options) {
  // Tarih veya salon seçilmişse adrese filtre olarak eklenir.
  const query = new URLSearchParams();
  if (date) query.set('date', date);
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

export function getWeeklySessions(date, options) {
  return request(`/api/sessions/getWeeklySessions?date=${date}`, options);
}

// Oturumun katılımcıları
export function getSessionMembers(sessionId, options) {
  return request(`/api/sessions/getSessionMembers/${sessionId}`, options);
}

export function addSessionMember(sessionId, memberId) {
  return request(`/api/sessions/addSessionMember/${sessionId}`, {
    method: 'POST',
    body: { memberId: Number(memberId) },
  });
}

export function deleteSessionMember(sessionId, memberId) {
  return request(`/api/sessions/deleteSessionMember/${sessionId}/${memberId}`, { method: 'DELETE' });
}

// Yoklama: attended true ise üye derse geldi demektir.
export function updateAttendance(sessionId, memberId, attended) {
  return request(`/api/sessions/updateAttendance/${sessionId}/${memberId}`, { method: 'PUT', body: { attended } });
}
