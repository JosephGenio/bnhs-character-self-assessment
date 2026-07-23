import client from './client';
import type { QuestionnaireSet, QuestionnaireSetDetail, QuestionType } from '../types';

export function listSets() {
  return client.get<QuestionnaireSet[]>('/admin/sets').then((r) => r.data);
}

export function getSet(id: string) {
  return client.get<QuestionnaireSetDetail>(`/admin/sets/${id}`).then((r) => r.data);
}

export function createSet(input: { title: string; description?: string }) {
  return client.post<QuestionnaireSet>('/admin/sets', input).then((r) => r.data);
}

export function updateSet(id: string, input: { title?: string; description?: string }) {
  return client.patch<QuestionnaireSet>(`/admin/sets/${id}`, input).then((r) => r.data);
}

export function deleteSet(id: string) {
  return client.delete(`/admin/sets/${id}`);
}

export function publishSet(id: string) {
  return client.post<QuestionnaireSet>(`/admin/sets/${id}/publish`).then((r) => r.data);
}

export function createQuestion(
  setId: string,
  input: { question_text: string; question_type: QuestionType; position?: number; is_required?: boolean }
) {
  return client.post(`/admin/sets/${setId}/questions`, input).then((r) => r.data);
}

export function updateQuestion(
  setId: string,
  questionId: number,
  input: Partial<{ question_text: string; question_type: QuestionType; position: number; is_required: boolean }>
) {
  return client.patch(`/admin/sets/${setId}/questions/${questionId}`, input).then((r) => r.data);
}

export function deleteQuestion(setId: string, questionId: number) {
  return client.delete(`/admin/sets/${setId}/questions/${questionId}`);
}

export function createChoice(setId: string, questionId: number, input: { choice_text: string; position?: number }) {
  return client.post(`/admin/sets/${setId}/questions/${questionId}/choices`, input).then((r) => r.data);
}

export function updateChoice(
  setId: string,
  questionId: number,
  choiceId: number,
  input: Partial<{ choice_text: string; position: number }>
) {
  return client.patch(`/admin/sets/${setId}/questions/${questionId}/choices/${choiceId}`, input).then((r) => r.data);
}

export function deleteChoice(setId: string, questionId: number, choiceId: number) {
  return client.delete(`/admin/sets/${setId}/questions/${questionId}/choices/${choiceId}`);
}
