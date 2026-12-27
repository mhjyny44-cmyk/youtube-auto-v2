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

// خلفية موشن خام الدافئة وملمس الورق والأشكال الهندسية مع الكاميرا المستمرة
const KhaamBackground = ({sc, index}) => {
  const f = useCurrentFrame();
  const totalFrames = Math.max(1, sc.frames || 90);
  
  // حركة كاميرا حية مستمرة P4-P7
  const camMode = index % 3;
  let scale = 1.0;
  let panX = 0;
  if (camMode === 0) scale = interpolate(f, [0, totalFrames], [1.0, 1.09], clamp);
  else if (camMode === 1) scale = interpolate(f, [0, totalFrames], [1.08, 1.01], clamp);
  else panX = interpolate(f, [0, totalFrames], [-18, 18], clamp);

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 50% 35%, #1c1813 0%, #100f0d 60%, #080706 100%)',
        overflow: 'hidden',
      }}
    >
      {/* ملمس ورقي ونقاط هندسية خفيفة */}
      <div
        style={{
          position: 'absolute',
          inset: -40,
          backgroundImage: 'radial-gradient(circle, rgba(230,195,140,0.06) 1.5px, transparent 1.5px)',
          backgroundSize: '32px 32px',
          transform: `scale(${scale}) translateX(${panX}px)`,
        }}
      />
      {/* خطوط فنية دقيقة تحاكي التوثيق والخرائط */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(rgba(212,175,55,0.02) 1px, transparent 1px)',
          backgroundSize: '100% 6px',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// مشاهد الموشن جرافيك المتنوعة والمخصصة للقصة بدلاً من البطاقات المكررة
const MotionGraphicScene = ({sc, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const type = sc.type || 'wake_shock';
  const totalFrames = Math.max(1, sc.frames || 90);
  const scale = interpolate(f, [0, totalFrames], [1.0, 1.05], clamp);
  const pulse = Math.sin(f / 7) * 0.05 + 1.0;
  const spin = (f * 1.6) % 360;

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
      {/* 1. هوك الصدمة والاستيقاظ */}
      {type === 'wake_shock' && (
        <div style={{position: 'relative', textAlign: 'center'}}>
          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: '50%',
              border: '6px dashed #eab308',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `rotate(${spin}deg)`,
              boxShadow: '0 0 50px rgba(234, 179, 8, 0.25)',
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
            <span style={{fontSize: 70}}>👁️</span>
            <span style={{fontSize: 24, fontWeight: 900, color: '#fef08a', marginTop: 10}}>
              اسْتَيْقَاظٌ صَادِمٌ
            </span>
          </div>
        </div>
      )}

      {/* 2. مدينة ميديلين وكولومبيا */}
      {type === 'city_ruler' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <svg width="360" height="180" viewBox="0 0 360 180" fill="none">
            <path d="M20 160 L60 80 L90 160 L140 50 L180 160 L240 70 L280 160 L340 90 L340 160 Z" fill="#1e293b" stroke="#d97706" strokeWidth="3" />
            <circle cx="140" cy="45" r="8" fill="#ef4444" />
            <circle cx="240" cy="65" r="6" fill="#f59e0b" />
          </svg>
          <div style={{background: '#1e1b18', border: '2px solid #d97706', padding: '10px 28px', borderRadius: 14, boxShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>
            <span style={{fontSize: 26, fontWeight: 900, color: '#fbbf24'}}>مَدِينَةُ مِيدِيلِين — كُولُومْبِيَا</span>
          </div>
        </div>
      )}

      {/* 3. بداية التهريب البسيط */}
      {type === 'smuggler_start' && (
        <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
          <div style={{display: 'flex', gap: 20, justifyContent: 'center'}}>
            <div style={{background: '#292524', border: '3px solid #78716c', padding: '24px 32px', borderRadius: 18}}>
              <span style={{fontSize: 48}}>📦</span>
              <div style={{fontSize: 20, fontWeight: 900, color: '#d6d3d1', marginTop: 8}}>شِحْنَاتٌ بَسِيطَةٌ</div>
            </div>
            <div style={{background: '#292524', border: '3px solid #eab308', padding: '24px 32px', borderRadius: 18}}>
              <span style={{fontSize: 48}}>📈</span>
              <div style={{fontSize: 20, fontWeight: 900, color: '#fde047', marginTop: 8}}>تَصَاعُدٌ جُنُونِيٌّ</div>
            </div>
          </div>
        </div>
      )}

      {/* 4. مسارات طائرات متحركة على خريطة */}
      {type === 'airplane_network' && (
        <div style={{position: 'relative', width: 440, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width="440" height="260" viewBox="0 0 440 260" fill="none">
            <path d="M40 200 Q 220 30 400 120" stroke="#fbbf24" strokeWidth="4" strokeDasharray="10 10" />
            <circle cx="40" cy="200" r="8" fill="#22c55e" />
            <circle cx="400" cy="120" r="8" fill="#ef4444" />
          </svg>
          <div
            style={{
              position: 'absolute',
              top: interpolate(f, [0, totalFrames], [160, 80], clamp),
              left: interpolate(f, [0, totalFrames], [60, 360], clamp),
              fontSize: 36,
              transform: 'rotate(-15deg)',
              filter: 'drop-shadow(0 0 12px #fbbf24)',
            }}
          >
            ✈️
          </div>
          <div style={{position: 'absolute', bottom: 10, background: '#1c1917', border: '2px solid #fbbf24', padding: '6px 20px', borderRadius: 12}}>
            <span style={{fontSize: 20, fontWeight: 900, color: '#fef08a'}}>مَسَارُ الرِّحْلَاتِ السِّرِّيَّةِ</span>
          </div>
        </div>
      )}

      {/* 5. عداد أرقام يتصاعد بسرعة لـ 60 مليون دولار يومياً */}
      {type === 'cash_counter' && (() => {
        const val = Math.floor(interpolate(f, [0, totalFrames * 0.8], [1000000, 60000000], clamp));
        const formatted = val.toLocaleString('en-US');
        return (
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: 24, fontWeight: 900, color: '#86efac', marginBottom: 10}}>الدَّخْلُ الْيَوْمِيُّ الْهَائِلُ</div>
            <div
              style={{
                fontSize: 62,
                fontWeight: 900,
                color: '#22c55e',
                fontFamily: 'monospace',
                background: '#052e16',
                padding: '16px 36px',
                borderRadius: 24,
                border: '4px solid #16a34a',
                boxShadow: '0 0 50px rgba(34, 197, 94, 0.45)',
                transform: `scale(${pulse})`,
              }}
            >
              ${formatted}
            </div>
            <div style={{fontSize: 20, color: '#cbd5e1', marginTop: 12}}>كُلَّ صَبَاحٍ دُونَ تَوَقُّفٍ!</div>
          </div>
        );
      })()}

      {/* 6. جبال الأموال المدفونة في الغابات */}
      {type === 'money_mountains' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <div style={{display: 'flex', gap: 14, alignItems: 'flex-end'}}>
            <div style={{width: 70, height: 110, background: '#15803d', borderRadius: '12px 12px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32}}>💵</div>
            <div style={{width: 90, height: 180, background: '#16a34a', borderRadius: '14px 14px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, transform: `scale(${pulse})`}}>💵</div>
            <div style={{width: 75, height: 140, background: '#15803d', borderRadius: '12px 12px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36}}>💵</div>
          </div>
          <div style={{background: '#1c1917', border: '2px solid #22c55e', padding: '8px 24px', borderRadius: 14}}>
            <span style={{fontSize: 22, fontWeight: 900, color: '#4ade80'}}>أَمْوَالٌ مَدْفُونَةٌ تَحْتَ الْأَرْضِ</span>
          </div>
        </div>
      )}

      {/* 7. الربطات المطاطية لحزم النقود */}
      {type === 'rubber_bands' && (
        <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
          <div style={{width: 220, height: 220, margin: '0 auto', border: '12px solid #eab308', borderRadius: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#292524', boxShadow: '0 12px 40px rgba(234, 179, 8, 0.3)'}}>
            <span style={{fontSize: 50}}>📦</span>
            <span style={{fontSize: 26, fontWeight: 900, color: '#fef08a', marginTop: 8}}>أَرْبِطَةُ النُّقُودِ</span>
          </div>
          <div style={{marginTop: 16, fontSize: 22, fontWeight: 900, color: '#fde047'}}>
            آلَافُ الدُّولَارَاتِ شَهْرِيّاً لِحَزْمِ الْأَوْرَاقِ
          </div>
        </div>
      )}

      {/* 8. قصر هاسيندا نابوليس والبوابة والطائرة الأيقونية */}
      {type === 'hacienda_palace' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{position: 'relative', width: 340, height: 180, border: '6px solid #d97706', borderBottom: 'none', borderRadius: '40px 40px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: 14, background: '#1c1917'}}>
            <div style={{fontSize: 48, transform: 'scale(1.2)'}}>🛩️</div>
            <div style={{fontSize: 20, fontWeight: 900, color: '#fde047', marginTop: 12}}>بَوَّابَةُ هَاسِيِنْدَا نَابُولِيس</div>
          </div>
          <div style={{background: '#78350f', border: '2px solid #f59e0b', padding: '6px 28px', borderRadius: 12}}>
            <span style={{fontSize: 22, fontWeight: 900, color: '#fef3c7'}}>قَصْرُ الْإِمْبِرَاطُورِيَّةِ الْأُسْطُورِيُّ</span>
          </div>
        </div>
      )}

      {/* 9. حديقة الحيوانات الإفريقية النادرة */}
      {type === 'exotic_zoo' && (
        <div style={{display: 'flex', gap: 24, justifyContent: 'center', transform: `scale(${pulse})`}}>
          <div style={{background: '#1c1917', border: '3px solid #84cc16', padding: '20px 28px', borderRadius: 20, textAlign: 'center'}}>
            <div style={{fontSize: 54}}>🦛</div>
            <div style={{fontSize: 20, fontWeight: 900, color: '#bef264', marginTop: 6}}>فَرَسُ النَّهْرِ</div>
          </div>
          <div style={{background: '#1c1917', border: '3px solid #eab308', padding: '20px 28px', borderRadius: 20, textAlign: 'center'}}>
            <div style={{fontSize: 54}}>🐘</div>
            <div style={{fontSize: 20, fontWeight: 900, color: '#fde047', marginTop: 6}}>فِيَلَةٌ نَادِرَةٌ</div>
          </div>
        </div>
      )}

      {/* 10. عرض تسديد الديون الوطنية لكولومبيا */}
      {type === 'national_debt' && (
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 70, marginBottom: 10}}>⚖️</div>
          <div style={{background: '#7f1d1d', border: '3px solid #ef4444', padding: '14px 34px', borderRadius: 18, transform: `scale(${pulse})`}}>
            <span style={{fontSize: 26, fontWeight: 900, color: '#fecaca'}}>عَرْضُ تَسْدِيدِ دُيُونِ الدَّوْلَةِ الْوَطَنِيَّةِ</span>
          </div>
          <div style={{fontSize: 20, color: '#f87171', marginTop: 10, fontWeight: 700}}>تَحَدٍّ مُبَاشِرٌ لِأَقْوَى حُكُومَاتِ الْعَالَمِ</div>
        </div>
      )}

      {/* 11. تكلفة الدماء والحرب الشاملة */}
      {type === 'blood_war' && (
        <div style={{position: 'relative', textAlign: 'center'}}>
          <div style={{width: 200, height: 200, borderRadius: '50%', background: 'rgba(220, 38, 38, 0.2)', border: '4px solid #dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', transform: `scale(${pulse})`}}>
            <span style={{fontSize: 70}}>⚠️</span>
          </div>
          <div style={{marginTop: 16, fontSize: 28, fontWeight: 900, color: '#ef4444'}}>
            حَرْبٌ شَامِلَةٌ وَانْفِجَارُ الصِّرَاعِ
          </div>
        </div>
      )}

      {/* 12. سجن الخوف والريبة والترقب */}
      {type === 'paranoia_prison' && (
        <div style={{position: 'relative', width: 320, height: 220, border: '8px solid #475569', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a'}}>
          <div style={{position: 'absolute', inset: '10px 0', display: 'flex', justifyContent: 'space-evenly'}}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{width: 6, height: '100%', background: '#64748b'}} />
            ))}
          </div>
          <div style={{zIndex: 2, background: 'rgba(0,0,0,0.85)', padding: '10px 24px', borderRadius: 12, border: '2px solid #94a3b8'}}>
            <span style={{fontSize: 24, fontWeight: 900, color: '#f8fafc'}}>سِجْنُ الْخَوْفِ الدَّائِمِ</span>
          </div>
        </div>
      )}

      {/* 13. أضواء سيارات الشرطة والمطاردة الخانقة */}
      {type === 'police_chase' && (() => {
        const flash = Math.floor(f / 4) % 2 === 0;
        return (
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
            <div style={{display: 'flex', gap: 30}}>
              <div style={{width: 110, height: 110, borderRadius: '50%', background: flash ? '#dc2626' : '#450a0a', boxShadow: flash ? '0 0 50px #dc2626' : 'none', border: '4px solid #ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44}}>
                🚨
              </div>
              <div style={{width: 110, height: 110, borderRadius: '50%', background: !flash ? '#2563eb' : '#172554', boxShadow: !flash ? '0 0 50px #2563eb' : 'none', border: '4px solid #3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44}}>
                🚔
              </div>
            </div>
            <div style={{background: '#1e293b', border: '2px solid #ef4444', padding: '10px 32px', borderRadius: 16}}>
              <span style={{fontSize: 26, fontWeight: 900, color: '#fca5a5'}}>حِصَارُ قُوَّاتِ التَّدَخُّلِ السَّرِيعِ</span>
            </div>
          </div>
        );
      })()}

      {/* 14. السقوط الحاسم على أسطح المنازل */}
      {type === 'rooftop_fall' && (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <svg width="360" height="160" viewBox="0 0 360 160" fill="none">
            <path d="M10 140 L100 60 L180 140 L260 70 L350 140 Z" fill="#334155" stroke="#64748b" strokeWidth="4" />
            <circle cx="260" cy="65" r="10" fill="#ef4444" />
          </svg>
          <div style={{background: '#1c1917', border: '2px solid #ef4444', padding: '8px 28px', borderRadius: 14, transform: `scale(${pulse})`}}>
            <span style={{fontSize: 24, fontWeight: 900, color: '#f87171'}}>النِّهَايَةُ عَلَى أَسْطُحِ مِيدِيلِين</span>
          </div>
        </div>
      )}

      {/* 15. العدالة والدرس الحتمي للتاريخ */}
      {type === 'final_justice' && (
        <div style={{textAlign: 'center', transform: `scale(${pulse})`}}>
          <svg width="220" height="220" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2" style={{filter: 'drop-shadow(0 0 40px #eab308)'}}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#451a03" />
            <path d="m9 12 2 2 4-4" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div style={{marginTop: 16, fontSize: 34, fontWeight: 900, color: '#fef08a'}}>
            الْعَدَالَةُ دَائِماً هِيَ الْكَلِمَةُ الْأَخِيرَةُ
          </div>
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
          fontSize: tall ? 46 : 40,
          fontWeight: 900,
          color: '#fbbf24',
          background: 'rgba(10, 8, 6, 0.9)',
          padding: '6px 24px',
          borderRadius: '14px',
          border: '2px solid #fbbf24',
          boxShadow: '0 8px 30px rgba(0,0,0,0.95)',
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
        boxShadow: '0 8px 25px rgba(0,0,0,0.6)',
        zIndex: 44,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span style={{fontSize: 18}}>🎬</span>
      <span style={{fontSize: tall ? 25 : 21, fontWeight: 900, color: '#1c1917', fontFamily: 'Cairo, sans-serif'}}>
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

        // ظهور شخصية القناة بالشاص بنسبة 25% من اللقطات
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
