import { useState, useEffect, useCallback } from 'react';
import { getInstances, getKeyDownloadUrl } from '../services/api';
import { useFlash } from '../context/FlashMessageContext';

/**
 * KeyPairsPage — Lists all key pairs generated for the current user's instances.
 */
export default function KeyPairsPage() {
  const { showFlash } = useFlash();
  const [keyPairs, setKeyPairs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchKeyPairs = useCallback(async () => {
    try {
      const res = await getInstances();
      const instances = res.data.instances || [];
      const pairs = instances.map((inst) => ({
        id: inst.instanceId, name: inst.keyPairName || `${inst.name}-key`, type: 'RSA', format: 'PEM',
        instanceId: inst.instanceId, instanceName: inst.name, state: inst.state, createdAt: inst.launchTime || inst.createdAt,
      }));
      setKeyPairs(pairs);
    } catch { showFlash('error', 'Failed to load key pairs.'); }
    finally { setLoading(false); }
  }, [showFlash]);

  useEffect(() => { fetchKeyPairs(); }, [fetchKeyPairs]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try { return new Date(dateStr).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch { return dateStr; }
  };

  return (
    <div className="max-w-[1400px]">
      <div className="mb-5">
        <h1 className="text-nova-2xl font-bold text-nova-text">Key Pairs</h1>
        <p className="text-nova-sm text-nova-text-muted mt-1">A key pair consists of a public key and a private key. You use the private key to securely connect to your instance.</p>
      </div>
      <div className="bg-nova-cyan/10 border border-nova-cyan/20 rounded-xl px-4 py-3 mb-4">
        <div className="flex items-start gap-2">
          <svg className="w-4 h-4 text-nova-cyan flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p className="text-nova-sm text-nova-text">Key pairs are automatically generated when you launch an instance. Download the private key (.pem) from here or from the instance Actions menu.</p>
        </div>
      </div>
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-nova-border"><span className="text-nova-sm font-semibold text-nova-text">Key pairs ({keyPairs.length})</span></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-nova-surface/40 border-b border-nova-border">
              {['Key pair name', 'Type', 'Format', 'Associated instance', 'Created', 'Actions'].map((col) => (
                <th key={col} className="px-4 py-3 text-left text-nova-sm font-semibold text-nova-text-muted whitespace-nowrap">{col}</th>
              ))}
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <svg className="w-5 h-5 text-nova-purple animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span className="text-nova-sm text-nova-text-muted">Loading key pairs...</span>
                  </div>
                </td></tr>
              ) : keyPairs.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12">
                  <svg className="w-10 h-10 text-nova-text-muted/30 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                  <p className="text-nova-sm text-nova-text-muted">No key pairs yet. Launch an instance to generate one.</p>
                </td></tr>
              ) : (
                keyPairs.map((kp) => (
                  <tr key={kp.id} className="border-b border-nova-border last:border-b-0 hover:bg-nova-row-hover transition-colors">
                    <td className="px-4 py-2.5 text-nova-sm font-medium text-nova-text">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-nova-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                        </svg>
                        {kp.name}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-nova-sm"><span className="px-2 py-0.5 bg-nova-surface border border-nova-border rounded-md text-[11px] font-semibold text-nova-text-muted">{kp.type}</span></td>
                    <td className="px-4 py-2.5 text-nova-sm"><span className="px-2 py-0.5 bg-nova-surface border border-nova-border rounded-md text-[11px] font-semibold text-nova-text-muted">{kp.format}</span></td>
                    <td className="px-4 py-2.5 text-nova-sm"><span className="text-nova-cyan">{kp.instanceId}</span><span className="text-nova-text-muted ml-1">({kp.instanceName})</span></td>
                    <td className="px-4 py-2.5 text-nova-sm text-nova-text-secondary whitespace-nowrap">{formatDate(kp.createdAt)}</td>
                    <td className="px-4 py-2.5">
                      {kp.state !== 'terminated' ? (
                        <a href={getKeyDownloadUrl(kp.id)} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-nova-sm text-nova-purple border border-nova-purple/40 rounded-lg hover:bg-nova-purple-light transition-colors font-medium">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Download .pem
                        </a>
                      ) : (<span className="text-nova-sm text-nova-text-muted">Terminated</span>)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
