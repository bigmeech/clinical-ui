import { useState, useRef, useEffect } from 'react';
import { Icon } from '../common/Icon';

interface ComposerProps {
  onSubmit: (question: string) => void;
  disabled?: boolean;
  suggestions?: string[];
  showHint?: boolean;
}

export function Composer({ onSubmit, disabled, suggestions, showHint = true }: ComposerProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [value]);

  // Refocus textarea when no longer disabled (inference complete)
  useEffect(() => {
    if (!disabled && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !disabled) {
      onSubmit(value.trim());
      setValue('');
      // Keep focus on the textarea after sending
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form className="composer" onSubmit={handleSubmit}>
      {suggestions && suggestions.length > 0 && (
        <div className="suggestions">
          {suggestions.map((suggestion, i) => (
            <button
              key={i}
              type="button"
              className="suggestion"
              onClick={() => {
                onSubmit(suggestion);
                textareaRef.current?.focus();
              }}
              disabled={disabled}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <label className="visually-hidden" htmlFor="ask">Ask a clinical question</label>
      <div className="composer__box">
        <textarea
          ref={textareaRef}
          className="composer__input"
          id="ask"
          rows={2}
          placeholder="Ask a clinical question"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button className="text-button" type="submit" disabled={disabled || !value.trim()}>
          <Icon name="send" />
          Send
        </button>
      </div>
      {showHint && (
        <p className="composer__hint">Decision support only. Check the cited source before acting.</p>
      )}
    </form>
  );
}
