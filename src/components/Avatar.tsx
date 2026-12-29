import React from 'react';
import { getAvatarColor, getInitials } from '@/lib/format';

interface AvatarProps {
  name: string;
  seed?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export function Avatar({ name, seed, size = 'md', className = '' }: AvatarProps) {
  const palette = getAvatarColor(seed || name);
  return (
    <span
      title={name}
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full border font-bold tracking-tight ${SIZE_CLASSES[size]} ${palette} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
