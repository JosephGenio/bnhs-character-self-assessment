const db = require('../config/db');

function listByQuestionId(questionId) {
  return db
    .query('SELECT * FROM choices WHERE question_id = $1 ORDER BY position ASC, id ASC', [questionId])
    .then((r) => r.rows);
}

function listByQuestionIds(questionIds) {
  if (questionIds.length === 0) return Promise.resolve([]);
  return db
    .query(
      'SELECT * FROM choices WHERE question_id = ANY($1::int[]) ORDER BY position ASC, id ASC',
      [questionIds]
    )
    .then((r) => r.rows);
}

function findById(id) {
  return db.query('SELECT * FROM choices WHERE id = $1', [id]).then((r) => r.rows[0]);
}

function create(questionId, { choice_text, position }) {
  return db
    .query(
      `INSERT INTO choices (question_id, choice_text, position)
       VALUES ($1, $2, COALESCE($3, 0))
       RETURNING *`,
      [questionId, choice_text, position]
    )
    .then((r) => r.rows[0]);
}

function update(id, { choice_text, position }) {
  return db
    .query(
      `UPDATE choices
       SET choice_text = COALESCE($2, choice_text),
           position = COALESCE($3, position),
           updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [id, choice_text, position]
    )
    .then((r) => r.rows[0]);
}

function remove(id) {
  return db.query('DELETE FROM choices WHERE id = $1', [id]);
}

module.exports = { listByQuestionId, listByQuestionIds, findById, create, update, remove };
