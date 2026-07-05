import { useState } from 'react';
import { ArrowLeft, BarChart2, Paperclip, ChevronDown, Flag, Archive, Trash2 } from 'lucide-react';
import ThreatBadge from './ThreatBadge';
import MailScreenshot from './MailScreenshot';
import AnalysisPanel from './AnalysisPanel';
import AttachmentMenu from './AttachmentMenu';

const TABS = [
  { id: 'analysis',    label: 'Analysis',         icon: BarChart2  },
  { id: 'attachments', label: 'Attachments',       icon: Paperclip  },
];

export default function MailView({ mail, onBack }) {
  const [tab, setTab] = useState('analysis');

  if (!mail) return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--txt-muted)',
      gap: 12,
      background: 'var(--bg-elevated)',
    }}>
      <div style={{
        width: 64,
        height: 64,
        borderRadius: 16,
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <BarChart2 size={24} color="var(--txt-muted)" />
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 14, color: 'var(--txt-secondary)', marginBottom: 4 }}>No email selected</p>
        <p style={{ fontSize: 12, color: 'var(--txt-muted)' }}>Click "Analyse" on any email to inspect it</p>
      </div>
    </div>
  );

  const threat = mail.threat || (mail.scan?.verdict === 'blocked' ? 'high' : mail.scan?.score > 1 ? 'medium' : 'safe');
const threatColor = threat === 'high' ? 'var(--red)' : threat === 'medium' ? 'var(--amber)' : 'var(--green)';

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--bg-elevated)',
      overflow: 'hidden',
      animation: 'fadeIn 0.2s ease',
    }}>
      {/* Top bar */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-surface)',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={onBack}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '5px 10px',
              borderRadius: 6,
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: 'var(--txt-secondary)',
              fontSize: 12,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-active)'; e.currentTarget.style.color = 'var(--teal)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--txt-secondary)'; }}
          >
            <ArrowLeft size={13} />
            Back
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--txt-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {mail.subject}
            </div>
            <div style={{ fontSize: 11, color: 'var(--txt-muted)', marginTop: 1 }}>
              {mail.fromName} · <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}>{mail.from}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <ThreatBadge level={mail.threat} size="lg" />
            <ActionBtn icon={Flag} />
            <ActionBtn icon={Archive} />
            <ActionBtn icon={Trash2} danger />
          </div>
        </div>

        {/* Threat bar */}
        {mail.threat !== 'safe' && (
          <div style={{
            padding: '7px 12px',
            borderRadius: 6,
            background: mail.threat === 'high' ? 'var(--red-dim)' : 'var(--amber-dim)',
            border: `1px solid ${threatColor}30`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            color: threatColor,
          }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 10 }}>
              {mail.threat === 'high' ? '⚠ THREAT DETECTED' : '⚡ SUSPICIOUS'}
            </span>
            <span style={{ color: 'var(--txt-secondary)', fontWeight: 400 }}>
              This email was flagged before opening. Do not click any links.
            </span>
          </div>
        )}
      </div>

      {/* Main body: screenshot + panel */}
      <div style={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden',
        gap: 0,
      }}>
        {/* Screenshot area - left */}
        <div style={{
          flex: 1,
          padding: 12,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <MailScreenshot mail={mail} />
        </div>

        {/* Right panel */}
        <div style={{
          width: 310,
          flexShrink: 0,
          borderLeft: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: 'var(--bg-surface)',
        }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid var(--border)',
            flexShrink: 0,
            padding: '0 14px',
          }}>
            {TABS.map(t => {
              const isActive = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '10px 12px 9px',
                    fontSize: 12,
                    fontWeight: 500,
                    color: isActive ? 'var(--teal)' : 'var(--txt-secondary)',
                    background: 'none',
                    border: 'none',
                    borderBottom: `2px solid ${isActive ? 'var(--teal)' : 'transparent'}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    marginBottom: -1,
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = 'var(--txt-primary)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'var(--txt-secondary)'; }}
                >
                  <t.icon size={12} />
                  {t.label}
                  {t.id === 'attachments' && mail.attachments?.length > 0 && (
                    <span style={{
                      fontSize: 9,
                      padding: '1px 5px',
                      borderRadius: 99,
                      background: isActive ? 'var(--teal-dim)' : 'var(--bg-card)',
                      color: isActive ? 'var(--teal)' : 'var(--txt-muted)',
                      fontFamily: 'var(--font-mono)',
                    }}>
                      {mail.attachments.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', paddingTop: 12 }}>
            {tab === 'analysis' && <AnalysisPanel mail={mail} />}
            {tab === 'attachments' && <AttachmentMenu mail={mail} />}
          </div>
        </div>
      </div>

      <style>{`@keyframes fadeIn { from{opacity:0} to{opacity:1} }`}</style>
    </div>
  );
}

function ActionBtn({ icon: Icon, danger }) {
  return (
    <button style={{
      width: 30, height: 30,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 6,
      color: danger ? 'var(--red)' : 'var(--txt-secondary)',
      cursor: 'pointer',
      transition: 'all 0.15s',
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = danger ? 'var(--red)40' : 'var(--border-active)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}
    >
      <Icon size={13} />
    </button>
  );
}
