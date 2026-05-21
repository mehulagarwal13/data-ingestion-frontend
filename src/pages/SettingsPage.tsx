import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Bell, Shield, Globe, Database, Palette, Key, Save } from 'lucide-react';
import { Card, Button, Input, Select, Toggle, SectionHeader } from '@/components/ui';
import { useAuthStore } from '@/store';
import { cn } from '@/utils';
import toast from 'react-hot-toast';

const SETTING_SECTIONS = [
  { id: 'general', label: 'General', icon: Settings },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'connections', label: 'Connections', icon: Globe },
  { id: 'appearance', label: 'Appearance', icon: Palette },
];

export const SettingsPage: React.FC = () => {
  const { user } = useAuthStore();
  const [activeSection, setActiveSection] = useState('general');
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState({
    orgName: 'DataFlow Corp',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    defaultEnv: 'production',
    emailNotifications: true,
    failureAlerts: true,
    slackWebhook: '',
    apiKey: 'df_prod_••••••••••••••••••••••••',
    twoFactor: false,
    sessionTimeout: '8h',
    maxRetries: '3',
    concurrentPipelines: '10',
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    toast.success('Settings saved successfully!');
    setSaving(false);
  };

  const set = (key: string, value: string | boolean) => setSettings(p => ({ ...p, [key]: value }));

  return (
    <div>
      <SectionHeader
        title="Platform Settings"
        description="Configure global platform settings and preferences"
        actions={
          <Button leftIcon={<Save className="w-4 h-4" />} onClick={handleSave} loading={saving} id="save-settings-btn">
            Save Changes
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="p-2 space-y-0.5">
            {SETTING_SECTIONS.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer text-left',
                  activeSection === section.id ? 'sidebar-item-active' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50',
                )}
              >
                <section.icon className="w-4 h-4 flex-shrink-0" />
                {section.label}
              </button>
            ))}
          </Card>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-5">
          {activeSection === 'general' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <Card>
                <h3 className="text-sm font-semibold text-white mb-4">Organization</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Organization Name" value={settings.orgName} onChange={e => set('orgName', e.target.value)} id="org-name-input" />
                  <Select label="Timezone" value={settings.timezone} onChange={e => set('timezone', e.target.value)} id="timezone-select" options={[
                    { label: 'UTC', value: 'UTC' },
                    { label: 'US/Eastern', value: 'US/Eastern' },
                    { label: 'US/Pacific', value: 'US/Pacific' },
                    { label: 'Asia/Kolkata', value: 'Asia/Kolkata' },
                    { label: 'Europe/London', value: 'Europe/London' },
                  ]} />
                  <Select label="Date Format" value={settings.dateFormat} onChange={e => set('dateFormat', e.target.value)} id="date-format-select" options={[
                    { label: 'MM/DD/YYYY', value: 'MM/DD/YYYY' },
                    { label: 'DD/MM/YYYY', value: 'DD/MM/YYYY' },
                    { label: 'YYYY-MM-DD', value: 'YYYY-MM-DD' },
                  ]} />
                  <Select label="Default Environment" value={settings.defaultEnv} onChange={e => set('defaultEnv', e.target.value)} id="default-env-select" options={[
                    { label: 'Production', value: 'production' },
                    { label: 'Staging', value: 'staging' },
                    { label: 'Development', value: 'development' },
                  ]} />
                </div>
              </Card>

              <Card>
                <h3 className="text-sm font-semibold text-white mb-4">Execution Limits</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Max Pipeline Retries" type="number" value={settings.maxRetries} onChange={e => set('maxRetries', e.target.value)} id="max-retries-input" />
                  <Input label="Max Concurrent Pipelines" type="number" value={settings.concurrentPipelines} onChange={e => set('concurrentPipelines', e.target.value)} id="concurrent-pipelines-input" />
                </div>
              </Card>
            </motion.div>
          )}

          {activeSection === 'notifications' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
              <Card>
                <h3 className="text-sm font-semibold text-white mb-5">Notification Settings</h3>
                <div className="space-y-5">
                  <Toggle checked={settings.emailNotifications} onChange={v => set('emailNotifications', v)} label="Email Notifications" hint="Receive email alerts for pipeline events" />
                  <Toggle checked={settings.failureAlerts} onChange={v => set('failureAlerts', v)} label="Failure Alerts" hint="Get notified immediately when a pipeline fails" />
                  <div className="border-t border-white/5 pt-4">
                    <Input
                      label="Slack Webhook URL"
                      placeholder="https://hooks.slack.com/services/..."
                      value={settings.slackWebhook}
                      onChange={e => set('slackWebhook', e.target.value)}
                      hint="Post alerts to your Slack channel"
                      id="slack-webhook-input"
                    />
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {activeSection === 'security' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <Card>
                <h3 className="text-sm font-semibold text-white mb-5">Security Settings</h3>
                <div className="space-y-5">
                  <Toggle checked={settings.twoFactor} onChange={v => set('twoFactor', v)} label="Two-Factor Authentication" hint="Add an extra layer of security to your account" />
                  <Select label="Session Timeout" value={settings.sessionTimeout} onChange={e => set('sessionTimeout', e.target.value)} id="session-timeout-select" options={[
                    { label: '1 Hour', value: '1h' },
                    { label: '4 Hours', value: '4h' },
                    { label: '8 Hours', value: '8h' },
                    { label: '24 Hours', value: '24h' },
                    { label: 'Never', value: 'never' },
                  ]} />
                </div>
              </Card>

              <Card>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-sm font-semibold text-white">API Keys</h3>
                  <Button size="sm" variant="outline" leftIcon={<Key className="w-3.5 h-3.5" />} onClick={() => toast.success('New API key generated!')} id="generate-api-key-btn">
                    Generate Key
                  </Button>
                </div>
                <div className="p-3 bg-slate-900/50 rounded-lg border border-white/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-200 font-mono">{settings.apiKey}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Production API Key</p>
                    </div>
                    <Button size="xs" variant="ghost" onClick={() => { navigator.clipboard.writeText('your-api-key'); toast.success('Copied!'); }}>
                      Copy
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {activeSection === 'connections' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
              <Card>
                <h3 className="text-sm font-semibold text-white mb-5">External Connections</h3>
                <div className="space-y-3">
                  {[
                    { label: 'GitHub', desc: 'Connect to import pipeline configs from Git', connected: true },
                    { label: 'Jira', desc: 'Link pipeline failures to Jira tickets', connected: false },
                    { label: 'PagerDuty', desc: 'Trigger incidents on critical failures', connected: false },
                    { label: 'Datadog', desc: 'Send metrics to Datadog monitoring', connected: true },
                  ].map(integration => (
                    <div key={integration.label} className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-white/5">
                      <div>
                        <p className="text-sm font-medium text-slate-200">{integration.label}</p>
                        <p className="text-xs text-slate-500">{integration.desc}</p>
                      </div>
                      <Button
                        size="sm"
                        variant={integration.connected ? 'success' : 'outline'}
                        onClick={() => toast.success(`${integration.connected ? 'Disconnected from' : 'Connected to'} ${integration.label}`)}
                      >
                        {integration.connected ? '✓ Connected' : 'Connect'}
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {activeSection === 'appearance' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
              <Card>
                <h3 className="text-sm font-semibold text-white mb-5">Appearance</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-slate-300 mb-3">Color Theme</p>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'Dark Blue', colors: ['#0a0e1a', '#3b82f6', '#8b5cf6'] },
                        { label: 'Dark Green', colors: ['#0a0e1a', '#22c55e', '#06b6d4'] },
                        { label: 'Dark Purple', colors: ['#0a0e1a', '#a855f7', '#ec4899'] },
                      ].map(theme => (
                        <button key={theme.label} className="p-3 rounded-xl border border-white/10 hover:border-blue-500/50 cursor-pointer transition-all">
                          <div className="flex gap-1 mb-2">
                            {theme.colors.map((c, i) => <div key={i} className="w-4 h-4 rounded-full" style={{ background: c }} />)}
                          </div>
                          <p className="text-xs text-slate-400">{theme.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                  <Toggle checked={true} onChange={() => {}} label="Compact Mode" hint="Reduce padding and spacing in the interface" />
                  <Toggle checked={false} onChange={() => {}} label="Animated Backgrounds" hint="Enable particle and gradient animations" />
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
