import client from './client';
import type { AnswerInput, PublicSet, StudentInfo } from '../types';

export function getSet(setId: string) {
  return client.get<PublicSet>(`/public/sets/${setId}`).then((r) => r.data);
}

export function submitAnswers(setId: string, studentInfo: StudentInfo, answers: AnswerInput[]) {
  return client
    .post<{ id: number; submitted_at: string }>(`/public/sets/${setId}/submissions`, {
      ...studentInfo,
      answers,
    })
    .then((r) => r.data);
}
