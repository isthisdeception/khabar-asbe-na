import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'neutral' | 'success' | 'error';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-medium',
    md: 'text-sm px-2.5 py-1 font-semibold',
  };

  const variantClasses = {
    primary: 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20',
    secondary: 'bg-brand-secondary/10 text-brand-secondary border border-brand-secondary/20',
    accent: 'bg-brand-accent/20 text-[#8C6D1F] border border-brand-accent/30',
    neutral: 'bg-black/5 text-main-text/80 border border-border-muted',
    success: 'bg-green-50 text-state-success border border-green-200',
    error: 'bg-red-50 text-state-error border border-red-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
