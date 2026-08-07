const express = require('express');
const { requireRole } = require('../middleware/auth');
const { requests } = require('../db/db');

const router = express.Router();
router.use(requireRole('support'));

function isToday(isoDate) {
  if (!isoDate) return false;
  const d = new Date(isoDate);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

router.get('/dashboard', (req, res) => {
  const supportId = req.session.user.id;
  const all = requests.filter((r) => r.supportId === supportId);
  const pending = all
    .filter((r) => r.status === 'pending')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const arrivedToday = all.filter((r) => r.status === 'arrived' && isToday(r.arrivedAt)).length;

  res.render('support/dashboard', {
    title: 'Support paneli',
    pending,
    arrivedToday,
    totalPending: pending.length,
  });
});

router.post('/arizalar/:id/keldi', (req, res) => {
  const supportId = req.session.user.id;
  const record = requests.findById(req.params.id);
  if (!record || record.supportId !== supportId) {
    return res.status(404).render('error', { title: 'Topilmadi', message: 'Ariza topilmadi.' });
  }
  const updated = requests.update(record.id, { status: 'arrived', arrivedAt: new Date().toISOString() });

  const io = req.app.get('io');
  io.to('admin').emit('request-arrived', updated);

  res.redirect('/support/dashboard');
});

router.get('/tarix', (req, res) => {
  const supportId = req.session.user.id;
  const history = requests
    .filter((r) => r.supportId === supportId && r.status === 'arrived')
    .sort((a, b) => new Date(b.arrivedAt) - new Date(a.arrivedAt));
  res.render('support/tarix', { title: 'Qabul tarixi', history });
});

module.exports = router;
