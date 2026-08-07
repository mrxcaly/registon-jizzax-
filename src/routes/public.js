const express = require('express');
const { getPageContent, courses } = require('../db/db');

const router = express.Router();

router.get('/', (req, res) => {
  const content = getPageContent('home');
  res.render('public/home', { title: 'Bosh sahifa', content, courses: courses.all().slice(0, 3) });
});

router.get('/kurslar', (req, res) => {
  res.render('public/kurslar', { title: 'Kurslar', courses: courses.all() });
});

router.get('/galereya', (req, res) => {
  res.render('public/galereya', { title: 'Galereya' });
});

router.get('/biz-haqimizda', (req, res) => {
  const content = getPageContent('about');
  res.render('public/biz-haqimizda', { title: 'Biz haqimizda', content });
});

router.get('/aloqa', (req, res) => {
  const content = getPageContent('contact');
  res.render('public/aloqa', { title: 'Aloqa', content, sent: req.query.sent === '1' });
});

router.post('/aloqa', (req, res) => {
  res.redirect('/aloqa?sent=1');
});

module.exports = router;
