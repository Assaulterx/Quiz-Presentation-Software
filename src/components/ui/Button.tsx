import { clsx } from 'clsx';
import { forwardRef } from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'default' | 'destructive' | 'outline' | 'link';
  size?: 'sm' | 'md' | 'lg' | 'icon' | 'default';
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>((
  {
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    className,
    disabled,
    ...props
  },
  ref
) => {
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25',
    default: 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25',
    secondary: 'bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-white/10',
    outline: 'border border-white/20 bg-transparent hover:bg-white/5',
    danger: 'bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30',
    destructive: 'bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30',
    success: 'bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30',
    ghost: 'hover:bg-white/5 text-gray-300 hover:text-white',
    link: 'text-primary underline-offset-4 hover:underline',
  };

  const sizes = {
    default: 'px-4 py-2',
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg',
    icon: 'h-9 w-9 p-0',
  };

  const resolvedVariant = variant === 'default' ? 'primary' : variant === 'destructive' ? 'danger' : variant;

  return (
    <button
      ref={ref}
      className={clsx(baseStyles, variants[resolvedVariant], sizes[size], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
    </button>
  );
});

Button.displayName = 'Button';

// Export buttonVariants for shadcn/ui compatibility
export const buttonVariants = (props?: { variant?: string; size?: string }) => {
  const variant = props?.variant || 'default';
  const size = props?.size || 'md';
  
  const variantStyles: Record<string, string> = {
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    destructive: 'bg-red-500 text-white hover:bg-red-500/90',
    outline: 'border border-white/20 bg-transparent hover:bg-white/5',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    ghost: 'hover:bg-white/5 text-gray-300 hover:text-white',
    link: 'text-primary underline-offset-4 hover:underline',
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
    danger: 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30',
    success: 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30',
  };

  const sizeStyles: Record<string, string> = {
    default: 'px-4 py-2',
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg',
    icon: 'h-9 w-9 p-0',
  };
  
  // Handle 'default' size by mapping it to 'md'
  const resolvedSize = size === 'default' ? 'md' : size;

  return `${variantStyles[variant] || variantStyles.default} ${sizeStyles[resolvedSize] || sizeStyles.md}`;
};
