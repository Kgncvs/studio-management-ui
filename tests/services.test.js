// Gerçek sunucuya bağlanmadan servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { API_URL, ApiError } from '../src/api.js';
import { getDashboardSummary } from '../src/services/dashboard.service.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom,
} from '../src/services/catalog.service.js';
import { toCsv } from '../src/utils/csv.js';
import { sortMembers } from '../src/utils/memberSort.js';
import { phoneLabel } from '../src/utils/phone.js';
import { validTheme } from '../src/utils/theme.js';
import { initials } from '../src/utils/initials.js';
import { durationLabel, periodLabel, shiftDate, weekDays } from '../src/utils/dates.js';
import { getCollectionReport, getOccupancyReport, getTrainerEarnings } from '../src/services/report.service.js';
import {
  addSessionMember, copyWeek, createSession, deleteSession, getSessionById, getSessionMembers, getSessions, getTodaySessions,
  removeSessionMember, updateAttendance, updateSession,
} from '../src/services/session.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee,
} from '../src/services/trainer.service.js';
import {
  createMember, createMemberDue, createPeriodDues, deleteMember, deleteMemberDue, getDues, getMemberById, getMemberSummary, getMemberDue, getMemberLessons, getMemberMonthlyFee, getMembers,
  updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee,
} from '../src/services/member.service.js';

