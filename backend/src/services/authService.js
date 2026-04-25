const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepo = require('../repositories/userRepository');

const register = async ({ name, email, password, role }) => {
  if (userRepo.findByEmail(email)) throw new Error('Email already in use');
  const hashed = await bcrypt.hash(password, 10);
  const id = userRepo.create({ name, email, password: hashed, role });
  return userRepo.findById(id);
};

const login = async ({ email, password }) => {
  const user = userRepo.findByEmail(email);
  if (!user) throw new Error('Invalid credentials');
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('Invalid credentials');
  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'dev_secret_key',
    { expiresIn: '7d' }
  );
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
};

module.exports = { register, login };
