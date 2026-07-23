import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AnswerInput, StudentInfo } from '../types';

interface SubmissionContextValue {
  studentInfo: StudentInfo | null;
  setStudentInfo: (info: StudentInfo) => void;
  answers: Record<number, number[]>;
  setAnswer: (questionId: number, choiceIds: number[]) => void;
  toAnswerInputs: () => AnswerInput[];
  reset: () => void;
}

const SubmissionContext = createContext<SubmissionContextValue | undefined>(undefined);

export function SubmissionProvider({ children }: { children: ReactNode }) {
  const [studentInfo, setStudentInfoState] = useState<StudentInfo | null>(null);
  const [answers, setAnswers] = useState<Record<number, number[]>>({});

  function setStudentInfo(info: StudentInfo) {
    setStudentInfoState(info);
  }

  function setAnswer(questionId: number, choiceIds: number[]) {
    setAnswers((prev) => ({ ...prev, [questionId]: choiceIds }));
  }

  function toAnswerInputs(): AnswerInput[] {
    return Object.entries(answers).map(([questionId, choiceIds]) => ({
      question_id: Number(questionId),
      choice_ids: choiceIds,
    }));
  }

  function reset() {
    setStudentInfoState(null);
    setAnswers({});
  }

  return (
    <SubmissionContext.Provider value={{ studentInfo, setStudentInfo, answers, setAnswer, toAnswerInputs, reset }}>
      {children}
    </SubmissionContext.Provider>
  );
}

export function useSubmission() {
  const ctx = useContext(SubmissionContext);
  if (!ctx) throw new Error('useSubmission must be used within SubmissionProvider');
  return ctx;
}
