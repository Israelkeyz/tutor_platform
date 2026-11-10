import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind classes intelligently (DRY utility)
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
