import React, {useEffect, useMemo, useState} from 'react';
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

// تحديد الإيقاع ومدد اللقطات الديناميكية (من 1 ثانية إلى 3.5 ثوانٍ)
const getShotSlices = (sc) => {
  const totalFrames = sc.frames || 90;
  const t = (sc.text || '').toLowerCase();
  const isIntense =
    Boolean(sc.shock) ||
    Boolean(sc.interactive) ||
    /[؟?]/.test(t) ||
    [
      'كيف',
      'ماذا',
      'هل',
      'أين',
      'لماذا',
      'صدم',
      'مفاجأة',
      'كارثة',
      'رصاص',
      'موت',
      'اغتيال',
      'جحيم',
      'كابوس',
      'انفجار',
      'خطر',
      'هروب',
      'قنبلة',
      'صاعقة',
    ].some((k) => t.includes(k));

  // إيقاع سريع (1 إلى 1.5 ثانية = 30 إلى 45 إطاراً) في الأسئلة والمفاجآت والذروة
  // إيقاع أهدأ (2.5 إلى 3.5 ثوانٍ = 75 إلى 105 إطارات) في الشرح والتفاصيل
  const [minDur, maxDur] = isIntense ? [30, 45] : [75, 105];

  const slices = [];
  let remaining = totalFrames;
  let cursor = 0;
  let idx = 0;

  while (remaining > 0) {
    if (remaining <= maxDur) {
      slices.push({start: cursor, duration: remaining, index: idx});
      break;
    }

    // تنويع طفيف في مدة اللقطات داخل النطاق لمحاكاة المونتاج السينمائي البشري
    const varianceFactor = ((idx * 37) % 100) / 100;
    let dur = Math.round(minDur + (maxDur - minDur) * varianceFactor);
    dur = Math.max(minDur, Math.min(dur, maxDur));

    if (remaining - dur < minDur) {
      dur = Math.floor(remaining / 2);
    }

    slices.push({start: cursor, duration: dur, index: idx});
    cursor += dur;
    remaining -= dur;
    idx++;
  }

  return slices;
};

// حركة الكاميرا المستمرة وتبديل اللقطات بإيقاع حر وديناميكي (1 إلى 3.5 ثوانٍ)
const Background = ({sc}) => {
  const f = useCurrentFrame();
  const slices = useMemo(() => getShotSlices(sc), [sc]);

  const activeSlice =
    slices.find((s) => f >= s.start && f < s.start + s.duration) ||
    slices[slices.length - 1];

  const subIndex = activeSlice ? activeSlice.index : 0;
  const shotStart = activeSlice ? activeSlice.start : 0;
  const shotDur = Math.max(1, activeSlice ? activeSlice.duration : 90);
  const localFrame = Math.max(0, f - shotStart);

  const medias =
    sc.medias && sc.medias.length > 0 ? sc.medias : sc.media ? [sc.media] : [];
  const currentMedia =
    medias.length > 0 ? medias[subIndex % medias.length] : null;

  // تنويع زوايا وزووم الكاميرا حسب اللقطة
  const mode = (sc.id + subIndex) % 4;
  let zStart = 1.05,
    zEnd = 1.18,
    pXStart = -15,
    pXEnd = 15,
    pYStart = -8,
    pYEnd = 8;
  if (mode === 1) {
    zStart = 1.18;
    zEnd = 1.05;
    pXStart = 15;
    pXEnd = -15;
    pYStart = 8;
    pYEnd = -8;
  } else if (mode === 2) {
    zStart = 1.08;
    zEnd = 1.2;
    pXStart = -20;
    pXEnd = 5;
    pYStart = 10;
    pYEnd = -10;
  } else if (mode === 3) {
    zStart = 1.2;
    zEnd = 1.08;
    pXStart = 20;
    pXEnd = -5;
    pYStart = -10;
    pYEnd = 10;
  }

  const scale = interpolate(localFrame, [0, shotDur], [zStart, zEnd], clamp);
  const panX = interpolate(localFrame, [0, shotDur], [pXStart, pXEnd], clamp);
  const panY = interpolate(localFrame, [0, shotDur], [pYStart, pYEnd], clamp);
  const opacity = interpolate(
    localFrame,
    [0, Math.min(8, Math.floor(shotDur * 0.25))],
    [0.65, 1],
    clamp
  );

  const style = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    filter: 'contrast(1.15) brightness(0.85)',
    transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
    opacity,
    transition: 'opacity 0.2s ease-in',
  };

  if (!currentMedia) {
    return (
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at center, #1e2638 0%, #080a10 100%)',
        }}
      />
    );
  }

  return currentMedia.endsWith('.mp4') ? (
    <OffthreadVideo key={currentMedia} muted src={staticFile(currentMedia)} style={style} />
  ) : (
    <Img key={currentMedia} src={staticFile(currentMedia)} style={style} />
  );
};

// ظهور وضعيات شخصية القناة في الجانب الأيسر مع حركة عائمة وانبثاق ناعم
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

// تحديد وضعية الشخصية حسب السياق والدراما
const getCharacterPose = (sc, index) => {
  if (sc.character_pose) return sc.character_pose;
  const text = (sc.text || '').toLowerCase();

  if (
    sc.shock ||
    text.includes('صدم') ||
    text.includes('مليار') ||
    text.includes('كابوس') ||
    text.includes('كارثة') ||
    text.includes('رصاصة')
  ) {
    return 'char_shock.png';
  }
  if (
    text.includes('غضب') ||
    text.includes('حرب') ||
    text.includes('رصاص') ||
    text.includes('انتقام') ||
    text.includes('جحيم') ||
    text.includes('إعدام') ||
    text.includes('اغتال') ||
    text.includes('فجر')
  ) {
    return 'char_angry.png';
  }
  if (
    text.includes('كيف') ||
    text.includes('ماذا لو') ||
    text.includes('فكرة') ||
    text.includes('حسابات') ||
    text.includes('سؤال') ||
    text.includes('هل') ||
    text.includes('تفكير')
  ) {
    return 'char_think.png';
  }
  if (
    sc.date ||
    sc.map ||
    text.includes('هنا') ||
    text.includes('انظر') ||
    text.includes('أول') ||
    text.includes('رقم') ||
    sc.interactive
  ) {
    return 'char_point.png';
  }
  if (
    text.includes('شرح') ||
    text.includes('بداية') ||
    text.includes('قصة') ||
    text.includes('أدرك') ||
    text.includes('تاريخ') ||
    text.includes('قانون')
  ) {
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

// العناوين التوضيحية (Captions) المتصلة والديناميكية
const Captions = ({words, tall}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const size = tall ? 5 : 7;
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

// الخريطة التوضيحية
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

        const showCharacter =
          sc.show_character !== undefined
            ? sc.show_character
            : index % 3 === 0 || sc.highlight || sc.shock || sc.interactive;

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
