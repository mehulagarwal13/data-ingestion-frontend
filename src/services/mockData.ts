import type {
  Source, Target, Pipeline, PipelineExecution, LogEntry, DashboardStats, User
} from '@/types';

// ========================
// Mock Data
// ========================

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alex Chen', email: 'alex.chen@company.com', role: 'admin', status: 'active', createdAt: '2024-01-15T08:00:00Z', lastLogin: '2024-05-20T09:30:00Z' },
  { id: 'u2', name: 'Sarah Johnson', email: 'sarah.j@company.com', role: 'engineer', status: 'active', createdAt: '2024-02-01T08:00:00Z', lastLogin: '2024-05-19T14:00:00Z' },
  { id: 'u3', name: 'Mike Torres', email: 'mike.t@company.com', role: 'engineer', status: 'active', createdAt: '2024-02-15T08:00:00Z', lastLogin: '2024-05-18T10:00:00Z' },
  { id: 'u4', name: 'Emma Wilson', email: 'emma.w@company.com', role: 'viewer', status: 'inactive', createdAt: '2024-03-01T08:00:00Z' },
  { id: 'u5', name: 'James Lee', email: 'james.l@company.com', role: 'viewer', status: 'active', createdAt: '2024-03-10T08:00:00Z', lastLogin: '2024-05-20T08:00:00Z' },
];

export const MOCK_SOURCES: Source[] = [
  { id: 's1', name: 'Production MySQL', type: 'mysql', category: 'database', status: 'connected', config: { host: 'prod-db.internal', port: 3306, database: 'orders_db' }, createdAt: '2024-01-20T10:00:00Z', updatedAt: '2024-05-10T08:00:00Z', lastTested: '2024-05-20T07:00:00Z' },
  { id: 's2', name: 'Analytics Postgres', type: 'postgresql', category: 'database', status: 'connected', config: { host: 'analytics-pg.internal', port: 5432, database: 'analytics' }, createdAt: '2024-02-01T10:00:00Z', updatedAt: '2024-05-12T08:00:00Z', lastTested: '2024-05-19T06:00:00Z' },
  { id: 's3', name: 'Shopify REST API', type: 'rest_api', category: 'api', status: 'connected', config: { baseUrl: 'https://store.myshopify.com/api/2024-01', method: 'GET' }, createdAt: '2024-02-10T10:00:00Z', updatedAt: '2024-05-01T08:00:00Z', lastTested: '2024-05-18T09:00:00Z' },
  { id: 's4', name: 'Data Lake S3', type: 's3', category: 'cloud_storage', status: 'connected', config: { bucket: 'company-data-lake', region: 'us-east-1' }, createdAt: '2024-02-15T10:00:00Z', updatedAt: '2024-04-20T08:00:00Z', lastTested: '2024-05-17T11:00:00Z' },
  { id: 's5', name: 'Kafka Events Stream', type: 'kafka', category: 'streaming', status: 'connected', config: { brokers: 'kafka-1:9092,kafka-2:9092', topic: 'user-events' }, createdAt: '2024-03-01T10:00:00Z', updatedAt: '2024-05-15T08:00:00Z', lastTested: '2024-05-20T06:00:00Z' },
  { id: 's6', name: 'MongoDB Logs', type: 'mongodb', category: 'database', status: 'failed', config: { database: 'app_logs', collection: 'events' }, createdAt: '2024-03-10T10:00:00Z', updatedAt: '2024-05-18T08:00:00Z', lastTested: '2024-05-18T08:00:00Z' },
];

