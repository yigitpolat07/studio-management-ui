// Vücut Haritası isteklerini tanımlar.
import { request } from '../api.js';

export function getRegions(options) {
  return request('/api/body-map/getRegions', options);
}

export function getMemberMap(memberId, days, options) {
  return request(`/api/body-map/getMemberMap/${memberId}?days=${days}`, options);
}

export function updateMemberRegions(memberId, focusRegionIds, careRegionIds) {
  return request(`/api/body-map/updateMemberRegions/${memberId}`, {
    method: 'PUT',
    body: { focusRegionIds, careRegionIds },
  });
}

export function getRecommendations(memberId, options) {
  return request(`/api/body-map/getRecommendations/${memberId}`, options);
}

export function getMemberBalances(options) {
  return request('/api/body-map/getMemberBalances', options);
}

export function getProgramMap(date, options) {
  return request(`/api/body-map/getProgramMap?date=${date}`, options);
}

export function getLessonEffects(lessonTypeId, options) {
  return request(`/api/body-map/getLessonEffects/${lessonTypeId}`, options);
}

export function updateLessonEffects(lessonTypeId, effects) {
  return request(`/api/body-map/updateLessonEffects/${lessonTypeId}`, { method: 'PUT', body: { effects } });
}
