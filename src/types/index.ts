// ========================
// Auth Types
// ========================
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'engineer' | 'viewer';
  avatar?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// ========================
// Source Types
// ========================
export type SourceCategory = 'database' | 'api' | 'cloud_storage' | 'streaming' | 'file';
export type SourceType =
  | 'mysql' | 'postgresql' | 'mongodb' | 'oracle' | 'sqlserver'
  | 'rest_api' | 'graphql'
  | 's3' | 'azure_blob' | 'gcs'
  | 'kafka' | 'rabbitmq'
  | 'csv' | 'excel';

export type ConnectionStatus = 'connected' | 'disconnected' | 'testing' | 'failed' | 'unknown';

export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'password' | 'number' | 'select' | 'toggle' | 'textarea' | 'multiselect';
  required?: boolean;
  placeholder?: string;
  defaultValue?: string | number | boolean;
  options?: { label: string; value: string }[];
  hint?: string;
}

export interface ConnectorConfig {
  type: SourceType;
  label: string;
  category: SourceCategory;
  icon: string;
  description: string;
  fields: FieldConfig[];
}

export interface Source {
  id: string;
  name: string;
  type: SourceType;
  category: SourceCategory;
  status: ConnectionStatus;
  config: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  lastTested?: string;
}

// ========================
// Target Types
// ========================
export type TargetType =
  | 'mysql' | 'postgresql' | 'mongodb'
  | 'snowflake' | 'bigquery' | 'redshift'
  | 's3' | 'azure_blob' | 'gcs'
  | 'elasticsearch' | 'kafka';

export interface Target {
  id: string;
  name: string;
  type: TargetType;
  category: SourceCategory;
  status: ConnectionStatus;
  config: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  lastTested?: string;
}

// ========================
// Pipeline Types
// ========================
export type PipelineStatus = 'active' | 'inactive' | 'running' | 'failed' | 'draft';
export type ExecutionStatus = 'running' | 'success' | 'failed' | 'cancelled' | 'pending';

export interface PipelineTransformation {
  id: string;
  type: 'column_mapping' | 'validation' | 'rename' | 'sql' | 'filter';
  config: Record<string, unknown>;
}

export interface PipelineSchedule {
  type: 'manual' | 'cron' | 'interval';
  cron?: string;
  interval?: number;
  intervalUnit?: 'minutes' | 'hours' | 'days';
  timezone?: string;
  retryCount?: number;
  retryDelay?: number;
}

export interface Pipeline {
  id: string;
  name: string;
  description?: string;
  environment: 'development' | 'staging' | 'production';
  tags: string[];
  sourceId: string;
  sourceName?: string;
  targetId: string;
  targetName?: string;
  transformations: PipelineTransformation[];
  schedule: PipelineSchedule;
  status: PipelineStatus;
  createdAt: string;
  updatedAt: string;
  lastRun?: string;
  successRate?: number;
}

// ========================
// Execution Types
// ========================
export interface PipelineExecution {
  id: string;
  pipelineId: string;
  pipelineName: string;
  status: ExecutionStatus;
  startTime: string;
  endTime?: string;
  duration?: number; // seconds
  recordsProcessed?: number;
  bytesProcessed?: number;
  errorMessage?: string;
  logs?: LogEntry[];
}

// ========================
// Log Types
// ========================
export type LogSeverity = 'info' | 'warn' | 'error' | 'debug' | 'success';

export interface LogEntry {
  id: string;
  timestamp: string;
  severity: LogSeverity;
  message: string;
  source?: string;
  executionId?: string;
  pipelineName?: string;
  details?: Record<string, unknown>;
}

// ========================
// Analytics Types
// ========================
export interface DashboardStats {
  totalPipelines: number;
  runningPipelines: number;
  failedPipelines: number;
  totalSources: number;
  totalTargets: number;
  lastSyncTime: string;
  successRate: number;
  totalRecordsProcessed: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

// ========================
// Flow Node Types
// ========================
export interface FlowNodeData {
  label: string;
  nodeType: 'source' | 'transform' | 'target';
  sourceType?: SourceType | TargetType;
  icon?: string;
  status?: 'idle' | 'active' | 'error';
  config?: Record<string, unknown>;
}

// ========================
// Form Types
// ========================
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface SignupFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface SourceFormData {
  name: string;
  type: SourceType;
  [key: string]: unknown;
}

export interface PipelineFormData {
  name: string;
  description?: string;
  environment: 'development' | 'staging' | 'production';
  tags: string[];
  sourceId: string;
  targetId: string;
  schedule: PipelineSchedule;
}
