import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  staticFile,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  delayRender,
  continueRender,
} from 'remotion';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

const THEMES = {
  wake_shock: {
    bg: 'radial-gradient(ellipse at 50% 45%, #421c05 0%, #1a0a02 60%, #060301 100%)',
    accent: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.28)',
    beam: true,
  },
  city_ruler: {
    bg: 'radial-gradient(ellipse at 50% 40%, #0f2e38 0%, #06161c 60%, #02070a 100%)',
    accent: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.25)',
    grid: true,
  },
  smuggler_start: {
    bg: 'radial-gradient(ellipse at 50% 45%, #33200a 0%, #170d04 60%, #050301 100%)',
    accent: '#d97706',
    glow: 'rgba(217, 119, 6, 0.25)',
  },
  airplane_network: {
    bg: 'radial-gradient(ellipse at 50% 40%, #122b45 0%, #081624 60%, #02070c 100%)',
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.28)',
    radar: true,
  },
  cash_counter: {
    bg: 'radial-gradient(ellipse at 50% 45%, #084c22 0%, #032410 60%, #010d06 100%)',
    accent: '#22c55e',
    glow: 'rgba(34, 197, 94, 0.32)',
    beam: true,
  },
  money_mountains: {
    bg: 'radial-gradient(ellipse at 50% 45%, #0a5437 0%, #04271a 60%, #010e0a 100%)',
    accent: '#10b981',
    glow: 'rgba(16, 185, 129, 0.28)',
  },
  rubber_bands: {
    bg: 'radial-gradient(ellipse at 50% 40%, #422909 0%, #1c1103 60%, #080501 100%)',
    accent: '#eab308',
    glow: 'rgba(234, 179, 8, 0.26)',
  },
  hacienda_palace: {
    bg: 'radial-gradient(ellipse at 50% 40%, #522208 0%, #240e03 60%, #0a0401 100%)',
    accent: '#f97316',
    glow: 'rgba(249, 115, 22, 0.28)',
    beam: true,
  },
  exotic_zoo: {
    bg: 'radial-gradient(ellipse at 50% 45%, #204014 0%, #0d1e09 60%, #040a02 100%)',
    accent: '#84cc16',
    glow: 'rgba(132, 204, 22, 0.26)',
  },
  national_debt: {
    bg: 'radial-gradient(ellipse at 50% 40%, #4a1313 0%, #210808 60%, #0a0202 100%)',
    accent: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.28)',
  },
  blood_war: {
    bg: 'radial-gradient(ellipse at 50% 45%, #570e0e 0%, #2b0606 60%, #0d0101 100%)',
    accent: '#dc2626',
    glow: 'rgba(220, 38, 38, 0.35)',
    beam: true,
  },
  paranoia_prison: {
    bg: 'radial-gradient(ellipse at 50% 40%, #223046 0%, #101a2c 60%, #030712 100%)',
    accent: '#94a3b8',
    glow: 'rgba(148, 163, 184, 0.25)',
    beam: true,
  },
  police_chase: {
    bg: 'radial-gradient(ellipse at 50% 45%, #1d2342 0%, #0e1224 60%, #04050c 100%)',
    accent: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.35)',
    police: true,
  },
  rooftop_fall: {
    bg: 'radial-gradient(ellipse at 50% 40%, #352a42 0%, #181220 60%, #08050c 100%)',
    accent: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.25)',
  },
  final_justice: {
    bg: 'radial-gradient(ellipse at 50% 40%, #452b05 0%, #201402 60%, #090500 100%)',
    accent: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.32)',
    beam: true,
  },
};

