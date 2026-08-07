const express = require('express');
const { requireRole } = require('../middleware/auth');
const { users, requests } = require('../db/db');

const router = express.Router();
router.use(requireRole('student'));

const LEVELS = ['Boshlang\'ich', 'Elementary', 'Pre-Intermediate', 'Intermediate', 'Upper-Intermediate', 'Advanced'];

router.get('/dashboard', (req, res) => {
  const myRequests = requests.filter((r) => r.studentId === req.session.user.id);
  const pending = myRequests.filter((r) => r.status === 'pending').length;
  const arrived = myRequests.filter((r) => r.status === 'arrived').length;
  res.render('student/dashboard', { title: 'Kabinet', pending, arrived, total: myRequests.length });
});

router.get('/ariza', (req, res) => {
  const teachers = users.filter((u) => u.role === 'support');
  res.render('student/ariza', { title: 'Ariza yuborish', teachers, levels: LEVELS, sent: false });
});

router.post('/ariza', (req, res) => {
  const { supportId, level, customLevel, message } = req.body;
  const teacher = users.findById(supportId);
  const student = req.session.user;
  const finalLevel = level === 'boshqa' ? (customLevel || '').trim() || 'Aniqlanmagan' : level;

  if (!teacher || teacher.role !== 'support') {
    const teachers = users.filter((u) => u.role === 'support');
    return res.status(400).render('student/ariza', {
      title: 'Ariza yuborish',
      teachers,
      levels: LEVELS,
      sent: false,
      error: 'Iltimos, support teacherni tanlang.',
    });
  }

  const record = requests.insert({
    studentId: student.id,
    studentName: `${student.firstName} ${student.lastName}`,
    supportId: teacher.id,
    level: finalLevel,
    message: (message || '').trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
    arrivedAt: null,
  });

  const io = req.app.get('io');
  io.to(`support-${teacher.id}`).emit('new-request', record);
  io.to('admin').emit('new-request', record);

  const teachers = users.filter((u) => u.role === 'support');
  res.render('student/ariza', { title: 'Ariza yuborish', teachers, levels: LEVELS, sent: true });
});

router.get('/arizalarim', (req, res) => {
  const myRequests = requests
    .filter((r) => r.studentId === req.session.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((r) => ({ ...r, teacher: users.findById(r.supportId) }));
  res.render('student/arizalarim', { title: 'Mening arizalarim', requestsList: myRequests });
});

router.get('/profil', (req, res) => {
  const me = users.findById(req.session.user.id);
  res.render('student/profil', { title: 'Profil', me });
});

module.exports = router;
