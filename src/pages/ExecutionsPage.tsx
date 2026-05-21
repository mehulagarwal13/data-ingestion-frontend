import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Play, RotateCcw, XCircle, Eye, CheckCircle, AlertCircle,
  Clock, Download, Filter,
} from 'lucide-react';
import {
  Card, CardHeader, CardTitle, Button, Badge, SectionHeader, Select,
  SearchInput, Skeleton, Modal,
} from '@/components/ui';
import { useExecutionStore } from '@/store';
import { MOCK_LOGS } from '@/services/mockData';
import {
  cn, formatDate, formatDuration, formatNumber, getStatusBadgeClass, getStatusDot,
} from '@/utils';
import type { PipelineExecution } from '@/types';
import toast from 'react-hot-toast';

const ExecutionRow: React.FC<{
  execution: PipelineExecution;
  onViewLogs: () => void;
}> = ({ execution, onViewLogs }) => {
  const [retrying, setRetrying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    await new Promise(r => setTimeout(r, 1500));
    toast.success(`Retrying: ${execution.pipelineName}`);
    setRetrying(false);
  };

  const handleCancel = async () => {
    setCancelling(true);
    await new Promise(r => setTimeout(r, 800));
    toast.success(`Cancelled: ${execution.pipelineName}`);
    setCancelling(false);
  };

  return (
    <motion.tr
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
    >
      <td className="px-4 py-3">
        <span className="font-medium text-slate-200 text-sm">{execution.pipelineName}</span>
        <p className="text-xs text-slate-500 mt-0.5 font-mono">{execution.id}</p>
      </td>
      <td className="px-4 py-3">
        <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full', getStatusBadgeClass(execution.status))}>
          <span className={cn('w-1.5 h-1.5 rounded-full', getStatusDot(execution.status), execution.status === 'running' && 'pulse-dot')} />
          {execution.status}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-slate-400">{formatDate(execution.startTime)}</td>
      <td className="px-4 py-3 text-sm text-slate-400">
        {execution.endTime ? formatDate(execution.endTime) : '—'}
      </td>
      <td className="px-4 py-3 text-sm font-mono text-slate-300">
        {execution.duration ? formatDuration(execution.duration) : (
          <span className="flex items-center gap-1 text-blue-400"><Clock className="w-3 h-3 pulse-dot" />Live</span>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-slate-300 font-medium">
        {execution.recordsProcessed ? formatNumber(execution.recordsProcessed) : '—'}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <Button
            size="xs"
            variant="ghost"
            leftIcon={<Eye className="w-3 h-3" />}
            onClick={onViewLogs}
            id={`view-logs-${execution.id}`}
          >
            Logs
          </Button>
          {execution.status === 'failed' && (
            <Button
              size="xs"
              variant="ghost"
              leftIcon={retrying ? <RotateCcw className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />}
              onClick={handleRetry}
              loading={retrying}
            >
              Retry
            </Button>
          )}
          {execution.status === 'running' && (
            <Button
              size="xs"
              variant="danger"
              leftIcon={<XCircle className="w-3 h-3" />}
              onClick={handleCancel}
              loading={cancelling}
            >
              Cancel
            </Button>
          )}
        </div>
      </td>
    </motion.tr>
  );
};

export const ExecutionsPage: React.FC = () => {
  const { executions, fetchExecutions, loading } = useExecutionStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewingExecution, setViewingExecution] = useState<PipelineExecution | null>(null);

  useEffect(() => { fetchExecutions(); }, []);

  const filtered = executions.filter(e => {
    if (search && !e.pipelineName.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    return true;
  });

  const stats = {
    total: executions.length,
    running: executions.filter(e => e.status === 'running').length,
    success: executions.filter(e => e.status === 'success').length,
    failed: executions.filter(e => e.status === 'failed').length,
  };

  const executionLogs = MOCK_LOGS.filter(l => l.executionId === viewingExecution?.id);

  return (
    <div>
      <SectionHeader
        title="Pipeline Executions"
        description="Monitor and manage your pipeline execution history"
        actions={
          <Button variant="outline" leftIcon={<Download className="w-4 h-4" />} id="export-executions-btn">
            Export
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total', value: stats.total, color: 'text-slate-200', bg: 'bg-slate-800/50' },
          { label: 'Running', value: stats.running, color: 'text-blue-400', bg: 'bg-blue-500/10 border border-blue-500/20' },
          { label: 'Success', value: stats.success, color: 'text-green-400', bg: 'bg-green-500/10 border border-green-500/20' },
          { label: 'Failed', value: stats.failed, color: 'text-red-400', bg: 'bg-red-500/10 border border-red-500/20' },
        ].map(stat => (
          <div key={stat.label} className={cn('p-4 rounded-xl', stat.bg)}>
            <p className="text-xs text-slate-400 mb-1">{stat.label}</p>
            <p className={cn('text-2xl font-bold', stat.color)}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <SearchInput value={search} onChange={setSearch} placeholder="Search pipelines..." className="flex-1 min-w-[200px] max-w-sm" />
        <Select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="w-36"
          id="execution-status-filter"
          options={[
            { label: 'All Status', value: 'all' },
            { label: 'Running', value: 'running' },
            { label: 'Success', value: 'success' },
            { label: 'Failed', value: 'failed' },
            { label: 'Cancelled', value: 'cancelled' },
          ]}
        />
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-2">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {['Pipeline', 'Status', 'Start Time', 'End Time', 'Duration', 'Records', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(execution => (
                  <ExecutionRow
                    key={execution.id}
                    execution={execution}
                    onViewLogs={() => setViewingExecution(execution)}
                  />
                ))}
              </tbody>
            </table>
            {!filtered.length && (
              <div className="text-center py-12 text-slate-400">No executions found</div>
            )}
          </div>
        )}
      </Card>

      {/* Logs Modal */}
      <Modal
        open={!!viewingExecution}
        onClose={() => setViewingExecution(null)}
        title={`Logs: ${viewingExecution?.pipelineName}`}
        size="xl"
      >
        <div className="p-5 space-y-4">
          {/* Execution Summary */}
          {viewingExecution && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Status', value: viewingExecution.status },
                { label: 'Duration', value: viewingExecution.duration ? formatDuration(viewingExecution.duration) : 'Ongoing' },
                { label: 'Records', value: viewingExecution.recordsProcessed ? formatNumber(viewingExecution.recordsProcessed) : '—' },
                { label: 'Started', value: formatDate(viewingExecution.startTime, 'HH:mm:ss') },
              ].map(item => (
                <div key={item.label} className="p-3 bg-slate-800/50 rounded-lg">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="text-sm font-medium text-slate-200 mt-0.5 capitalize">{item.value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Error message */}
          {viewingExecution?.errorMessage && (
            <div className="flex items-start gap-3 p-3 bg-red-900/20 border border-red-700/30 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-300">{viewingExecution.errorMessage}</p>
            </div>
          )}

          {/* Log entries */}
          <div className="bg-slate-950 rounded-xl p-4 max-h-80 overflow-y-auto font-mono text-xs space-y-2">
            {executionLogs.length > 0 ? executionLogs.map(log => (
              <div key={log.id} className="flex items-start gap-3">
                <span className="text-slate-600 flex-shrink-0">{formatDate(log.timestamp, 'HH:mm:ss.SSS')}</span>
                <span className={cn('flex-shrink-0 uppercase font-bold', {
                  'text-blue-400': log.severity === 'info',
                  'text-yellow-400': log.severity === 'warn',
                  'text-red-400': log.severity === 'error',
                  'text-purple-400': log.severity === 'debug',
                  'text-green-400': log.severity === 'success',
                })}>[{log.severity}]</span>
                <span className="text-slate-300">{log.message}</span>
              </div>
            )) : (
              <p className="text-slate-500">No logs available for this execution.</p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
