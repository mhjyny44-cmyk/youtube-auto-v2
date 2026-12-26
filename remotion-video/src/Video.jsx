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
import '@fontsource/cairo/latin-700.css';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

// شبكة المشاهد الهندسية (Khaam Geometric Vector Graphics)
const MotionGraphicScene = ({sc, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const type = sc.type || 'cyber_shield';

  // حركة كاميرا ديناميكية مستمرة P4
  const totalFrames = Math.max(1, sc.frames || 90);
  const camMode = index % 3;
  let scale = 1.0;
  let panX = 0;
  if (camMode === 0) scale = interpolate(f, [0, totalFrames], [1.0, 1.09], clamp);
  else if (camMode === 1) scale = interpolate(f, [0, totalFrames], [1.08, 1.01], clamp);
  else panX = interpolate(f, [0, totalFrames], [-18, 18], clamp);

  const pulse = Math.sin(f / 8) * 0.05 + 1.0;
  const spin = (f * 2) % 360;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 40%, #111827 0%, #07090e 75%, #020305 100%)',
        overflow: 'hidden',
      }}
    >
      {/* شبكة خلفية موشن هندسية خافتة */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          transform: `scale(${scale}) translateX(${panX}px)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${scale}) translateX(${panX}px)`,
        }}
      >
        {/* 1. مشهد هاتف وتنبيه عاجل */}
        {type === 'phone_alert' && (
          <div style={{position: 'relative', width: 420, height: 600, display: 'flex', justifyContent: 'center'}}>
            <svg width="360" height="560" viewBox="0 0 360 560" fill="none">
              <rect x="10" y="10" width="340" height="540" rx="40" fill="#1e293b" stroke="#334155" strokeWidth="8" />
              <rect x="30" y="40" width="300" height="470" rx="24" fill="#0f172a" />
              <rect x="130" y="20" width="100" height="12" rx="6" fill="#475569" />
            </svg>
            <div
              style={{
                position: 'absolute',
                top: 140,
                width: 280,
                background: '#dc2626',
                borderRadius: 18,
                padding: '20px',
                boxShadow: '0 0 40px rgba(220,38,38,0.7)',
                transform: `scale(${pulse})`,
                textAlign: 'center',
                color: '#fff',
                fontFamily: 'Cairo, sans-serif',
              }}
            >
              <div style={{fontSize: 44, marginBottom: 8}}>⚠️</div>
              <div style={{fontSize: 22, fontWeight: 900}}>رسالة غير موثقة!</div>
              <div style={{fontSize: 15, opacity: 0.9, marginTop: 4}}>تحديث الحساب قبل الإيقاف</div>
            </div>
          </div>
        )}

        {/* 2. فحص الرابط المزيف */}
        {type === 'fake_link' && (
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
            <div
              style={{
                background: '#1e293b',
                border: '3px solid #ef4444',
                borderRadius: 20,
                padding: '16px 36px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                boxShadow: '0 10px 40px rgba(239, 68, 68, 0.4)',
              }}
            >
              <span style={{fontSize: 32}}>🔗</span>
              <span style={{fontSize: 30, color: '#94a3b8', fontFamily: 'monospace'}}>
                https://<span style={{color: '#f87171', fontWeight: 900, textDecoration: 'underline'}}>gov-naffadh-sa.xyz</span>
              </span>
            </div>
            <div
              style={{
                background: '#ef4444',
                color: '#fff',
                padding: '8px 24px',
                borderRadius: 12,
                fontSize: 22,
                fontWeight: 900,
                transform: `scale(${pulse})`,
              }}
            >
              ❌ نطاق مزيف غير رسمي!
            </div>
          </div>
        )}

        {/* 3. عد تنازلي وتوتر الوقت */}
        {type === 'countdown_panic' && (
          <div style={{position: 'relative', textAlign: 'center'}}>
            <div
              style={{
                width: 260,
                height: 260,
                borderRadius: '50%',
                border: '10px dashed #f59e0b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `rotate(${spin}deg)`,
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
              }}
            >
              <div style={{fontSize: 54, fontWeight: 900, color: '#f59e0b', fontFamily: 'monospace'}}>
                02:59
              </div>
              <div style={{fontSize: 20, color: '#fff', fontWeight: 700}}>مهلة الإلغاء</div>
            </div>
          </div>
        )}

        {/* 4. قفل أحمر مغلق يرمز للاختراق */}
        {type === 'red_lock' && (
          <svg width="280" height="280" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 35px #ef4444)', transform: `scale(${pulse})`}}>
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" fill="#7f1d1d" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            <circle cx="12" cy="16" r="1" fill="#fff" />
            <path d="M12 17v2" stroke="#fff" strokeWidth="2" />
          </svg>
        )}

        {/* 5. رادار فحص ثلاث ثوانٍ */}
        {type === 'scan_radar' && (
          <div style={{position: 'relative', width: 300, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{position: 'absolute', width: 280, height: 280, borderRadius: '50%', border: '2px solid rgba(14, 165, 233, 0.4)'}} />
            <div style={{position: 'absolute', width: 200, height: 200, borderRadius: '50%', border: '2px solid rgba(14, 165, 233, 0.7)'}} />
            <div style={{position: 'absolute', width: 120, height: 120, borderRadius: '50%', border: '3px solid #0ea5e9'}} />
            <div style={{fontSize: 60, fontWeight: 900, color: '#38bdf8', transform: `scale(${pulse})`}}>3s</div>
          </div>
        )}

        {/* 6. مقارنة الرابط الحقيقي بالمزيف (صح وخطأ) */}
        {type === 'check_vs_cross' && (
          <div style={{display: 'flex', flexDirection: 'column', gap: 20, width: 700}}>
            <div style={{background: 'rgba(239, 68, 68, 0.15)', border: '2px solid #ef4444', borderRadius: 16, padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{fontSize: 26, color: '#f87171', fontFamily: 'monospace'}}>shorturl.at/x8Yz (رابط مجهول)</span>
              <span style={{fontSize: 32}}>❌</span>
            </div>
            <div style={{background: 'rgba(34, 197, 94, 0.15)', border: '2px solid #22c55e', borderRadius: 16, padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{fontSize: 26, color: '#4ade80', fontFamily: 'monospace'}}>iam.gov.sa (النفاذ الوطني المعتمد)</span>
              <span style={{fontSize: 32}}>✅</span>
            </div>
          </div>
        )}

        {/* 7. درع حماية كلمة المرور والـ OTP */}
        {type === 'otp_shield' && (
          <div style={{textAlign: 'center'}}>
            <svg width="240" height="240" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 30px #3b82f6)'}}>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#1e3a8a" />
              <path d="M9 12h6" stroke="#fbbf24" strokeWidth="2.5" />
              <path d="M12 9v6" stroke="#fbbf24" strokeWidth="2.5" />
            </svg>
            <div style={{marginTop: 18, fontSize: 32, fontWeight: 900, color: '#fbbf24'}}>لا تشارك رمز OTP أبداً</div>
          </div>
        )}

        {/* 8. التحقق الثنائي Cyber Shield */}
        {type === 'cyber_shield' && (
          <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
            <svg width="220" height="220" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" style={{filter: 'drop-shadow(0 0 35px #10b981)'}}>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#064e3b" />
              <path d="m9 12 2 2 4-4" stroke="#fff" strokeWidth="2.5" />
            </svg>
            <div style={{background: '#1f2937', padding: '20px 30px', borderRadius: 20, border: '2px solid #10b981'}}>
              <div style={{fontSize: 26, fontWeight: 900, color: '#34d399'}}>2FA مصادقة ثنائية</div>
              <div style={{fontSize: 20, color: '#9ca3af', marginTop: 4}}>تطبيق أمان معتمد (Authenticator)</div>
            </div>
          </div>
        )}

        {/* 9. زر الحظر والإبلاغ الفوري */}
        {type === 'block_action' && (
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
            <div style={{background: '#dc2626', color: '#fff', padding: '18px 48px', borderRadius: 50, fontSize: 32, fontWeight: 900, boxShadow: '0 10px 30px rgba(220,38,38,0.6)', transform: `scale(${pulse})`}}>
              🚫 حظر الرقم فوراً
            </div>
            <div style={{fontSize: 24, color: '#94a3b8', fontWeight: 700}}>تطبيق «كلنا أمن» للمكافحة</div>
          </div>
        )}

        {/* 10. درع الوعي النهائي */}
        {type === 'final_shield' && (
          <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
            <svg width="250" height="250" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" style={{filter: 'drop-shadow(0 0 45px #f59e0b)'}}>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#78350f" />
              <path d="m9 12 2 2 4-4" stroke="#fef08a" strokeWidth="2.5" />
            </svg>
            <div style={{marginTop: 16, fontSize: 38, fontWeight: 900, color: '#fef08a'}}>الوعي هو الأمان</div>
          </div>
        )}
      </div>

      {/* تدرج سفلي لضمان وضوح الكابشن المضيء */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '42%',
          background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// كلمة التأثير المركزية P5 في لحظات الذروة
const CenterImpactBadge = ({word, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!word) return null;

  const pop = spring({frame: f, fps, config: {damping: 10, mass: 0.5, stiffness: 240}});

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? '26%' : '20%',
        left: '50%',
        transform: `translate(-50%, -50%) scale(${pop})`,
        zIndex: 40,
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          fontFamily: 'Cairo, sans-serif',
          fontSize: tall ? 52 : 46,
          fontWeight: 900,
          color: '#fbbf24',
          background: 'rgba(0, 0, 0, 0.75)',
          padding: '8px 26px',
          borderRadius: '16px',
          border: '2px solid #fbbf24',
          boxShadow: '0 8px 30px rgba(0,0,0,0.8)',
        }}
      >
        {word}
      </span>
    </div>
  );
};

// حضور شخصية القناة بالشاص بنسبة 25%
const ChannelCharacter = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const floatY = Math.sin(f / 12) * 4;
  const width = tall ? 340 : 280;

  return (
    <div
      style={{
        position: 'absolute',
        left: tall ? 25 : 45,
        bottom: tall ? 250 : 35,
        width,
        transform: `translateY(${(1 - enter) * 100 + floatY}px) scale(${enter})`,
        transformOrigin: 'bottom left',
        zIndex: 42,
        filter: 'drop-shadow(0 14px 28px rgba(0,0,0,0.95))',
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

// بطاقة ترويسة المشهد بالأعلى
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
        top: tall ? 70 : 35,
        right: tall ? 30 : 45,
        transform: `scale(${pop})`,
        transformOrigin: 'top right',
        background: 'rgba(255, 255, 255, 0.96)',
        borderRadius: '14px',
        padding: tall ? '10px 22px' : '8px 20px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        zIndex: 44,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <div style={{background: '#d90429', color: '#fff', borderRadius: '8px', padding: '2px 8px', fontSize: 18, fontWeight: 900}}>
        🚨
      </div>
      <span style={{fontSize: tall ? 28 : 22, fontWeight: 900, color: '#0f172a', fontFamily: 'Cairo, sans-serif'}}>
        {title}
      </span>
    </div>
  );
};

// الكابشن المضيء كلمة بكلمة (Word-Lit)
const WordLitCaption = ({words, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const currentTime = f / fps;

  if (!words || words.length === 0) return null;

  const wordsPerLine = tall ? 6 : 9;
  let currentIndex = words.findIndex((w) => currentTime >= w.s && currentTime <= (w.e + 0.08));
  if (currentIndex === -1) {
    currentIndex = words.findIndex((w) => currentTime < w.s);
    currentIndex = currentIndex === -1 ? words.length - 1 : Math.max(0, currentIndex - 1);
  }

  const chunkStart = Math.floor(currentIndex / wordsPerLine) * wordsPerLine;
  const currentChunk = words.slice(chunkStart, chunkStart + wordsPerLine);

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        bottom: tall ? 340 : 55,
        left: tall ? 25 : 340,
        right: 40,
        textAlign: 'center',
        zIndex: 43,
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
        const isCurrent = currentTime >= w.s && currentTime <= (w.e + 0.06);
        const isPast = currentTime > w.e + 0.06;

        let color = 'rgba(255, 255, 255, 0.45)';
        let scale = 1.0;
        let textShadow = '0 2px 8px rgba(0,0,0,0.8)';

        if (isCurrent) {
          color = '#ffb703';
          scale = 1.15;
          textShadow = '0 0 18px rgba(255, 183, 3, 0.9), 0 4px 14px rgba(0,0,0,0.95)';
        } else if (isPast) {
          color = '#ffffff';
        }

        return (
          <span
            key={realIdx}
            style={{
              color,
              fontSize: tall ? 48 : 42,
              fontWeight: 900,
              transform: `scale(${scale})`,
              transition: 'transform 0.06s ease, color 0.06s ease',
              display: 'inline-block',
              textShadow,
              letterSpacing: '0.4px',
              lineHeight: 1.3,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

export const Video = ({data, scenes}) => {
  const {width, height} = useVideoConfig();
  const tall = height > width;
  const [handle] = useState(() => delayRender('fonts'));

  useEffect(() => {
    Promise.all(['700', '900'].map((w) => document.fonts.load(`${w} 40px Cairo`, 'عربي')))
      .then(() => continueRender(handle));
  }, [handle]);

  let from = 0;
  const poses = ['character.png', 'char_point.png', 'char_shock.png', 'char_explain.png'];

  return (
    <AbsoluteFill style={{background: '#040608', fontFamily: 'Cairo, sans-serif'}}>
      <Audio src={staticFile('music.mp3')} volume={0.08} loop />
      {scenes.map((sc, index) => {
        const offset = from;
        from += sc.frames;

        // حضور شخصية الشاص بنسبة 25% من اللقطات
        const showCharacter = sc.show_character !== undefined ? sc.show_character : index % 4 === 0;
        const pose = poses[index % poses.length];

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <MotionGraphicScene sc={sc} index={index} />
            <SceneHeader title={sc.header} tall={tall} />
            <CenterImpactBadge word={sc.center_word} tall={tall} />
            {showCharacter && <ChannelCharacter pose={pose} tall={tall} />}
            <WordLitCaption words={sc.words || []} tall={tall} />
            {sc.sfx && <Audio src={staticFile(sc.sfx)} volume={0.85} />}
            {sc.audio && <Audio src={staticFile(sc.audio)} volume={1.0} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
