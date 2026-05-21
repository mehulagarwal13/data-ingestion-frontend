import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Play, Pause, Trash2, Edit, GitBranch, MoreHorizontal,
  ChevronRight, Clock, Tag, AlertCircle, Search as SearchIcon,
} from 'lucide-react';
import {
  Card, Button, Badge, Modal, SectionHeader, EmptyState,
  ConfirmDialog, Select, Tabs, SearchInput,
} from '@/components/ui';
import { usePipelineStore, useSourceStore, useTargetStore } from '@/store';
import { cn, formatDate, formatRelative, getStatusBadgeClass, getStatusDot } from '@/utils';
import type { Pipeline } from '@/types';
import toast from 'react-hot-toast';

const ENVIRONMENT_COLORS: Record<string, string> = {
  production: 'bg-red-900/30 text-red-300 border border-red-700/30',
  staging: 'bg-yellow-900/30 text-yellow-300 border border-yellow-700/30',
  development: 'bg-blue-900/30 text-blue-300 border border-blue-700/30',
};

const PipelineCard: React.FC<{
  pipeline: Pipeline;
  onRun: () => void;
  onDelete: () => void;
  onEdit: () => void;
}> = ({ pipeline, onRun, onDelete, onEdit }) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const { triggerRun } = usePipelineStore();

  const handleRun = async () => {
    setRunning(true);
    await triggerRun(pipeline.id);
    toast.success(`Pipeline "${pipeline.name}" started!`);
    setRunning(false);
    onRun();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <Card hover glow className="group relative">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0 pr-3">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <h3 className="font-semibold text-slate-100 text-sm truncate">{pipeline.name}</h3>
              <span className={cn('text-xs px-2 py-0.5 rounded-full', ENVIRONMENT_COLORS[pipeline.environment])}>
                {pipeline.environment}
              </span>
            </div>
            {pipeline.description && (
              <p className="text-xs text-slate-500 mb-3 line-clamp-2">{pipeline.description}</p>
            )}
            {/* Source → Target Flow */}
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 px-2 py-1 bg-slate-800/80 rounded-lg border border-white/5">
                <span className="text-green-400">◆</span>
                <span className="text-slate-300 truncate max-w-[80px]">{pipeline.sourceName}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
              {pipeline.transformations.length > 0 && (
                <>
                  <span className="flex items-center gap-1 px-2 py-1 bg-slate-800/80 rounded-lg border border-white/5">
                    <span className="text-purple-400">⬡</span>
                    <span className="text-slate-300">{pipeline.transformations.length}T</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                </>
              )}
              <span className="flex items-center gap-1 px-2 py-1 bg-slate-800/80 rounded-lg border border-white/5">
                <span className="text-orange-400">◆</span>
                <span className="text-slate-300 truncate max-w-[80px]">{pipeline.targetName}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className={cn('flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full', getStatusBadgeClass(pipeline.status))}>
              <span className={cn('w-1.5 h-1.5 rounded-full', getStatusDot(pipeline.status), pipeline.status === 'running' && 'pulse-dot')} />
              {pipeline.status}
            </span>
            <div className="relative">
              <button onClick={() => setMenuOpen(!menuOpen)} className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer">
                <MoreHorizontal className="w-4 h-4" />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute right-0 top-8 z-20 w-44 glass-card shadow-xl py-1">
                      <button onClick={() => { navigate(`/pipelines/builder?id=${pipeline.id}`); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer">
                        <GitBranch className="w-3.5 h-3.5" /> Open Builder
                      </button>
                      <button onClick={() => { onEdit(); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer">
                        <Edit className="w-3.5 h-3.5" /> Edit Config
                      </button>
                      <button onClick={() => { onDelete(); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-slate-700 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Meta Info */}
        <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
          {pipeline.successRate !== undefined && (
            <span className={cn(pipeline.successRate >= 95 ? 'text-green-400' : pipeline.successRate >= 80 ? 'text-yellow-400' : 'text-red-400')}>
              {pipeline.successRate.toFixed(1)}% success
            </span>
          )}
          {pipeline.schedule.type !== 'manual' && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {pipeline.schedule.cron ?? `Every ${pipeline.schedule.interval}${pipeline.schedule.intervalUnit?.charAt(0)}`}
            </span>
          )}
          {pipeline.lastRun && (
            <span>Last: {formatRelative(pipeline.lastRun)}</span>
          )}
        </div>

        {/* Tags */}
        {pipeline.tags.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5 flex-wrap">
            <Tag className="w-3 h-3 text-slate-500" />
            {pipeline.tags.map(tag => (
              <span key={tag} className="text-xs px-1.5 py-0.5 bg-slate-800/80 text-slate-400 rounded border border-white/5">{tag}</span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 pt-3 border-t border-white/5 flex gap-2">
          <Button
            size="xs" variant={pipeline.status === 'running' ? 'secondary' : 'ghost'}
            leftIcon={running || pipeline.status === 'running' ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            onClick={handleRun}
            loading={running}
            disabled={pipeline.status === 'running'}
            className="flex-1"
          >
            {running ? 'Starting...' : pipeline.status === 'running' ? 'Running' : 'Run Now'}
          </Button>
          <Button size="xs" variant="ghost" leftIcon={<GitBranch className="w-3 h-3" />} onClick={() => navigate(`/pipelines/builder?id=${pipeline.id}`)} className="flex-1">
            Builder
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};

export const PipelinesPage: React.FC = () => {
  const { pipelines, deletePipeline, loading } = usePipelineStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [envFilter, setEnvFilter] = useState('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('all');

  const filtered = pipelines.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (envFilter !== 'all' && p.environment !== envFilter) return false;
    if (activeTab === 'active') return ['active', 'running'].includes(p.status);
    if (activeTab === 'failed') return p.status === 'failed';
    if (activeTab === 'draft') return p.status === 'draft';
    return true;
  });

  const tabs = [
    { id: 'all', label: 'All', count: pipelines.length },
    { id: 'active', label: 'Active', count: pipelines.filter(p => ['active', 'running'].includes(p.status)).length },
    { id: 'failed', label: 'Failed', count: pipelines.filter(p => p.status === 'failed').length },
    { id: 'draft', label: 'Draft', count: pipelines.filter(p => p.status === 'draft').length },
  ];

  return (
    <div>
      <SectionHeader
        title="Data Pipelines"
        description="Manage your ETL/ELT data pipeline workflows"
        actions={
          <div className="flex gap-3">
            <Button variant="outline" leftIcon={<GitBranch className="w-4 h-4" />} onClick={() => navigate('/pipelines/builder')} id="open-builder-btn">
              Pipeline Builder
            </Button>
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => navigate('/pipelines/builder')} id="create-pipeline-btn">
              New Pipeline
            </Button>
          </div>
        }
      />

      {/* Tabs */}
      <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} className="mb-5" />

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <SearchInput value={search} onChange={setSearch} placeholder="Search pipelines..." className="flex-1 min-w-[200px] max-w-sm" />
        <Select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="w-36"
          id="pipeline-status-filter"
          options={[
            { label: 'All Status', value: 'all' },
            { label: 'Active', value: 'active' },
            { label: 'Running', value: 'running' },
            { label: 'Failed', value: 'failed' },
            { label: 'Inactive', value: 'inactive' },
            { label: 'Draft', value: 'draft' },
          ]}
        />
        <Select
          value={envFilter}
          onChange={e => setEnvFilter(e.target.value)}
          className="w-40"
          id="pipeline-env-filter"
          options={[
            { label: 'All Environments', value: 'all' },
            { label: 'Production', value: 'production' },
            { label: 'Staging', value: 'staging' },
            { label: 'Development', value: 'development' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<GitBranch className="w-12 h-12" />}
          title="No pipelines found"
          description="Create your first pipeline to start moving data."
          action={<Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => navigate('/pipelines/builder')}>Create Pipeline</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map(pipeline => (
              <PipelineCard
                key={pipeline.id}
                pipeline={pipeline}
                onRun={() => {}}
                onEdit={() => navigate(`/pipelines/builder?id=${pipeline.id}`)}
                onDelete={() => setDeletingId(pipeline.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <ConfirmDialog
        open={!!deletingId}
        title="Delete Pipeline"
        description="This will permanently delete this pipeline and all its execution history. This action cannot be undone."
        onConfirm={() => { if (deletingId) { deletePipeline(deletingId); toast.success('Pipeline deleted'); setDeletingId(null); } }}
        onCancel={() => setDeletingId(null)}
        confirmLabel="Delete Pipeline"
        danger
      />
    </div>
  );
};