const TopProgressBar = ({totalFrames}) => {
  const f = useCurrentFrame();
  const progress = interpolate(f, [0, totalFrames], [0, 100], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: 6,
        background: 'rgba(0, 0, 0, 0.5)',
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: `${progress}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #d97706, #fbbf24, #ef4444)',
          boxShadow: '0 0 12px rgba(251, 191, 36, 0.85)',
        }}
      />
    </div>
  );
};

const KhaamBackground = ({sc, index}) => {
  const f = useCurrentFrame();
  const totalFrames = Math.max(1, sc.frames || 90);
  const theme = THEMES[sc.type] || THEMES.wake_shock;

  const scale = interpolate(f, [0, totalFrames], [1.02, 1.14], clamp);
  const panX = interpolate(f, [0, totalFrames], [index % 2 === 0 ? -24 : 24, index % 2 === 0 ? 24 : -24], clamp);
  const panY = interpolate(f, [0, totalFrames], [-10, 10], clamp);

  const beamAngle = interpolate(f, [0, totalFrames], [-32, 32], clamp);
  const pulse = Math.sin(f / 8) * 0.12 + 1.0;
  const isPolice = theme.police;
  const policeFlash = Math.floor(f / 5) % 2 === 0;

  const particles = Array.from({length: 16}).map((_, i) => {
    const x = (i * 63 + 17) % 100;
    const speed = 0.35 + (i % 4) * 0.22;
    const y = (110 - ((f * speed + i * 27) % 130));
    const size = 3 + (i % 3) * 2.5;
    const op = 0.25 + (Math.sin(f / 9 + i) + 1) * 0.28;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: `${y}%`,
          width: size,
          height: size,
          borderRadius: '50%',
          backgroundColor: theme.accent,
          opacity: op,
          filter: `blur(${size > 4 ? 2 : 0}px)`,
          boxShadow: `0 0 10px ${theme.accent}`,
          pointerEvents: 'none',
        }}
      />
    );
  });

  return (
    <AbsoluteFill style={{background: '#040507', overflow: 'hidden'}}>
      {/* 1. الخلفية اللونية المتدرجة ذات العمق السينمائي */}
      <AbsoluteFill style={{background: theme.bg}} />

      {/* 2. صورة المشهد الحية المدمجة بالحركة المستمرة Ken Burns */}
      {sc.media && (
        <AbsoluteFill
          style={{
            transform: `scale(${scale * 1.05}) translate(${panX * 0.7}px, ${panY * 0.7}px)`,
            opacity: 0.38,
            filter: 'contrast(125%) brightness(60%) saturate(130%)',
            mixBlendMode: 'luminosity',
          }}
        >
          <Img
            src={staticFile(sc.media)}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </AbsoluteFill>
      )}

      {/* 3. كشافات ضوئية متحركة في الخلفية (Sweeping Searchlights) */}
      {theme.beam && (
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '50%',
            width: '40%',
            height: '140%',
            background: `conic-gradient(from 180deg at 50% 0%, transparent 40%, ${theme.glow} 50%, transparent 60%)`,
            transform: `translateX(-50%) rotate(${beamAngle}deg)`,
            transformOrigin: 'top center',
            filter: 'blur(35px)',
            opacity: 0.75,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* 4. إضاءة طوارئ شرطية للمطاردات */}
      {isPolice && (
        <AbsoluteFill
          style={{
            background: policeFlash
              ? 'radial-gradient(circle at 25% 30%, rgba(220, 38, 38, 0.32), transparent 70%)'
              : 'radial-gradient(circle at 75% 30%, rgba(37, 99, 235, 0.32), transparent 70%)',
            transition: 'background 0.08s ease',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* 5. نواة الضوء المتنفسة خلف العناصر المركزية */}
      <div
        style={{
          position: 'absolute',
          top: '38%',
          left: '50%',
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
          transform: `translate(-50%, -50%) scale(${pulse})`,
          filter: 'blur(45px)',
          pointerEvents: 'none',
        }}
      />

      {/* 6. شبكة وثائقية حركية Tech Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -40,
          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px)`,
          backgroundSize: '46px 46px',
          transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
          pointerEvents: 'none',
        }}
      />

      {/* 7. ذرات البوكيه والغبار المتحرك */}
      {particles}

      {/* 8. تدرج سينمائي أسود للحواف Vignette يضمن وضوح النصوص 100% */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at center, transparent 35%, rgba(0, 0, 0, 0.82) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

const MotionGraphicScene = ({sc, tall}) => {
  const f = useCurrentFrame();
  const type = sc.type || 'wake_shock';
  const totalFrames = Math.max(1, sc.frames || 90);
  const scale = interpolate(f, [0, totalFrames], [1.0, 1.07], clamp);
  const pulse = Math.sin(f / 7) * 0.05 + 1.0;
  const spin = (f * 1.8) % 360;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${scale})`,
        paddingBottom: tall ? '18%' : '6%',
        pointerEvents: 'none',
      }}
    >
      {type === 'wake_shock' && (
        <div style={{position: 'relative', textAlign: 'center'}}>
          <div
            style={{
              width: tall ? 280 : 220,
              height: tall ? 280 : 220,
              borderRadius: '50%',
              border: '6px dashed #eab308',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `rotate(${spin}deg)`,
              boxShadow: '0 0 60px rgba(234, 179, 8, 0.35)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${pulse})`,
            }}
          >
            <span style={{fontSize: tall ? 80 : 60}}>👁️</span>
            <span style={{fontSize: tall ? 28 : 22, fontWeight: 900, color: '#fef08a', marginTop: 12}}>
              اسْتَيْقَاظٌ صَادِمٌ
            </span>
          </div>
        </div>
      )}

      {type === 'city_ruler' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
          <svg width={tall ? '400' : '340'} height="180" viewBox="0 0 360 180" fill="none">
            <path d="M20 160 L60 80 L90 160 L140 50 L180 160 L240 70 L280 160 L340 90 L340 160 Z" fill="#1e293b" stroke="#d97706" strokeWidth="3.5" />
            <circle cx="140" cy="45" r="9" fill="#ef4444" />
            <circle cx="240" cy="65" r="7" fill="#f59e0b" />
          </svg>
          <div style={{background: 'rgba(30, 27, 24, 0.95)', border: '2px solid #d97706', padding: '12px 32px', borderRadius: 16, boxShadow: '0 12px 35px rgba(0,0,0,0.85)'}}>
            <span style={{fontSize: tall ? 30 : 24, fontWeight: 900, color: '#fbbf24'}}>مَدِينَةُ مِيدِيلِين — كُولُومْبِيَا</span>
          </div>
        </div>
      )}

      {type === 'smuggler_start' && (
        <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
          <div style={{display: 'flex', gap: 24, justifyContent: 'center'}}>
            <div style={{background: '#292524', border: '3px solid #78716c', padding: '24px 34px', borderRadius: 20}}>
              <span style={{fontSize: 54}}>📦</span>
              <div style={{fontSize: tall ? 22 : 19, fontWeight: 900, color: '#d6d3d1', marginTop: 10}}>شِحْنَاتٌ بَسِيطَةٌ</div>
            </div>
            <div style={{background: '#292524', border: '3px solid #eab308', padding: '24px 34px', borderRadius: 20}}>
              <span style={{fontSize: 54}}>📈</span>
              <div style={{fontSize: tall ? 22 : 19, fontWeight: 900, color: '#fde047', marginTop: 10}}>تَصَاعُدٌ جُنُونِيٌّ</div>
            </div>
          </div>
        </div>
      )}

      {type === 'airplane_network' && (
        <div style={{position: 'relative', width: tall ? 440 : 380, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width="100%" height="260" viewBox="0 0 440 260" fill="none">
            <path d="M40 200 Q 220 30 400 120" stroke="#fbbf24" strokeWidth="4" strokeDasharray="10 10" />
            <circle cx="40" cy="200" r="9" fill="#22c55e" />
            <circle cx="400" cy="120" r="9" fill="#ef4444" />
          </svg>
          <div
            style={{
              position: 'absolute',
              top: interpolate(f, [0, totalFrames], [160, 80], clamp),
              left: interpolate(f, [0, totalFrames], [60, 340], clamp),
              fontSize: tall ? 44 : 36,
              transform: 'rotate(-15deg)',
              filter: 'drop-shadow(0 0 14px #fbbf24)',
            }}
          >
            ✈️
          </div>
          <div style={{position: 'absolute', bottom: 10, background: '#1c1917', border: '2px solid #fbbf24', padding: '8px 24px', borderRadius: 14}}>
            <span style={{fontSize: tall ? 24 : 19, fontWeight: 900, color: '#fef08a'}}>مَسَارُ الرِّحْلَاتِ السِّرِّيَّةِ</span>
          </div>
        </div>
      )}

      {type === 'cash_counter' && (() => {
        const val = Math.floor(interpolate(f, [0, totalFrames * 0.85], [1000000, 60000000], clamp));
        const formatted = val.toLocaleString('en-US');
        return (
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: tall ? 28 : 22, fontWeight: 900, color: '#86efac', marginBottom: 12}}>الدَّخْلُ الْيَوْمِيُّ الْهَائِلُ</div>
            <div
              style={{
                fontSize: tall ? 66 : 52,
                fontWeight: 900,
                color: '#22c55e',
                fontFamily: 'monospace',
                background: '#052e16',
                padding: tall ? '18px 40px' : '14px 32px',
                borderRadius: 24,
                border: '4px solid #16a34a',
                boxShadow: '0 0 60px rgba(34, 197, 94, 0.45)',
                transform: `scale(${pulse})`,
              }}
            >
              ${formatted}
            </div>
            <div style={{fontSize: tall ? 22 : 18, color: '#cbd5e1', marginTop: 14, fontWeight: 700}}>كُلَّ صَبَاحٍ دُونَ تَوَقُّفٍ!</div>
          </div>
        );
      })()}

      {type === 'money_mountains' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <div style={{display: 'flex', gap: 16, alignItems: 'flex-end'}}>
            <div style={{width: tall ? 80 : 65, height: tall ? 130 : 100, background: '#15803d', borderRadius: '14px 14px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36}}>💵</div>
            <div style={{width: tall ? 105 : 85, height: tall ? 200 : 160, background: '#16a34a', borderRadius: '16px 16px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, transform: `scale(${pulse})`}}>💵</div>
            <div style={{width: tall ? 85 : 70, height: tall ? 150 : 120, background: '#15803d', borderRadius: '14px 14px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38}}>💵</div>
          </div>
          <div style={{background: '#1c1917', border: '2px solid #22c55e', padding: '10px 28px', borderRadius: 14}}>
            <span style={{fontSize: tall ? 24 : 20, fontWeight: 900, color: '#4ade80'}}>أَمْوَالٌ مَدْفُونَةٌ تَحْتَ الْأَرْضِ</span>
          </div>
        </div>
      )}

      {type === 'rubber_bands' && (
        <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
          <div style={{width: tall ? 240 : 200, height: tall ? 240 : 200, margin: '0 auto', border: '12px solid #eab308', borderRadius: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#292524', boxShadow: '0 14px 45px rgba(234, 179, 8, 0.35)'}}>
            <span style={{fontSize: tall ? 60 : 48}}>📦</span>
            <span style={{fontSize: tall ? 28 : 22, fontWeight: 900, color: '#fef08a', marginTop: 10}}>أَرْبِطَةُ النُّقُودِ</span>
          </div>
          <div style={{marginTop: 18, fontSize: tall ? 24 : 20, fontWeight: 900, color: '#fde047'}}>
            آلَافُ الدُّولَارَاتِ شَهْرِيّاً لِحَزْمِ الْأَوْرَاقِ
          </div>
        </div>
      )}

      {type === 'hacienda_palace' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <div style={{position: 'relative', width: tall ? 380 : 320, height: 190, border: '6px solid #d97706', borderBottom: 'none', borderRadius: '40px 40px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 16, background: '#1c1917'}}>
            <div style={{fontSize: 54, transform: 'scale(1.2)'}}>🛩️</div>
            <div style={{fontSize: tall ? 24 : 19, fontWeight: 900, color: '#fde047', marginTop: 14}}>بَوَّابَةُ هَاسِيِنْدَا نَابُولِيس</div>
          </div>
          <div style={{background: '#78350f', border: '2px solid #f59e0b', padding: '8px 32px', borderRadius: 14}}>
            <span style={{fontSize: tall ? 24 : 20, fontWeight: 900, color: '#fef3c7'}}>قَصْرُ الْإِمْبِرَاطُورِيَّةِ الْأُسْطُورِيُّ</span>
          </div>
        </div>
      )}

      {type === 'exotic_zoo' && (
        <div style={{display: 'flex', gap: 26, justifyContent: 'center', transform: `scale(${pulse})`}}>
          <div style={{background: '#1c1917', border: '3px solid #84cc16', padding: tall ? '24px 34px' : '18px 26px', borderRadius: 22, textAlign: 'center'}}>
            <div style={{fontSize: tall ? 64 : 50}}>🦛</div>
            <div style={{fontSize: tall ? 22 : 18, fontWeight: 900, color: '#bef264', marginTop: 8}}>فَرَسُ النَّهْرِ</div>
          </div>
          <div style={{background: '#1c1917', border: '3px solid #eab308', padding: tall ? '24px 34px' : '18px 26px', borderRadius: 22, textAlign: 'center'}}>
            <div style={{fontSize: tall ? 64 : 50}}>🐘</div>
            <div style={{fontSize: tall ? 22 : 18, fontWeight: 900, color: '#fde047', marginTop: 8}}>فِيَلَةٌ نَادِرَةٌ</div>
          </div>
        </div>
      )}

      {type === 'national_debt' && (
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: tall ? 80 : 64, marginBottom: 12}}>⚖️</div>
          <div style={{background: '#7f1d1d', border: '3px solid #ef4444', padding: tall ? '16px 38px' : '12px 30px', borderRadius: 20, transform: `scale(${pulse})`}}>
            <span style={{fontSize: tall ? 30 : 24, fontWeight: 900, color: '#fecaca'}}>عَرْضُ تَسْدِيدِ دُيُونِ الدَّوْلَةِ الْوَطَنِيَّةِ</span>
          </div>
          <div style={{fontSize: tall ? 22 : 18, color: '#f87171', marginTop: 12, fontWeight: 700}}>تَحَدٍّ مُبَاشِرٌ لِأَقْوَى حُكُومَاتِ الْعَالَمِ</div>
        </div>
      )}

      {type === 'blood_war' && (
        <div style={{position: 'relative', textAlign: 'center'}}>
          <div style={{width: tall ? 220 : 180, height: tall ? 220 : 180, borderRadius: '50%', background: 'rgba(220, 38, 38, 0.25)', border: '4px solid #dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', transform: `scale(${pulse})`}}>
            <span style={{fontSize: tall ? 80 : 64}}>⚠️</span>
          </div>
          <div style={{marginTop: 18, fontSize: tall ? 32 : 26, fontWeight: 900, color: '#ef4444'}}>
            حَرْبٌ شَامِلَةٌ وَانْفِجَارُ الصِّرَاعِ
          </div>
        </div>
      )}

      {type === 'paranoia_prison' && (
        <div style={{position: 'relative', width: tall ? 360 : 300, height: 230, border: '8px solid #475569', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a'}}>
          <div style={{position: 'absolute', inset: '10px 0', display: 'flex', justifyContent: 'space-evenly'}}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{width: 6, height: '100%', background: '#64748b'}} />
            ))}
          </div>
          <div style={{zIndex: 2, background: 'rgba(0,0,0,0.85)', padding: '12px 28px', borderRadius: 14, border: '2px solid #94a3b8'}}>
            <span style={{fontSize: tall ? 26 : 22, fontWeight: 900, color: '#f8fafc'}}>سِجْنُ الْخَوْفِ الدَّائِمِ</span>
          </div>
        </div>
      )}

      {type === 'police_chase' && (() => {
        const flash = Math.floor(f / 4) % 2 === 0;
        return (
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
            <div style={{display: 'flex', gap: 32}}>
              <div style={{width: tall ? 120 : 100, height: tall ? 120 : 100, borderRadius: '50%', background: flash ? '#dc2626' : '#450a0a', boxShadow: flash ? '0 0 60px #dc2626' : 'none', border: '4px solid #ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: tall ? 50 : 40}}>
                🚨
              </div>
              <div style={{width: tall ? 120 : 100, height: tall ? 120 : 100, borderRadius: '50%', background: !flash ? '#2563eb' : '#172554', boxShadow: !flash ? '0 0 60px #2563eb' : 'none', border: '4px solid #3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: tall ? 50 : 40}}>
                🚔
              </div>
            </div>
            <div style={{background: '#1e293b', border: '2px solid #ef4444', padding: '12px 36px', borderRadius: 18}}>
              <span style={{fontSize: tall ? 28 : 23, fontWeight: 900, color: '#fca5a5'}}>حِصَارُ قُوَّاتِ التَّدَخُّلِ السَّرِيعِ</span>
            </div>
          </div>
        );
      })()}

      {type === 'rooftop_fall' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <svg width={tall ? '400' : '340'} height="160" viewBox="0 0 360 160" fill="none">
            <path d="M10 140 L100 60 L180 140 L260 70 L350 140 Z" fill="#334155" stroke="#64748b" strokeWidth="4" />
            <circle cx="260" cy="65" r="11" fill="#ef4444" />
          </svg>
          <div style={{background: '#1c1917', border: '2px solid #ef4444', padding: '10px 32px', borderRadius: 16, transform: `scale(${pulse})`}}>
            <span style={{fontSize: tall ? 26 : 22, fontWeight: 900, color: '#f87171'}}>النِّهَايَةُ عَلَى أَسْطُحِ مِيدِيلِين</span>
          </div>
        </div>
      )}

      {type === 'final_justice' && (
        <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
          <svg width={tall ? '240' : '200'} height={tall ? '240' : '200'} viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" style={{filter: 'drop-shadow(0 0 45px #eab308)'}}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#451a03" />
            <path d="m9 12 2 2 4-4" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div style={{marginTop: 18, fontSize: tall ? 36 : 28, fontWeight: 900, color: '#fef08a'}}>
            الْعَدَالَةُ دَائِماً هِيَ الْكَلِمَةُ الْأَخِيرَةُ
          </div>
        </div>
      )}
    </div>
  );
};

const CenterImpactBadge = ({word, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!word) return null;

  const pop = spring({frame: f, fps, config: {damping: 10, mass: 0.5, stiffness: 220}});
  const opacity = interpolate(f, [0, 8, 38, 48], [0, 1, 1, 0], clamp);
  if (opacity <= 0.01) return null;

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? '22%' : '18%',
        left: '50%',
        transform: `translate(-50%, -50%) scale(${pop})`,
        opacity,
        zIndex: 40,
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          fontFamily: 'Cairo, sans-serif',
          fontSize: tall ? 44 : 36,
          fontWeight: 900,
          color: '#fbbf24',
          background: 'rgba(12, 10, 8, 0.94)',
          padding: '8px 28px',
          borderRadius: '16px',
          border: '2px solid #fbbf24',
          boxShadow: '0 8px 35px rgba(0,0,0,0.95)',
        }}
      >
        {word}
      </span>
    </div>
  );
};

const ChannelCharacter = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const floatY = Math.sin(f / 12) * 5;
  const width = tall ? 340 : 260;

  return (
    <div
      style={{
        position: 'absolute',
        left: tall ? 15 : 40,
        bottom: tall ? 360 : 35,
        width,
        transform: `translateY(${(1 - enter) * 120 + floatY}px) scale(${enter})`,
        transformOrigin: 'bottom left',
        zIndex: 42,
        filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.95))',
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile(pose || 'character.png')}
        style={{width: '100%', height: 'auto', display: 'block'}}
      />
    </div>
  );
};

