import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { launchInstance } from '../services/api';
import { useFlash } from '../context/FlashMessageContext';
import AwsButton from './common/AwsButton';

/**
 * LaunchWizard — Single-page VM launch form with dark glassmorphic sections.
 */

const AMI_OPTIONS = {
  Ubuntu: [
    { id: 'ubuntu-20.04', name: 'Ubuntu Server 20.04 LTS', description: 'Focal Fossa — 64-bit (x86)', arch: '64-bit (x86)', freeTier: true, color: 'bg-orange-500', letter: 'U' },
    { id: 'ubuntu-22.04', name: 'Ubuntu Server 22.04 LTS', description: 'Jammy Jellyfish — 64-bit (x86)', arch: '64-bit (x86)', freeTier: true, color: 'bg-orange-600', letter: 'U' },
  ],
  CentOS: [
    { id: 'centos-9', name: 'CentOS 9 Stream', description: 'Latest CentOS Stream — 64-bit (x86)', arch: '64-bit (x86)', freeTier: true, color: 'bg-purple-600', letter: 'C' },
  ],
  'Amazon Linux': [
    { id: 'amazon-2023', name: 'Amazon Linux 2023', description: 'AL2023 — 64-bit (x86)', arch: '64-bit (x86)', freeTier: true, color: 'bg-yellow-600', letter: 'A' },
  ],
};

const INSTANCE_TYPES = [
  { type: 'micro.small', vcpus: 1, memory: '1 GiB' },
  { type: 'micro.medium', vcpus: 1, memory: '2 GiB' },
  { type: 'small.medium', vcpus: 2, memory: '2 GiB' },
  { type: 'small.large', vcpus: 2, memory: '4 GiB' },
  { type: 'medium.large', vcpus: 4, memory: '4 GiB' },
];

const OS_TABS = Object.keys(AMI_OPTIONS);

