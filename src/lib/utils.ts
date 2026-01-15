import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency: string = 'CNY'): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency,
  }).format(price);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function getSiteTypeFromUrl(url: string): string {
  try {
    const hostname = new URL(url).hostname.toLowerCase();

    if (hostname.includes('amazon')) return 'amazon';
    if (hostname.includes('jd.com')) return 'jd';
    if (hostname.includes('taobao') || hostname.includes('tmall')) return 'taobao';
    if (hostname.includes('pinduoduo') || hostname.includes('yangkeduo')) return 'pinduoduo';
    if (hostname.includes('suning')) return 'suning';
    if (hostname.includes('ebay')) return 'ebay';
    if (hostname.includes('bestbuy')) return 'bestbuy';
    if (hostname.includes('newegg')) return 'newegg';
    if (hostname.includes('insta360')) return 'insta360';

    return 'custom';
  } catch {
    return 'custom';
  }
}

export const SITE_TYPES = {
  amazon: { name: 'Amazon', icon: '🛒', color: 'orange' },
  jd: { name: '京东', icon: '🔴', color: 'red' },
  taobao: { name: '淘宝/天猫', icon: '🟠', color: 'orange' },
  pinduoduo: { name: '拼多多', icon: '🟡', color: 'yellow' },
  suning: { name: '苏宁', icon: '🟡', color: 'yellow' },
  ebay: { name: 'eBay', icon: '🛍️', color: 'blue' },
  bestbuy: { name: 'BestBuy', icon: '🏪', color: 'blue' },
  newegg: { name: 'Newegg', icon: '🥚', color: 'orange' },
  insta360: { name: 'Insta360', icon: '📷', color: 'blue' },
  custom: { name: '自定义', icon: '🔧', color: 'gray' },
} as const;