const sessionValues = { date: '2026-12-17', time: '19:30', lessonTypeId: '2', roomId: '3', trainerId: '4', durationMinutes: '90' };
const sessionBody = { date: '2026-12-17', time: '19.30', lessonTypeId: 2, roomId: 3, trainerId: 4, durationMinutes: 90 };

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
  ['member creation', () => createMember({ name: '  Ada Yılmaz  ', phone: ' 0500 123 45 67 ', joinedOn: '2026-12-01', monthlyFee: '1800.5' }), '/api/members/createMember', 'POST', { name: 'Ada Yılmaz', phone: '0500 123 45 67', joinedOn: '2026-12-01', monthlyFee: 1800.5 }],
  ['member update', () => updateMember(1, { name: '  Ada Yılmaz  ', phone: '', joinedOn: '' }), '/api/members/updateMember/1', 'PUT', { name: 'Ada Yılmaz', phone: null, joinedOn: null, monthlyFee: null }],
  ['member lessons', () => getMemberLessons(1), '/api/members/getMemberLessons/1'],
  ['empty member lessons update', () => updateMemberLessons(1, []), '/api/members/updateMemberLessons/1', 'PUT', { lessonTypeIds: [] }],
  ['member monthly fee', () => getMemberMonthlyFee(1), '/api/members/getMemberMonthlyFee/1'],
  ['member monthly fee update', () => updateMemberMonthlyFee(1, '1200.5'), '/api/members/updateMemberMonthlyFee/1', 'PUT', { monthlyFee: 1200.5 }],
  ['member period due', () => getMemberDue(1, '2026-12'), '/api/members/getMemberDue/1/2026-12'],
  ['unpaid member period due update', () => updateMemberDue(1, '2026-12', { amount: '1200.5', isPaid: false }), '/api/members/updateMemberDue/1/2026-12', 'PUT', { amount: 1200.5, isPaid: false }],
  ['member deletion by id', () => deleteMember(7), '/api/members/deleteMember/7', 'DELETE'],
  ['all dues', () => getDues({ period: '', isPaid: '' }), '/api/members/getDues'],
  ['filtered dues', () => getDues({ period: '2026-12', isPaid: 'false' }), '/api/members/getDues?period=2026-12&isPaid=false'],
  ['due creation with the monthly fee', () => createMemberDue(1, { period: '2026-12', amount: '', isPaid: false }), '/api/members/createMemberDue/1', 'POST', { period: '2026-12', amount: null, isPaid: false }],
  ['due creation with an amount', () => createMemberDue(1, { period: '2026-12', amount: '0', isPaid: true }), '/api/members/createMemberDue/1', 'POST', { period: '2026-12', amount: 0, isPaid: true }],
  ['due deletion', () => deleteMemberDue(1, '2026-12'), '/api/members/deleteMemberDue/1/2026-12', 'DELETE'],
  ['room creation', () => createRoom({ name: ' Salon 4 ', capacity: '6' }), '/api/rooms/createRoom', 'POST', { name: 'Salon 4', capacity: 6 }],
  ['room update', () => updateRoom(3, { id: 3, name: 'Kafes Salonu', capacity: 8 }), '/api/rooms/updateRoom/3', 'PUT', { name: 'Kafes Salonu', capacity: 8 }],
  ['room deletion', () => deleteRoom(3), '/api/rooms/deleteRoom/3', 'DELETE'],
  ['lesson type creation', () => createLessonType({ name: ' Kick Boks ' }), '/api/lesson-types/createLessonType', 'POST', { name: 'Kick Boks' }],
  ['lesson type update', () => updateLessonType(2, { name: 'Kick Boks' }), '/api/lesson-types/updateLessonType/2', 'PUT', { name: 'Kick Boks' }],
  ['lesson type deletion', () => deleteLessonType(2), '/api/lesson-types/deleteLessonType/2', 'DELETE'],
  ['trainer creation', () => createTrainer({ name: ' Ece ', hourlyFee: '350' }), '/api/trainers/createTrainer', 'POST', { name: 'Ece', hourlyFee: 350 }],
  ['trainer update', () => updateTrainer(2, { name: 'Deniz' }), '/api/trainers/updateTrainer/2', 'PUT', { name: 'Deniz' }],
  ['trainer deletion', () => deleteTrainer(2), '/api/trainers/deleteTrainer/2', 'DELETE'],
  ['weekly sessions', () => getSessions({ date: '2026-12-14', endDate: '2026-12-20' }), '/api/sessions/getSessions?date=2026-12-14&endDate=2026-12-20'],
  ['session deletion', () => deleteSession(3), '/api/sessions/deleteSession/3', 'DELETE'],
  ['session members', () => getSessionMembers(3), '/api/sessions/getSessionMembers/3'],
  ['session registration', () => addSessionMember(3, '5'), '/api/sessions/addSessionMember/3', 'POST', { memberId: 5 }],
  ['session registration removal', () => removeSessionMember(3, 5), '/api/sessions/removeSessionMember/3/5', 'DELETE'],
  ['attendance mark', () => updateAttendance(3, 5, false), '/api/sessions/updateAttendance/3/5', 'PUT', { attended: false }],
  ['collection report', () => getCollectionReport('2026-12-20'), '/api/reports/getCollectionReport?date=2026-12-20'],
  ['occupancy of this week', () => getOccupancyReport(), '/api/reports/getOccupancyReport'],
  ['occupancy of a range', () => getOccupancyReport({ date: '2026-12-14', endDate: '2026-12-20' }), '/api/reports/getOccupancyReport?date=2026-12-14&endDate=2026-12-20'],
  ['trainer earnings', () => getTrainerEarnings('2026-12'), '/api/reports/getTrainerEarnings?period=2026-12'],
  ['member summary', () => getMemberSummary(4), '/api/members/getMemberSummary/4'],
  ['dues for every member', () => createPeriodDues('2027-01'), '/api/members/createPeriodDues', 'POST', { period: '2027-01' }],
  ['week copy', () => copyWeek({ sourceDate: '2026-12-14', targetDate: '2026-12-21' }), '/api/sessions/copyWeek', 'POST', { sourceDate: '2026-12-14', targetDate: '2026-12-21' }],
];

for (const [name, call, path, method = 'GET', body] of cases) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () => Response.json({ id: 42 }));
    assert.deepEqual(await call(), { id: 42 });
    assert.equal(transport.mock.callCount(), 1);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, method);
    // API gövdeyi ancak bu başlıkla JSON olarak okur.
    assert.equal(options.headers['Content-Type'], body === undefined ? undefined : 'application/json');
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

test('service errors preserve transport messages and validation details', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Geçersiz istek', errors: { name: ['Ad zorunludur.'] } }, { status: 400 }),
  );
  await assert.rejects(createMember({ name: '' }), (error) =>
    error instanceof ApiError && error.status === 400 && error.details[0] === 'Ad zorunludur.',
  );
});

