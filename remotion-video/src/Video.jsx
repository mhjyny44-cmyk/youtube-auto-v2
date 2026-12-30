import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';

const stripDiacritics = (txt) => (txt || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '');

export const TopProgressBar = ({totalFrames}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / (totalFrames || 1)));
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          width: `${progress * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #f59e0b, #ef4444)',
          borderRadius: '0 4px 4px 0',
          boxShadow: '0 0 14px rgba(245, 158, 11, 0.8)',
        }}
      />
    </div>
  );
};

/* محرك رسم الشخصية الكرتونية بتعابير الوجه وحبر الكرتون من Yalla-Story */
export const CartoonCharacter = ({
  expression = 'happy',
  pose = 'explain',
  costume = 'hoodie',
  frame = 0,
  size = 360,
}) => {
  const INK = '#2a1430';
  const bob = Math.sin(frame * 0.18) * 4;
  const blink = (frame % 75) > 71;
  const talk = Math.abs(Math.sin(frame * 0.45));

  // ألوان البشرة والتظليل الكرتوني
  const skinBase = '#efbd90';
  const skinShadow = '#d4966a';
  const skinHighlight = '#fbd9b4';

  return (
    <svg
      width={size}
      height={size * 1.35}
      viewBox="0 0 280 380"
      style={{
        filter: 'drop-shadow(0px 14px 20px rgba(0,0,0,0.45))',
        transform: `translateY(${bob}px)`,
        overflow: 'visible',
      }}
    >
      <defs>
        <radialGradient id="skinGrad" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor={skinHighlight} />
          <stop offset="65%" stopColor={skinBase} />
          <stop offset="100%" stopColor={skinShadow} />
        </radialGradient>
        <linearGradient id="hoodieGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="thobeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
      </defs>

      {/* تأثيرات التفكير أو الترقب من المهارة */}
      {expression === 'thinking' && (
        <g transform="translate(210, 30)">
          <circle cx="-20" cy="40" r="6" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="-10" cy="20" r="10" fill="#fff" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="15" cy="-5" rx="26" ry="20" fill="#fff" stroke={INK} strokeWidth="4" />
          <text x="15" y="3" fontSize="24" fontWeight="900" fill="#f59e0b" textAnchor="middle">؟</text>
        </g>
      )}

      {/* الجسم والملابس */}
      <g id="body">
        {costume === 'thobe' ? (
          /* ثوب عربي أنيق */
          <g>
            <path
              d="M 85 190 Q 70 230 55 350 L 225 350 Q 210 230 195 190 Z"
              fill="url(#thobeGrad)"
              stroke={INK}
              strokeWidth="6"
              strokeLinejoin="round"
            />
            {/* ياقة الثوب والأزرار */}
            <rect x="130" y="190" width="20" height="75" rx="4" fill="#f8fafc" stroke={INK} strokeWidth="3" />
            <circle cx="140" cy="205" r="2.5" fill="#64748b" />
            <circle cx="140" cy="225" r="2.5" fill="#64748b" />
            <circle cx="140" cy="245" r="2.5" fill="#64748b" />
          </g>
        ) : (
          /* هودي كرتوني عصري */
          <g>
            <path
              d="M 85 190 Q 75 220 70 340 L 210 340 Q 205 220 195 190 Z"
              fill="url(#hoodieGrad)"
              stroke={INK}
              strokeWidth="6"
              strokeLinejoin="round"
            />
            {/* جيب الكنغر وخيوط الهودي */}
            <path d="M 100 270 Q 140 280 180 270 L 175 320 L 105 320 Z" fill="#1d4ed8" stroke={INK} strokeWidth="4" />
            <path d="M 125 195 Q 120 220 125 240" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
            <path d="M 155 195 Q 160 220 155 240" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </g>

      {/* الأطراف والأيدي حسب الوضعية */}
      <g id="arms">
        {pose === 'point' ? (
          <g>
            {/* ذراع تشير لليسار أو اليمين */}
            <path d="M 75 200 Q 40 180 15 150" stroke={costume === 'thobe' ? '#e2e8f0' : '#1e3a8a'} strokeWidth="26" strokeLinecap="round" />
            <path d="M 75 200 Q 40 180 15 150" stroke={INK} strokeWidth="6" fill="none" />
            {/* الكف المشير */}
            <circle cx="10" cy="145" r="16" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
            <line x1="10" y1="145" x2="-14" y2="135" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            {/* اليد الأخرى مستريحة */}
            <path d="M 205 200 Q 225 240 220 280" stroke={costume === 'thobe' ? '#e2e8f0' : '#1e3a8a'} strokeWidth="24" strokeLinecap="round" />
            <circle cx="220" cy="285" r="14" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
          </g>
        ) : pose === 'shrug' ? (
          <g>
            <path d="M 75 205 Q 40 170 35 130" stroke={costume === 'thobe' ? '#e2e8f0' : '#1e3a8a'} strokeWidth="24" strokeLinecap="round" />
            <path d="M 205 205 Q 240 170 245 130" stroke={costume === 'thobe' ? '#e2e8f0' : '#1e3a8a'} strokeWidth="24" strokeLinecap="round" />
            <circle cx="35" cy="125" r="15" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
            <circle cx="245" cy="125" r="15" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
          </g>
        ) : pose === 'think' ? (
          <g>
            <path d="M 205 200 Q 230 180 190 145" stroke={costume === 'thobe' ? '#e2e8f0' : '#1e3a8a'} strokeWidth="24" strokeLinecap="round" />
            <circle cx="185" cy="140" r="16" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
            <path d="M 75 200 Q 60 240 70 280" stroke={costume === 'thobe' ? '#e2e8f0' : '#1e3a8a'} strokeWidth="24" strokeLinecap="round" />
            <circle cx="70" cy="285" r="14" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
          </g>
        ) : (
          /* الوضعية التوضيحية الافتراضية (explain) */
          <g>
            <path d="M 80 200 Q 45 220 40 190" stroke={costume === 'thobe' ? '#e2e8f0' : '#1e3a8a'} strokeWidth="24" strokeLinecap="round" />
            <circle cx="38" cy="185" r="15" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
            <path d="M 200 200 Q 235 220 240 190" stroke={costume === 'thobe' ? '#e2e8f0' : '#1e3a8a'} strokeWidth="24" strokeLinecap="round" />
            <circle cx="242" cy="185" r="15" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
          </g>
        )}
      </g>

      {/* الرقبة */}
      <rect x="126" y="165" width="28" height="30" rx="6" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />

      {/* الرأس الدائري الكرتوني */}
      <circle cx="140" cy="110" r="62" fill="url(#skinGrad)" stroke={INK} strokeWidth="6" />

      {/* الشعر الكرتوني العصري */}
      <path
        d="M 80 110 Q 75 55 125 45 Q 155 35 190 55 Q 205 75 202 110 Q 185 85 160 85 Q 130 85 110 95 Q 90 98 80 110 Z"
        fill="#1e1b4b"
        stroke={INK}
        strokeWidth="5"
      />

      {/* الأذنان */}
      <circle cx="78" cy="116" r="12" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />
      <circle cx="202" cy="116" r="12" fill="url(#skinGrad)" stroke={INK} strokeWidth="5" />

      {/* الحواجب التعبيرية الكرتونية */}
      <g id="eyebrows">
        {expression === 'angry' ? (
          <>
            <line x1="100" y1="85" x2="130" y2="96" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <line x1="180" y1="85" x2="150" y2="96" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          </>
        ) : expression === 'scared' || expression === 'sad' ? (
          <>
            <line x1="100" y1="94" x2="130" y2="84" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <line x1="180" y1="94" x2="150" y2="84" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          </>
        ) : expression === 'shocked' ? (
          <>
            <line x1="100" y1="78" x2="130" y2="78" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <line x1="180" y1="78" x2="150" y2="78" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          </>
        ) : expression === 'thinking' ? (
          <>
            <line x1="100" y1="88" x2="130" y2="88" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <line x1="150" y1="82" x2="180" y2="76" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          </>
        ) : (
          /* حواجب واثقة/مبتسمة */
          <>
            <path d="M 102 88 Q 116 80 130 88" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M 150 88 Q 164 80 178 88" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
          </>
        )}
      </g>

      {/* العيون وبؤبؤ العين مع الرمش الكرتوني */}
      <g id="eyes">
        {blink ? (
          <>
            <path d="M 104 112 Q 116 118 128 112" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M 152 112 Q 164 118 176 112" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
          </>
        ) : expression === 'shocked' ? (
          <>
            <circle cx="116" cy="112" r="14" fill="#ffffff" stroke={INK} strokeWidth="4" />
            <circle cx="164" cy="112" r="14" fill="#ffffff" stroke={INK} strokeWidth="4" />
            <circle cx="116" cy="112" r="6" fill="#0f172a" />
            <circle cx="164" cy="112" r="6" fill="#0f172a" />
            <circle cx="114" cy="109" r="2" fill="#ffffff" />
            <circle cx="162" cy="109" r="2" fill="#ffffff" />
          </>
        ) : (
          <>
            {/* عيون كرتونية حية مع بريق النور */}
            <ellipse cx="116" cy="112" rx="11" ry="13" fill="#ffffff" stroke={INK} strokeWidth="4" />
            <ellipse cx="164" cy="112" rx="11" ry="13" fill="#ffffff" stroke={INK} strokeWidth="4" />
            <circle cx="117" cy="112" r="7" fill="#0f172a" />
            <circle cx="165" cy="112" r="7" fill="#0f172a" />
            <circle cx="114" cy="108" r="2.5" fill="#ffffff" />
            <circle cx="162" cy="108" r="2.5" fill="#ffffff" />
          </>
        )}
      </g>

      {/* الخدود الموردة (Blush) */}
      {(expression === 'happy' || expression === 'confident' || expression === 'smile') && (
        <g opacity="0.55">
          <ellipse cx="100" cy="126" rx="10" ry="5" fill="#f43f5e" />
          <ellipse cx="180" cy="126" rx="10" ry="5" fill="#f43f5e" />
        </g>
      )}

      {/* قطرة العرق في حالة الخوف أو الصدمة */}
      {(expression === 'scared' || expression === 'shocked') && (
        <path d="M 195 90 Q 202 105 195 110 Q 188 105 195 90" fill="#38bdf8" stroke={INK} strokeWidth="2" />
      )}

      {/* الأنف الكرتوني */}
      <path d="M 137 118 Q 140 124 144 122" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />

      {/* الفم المتحرك والمتزامن مع المشهد */}
      <g id="mouth">
        {expression === 'shocked' ? (
          <ellipse cx="140" cy="148" rx="12" ry="18" fill="#7f1d1d" stroke={INK} strokeWidth="4" />
        ) : expression === 'angry' || expression === 'sad' ? (
          <path d="M 124 150 Q 140 138 156 150" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        ) : expression === 'smirk' || expression === 'sly' ? (
          <path d="M 128 146 Q 142 144 158 138" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        ) : talk > 0.3 ? (
          /* فم يتحدث مفتوح */
          <g>
            <path d="M 124 142 Q 140 160 156 142 Z" fill="#991b1b" stroke={INK} strokeWidth="4" />
            <path d="M 128 143 Q 140 148 152 143" fill="#ffffff" />
          </g>
        ) : (
          /* ابتسامة كرتونية واثقة */
          <path d="M 124 142 Q 140 156 156 142" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
};

/* بيئات الكوميك والكرتون المستوحاة من Yalla-Story بالكود النظيف */
const Background = ({type = 'comic'}) => {
  switch (type) {
    case 'majlis':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 30%, #7c2d12 0%, #290806 100%)'}}>
          {/* تفاصيل المجلس الكرتوني العربي: الجدران والجلسة */}
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: '42%', background: '#991b1b', borderTop: '8px solid #f59e0b'}}>
            <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 16, background: '#b45309'}} />
            {/* وسائد الجلسة العربية */}
            <div style={{position: 'absolute', bottom: 20, left: '10%', right: '10%', height: '55%', background: '#7f1d1d', borderRadius: 18, border: '4px solid #fef08a', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5)'}} />
          </div>
        </div>
      );
    case 'school':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, #1e293b 0%, #0f172a 100%)'}}>
          {/* السبورة الخضراء الكرتونية الكبيرة */}
          <div style={{
            position: 'absolute', top: '15%', left: '10%', right: '10%', height: '45%',
            background: 'linear-gradient(180deg, #164e63 0%, #0e7490 100%)',
            borderRadius: 16, border: '12px solid #78350f', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
          }}>
            <div style={{position: 'absolute', bottom: 10, left: 20, width: 60, height: 8, background: '#f8fafc', borderRadius: 4}} />
            <div style={{position: 'absolute', bottom: 10, left: 90, width: 40, height: 8, background: '#fef08a', borderRadius: 4}} />
          </div>
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: '35%', background: '#334155', borderTop: '6px solid #64748b'}} />
        </div>
      );
    case 'souq':
    case 'street':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 25%, #f59e0b 0%, #78350f 70%, #1c1917 100%)'}}>
          {/* مظلات السوق التراثي والشارع */}
          <div style={{position: 'absolute', top: '18%', left: 0, right: 0, height: '14%', background: 'repeating-linear-gradient(90deg, #ef4444 0px, #ef4444 40px, #f8fafc 40px, #f8fafc 80px)', borderBottom: '6px solid #2a1430', boxShadow: '0 10px 20px rgba(0,0,0,0.4)'}} />
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: '38%', background: '#292524', borderTop: '8px dashed #f59e0b'}} />
        </div>
      );
    case 'office':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #090d16 100%)'}}>
          <div style={{position: 'absolute', top: '18%', left: '15%', right: '15%', height: '35%', border: '6px solid #334155', borderRadius: 12, background: 'rgba(30, 41, 59, 0.4)'}} />
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: '32%', background: '#0f172a', borderTop: '6px solid #475569'}} />
        </div>
      );
    case 'vault':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, #334155 0%, #0f172a 100%)'}}>
          <div style={{position: 'absolute', inset: '12%', border: '12px solid #64748b', borderRadius: 36, opacity: 0.35}} />
          <div style={{position: 'absolute', top: '40%', left: '46%', width: 80, height: 80, border: '8px solid #94a3b8', borderRadius: '50%'}} />
        </div>
      );
    case 'sky':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 15%, #38bdf8 0%, #0284c7 50%, #0f172a 100%)'}}>
          {/* غيوم كرتونية ناصعة */}
          <div style={{position: 'absolute', top: '20%', left: '10%', width: 140, height: 45, background: 'rgba(255,255,255,0.7)', borderRadius: 25}} />
          <div style={{position: 'absolute', top: '28%', right: '12%', width: 180, height: 55, background: 'rgba(255,255,255,0.65)', borderRadius: 30}} />
        </div>
      );
    case 'comic':
    default:
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, #854d0e 0%, #17133f 100%)'}}>
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'radial-gradient(#f59e0b 1.5px, transparent 1.5px)',
            backgroundSize: '28px 28px',
            opacity: 0.12
          }} />
        </div>
      );
  }
};

/* طبقة الراوي العربي الذكي (أبو ثوب) - تظهر 2 إلى 3 ثوانٍ فقط ثم تتلاشى بسلاسة */
const CharacterLayer = ({sc, frame, fps}) => {
  if (!sc.show_character) return null;
  const intro = spring({frame, fps, config: {damping: 12, stiffness: 120}});
  
  const totalFrames = sc.frames || 90;
  const outroEnd = Math.max(30, Math.min(80, totalFrames));
  const outroStart = Math.max(15, outroEnd - 15);
  const safeStart = Math.min(outroStart, outroEnd - 1);
  
  const outro = interpolate(frame, [safeStart, outroEnd], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(intro, outro);
  const translateY = interpolate(intro, [0, 1], [140, 0]) + interpolate(outro, [0, 1], [140, 0]);

  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '10%',
        right: '6%',
        opacity,
        transform: `translateY(${translateY}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile('character.png')}
        style={{width: 320, height: 'auto', maxHeight: 480, objectFit: 'contain'}}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
};