const SceneHeader = ({title, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12, stiffness: 180}});
  if (!title) return null;

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? 50 : 25,
        right: tall ? 25 : 35,
        transform: `scale(${pop})`,
        transformOrigin: 'top right',
        background: 'rgba(255, 255, 255, 0.96)',
        borderRadius: '14px',
        padding: tall ? '10px 24px' : '6px 18px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.65)',
        zIndex: 44,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span style={{fontSize: tall ? 22 : 18}}>🎬</span>
      <span style={{fontSize: tall ? 26 : 21, fontWeight: 900, color: '#1c1917', fontFamily: 'Cairo, sans-serif'}}>
        {title}
      </span>
    </div>
  );
};

const WordLitCaption = ({words, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const currentTime = f / fps;

  if (!words || words.length === 0) return null;

  const wordsPerLine = tall ? 6 : 9;
  
  let activeIndex = -1;
  for (let i = 0; i < words.length; i++) {
    if (currentTime >= words[i].s && currentTime <= (words[i].e + 0.08)) {
      activeIndex = i;
      break;
    }
  }
  if (activeIndex === -1) {
    for (let i = words.length - 1; i >= 0; i--) {
      if (currentTime > words[i].e) {
        activeIndex = i;
        break;
      }
    }
    if (activeIndex === -1 && words.length > 0) {
      activeIndex = 0;
    }
  }

  const chunkStart = Math.floor(Math.max(0, activeIndex) / wordsPerLine) * wordsPerLine;
  const currentChunk = words.slice(chunkStart, chunkStart + wordsPerLine);

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        bottom: tall ? 180 : 50,
        left: tall ? 25 : 320,
        right: tall ? 25 : 40,
        zIndex: 45,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(10, 8, 6, 0.85)',
          backdropFilter: 'blur(10px)',
          border: '1.5px solid rgba(255, 255, 255, 0.16)',
          borderRadius: tall ? 24 : 18,
          padding: tall ? '18px 24px' : '12px 28px',
          boxShadow: '0 12px 35px rgba(0,0,0,0.92)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: tall ? '10px 14px' : '8px 14px',
          fontFamily: 'Cairo, sans-serif',
          fontFeatureSettings: '"liga" 1, "calt" 1',
        }}
      >
        {currentChunk.map((w, idx) => {
          const realIdx = chunkStart + idx;
          const isCurrent = currentTime >= w.s && currentTime <= (w.e + 0.08);
          const isPast = currentTime > (w.e + 0.08);

          let color = 'rgba(255, 255, 255, 0.45)';
          let scale = 1.0;
          let textShadow = '0 2px 6px rgba(0,0,0,0.9)';

          if (isCurrent) {
            color = '#ffb703';
            scale = 1.18;
            textShadow = '0 0 18px rgba(255, 183, 3, 0.95), 0 2px 8px rgba(0,0,0,0.95)';
          } else if (isPast) {
            color = '#ffffff';
          }

          return (
            <span
              key={realIdx}
              style={{
                color,
                fontSize: tall ? 44 : 36,
                fontWeight: 900,
                transform: `scale(${scale})`,
                transition: 'transform 0.05s ease, color 0.05s ease',
                display: 'inline-block',
                textShadow,
                letterSpacing: '0.3px',
                lineHeight: 1.35,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Video = ({data, scenes, tall: isTallProp}) => {
  const {width, height, durationInFrames} = useVideoConfig();
  const tall = isTallProp !== undefined ? isTallProp : height > width;
  const [handle] = useState(() => delayRender('fonts'));

  useEffect(() => {
    Promise.all(['700', '900'].map((w) => document.fonts.load(`${w} 40px Cairo`, 'عربي')))
      .then(() => continueRender(handle));
  }, [handle]);

  let from = 0;
  const poses = ['character.png', 'char_point.png', 'char_shock.png', 'char_explain.png'];

  return (
    <AbsoluteFill style={{background: '#040608', fontFamily: 'Cairo, sans-serif'}}>
      <TopProgressBar totalFrames={durationInFrames} />
      <Audio src={staticFile('music.mp3')} volume={0.08} loop />
      {scenes.map((sc, index) => {
        const offset = from;
        from += sc.frames;

        const showCharacter = sc.show_character !== undefined ? sc.show_character : index % 4 === 0;
        const pose = poses[index % poses.length];

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <KhaamBackground sc={sc} index={index} />
            <MotionGraphicScene sc={sc} tall={tall} />
            <SceneHeader title={sc.header} tall={tall} />
            <CenterImpactBadge word={sc.center_word} tall={tall} />
            {showCharacter && <ChannelCharacter pose={pose} tall={tall} />}
            <WordLitCaption words={sc.words || []} tall={tall} />
            {sc.sfx && <Audio src={staticFile(sc.sfx)} volume={0.8} />}
            {sc.audio && <Audio src={staticFile(sc.audio)} volume={1.0} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
