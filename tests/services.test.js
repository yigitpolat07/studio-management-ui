// Gerçek sunucuya bağlanmadan servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { API_URL, ApiError } from '../src/api.js';
import { getDashboardSummary } from '../src/services/dashboard.service.js';
import { createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom } from '../src/services/catalog.service.js';
import { createDue, deleteDue, getDues } from '../src/services/due.service.js';
import { getLessonEffects, getMemberBalances, getMemberMap, getProgramMap, getRecommendations, getRegions, updateLessonEffects, updateMemberRegions } from '../src/services/bodyMap.service.js';
import { getReport } from '../src/services/report.service.js';
import { updateAttendance, addSessionMember, createSession, deleteSession, deleteSessionMember, getSessionMembers, getWeeklySessions, getSessionById, getSessions, getTodaySessions, updateSession } from '../src/services/session.service.js';
import { createTrainer, deleteTrainer, updateTrainer, getTrainerFee, getTrainers, updateTrainerFee } from '../src/services/trainer.service.js';
import {
  createMember, deleteMember, getMemberById, getMemberDue, getMemberLessons, getMemberMonthlyFee, getMembers,
  updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee,
} from '../src/services/member.service.js';

const sessionValues = { date: '2026-12-17', time: '19:30', lessonTypeId: '2', roomId: '3', trainerId: '4' };
const sessionBody = { date: '2026-12-17', time: '19.30', lessonTypeId: 2, roomId: 3, trainerId: 4 };

const cases = [
  ['dashboard summary', () => getDashboardSummary(), '/api/dashboard/getDashboardSummary'],
  ['rooms', () => getRooms(), '/api/rooms/getRooms'],
  ['lesson types', () => getLessonTypes(), '/api/lesson-types/getLessonTypes'],
  ['trainers', () => getTrainers(), '/api/trainers/getTrainers'],
  ['trainer fee', () => getTrainerFee(2), '/api/trainers/getTrainerFee/2'],
  ['trainer fee update', () => updateTrainerFee(2, '400.25'), '/api/trainers/updateTrainerFee/2', 'PUT', { hourlyFee: 400.25 }],
  ['today’s sessions', () => getTodaySessions(), '/api/sessions/getTodaySessions'],
  ['all sessions', () => getSessions({ date: '', roomId: '' }), '/api/sessions/getSessions'],
  ['filtered sessions', () => getSessions({ date: '2026-12-17', roomId: 3 }), '/api/sessions/getSessions?date=2026-12-17&roomId=3'],
  ['session detail', () => getSessionById(3), '/api/sessions/getSessionById/3'],
  ['session creation', () => createSession(sessionValues), '/api/sessions/createSession', 'POST', sessionBody],
  ['session update', () => updateSession(3, sessionValues), '/api/sessions/updateSession/3', 'PUT', sessionBody],
  ['members', () => getMembers(), '/api/members/getMembers'],
  ['member detail', () => getMemberById(1), '/api/members/getMemberById/1'],
  ['member creation', () => createMember('  Ada Yılmaz  '), '/api/members/createMember', 'POST', { name: 'Ada Yılmaz' }],
  ['member update', () => updateMember(1, '  Ada Yılmaz  '), '/api/members/updateMember/1', 'PUT', { name: 'Ada Yılmaz' }],
  ['member lessons', () => getMemberLessons(1), '/api/members/getMemberLessons/1'],
  ['empty member lessons update', () => updateMemberLessons(1, []), '/api/members/updateMemberLessons/1', 'PUT', { lessonTypeIds: [] }],
  ['member monthly fee', () => getMemberMonthlyFee(1), '/api/members/getMemberMonthlyFee/1'],
  ['member monthly fee update', () => updateMemberMonthlyFee(1, '1200.5'), '/api/members/updateMemberMonthlyFee/1', 'PUT', { monthlyFee: 1200.5 }],
  ['member period due', () => getMemberDue(1, '2026-12'), '/api/members/getMemberDue/1/2026-12'],
  ['unpaid member period due update', () => updateMemberDue(1, '2026-12', { amount: '1200.5', isPaid: false }), '/api/members/updateMemberDue/1/2026-12', 'PUT', { amount: 1200.5, isPaid: false }],
  // Eklenen işlemler
  ['member deletion', () => deleteMember(7), '/api/members/deleteMember/7', 'DELETE'],
  ['room creation', () => createRoom(' Salon 4 '), '/api/rooms/createRoom', 'POST', { name: 'Salon 4' }],
  ['room update', () => updateRoom(4, 'Salon A'), '/api/rooms/updateRoom/4', 'PUT', { name: 'Salon A' }],
  ['room deletion', () => deleteRoom(4), '/api/rooms/deleteRoom/4', 'DELETE'],
  ['trainer creation', () => createTrainer('Ali'), '/api/trainers/createTrainer', 'POST', { name: 'Ali' }],
  ['trainer update', () => updateTrainer(5, 'Ali K'), '/api/trainers/updateTrainer/5', 'PUT', { name: 'Ali K' }],
  ['trainer deletion', () => deleteTrainer(5), '/api/trainers/deleteTrainer/5', 'DELETE'],
  ['lesson type creation', () => createLessonType('Barre'), '/api/lesson-types/createLessonType', 'POST', { name: 'Barre' }],
  ['lesson type update', () => updateLessonType(4, 'Barre 2'), '/api/lesson-types/updateLessonType/4', 'PUT', { name: 'Barre 2' }],
  ['lesson type deletion', () => deleteLessonType(4), '/api/lesson-types/deleteLessonType/4', 'DELETE'],
  ['session deletion', () => deleteSession(3), '/api/sessions/deleteSession/3', 'DELETE'],
  ['weekly sessions', () => getWeeklySessions('2026-12-22'), '/api/sessions/getWeeklySessions?date=2026-12-22'],
  ['session members', () => getSessionMembers(3), '/api/sessions/getSessionMembers/3'],
  ['session member creation', () => addSessionMember(3, '8'), '/api/sessions/addSessionMember/3', 'POST', { memberId: 8 }],
  ['session member deletion', () => deleteSessionMember(3, 8), '/api/sessions/deleteSessionMember/3/8', 'DELETE'],
  ['dues of a period', () => getDues('2026-12'), '/api/dues/getDues/2026-12'],
  ['due creation', () => createDue({ memberId: '1', period: '2026-12', amount: '1000', isPaid: true }), '/api/dues/createDue', 'POST', { memberId: 1, period: '2026-12', amount: 1000, isPaid: true }],
  ['due deletion', () => deleteDue(1, '2026-12'), '/api/dues/deleteDue/1/2026-12', 'DELETE'],
  ['report', () => getReport('2026-12-22'), '/api/reports/getReport?date=2026-12-22'],
  ['attendance', () => updateAttendance(3, 8, true), '/api/sessions/updateAttendance/3/8', 'PUT', { attended: true }],
  ['body regions', () => getRegions(), '/api/body-map/getRegions'],
  ['member map', () => getMemberMap(3, 30), '/api/body-map/getMemberMap/3?days=30'],
  ['member regions update', () => updateMemberRegions(3, [1], [2]), '/api/body-map/updateMemberRegions/3', 'PUT', { focusRegionIds: [1], careRegionIds: [2] }],
  ['recommendations', () => getRecommendations(3), '/api/body-map/getRecommendations/3'],
  ['member balances', () => getMemberBalances(), '/api/body-map/getMemberBalances'],
  ['program map', () => getProgramMap('2026-12-22'), '/api/body-map/getProgramMap?date=2026-12-22'],
  ['lesson effects', () => getLessonEffects(1), '/api/body-map/getLessonEffects/1'],
  ['lesson effects update', () => updateLessonEffects(1, [{ regionId: 4, intensity: 3 }]), '/api/body-map/updateLessonEffects/1', 'PUT', { effects: [{ regionId: 4, intensity: 3 }] }],
];

