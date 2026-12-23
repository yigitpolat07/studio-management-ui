// Eğitmen listesini ve eğitmen ücreti işlemlerini API’ye bağlar.
import { request } from '../api.js';

export function getTrainers(options) {
  return request('/api/trainers/getTrainers', options);
}

export function getTrainerFee(trainerId, options) {
  return request(`/api/trainers/getTrainerFee/${trainerId}`, options);
}

export function updateTrainerFee(trainerId, hourlyFee) {
  return request(`/api/trainers/updateTrainerFee/${trainerId}`, {
    method: 'PUT',
    body: { hourlyFee: Number(hourlyFee) },
  });
}

export function createTrainer(name) {
  return request('/api/trainers/createTrainer', { method: 'POST', body: { name: name.trim() } });
}

export function updateTrainer(id, name) {
  return request(`/api/trainers/updateTrainer/${id}`, { method: 'PUT', body: { name: name.trim() } });
}

export function deleteTrainer(id) {
  return request(`/api/trainers/deleteTrainer/${id}`, { method: 'DELETE' });
}
