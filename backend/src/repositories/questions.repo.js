const db = require('../config/db');

function listBySetId(setId) {
  return db
    .query('SELECT * FROM questions WHERE set_id = $1 ORDER BY position ASC, id ASC', [setId])
    .then((r) => r.rows);
}

function findById(id) {
  return db.query('SELECT * FROM questions WHERE id = $1', [id]).then((r) => r.rows[0]);
}

function create(setId, { question_text, question_type, position, is_required }) {
  return db
    .query(
      `INSERT INTO questions (set_id, question_text, question_type, position, is_required)
       VALUES ($1, $2, $3, COALESCE($4, 0), COALESCE($5, true))
       RETURNING *`,
      [setId, question_text, question_type, position, is_required]
    )
    .then((r) => r.rows[0]);
}

function update(id, { question_text, question_type, position, is_required }) {
  return db
    .query(
      `UPDATE questions
       SET question_text = COALESCE($2, question_text),
           question_type = COALESCE($3, question_type),
           position = COALESCE($4, position),
           is_required = COALESCE($5, is_required),
           updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [id, question_text, question_type, position, is_required]
    )
    .then((r) => r.rows[0]);
}

function remove(id) {
  return db.query('DELETE FROM questions WHERE id = $1', [id]);
}

module.exports = { listBySetId, findById, create, update, remove };
