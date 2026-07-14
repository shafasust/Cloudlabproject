/**
 * StatusBadge — Displays a VM state indicator with colored glow effect.
 * Shows a glowing dot + text label matching the instance state.
 *
 * Props:
 *   status: string — one of 'running', 'pending', 'stopping', 'stopped',
 *                     'shutting-down', 'terminated'
 */
export default function StatusBadge({ status }) {
  /** Map each status to its colors, label, and optional animation */
  const config = {
    running: {
      dotColor: 'bg-nova-green',
      textColor: 'text-nova-green',
      glowColor: 'shadow-nova-green/40',
      label: 'Running',
    },
    pending: {
      dotColor: 'bg-nova-yellow',
      textColor: 'text-nova-yellow',
      glowColor: 'shadow-nova-yellow/40',
      label: 'Pending',
      pulse: true,
    },
    stopping: {
      dotColor: 'bg-orange-500',
      textColor: 'text-orange-400',
      glowColor: 'shadow-orange-500/40',
      label: 'Stopping',
      pulse: true,
    },
    stopped: {
      dotColor: 'bg-nova-red',
      textColor: 'text-nova-red',
      glowColor: 'shadow-nova-red/40',
      label: 'Stopped',
    },
    'shutting-down': {
      dotColor: 'bg-slate-400',
      textColor: 'text-slate-400',
      glowColor: 'shadow-slate-400/20',
      label: 'Shutting down',
      pulse: true,
    },
    terminated: {
      dotColor: 'bg-slate-500',
      textColor: 'text-slate-500',
      glowColor: 'shadow-slate-500/20',
      label: 'Terminated',
    },
  };

  // Default fallback for unknown states
  const { dotColor, textColor, glowColor, label, pulse } = config[status] || {
    dotColor: 'bg-slate-500',
    textColor: 'text-slate-400',
    glowColor: 'shadow-slate-500/20',
    label: status || 'Unknown',
  };

  return (
    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/5">
      {/* Glowing status dot */}
      <span
        className={`inline-block w-2 h-2 rounded-full ${dotColor} shadow-sm ${glowColor} ${
          pulse ? 'animate-pulse' : ''
        }`}
      />
      {/* Status text label */}
      <span className={`text-nova-sm font-medium ${textColor}`}>{label}</span>
    </span>
  );
}
