const bcrypt = require('bcrypt');
const User = require('../models/User');

const SALT_ROUNDS = 10;
const REQUIRED = ['user_id', 'user_firstName', 'user_lastName', 'user_email', 'user_password', 'user_birthdate', 'user_phoneNumber'];
// שדות שמותר לעדכן בעריכת פרופיל
const EDITABLE = ['user_firstName', 'user_lastName', 'user_phoneNumber', 'user_image', 'user_address',
  'user_allergies', 'user_kosher', 'user_about', 'user_birthdate'];

const pick = (obj, keys) => Object.fromEntries(keys.filter(k => obj[k] !== undefined).map(k => [k, obj[k]]));

// POST /api/Users/Register
const register = async (req, res) => {
  const body = req.body || {};
  const missing = REQUIRED.filter(f => !body[f]);
  if (missing.length) {
    return res.status(422).json({ success: false, message: 'Missing fields', fields: missing });
  }

  const email = String(body.user_email).toLowerCase().trim();
  if (await User.exists({ user_email: email })) {
    return res.status(409).json({ success: false, message: 'A user with this email already exists' });
  }

  const user = await User.create({
    ...pick(body, [...REQUIRED, ...EDITABLE]),
    user_email: email,
    user_password: await bcrypt.hash(String(body.user_password), SALT_ROUNDS)
  });

  res.status(201).json({ success: true, message: 'User registered successfully', user });
};

// POST /api/Users/Login
const login = async (req, res) => {
  const { user_email, user_password } = req.body || {};
  if (!user_email || !user_password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = await User.findOne({ user_email: String(user_email).toLowerCase().trim() }).select('+user_password');
  // אותה הודעה בשני המקרים, כדי לא לגלות אם האימייל קיים
  if (!user || !(await bcrypt.compare(String(user_password), user.user_password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  res.status(200).json({ success: true, message: 'Logged in', user });
};

// GET /api/Users/:id
const getUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.status(200).json({ success: true, user });
};

// PUT /api/Users/Edit/:id
const editUser = async (req, res) => {
  const updates = pick(req.body || {}, EDITABLE);
  if (req.body?.user_password) {
    updates.user_password = await bcrypt.hash(String(req.body.user_password), SALT_ROUNDS);
  }

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.status(200).json({ success: true, message: 'User updated', user });
};

module.exports = { register, login, getUser, editUser };
