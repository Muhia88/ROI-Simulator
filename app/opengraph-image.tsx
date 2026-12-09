import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';
export const alt = 'Infinira Legacy-to-Modern ROI Simulator';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#060913',
          backgroundImage:
            'radial-gradient(circle at 15% 10%, rgba(6, 182, 212, 0.18), transparent 45%), radial-gradient(circle at 85% 90%, rgba(99, 102, 241, 0.18), transparent 45%)',
          padding: '64px 72px',
          color: '#F8FAFC',
          fontFamily: 'sans-serif',
          border: '2px solid #1E293B',
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #06B6D4, #6366F1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                fontWeight: 800,
                color: '#060913',
              }}
            >
              I
            </div>
            <span
              style={{
                fontSize: '24px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#F8FAFC',
              }}
            >
              INFINIRA
            </span>
          </div>
          <span
            style={{
              fontSize: '18px',
              color: '#22D3EE',
              fontWeight: 600,
            }}
          >
            infinira.org/roi-simulator
          </span>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '940px' }}>
          <span
            style={{
              fontSize: '20px',
              color: '#94A3B8',
              fontWeight: 500,
            }}
          >
            The Infinite Era · System Modernization Calculator
          </span>
          <div
            style={{
              fontSize: '58px',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              color: '#F8FAFC',
            }}
          >
            Quantify Your 3-Year Cost of Legacy Operational Friction
          </div>
          <div
            style={{
              fontSize: '24px',
              lineHeight: 1.4,
              color: '#CBD5E1',
            }}
          >
            Model manual handoff waste, rework penalties, and tool bloat in 60 seconds—then export a 1-page boardroom business case.
          </div>
        </div>

        {/* Bottom Metric Preview Strip */}
        <div
          style={{
            display: 'flex',
            gap: '24px',
            borderTop: '1px solid #1E293B',
            paddingTop: '28px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#0B1120',
              border: '1px solid #1E293B',
              borderRadius: '12px',
              padding: '16px 24px',
              flex: 1,
            }}
          >
            <span style={{ fontSize: '15px', color: '#94A3B8' }}>Automation Impact</span>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#22D3EE', marginTop: '4px' }}>
              72% Waste Eliminated
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#0B1120',
              border: '1px solid #1E293B',
              borderRadius: '12px',
              padding: '16px 24px',
              flex: 1,
            }}
          >
            <span style={{ fontSize: '15px', color: '#94A3B8' }}>Multi-Currency Ready</span>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#34D399', marginTop: '4px' }}>
              USD · EUR · GBP · KES
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#0B1120',
              border: '1px solid #1E293B',
              borderRadius: '12px',
              padding: '16px 24px',
              flex: 1,
            }}
          >
            <span style={{ fontSize: '15px', color: '#94A3B8' }}>Board Deliverable</span>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#F8FAFC', marginTop: '4px' }}>
              1-Click PDF Business Case
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
