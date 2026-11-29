import { ImageResponse } from 'next/og';
import { siteConfig } from '@/site.config';

export const alt = `${siteConfig.name} — ${siteConfig.tagline} en ${siteConfig.location.neighborhood}, ${siteConfig.location.city}`;
export const size = { width: 1200, height: 630 };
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
          backgroundColor: '#F6F0E6',
          color: '#211C18',
          padding: '64px 72px',
          border: '16px solid #17130F',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            fontSize: 24,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#6B6157',
          }}
        >
          <span
            style={{
              width: 32,
              height: 40,
              borderTopLeftRadius: 999,
              borderTopRightRadius: 999,
              border: '3px solid #B08D57',
              backgroundColor: '#A8512F',
            }}
          />
          <span>
            {siteConfig.location.neighborhood} · {siteConfig.location.city}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 600,
              lineHeight: 1,
              color: '#211C18',
            }}
          >
            {siteConfig.name}
          </div>
          <div
            style={{
              fontSize: 34,
              color: '#A8512F',
              fontWeight: 500,
            }}
          >
            {siteConfig.tagline}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #B08D57',
            paddingTop: '24px',
            fontSize: 22,
            color: '#6B6157',
          }}
        >
          <span>Martes a domingo · Almuerzo y cena</span>
          <span style={{ color: '#211C18', fontWeight: 600 }}>
            {siteConfig.pricing.priceRangeLabel}
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}

