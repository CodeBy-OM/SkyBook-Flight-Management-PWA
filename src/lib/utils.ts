import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDuration, intervalToDuration, parseISO } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTime(iso: string) {
  return format(parseISO(iso), 'HH:mm')
}

export function formatDate(iso: string) {
  return format(parseISO(iso), 'dd MMM yyyy')
}

export function formatDateTime(iso: string) {
  return format(parseISO(iso), 'dd MMM yyyy, HH:mm')
}

export function flightDuration(departs: string, arrives: string) {
  const duration = intervalToDuration({
    start: parseISO(departs),
    end: parseISO(arrives),
  })
  return formatDuration(duration, { format: ['hours', 'minutes'] })
}

export function generatePNR() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export const AIRPORTS: Record<string, string> = {
  DEL: 'Indira Gandhi Intl, Delhi',
  BOM: 'Chhatrapati Shivaji, Mumbai',
  BLR: 'Kempegowda Intl, Bengaluru',
  MAA: 'Chennai Intl, Chennai',
  CCU: 'Netaji Subhas, Kolkata',
  HYD: 'Rajiv Gandhi Intl, Hyderabad',
  GOI: 'Goa Intl, Panaji',
  AMD: 'Sardar Vallabhbhai Patel, Ahmedabad',
}

export const AIRPORT_CODES = Object.keys(AIRPORTS)
