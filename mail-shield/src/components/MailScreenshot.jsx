import { useState } from 'react';
import { ZoomIn, ZoomOut, ExternalLink, Eye } from 'lucide-react';

// Generates a realistic-looking fake email screenshot as SVG
function MockEmailSVG({ mail }) {
  const isPhishing = mail.threat === 'high';
  const isSuspicious = mail.threat === 'medium';

  const headerBg = isPhishing ? '#c53030' : isSuspicious ? '#7c6b1a' : '#1a3a5c';
  const accentColor = isPhishing ? '#fc8181' : isSuspicious ? '#fbd38d' : '#63b3ed';

  return (
    <svg viewBox="0 0 560 440" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
      <defs>
        <filter id="shadow">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
        </filter>
      </defs>

      {/* Email client chrome */}
      <rect width="560" height="440" fill="#1a1e2e" rx="8"/>
      <rect x="0" y="0" width="560" height="36" fill="#111422" rx="8"/>
      <rect x="0" y="28" width="560" height="8" fill="#111422"/>
      {/* Chrome dots */}
      {[12, 24, 36].map((x, i) => (
        <circle key={i} cx={x} cy={18} r={5} fill={['#ff5f57','#febc2e','#28c840'][i]} />
      ))}
      <text x="280" y="23" textAnchor="middle" fontSize="10" fill="#6b7280" fontFamily="monospace">
        {mail.from}
      </text>

      {/* Email content area */}
      <rect x="12" y="44" width="536" height="384" fill="white" rx="4"/>

      {/* Header banner */}
      <rect x="12" y="44" width="536" height="70" fill={headerBg}/>
      <text x="40" y="72" fontSize="18" fontWeight="bold" fill="white" fontFamily="Arial">
        {isPhishing ? '⚠ PayPal' : isSuspicious ? '📋 HR Department' : mail.fromName}
      </text>
      <text x="40" y="94" fontSize="11" fill={accentColor} fontFamily="Arial">
        {mail.from}
      </text>

      {/* Subject line */}
      <rect x="12" y="114" width="536" height="26" fill="#f3f4f6"/>
      <text x="28" y="131" fontSize="13" fontWeight="bold" fill="#111827" fontFamily="Arial">
        {mail.subject}
      </text>

      {/* Body text lines */}
      {[
        'Dear Customer,',
        '',
        mail.preview,
        '',
        isPhishing ? 'Your account has been restricted. You must verify immediately.' : 'Please review the following information carefully.',
        '',
        isPhishing ? 'Click the link below to restore your account access:' : 'Best regards,',
      ].map((line, i) => line ? (
        <text key={i} x="28" y={165 + i * 18} fontSize="11" fill="#374151" fontFamily="Arial">
          {line.length > 60 ? line.slice(0, 60) + '…' : line}
        </text>
      ) : null)}

      {/* CTA Button - phishing style */}
      {isPhishing && (
        <>
          <rect x="28" y="298" width="180" height="34" fill="#1a56db" rx="4"/>
          <text x="118" y="320" textAnchor="middle" fontSize="12" fill="white" fontFamily="Arial" fontWeight="bold">
            Verify My Account →
          </text>
        </>
      )}

      {/* Suspicious link */}
      {isPhishing && (
        <text x="28" y="350" fontSize="9" fill="#1a56db" fontFamily="monospace" textDecoration="underline">
          {mail.links[0]?.url}
        </text>
      )}

      {/* Footer */}
      <rect x="12" y="398" width="536" height="30" fill="#f9fafb"/>
      <text x="28" y="417" fontSize="9" fill="#9ca3af" fontFamily="Arial">
        {isPhishing ? 'Copyright © PayPal, Inc. All rights reserved | Unsubscribe' : `© ${new Date().getFullYear()} ${mail.fromName}`}
      </text>

      {/* Threat overlay for phishing */}
      {isPhishing && (
        <>
          <rect x="12" y="44" width="536" height="384" fill="rgba(239,68,68,0.06)" rx="4"/>
          {/* Dashed box tightly wrapping the CTA button: button is x=28 y=298 w=180 h=34, box adds 5px padding */}
          <rect x="23" y="293" width="190" height="44" fill="rgba(239,68,68,0.12)" rx="6" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="5,3"/>
          {/* Threat label above the box */}
          <rect x="23" y="278" width="82" height="14" fill="#ef4444" rx="3"/>
          <text x="27" y="289" fontSize="8" fill="white" fontFamily="monospace" fontWeight="bold">⚠ PHISHING LINK</text>
        </>
      )}
    </svg>
  );
}

export default function MailScreenshot({ mail }) {
  const [zoom, setZoom] = useState(100);

  return (
    <div style={{
      background: 'var(--bg-base)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      border: '1px solid var(--border)',
    }}>
      {/* Toolbar */}
      <div style={{
        padding: '8px 12px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--bg-surface)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Eye size={12} color="var(--txt-muted)" />
          <span style={{ fontSize: 11, color: 'var(--txt-secondary)', fontFamily: 'var(--font-mono)' }}>
            Pixel Screenshot
          </span>
          <span style={{
            fontSize: 9,
            padding: '2px 6px',
            background: 'var(--teal-dim)',
            color: 'var(--teal)',
            borderRadius: 99,
            fontFamily: 'var(--font-mono)',
            border: '1px solid var(--teal)30',
          }}>
            HTML RENDERED
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 10, color: 'var(--txt-muted)', fontFamily: 'var(--font-mono)' }}>{zoom}%</span>
          <button onClick={() => setZoom(z => Math.max(50, z - 10))} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--txt-secondary)' }}>
            <ZoomOut size={11} />
          </button>
          <button onClick={() => setZoom(z => Math.min(150, z + 10))} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--txt-secondary)' }}>
            <ZoomIn size={11} />
          </button>
          <button style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--txt-secondary)' }}>
            <ExternalLink size={11} />
          </button>
        </div>
      </div>

      {/* Screenshot area */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: 16,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        background: 'repeating-linear-gradient(45deg, var(--bg-base) 0, var(--bg-base) 10px, #0c1020 10px, #0c1020 20px)',
      }}>
        <div style={{
          width: `${zoom}%`,
          maxWidth: 600,
          minWidth: 300,
          borderRadius: 8,
          overflow: 'hidden',
          boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
          transition: 'width 0.2s',
        }}>
          <MockEmailSVG mail={mail} />
        </div>
      </div>

      {/* Link overlay strip */}
      {mail.links?.length > 0 && (
        <div style={{
          borderTop: '1px solid var(--border)',
          padding: '6px 12px',
          background: 'var(--bg-surface)',
          display: 'flex',
          gap: 6,
          flexWrap: 'wrap',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 10, color: 'var(--txt-muted)', fontFamily: 'var(--font-mono)', alignSelf: 'center' }}>EXTRACTED LINKS:</span>
          {mail.links.map((link, i) => (
            <span key={i} style={{
              fontSize: 9,
              padding: '2px 7px',
              borderRadius: 99,
              fontFamily: 'var(--font-mono)',
              background: link.safe ? 'var(--green-dim)' : 'var(--red-dim)',
              color: link.safe ? 'var(--green)' : 'var(--red)',
              border: `1px solid ${link.safe ? 'var(--green)' : 'var(--red)'}30`,
              maxWidth: 200,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {link.safe ? '✓' : '✗'} {link.url}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
