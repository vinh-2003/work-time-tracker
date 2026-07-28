import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string): string {
  if (amount === '' || amount === undefined || amount === null) return '';
  const num = typeof amount === 'string' ? Number(amount) : amount;
  if (isNaN(num)) return '0';
  return Math.floor(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
