// End-to-end CRUD check against a RUNNING server (npm run dev in /server first).
// Usage: npm run test:crud     (optional: API_URL=http://localhost:5000/api)
const BASE = process.env.API_URL || 'http://localhost:5000/api';
let passed = 0;

async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json() };
}
function check(name, cond, extra) {
  if (!cond) {
    console.error(`FAIL  ${name}`, extra ?? '');
    process.exit(1);
  }
  passed += 1;
  console.log(`PASS  ${name}`);
}

(async () => {
  let r = await call('POST', '/tasks', { title: '  Test task  ', priority: 'High', dueDate: '2026-12-31' });
  check('CREATE returns 201', r.status === 201, r.json);
  const id = r.json.data._id;
  check('CREATE trims title + keeps priority', r.json.data.title === 'Test task' && r.json.data.priority === 'High');
  check('CREATE default status is Pending', r.json.data.status === 'Pending');

  r = await call('POST', '/tasks', { title: '' });
  check('CREATE without title returns 400', r.status === 400 && r.json.details[0].field === 'title');

  r = await call('GET', `/tasks/${id}`);
  check('READ one returns 200', r.status === 200 && r.json.data._id === id);

  r = await call('GET', '/tasks?search=test&status=Pending');
  check('READ list with search + filter', r.status === 200 && r.json.data.some((t) => t._id === id));

  r = await call('PUT', `/tasks/${id}`, { title: 'Updated task', status: 'Completed', priority: 'Low' });
  check('UPDATE returns 200 with new values', r.status === 200 && r.json.data.status === 'Completed' && r.json.data.title === 'Updated task');

  r = await call('GET', '/tasks/stats');
  check('STATS returns counts', r.status === 200 && r.json.data.completed >= 1);

  r = await call('GET', '/tasks/not-an-id');
  check('Invalid ObjectId returns 400', r.status === 400);

  r = await call('GET', '/tasks?status[$ne]=x');
  check('Operator injection rejected', r.status === 400);

  r = await call('DELETE', `/tasks/${id}`);
  check('DELETE returns 200', r.status === 200);

  r = await call('GET', `/tasks/${id}`);
  check('READ after DELETE returns 404', r.status === 404);

  console.log(`\nAll ${passed} checks passed.`);
})().catch((e) => {
  console.error('Test run failed (is the server running?):', e.message);
  process.exit(1);
});
