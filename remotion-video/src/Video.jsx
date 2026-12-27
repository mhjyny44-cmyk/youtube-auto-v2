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

// خلفية موشن خام الدافئة وملمس الورق والأشكال الهندسية
const KhaamBackground = ({sc, index}) => {
  const f = useCurrentFrame();
  const totalFrames = Math.max(1, sc.frames || 90);
  
  // حركة كاميرا مستمرة P4-P7
  const camMode = index % 3;
  let scale = 1.0;
  let panX = 0;
  if (camMode === 0) scale = interpolate(f, [0, totalFrames], [1.0, 1.08], clamp);
  else if (camMode === 1) scale = interpolate(f, [0, totalFrames], [1.07, 1.01], clamp);
  else panX = interpolate(f, [0, totalFrames], [-15, 15], clamp);

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 50% 35%, #18202d 0%, #0d121a 65%, #05070a 100%)',
        overflow: 'hidden',
      }}
    >
      {/* ملمس هندسي ورقي خفيف */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1.5px, transparent 1.5px)',
          backgroundSize: '36px 36px',
          transform: `scale(${scale}) translateX(${panX}px)`,
        }}
      />
      {/* ملمس خطوط خام خفيفة */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '100% 4px',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// العناصر البصرية التوضيحية (Khaam Vector Kit)
const MotionGraphicScene = ({sc, index}) => {
  const f = useCurrentFrame();
  const type = sc.type || 'shield';
  const totalFrames = Math.max(1, sc.frames || 90);
  const scale = interpolate(f, [0, totalFrames], [1.0, 1.06], clamp);
  const pulse = Math.sin(f / 8) * 0.04 + 1.0;
  const spin = (f * 1.5) % 360;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${scale})`,
      }}
    >
      {/* 1. تنبيه الهاتف العاجل */}
      {type === 'phone_alert' && (
        <div style={{position: 'relative', width: 380, height: 540, display: 'flex', justifyContent: 'center'}}>
          <svg width="340" height="520" viewBox="0 0 340 520" fill="none">
            <rect x="10" y="10" width="320" height="500" rx="36" fill="#1e293b" stroke="#475569" strokeWidth="6" />
            <rect x="26" y="38" width="288" height="440" rx="20" fill="#0f172a" />
            <rect x="120" y="20" width="100" height="10" rx="5" fill="#64748b" />
          </svg>
          <div
            style={{
              position: 'absolute',
              top: 130,
              width: 260,
              background: '#dc2626',
              borderRadius: 16,
              padding: '18px',
              boxShadow: '0 0 35px rgba(220,38,38,0.7)',
              transform: `scale(${pulse})`,
              textAlign: 'center',
              color: '#fff',
              fontFamily: 'Cairo, sans-serif',
            }}
          >
            <div style={{fontSize: 40, marginBottom: 6}}>⚠️</div>
            <div style={{fontSize: 22, fontWeight: 900}}>رسالة غير موثقة!</div>
            <div style={{fontSize: 14, opacity: 0.9, marginTop: 4}}>تحديث عاجل قبل إيقاف الخدمة</div>
          </div>
        </div>
      )}

      {/* 2. الرابط الاحتيالي المشبوه */}
      {type === 'fake_link' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
          <div
            style={{
              background: '#1e293b',
              border: '3px solid #ef4444',
              borderRadius: 18,
              padding: '16px 32px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              boxShadow: '0 10px 35px rgba(239, 68, 68, 0.4)',
            }}
          >
            <span style={{fontSize: 32}}>🔗</span>
            <span style={{fontSize: 28, color: '#94a3b8', fontFamily: 'monospace'}}>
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
            ❌ نطاق احتيالي مجهول
          </div>
        </div>
      )}

      {/* 3. ضغط الوقت والعد التنازلي */}
      {type === 'timer_trap' && (
        <div style={{position: 'relative', textAlign: 'center'}}>
          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: '50%',
              border: '8px dashed #f59e0b',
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
            <div style={{fontSize: 50, fontWeight: 900, color: '#f59e0b', fontFamily: 'monospace'}}>02:59</div>
            <div style={{fontSize: 18, color: '#fff', fontWeight: 700}}>مهلة استدراج الضحية</div>
          </div>
        </div>
      )}

      {/* 4. رمز التحقق السري والدرع */}
      {type === 'otp_secret' && (
        <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
          <svg width="220" height="220" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{filter: 'drop-shadow(0 0 35px #3b82f6)'}}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#1e3a8a" />
            <circle cx="12" cy="11" r="3" stroke="#fbbf24" strokeWidth="2.5" />
            <path d="M12 14v4" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div style={{marginTop: 16, fontSize: 32, fontWeight: 900, color: '#fbbf24'}}>رمز التحقق سرك الوحيد</div>
        </div>
      )}

      {/* 5. فحص ثلاث ثوانٍ */}
      {type === 'three_seconds' && (
        <div style={{position: 'relative', width: 280, height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{position: 'absolute', width: 260, height: 260, borderRadius: '50%', border: '2px solid rgba(14, 165, 233, 0.35)'}} />
          <div style={{position: 'absolute', width: 190, height: 190, borderRadius: '50%', border: '2px dashed rgba(14, 165, 233, 0.6)', transform: `rotate(${spin}deg)`}} />
          <div style={{fontSize: 64, fontWeight: 900, color: '#38bdf8', transform: `scale(${pulse})`}}>3ث</div>
        </div>
      )}

      {/* 6. المصادقة الثنائية الذكية */}
      {type === 'auth_shield' && (
        <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <svg width="210" height="210" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" style={{filter: 'drop-shadow(0 0 35px #10b981)'}}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#064e3b" />
            <path d="m9 12 2 2 4-4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div style={{background: '#1e293b', padding: '18px 28px', borderRadius: 18, border: '2px solid #10b981'}}>
            <div style={{fontSize: 26, fontWeight: 900, color: '#34d399'}}>مصادقة ثنائية معتمدة</div>
            <div style={{fontSize: 18, color: '#94a3b8', marginTop: 4}}>حماية لا تخترقها الروابط</div>
          </div>
        </div>
      )}

      {/* 7. حظر وإبلاغ فوري */}
      {type === 'block_action' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
          <div style={{background: '#dc2626', color: '#fff', padding: '16px 44px', borderRadius: 40, fontSize: 30, fontWeight: 900, boxShadow: '0 8px 30px rgba(220,38,38,0.6)', transform: `scale(${pulse})`}}>
            🚫 حظر الرقم فوراً
          </div>
          <div style={{fontSize: 22, color: '#94a3b8', fontWeight: 700}}>بلاغ فوري عبر الجهات الرسمية</div>
        </div>
      )}

      {/* 8. التحذير من الاتصالات الوهمية */}
      {type === 'fake_call' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <div style={{width: 140, height: 140, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)', border: '4px solid #ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, transform: `scale(${pulse})`}}>
            📞
          </div>
          <div style={{fontSize: 28, fontWeight: 900, color: '#f87171'}}>البنوك لا تطلب كلمة السر هاتفياً</div>
        </div>
      )}

      {/* 9. درع الوعي الدائم */}
      {type === 'final_shield' && (
        <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
          <svg width="240" height="240" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" style={{filter: 'drop-shadow(0 0 40px #f59e0b)'}}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#78350f" />
            <path d="m9 12 2 2 4-4" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div style={{marginTop: 14, fontSize: 36, fontWeight: 900, color: '#fef08a'}}>وعيك هو خط دفاعك الأول</div>
        </div>
      )}
    </div>
  );
};

// بطاقة التأثير المركزي P5 للحظات الذروة والمفاجأة
const CenterImpactBadge = ({word, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!word) return null;

  const pop = spring({frame: f, fps, config: {damping: 10, mass: 0.5, stiffness: 220}});

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? '24%' : '18%',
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
          fontSize: tall ? 48 : 42,
          fontWeight: 900,
          color: '#fbbf24',
          background: 'rgba(5, 7, 10, 0.85)',
          padding: '6px 24px',
          borderRadius: '14px',
          border: '2px solid #fbbf24',
          boxShadow: '0 8px 30px rgba(0,0,0,0.9)',
        }}
      >
        {word}
      </span>
    </div>
  );
};

// شخصية القناة بالشاص بنسبة 25% من اللقطات
const ChannelCharacter = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const floatY = Math.sin(f / 12) * 4;
  const width = tall ? 330 : 270;

  return (
    <div
      style={{
        position: 'absolute',
        left: tall ? 20 : 40,
        bottom: tall ? 240 : 35,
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

// بطاقة عنوان المشهد المقتضبة بالأعلى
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
        top: tall ? 65 : 30,
        right: tall ? 30 : 40,
        transform: `scale(${pop})`,
        transformOrigin: 'top right',
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '12px',
        padding: tall ? '8px 20px' : '6px 18px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.5)',
        zIndex: 44,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span style={{fontSize: 18}}>🚨</span>
      <span style={{fontSize: tall ? 26 : 21, fontWeight: 900, color: '#0f172a', fontFamily: 'Cairo, sans-serif'}}>
        {title}
      </span>
    </div>
  );
};

// كابشن موشن خام المضيء كلمة بكلمة (Word-Lit)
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
        bottom: tall ? 320 : 50,
        left: tall ? 25 : 330,
        right: 35,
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
        let textShadow = '0 2px 8px rgba(0,0,0,0.85)';

        if (isCurrent) {
          color = '#ffb703';
          scale = 1.15;
          textShadow = '0 0 16px rgba(255, 183, 3, 0.9), 0 4px 12px rgba(0,0,0,0.95)';
        } else if (isPast) {
          color = '#ffffff';
        }

        return (
          <span
            key={realIdx}
            style={{
              color,
              fontSize: tall ? 46 : 40,
              fontWeight: 900,
              transform: `scale(${scale})`,
              transition: 'transform 0.05s ease, color 0.05s ease',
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

        // حضور شخصية القناة بنسبة 25% من المشاهد
        const showCharacter = sc.show_character !== undefined ? sc.show_character : index % 4 === 0;
        const pose = poses[index % poses.length];

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <KhaamBackground sc={sc} index={index} />
            <MotionGraphicScene sc={sc} index={index} />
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
