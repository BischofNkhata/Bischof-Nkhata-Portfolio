import React from 'react';
import type { FieldValidation } from '../utils/projectFormValidation';

interface FormFieldProps {
  label: string;
  hint?: string;
  type?: 'text' | 'textarea';
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxChars?: number;
  validation?: FieldValidation;
  placeholder?: string;
  inputClass?: string;
}

const ProjectFormField: React.FC<FormFieldProps> = ({
  label,
  hint,
  type = 'textarea',
  value,
  onChange,
  rows = 4,
  maxChars,
  validation,
  placeholder,
  inputClass,
}) => {
  const charCount = value.length;
  const isNearLimit = maxChars && charCount > maxChars * 0.8;
  const isOverLimit = maxChars && charCount > maxChars;

  const showError = validation && !validation.isValid;
  const showWarning = validation && validation.isValid && validation.warning;

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between">
        <div>
          <label className="text-sm font-semibold text-[var(--color-text-primary)]">{label}</label>
          {hint && <p className="text-xs text-[var(--color-text-muted)] mt-1">{hint}</p>}
        </div>
        {maxChars && (
          <span className={`text-xs font-medium ${
            isOverLimit ? 'text-red-500' : isNearLimit ? 'text-orange-500' : 'text-[var(--color-text-muted)]'
          }`}>
            {charCount}/{maxChars}
          </span>
        )}
      </div>

      {type === 'textarea' ? (
        <textarea
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} ${
            showError ? 'border-red-500 focus:ring-red-500' : showWarning ? 'border-orange-400 focus:ring-orange-400' : ''
          }`}
        />
      ) : (
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} ${showError ? 'border-red-500 focus:ring-red-500' : ''}`}
        />
      )}

      {showError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2">
          <p className="text-xs font-medium text-red-600">{validation.error}</p>
          {validation.suggestions && validation.suggestions.length > 0 && (
            <ul className="mt-1 space-y-1 text-xs text-red-600">
              {validation.suggestions.map((suggestion, i) => (
                <li key={i} className="ml-4">{suggestion}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {showWarning && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2">
          <p className="text-xs font-medium text-orange-600">{validation.warning}</p>
          {validation.suggestions && validation.suggestions.length > 0 && (
            <ul className="mt-1 space-y-1 text-xs text-orange-600">
              {validation.suggestions.map((suggestion, i) => (
                <li key={i} className="ml-4">{suggestion}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectFormField;

