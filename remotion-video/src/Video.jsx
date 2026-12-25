import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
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

// حركة الكاميرا الديناميكية المستمرة (Zoom & Pan)
const Background = ({sc}) => {
  const f = useCurrentFrame();
  const isEven = sc.id % 2 === 0;
  const zoomStart = isEven ? 1.05 : 1.18;
  const zoomEnd = isEven ? 1.18 : 1.05;
  const scale = interpolate(f, [0, sc.frames], [zoomStart, zoomEnd], clamp);
  const panX = interpolate(f, [0, sc.frames], [isEven ? -15 : 15, isEven ? 15 : -15], clamp);
  const panY = interpolate(f, [0, sc.frames], [isEven ? -10 : 10, isEven ? 10 : -10], clamp);

  const style = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    filter: 'contrast(1.15) brightness(0.85)',
    transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
    transition: 'filter 0.3s ease',
  };

  if (!sc.media) {
    return (
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at center, #1e2638 0%, #080a10 100%)',
        }}
      />
    );
  }

  return sc.media.endsWith('.mp4') ? (
    <OffthreadVideo muted src={staticFile(sc.media)} style={style} />
  ) : (
    <Img src={staticFile(sc.media)} style={style} />
  );
};

// ظهور وضعيات شخصية القناة الست في الجانب الأيسر مع حركة عائمة وانبثاق ناعم
const Character = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const floatY = Math.sin(f / 10) * 8;
  const width = tall ? 380 : 320;

  return (
    <div
      style={{
        position: 'absolute',
        left: tall ? 40 : 60,
        bottom: tall ? 320 : 60,
        width,
        transform: `translateY(${(1 - enter) * 150 + floatY}px) scale(${enter})`,
        transformOrigin: 'bottom left',
        zIndex: 40,
        filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.7))',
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

// تحديد وضعية الشخصية تلقائياً حسب نوع المشهد والسياق
const getCharacterPose = (sc, index) => {
  if (sc.character_pose) return sc.character_pose;
  const text = (sc.text || '').toLowerCase();

  if (sc.shock || text.includes('صدم') || text.includes('مليار') || text.includes('كابوس') || text.includes('كارثة') || text.includes('رصاصة')) {
    return 'char_shock.png';
  }
  if (text.includes('غضب') || text.includes('حرب') || text.includes('رصاص') || text.includes('انتقام') || text.includes('جحيم') || text.includes('إعدام') || text.includes('اغتال') || text.includes('فجر')) {
    return 'char_angry.png';
  }
  if (text.includes('كيف') || text.includes('ماذا لو') || text.includes('فكرة') || text.includes('حسابات') || text.includes('سؤال') || text.includes('هل') || text.includes('تفكير')) {
    return 'char_think.png';
  }
  if (sc.date || sc.map || text.includes('هنا') || text.includes('انظر') || text.includes('أول') || text.includes('رقم') || sc.interactive) {
    return 'char_point.png';
  }
  if (text.includes('شرح') || text.includes('بداية') || text.includes('قصة') || text.includes('أدرك') || text.includes('تاريخ') || text.includes('قانون')) {
    return 'char_explain.png';
  }

  const poses = [
    'character.png',
    'char_point.png',
    'char_shock.png',
    'char_think.png',
    'char_angry.png',
    'char_explain.png',
  ];
  return poses[index % poses.length];
};

// بطاقة عرض الأرقام والتواريخ الصادمة
const ShockBadge = ({shock, date, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 14}});

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? 120 : 60,
        right: tall ? 40 : 70,
        transform: `scale(${pop})`,
        transformOrigin: 'top right',
        background: 'rgba(10, 14, 24, 0.85)',
        borderRight: '6px solid #e63946',
        borderTop: '1px solid rgba(255,255,255,0.15)',
        borderBottom: '1px solid rgba(255,255,255,0.15)',
        borderLeft: '1px solid rgba(255,255,255,0.15)',
        borderRadius: '16px',
        padding: tall ? '18px 32px' : '14px 28px',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
        zIndex: 35,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: '4px',
      }}
    >
      {shock && (
        <span
          style={{
            fontSize: tall ? 52 : 44,
            fontWeight: 900,
            color: '#f4a261',
            textShadow: '0 2px 10px rgba(244,162,97,0.4)',
            letterSpacing: '1px',
          }}
        >
          {shock}
        </span>
      )}
      {date && (
        <span
          style={{
            fontSize: tall ? 34 : 26,
            fontWeight: 700,
            color: '#e0e1dd',
            letterSpacing: '0.5px',
          }}
        >
          📅 {date}
        </span>
      )}
    </div>
  );
};

