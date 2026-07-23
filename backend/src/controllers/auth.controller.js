const admins = require('../repositories/admins.repo');
const password = require('../utils/password');
const jwt = require('../utils/jwt');
const AppError = require('../utils/AppError');
const { loginSchema } = require('../utils/validate');

async function login(req, res) {
  const { email, password: plainPassword } = loginSchema.parse(req.body);

  const admin = await admins.findByEmail(email);
  if (!admin) {
    throw new AppError(401, 'Invalid email or password');
  }

  const valid = await password.compare(plainPassword, admin.password_hash);
  if (!valid) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = jwt.sign({ sub: admin.id, email: admin.email });
  res.json({ token });
}

module.exports = { login };
