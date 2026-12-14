const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createApp } = require('../app');
const { calculateHabitStreaks } = require('../utils/streakUtils');

let mongod;
let server;
let baseUrl;

test('streakUtils: daily habit tracks consecutive days and handles uncompleted today', () => {
  const habit = {
    frequency: 'daily',
    scheduledDays: [],
    createdAt: new Date('2026-12-01T08:00:00Z'),
  };
  const completed = new Set(['2026-12-01', '2026-12-02', '2026-12-03']);

  const beforeTodayDone = calculateHabitStreaks(habit, completed, '2026-12-04');
  assert.equal(beforeTodayDone.currentStreak, 3);
  assert.equal(beforeTodayDone.longestStreak, 3);

  const afterMissedDay = calculateHabitStreaks(habit, completed, '2026-12-05');
  assert.equal(afterMissedDay.currentStreak, 0);
  assert.equal(afterMissedDay.longestStreak, 3);
});

test('streakUtils: selected weekdays ignore unscheduled days', () => {
  // Mon (1), Wed (3), Fri (5)
  const habit = {
    frequency: 'selected',
    scheduledDays: [1, 3, 5],
    createdAt: new Date('2026-12-07T08:00:00Z'), // Monday 2026-12-07
  };
  const completed = new Set([
    '2026-12-07', // Mon
    '2026-12-09', // Wed
    '2026-12-11', // Fri
  ]);

  // Saturday 2026-12-12 (unscheduled) and Sunday 2026-12-13 (unscheduled) keep streak alive
  const sundayStats = calculateHabitStreaks(habit, completed, '2026-12-13');
  assert.equal(sundayStats.currentStreak, 3);
  assert.equal(sundayStats.longestStreak, 3);

  // Monday 2026-12-14 (scheduled, not completed yet) keeps streak at 3
  const mondayMorning = calculateHabitStreaks(habit, completed, '2026-12-14');
  assert.equal(mondayMorning.currentStreak, 3);

  // Tuesday 2026-12-15 (Monday missed) resets currentStreak to 0, longest remains 3
  const tuesdayAfterMiss = calculateHabitStreaks(habit, completed, '2026-12-15');
  assert.equal(tuesdayAfterMiss.currentStreak, 0);
  assert.equal(tuesdayAfterMiss.longestStreak, 3);
});

test('REST API integration tests', async (t) => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    await mongod.stop();
  });

  await t.test('GET /api/health returns connected status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'connected');
  });

  let createdHabitId;
  let completionId;

  await t.test('POST /api/habits validates invalid input and creates valid habit', async () => {
    const badRes = await fetch(`${baseUrl}/api/habits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '   ', frequency: 'selected', scheduledDays: [] }),
    });
    assert.equal(badRes.status, 400);

    const goodRes = await fetch(`${baseUrl}/api/habits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Drink Water',
        description: 'Stay hydrated throughout the day',
        category: 'Health',
        frequency: 'daily',
        target: { value: 2, unit: 'litres' },
      }),
    });
    assert.equal(goodRes.status, 201);
    const body = await goodRes.json();
    assert.equal(body.habit.name, 'Drink Water');
    assert.equal(body.habit.target.value, 2);
    createdHabitId = body.habit._id;
  });

  await t.test('GET /api/habits and PUT /api/habits/:id work with validation', async () => {
    const listRes = await fetch(`${baseUrl}/api/habits?date=2026-12-14`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.habits.length, 1);

    const badIdRes = await fetch(`${baseUrl}/api/habits/not-an-id`);
    assert.equal(badIdRes.status, 400);

    const updateRes = await fetch(`${baseUrl}/api/habits/${createdHabitId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Drink Pure Water', category: 'Fitness' }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.habit.name, 'Drink Pure Water');
    assert.equal(updated.habit.category, 'Fitness');
  });

  await t.test('POST /api/completions marks complete, prevents duplicates, and DELETE undoes it', async () => {
    const completeRes = await fetch(`${baseUrl}/api/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ habitId: createdHabitId, date: '2026-12-14' }),
    });
    assert.equal(completeRes.status, 201);
    const compBody = await completeRes.json();
    completionId = compBody.completion._id;

    // Duplicate prevention
    const dupRes = await fetch(`${baseUrl}/api/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ habitId: createdHabitId, date: '2026-12-14' }),
    });
    assert.equal(dupRes.status, 409);

    // Check progress summary
    const progRes = await fetch(`${baseUrl}/api/progress/summary?date=2026-12-14`);
    assert.equal(progRes.status, 200);
    const progBody = await progRes.json();
    assert.equal(progBody.today.completedTodayCount, 1);
    assert.equal(progBody.today.completionPercentage, 100);
    assert.equal(progBody.habits[0].currentStreak, 1);

    // Undo completion
    const delCompRes = await fetch(`${baseUrl}/api/completions/${completionId}`, {
      method: 'DELETE',
    });
    assert.equal(delCompRes.status, 200);

    const afterUndoRes = await fetch(`${baseUrl}/api/completions?date=2026-12-14`);
    const afterUndoBody = await afterUndoRes.json();
    assert.equal(afterUndoBody.count, 0);
  });

  await t.test('DELETE /api/habits/:id deletes habit and returns 404 on subsequent GET', async () => {
    const delRes = await fetch(`${baseUrl}/api/habits/${createdHabitId}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);

    const getRes = await fetch(`${baseUrl}/api/habits/${createdHabitId}`);
    assert.equal(getRes.status, 404);
  });
});
