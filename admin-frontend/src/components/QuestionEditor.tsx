import { useState } from 'react';
import type { Question, QuestionType } from '../types';
import { ChoiceEditor } from './ChoiceEditor';

interface Props {
  question: Question;
  onUpdateQuestion: (fields: { question_text?: string; question_type?: QuestionType }) => void;
  onDeleteQuestion: () => void;
  onAddChoice: (text: string) => void;
  onUpdateChoice: (choiceId: number, text: string) => void;
  onDeleteChoice: (choiceId: number) => void;
}

export function QuestionEditor({
  question,
  onUpdateQuestion,
  onDeleteQuestion,
  onAddChoice,
  onUpdateChoice,
  onDeleteChoice,
}: Props) {
  const [text, setText] = useState(question.question_text);
  const [newChoiceText, setNewChoiceText] = useState('');

  function handleAddChoice() {
    if (!newChoiceText.trim()) return;
    onAddChoice(newChoiceText.trim());
    setNewChoiceText('');
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <input
          style={{ flex: 1 }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => text.trim() && text !== question.question_text && onUpdateQuestion({ question_text: text.trim() })}
        />
        <select
          value={question.question_type}
          onChange={(e) => onUpdateQuestion({ question_type: e.target.value as QuestionType })}
        >
          <option value="radio">Single choice (radio)</option>
          <option value="checkbox">Multiple choice (checkbox)</option>
        </select>
        <button className="btn btn-danger" type="button" onClick={onDeleteQuestion}>
          Delete question
        </button>
      </div>

      {question.choices.map((choice) => (
        <ChoiceEditor
          key={choice.id}
          choice={choice}
          onUpdate={(newText) => onUpdateChoice(choice.id, newText)}
          onDelete={() => onDeleteChoice(choice.id)}
        />
      ))}

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
        <input
          placeholder="New choice text"
          value={newChoiceText}
          onChange={(e) => setNewChoiceText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddChoice()}
        />
        <button className="btn btn-secondary" type="button" onClick={handleAddChoice}>
          Add choice
        </button>
      </div>
    </div>
  );
}
