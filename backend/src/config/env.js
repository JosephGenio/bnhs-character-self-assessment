require('dotenv').config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

module.exports = {
  port: parseInt(process.env.PORT || '4000', 10),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10),
  adminCorsOrigin: process.env.ADMIN_CORS_ORIGIN || 'http://localhost:5173',
  publicCorsOrigin: process.env.PUBLIC_CORS_ORIGIN || 'http://localhost:5174',
  publicFrontendBaseUrl: process.env.PUBLIC_FRONTEND_BASE_URL || 'http://localhost:5174',
};
