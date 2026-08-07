const express = require('express');
const bcrypt = require('bcryptjs');
const { users } = require('../db/db');

const router = express.Router();

const LEVELS = ['Boshlang\'ich', 'Elementary', 'Pre-Intermediate', 'Intermediate', 'Upper-Intermediate', 'Advanced'];

function redirectForRole(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'support') return '/support/dashboard';
  return '/student/dashboard';
}

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect(redirectForRole(req.session.user.role));
  res.render('public/login', { title: 'Kirish', error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find((u) => u.username === (username || '').trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password || '', user.passwordHash)) {
    return res.status(401).render('public/login', { title: 'Kirish', error: 'Login yoki parol noto\'g\'ri.' });
  }
  req.session.user = {
    id: user.id,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
  };
  res.redirect(redirectForRole(user.role));
});

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect(redirectForRole(req.session.user.role));
  res.render('public/register', { title: 'Ro\'yxatdan o\'tish', error: null, levels: LEVELS, form: {} });
});

router.post('/register', (req, res) => {
  const { firstName, lastName, phone, username, password, level, customLevel } = req.body;
  const cleanUsername = (username || '').trim().toLowerCase();

  if (!firstName || !lastName || !phone || !cleanUsername || !password) {
    return res.status(400).render('public/register', {
      title: 'Ro\'yxatdan o\'tish',
      error: 'Iltimos, barcha majburiy maydonlarni to\'ldiring.',
      levels: LEVELS,
      form: req.body,
    });
  }

  if (users.find((u) => u.username === cleanUsername)) {
    return res.status(400).render('public/register', {
      title: 'Ro\'yxatdan o\'tish',
      error: 'Bu login band. Boshqa login tanlang.',
      levels: LEVELS,
      form: req.body,
    });
  }

  const finalLevel = level === 'boshqa' ? (customLevel || '').trim() || 'Aniqlanmagan' : level;

  const user = users.insert({
    role: 'student',
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    phone: phone.trim(),
    username: cleanUsername,
    passwordHash: bcrypt.hashSync(password, 10),
    level: finalLevel,
    createdAt: new Date().toISOString(),
  });

  req.session.user = {
    id: user.id,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
  };
  res.redirect('/student/dashboard');
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
