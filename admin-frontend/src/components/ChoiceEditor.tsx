import { useState } from 'react';
import type { Choice } from '../types';

interface Props {
  choice: Choice;
  onUpdate: (text: string) => void;
  onDelete: () => void;
}

export function ChoiceEditor({ choice, onUpdate, onDelete }: Props) {
  const [text, setText] = useState(choice.choice_text);

  return (
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text.trim() && text !== choice.choice_text && onUpdate(text.trim())}
      />
      <button className="btn btn-danger" type="button" onClick={onDelete}>
        Remove
      </button>
    </div>
  );
}
