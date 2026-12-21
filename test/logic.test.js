import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../logic.js';

test('janeiro de 2027 tem 31 dias e começa na sexta', () => {
  const days = L.monthDays(new Date(2027, 0, 10));
  assert.equal(days.length, 31);
  assert.equal(days[0].getDay(), 5);
});

test('semana atravessa a virada do ano', () => {
  const w = L.weekDays(new Date(2027, 0, 1)).map(L.dayKey);
  assert.equal(w[0], '2026-12-27');
  assert.equal(w[6], '2027-01-02');
});

test('somar mês não pula fevereiro', () => {
  assert.equal(L.dayKey(L.addMonths(new Date(2027, 0, 31), 1)), '2027-02-28');
  assert.equal(L.dayKey(L.addMonths(new Date(2027, 0, 15), -1)), '2026-12-15');
});

test('marca cicla, soma no total do mês e volta a vazio', () => {
  const s = L.emptyState();
  s.habits.push({ id: 'a', name: 'Ler' });
  assert.equal(L.cycleMark(s, 'a', '2027-01-05'), L.DONE);
  L.cycleMark(s, 'a', '2027-02-01');
  assert.equal(L.cycleMark(s, 'a', '2027-01-05'), L.MINIMUM);
  assert.equal(L.monthTotal(s, 'a', new Date(2027, 0, 1)), 1);
  assert.equal(L.cycleMark(s, 'a', '2027-01-05'), L.EMPTY);
  assert.equal('2027-01-05' in s.marks, false);
});

test('excluir hábito apaga só as marcas dele', () => {
  const s = { ...L.emptyState(), habits: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], marks: { '2027-01-01': { a: 1, b: 2 }, '2027-01-02': { a: 1 } } };
  L.removeHabit(s, 'a');
  assert.deepEqual(s.habits.map((h) => h.id), ['b']);
  assert.deepEqual(s.marks, { '2027-01-01': { b: 2 } });
});

test('mover respeita os limites', () => {
  const s = { ...L.emptyState(), habits: [{ id: 'a' }, { id: 'b' }] };
  L.moveHabit(s, 'a', -1);
  assert.equal(s.habits[0].id, 'a');
  L.moveHabit(s, 'a', 1);
  assert.equal(s.habits[0].id, 'b');
});

test('backup vai e volta, descarta lixo e recusa outro arquivo', () => {
  const s = { ...L.emptyState(), habits: [{ id: 'a', name: 'A' }], marks: { '2027-01-01': { a: 1 } }, notes: { '2027-01': 'oi' } };
  assert.deepEqual(L.parseBackup(JSON.stringify(s)), s);
  s.marks['2027-01-02'] = { a: 9, zzz: 1 };
  assert.equal('2027-01-02' in L.parseBackup(JSON.stringify(s)).marks, false);
  assert.throws(() => L.parseBackup('{"foo":1}'));
  assert.throws(() => L.parseBackup('nada'));
});
