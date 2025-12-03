/**
 * Input Component
 */

import React from 'react';

export interface InputProps {
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChange,
  type = 'text',
  placeholder,
  label,
  error,
  disabled = false,
  required = false,
  name,
  id,
  className,
}) => {
  const inputId = id || name || `input-${Math.random().toString(36).substring(7)}`;

  const containerStyles: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  };

  const labelStyles: React.CSSProperties = {
    fontSize: '14px',
    fontWeight: 500,
    color: '#374151',
  };

  const inputStyles: React.CSSProperties = {
    padding: '10px 12px',
    fontSize: '16px',
    border: `1px solid ${error ? '#ef4444' : '#d1d5db'}`,
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s ease',
    backgroundColor: disabled ? '#f3f4f6' : '#ffffff',
    cursor: disabled ? 'not-allowed' : 'text',
  };

  const errorStyles: React.CSSProperties = {
    fontSize: '12px',
    color: '#ef4444',
    marginTop: '2px',
  };

  return (
    <div style={containerStyles} className={className}>
      {label && (
        <label htmlFor={inputId} style={labelStyles}>
          {label}
          {required && <span style={{ color: '#ef4444', marginLeft: '4px' }}>*</span>}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        style={inputStyles}
      />
      {error && <span style={errorStyles}>{error}</span>}
    </div>
  );
};

export default Input;