export const SceneView = ({sc, index, tall}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // حركة كاميرا حية وسلسة مستمرة طوال المشهد لمنع الرتابة
  const scale = interpolate(frame, [0, sc.frames || 90], [1.0, 1.08], {
    extrapolateRight: 'clamp',
  });
  const cleanText = stripDiacritics(sc.text);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {sc.sfx && sc.sfx !== 'none' && (
        <Audio src={staticFile('sfx/whoosh.mp3')} volume={0.4} />
      )}
      {sc.audio && (
        <Audio src={staticFile(sc.audio)} />
      )}
      {/* طبقة الخلفية مع التكبير الديناميكي للكاميرا */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <Background type={sc.background_type} />
      </div>

      {/* محرك الشخصية الكرتونية 2D المعبرة في مركز المشهد */}
      <div
        style={{
          position: 'absolute',
          top: tall ? '32%' : '35%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 15,
        }}
      >
        <CartoonCharacter
          expression={sc.expression || 'happy'}
          pose={sc.pose || 'explain'}
          costume={sc.costume || 'hoodie'}
          frame={frame}
          size={tall ? 360 : 320}
        />
      </div>

      {/* الراوي أبو ثوب يظهر لفترة قصيرة محددة */}
      <CharacterLayer sc={sc} frame={frame} fps={fps} />

      {/* شريط الكابشن المضيء بالتيبوغرافيا العربية النقية */}
      <div
        style={{
          position: 'absolute',
          bottom: tall ? '16%' : '9%',
          left: '5%',
          right: '5%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 50,
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: '2px solid rgba(245, 158, 11, 0.45)',
            borderRadius: 22,
            padding: '16px 32px',
            boxShadow: '0 12px 35px rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(12px)',
            maxWidth: tall ? '90%' : '75%',
            textAlign: 'center',
          }}
        >
          <span
            dir="rtl"
            style={{
              fontSize: tall ? 44 : 38,
              fontWeight: 900,
              color: '#f8fafc',
              lineHeight: 1.5,
              letterSpacing: '0.02em',
              textShadow: '0 3px 12px rgba(0,0,0,0.85)',
            }}
          >
            {cleanText}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Video = ({data, scenes, tall: isTallProp}) => {
  const {width, height, durationInFrames} = useVideoConfig();
  const tall = isTallProp !== undefined ? isTallProp : height > width;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => { continueRender(handle); }, [handle]);

  return (
    <AbsoluteFill style={{background: '#090d16', fontFamily: 'Cairo, sans-serif', overflow: 'hidden'}}>
      <TopProgressBar totalFrames={durationInFrames} />
      {scenes.map((sc, index) => (
        <Sequence key={sc.id || index} from={sc.start || 0} durationInFrames={sc.frames}>
          <SceneView sc={sc} index={index} tall={tall} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
