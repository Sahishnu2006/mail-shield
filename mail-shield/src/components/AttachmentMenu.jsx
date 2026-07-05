import { Paperclip, FileText, File, AlertTriangle, CheckCircle, XCircle, ExternalLink, ChevronRight } from 'lucide-react';
import ThreatBadge from './ThreatBadge';

const FILE_ICONS = {
  pdf:  { icon: FileText, color: '#f87171' },
  docx: { icon: FileText, color: '#60a5fa' },
  xlsx: { icon: FileText, color: '#4ade80' },
  zip:  { icon: File,     color: '#facc15' },
};

function AttachmentCard({ attachment, onSelect, selected }) {
  const meta = FILE_ICONS[attachment.type] || { icon: File, color: 'var(--txt-secondary)' };
  const Icon = meta.icon;

  return (
    <div
      onClick={() => onSelect(attachment)}
      style={{
        padding: '10px 12px',
        borderRadius: 'var(--radius-md)',
        background: selected ? 'var(--teal-dim)' : 'var(--bg-base)',
        border: `1px solid ${selected ? 'var(--border-active)' : 'var(--border)'}`,
        cursor: 'pointer',
        transition: 'all 0.15s',
        marginBottom: 6,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}
      onMouseEnter={e => { if (!selected) e.currentTarget.style.background = 'var(--bg-hover)'; }}
      onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'var(--bg-base)'; }}
    >
      <div style={{
        width: 36,
        height: 36,
        borderRadius: 8,
        background: `${meta.color}18`,
        border: `1px solid ${meta.color}30`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={16} color={meta.color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--txt-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {attachment.name}
        </div>
        <div style={{ fontSize: 10, color: 'var(--txt-muted)', marginTop: 2 }}>{attachment.size}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        <ThreatBadge level={attachment.threat} />
        <ChevronRight size={11} color={selected ? 'var(--teal)' : 'var(--txt-muted)'} />
      </div>
    </div>
  );
}

function AttachmentDetail({ attachment }) {
  if (!attachment) return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
      <Paperclip size={28} color="var(--txt-muted)" />
      <p style={{ fontSize: 12, color: 'var(--txt-muted)' }}>Select an attachment to inspect</p>
    </div>
  );

  const safe = attachment.safe;
  const statusColor = safe ? 'var(--green)' : attachment.threat === 'medium' ? 'var(--amber)' : 'var(--red)';

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '12px 0', animation: 'fadeIn 0.2s ease' }}>
      {/* Status banner */}
      <div style={{
        padding: '12px 14px',
        borderRadius: 'var(--radius-md)',
        background: safe ? 'var(--green-dim)' : attachment.threat === 'medium' ? 'var(--amber-dim)' : 'var(--red-dim)',
        border: `1px solid ${statusColor}30`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
      }}>
        {safe
          ? <CheckCircle size={20} color="var(--green)" />
          : <XCircle size={20} color={statusColor} />
        }
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: statusColor }}>
            {safe ? 'No threats detected' : attachment.threat === 'medium' ? 'Suspicious activity found' : 'Malicious content detected'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--txt-secondary)', marginTop: 2 }}>{attachment.name}</div>
        </div>
      </div>

      {/* Details card */}
      <div style={{
        padding: '12px 14px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        marginBottom: 10,
      }}>
        <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--teal)', letterSpacing: '0.08em', marginBottom: 8 }}>
          THREAT DETAILS
        </div>
        <p style={{ fontSize: 12, lineHeight: 1.65, color: 'var(--txt-secondary)' }}>
          {attachment.details}
        </p>
      </div>

      {/* Links in attachment */}
      {attachment.links?.length > 0 && (
        <div style={{
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-card)',
          border: '1px solid var(--red)20',
        }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--red)', letterSpacing: '0.08em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
            <AlertTriangle size={10} />
            EMBEDDED URLS ({attachment.links.length})
          </div>
          {attachment.links.map((url, i) => (
            <div key={i} style={{
              padding: '6px 10px',
              borderRadius: 6,
              background: 'var(--red-dim)',
              border: '1px solid var(--red)20',
              marginBottom: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <XCircle size={11} color="var(--red)" flexShrink={0} />
              <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--red)', wordBreak: 'break-all', lineHeight: 1.5 }}>{url}</span>
            </div>
          ))}
        </div>
      )}

      <style>{`@keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }`}</style>
    </div>
  );
}

export default function AttachmentMenu({ mail }) {
  const [selected, setSelected] = useState(null);

  if (!mail.attachments?.length) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}>
        <Paperclip size={32} color="var(--txt-muted)" />
        <p style={{ fontSize: 13, color: 'var(--txt-muted)' }}>No attachments in this email</p>
      </div>
    );
  }

  return (
    <div style={{
      flex: 1,
      overflowY: 'auto',
      padding: '0 14px 14px',
      display: 'flex',
      flexDirection: 'column',
      gap: 0,
      animation: 'fadeIn 0.2s ease',
    }}>
      {/* Overall mail safety summary at bottom per wireframe */}
      <div style={{
        padding: '10px 12px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        marginBottom: 12,
        marginTop: 2,
      }}>
        <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--txt-muted)', letterSpacing: '0.08em', marginBottom: 6 }}>OVERALL MAIL SAFETY</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ThreatBadge level={mail.threat} size="lg" />
          <span style={{ fontSize: 12, color: 'var(--txt-secondary)' }}>
            {mail.attachments.filter(a => !a.safe).length} of {mail.attachments.length} attachment{mail.attachments.length > 1 ? 's' : ''} flagged
          </span>
        </div>
      </div>

      {/* Attachment list */}
      <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--txt-muted)', letterSpacing: '0.08em', marginBottom: 6 }}>
        ATTACHMENT LIST ({mail.attachments.length})
      </div>
      {mail.attachments.map(att => (
        <AttachmentCard
          key={att.id}
          attachment={att}
          selected={selected?.id === att.id}
          onSelect={setSelected}
        />
      ))}

      {/* Detail pane */}
      {selected && (
        <div style={{ marginTop: 4 }}>
          <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--txt-muted)', letterSpacing: '0.08em', marginBottom: 6 }}>
            ATTACHMENT SAFETY DETAILS
          </div>
          <AttachmentDetail attachment={selected} />
        </div>
      )}

      {!selected && (
        <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--txt-muted)', fontSize: 12 }}>
          ↑ Select an attachment above to inspect it
        </div>
      )}
    </div>
  );
}

// Import useState since we use it inside this file
import { useState } from 'react';
