import { clsx } from 'clsx';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default' | 'secondary' | 'destructive';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export const Badge = ({
  children,
  variant = 'default',
  className,
}: BadgeProps) => {
  const variants: Record<string, string> = {
    primary: 'bg-primary/20 text-primary border-primary/30',
    default: 'bg-primary/20 text-primary border-primary/30',
    secondary: 'bg-secondary text-secondary-foreground border-white/10',
    success: 'bg-green-500/20 text-green-400 border-green-500/30',
    warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    danger: 'bg-red-500/20 text-red-400 border-red-500/30',
    destructive: 'bg-red-500/20 text-red-400 border-red-500/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };

  const resolvedVariant = variants[variant] || variants.default;

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border',
        resolvedVariant,
        className
      )}
    >
      {children}
    </span>
  );
};
