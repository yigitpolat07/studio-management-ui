// Aidat Takibi sayfasının isteklerini tanımlar. Durum değiştirme member.service.js içindeki updateMemberDue ile yapılır.
import { request } from '../api.js';

export function getDues(period, options) {
  return request(`/api/dues/getDues/${period}`, options);
}

export function createDue({ memberId, period, amount, isPaid }) {
  return request('/api/dues/createDue', {
    method: 'POST',
    body: { memberId: Number(memberId), period, amount: Number(amount), isPaid },
  });
}

export function deleteDue(memberId, period) {
  return request(`/api/dues/deleteDue/${memberId}/${period}`, { method: 'DELETE' });
}
