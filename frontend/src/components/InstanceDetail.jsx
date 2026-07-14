import { useState } from 'react';
import StatusBadge from './common/StatusBadge';

/**
 * InstanceDetail — Bottom detail panel for a selected instance.
 * Displays tabbed instance information (Details | Networking).
 */
export default function InstanceDetail({ instance, onClose }) {
  const [activeTab, setActiveTab] = useState('details');
  if (!instance) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
      });
    } catch { return dateStr; }
  };

  const sshCommand = instance.ipAddress
    ? `ssh -i "${instance.keyPairName || instance.name + '-key'}.pem" vagrant@${instance.ipAddress}`
    : 'N/A (no public IP assigned)';

  const copyToClipboard = (text) => { navigator.clipboard.writeText(text); };

  const tabs = [
    { id: 'details', label: 'Details' },
    { id: 'networking', label: 'Networking' },
  ];

  return (
    <div className="border-t border-nova-border bg-nova-surface/40">
      <div className="flex items-center justify-between border-b border-nova-border">
        <div className="flex">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-nova-sm font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'text-nova-purple border-b-2 border-nova-purple'
                  : 'text-nova-text-muted hover:text-nova-text border-b-2 border-transparent'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="p-2 mr-2 text-nova-text-muted hover:text-nova-text hover:bg-nova-surface-light rounded-lg transition-colors cursor-pointer" aria-label="Close detail panel">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
        </button>
      </div>

      <div className="p-4 max-h-[300px] overflow-y-auto nova-scrollbar">
        {activeTab === 'details' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
            <DetailRow label="Instance ID" value={instance.instanceId} copyable />
            <DetailRow label="Instance type" value={instance.instanceType} />
            <DetailRow label="AMI / OS" value={instance.ami || instance.os} />
            <DetailRow label="Launch time" value={formatDate(instance.launchTime || instance.createdAt)} />
            <DetailRow label="Instance state"><StatusBadge status={instance.state} /></DetailRow>
            <DetailRow label="Key pair name" value={instance.keyPairName || `${instance.name}-key`} />
            <DetailRow label="Name" value={instance.name} />
            <DetailRow label="vCPUs" value={instance.vcpus} />
            <DetailRow label="Memory" value={instance.memory} />
          </div>
        )}
        {activeTab === 'networking' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
              <DetailRow label="Public IPv4 address" value={instance.ipAddress || 'N/A'} copyable={!!instance.ipAddress} />
              <DetailRow label="Network" value="Public (Bridged)" />
            </div>
            <div className="mt-4">
              <label className="block text-nova-sm font-medium text-nova-text-muted mb-1.5">SSH connection command</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-nova-bg border border-nova-border rounded-lg px-3 py-2 text-nova-sm font-mono text-nova-cyan break-all">{sshCommand}</code>
                {instance.ipAddress && (
                  <button onClick={() => copyToClipboard(sshCommand)}
                    className="p-2 text-nova-text-muted hover:text-nova-purple hover:bg-nova-purple-light rounded-lg transition-colors flex-shrink-0 cursor-pointer" title="Copy to clipboard">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value, children, copyable = false }) {
  const copyToClipboard = (text) => { navigator.clipboard.writeText(text); };
  return (
    <div>
      <dt className="text-nova-sm text-nova-text-muted font-medium">{label}</dt>
      <dd className="mt-0.5 text-nova-sm text-nova-text flex items-center gap-1.5">
        {children || value || '-'}
        {copyable && value && (
          <button onClick={() => copyToClipboard(value)} className="text-nova-text-muted hover:text-nova-purple transition-colors cursor-pointer" title="Copy">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          </button>
        )}
      </dd>
    </div>
  );
}
