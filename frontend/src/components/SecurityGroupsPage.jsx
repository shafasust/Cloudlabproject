/**
 * SecurityGroupsPage — Displays default firewall rules for VM instances.
 */
export default function SecurityGroupsPage() {
  const inboundRules = [
    { type: 'SSH', protocol: 'TCP', port: '22', source: '0.0.0.0/0', description: 'Allow SSH access' },
    { type: 'All ICMP', protocol: 'ICMP', port: 'All', source: '0.0.0.0/0', description: 'Allow ping' },
  ];
  const outboundRules = [
    { type: 'All traffic', protocol: 'All', port: 'All', destination: '0.0.0.0/0', description: 'Allow all outbound' },
  ];

  return (
    <div className="max-w-[1400px]">
      <div className="mb-5">
        <h1 className="text-nova-2xl font-bold text-nova-text">Security Groups</h1>
        <p className="text-nova-sm text-nova-text-muted mt-1">A security group acts as a virtual firewall for your instances to control inbound and outbound traffic.</p>
      </div>
      {/* Security Group card */}
      <div className="glass-panel rounded-xl overflow-hidden mb-6">
        <div className="px-4 py-3 border-b border-nova-border flex items-center justify-between">
          <span className="text-nova-sm font-semibold text-nova-text">Security Groups (1)</span>
        </div>
        <div className="px-5 py-4 border-b border-nova-border bg-nova-purple-light">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div><p className="text-[11px] text-nova-text-muted font-medium uppercase tracking-wider">Security group ID</p><p className="text-nova-sm text-nova-cyan mt-0.5">sg-default-001</p></div>
            <div><p className="text-[11px] text-nova-text-muted font-medium uppercase tracking-wider">Name</p><p className="text-nova-sm text-nova-text mt-0.5">default</p></div>
            <div><p className="text-[11px] text-nova-text-muted font-medium uppercase tracking-wider">VPC</p><p className="text-nova-sm text-nova-text mt-0.5">Bridged Network</p></div>
            <div><p className="text-[11px] text-nova-text-muted font-medium uppercase tracking-wider">Description</p><p className="text-nova-sm text-nova-text mt-0.5">Default security group for all instances</p></div>
          </div>
        </div>
      </div>
      {/* Inbound Rules */}
      <div className="glass-panel rounded-xl overflow-hidden mb-6">
        <div className="px-4 py-3 border-b border-nova-border"><span className="text-nova-sm font-semibold text-nova-text">Inbound rules ({inboundRules.length})</span></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-nova-surface/40 border-b border-nova-border">
              {['Type', 'Protocol', 'Port range', 'Source', 'Description'].map((col) => (<th key={col} className="px-4 py-3 text-left text-nova-sm font-semibold text-nova-text-muted">{col}</th>))}
            </tr></thead>
            <tbody>{inboundRules.map((rule, i) => (
              <tr key={i} className="border-b border-nova-border last:border-b-0 hover:bg-nova-row-hover">
                <td className="px-4 py-2.5 text-nova-sm text-nova-text">{rule.type}</td>
                <td className="px-4 py-2.5 text-nova-sm text-nova-text-secondary">{rule.protocol}</td>
                <td className="px-4 py-2.5 text-nova-sm text-nova-text-secondary">{rule.port}</td>
                <td className="px-4 py-2.5 text-nova-sm text-nova-cyan font-mono">{rule.source}</td>
                <td className="px-4 py-2.5 text-nova-sm text-nova-text-muted">{rule.description}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      {/* Outbound Rules */}
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-nova-border"><span className="text-nova-sm font-semibold text-nova-text">Outbound rules ({outboundRules.length})</span></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-nova-surface/40 border-b border-nova-border">
              {['Type', 'Protocol', 'Port range', 'Destination', 'Description'].map((col) => (<th key={col} className="px-4 py-3 text-left text-nova-sm font-semibold text-nova-text-muted">{col}</th>))}
            </tr></thead>
            <tbody>{outboundRules.map((rule, i) => (
              <tr key={i} className="border-b border-nova-border last:border-b-0 hover:bg-nova-row-hover">
                <td className="px-4 py-2.5 text-nova-sm text-nova-text">{rule.type}</td>
                <td className="px-4 py-2.5 text-nova-sm text-nova-text-secondary">{rule.protocol}</td>
                <td className="px-4 py-2.5 text-nova-sm text-nova-text-secondary">{rule.port}</td>
                <td className="px-4 py-2.5 text-nova-sm text-nova-cyan font-mono">{rule.destination}</td>
                <td className="px-4 py-2.5 text-nova-sm text-nova-text-muted">{rule.description}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
