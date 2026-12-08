import React from 'react';

const SPEAKER_BADGE = {
  Alex: { dot: '#14B8A6', label: 'ALEX' },
  Claire: { dot: '#A855F7', label: 'CLAIRE · CPA' },
  Max: { dot: '#F97316', label: 'MAX' },
  Narrator: { dot: '#38BDF8', label: 'BRIEF' },
};

/**
 * Sleek Editorial Finance Overlay inside YouTube Shorts / Reels 9:16 Safe Zone.
 * - Keeps >82% of the frame clear for expressive 3D characters & props.
 * - Captions default to OFF (`captionMode="off"`); optional `"minimal"` renders a tiny unobtrusive line.
 */
export function FinanceHudOverlay({
  aspect = '9:16',
  headline = '',
  subheadline = '',
  callout = null,
  activeLine = null,
  captionMode = 'off',
}) {
  const isPortrait = aspect !== '16:9';
  const badge = activeLine ? SPEAKER_BADGE[activeLine.speaker] || SPEAKER_BADGE.Narrator : null;

  const toneColors = {
    emerald: { accent: '#34D399', bg: 'rgba(6, 58, 45, 0.78)', border: 'rgba(52, 211, 153, 0.55)' },
    coral: { accent: '#FB7185', bg: 'rgba(110, 18, 46, 0.78)', border: 'rgba(251, 113, 133, 0.55)' },
    gold: { accent: '#FBBF24', bg: 'rgba(98, 45, 12, 0.78)', border: 'rgba(251, 191, 36, 0.55)' },
  };
  const calloutStyle = callout ? toneColors[callout.tone] || toneColors.emerald : null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background:
          'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(5,9,16,0.34) 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingTop: isPortrait ? '8.5%' : '3.5%',
        paddingBottom: isPortrait ? '15%' : '4.5%',
        paddingLeft: isPortrait ? '6%' : '6%',
        paddingRight: isPortrait ? '8%' : '6%',
      }}
    >
      {/* TOP SAFE ZONE: Compact High-Contrast Editorial Header + Metric Pill */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: isPortrait ? 12 : 8 }}>
        {headline && (
          <div
            style={{
              background: 'rgba(9, 14, 26, 0.76)',
              border: '1.5px solid rgba(255, 255, 255, 0.18)',
              borderRadius: 16,
              padding: isPortrait ? '12px 24px' : '8px 18px',
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.42)',
              textAlign: 'center',
              maxWidth: '90%',
            }}
          >
            <div
              style={{
                color: '#F8FAFC',
                fontWeight: 900,
                fontSize: isPortrait ? 31 : 24,
                lineHeight: 1.15,
                letterSpacing: '-0.015em',
                textTransform: 'uppercase',
                textShadow: '0 2px 8px rgba(0,0,0,0.45)',
              }}
            >
              {headline}
            </div>
            {subheadline && (
              <div
                style={{
                  color: '#34D399',
                  fontWeight: 700,
                  fontSize: isPortrait ? 18 : 14,
                  marginTop: 4,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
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
              display: 'inline-flex',
              alignItems: 'center',
              gap: isPortrait ? 14 : 10,
              background: calloutStyle.bg,
              border: `1.5px solid ${calloutStyle.border}`,
              borderRadius: 999,
              padding: isPortrait ? '8px 22px' : '6px 16px',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.38)',
            }}
          >
            <span
              style={{
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: isPortrait ? 30 : 22,
                letterSpacing: '-0.01em',
              }}
            >
              {callout.value}
            </span>
            {callout.label && (
              <span
                style={{
                  color: calloutStyle.accent,
                  fontWeight: 800,
                  fontSize: isPortrait ? 16 : 13,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {callout.label}
              </span>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM SAFE ZONE: Disabled by default; optional subtle tiny caption if captionMode === 'minimal' */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {captionMode === 'minimal' && activeLine && activeLine.text && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: 'rgba(9, 14, 26, 0.68)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: 12,
              padding: isPortrait ? '8px 16px' : '6px 14px',
              maxWidth: '86%',
              textAlign: 'center',
            }}
          >
            {badge && (
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: badge.dot,
                  flexShrink: 0,
                }}
              />
            )}
            <span
              style={{
                color: 'rgba(248, 250, 252, 0.94)',
                fontWeight: 600,
                fontSize: isPortrait ? 19 : 16,
                lineHeight: 1.28,
                textShadow: '0 1px 4px rgba(0,0,0,0.85)',
              }}
            >
              {activeLine.text}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
