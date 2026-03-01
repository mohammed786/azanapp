import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getSlotTime(slot: string): string {
  const times: Record<string, string> = {
    Fajr: "05:00 AM",
    Zuhr: "12:00 PM",
    Maghrib: "06:00 PM",
    // TODO: Add Asr and Isha times
  };
  return times[slot] || slot;
}

export function calculateReminderTime(azaanDateTime: Date): Date {
  const reminder = new Date(azaanDateTime);
  reminder.setHours(reminder.getHours() - 3);
  return reminder;
}
