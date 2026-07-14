/**
 * AMIsPage — Catalog of available machine images for VM provisioning.
 */
export default function AMIsPage() {
  const amis = [
    { id: 'ami-ubuntu-2004', name: 'Ubuntu Server 20.04 LTS', os: 'Ubuntu', description: 'Focal Fossa — 64-bit (x86)', box: 'bento/ubuntu-20.04', arch: 'x86_64', owner: 'Bento', color: 'bg-orange-500' },
    { id: 'ami-ubuntu-2204', name: 'Ubuntu Server 22.04 LTS', os: 'Ubuntu', description: 'Jammy Jellyfish — 64-bit (x86)', box: 'bento/ubuntu-22.04', arch: 'x86_64', owner: 'Bento', color: 'bg-orange-600' },
    { id: 'ami-centos-9', name: 'CentOS 9 Stream', os: 'CentOS', description: 'Latest CentOS Stream — 64-bit (x86)', box: 'generic/centos9s', arch: 'x86_64', owner: 'Generic', color: 'bg-purple-600' },
    { id: 'ami-amazon-2023', name: 'Amazon Linux 2023', os: 'Amazon Linux', description: 'AL2023 — 64-bit (x86)', box: 'bento/amazonlinux-2023', arch: 'x86_64', owner: 'Bento', color: 'bg-yellow-600' },
  ];

  return (
    <div className="max-w-[1400px]">
      <div className="mb-5">
        <h1 className="text-nova-2xl font-bold text-nova-text">AMI Catalog</h1>
        <p className="text-nova-sm text-nova-text-muted mt-1">An Amazon Machine Image (AMI) provides the information required to launch an instance.</p>
      </div>
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-nova-border">
          <span className="text-nova-sm font-semibold text-nova-text">Quick Start AMIs ({amis.length})</span>
        </div>
        <div className="divide-y divide-nova-border">
          {amis.map((ami) => (
            <div key={ami.id} className="px-5 py-4 hover:bg-nova-row-hover transition-colors">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg ${ami.color} text-white flex items-center justify-center text-lg font-bold flex-shrink-0`}>{ami.os[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-nova-base font-semibold text-nova-text">{ami.name}</span>
                    <span className="inline-flex items-center px-2 py-0.5 bg-nova-green-bg text-nova-green text-[11px] font-semibold rounded-full">Free tier eligible</span>
                  </div>
                  <p className="text-nova-sm text-nova-text-muted mt-0.5">{ami.description}</p>
                  <div className="flex gap-4 mt-2 text-[11px] text-nova-text-muted">
                    <span>AMI ID: <span className="text-nova-text-secondary">{ami.id}</span></span>
                    <span>Box: <span className="text-nova-cyan font-mono">{ami.box}</span></span>
                    <span>Architecture: <span className="text-nova-text-secondary">{ami.arch}</span></span>
                    <span>Owner: <span className="text-nova-text-secondary">{ami.owner}</span></span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
