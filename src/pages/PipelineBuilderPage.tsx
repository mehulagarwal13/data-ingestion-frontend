import React, { useCallback, useMemo, useState } from 'react';
import ReactFlow, {
  Background, Controls, MiniMap, addEdge,
  useNodesState, useEdgesState, BackgroundVariant,
  type Connection, type Edge, type Node,
  Handle, Position, MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion } from 'framer-motion';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Save, Plus, ChevronRight, Zap, Check, ArrowLeft } from 'lucide-react';
import { Button, Card, Input, Select, Textarea, SectionHeader } from '@/components/ui';
import { usePipelineStore, useSourceStore, useTargetStore } from '@/store';
import { SOURCE_CONNECTORS, TARGET_CONNECTORS } from '@/configs/connectors';
import { cn } from '@/utils';
import type { FlowNodeData } from '@/types';
import toast from 'react-hot-toast';

// ========================
// Custom Node Components
// ========================
const SourceNode: React.FC<{ data: FlowNodeData; selected: boolean }> = ({ data, selected }) => {
  const connector = SOURCE_CONNECTORS[data.sourceType as string];
  return (
    <div className={cn('flow-node flow-node-source min-w-[180px]', selected && 'selected')}>
      <Handle type="source" position={Position.Right} className="!bg-green-400 !border-green-600 !w-3 !h-3" />
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-base">
          {connector?.icon ?? '🗄️'}
        </div>
        <div>
          <p className="text-xs font-semibold text-green-300">SOURCE</p>
          <p className="text-sm font-medium text-white leading-tight">{data.label}</p>
          {connector && <p className="text-xs text-slate-400">{connector.label}</p>}
        </div>
      </div>
    </div>
  );
};

const TransformNode: React.FC<{ data: FlowNodeData; selected: boolean }> = ({ data, selected }) => {
  const icons: Record<string, string> = {
    column_mapping: '🗂️', validation: '✅', rename: '✏️', sql: '📊', filter: '🔽',
  };
  return (
    <div className={cn('flow-node flow-node-transform min-w-[160px]', selected && 'selected')}>
      <Handle type="target" position={Position.Left} className="!bg-purple-400 !border-purple-600 !w-3 !h-3" />
      <Handle type="source" position={Position.Right} className="!bg-purple-400 !border-purple-600 !w-3 !h-3" />
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-base">
          {icons[data.sourceType as string] ?? '⚙️'}
        </div>
        <div>
          <p className="text-xs font-semibold text-purple-300">TRANSFORM</p>
          <p className="text-sm font-medium text-white leading-tight">{data.label}</p>
        </div>
      </div>
    </div>
  );
};

