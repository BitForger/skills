const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const session = require('express-session');
const SqliteStore = require('./lib/sessionStore');
const { requireAuth } = require('./lib/auth');
const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const profileRoutes = require('./routes/profile');
const serviceRoutes = require('./routes/service');
const adminRoutes = require('./routes/admin');
const { mobileAuth } = require('./lib/mobileAuth');

const app = express();
app.set('trust proxy', '10.0.0.0/8');
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(session({
  store: new SqliteStore(),
  secret: require('./lib/config').sessionSecret,
  name: '__Host-sid',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: false, secure: true, sameSite: 'lax', path: '/', maxAge: 8 * 60 * 60 * 1000 },
}));

app.use('/auth', authRoutes);
app.use('/service', serviceRoutes);
app.use('/admin', adminRoutes);
app.use(mobileAuth);
app.use(requireAuth);
app.use('/notes', notesRoutes);
app.use('/profile', profileRoutes);

app.listen(process.env.PORT || 3000);