export const MOCK_TARGETS: Target[] = [
  { id: 't1', name: 'Snowflake DWH', type: 'snowflake', category: 'database', status: 'connected', config: { account: 'company.us-east-1', database: 'ANALYTICS', warehouse: 'COMPUTE_WH' }, createdAt: '2024-01-25T10:00:00Z', updatedAt: '2024-05-10T08:00:00Z', lastTested: '2024-05-20T07:30:00Z' },
  { id: 't2', name: 'BigQuery Analytics', type: 'bigquery', category: 'database', status: 'connected', config: { projectId: 'company-analytics', dataset: 'reporting' }, createdAt: '2024-02-05T10:00:00Z', updatedAt: '2024-05-12T08:00:00Z', lastTested: '2024-05-19T07:00:00Z' },
  { id: 't3', name: 'ES Product Index', type: 'elasticsearch', category: 'database', status: 'connected', config: { host: 'https://es.internal:9200', index: 'products_v2' }, createdAt: '2024-02-20T10:00:00Z', updatedAt: '2024-05-05T08:00:00Z', lastTested: '2024-05-16T10:00:00Z' },
  { id: 't4', name: 'Reporting S3', type: 's3', category: 'cloud_storage', status: 'connected', config: { bucket: 'company-reports', region: 'us-east-1' }, createdAt: '2024-03-05T10:00:00Z', updatedAt: '2024-05-08T08:00:00Z', lastTested: '2024-05-14T09:00:00Z' },
  { id: 't5', name: 'Redshift Staging', type: 'redshift', category: 'database', status: 'disconnected', config: { host: 'company.us-east-1.redshift.amazonaws.com', database: 'staging' }, createdAt: '2024-03-15T10:00:00Z', updatedAt: '2024-04-30T08:00:00Z' },
];

export const MOCK_PIPELINES: Pipeline[] = [
  {
    id: 'p1', name: 'Orders → Snowflake ETL', description: 'Sync production orders to data warehouse every hour',
    environment: 'production', tags: ['orders', 'etl', 'critical'],
    sourceId: 's1', sourceName: 'Production MySQL', targetId: 't1', targetName: 'Snowflake DWH',
    transformations: [{ id: 'tr1', type: 'column_mapping', config: {} }, { id: 'tr2', type: 'validation', config: {} }],
    schedule: { type: 'cron', cron: '0 * * * *', retryCount: 3, retryDelay: 5 },
    status: 'active', createdAt: '2024-02-01T10:00:00Z', updatedAt: '2024-05-20T08:00:00Z', lastRun: '2024-05-20T09:00:00Z', successRate: 98.5,
  },
  {
    id: 'p2', name: 'Analytics Events → BigQuery', description: 'Stream user events to BigQuery for analysis',
    environment: 'production', tags: ['analytics', 'streaming'],
    sourceId: 's5', sourceName: 'Kafka Events Stream', targetId: 't2', targetName: 'BigQuery Analytics',
    transformations: [{ id: 'tr3', type: 'sql', config: {} }],
    schedule: { type: 'cron', cron: '*/15 * * * *', retryCount: 2 },
    status: 'running', createdAt: '2024-02-15T10:00:00Z', updatedAt: '2024-05-20T09:00:00Z', lastRun: '2024-05-20T09:15:00Z', successRate: 95.2,
  },
  {
    id: 'p3', name: 'Shopify Products → ES', description: 'Sync product catalog to Elasticsearch for search',
    environment: 'production', tags: ['shopify', 'search'],
    sourceId: 's3', sourceName: 'Shopify REST API', targetId: 't3', targetName: 'ES Product Index',
    transformations: [{ id: 'tr4', type: 'rename', config: {} }],
    schedule: { type: 'cron', cron: '0 */4 * * *', retryCount: 3 },
    status: 'active', createdAt: '2024-03-01T10:00:00Z', updatedAt: '2024-05-19T08:00:00Z', lastRun: '2024-05-20T08:00:00Z', successRate: 99.1,
  },
  {
    id: 'p4', name: 'S3 Data Lake → Reports', description: 'Daily report generation from data lake',
    environment: 'production', tags: ['reports', 'daily'],
    sourceId: 's4', sourceName: 'Data Lake S3', targetId: 't4', targetName: 'Reporting S3',
    transformations: [],
    schedule: { type: 'cron', cron: '0 6 * * *', retryCount: 1 },
    status: 'failed', createdAt: '2024-03-10T10:00:00Z', updatedAt: '2024-05-20T06:00:00Z', lastRun: '2024-05-20T06:00:00Z', successRate: 78.3,
  },
  {
    id: 'p5', name: 'MongoDB Logs → Snowflake', description: 'Application logs aggregation pipeline',
    environment: 'staging', tags: ['logs', 'monitoring'],
    sourceId: 's6', sourceName: 'MongoDB Logs', targetId: 't1', targetName: 'Snowflake DWH',
    transformations: [{ id: 'tr5', type: 'filter', config: {} }],
    schedule: { type: 'cron', cron: '0 0 * * *', retryCount: 2 },
    status: 'inactive', createdAt: '2024-04-01T10:00:00Z', updatedAt: '2024-05-15T08:00:00Z', lastRun: '2024-05-15T00:00:00Z', successRate: 91.0,
  },
  {
    id: 'p6', name: 'Postgres Analytics Sync', description: 'Replicate analytics database to BigQuery',
    environment: 'development', tags: ['dev', 'sync'],
    sourceId: 's2', sourceName: 'Analytics Postgres', targetId: 't2', targetName: 'BigQuery Analytics',
    transformations: [{ id: 'tr6', type: 'column_mapping', config: {} }],
    schedule: { type: 'manual' },
    status: 'draft', createdAt: '2024-05-01T10:00:00Z', updatedAt: '2024-05-18T08:00:00Z', successRate: 0,
  },
];