for (const [name, call, path, method = 'GET', body] of cases) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () => Response.json({ id: 42 }));
    assert.deepEqual(await call(), { id: 42 });
    assert.equal(transport.mock.callCount(), 1);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, method);
    assert.deepEqual(options.body === undefined ? undefined : JSON.parse(options.body), body);
  });
}

test('read signals are forwarded to the shared transport', async ({ mock }) => {
  let signal;
  mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal;
    return Response.json([]);
  });
  const controller = new AbortController();
  await getMembers({ signal: controller.signal });
  assert.equal(signal.aborted, false);
  controller.abort();
  assert.equal(signal.aborted, true);
});

test('204 response of a deletion is not treated as an error', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
  assert.equal(await deleteMember(7), null);
});

test('service errors preserve transport messages and validation details', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Geçersiz istek', errors: { name: ['Ad zorunludur.'] } }, { status: 400 }),
  );
  await assert.rejects(createMember(''), (error) =>
    error instanceof ApiError && error.status === 400 && error.details[0] === 'Ad zorunludur.',
  );
});

test('page and hook files do not own API endpoints or make requests directly', () => {
  for (const directory of ['pages', 'hooks']) {
    const url = new URL(`../src/${directory}/`, import.meta.url);
    for (const name of readdirSync(url)) {
      const source = readFileSync(new URL(name, url), 'utf8');
      assert.doesNotMatch(source, /\/api\/|\brequest\s*\(|\bfetch\s*\(/, name);
    }
  }
});
