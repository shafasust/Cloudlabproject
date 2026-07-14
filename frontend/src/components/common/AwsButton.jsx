/**
 * NovaButton — Themed button component with multiple visual variants.
 *
 * Props:
 *   variant: 'primary' | 'secondary' | 'danger' | 'ghost'   (default: 'secondary')
 *   children: React node — button label
 *   disabled: boolean
 *   className: string — additional Tailwind classes
 *   ...rest: all other native <button> props (onClick, type, etc.)
 */
export default function AwsButton({
  variant = 'secondary',
  children,
  disabled = false,
  className = '',
  ...rest
}) {
  /** Base styles shared by all variants */
  const base =
    'inline-flex items-center justify-center px-4 py-1.5 text-nova-sm font-semibold rounded-lg transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-nova-bg disabled:opacity-40 disabled:cursor-not-allowed';

  /** Variant-specific styles */
  const variants = {
    primary:
      'bg-gradient-to-r from-nova-purple to-purple-500 text-white hover:from-nova-purple-hover hover:to-purple-600 focus:ring-nova-purple shadow-lg shadow-nova-purple/20 active:shadow-none',
    secondary:
      'bg-nova-surface text-nova-cyan border border-nova-border-light hover:bg-nova-surface-light hover:border-nova-cyan/30 focus:ring-nova-cyan active:bg-nova-bg',
    danger:
      'bg-nova-red/90 text-white hover:bg-nova-red focus:ring-nova-red shadow-lg shadow-nova-red/20 active:shadow-none',
    ghost:
      'bg-transparent text-nova-cyan border-none hover:bg-nova-purple-light focus:ring-nova-purple',
  };

  return (
    <button
      className={`${base} ${variants[variant] || variants.secondary} ${className}`}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
