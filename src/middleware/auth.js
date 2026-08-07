function attachUser(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  next();
}

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.redirect('/login');
    }
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).render('error', {
        title: 'Ruxsat yo‘q',
        message: 'Sizda bu sahifani ko‘rish uchun ruxsat mavjud emas.',
      });
    }
    next();
  };
}

module.exports = { attachUser, requireAuth, requireRole };
