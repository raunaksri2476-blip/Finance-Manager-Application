import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANTS: Record<Variant, string> = {
  primary: 'vq-btn-primary text-white',
  secondary: 'bg-white/[0.055] hover:bg-white/[0.095] border border-line text-hi',
  ghost: 'text-mid hover:text-hi hover:bg-white/[0.06]',
  danger: 'bg-coral/[0.14] hover:bg-coral/[0.22] border border-coral/30 text-[#FCA5A5]'
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md';
  busy?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'secondary', size = 'md', busy = false, disabled, className = '', children, type = 'button', ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`app-press relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium disabled:cursor-not-allowed ${
        disabled && !busy ? 'opacity-50' : ''
      } ${size === 'sm' ? 'h-9 px-3.5 rounded-[10px] text-[13px]' : 'h-11 px-5 rounded-xl text-[14px]'} ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {/* The label keeps its place while busy, so the button never changes width. */}
      <span className={`inline-flex items-center gap-2 ${busy ? 'opacity-0' : ''}`}>{children}</span>
      {busy && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="app-spinner" />
        </span>
      )}
    </button>
  )
);
Button.displayName = 'Button';

export const IconButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }
>(({ label, className = '', children, ...rest }, ref) => (
  <button
    ref={ref}
    type="button"
    aria-label={label}
    title={label}
    className={`app-press inline-grid h-10 w-10 flex-shrink-0 place-items-center rounded-[10px] text-mid hover:bg-white/[0.06] hover:text-hi ${className}`}
    {...rest}
  >
    {children}
  </button>
));
IconButton.displayName = 'IconButton';
