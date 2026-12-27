import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: React.ReactNode;
  optional?: boolean;
  /** Receives the ids that connect a control to its label and message. */
  children: (ids: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => React.ReactNode;
}

export const Field: React.FC<FieldShellProps> = ({ label, error, hint, optional, children }) => {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between text-[13px] font-medium text-mid">
        {label}
        {optional && <span className="text-[12px] font-normal text-low">Optional</span>}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error || hint ? messageId : undefined })}
      {(error || hint) && (
        <p id={messageId} role={error ? 'alert' : undefined} className={`app-fade mt-1.5 text-[12.5px] leading-snug ${error ? 'text-[#FCA5A5]' : 'text-low'}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
};

type TextFieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> &
  Omit<FieldShellProps, 'children'> & { value: string; onChange: (value: string) => void; prefix?: string };

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, hint, optional, onChange, prefix, className = '', ...rest }, ref) => (
    <Field label={label} error={error} hint={hint} optional={optional}>
      {(ids) => (
        <div className="relative">
          {prefix && (
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[15px] text-low">{prefix}</span>
          )}
          <input
            ref={ref}
            {...ids}
            {...rest}
            onChange={(e) => onChange(e.target.value)}
            className={`app-input ${className}`}
            style={prefix ? { paddingLeft: `${22 + prefix.length * 10}px` } : undefined}
          />
        </div>
      )}
    </Field>
  )
);
TextField.displayName = 'TextField';

export const PasswordField: React.FC<TextFieldProps> = ({ label, error, hint, onChange, ...rest }) => {
  const [visible, setVisible] = useState(false);
  return (
    <Field label={label} error={error} hint={hint}>
      {(ids) => (
        <div className="relative">
          <input
            {...ids}
            {...rest}
            type={visible ? 'text' : 'password'}
            onChange={(e) => onChange(e.target.value)}
            className="app-input !pr-12"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-1 top-1 grid h-9 w-10 place-items-center rounded-lg text-low hover:text-hi"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      )}
    </Field>
  );
};

/** Shows a problem that belongs to the whole form rather than to one field. */
export const FormError: React.FC<{ children?: React.ReactNode }> = ({ children }) =>
  children ? (
    <div role="alert" className="app-fade rounded-xl border border-coral/25 bg-coral/[0.09] px-3.5 py-2.5 text-[13px] leading-snug text-[#FCA5A5]">
      {children}
    </div>
  ) : null;