export const MOCK_EXECUTIONS: PipelineExecution[] = [
  { id: 'e1', pipelineId: 'p1', pipelineName: 'Orders → Snowflake ETL', status: 'success', startTime: '2024-05-20T09:00:00Z', endTime: '2024-05-20T09:04:22Z', duration: 262, recordsProcessed: 14823, bytesProcessed: 4823000 },
  { id: 'e2', pipelineId: 'p2', pipelineName: 'Analytics Events → BigQuery', status: 'running', startTime: '2024-05-20T09:15:00Z', recordsProcessed: 8934 },
  { id: 'e3', pipelineId: 'p3', pipelineName: 'Shopify Products → ES', status: 'success', startTime: '2024-05-20T08:00:00Z', endTime: '2024-05-20T08:02:10Z', duration: 130, recordsProcessed: 2341, bytesProcessed: 982000 },
  { id: 'e4', pipelineId: 'p4', pipelineName: 'S3 Data Lake → Reports', status: 'failed', startTime: '2024-05-20T06:00:00Z', endTime: '2024-05-20T06:01:05Z', duration: 65, recordsProcessed: 0, errorMessage: 'Connection timeout: Unable to reach S3 endpoint after 3 retries' },
  { id: 'e5', pipelineId: 'p1', pipelineName: 'Orders → Snowflake ETL', status: 'success', startTime: '2024-05-20T08:00:00Z', endTime: '2024-05-20T08:04:10Z', duration: 250, recordsProcessed: 13210, bytesProcessed: 4310000 },
  { id: 'e6', pipelineId: 'p1', pipelineName: 'Orders → Snowflake ETL', status: 'success', startTime: '2024-05-20T07:00:00Z', endTime: '2024-05-20T07:04:55Z', duration: 295, recordsProcessed: 16021, bytesProcessed: 5234000 },
  { id: 'e7', pipelineId: 'p2', pipelineName: 'Analytics Events → BigQuery', status: 'success', startTime: '2024-05-20T09:00:00Z', endTime: '2024-05-20T09:00:45Z', duration: 45, recordsProcessed: 5123 },
  { id: 'e8', pipelineId: 'p5', pipelineName: 'MongoDB Logs → Snowflake', status: 'cancelled', startTime: '2024-05-19T00:00:00Z', endTime: '2024-05-19T00:00:30Z', duration: 30, recordsProcessed: 0 },
];

