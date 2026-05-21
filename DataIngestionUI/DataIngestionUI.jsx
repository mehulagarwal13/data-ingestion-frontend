import { useState, useEffect, useRef } from "react";

const SOURCES = [
  { id: "snowflake", label: "Snowflake", icon: "❄", color: "#29B5E8" },
  { id: "postgresql", label: "PostgreSQL", icon: "🐘", color: "#336791" },
  { id: "mysql", label: "MySQL", icon: "🐬", color: "#00758F" },
  { id: "s3", label: "Amazon S3", icon: "☁", color: "#FF9900" },
  { id: "azureblob", label: "Azure Blob", icon: "◈", color: "#0078D4" },
  { id: "bigquery", label: "BigQuery", icon: "◉", color: "#4285F4" },
  { id: "mongodb", label: "MongoDB", icon: "🍃", color: "#47A248" },
  { id: "kafka", label: "Kafka", icon: "⚡", color: "#231F20" },
  { id: "restapi", label: "REST API", icon: "⬡", color: "#6B7280" },
  { id: "salesforce", label: "Salesforce", icon: "☁", color: "#00A1E0" },
];

const SOURCE_FIELDS = {
  snowflake: [
    { name: "account", label: "Account identifier", type: "text", placeholder: "xy12345.eu-west-1" },
    { name: "warehouse", label: "Warehouse", type: "text", placeholder: "COMPUTE_WH" },
    { name: "database", label: "Database", type: "text", placeholder: "PROD_DB" },
    { name: "schema", label: "Schema", type: "text", placeholder: "PUBLIC" },
    { name: "username", label: "Username", type: "text", placeholder: "svc_user" },
    { name: "password", label: "Password", type: "password", placeholder: "••••••••" },
  ],
  postgresql: [
    { name: "host", label: "Host", type: "text", placeholder: "db.internal.com" },
    { name: "port", label: "Port", type: "text", placeholder: "5432" },
    { name: "database", label: "Database", type: "text", placeholder: "prod_db" },
    { name: "username", label: "Username", type: "text", placeholder: "postgres" },
    { name: "password", label: "Password", type: "password", placeholder: "••••••••" },
  ],
  mysql: [
    { name: "host", label: "Host", type: "text", placeholder: "mysql.internal.com" },
    { name: "port", label: "Port", type: "text", placeholder: "3306" },
    { name: "database", label: "Database", type: "text", placeholder: "mydb" },
    { name: "username", label: "Username", type: "text", placeholder: "root" },
    { name: "password", label: "Password", type: "password", placeholder: "••••••••" },
  ],
  s3: [
    { name: "bucket", label: "Bucket name", type: "text", placeholder: "my-data-bucket" },
    { name: "region", label: "Region", type: "text", placeholder: "eu-west-1" },
    { name: "prefix", label: "Key prefix (optional)", type: "text", placeholder: "data/raw/" },
    { name: "access_key", label: "Access key ID", type: "text", placeholder: "AKIAIOSFODNN7EXAMPLE" },
    { name: "secret_key", label: "Secret access key", type: "password", placeholder: "••••••••" },
  ],
  azureblob: [
    { name: "account_name", label: "Storage account", type: "text", placeholder: "mystorageaccount" },
    { name: "container", label: "Container name", type: "text", placeholder: "raw-data" },
    { name: "connection_string", label: "Connection string", type: "password", placeholder: "DefaultEndpointsProtocol=https;..." },
  ],
  bigquery: [
    { name: "project_id", label: "Project ID", type: "text", placeholder: "my-gcp-project" },
    { name: "dataset", label: "Dataset", type: "text", placeholder: "analytics" },
    { name: "credentials_json", label: "Service account JSON", type: "password", placeholder: "{ ... }" },
  ],
  mongodb: [
    { name: "uri", label: "Connection URI", type: "text", placeholder: "mongodb+srv://..." },
    { name: "database", label: "Database", type: "text", placeholder: "mydb" },
    { name: "collection", label: "Collection", type: "text", placeholder: "events" },
  ],
  kafka: [
    { name: "brokers", label: "Bootstrap servers", type: "text", placeholder: "broker1:9092,broker2:9092" },
    { name: "topic", label: "Topic", type: "text", placeholder: "my-topic" },
    { name: "group_id", label: "Consumer group", type: "text", placeholder: "pipeline-consumer" },
    { name: "username", label: "SASL username", type: "text", placeholder: "kafka-user" },
    { name: "password", label: "SASL password", type: "password", placeholder: "••••••••" },
  ],
  restapi: [
    { name: "base_url", label: "Base URL", type: "text", placeholder: "https://api.example.com/v1" },
    { name: "endpoint", label: "Endpoint path", type: "text", placeholder: "/data/export" },
    { name: "auth_header", label: "Auth header name", type: "text", placeholder: "Authorization" },
    { name: "auth_token", label: "Auth token", type: "password", placeholder: "Bearer ••••••••" },
  ],
  salesforce: [
    { name: "instance_url", label: "Instance URL", type: "text", placeholder: "https://yourorg.salesforce.com" },
    { name: "username", label: "Username", type: "text", placeholder: "user@company.com" },
    { name: "password", label: "Password", type: "password", placeholder: "••••••••" },
    { name: "security_token", label: "Security token", type: "password", placeholder: "••••••••" },
  ],
};

