import type { PublicQuestion } from '../types';

interface Props {
  question: PublicQuestion;
  selected: number[];
  onChange: (choiceIds: number[]) => void;
}

export function RadioQuestion({ question, selected, onChange }: Props) {
  return (
    <div className="question-block">
      <span className="question-text">
        {question.question_text}
        {question.is_required && ' *'}
      </span>
      {question.choices.map((choice) => (
        <label className="choice-option" key={choice.id}>
          <input
            type="radio"
            name={`question-${question.id}`}
            checked={selected.includes(choice.id)}
            onChange={() => onChange([choice.id])}
          />
          {choice.choice_text}
        </label>
      ))}
    </div>
  );
}
