export type QuestionType = 'radio' | 'checkbox';

export interface PublicChoice {
  id: number;
  choice_text: string;
}

export interface PublicQuestion {
  id: number;
  question_text: string;
  question_type: QuestionType;
  is_required: boolean;
  choices: PublicChoice[];
}

export interface PublicSet {
  id: string;
  title: string;
  description: string | null;
  questions: PublicQuestion[];
}

export interface StudentInfo {
  first_name: string;
  last_name: string;
  contact_number?: string;
}

export interface AnswerInput {
  question_id: number;
  choice_ids: number[];
}