export const MOCK_LOGS: LogEntry[] = [
  { id: 'l1', timestamp: '2024-05-20T09:04:22Z', severity: 'success', message: 'Pipeline "Orders → Snowflake ETL" completed successfully. Processed 14,823 records.', source: 'pipeline-runner', executionId: 'e1', pipelineName: 'Orders → Snowflake ETL' },
  { id: 'l2', timestamp: '2024-05-20T09:15:00Z', severity: 'info', message: 'Pipeline "Analytics Events → BigQuery" started execution. Connecting to Kafka broker...', source: 'pipeline-runner', executionId: 'e2', pipelineName: 'Analytics Events → BigQuery' },
  { id: 'l3', timestamp: '2024-05-20T09:15:02Z', severity: 'info', message: 'Kafka consumer group joined. Subscribed to topic: user-events', source: 'kafka-connector', executionId: 'e2', pipelineName: 'Analytics Events → BigQuery' },
  { id: 'l4', timestamp: '2024-05-20T06:01:05Z', severity: 'error', message: 'Pipeline "S3 Data Lake → Reports" failed: Connection timeout after 3 retries', source: 'pipeline-runner', executionId: 'e4', pipelineName: 'S3 Data Lake → Reports', details: { retries: 3, timeout: 30000, endpoint: 's3.amazonaws.com' } },
  { id: 'l5', timestamp: '2024-05-20T06:00:35Z', severity: 'warn', message: 'High latency detected on S3 connection. Retry 2 of 3...', source: 's3-connector', executionId: 'e4', pipelineName: 'S3 Data Lake → Reports' },
  { id: 'l6', timestamp: '2024-05-20T08:02:10Z', severity: 'success', message: 'Pipeline "Shopify Products → ES" completed. 2,341 products indexed.', source: 'pipeline-runner', executionId: 'e3', pipelineName: 'Shopify Products → ES' },
  { id: 'l7', timestamp: '2024-05-20T08:00:00Z', severity: 'info', message: 'Scheduler triggered pipeline: Shopify Products → ES', source: 'scheduler' },
  { id: 'l8', timestamp: '2024-05-20T07:00:00Z', severity: 'debug', message: 'Batch size set to 1000. Memory usage: 245 MB', source: 'pipeline-runner', executionId: 'e6' },
  { id: 'l9', timestamp: '2024-05-20T09:00:20Z', severity: 'warn', message: 'Rate limit approaching for Shopify API. Current rate: 78/80 calls/sec', source: 'rest-api-connector' },
  { id: 'l10', timestamp: '2024-05-20T09:00:00Z', severity: 'info', message: 'System health check completed. All critical pipelines operational.', source: 'health-monitor' },
];

export const MOCK_DASHBOARD_STATS: DashboardStats = {
  totalPipelines: 6,
  runningPipelines: 1,
  failedPipelines: 1,
  totalSources: 6,
  totalTargets: 5,
  lastSyncTime: '2024-05-20T09:04:22Z',
  successRate: 94.7,
  totalRecordsProcessed: 2847392,
};

export const MOCK_SUCCESS_RATE_DATA = [
  { name: 'Mon', rate: 97.2, failed: 2.8 },
  { name: 'Tue', rate: 95.5, failed: 4.5 },
  { name: 'Wed', rate: 98.1, failed: 1.9 },
  { name: 'Thu', rate: 92.3, failed: 7.7 },
  { name: 'Fri', rate: 96.8, failed: 3.2 },
  { name: 'Sat', rate: 99.0, failed: 1.0 },
  { name: 'Sun', rate: 94.7, failed: 5.3 },
];

export const MOCK_DATA_PROCESSED = [
  { name: '00:00', records: 12000 },
  { name: '03:00', records: 8500 },
  { name: '06:00', records: 15200 },
  { name: '09:00', records: 42300 },
  { name: '12:00', records: 38700 },
  { name: '15:00', records: 51200 },
  { name: '18:00', records: 34600 },
  { name: '21:00', records: 19800 },
];

export const MOCK_PIPELINE_ACTIVITY = [
  { name: 'Jan', success: 245, failed: 12 },
  { name: 'Feb', success: 312, failed: 8 },
  { name: 'Mar', success: 289, failed: 23 },
  { name: 'Apr', success: 378, failed: 15 },
  { name: 'May', success: 421, failed: 19 },
];

export const MOCK_EXECUTION_STATS = [
  { name: 'Success', value: 847, color: '#4ade80' },
  { name: 'Failed', value: 43, color: '#f87171' },
  { name: 'Cancelled', value: 12, color: '#94a3b8' },
  { name: 'Running', value: 1, color: '#60a5fa' },
];