const TARGETS = [
  { id: "parquet", label: "Parquet", icon: "▦", desc: "Columnar storage format" },
  { id: "csv", label: "CSV", icon: "≡", desc: "Comma-separated values" },
  { id: "json", label: "JSON", icon: "{}", desc: "JSON Lines format" },
];

const EXISTING_CONNECTIONS = [
  { id: 1, name: "Snowflake — prod DWH", type: "snowflake", color: "#29B5E8", icon: "❄", host: "xy12345.eu-west-1", database: "PROD_DWH", username: "svc_pipeline", lastRun: "2h ago", status: "success" },
  { id: 2, name: "PostgreSQL — ERP", type: "postgresql", color: "#336791", icon: "🐘", host: "erp-db.internal", database: "erp_prod", username: "erp_reader", lastRun: "1d ago", status: "success" },
  { id: 3, name: "S3 — raw data lake", type: "s3", color: "#FF9900", icon: "☁", host: "finance-raw-data", database: "eu-west-1", username: "AKIA••••EXAMPLE", lastRun: "3h ago", status: "failed" },
  { id: 4, name: "Salesforce — CRM", type: "salesforce", color: "#00A1E0", icon: "☁", host: "company.salesforce.com", database: "CRM_prod", username: "admin@company.com", lastRun: "5h ago", status: "success" },
];

const INITIAL_AUDIT_RUNS = [
  { id: "run_007", conn: "Snowflake — prod DWH", triggered: "Today 09:14", source_rows: 148320, transferred: 148320, duration: "2m 14s", status: "success", size: "42.1 MB", format: "parquet" },
  { id: "run_006", conn: "PostgreSQL — ERP", triggered: "Today 06:00", source_rows: 72100, transferred: 72100, duration: "1m 44s", status: "success", size: "18.3 MB", format: "csv" },
  { id: "run_005", conn: "S3 — raw data lake", triggered: "Yesterday 18:00", source_rows: 152044, transferred: 0, duration: "0m 18s", status: "failed", size: "—", format: "parquet", error: "Auth timeout" },
  { id: "run_004", conn: "Snowflake — prod DWH", triggered: "Yesterday 12:00", source_rows: 149100, transferred: 149100, duration: "2m 31s", status: "success", size: "43.2 MB", format: "parquet" },
  { id: "run_003", conn: "Salesforce — CRM", triggered: "Yesterday 09:00", source_rows: 31450, transferred: 31450, duration: "0m 58s", status: "success", size: "7.8 MB", format: "json" },
  { id: "run_002", conn: "PostgreSQL — ERP", triggered: "2 days ago 06:00", source_rows: 69800, transferred: 69800, duration: "1m 39s", status: "success", size: "17.6 MB", format: "csv" },
  { id: "run_001", conn: "Snowflake — prod DWH", triggered: "2 days ago 00:00", source_rows: 145600, transferred: 145600, duration: "1m 58s", status: "success", size: "40.9 MB", format: "parquet" },
];

const PIPELINE_STEPS = [
  { id: "connect", label: "Connecting to source", duration: 1100 },
  { id: "extract", label: "Extracting data", duration: 1600 },
  { id: "transform", label: "Transforming & validating", duration: 1200 },
  { id: "write", label: "Writing output file", duration: 900 },
  { id: "done", label: "Pipeline complete", duration: 0 },
];