// العناوين التوضيحية (Captions) الملونة والديناميكية
const Captions = ({words, tall}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const size = tall ? 4 : 6;
  let now = words.findIndex((w, i) => !words[i + 1] || t < words[i + 1].s);
  const start = Math.floor(Math.max(now, 0) / size) * size;

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        bottom: tall ? 420 : 60,
        left: tall ? 40 : 340,
        right: 60,
        textAlign: 'center',
        fontSize: tall ? 64 : 50,
        fontWeight: 900,
        lineHeight: 1.5,
        color: '#ffffff',
        textShadow: '0 4px 16px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.8)',
        zIndex: 30,
      }}
    >
      {words.slice(start, start + size).map((w, i) => {
        const isCurrent = start + i === now;
        return (
          <span
            key={start + i}
            style={{
              color: isCurrent ? '#ffe600' : '#ffffff',
              display: 'inline-block',
              transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
              margin: '0 6px',
              transition: 'transform 0.1s ease',
              textDecoration: isCurrent ? 'underline' : 'none',
              textUnderlineOffset: '6px',
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// الخريطة التوضيحية (عند الحاجة)
const MapView = ({map, tall}) => {
  const f = useCurrentFrame();
  const [a, b] = map.points;
  const span = Math.max(Math.abs(a.lon - b.lon), Math.abs(a.lat - b.lat)) * 1.5 || 1;
  const xy = (p) => [
    400 + ((p.lon - (a.lon + b.lon) / 2) / span) * 600,
    250 - ((p.lat - (a.lat + b.lat) / 2) / span) * 350,
  ];
  const [p, q] = [xy(a), xy(b)];
  const k = interpolate(f, [10, 60], [0, 1], clamp);

  return (
    <svg
      viewBox="0 0 800 500"
      style={{
        position: 'absolute',
        width: tall ? '90%' : '55%',
        left: tall ? '5%' : '22%',
        top: tall ? '18%' : '14%',
        background: 'rgba(10, 16, 28, 0.9)',
        border: '2px solid rgba(244, 162, 97, 0.5)',
        borderRadius: 16,
        boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
        zIndex: 25,
      }}
    >
      {[...Array(9)].map((_, i) => (
        <path key={i} d={`M${i * 100} 0V500M0 ${i * 70}H800`} stroke="rgba(255,255,255,0.06)" />
      ))}
      <line
        x1={p[0]}
        y1={p[1]}
        x2={p[0] + (q[0] - p[0]) * k}
        y2={p[1] + (q[1] - p[1]) * k}
        stroke="#e63946"
        strokeWidth="6"
        strokeDasharray="12 6"
      />
      {[[p, a], [q, b]].map(([[x, y], pt], i) => (
        <g key={i} opacity={i && k < 1 ? 0.3 : 1}>
          <circle cx={x} cy={y} r={12 + (f % 15) / 3} fill="#e63946" />
          <text x={x} y={y - 25} fill="#fff" fontSize="26" fontWeight="700" textAnchor="middle">
            {pt.name}
          </text>
        </g>
      ))}
      <text x="400" y="470" fill="#f4a261" fontSize="26" fontWeight="700" textAnchor="middle">
        {map.title}
      </text>
    </svg>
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

  return (
    <AbsoluteFill style={{background: '#040608', fontFamily: 'Cairo, sans-serif'}}>
      <Audio src={staticFile('music.mp3')} volume={0.12} loop />
      {scenes.map((sc, index) => {
        const offset = from;
        from += sc.frames;

        // يظهر الراوي / وضعية الشخصية بنسبة 25% تقريباً من مشاهد الحلقة ولحظات التأثير الكبرى
        const showCharacter =
          sc.show_character !== undefined
            ? sc.show_character
            : index % 4 === 0 || sc.highlight || sc.shock || sc.interactive;

        const pose = getCharacterPose(sc, index);

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <Background sc={sc} />
            <AbsoluteFill
              style={{
                background:
                  'radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.65) 100%)',
                pointerEvents: 'none',
              }}
            />
            {sc.map && <MapView map={sc.map} tall={tall} />}
            {(sc.shock || sc.date) && (
              <ShockBadge shock={sc.shock} date={sc.date} tall={tall} />
            )}
            {showCharacter && <Character pose={pose} tall={tall} />}
            <Captions words={sc.words} tall={tall} />
            <Audio src={staticFile(sc.audio)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
