import React from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  GitBranch, Play, AlertTriangle, Database, Target,
  Clock, TrendingUp, Activity, Zap, CheckCircle,
} from 'lucide-react';
import {
  Card, CardHeader, CardTitle, StatCard, Badge, Table, SectionHeader
} from '@/components/ui';
import { useSourceStore, usePipelineStore, useTargetStore, useExecutionStore } from '@/store';
import {
  MOCK_DASHBOARD_STATS, MOCK_SUCCESS_RATE_DATA,
  MOCK_DATA_PROCESSED, MOCK_PIPELINE_ACTIVITY, MOCK_EXECUTION_STATS,
} from '@/services/mockData';
import { formatDate, formatRelative, formatNumber, formatDuration, getStatusBadgeClass, formatCompact } from '@/utils';
import type { PipelineExecution } from '@/types';
import { cn } from '@/utils';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card p-3 shadow-xl">
        <p className="text-xs text-slate-400 mb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-xs" style={{ color: p.color }}>
            {p.name}: <span className="font-semibold">{typeof p.value === 'number' ? formatCompact(p.value) : p.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const DashboardPage: React.FC = () => {
  const stats = MOCK_DASHBOARD_STATS;
  const { pipelines } = usePipelineStore();
  const { sources } = useSourceStore();
  const { targets } = useTargetStore();
  const { executions } = useExecutionStore();

  const recentExecutions = executions.slice(0, 6);

  const executionColumns = [
    {
      key: 'pipelineName', header: 'Pipeline',
      render: (row: PipelineExecution) => (
        <span className="font-medium text-slate-200 text-sm">{row.pipelineName}</span>
      ),
    },
    {
      key: 'status', header: 'Status',
      render: (row: PipelineExecution) => (
        <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', getStatusBadgeClass(row.status))}>
          {row.status}
        </span>
      ),
    },
    {
      key: 'startTime', header: 'Started',
      render: (row: PipelineExecution) => (
        <span className="text-slate-400 text-sm">{formatRelative(row.startTime)}</span>
      ),
    },
    {
      key: 'duration', header: 'Duration',
      render: (row: PipelineExecution) => (
        <span className="text-slate-400 text-sm font-mono">
          {row.duration ? formatDuration(row.duration) : '—'}
        </span>
      ),
    },
    {
      key: 'recordsProcessed', header: 'Records',
      render: (row: PipelineExecution) => (
        <span className="text-slate-300 text-sm font-medium">
          {row.recordsProcessed ? formatNumber(row.recordsProcessed) : '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Platform Overview"
        description={`Last updated ${formatRelative(stats.lastSyncTime)}`}
        actions={
          <div className="flex items-center gap-2 text-xs text-green-400 bg-green-400/10 border border-green-400/20 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
            All Systems Operational
          </div>
        }
      />

      {/* Stat Cards */}
      <motion.div
        variants={{ animate: { transition: { staggerChildren: 0.07 } } }}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
      >
        {[
          { title: 'Total Pipelines', value: stats.totalPipelines, icon: <GitBranch className="w-5 h-5 text-blue-400" />, color: 'bg-blue-500/10', change: '+2 this week', positive: true },
          { title: 'Running', value: stats.runningPipelines, icon: <Play className="w-5 h-5 text-green-400" />, color: 'bg-green-500/10', subtitle: 'pipelines active' },
          { title: 'Failed', value: stats.failedPipelines, icon: <AlertTriangle className="w-5 h-5 text-red-400" />, color: 'bg-red-500/10', change: '-1 vs yesterday', positive: false },
          { title: 'Sources', value: stats.totalSources, icon: <Database className="w-5 h-5 text-purple-400" />, color: 'bg-purple-500/10', subtitle: 'connectors' },
          { title: 'Targets', value: stats.totalTargets, icon: <Target className="w-5 h-5 text-orange-400" />, color: 'bg-orange-500/10', subtitle: 'destinations' },
          { title: 'Success Rate', value: `${stats.successRate}%`, icon: <TrendingUp className="w-5 h-5 text-cyan-400" />, color: 'bg-cyan-500/10', change: '+1.2%', positive: true },
        ].map((stat, i) => (
          <motion.div key={i} variants={fadeUp}>
            <StatCard {...stat} />
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Success Rate Chart */}
        <motion.div variants={fadeUp} initial="initial" animate="animate" className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Success Rate (7 days)</CardTitle>
              <Badge className="badge-success" dot dotColor="bg-green-400">Live</Badge>
            </CardHeader>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MOCK_SUCCESS_RATE_DATA}>
                <defs>
                  <linearGradient id="successGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="failedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={[85, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="rate" name="Success %" stroke="#4ade80" strokeWidth={2} fill="url(#successGrad)" />
                <Area type="monotone" dataKey="failed" name="Failed %" stroke="#f87171" strokeWidth={2} fill="url(#failedGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Execution Stats Pie */}
        <motion.div variants={fadeUp} initial="initial" animate="animate">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Execution Stats</CardTitle>
              <span className="text-xs text-slate-500">All time</span>
            </CardHeader>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={MOCK_EXECUTION_STATS} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {MOCK_EXECUTION_STATS.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {MOCK_EXECUTION_STATS.map(item => (
                <div key={item.name} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-slate-400">{item.name}</span>
                  <span className="text-xs font-semibold text-slate-200 ml-auto">{item.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Processed */}
        <motion.div variants={fadeUp} initial="initial" animate="animate">
          <Card>
            <CardHeader>
              <CardTitle>Data Processed Today</CardTitle>
              <span className="text-xs text-slate-500">{formatNumber(stats.totalRecordsProcessed)} total records</span>
            </CardHeader>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={MOCK_DATA_PROCESSED}>
                <defs>
                  <linearGradient id="dataGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={formatCompact} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="records" name="Records" stroke="#3b82f6" strokeWidth={2} fill="url(#dataGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Pipeline Activity */}
        <motion.div variants={fadeUp} initial="initial" animate="animate">
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Activity (Monthly)</CardTitle>
            </CardHeader>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={MOCK_PIPELINE_ACTIVITY} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#64748b' }} />
                <Bar dataKey="success" name="Success" fill="#4ade80" radius={[3, 3, 0, 0]} />
                <Bar dataKey="failed" name="Failed" fill="#f87171" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div variants={fadeUp} initial="initial" animate="animate">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <CardTitle>Recent Pipeline Executions</CardTitle>
            </div>
            <Badge className="badge-running" dot dotColor="bg-blue-400">
              {executions.filter(e => e.status === 'running').length} Running
            </Badge>
          </CardHeader>
          <Table
            columns={executionColumns}
            data={recentExecutions}
            keyField="id"
          />
        </Card>
      </motion.div>

      {/* Bottom Row - Quick Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Sources Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-400" />
              <CardTitle>Sources</CardTitle>
            </div>
          </CardHeader>
          <div className="space-y-2">
            {sources.slice(0, 4).map(source => (
              <div key={source.id} className="flex items-center justify-between py-1">
                <span className="text-sm text-slate-300 truncate mr-2">{source.name}</span>
                <span className={cn('flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium', getStatusBadgeClass(source.status))}>
                  {source.status}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Pipeline Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-blue-400" />
              <CardTitle>Pipelines</CardTitle>
            </div>
          </CardHeader>
          <div className="space-y-2">
            {pipelines.slice(0, 4).map(pipeline => (
              <div key={pipeline.id} className="flex items-center justify-between py-1">
                <span className="text-sm text-slate-300 truncate mr-2">{pipeline.name}</span>
                <span className={cn('flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium', getStatusBadgeClass(pipeline.status))}>
                  {pipeline.status}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* System Info */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <CardTitle>System Health</CardTitle>
            </div>
          </CardHeader>
          <div className="space-y-3">
            {[
              { label: 'Scheduler', status: 'Healthy', ok: true },
              { label: 'Queue Worker', status: 'Healthy', ok: true },
              { label: 'API Gateway', status: 'Healthy', ok: true },
              { label: 'Alerting', status: '1 Alert Active', ok: false },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-slate-400">{item.label}</span>
                <div className="flex items-center gap-1.5">
                  <span className={cn('w-1.5 h-1.5 rounded-full', item.ok ? 'bg-green-400' : 'bg-yellow-400')} />
                  <span className={cn('text-xs font-medium', item.ok ? 'text-green-400' : 'text-yellow-400')}>
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
