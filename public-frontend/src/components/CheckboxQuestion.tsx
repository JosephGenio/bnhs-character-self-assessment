import type { PublicQuestion } from '../types';

interface Props {
  question: PublicQuestion;
  selected: number[];
  onChange: (choiceIds: number[]) => void;
}

export function CheckboxQuestion({ question, selected, onChange }: Props) {
  function toggle(choiceId: number) {
    if (selected.includes(choiceId)) {
      onChange(selected.filter((id) => id !== choiceId));
    } else {
      onChange([...selected, choiceId]);
    }
  }

  return (
    <div className="question-block">
      <span className="question-text">
        {question.question_text}
        {question.is_required && ' *'}
      </span>
      {question.choices.map((choice) => (
        <label className="choice-option" key={choice.id}>
          <input type="checkbox" checked={selected.includes(choice.id)} onChange={() => toggle(choice.id)} />
          {choice.choice_text}
        </label>
      ))}
    </div>
  );
}
