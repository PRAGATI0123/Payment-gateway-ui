import type { ReactNode, Ref } from 'react';

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  error: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  type?: 'text' | 'password';
  inputMode?: 'text' | 'numeric' | 'decimal';
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
  addon?: ReactNode; // extra content shown inside the input, e.g. the card badge
  inputRef?: Ref<HTMLInputElement>; // lets the parent focus this input
}

// A labelled input with its error message underneath.
export function TextField({
  id,
  label,
  value,
  error,
  onChange,
  onBlur,
  type = 'text',
  inputMode = 'text',
  autoComplete,
  placeholder,
  maxLength,
  addon,
  inputRef,
}: TextFieldProps) {
  const errorId = `${id}-error`;
  const hasError = error !== '';

  const inputClassName = ['input', hasError && 'input-error', addon && 'input-with-addon']
    .filter(Boolean)
    .join(' ');

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-input-wrap">
        <input
          ref={inputRef}
          id={id}
          name={id}
          required
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          placeholder={placeholder}
          maxLength={maxLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          className={inputClassName}
        />
        {addon}
      </div>
      {hasError && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