test('a 204 response without a body is a success', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
  assert.equal(await deleteMember(7), null);
});

test('a conflict keeps the reason sent by the API', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => Response.json({ detail: 'Bu salona bağlı 2 oturum var.' }, { status: 409 }));
  await assert.rejects(deleteRoom(1), (error) => error.status === 409 && error.message === 'Bu salona bağlı 2 oturum var.');
});

test('a lost answer to a write warns that it may have been saved', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => { throw new TypeError('fetch failed'); });
  await assert.rejects(createMember({ name: 'Ada' }), (error) => error.status === 0 && /kaydedilmiş olabilir/.test(error.message));
  await assert.rejects(getMembers(), (error) => error.status === 0 && !/kaydedilmiş olabilir/.test(error.message));
});

test('a timeout and an unreadable answer are explained', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => { throw new DOMException('süre doldu', 'TimeoutError'); });
  await assert.rejects(getMembers(), /15 saniye/);
  mock.method(globalThis, 'fetch', async () => new Response('<html>', { status: 201 }));
  await assert.rejects(createMember({ name: 'Ada' }), /JSON.*kaydedilmiş olabilir/);
});

test('phone numbers are grouped only in the local format', () => {
  assert.deepEqual(['05001234567', '+4915112345678', null].map(phoneLabel), ['0500 123 45 67', '+4915112345678', '']);
});

test('members are sorted by Turkish name, join date or fee without changing the source', () => {
  const list = [
    { id: 1, name: 'Zeynep', joinedOn: '2026-09-01', monthlyFee: 1800 },
    { id: 2, name: 'Çiğdem', joinedOn: null, monthlyFee: 1500 },
    { id: 3, name: 'Cem', joinedOn: '2026-12-01', monthlyFee: 2200 },
    { id: 4, name: 'Deniz', joinedOn: '2026-10-01', monthlyFee: 1800 },
  ];
  const ids = (sortId) => sortMembers(list, sortId).map((member) => member.id);
  assert.deepEqual(['name', 'name-desc', 'joined-desc', 'joined', 'fee-desc', 'fee'].map(ids),
    [[3, 2, 4, 1], [1, 4, 2, 3], [3, 4, 1, 2], [1, 4, 3, 2], [3, 4, 1, 2], [2, 4, 1, 3]]);
  assert.deepEqual(list.map((member) => member.id), [1, 2, 3, 4]);
});

test('initials and durations follow Turkish writing', () => {
  assert.deepEqual([initials('irem doğan'), initials('Ece')], ['İD', 'E']);
  assert.deepEqual([durationLabel(135), durationLabel(60), durationLabel(0)], ['2 sa 15 dk', '1 sa', '0 dk']);
});

test('weeks start on Monday and cross month and year ends', () => {
  assert.deepEqual([weekDays('2026-12-20')[0], weekDays('2026-12-20')[6]], ['2026-12-14', '2026-12-20']);
  assert.deepEqual([weekDays('2027-01-01')[0], weekDays('2027-01-01')[6]], ['2026-12-28', '2027-01-03']);
  assert.equal(shiftDate('2028-02-28', 1), '2028-02-29');
  assert.equal(periodLabel('2026-12'), 'Aralık 2026');
});

test('CSV quotes separators, uses decimal commas and disarms formulas', () => {
  assert.equal(toCsv([['Ad;Soyad', 1200.5], ['=1+1', 'A "B"']]), '"Ad;Soyad";1200,5\r\n\'=1+1;"A ""B""' + '"');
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

test('eski tema seçimi yeni adına çevrilir, bilinmeyen ad kullanılmaz', () => {
  assert.equal(validTheme('light'), 'kobalt');
  assert.equal(validTheme('dark'), 'lime');
  assert.equal(validTheme('turuncu'), 'turuncu');
  assert.equal(validTheme('mor'), 'mor');
  assert.equal(validTheme('pembe'), null);
  assert.equal(validTheme('constructor'), null);
  assert.equal(validTheme(null), null);
});
