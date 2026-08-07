const express = require('express');
const bcrypt = require('bcryptjs');
const { requireRole } = require('../middleware/auth');
const { users, requests, courses, getPageContent, setContent } = require('../db/db');

const router = express.Router();
router.use(requireRole('admin'));

function dateKey(iso) {
  return new Date(iso).toISOString().slice(0, 10);
}

function lastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

router.get('/dashboard', (req, res) => {
  const teachers = users.filter((u) => u.role === 'support');
  const allRequests = requests.all();
  const arrived = allRequests.filter((r) => r.status === 'arrived');

  const today = new Date().toISOString().slice(0, 10);
  const todayCountByTeacher = teachers.map((t) => ({
    teacher: t,
    count: arrived.filter((r) => r.supportId === t.id && dateKey(r.arrivedAt) === today).length,
  }));

  const days = lastNDays(7);
  const chartLabels = days;
  const chartDatasets = teachers.map((t) => ({
    label: `${t.firstName} ${t.lastName}`,
    data: days.map((day) => arrived.filter((r) => r.supportId === t.id && dateKey(r.arrivedAt) === day).length),
  }));

  res.render('admin/dashboard', {
    title: 'Admin — statistika',
    teachers,
    todayCountByTeacher,
    totalToday: todayCountByTeacher.reduce((sum, x) => sum + x.count, 0),
    totalPending: allRequests.filter((r) => r.status === 'pending').length,
    totalArrivedAllTime: arrived.length,
    totalStudents: users.filter((u) => u.role === 'student').length,
    chartLabels,
    chartDatasets,
  });
});

router.get('/parol', (req, res) => {
  res.render('admin/parol', { title: 'Parolni o\'zgartirish', error: null, success: false });
});

router.post('/parol', (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const me = users.findById(req.session.user.id);

  if (!bcrypt.compareSync(currentPassword || '', me.passwordHash)) {
    return res.status(400).render('admin/parol', { title: 'Parolni o\'zgartirish', error: 'Joriy parol noto\'g\'ri.', success: false });
  }

  if (!newPassword || newPassword.length < 4) {
    return res.status(400).render('admin/parol', { title: 'Parolni o\'zgartirish', error: 'Yangi parol kamida 4 belgidan iborat bo\'lishi kerak.', success: false });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).render('admin/parol', { title: 'Parolni o\'zgartirish', error: 'Yangi parol va tasdiqlash mos emas.', success: false });
  }

  users.update(me.id, { passwordHash: bcrypt.hashSync(newPassword, 10) });
  res.render('admin/parol', { title: 'Parolni o\'zgartirish', error: null, success: true });
});

router.get('/teacherlar', (req, res) => {
  const teachers = users.filter((u) => u.role === 'support');
  res.render('admin/teacherlar', { title: 'Support teacherlar', teachers, error: null });
});

router.post('/teacherlar', (req, res) => {
  const { firstName, lastName, phone, username, password } = req.body;
  const cleanUsername = (username || '').trim().toLowerCase();

  if (!firstName || !lastName || !username || !password) {
    const teachers = users.filter((u) => u.role === 'support');
    return res.status(400).render('admin/teacherlar', {
      title: 'Support teacherlar',
      teachers,
      error: 'Barcha majburiy maydonlarni to\'ldiring.',
    });
  }

  if (users.find((u) => u.username === cleanUsername)) {
    const teachers = users.filter((u) => u.role === 'support');
    return res.status(400).render('admin/teacherlar', {
      title: 'Support teacherlar',
      teachers,
      error: 'Bu login band.',
    });
  }

  users.insert({
    role: 'support',
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    phone: (phone || '').trim(),
    username: cleanUsername,
    passwordHash: bcrypt.hashSync(password, 10),
    level: null,
    createdAt: new Date().toISOString(),
  });

  res.redirect('/admin/teacherlar');
});

router.post('/teacherlar/:id/delete', (req, res) => {
  const teacher = users.findById(req.params.id);
  if (teacher && teacher.role === 'support') {
    users.remove(teacher.id);
  }
  res.redirect('/admin/teacherlar');
});

router.get('/arizalar', (req, res) => {
  const all = requests
    .all()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((r) => ({ ...r, teacher: users.findById(r.supportId) }));
  res.render('admin/arizalar', { title: 'Barcha arizalar', requestsList: all });
});

router.get('/sahifalar', (req, res) => {
  res.render('admin/sahifalar', {
    title: 'Sahifalarni tahrirlash',
    home: getPageContent('home'),
    about: getPageContent('about'),
    contact: getPageContent('contact'),
    footer: getPageContent('footer'),
    courses: courses.all(),
    saved: req.query.saved === '1',
  });
});

router.post('/sahifalar/matn', (req, res) => {
  const { pageKey, sectionKey, body } = req.body;
  setContent(pageKey, sectionKey, body);
  res.redirect('/admin/sahifalar?saved=1');
});

router.post('/sahifalar/kurslar', (req, res) => {
  const { title, level, duration, description } = req.body;
  if (title && description) {
    courses.insert({ title, level, duration, description, updatedAt: new Date().toISOString() });
  }
  res.redirect('/admin/sahifalar?saved=1');
});

router.post('/sahifalar/kurslar/:id/delete', (req, res) => {
  courses.remove(req.params.id);
  res.redirect('/admin/sahifalar?saved=1');
});

module.exports = router;
