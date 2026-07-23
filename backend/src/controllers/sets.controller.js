const sets = require('../repositories/sets.repo');
const questions = require('../repositories/questions.repo');
const choices = require('../repositories/choices.repo');
const qrcode = require('../utils/qrcode');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const {
  createSetSchema,
  updateSetSchema,
  createQuestionSchema,
  updateQuestionSchema,
  createChoiceSchema,
  updateChoiceSchema,
} = require('../utils/validate');

async function getSetOrThrow(id) {
  const set = await sets.findById(id);
  if (!set) throw new AppError(404, 'Questionnaire set not found');
  return set;
}

function assertNotPublished(set) {
  if (set.is_published) {
    throw new AppError(423, 'This questionnaire set is published and locked for edits');
  }
}

async function getQuestionInSetOrThrow(setId, questionId) {
  const question = await questions.findById(questionId);
  if (!question || question.set_id !== setId) {
    throw new AppError(404, 'Question not found in this set');
  }
  return question;
}

async function listSets(req, res) {
  const rows = await sets.listAll();
  res.json(rows);
}

async function createSet(req, res) {
  const body = createSetSchema.parse(req.body);
  const set = await sets.create(body);
  res.status(201).json(set);
}

async function getSet(req, res) {
  const set = await getSetOrThrow(req.params.id);
  const setQuestions = await questions.listBySetId(set.id);
  const questionIds = setQuestions.map((q) => q.id);
  const allChoices = await choices.listByQuestionIds(questionIds);

  const choicesByQuestion = new Map();
  for (const choice of allChoices) {
    if (!choicesByQuestion.has(choice.question_id)) choicesByQuestion.set(choice.question_id, []);
    choicesByQuestion.get(choice.question_id).push(choice);
  }

  res.json({
    ...set,
    questions: setQuestions.map((q) => ({ ...q, choices: choicesByQuestion.get(q.id) || [] })),
  });
}

async function updateSet(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);
  const body = updateSetSchema.parse(req.body);
  const updated = await sets.updateMeta(set.id, body);
  res.json(updated);
}

async function deleteSet(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);
  await sets.remove(set.id);
  res.status(204).end();
}

async function createQuestion(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);
  const body = createQuestionSchema.parse(req.body);
  const question = await questions.create(set.id, body);
  res.status(201).json(question);
}

async function updateQuestion(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);
  await getQuestionInSetOrThrow(set.id, req.params.qid);
  const body = updateQuestionSchema.parse(req.body);
  const updated = await questions.update(req.params.qid, body);
  res.json(updated);
}

async function deleteQuestion(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);
  await getQuestionInSetOrThrow(set.id, req.params.qid);
  await questions.remove(req.params.qid);
  res.status(204).end();
}

async function createChoice(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);
  const question = await getQuestionInSetOrThrow(set.id, req.params.qid);
  const body = createChoiceSchema.parse(req.body);
  const choice = await choices.create(question.id, body);
  res.status(201).json(choice);
}

async function updateChoice(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);
  await getQuestionInSetOrThrow(set.id, req.params.qid);
  const existing = await choices.findById(req.params.cid);
  if (!existing || existing.question_id !== Number(req.params.qid)) {
    throw new AppError(404, 'Choice not found on this question');
  }
  const body = updateChoiceSchema.parse(req.body);
  const updated = await choices.update(req.params.cid, body);
  res.json(updated);
}

async function deleteChoice(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);
  await getQuestionInSetOrThrow(set.id, req.params.qid);
  const existing = await choices.findById(req.params.cid);
  if (!existing || existing.question_id !== Number(req.params.qid)) {
    throw new AppError(404, 'Choice not found on this question');
  }
  await choices.remove(req.params.cid);
  res.status(204).end();
}

async function publishSet(req, res) {
  const set = await getSetOrThrow(req.params.id);
  assertNotPublished(set);

  const setQuestions = await questions.listBySetId(set.id);
  if (setQuestions.length === 0) {
    throw new AppError(400, 'Cannot publish a set with no questions');
  }

  const questionIds = setQuestions.map((q) => q.id);
  const allChoices = await choices.listByQuestionIds(questionIds);
  const choiceCountByQuestion = new Map();
  for (const choice of allChoices) {
    choiceCountByQuestion.set(choice.question_id, (choiceCountByQuestion.get(choice.question_id) || 0) + 1);
  }
  const emptyQuestion = setQuestions.find((q) => !choiceCountByQuestion.get(q.id));
  if (emptyQuestion) {
    throw new AppError(400, `Question "${emptyQuestion.question_text}" has no choices`);
  }

  const targetUrl = `${env.publicFrontendBaseUrl}/s/${set.id}`;
  const qrData = await qrcode.toDataUrl(targetUrl);

  const updated = await sets.publish(set.id, { targetUrl, qrData });
  res.json(updated);
}

module.exports = {
  listSets,
  createSet,
  getSet,
  updateSet,
  deleteSet,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  createChoice,
  updateChoice,
  deleteChoice,
  publishSet,
};
