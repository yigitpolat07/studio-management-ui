// Haftalık ve aylık raporu API’den alır; toplamlar API’de hesaplanır.
import { request } from '../api.js';

export function getReport(date, options) {
  return request(`/api/reports/getReport?date=${date}`, options);
}