export default function LaunchWizard() {
  const navigate = useNavigate();
  const { showFlash } = useFlash();

  const [name, setName] = useState('');
  const [activeOsTab, setActiveOsTab] = useState('Ubuntu');
  const [selectedAmi, setSelectedAmi] = useState(AMI_OPTIONS.Ubuntu[0].id);
  const [selectedType, setSelectedType] = useState('micro.small');
  const [launching, setLaunching] = useState(false);

  const keyPairName = name ? `${name}-key` : 'instance-key';

  const getSelectedAmiObj = () => {
    for (const group of Object.values(AMI_OPTIONS)) {
      const found = group.find((a) => a.id === selectedAmi);
      if (found) return found;
    }
    return null;
  };

  const getSelectedTypeObj = () => INSTANCE_TYPES.find((t) => t.type === selectedType);

  const handleLaunch = async () => {
    if (!name.trim()) { showFlash('warning', 'Please enter an instance name.'); return; }
    setLaunching(true);
    try {
      const typeObj = getSelectedTypeObj();
      let memoryMB = 1024;
      if (typeObj.memory === '1 GiB') memoryMB = 1024;
      else if (typeObj.memory === '2 GiB') memoryMB = 2048;
      else if (typeObj.memory === '4 GiB') memoryMB = 4096;
      await launchInstance({ name: name.trim(), os: selectedAmi, cpu: typeObj.vcpus, ram: memoryMB });
      showFlash('success', `Successfully initiated launch of instance "${name.trim()}"`);
      navigate('/');
    } catch (err) {
      showFlash('error', `Failed to launch instance: ${err.response?.data?.error || err.message}`);
    } finally { setLaunching(false); }
  };

  const amiObj = getSelectedAmiObj();
  const typeObj = getSelectedTypeObj();

  return (
    <div className="max-w-[1400px]">
      <div className="mb-6">
        <h1 className="text-nova-2xl font-bold text-nova-text">Launch an instance</h1>
        <p className="text-nova-sm text-nova-text-muted mt-1">Create and configure a virtual machine.</p>
      </div>

      <div className="flex gap-6 items-start">
        {/* Left column */}
        <div className="flex-1 space-y-6 min-w-0">
          {/* Section 1: Name */}
          <section className="glass-panel rounded-xl">
            <div className="px-5 py-4 border-b border-nova-border">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-nova-purple to-purple-500 text-white text-[11px] font-bold">1</span>
                <h2 className="text-nova-lg font-bold text-nova-text">Name and tags</h2>
              </div>
            </div>
            <div className="px-5 py-4">
              <label className="block text-nova-sm font-semibold text-nova-text-secondary mb-1.5">Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter a name for your instance" maxLength={255}
                className="w-full px-3.5 py-2.5 bg-nova-surface border border-nova-border rounded-lg text-nova-base text-nova-text placeholder-nova-text-muted focus:outline-none focus:ring-2 focus:ring-nova-purple/40 focus:border-nova-purple/40 transition-all" />
              <p className="text-[11px] text-nova-text-muted mt-1">Up to 255 characters. A tag with the key &quot;Name&quot; will be created.</p>
            </div>
          </section>

          {/* Section 2: AMI */}
          <section className="glass-panel rounded-xl">
            <div className="px-5 py-4 border-b border-nova-border">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-nova-purple to-purple-500 text-white text-[11px] font-bold">2</span>
                <h2 className="text-nova-lg font-bold text-nova-text">Application and OS Images (Amazon Machine Image)</h2>
              </div>
              <p className="text-nova-sm text-nova-text-muted mt-1 ml-8">An AMI is a template that contains the software configuration required to launch your instance.</p>
            </div>
            <div className="px-5 py-4">
              <div className="mb-4">
                <p className="text-nova-sm font-semibold text-nova-text-secondary mb-2">Quick Start</p>
                <div className="flex gap-1 border-b border-nova-border">
                  {OS_TABS.map((tab) => (
                    <button key={tab} onClick={() => { setActiveOsTab(tab); setSelectedAmi(AMI_OPTIONS[tab][0].id); }}
                      className={`px-4 py-2 text-nova-sm font-medium transition-colors cursor-pointer rounded-t ${
                        activeOsTab === tab ? 'text-nova-purple border-b-2 border-nova-purple -mb-px' : 'text-nova-text-muted hover:text-nova-text'
                      }`}>{tab}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {AMI_OPTIONS[activeOsTab].map((ami) => {
                  const isSelected = selectedAmi === ami.id;
                  return (
                    <div key={ami.id} onClick={() => setSelectedAmi(ami.id)}
                      className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        isSelected ? 'border-nova-purple bg-nova-purple-light' : 'border-nova-border hover:border-nova-border-light bg-nova-surface/40'
                      }`}>
                      <div className={`w-10 h-10 rounded-lg ${ami.color} text-white flex items-center justify-center text-lg font-bold flex-shrink-0`}>{ami.letter}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-nova-base font-semibold text-nova-text">{ami.name}</span>
                          {ami.freeTier && (<span className="inline-flex items-center px-2 py-0.5 bg-nova-green-bg text-nova-green text-[11px] font-semibold rounded-full">Free tier eligible</span>)}
                        </div>
                        <p className="text-nova-sm text-nova-text-muted mt-0.5">{ami.description}</p>
                        <p className="text-[11px] text-nova-text-muted mt-0.5">Architecture: {ami.arch}</p>
                      </div>
                      {isSelected && (
                        <svg className="w-5 h-5 text-nova-purple flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 3: Instance Type */}
          <section className="glass-panel rounded-xl">
            <div className="px-5 py-4 border-b border-nova-border">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-nova-purple to-purple-500 text-white text-[11px] font-bold">3</span>
                <h2 className="text-nova-lg font-bold text-nova-text">Instance type</h2>
              </div>
              <p className="text-nova-sm text-nova-text-muted mt-1 ml-8">Instance type determines the hardware of the host computer used for your instance.</p>
            </div>
            <div className="px-5 py-4">
              <div className="border border-nova-border rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-nova-surface/40 border-b border-nova-border">
                      <th className="w-10 px-3 py-2.5" />
                      <th className="px-4 py-2.5 text-left text-nova-sm font-semibold text-nova-text-muted">Instance type</th>
                      <th className="px-4 py-2.5 text-left text-nova-sm font-semibold text-nova-text-muted">vCPUs</th>
                      <th className="px-4 py-2.5 text-left text-nova-sm font-semibold text-nova-text-muted">Memory</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INSTANCE_TYPES.map((it) => {
                      const isSelected = selectedType === it.type;
                      return (
                        <tr key={it.type} onClick={() => setSelectedType(it.type)}
                          className={`border-b border-nova-border last:border-b-0 cursor-pointer transition-colors ${isSelected ? 'bg-nova-row-selected' : 'hover:bg-nova-row-hover'}`}>
                          <td className="px-3 py-2.5 text-center"><input type="radio" checked={isSelected} onChange={() => setSelectedType(it.type)} className="text-nova-purple" /></td>
                          <td className="px-4 py-2.5 text-nova-sm font-medium text-nova-text">{it.type}</td>
                          <td className="px-4 py-2.5 text-nova-sm text-nova-text-secondary">{it.vcpus}</td>
                          <td className="px-4 py-2.5 text-nova-sm text-nova-text-secondary">{it.memory}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Section 4: Key Pair */}
          <section className="glass-panel rounded-xl">
            <div className="px-5 py-4 border-b border-nova-border">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-nova-purple to-purple-500 text-white text-[11px] font-bold">4</span>
                <h2 className="text-nova-lg font-bold text-nova-text">Key pair (login)</h2>
              </div>
            </div>
            <div className="px-5 py-4">
              <div className="bg-nova-cyan/10 border border-nova-cyan/20 rounded-lg px-4 py-3 mb-4">
                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-nova-cyan flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <p className="text-nova-sm text-nova-text">A new RSA-2048 key pair will be generated automatically for this instance. You can download the private key (<code className="bg-nova-bg/60 px-1 rounded text-[12px] text-nova-cyan">.pem</code>) after launch.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-nova-surface/60 border border-nova-border rounded-lg">
                <svg className="w-5 h-5 text-nova-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <div className="flex-1">
                  <p className="text-nova-sm font-medium text-nova-text">{keyPairName}</p>
                  <p className="text-[11px] text-nova-text-muted">Auto-generated on launch</p>
                </div>
                <span className="px-2 py-0.5 bg-nova-surface border border-nova-border rounded-md text-[11px] font-semibold text-nova-text-muted">RSA</span>
                <span className="px-2 py-0.5 bg-nova-surface border border-nova-border rounded-md text-[11px] font-semibold text-nova-text-muted">PEM</span>
              </div>
            </div>
          </section>

          {/* Section 5: Network Settings */}
          <section className="glass-panel rounded-xl">
            <div className="px-5 py-4 border-b border-nova-border">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-nova-purple to-purple-500 text-white text-[11px] font-bold">5</span>
                <h2 className="text-nova-lg font-bold text-nova-text">Network settings</h2>
              </div>
            </div>
            <div className="px-5 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="p-3 bg-nova-surface/60 border border-nova-border rounded-lg">
                  <p className="text-[11px] text-nova-text-muted font-medium uppercase tracking-wider">Network</p>
                  <p className="text-nova-sm font-semibold text-nova-text mt-0.5">Public (Bridged)</p>
                </div>
                <div className="p-3 bg-nova-surface/60 border border-nova-border rounded-lg">
                  <p className="text-[11px] text-nova-text-muted font-medium uppercase tracking-wider">Auto-assign public IP</p>
                  <p className="text-nova-sm font-semibold text-nova-green mt-0.5">Enabled</p>
                </div>
              </div>
              <div className="bg-nova-yellow/10 border border-nova-yellow/20 rounded-lg px-4 py-3">
                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-nova-yellow flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <p className="text-nova-sm text-nova-text">Instance will receive an IP from your local network DHCP server.</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right column: Summary */}
        <div className="w-80 flex-shrink-0 hidden lg:block">
          <div className="sticky top-[80px]">
            <div className="glass-panel rounded-xl shadow-lg">
              <div className="px-5 py-4 border-b border-nova-border">
                <h3 className="text-nova-base font-bold text-nova-text">Summary</h3>
              </div>
              <div className="px-5 py-4 space-y-3">
                <SummaryRow label="Software Image (AMI)" value={amiObj?.name || '-'} />
                <SummaryRow label="Instance type" value={typeObj ? `${typeObj.type} (${typeObj.vcpus} vCPU, ${typeObj.memory})` : '-'} />
                <SummaryRow label="Key pair name" value={keyPairName} />
                <SummaryRow label="Network" value="Public (Bridged)" />
                <div className="pt-2 border-t border-nova-border">
                  <SummaryRow label="Number of instances" value="1" />
                </div>
              </div>
              <div className="px-5 py-4 border-t border-nova-border space-y-2">
                <AwsButton variant="primary" className="w-full" onClick={handleLaunch} disabled={launching || !name.trim()}>
                  {launching ? (
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Launching...
                    </span>
                  ) : 'Launch instance'}
                </AwsButton>
                <AwsButton variant="secondary" className="w-full" onClick={() => navigate('/')} disabled={launching}>Cancel</AwsButton>
              </div>
            </div>
            <div className="mt-3 bg-nova-green/10 border border-nova-green/20 rounded-xl px-4 py-3">
              <div className="flex items-start gap-2">
                <svg className="w-4 h-4 text-nova-green flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="text-[11px] text-nova-green font-medium">Free tier eligible — No charges for this lab environment.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile bottom bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-nova-border p-4 z-30 flex gap-2">
        <AwsButton variant="secondary" className="flex-1" onClick={() => navigate('/')} disabled={launching}>Cancel</AwsButton>
        <AwsButton variant="primary" className="flex-1" onClick={handleLaunch} disabled={launching || !name.trim()}>
          {launching ? 'Launching...' : 'Launch instance'}
        </AwsButton>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div>
      <dt className="text-[11px] text-nova-text-muted font-medium uppercase tracking-wider">{label}</dt>
      <dd className="text-nova-sm text-nova-text mt-0.5">{value}</dd>
    </div>
  );
}
