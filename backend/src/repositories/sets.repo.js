const db = require('../config/db');

function listAll() {
  return db
    .query(`
      SELECT
        s.*,
        COUNT(sr.id)::int AS submission_count
      FROM questionnaire_sets s
      LEFT JOIN student_responses sr ON sr.set_id = s.id
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `)
    .then((r) => r.rows);
}

function findById(id) {
  return db.query('SELECT * FROM questionnaire_sets WHERE id = $1', [id]).then((r) => r.rows[0]);
}

function create({ title, description }) {
  return db
    .query(
      'INSERT INTO questionnaire_sets (title, description) VALUES ($1, $2) RETURNING *',
      [title, description || null]
    )
    .then((r) => r.rows[0]);
}

function updateMeta(id, { title, description }) {
  return db
    .query(
      `UPDATE questionnaire_sets
       SET title = COALESCE($2, title),
           description = COALESCE($3, description),
           updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [id, title, description]
    )
    .then((r) => r.rows[0]);
}

function remove(id) {
  return db.query('DELETE FROM questionnaire_sets WHERE id = $1', [id]);
}

function publish(id, { targetUrl, qrData }) {
  return db
    .query(
      `UPDATE questionnaire_sets
       SET is_published = true,
           published_at = now(),
           qr_code_target_url = $2,
           qr_code_data = $3,
           updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [id, targetUrl, qrData]
    )
    .then((r) => r.rows[0]);
}

module.exports = { listAll, findById, create, updateMeta, remove, publish };
