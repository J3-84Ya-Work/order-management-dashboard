'use client';

interface BadgeProps {
  variant?: 'pending' | 'inProgress' | 'ready' | 'dispatched' | 'default';
  children: React.ReactNode;
  className?: string;
}

const variants = {
  pending: 'bg-yellow-100 text-yellow-800',
  inProgress: 'bg-blue-100 text-blue-800',
  ready: 'bg-green-100 text-green-800',
  dispatched: 'bg-gray-100 text-gray-800',
  default: 'bg-gray-100 text-gray-600',
};

export default function Badge({ variant = 'default', children, className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function getStatusBadgeVariant(status: string): BadgeProps['variant'] {
  switch (status) {
    case 'Pending':
      return 'pending';
    case 'InProgress':
    case 'Cutting':
    case 'Packing':
      return 'inProgress';
    case 'Ready':
      return 'ready';
    case 'Dispatched':
      return 'dispatched';
    default:
      return 'default';
  }
}