function randomRows() { return Math.floor(40000 + Math.random() * 120000); }
function randomSize(rows) { return (rows / 3500).toFixed(1) + " MB"; }
function randomDuration() {
  const s = Math.floor(30 + Math.random() * 180);
  return `${Math.floor(s/60)}m ${s%60}s`;
}
function nowLabel() {
  const d = new Date();
  return `Today ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #F5F4F0;
    --surface: #FFFFFF;
    --surface2: #EEECEA;
    --border: #E2DFD6;
    --border2: #C8C4B8;
    --text: #18170F;
    --text2: #635F55;
    --text3: #9A9589;
    --green: #14532D;
    --green-bg: #DCFCE7;
    --green-border: #86EFAC;
    --red: #7F1D1D;
    --red-bg: #FEE2E2;
    --amber: #78350F;
    --amber-bg: #FEF3C7;
    --amber-border: #FCD34D;
    --blue: #1E3A5F;
    --blue-bg: #DBEAFE;
    --font: 'DM Sans', sans-serif;
    --mono: 'DM Mono', monospace;
    --r: 10px;
    --rl: 14px;
  }
  body { font-family: var(--font); background: var(--bg); color: var(--text); min-height: 100vh; }

  /* Layout */
  .shell { display: flex; flex-direction: column; min-height: 100vh; }
  .topbar { background: var(--surface); border-bottom: 1px solid var(--border); padding: 0 24px; height: 50px; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
  .brand { font-size: 13px; font-weight: 600; letter-spacing: -0.01em; display: flex; align-items: center; gap: 7px; }
  .brand-dot { width: 6px; height: 6px; background: var(--text); border-radius: 50%; }
  .topbar-right { display: flex; align-items: center; gap: 12px; }
  .audit-btn { background: none; border: 1px solid var(--border); border-radius: 7px; padding: 5px 12px; font-size: 12px; font-weight: 500; font-family: var(--font); cursor: pointer; color: var(--text2); transition: all 0.12s; display: flex; align-items: center; gap: 6px; }
  .audit-btn:hover { border-color: var(--border2); color: var(--text); }
  .audit-btn-badge { background: var(--text); color: #fff; border-radius: 99px; font-size: 9px; font-weight: 700; padding: 1px 5px; font-family: var(--mono); }
  .avatar { width: 26px; height: 26px; background: var(--surface2); border: 1px solid var(--border); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 600; color: var(--text2); }
  .body { display: flex; flex: 1; overflow: hidden; }

  /* Audit Sidebar */
  .audit-sidebar { width: 272px; background: var(--surface); border-right: 1px solid var(--border); flex-shrink: 0; display: flex; flex-direction: column; overflow: hidden; transition: width 0.22s cubic-bezier(0.4,0,0.2,1); }
  .audit-sidebar.closed { width: 0; overflow: hidden; }
  .sidebar-header { padding: 14px 16px 12px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
  .sidebar-title-row { display: flex; align-items: center; justify-content: space-between; }
  .sidebar-title { font-size: 11px; font-weight: 700; color: var(--text); letter-spacing: 0.07em; text-transform: uppercase; }
  .sidebar-close { background: none; border: none; cursor: pointer; color: var(--text3); font-size: 16px; padding: 0; line-height: 1; transition: color 0.1s; }
  .sidebar-close:hover { color: var(--text); }
  .sidebar-sub { font-size: 11px; color: var(--text3); margin-top: 4px; }
  .sidebar-scroll { flex: 1; overflow-y: auto; padding: 8px 8px; }
  
  /* New run highlight in sidebar */
  .audit-run-item { padding: 9px 10px; border-radius: 8px; cursor: pointer; transition: background 0.1s; margin-bottom: 2px; border: 1px solid transparent; }
  .audit-run-item:hover { background: var(--surface2); }
  .audit-run-item.new-run { border-color: var(--green-border); background: var(--green-bg); animation: fadeInDown 0.4s ease; }
  .audit-run-item.new-run:hover { background: #bbf7d0; }
  @keyframes fadeInDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
  .audit-run-conn { font-size: 12px; font-weight: 500; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .audit-run-meta { display: flex; align-items: center; justify-content: space-between; margin-top: 3px; }
  .audit-run-time { font-size: 11px; color: var(--text3); }
  .dot-success { width: 6px; height: 6px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
  .dot-failed { width: 6px; height: 6px; border-radius: 50%; background: #EF4444; flex-shrink: 0; }
  .audit-run-size { font-size: 11px; color: var(--text3); font-family: var(--mono); }
  .audit-run-rows { font-size: 10px; color: var(--text3); margin-top: 2px; }
  .new-label { font-size: 9px; font-weight: 700; color: var(--green); background: #bbf7d0; border-radius: 4px; padding: 1px 5px; margin-left: 5px; }

  /* Main content */
  .content { flex: 1; overflow-y: auto; padding: 32px 36px 60px; }

  /* Home */
  .hero-label { font-size: 10px; font-weight: 600; color: var(--text3); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 8px; }
  .hero-title { font-size: 26px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.25; }
  .hero-sub { font-size: 13px; color: var(--text2); margin-top: 7px; line-height: 1.6; }
  .choice-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 28px; }
  .choice-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--rl); padding: 22px; cursor: pointer; transition: all 0.12s; }
  .choice-card:hover { border-color: var(--border2); }
  .choice-icon { width: 34px; height: 34px; background: var(--surface2); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 15px; margin-bottom: 12px; border: 1px solid var(--border); }
  .choice-title { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
  .choice-desc { font-size: 12px; color: var(--text2); line-height: 1.5; }

  /* Section title */
  .sec { font-size: 11px; font-weight: 600; color: var(--text3); letter-spacing: 0.07em; text-transform: uppercase; margin-bottom: 12px; }

  /* Source grid */
  .source-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; margin-bottom: 26px; }
  .src-tile { background: var(--surface); border: 1px solid var(--border); border-radius: 9px; padding: 13px 8px; text-align: center; cursor: pointer; transition: all 0.1s; }
  .src-tile:hover { border-color: var(--border2); }
  .src-tile.sel { border-color: var(--text); background: var(--surface2); }
  .src-icon { font-size: 18px; display: block; margin-bottom: 5px; }
  .src-label { font-size: 11px; font-weight: 500; color: var(--text2); }

  /* Form */
  .form-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--rl); padding: 20px; margin-bottom: 18px; }
  .form-head { font-size: 13px; font-weight: 600; margin-bottom: 16px; display: flex; align-items: center; gap: 7px; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .fg { display: flex; flex-direction: column; gap: 4px; }
  .fl { font-size: 11px; font-weight: 500; color: var(--text2); }
  .fi { background: var(--bg); border: 1px solid var(--border); border-radius: 7px; padding: 7px 10px; font-size: 12px; font-family: var(--font); color: var(--text); outline: none; width: 100%; transition: border-color 0.1s; }
  .fi:focus { border-color: var(--text); background: var(--surface); }
  .fi::placeholder { color: var(--text3); }
  .fi[type=password] { font-family: var(--mono); letter-spacing: 3px; }

  /* Target */
  .target-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 22px; }
  .tgt-tile { background: var(--surface); border: 1px solid var(--border); border-radius: 9px; padding: 14px; cursor: pointer; transition: all 0.1s; display: flex; align-items: center; gap: 10px; }
  .tgt-tile:hover { border-color: var(--border2); }
  .tgt-tile.sel { border-color: var(--text); background: var(--surface2); }
  .tgt-icon { font-size: 16px; font-weight: 600; color: var(--text2); min-width: 24px; text-align: center; font-family: var(--mono); }
  .tgt-label { font-size: 13px; font-weight: 600; }
  .tgt-desc { font-size: 11px; color: var(--text3); margin-top: 1px; }

  /* Buttons */
  .btn { background: var(--text); color: #fff; border: none; border-radius: 8px; padding: 9px 20px; font-size: 12px; font-weight: 600; font-family: var(--font); cursor: pointer; transition: opacity 0.12s; }
  .btn:hover { opacity: 0.82; }
  .btn:disabled { opacity: 0.3; cursor: not-allowed; }
  .back { background: none; border: 1px solid var(--border); border-radius: 7px; padding: 5px 12px; font-size: 12px; font-family: var(--font); cursor: pointer; color: var(--text2); margin-bottom: 20px; transition: border-color 0.12s; }
  .back:hover { border-color: var(--border2); }

  /* Existing connections */
  .conn-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
  .conn-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); padding: 15px; cursor: pointer; transition: all 0.12s; }
  .conn-card:hover { border-color: var(--border2); }
  .conn-head { display: flex; align-items: center; gap: 9px; margin-bottom: 10px; }
  .conn-ico { width: 30px; height: 30px; border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; border: 1px solid var(--border); }
  .conn-name { font-size: 13px; font-weight: 600; }
  .conn-type { font-size: 10px; color: var(--text3); margin-top: 1px; text-transform: uppercase; letter-spacing: 0.04em; }
  .conn-fields { display: flex; flex-direction: column; gap: 2px; }
  .cf { display: flex; justify-content: space-between; font-size: 11px; padding: 1px 0; }
  .cfk { color: var(--text3); }
  .cfv { color: var(--text); font-weight: 500; }
  .cfs { font-family: var(--mono); color: var(--text3); letter-spacing: 2px; font-size: 10px; }
  .conn-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 9px; padding-top: 9px; border-top: 1px solid var(--border); }
  .pill { font-size: 10px; font-weight: 500; padding: 2px 7px; border-radius: 99px; }
  .pill-ok { background: var(--green-bg); color: var(--green); }
  .pill-fail { background: var(--red-bg); color: var(--red); }
  .pill-run { background: var(--amber-bg); color: var(--amber); }

  /* Pipeline running */
  .run-wrap { max-width: 500px; margin: 0 auto; padding-top: 20px; }
  .run-title { font-size: 16px; font-weight: 600; margin-bottom: 5px; display: flex; align-items: center; gap: 6px; }
  .run-sub { font-size: 13px; color: var(--text2); margin-bottom: 28px; }
  .steps { display: flex; flex-direction: column; gap: 0; }
  .step-row { display: flex; align-items: flex-start; gap: 14px; padding-bottom: 22px; position: relative; }
  .step-row:last-child { padding-bottom: 0; }
  .step-line { position: absolute; left: 11px; top: 24px; bottom: 0; width: 1px; background: var(--border); }
  .step-line.done { background: #22C55E; }
  .step-circle { width: 23px; height: 23px; border-radius: 50%; border: 1.5px solid var(--border); background: var(--surface); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 10px; transition: all 0.3s; z-index: 1; }
  .step-circle.active { border-color: var(--text); background: var(--text); }
  .step-circle.complete { border-color: #22C55E; background: #22C55E; }
  .step-body { padding-top: 2px; }
  .step-label { font-size: 13px; font-weight: 500; color: var(--text3); transition: color 0.2s; }
  .step-label.active { color: var(--text); }
  .step-label.complete { color: var(--text3); }
  .step-dots { display: inline-flex; gap: 3px; margin-left: 6px; }
  .step-dot { width: 3px; height: 3px; background: var(--text); border-radius: 50%; animation: blink 1s ease-in-out infinite; }
  .step-dot:nth-child(2) { animation-delay: 0.2s; }
  .step-dot:nth-child(3) { animation-delay: 0.4s; }
  @keyframes blink { 0%,100%{opacity:0.2} 50%{opacity:1} }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(0.85)} }
  @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  .live-dot { width: 7px; height: 7px; background: #22C55E; border-radius: 50%; animation: pulse 1.1s ease-in-out infinite; display: inline-block; flex-shrink: 0; }

  /* Output card */
  .output-card { background: var(--surface); border: 1px solid var(--green-border); border-radius: var(--rl); padding: 24px; margin-top: 30px; animation: slideUp 0.4s ease; }
  .output-head { display: flex; align-items: center; gap: 8px; margin-bottom: 18px; }
  .output-title { font-size: 15px; font-weight: 600; }
  .check-circle { width: 22px; height: 22px; background: var(--green-bg); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; flex-shrink: 0; color: var(--green); }
  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
  .stat { background: var(--bg); border-radius: 8px; padding: 12px 14px; }
  .stat-label { font-size: 10px; color: var(--text3); margin-bottom: 3px; text-transform: uppercase; letter-spacing: 0.06em; }
  .stat-val { font-size: 18px; font-weight: 600; letter-spacing: -0.02em; }
  .stat-sub { font-size: 11px; color: var(--text3); margin-top: 1px; }

  /* Download row */
  .dl-row { background: var(--bg); border-radius: 9px; padding: 13px 16px; display: flex; align-items: center; justify-content: space-between; border: 1px solid var(--border); }
  .dl-info { display: flex; align-items: center; gap: 10px; }
  .file-icon { width: 32px; height: 32px; background: var(--surface); border: 1px solid var(--border); border-radius: 7px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-family: var(--mono); font-weight: 600; color: var(--text2); }
  .file-name { font-size: 12px; font-weight: 500; font-family: var(--mono); }
  .file-meta { font-size: 11px; color: var(--text3); margin-top: 2px; }
  .dl-btn { background: var(--text); color: #fff; border: none; border-radius: 7px; padding: 8px 16px; font-size: 12px; font-weight: 600; font-family: var(--font); cursor: pointer; display: flex; align-items: center; gap: 5px; transition: opacity 0.12s; white-space: nowrap; }
  .dl-btn:hover { opacity: 0.82; }
  .dl-hint { font-size: 11px; color: var(--green); margin-top: 10px; display: flex; align-items: center; gap: 4px; }

  /* Step indicator */
  .step-indicator { display: flex; align-items: center; gap: 5px; margin-bottom: 22px; }
  .si-step { font-size: 11px; font-weight: 500; color: var(--text3); }
  .si-step.si-active { color: var(--text); }
  .si-sep { font-size: 11px; color: var(--text3); }

  /* Divider in audit */
  .audit-date-sep { font-size: 9px; font-weight: 700; color: var(--text3); letter-spacing: 0.08em; text-transform: uppercase; padding: 8px 10px 4px; }
`;

function CheckIcon() {
  return <span style={{ color: "#fff", fontSize: 11 }}>✓</span>;
}

function PipelineRunner({ conn, format, onDone }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [done, setDone] = useState(false);
  const rows = useRef(randomRows());
  const size = useRef(randomSize(rows.current));
  const duration = useRef(randomDuration());

  useEffect(() => {
    if (stepIndex < PIPELINE_STEPS.length - 1) {
      const t = setTimeout(() => setStepIndex(i => i + 1), PIPELINE_STEPS[stepIndex].duration);
      return () => clearTimeout(t);
    } else {
      setDone(true);
      // Notify parent that run completed
      onDone({
        rows: rows.current,
        size: size.current,
        duration: duration.current,
        format: format || "parquet",
      });
    }
  }, [stepIndex]);

  const connName = conn?.name || "Pipeline";
  const ext = format || "parquet";
  const fileName = `export_${connName.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_${Date.now()}.${ext}`;

  const handleDownload = () => {
    const content = ext === "json"
      ? '{"col1":"val1","col2":"val2"}\n{"col1":"val3","col2":"val4"}'
      : ext === "csv"
      ? "col1,col2,col3\nval1,val2,val3\nval4,val5,val6"
      : "PAR1\x00\x00mock parquet data";
    const blob = new Blob([content], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = fileName; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="run-wrap">
      <div className="run-title">
        {!done && <><span className="live-dot" />Running pipeline...</>}
        {done && <><span style={{ color: "#22C55E" }}>✓</span> Pipeline complete</>}
      </div>
      <div className="run-sub">{connName}</div>

      <div className="steps">
        {PIPELINE_STEPS.map((step, i) => {
          const isActive = i === stepIndex && !done;
          const isComplete = i < stepIndex || done;
          const isLast = i === PIPELINE_STEPS.length - 1;
          return (
            <div className="step-row" key={step.id}>
              {!isLast && <div className={`step-line${isComplete ? " done" : ""}`} />}
              <div className={`step-circle${isActive ? " active" : ""}${isComplete ? " complete" : ""}`}>
                {isComplete ? <CheckIcon /> : null}
              </div>
              <div className="step-body">
                <span className={`step-label${isActive ? " active" : ""}${isComplete ? " complete" : ""}`}>
                  {step.label}
                  {isActive && (
                    <span className="step-dots">
                      <span className="step-dot" />
                      <span className="step-dot" />
                      <span className="step-dot" />
                    </span>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {done && (
        <div className="output-card">
          <div className="output-head">
            <div className="check-circle">✓</div>
            <div className="output-title">Transfer complete — your file is ready</div>
          </div>
          <div className="stats-row">
            <div className="stat">
              <div className="stat-label">Rows transferred</div>
              <div className="stat-val">{rows.current.toLocaleString()}</div>
              <div className="stat-sub">of {rows.current.toLocaleString()} in source</div>
            </div>
            <div className="stat">
              <div className="stat-label">File size</div>
              <div className="stat-val">{size.current}</div>
              <div className="stat-sub">{ext.toUpperCase()} format</div>
            </div>
            <div className="stat">
              <div className="stat-label">Duration</div>
              <div className="stat-val">{duration.current}</div>
              <div className="stat-sub">All validations passed</div>
            </div>
          </div>
          <div className="dl-row">
            <div className="dl-info">
              <div className="file-icon">.{ext}</div>
              <div>
                <div className="file-name">{fileName}</div>
                <div className="file-meta">{size.current} · Ready to download</div>
              </div>
            </div>
            <button className="dl-btn" onClick={handleDownload}>↓ Download</button>
          </div>
          <div className="dl-hint">↑ This run has been logged in the Audit panel on the left.</div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("home");
  const [selectedSource, setSelectedSource] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [runConn, setRunConn] = useState(null);
  const [runFormat, setRunFormat] = useState(null);
  const [auditOpen, setAuditOpen] = useState(true);
  const [auditRuns, setAuditRuns] = useState(INITIAL_AUDIT_RUNS);
  const [latestRunId, setLatestRunId] = useState(null);
  const runCounter = useRef(8);

  const sourceInfo = selectedSource ? SOURCES.find(s => s.id === selectedSource) : null;
  const fields = selectedSource ? SOURCE_FIELDS[selectedSource] || [] : [];

  const triggerConn = (conn) => {
    setRunConn(conn);
    setRunFormat("parquet");
    setView("running");
  };

  const triggerNew = () => {
    setRunConn({ name: `${sourceInfo?.label} → ${selectedTarget?.toUpperCase()}` });
    setRunFormat(selectedTarget);
    setView("running");
  };

  // Called when pipeline finishes — appends to audit
  const handleRunDone = ({ rows, size, duration, format }) => {
    const newId = `run_${String(runCounter.current).padStart(3, "0")}`;
    runCounter.current += 1;
    const newRun = {
      id: newId,
      conn: runConn?.name || "Pipeline",
      triggered: nowLabel(),
      source_rows: rows,
      transferred: rows,
      duration,
      status: "success",
      size,
      format,
    };
    setAuditRuns(prev => [newRun, ...prev]);
    setLatestRunId(newId);
    if (!auditOpen) setAuditOpen(true); // auto-open audit on completion
  };

  return (
    <>
      <style>{css}</style>
      <div className="shell">
        <div className="topbar">
          <div className="brand">
            <div className="brand-dot" />
            DataFlow
          </div>
          <div className="topbar-right">
            <button className="audit-btn" onClick={() => setAuditOpen(o => !o)}>
              ☰ Audit
              {latestRunId && <span className="audit-btn-badge">NEW</span>}
            </button>
            <span style={{ fontSize: 12, color: "var(--text2)" }}>Finance workspace</span>
            <div className="avatar">AK</div>
          </div>
        </div>

        <div className="body">
          {/* AUDIT SIDEBAR — always separate, never mixed with pipeline */}
          <div className={`audit-sidebar${auditOpen ? "" : " closed"}`}>
            <div className="sidebar-header">
              <div className="sidebar-title-row">
                <div className="sidebar-title">Audit log</div>
                <button className="sidebar-close" onClick={() => setAuditOpen(false)}>×</button>
              </div>
              <div className="sidebar-sub">{auditRuns.length} runs total</div>
            </div>
            <div className="sidebar-scroll">
              {auditRuns.map((run, idx) => (
                <div key={run.id}>
                  {/* Date separator logic */}
                  {(idx === 0 || auditRuns[idx-1]?.triggered?.split(" ")[0] !== run.triggered?.split(" ")[0]) && (
                    <div className="audit-date-sep">{run.triggered?.split(" ")[0] || ""}</div>
                  )}
                  <div className={`audit-run-item${run.id === latestRunId ? " new-run" : ""}`}>
                    <div className="audit-run-conn">
                      {run.conn}
                      {run.id === latestRunId && <span className="new-label">NEW</span>}
                    </div>
                    <div className="audit-run-meta">
                      <span className="audit-run-time">{run.triggered?.replace(/^(Today|Yesterday) /, "")}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <span className="audit-run-size">{run.size}</span>
                        <div className={run.status === "success" ? "dot-success" : "dot-failed"} />
                      </div>
                    </div>
                    <div className="audit-run-rows">
                      {run.status === "success"
                        ? `${run.transferred.toLocaleString()} rows · ${run.format}`
                        : <span style={{ color: "var(--red)" }}>{run.error || "Failed"}</span>
                      }
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="content">
            {view === "home" && (
              <>
                <div className="hero-label">Data ingestion platform</div>
                <div className="hero-title">Move data,<br />on your terms.</div>
                <div className="hero-sub">Connect a source, pick a format, and your data is ready in minutes.</div>
                <div className="choice-grid">
                  <div className="choice-card" onClick={() => setView("new")}>
                    <div className="choice-icon">＋</div>
                    <div className="choice-title">New connection</div>
                    <div className="choice-desc">Set up a new source, fill in credentials, pick a target format and run.</div>
                  </div>
                  <div className="choice-card" onClick={() => setView("existing")}>
                    <div className="choice-icon">↺</div>
                    <div className="choice-title">Existing connections</div>
                    <div className="choice-desc">Pick a saved connection and trigger the pipeline immediately.</div>
                  </div>
                </div>
              </>
            )}

            {view === "new" && (
              <>
                <button className="back" onClick={() => { setView("home"); setSelectedSource(null); setSelectedTarget(null); setFormValues({}); }}>← Back</button>
                <div className="step-indicator">
                  <span className={`si-step${!selectedSource ? " si-active" : ""}`}>1. Source</span>
                  <span className="si-sep">›</span>
                  <span className={`si-step${selectedSource && !selectedTarget ? " si-active" : ""}`}>2. Configure</span>
                  <span className="si-sep">›</span>
                  <span className={`si-step${selectedTarget ? " si-active" : ""}`}>3. Target</span>
                </div>

                <div className="sec">Select source</div>
                <div className="source-grid">
                  {SOURCES.map(s => (
                    <div key={s.id} className={`src-tile${selectedSource === s.id ? " sel" : ""}`} onClick={() => { setSelectedSource(s.id); setFormValues({}); }}>
                      <span className="src-icon">{s.icon}</span>
                      <span className="src-label">{s.label}</span>
                    </div>
                  ))}
                </div>

                {selectedSource && (
                  <div className="form-card">
                    <div className="form-head">
                      <span>{sourceInfo.icon}</span>
                      <span>{sourceInfo.label} — connection details</span>
                    </div>
                    <div className="form-grid">
                      {fields.map(f => (
                        <div className="fg" key={f.name}>
                          <label className="fl">{f.label}</label>
                          <input className="fi" type={f.type} placeholder={f.placeholder} value={formValues[f.name] || ""} onChange={e => setFormValues(p => ({ ...p, [f.name]: e.target.value }))} autoComplete="off" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedSource && (
                  <>
                    <div className="sec" style={{ marginTop: 6 }}>Select target format</div>
                    <div className="target-row">
                      {TARGETS.map(t => (
                        <div key={t.id} className={`tgt-tile${selectedTarget === t.id ? " sel" : ""}`} onClick={() => setSelectedTarget(t.id)}>
                          <div className="tgt-icon">{t.icon}</div>
                          <div>
                            <div className="tgt-label">{t.label}</div>
                            <div className="tgt-desc">{t.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="btn" disabled={!selectedTarget} onClick={triggerNew}>Run pipeline →</button>
                  </>
                )}
              </>
            )}

            {view === "existing" && (
              <>
                <button className="back" onClick={() => setView("home")}>← Back</button>
                <div className="sec">Your connections — click to trigger</div>
                <div className="conn-grid">
                  {EXISTING_CONNECTIONS.map(conn => (
                    <div className="conn-card" key={conn.id} onClick={() => triggerConn(conn)}>
                      <div className="conn-head">
                        <div className="conn-ico" style={{ background: conn.color + "15" }}>{conn.icon}</div>
                        <div>
                          <div className="conn-name">{conn.name}</div>
                          <div className="conn-type">{conn.type}</div>
                        </div>
                      </div>
                      <div className="conn-fields">
                        <div className="cf"><span className="cfk">Host</span><span className="cfv">{conn.host}</span></div>
                        <div className="cf"><span className="cfk">Database</span><span className="cfv">{conn.database}</span></div>
                        <div className="cf"><span className="cfk">Username</span><span className="cfv">{conn.username}</span></div>
                        <div className="cf"><span className="cfk">Password</span><span className="cfs">•••••••••••</span></div>
                      </div>
                      <div className="conn-foot">
                        <span className={`pill ${conn.status === "success" ? "pill-ok" : "pill-fail"}`}>
                          {conn.status === "success" ? "Last run ok" : "Last run failed"}
                        </span>
                        <span style={{ fontSize: 11, color: "var(--text3)" }}>{conn.lastRun}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {view === "running" && (
              <PipelineRunner
                conn={runConn}
                format={runFormat}
                onDone={handleRunDone}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
