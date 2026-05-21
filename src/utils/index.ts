import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import type { ConnectionStatus, ExecutionStatus, LogSeverity, PipelineStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string, fmt = 'MMM dd, yyyy HH:mm') {
  try {
    return format(parseISO(dateStr), fmt);
  } catch {
    return dateStr;
  }
}

export function formatRelative(dateStr: string) {
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
  } catch {
    return dateStr;
  }
}

export function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins < 60) return `${mins}m ${secs}s`;
  const hours = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hours}h ${remainMins}m`;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat('en-US').format(n);
}

export function formatCompact(n: number) {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

export function getStatusColor(status: ConnectionStatus | PipelineStatus | ExecutionStatus): string {
  const map: Record<string, string> = {
    connected: 'text-green-400',
    active: 'text-green-400',
    success: 'text-green-400',
    running: 'text-blue-400',
    disconnected: 'text-slate-400',
    inactive: 'text-slate-400',
    cancelled: 'text-slate-400',
    stopped: 'text-slate-400',
    testing: 'text-blue-400',
    pending: 'text-yellow-400',
    failed: 'text-red-400',
    draft: 'text-purple-400',
    unknown: 'text-slate-500',
  };
  return map[status] ?? 'text-slate-400';
}

export function getStatusBadgeClass(status: string): string {
  const map: Record<string, string> = {
    connected: 'badge-success',
    active: 'badge-success',
    success: 'badge-success',
    running: 'badge-running',
    testing: 'badge-running',
    pending: 'badge-pending',
    failed: 'badge-failed',
    disconnected: 'badge-stopped',
    inactive: 'badge-stopped',
    cancelled: 'badge-stopped',
    draft: 'badge-pending',
    unknown: 'badge-stopped',
  };
  return map[status] ?? 'badge-stopped';
}

export function getStatusDot(status: string): string {
  const map: Record<string, string> = {
    connected: 'bg-green-400',
    active: 'bg-green-400',
    success: 'bg-green-400',
    running: 'bg-blue-400',
    testing: 'bg-blue-400',
    pending: 'bg-yellow-400',
    failed: 'bg-red-400',
    disconnected: 'bg-slate-500',
    inactive: 'bg-slate-500',
    cancelled: 'bg-slate-500',
    draft: 'bg-purple-400',
    unknown: 'bg-slate-600',
  };
  return map[status] ?? 'bg-slate-500';
}

export function getSeverityClass(severity: LogSeverity): string {
  const map: Record<LogSeverity, string> = {
    info: 'log-info',
    warn: 'log-warn',
    error: 'log-error',
    debug: 'log-debug',
    success: 'log-success',
  };
  return map[severity];
}

export function getSeverityBadge(severity: LogSeverity): string {
  const map: Record<LogSeverity, string> = {
    info: 'badge-running',
    warn: 'badge-pending',
    error: 'badge-failed',
    debug: 'badge-stopped',
    success: 'badge-success',
  };
  return map[severity];
}

export function truncate(str: string, maxLen = 40): string {
  return str.length > maxLen ? str.slice(0, maxLen - 3) + '...' : str;
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
