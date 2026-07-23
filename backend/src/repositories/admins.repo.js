const db = require('../config/db');

function findByEmail(email) {
  return db.query('SELECT * FROM admins WHERE email = $1', [email]).then((r) => r.rows[0]);
}

function create({ email, passwordHash }) {
  return db
    .query(
      'INSERT INTO admins (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
      [email, passwordHash]
    )
    .then((r) => r.rows[0]);
}

module.exports = { findByEmail, create };
