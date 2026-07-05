import { THREAT_META } from '../data/mockData';

export default function ThreatBadge({ level, size = 'sm' }) {
  const meta = THREAT_META[level] || THREAT_META.safe;
  const pad = size === 'lg' ? '6px 14px' : '3px 9px';
  const fs  = size === 'lg' ? '12px' : '10px';

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding: pad,
      borderRadius: 99,
      fontSize: fs,
      fontFamily: 'var(--font-mono)',
      fontWeight: 600,
      letterSpacing: '0.04em',
      color: meta.color,
      background: meta.bg,
      border: `1px solid ${meta.color}40`,
      whiteSpace: 'nowrap',
    }}>
      <span style={{
        width: size === 'lg' ? 7 : 5,
        height: size === 'lg' ? 7 : 5,
        borderRadius: '50%',
        background: meta.color,
        flexShrink: 0,
        ...(level === 'high' ? { animation: 'pulse-ring 1.8s infinite' } : {}),
      }} />
      {meta.label}
    </span>
  );
}
