import React from 'react';

const SPEAKER_BADGE = {
  Alex: { bg: '#0F766E', label: 'ALEX · FOUNDER' },
  Claire: { bg: '#7E22CE', label: 'CLAIRE · CPA' },
  Max: { bg: '#C2410C', label: 'MAX' },
  Narrator: { bg: '#1E293B', label: 'FINANCE BRIEF' },
};

/**
 * High-contrast 2D Overlay inside YouTube Shorts / Reels 9:16 Safe Zone.
 * Top 14% and Bottom 21% remain unobstructed for platform UI overlays.
 */
export function FinanceHudOverlay({
  aspect = '9:16',
  headline = '',
  subheadline = '',
  callout = null,
  activeLine = null,
}) {
  const isPortrait = aspect !== '16:9';
  const badge = activeLine ? SPEAKER_BADGE[activeLine.speaker] || SPEAKER_BADGE.Narrator : null;

  const toneColors = {
    emerald: { border: '#10B981', text: '#34D399', bg: 'rgba(6, 78, 59, 0.86)' },
    coral: { border: '#F43F5E', text: '#FB7185', bg: 'rgba(136, 19, 55, 0.86)' },
    gold: { border: '#F59E0B', text: '#FBBF24', bg: 'rgba(120, 53, 15, 0.86)' },
  };
  const calloutStyle = callout ? toneColors[callout.tone] || toneColors.emerald : null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingTop: isPortrait ? '10%' : '4%',
        paddingBottom: isPortrait ? '18%' : '6%',
        paddingLeft: isPortrait ? '5.5%' : '8%',
        paddingRight: isPortrait ? '9%' : '8%',
      }}
    >
      {/* TOP SAFE ZONE: Headline + Big Numeric Callout */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: isPortrait ? 18 : 12 }}>
        {headline && (
          <div
            style={{
              background: 'rgba(11, 17, 32, 0.88)',
              border: '3px solid rgba(52, 211, 153, 0.7)',
              borderRadius: 18,
              padding: isPortrait ? '16px 26px' : '10px 22px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.55)',
              textAlign: 'center',
              maxWidth: '94%',
            }}
          >
            <div
              style={{
                color: '#F8FAFC',
                fontWeight: 900,
                fontSize: isPortrait ? 40 : 30,
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                textTransform: 'uppercase',
              }}
            >
              {headline}
            </div>
            {subheadline && (
              <div
                style={{
                  color: '#34D399',
                  fontWeight: 800,
                  fontSize: isPortrait ? 24 : 18,
                  marginTop: 6,
                  letterSpacing: '0.04em',
                }}
              >
                {subheadline}
              </div>
            )}
          </div>
        )}

        {callout && (
          <div
            style={{
              background: calloutStyle.bg,
              border: `3px solid ${calloutStyle.border}`,
              borderRadius: 16,
              padding: isPortrait ? '12px 28px' : '8px 20px',
              boxShadow: '0 10px 26px rgba(0, 0, 0, 0.5)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: isPortrait ? 52 : 36,
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
              }}
            >
              {callout.value}
            </div>
            {callout.label && (
              <div
                style={{
                  color: calloutStyle.text,
                  fontWeight: 800,
                  fontSize: isPortrait ? 21 : 16,
                  marginTop: 4,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {callout.label}
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM SAFE ZONE: Sharp Dialogue Caption */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {activeLine && activeLine.text && (
          <div
            style={{
              background: 'rgba(11, 17, 32, 0.90)',
              border: '2px solid rgba(255, 255, 255, 0.16)',
              borderRadius: 20,
              padding: isPortrait ? '18px 28px' : '12px 24px',
              maxWidth: '94%',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.6)',
              textAlign: 'center',
            }}
          >
            {badge && (
              <div
                style={{
                  display: 'inline-block',
                  background: badge.bg,
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: isPortrait ? 18 : 14,
                  padding: '4px 14px',
                  borderRadius: 999,
                  marginBottom: 10,
                  letterSpacing: '0.08em',
                }}
              >
                {badge.label}
              </div>
            )}
            <div
              style={{
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: isPortrait ? 38 : 26,
                lineHeight: 1.24,
                textShadow: '0 2px 6px rgba(0,0,0,0.85)',
              }}
            >
              {activeLine.text}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