const TargetNode: React.FC<{ data: FlowNodeData; selected: boolean }> = ({ data, selected }) => {
  const connector = TARGET_CONNECTORS[data.sourceType as string];
  return (
    <div className={cn('flow-node flow-node-target min-w-[180px]', selected && 'selected')}>
      <Handle type="target" position={Position.Left} className="!bg-orange-400 !border-orange-600 !w-3 !h-3" />
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-base">
          {connector?.icon ?? '🎯'}
        </div>
        <div>
          <p className="text-xs font-semibold text-orange-300">TARGET</p>
          <p className="text-sm font-medium text-white leading-tight">{data.label}</p>
          {connector && <p className="text-xs text-slate-400">{connector.label}</p>}
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  source: SourceNode,
  transform: TransformNode,
  target: TargetNode,
};

// ========================
// Step Form Components
// ========================
type Step = 1 | 2 | 3 | 4;

interface PipelineConfig {
  name: string;
  description: string;
  environment: string;
  tags: string;
  sourceId: string;
  targetId: string;
  scheduleType: string;
  cron: string;
  retryCount: string;
}

const STEPS = [
  { num: 1, label: 'Basic Info' },
  { num: 2, label: 'Source' },
  { num: 3, label: 'Target' },
  { num: 4, label: 'Schedule' },
];

// ========================
// Main Pipeline Builder
// ========================
export const PipelineBuilderPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const pipelineId = searchParams.get('id');
  const { pipelines, addPipeline, updatePipeline } = usePipelineStore();
  const { sources } = useSourceStore();
  const { targets } = useTargetStore();

  const existingPipeline = pipelines.find(p => p.id === pipelineId);

  const [step, setStep] = useState<Step>(1);
  const [saving, setSaving] = useState(false);
  const [showCanvas, setShowCanvas] = useState(false);
  const [config, setConfig] = useState<PipelineConfig>({
    name: existingPipeline?.name ?? '',
    description: existingPipeline?.description ?? '',
    environment: existingPipeline?.environment ?? 'production',
    tags: existingPipeline?.tags.join(', ') ?? '',
    sourceId: existingPipeline?.sourceId ?? '',
    targetId: existingPipeline?.targetId ?? '',
    scheduleType: existingPipeline?.schedule.type ?? 'cron',
    cron: existingPipeline?.schedule.cron ?? '0 * * * *',
    retryCount: String(existingPipeline?.schedule.retryCount ?? 3),
  });

  // Build initial Flow nodes from config
  const initialNodes: Node[] = useMemo(() => {
    const nodes: Node[] = [];
    const selectedSource = sources.find(s => s.id === config.sourceId);
    const selectedTarget = targets.find(t => t.id === config.targetId);

    if (selectedSource) {
      nodes.push({
        id: 'source-1',
        type: 'source',
        position: { x: 80, y: 200 },
        data: { label: selectedSource.name, nodeType: 'source', sourceType: selectedSource.type } as FlowNodeData,
      });
    }
    if (selectedTarget) {
      nodes.push({
        id: 'target-1',
        type: 'target',
        position: { x: 380, y: 200 },
        data: { label: selectedTarget.name, nodeType: 'target', sourceType: selectedTarget.type } as FlowNodeData,
      });
    }
    return nodes;
  }, [config, sources, targets]);

  const initialEdges: Edge[] = useMemo(() => {
    const edges: Edge[] = [];
    const allIds = initialNodes.map(n => n.id);
    for (let i = 0; i < allIds.length - 1; i++) {
      edges.push({
        id: `e-${allIds[i]}-${allIds[i + 1]}`,
        source: allIds[i],
        target: allIds[i + 1],
        markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
        style: { stroke: '#3b82f6', strokeWidth: 2 },
        animated: true,
      });
    }
    return edges;
  }, [initialNodes]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback((params: Connection) => {
    setEdges(eds => addEdge({ ...params, markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' }, style: { stroke: '#3b82f6', strokeWidth: 2 }, animated: true }, eds));
  }, [setEdges]);

  const handleSave = async () => {
    if (!config.name || !config.sourceId || !config.targetId) {
      toast.error('Please fill in all required fields');
      return;
    }
    setSaving(true);
    await new Promise(r => setTimeout(r, 1000));

    const selectedSource = sources.find(s => s.id === config.sourceId);
    const selectedTarget = targets.find(t => t.id === config.targetId);

    const pipelineData = {
      name: config.name,
      description: config.description,
      environment: config.environment as 'production' | 'staging' | 'development',
      tags: config.tags.split(',').map(t => t.trim()).filter(Boolean),
      sourceId: config.sourceId,
      sourceName: selectedSource?.name,
      targetId: config.targetId,
      targetName: selectedTarget?.name,
      transformations: [],
      schedule: {
        type: config.scheduleType as 'manual' | 'cron',
        cron: config.cron,
        retryCount: parseInt(config.retryCount),
      },
      status: 'active' as const,
      successRate: 0,
    };

    if (pipelineId && existingPipeline) {
      updatePipeline(pipelineId, pipelineData);
      toast.success('Pipeline updated!');
    } else {
      addPipeline(pipelineData);
      toast.success('Pipeline created!');
    }

    setSaving(false);
    navigate('/pipelines');
  };

  const selectedSource = sources.find(s => s.id === config.sourceId);
  const selectedTarget = targets.find(t => t.id === config.targetId);

  if (showCanvas) {
    return (
      <div className="h-[calc(100vh-4rem)] flex flex-col">
        {/* Canvas Toolbar */}
        <div className="flex items-center gap-3 p-3 glass border-b border-white/5">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={() => setShowCanvas(false)}>
            Back to Config
          </Button>
          <span className="text-sm font-medium text-slate-300">{config.name || 'Untitled Pipeline'}</span>
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => {
              const newNode: Node = {
                id: `transform-${Date.now()}`,
                type: 'transform',
                position: { x: 300, y: 300 },
                data: { label: 'New Transform', nodeType: 'transform', sourceType: 'sql' } as FlowNodeData,
              };
              setNodes(ns => [...ns, newNode]);
            }}>
              Add Transform
            </Button>
            <Button size="sm" leftIcon={<Save className="w-4 h-4" />} onClick={handleSave} loading={saving}>
              Save Pipeline
            </Button>
          </div>
        </div>

        {/* Flow Canvas */}
        <div className="flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
            className="bg-[#080c18]"
          >
            <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(255,255,255,0.05)" />
            <Controls />
            <MiniMap
              nodeColor={n => {
                if (n.type === 'source') return '#4ade80';
                if (n.type === 'transform') return '#a78bfa';
                if (n.type === 'target') return '#fb923c';
                return '#475569';
              }}
              maskColor="rgba(8, 12, 24, 0.8)"
            />
          </ReactFlow>
        </div>
      </div>
    );
  }

  // Step-by-step config form
  return (
    <div>
      <SectionHeader
        title={pipelineId ? 'Edit Pipeline' : 'Create Pipeline'}
        description="Configure and visualize your data pipeline"
        actions={
          <div className="flex gap-3">
            <Button variant="outline" leftIcon={<Zap className="w-4 h-4" />} onClick={() => setShowCanvas(true)} disabled={!config.name}>
              Visual Builder
            </Button>
            <Button leftIcon={<Save className="w-4 h-4" />} onClick={handleSave} loading={saving} disabled={!config.name || !config.sourceId || !config.targetId} id="save-pipeline-btn">
              {saving ? 'Saving...' : pipelineId ? 'Update Pipeline' : 'Create Pipeline'}
            </Button>
          </div>
        }
      />

      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.num}>
            <button
              onClick={() => setStep(s.num as Step)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex-shrink-0 cursor-pointer',
                step === s.num ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' :
                  step > s.num ? 'bg-green-600/20 text-green-400 border border-green-500/30' :
                    'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50',
              )}
            >
              {step > s.num ? <Check className="w-4 h-4" /> : <span>{s.num}</span>}
              {s.label}
            </button>
            {i < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-slate-600 flex-shrink-0" />}
          </React.Fragment>
        ))}
      </div>

      {/* Step Content */}
      <div className="max-w-2xl">
        {step === 1 && (
          <Card>
            <h3 className="text-base font-semibold text-white mb-5">Basic Details</h3>
            <div className="space-y-4">
              <Input label="Pipeline Name" placeholder="e.g. Orders → Snowflake ETL" required value={config.name} onChange={e => setConfig(p => ({ ...p, name: e.target.value }))} id="pipeline-name-input" />
              <Textarea label="Description" placeholder="Describe what this pipeline does..." value={config.description} onChange={e => setConfig(p => ({ ...p, description: e.target.value }))} id="pipeline-desc-input" />
              <Select
                label="Environment"
                value={config.environment}
                onChange={e => setConfig(p => ({ ...p, environment: e.target.value }))}
                options={[
                  { label: 'Production', value: 'production' },
                  { label: 'Staging', value: 'staging' },
                  { label: 'Development', value: 'development' },
                ]}
                id="pipeline-env-select"
              />
              <Input label="Tags" placeholder="etl, orders, critical (comma-separated)" value={config.tags} onChange={e => setConfig(p => ({ ...p, tags: e.target.value }))} hint="Separate tags with commas" id="pipeline-tags-input" />
            </div>
            <div className="flex justify-end mt-5">
              <Button onClick={() => setStep(2)} rightIcon={<ChevronRight className="w-4 h-4" />} disabled={!config.name}>Next: Select Source</Button>
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <h3 className="text-base font-semibold text-white mb-5">Select Source</h3>
            <div className="space-y-3">
              {sources.map(source => {
                const connector = SOURCE_CONNECTORS[source.type];
                return (
                  <motion.button
                    key={source.id}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => setConfig(p => ({ ...p, sourceId: source.id }))}
                    className={cn(
                      'w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 cursor-pointer text-left',
                      config.sourceId === source.id
                        ? 'border-blue-500/60 bg-blue-500/10'
                        : 'border-white/5 bg-slate-800/40 hover:border-white/10',
                    )}
                  >
                    <span className="text-xl">{connector?.icon ?? '🔌'}</span>
                    <div className="flex-1">
                      <p className="font-medium text-slate-100 text-sm">{source.name}</p>
                      <p className="text-xs text-slate-400">{connector?.label ?? source.type}</p>
                    </div>
                    <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0',
                      config.sourceId === source.id ? 'border-blue-400 bg-blue-500' : 'border-slate-600',
                    )}>
                      {config.sourceId === source.id && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>
            <div className="flex justify-between mt-5">
              <Button variant="ghost" onClick={() => setStep(1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>Back</Button>
              <Button onClick={() => setStep(3)} rightIcon={<ChevronRight className="w-4 h-4" />} disabled={!config.sourceId}>Next: Select Target</Button>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <h3 className="text-base font-semibold text-white mb-5">Select Target</h3>
            <div className="space-y-3">
              {targets.map(target => {
                const connector = TARGET_CONNECTORS[target.type];
                return (
                  <motion.button
                    key={target.id}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => setConfig(p => ({ ...p, targetId: target.id }))}
                    className={cn(
                      'w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 cursor-pointer text-left',
                      config.targetId === target.id ? 'border-orange-500/60 bg-orange-500/10' : 'border-white/5 bg-slate-800/40 hover:border-white/10',
                    )}
                  >
                    <span className="text-xl">{connector?.icon ?? '🎯'}</span>
                    <div className="flex-1">
                      <p className="font-medium text-slate-100 text-sm">{target.name}</p>
                      <p className="text-xs text-slate-400">{connector?.label ?? target.type}</p>
                    </div>
                    <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0',
                      config.targetId === target.id ? 'border-orange-400 bg-orange-500' : 'border-slate-600',
                    )}>
                      {config.targetId === target.id && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>
            <div className="flex justify-between mt-5">
              <Button variant="ghost" onClick={() => setStep(2)} leftIcon={<ArrowLeft className="w-4 h-4" />}>Back</Button>
              <Button onClick={() => setStep(4)} rightIcon={<ChevronRight className="w-4 h-4" />} disabled={!config.targetId}>Next: Schedule</Button>
            </div>
          </Card>
        )}

        {step === 4 && (
          <Card>
            <h3 className="text-base font-semibold text-white mb-5">Schedule</h3>
            <div className="space-y-4">
              <Select
                label="Schedule Type"
                value={config.scheduleType}
                onChange={e => setConfig(p => ({ ...p, scheduleType: e.target.value }))}
                options={[
                  { label: 'Manual Trigger', value: 'manual' },
                  { label: 'Cron Expression', value: 'cron' },
                  { label: 'Interval', value: 'interval' },
                ]}
                id="schedule-type-select"
              />
              {config.scheduleType === 'cron' && (
                <Input
                  label="Cron Expression"
                  placeholder="0 * * * * (every hour)"
                  value={config.cron}
                  onChange={e => setConfig(p => ({ ...p, cron: e.target.value }))}
                  hint="Standard cron format: minute hour day month weekday"
                  id="cron-expression-input"
                />
              )}
              <Input
                label="Retry Count"
                type="number"
                value={config.retryCount}
                onChange={e => setConfig(p => ({ ...p, retryCount: e.target.value }))}
                hint="Number of retry attempts on failure"
                id="retry-count-input"
              />

              {/* Summary */}
              <div className="mt-4 p-4 rounded-xl bg-slate-800/50 border border-white/5">
                <p className="text-xs font-medium text-slate-300 mb-3">Pipeline Summary</p>
                <div className="space-y-2 text-xs text-slate-400">
                  <div className="flex justify-between"><span>Name</span><span className="text-slate-200">{config.name}</span></div>
                  <div className="flex justify-between"><span>Source</span><span className="text-green-300">{selectedSource?.name ?? '—'}</span></div>
                  <div className="flex justify-between"><span>Target</span><span className="text-orange-300">{selectedTarget?.name ?? '—'}</span></div>
                  <div className="flex justify-between"><span>Environment</span><span className="text-slate-200 capitalize">{config.environment}</span></div>
                </div>
              </div>
            </div>
            <div className="flex justify-between mt-5">
              <Button variant="ghost" onClick={() => setStep(3)} leftIcon={<ArrowLeft className="w-4 h-4" />}>Back</Button>
              <Button onClick={handleSave} loading={saving} leftIcon={<Save className="w-4 h-4" />}>
                {pipelineId ? 'Update Pipeline' : 'Create Pipeline'}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
