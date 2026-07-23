export type QuestionType = 'radio' | 'checkbox';

export interface Choice {
  id: number;
  question_id: number;
  choice_text: string;
  position: number;
}

export interface Question {
  id: number;
  set_id: string;
  question_text: string;
  question_type: QuestionType;
  position: number;
  is_required: boolean;
  choices: Choice[];
}

export interface QuestionnaireSet {
  id: string;
  title: string;
  description: string | null;
  is_published: boolean;
  published_at: string | null;
  qr_code_target_url: string | null;
  qr_code_data: string | null;
  submission_count?: number;
  created_at: string;
  updated_at: string;
}

export interface QuestionnaireSetDetail extends QuestionnaireSet {
  questions: Question[];
}

export interface SubmissionListItem {
  id: number;
  first_name: string;
  last_name: string;
  contact_number: string | null;
  submitted_at: string;
  set_id: string;
  set_title: string;
}

export interface SubmissionAnswer {
  question_id: number;
  question_text: string;
  question_type: QuestionType;
  selected_choices: { choice_id: number; choice_text: string }[];
}

export interface SubmissionDetail extends SubmissionListItem {
  answers: SubmissionAnswer[];
}
