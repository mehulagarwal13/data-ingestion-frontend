import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ChevronDown, ChevronRight, RefreshCw, Download, Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle, Button, SectionHeader, SearchInput, Select } from '@/components/ui';
import { useLogStore } from '@/store';
import { cn, formatDate, getSeverityClass, getSeverityBadge } from '@/utils';
import type { LogEntry, LogSeverity } from '@/types';

const SEV_LABELS: Record<LogSeverity, string> = {
  info: 'INFO', warn: 'WARN', error: 'ERROR', debug: 'DEBUG', success: 'SUCCESS',
};

const LogRow: React.FC<{ log: LogEntry }> = ({ log }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('border-b border-white/5 last:border-0', expanded && 'bg-slate-800/20')}
    >
      <div
        className="flex items-start gap-3 p-3 hover:bg-white/[0.02] cursor-pointer transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Expand Icon */}
        <button className="mt-0.5 text-slate-500 flex-shrink-0">
          {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>

        {/* Timestamp */}
        <span className="text-xs text-slate-500 font-mono flex-shrink-0 mt-0.5 hidden sm:block">
          {formatDate(log.timestamp, 'HH:mm:ss.SSS')}
        </span>

        {/* Severity Badge */}
        <span className={cn('text-xs font-bold px-2 py-0.5 rounded font-mono flex-shrink-0', getSeverityBadge(log.severity))}>
          {SEV_LABELS[log.severity]}
        </span>

        {/* Source */}
        {log.source && (
          <span className="text-xs text-slate-500 px-2 py-0.5 bg-slate-800/60 rounded border border-white/5 flex-shrink-0 hidden md:block">
            {log.source}
          </span>
        )}

        {/* Message */}
        <span className={cn('text-sm flex-1 min-w-0', getSeverityClass(log.severity))}>
          {log.message}
        </span>
      </div>

      {/* Expanded Details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-10 pb-3 space-y-2">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Timestamp</span>
                  <p className="text-slate-300 font-mono mt-0.5">{formatDate(log.timestamp)}</p>
                </div>
                {log.source && <div><span className="text-slate-500">Source</span><p className="text-slate-300 mt-0.5">{log.source}</p></div>}
                {log.executionId && <div><span className="text-slate-500">Execution ID</span><p className="text-slate-300 font-mono mt-0.5">{log.executionId}</p></div>}
                {log.pipelineName && <div><span className="text-slate-500">Pipeline</span><p className="text-slate-300 mt-0.5">{log.pipelineName}</p></div>}
              </div>
              {log.details && (
                <div>
                  <span className="text-xs text-slate-500">Details</span>
                  <pre className="mt-1 text-xs bg-slate-900/80 rounded-lg p-3 text-slate-300 overflow-x-auto font-mono border border-white/5">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const LogsPage: React.FC = () => {
  const { logs, fetchLogs, addLog, loading } = useLogStore();
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { fetchLogs(); }, []);

  // Auto-refresh simulation
  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(() => {
        addLog({
          id: `live-${Date.now()}`,
          timestamp: new Date().toISOString(),
          severity: (['info', 'debug', 'success'] as LogSeverity[])[Math.floor(Math.random() * 3)],
          message: `[Live] Processed ${Math.floor(Math.random() * 1000)} records in batch #${Math.floor(Math.random() * 100)}`,
          source: 'pipeline-runner',
        });
      }, 3000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [autoRefresh, addLog]);

  const sources = ['all', ...new Set(logs.map(l => l.source).filter(Boolean))];

  const filtered = logs.filter(l => {
    if (search && !l.message.toLowerCase().includes(search.toLowerCase()) && !l.source?.includes(search.toLowerCase())) return false;
    if (severityFilter !== 'all' && l.severity !== severityFilter) return false;
    if (sourceFilter !== 'all' && l.source !== sourceFilter) return false;
    return true;
  });

  const severityCounts = {
    info: logs.filter(l => l.severity === 'info').length,
    warn: logs.filter(l => l.severity === 'warn').length,
    error: logs.filter(l => l.severity === 'error').length,
    debug: logs.filter(l => l.severity === 'debug').length,
    success: logs.filter(l => l.severity === 'success').length,
  };

  return (
    <div>
      <SectionHeader
        title="Logs & Monitoring"
        description="Real-time system logs and pipeline execution events"
        actions={
          <div className="flex gap-3">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all cursor-pointer',
                autoRefresh
                  ? 'bg-green-600/20 border-green-500/40 text-green-400'
                  : 'bg-slate-800/50 border-white/5 text-slate-400 hover:text-slate-200',
              )}
              id="auto-refresh-toggle"
            >
              <Activity className={cn('w-4 h-4', autoRefresh && 'pulse-dot')} />
              {autoRefresh ? 'Live' : 'Live Feed'}
            </button>
            <Button variant="ghost" leftIcon={<RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />} onClick={fetchLogs} id="refresh-logs-btn">
              Refresh
            </Button>
            <Button variant="outline" leftIcon={<Download className="w-4 h-4" />} id="download-logs-btn">
              Export
            </Button>
          </div>
        }
      />

      {/* Severity Summary */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        {Object.entries(severityCounts).map(([sev, count]) => (
          <button
            key={sev}
            onClick={() => setSeverityFilter(severityFilter === sev ? 'all' : sev)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-all',
              severityFilter === sev
                ? getSeverityBadge(sev as LogSeverity)
                : 'bg-slate-800/40 border-white/5 text-slate-400 hover:bg-slate-700/40',
            )}
          >
            <span className="font-mono uppercase">{sev}</span>
            <span className="font-bold">{count}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <SearchInput value={search} onChange={setSearch} placeholder="Search logs..." className="flex-1 min-w-[200px] max-w-md" />
        <Select
          value={sourceFilter}
          onChange={e => setSourceFilter(e.target.value)}
          className="w-44"
          id="log-source-filter"
          options={sources.map(s => ({ label: s === 'all' ? 'All Sources' : (s ?? ''), value: s ?? 'all' }))}
        />
      </div>

      {/* Log Count */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-slate-500">Showing <span className="text-slate-300 font-medium">{filtered.length}</span> of <span className="text-slate-300 font-medium">{logs.length}</span> log entries</p>
        {autoRefresh && (
          <div className="flex items-center gap-2 text-xs text-green-400">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
            Auto-refreshing every 3s
          </div>
        )}
      </div>

      {/* Log Table */}
      <Card className="p-0 overflow-hidden">
        <div className="border-b border-white/5 px-4 py-2 flex items-center gap-3 bg-slate-900/50">
          <span className="text-xs text-slate-500 w-4" />
          <span className="text-xs text-slate-500 w-24 hidden sm:block">TIME</span>
          <span className="text-xs text-slate-500 w-16">LEVEL</span>
          <span className="text-xs text-slate-500 w-28 hidden md:block">SOURCE</span>
          <span className="text-xs text-slate-500">MESSAGE</span>
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="p-4 space-y-2">{[...Array(8)].map((_, i) => <div key={i} className="skeleton h-10 w-full" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">No logs found matching your filters</div>
          ) : (
            <AnimatePresence>
              {filtered.map(log => <LogRow key={log.id} log={log} />)}
            </AnimatePresence>
          )}
        </div>
      </Card>
    </div>
  );
};
