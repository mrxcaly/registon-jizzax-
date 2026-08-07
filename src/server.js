require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const http = require('http');
const { Server } = require('socket.io');

const { attachUser } = require('./middleware/auth');
const { getPageContent } = require('./db/db');
const publicRoutes = require('./routes/public');
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/student');
const supportRoutes = require('./routes/support');
const adminRoutes = require('./routes/admin');
const registerSockets = require('./sockets');
const seed = require('./db/seed');

seed();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/vendor/three', express.static(path.join(__dirname, '..', 'node_modules', 'three', 'build')));
app.use('/vendor/chartjs', express.static(path.join(__dirname, '..', 'node_modules', 'chart.js', 'dist')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'registon-jizzax-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 12 },
  })
);

app.set('io', io);
app.use(attachUser);
app.use((req, res, next) => {
  res.locals.siteContact = getPageContent('contact');
  res.locals.siteFooterText = getPageContent('footer').text;
  next();
});

app.use('/', publicRoutes);
app.use('/', authRoutes);
app.use('/student', studentRoutes);
app.use('/support', supportRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).render('error', { title: 'Sahifa topilmadi', message: 'Siz izlagan sahifa mavjud emas.' });
});

registerSockets(io);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Registon Jizzax filiali sayti http://localhost:${PORT} manzilida ishga tushdi`);
});
