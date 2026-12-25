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

// خلفية الرسم التوضيحي المطابق مع حركة كاميرا ناعمة (Zoom & Pan)
const SceneIllustration = ({sc}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const totalFrames = Math.max(1, sc.frames || 90);

  // تنويع زوايا الكاميرا بين الجمل
  const mode = (sc.id || 1) % 4;
  let zStart = 1.04, zEnd = 1.15, pXStart = -10, pXEnd = 10, pYStart = -5, pYEnd = 5;
  if (mode === 1) {
    zStart = 1.15; zEnd = 1.04; pXStart = 10; pXEnd = -10; pYStart = 5; pYEnd = -5;
  } else if (mode === 2) {
    zStart = 1.06; zEnd = 1.18; pXStart = -15; pXEnd = 5; pYStart = 8; pYEnd = -6;
  } else if (mode === 3) {
    zStart = 1.18; zEnd = 1.06; pXStart = 15; pXEnd = -5; pYStart = -6; pYEnd = 8;
  }

  const scale = interpolate(f, [0, totalFrames], [zStart, zEnd], clamp);
  const panX = interpolate(f, [0, totalFrames], [pXStart, pXEnd], clamp);
  const panY = interpolate(f, [0, totalFrames], [pYStart, pYEnd], clamp);
  const fadeIn = interpolate(f, [0, 6], [0.75, 1], clamp);

  const mediaSrc = sc.media || (sc.medias && sc.medias[0]) || null;

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#0e1117'}}>
      {mediaSrc ? (
        <Img
          key={mediaSrc}
          src={staticFile(mediaSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'contrast(1.12) brightness(0.92) saturate(1.1)',
            transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
            opacity: fadeIn,
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at center, #242b3b 0%, #0d111a 100%)',
          }}
        />
      )}

      {/* ملمس ورقي ووثائقي خفيف يحاكي أسلوب المؤرخ الصغير */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at center, rgba(230, 215, 185, 0.04) 0%, rgba(10, 14, 22, 0.6) 100%)',
          mixBlendMode: 'multiply',
          pointerEvents: 'none',
        }}
      />

      {/* تدرج سينمائي لضمان وضوح النصوص والشخصية */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(5,7,12,0.92) 0%, rgba(5,7,12,0.15) 45%, rgba(5,7,12,0.65) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// ظهور شخصية القناة الكرتونية بالشاص والوضعيات الست بنسبة 25% في يسار الشاشة
const CharacterBadge = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const floatY = Math.sin(f / 12) * 6;
  const width = tall ? 380 : 310;

  return (
    <div
      style={{
        position: 'absolute',
        left: tall ? 30 : 50,
        bottom: tall ? 280 : 40,
        width,
        transform: `translateY(${(1 - enter) * 140 + floatY}px) scale(${enter})`,
        transformOrigin: 'bottom left',
        zIndex: 40,
        filter: 'drop-shadow(0 14px 28px rgba(0,0,0,0.85))',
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

// تحديد وضعية الشخصية حسب المعنى الدرامي للجملة
const pickCharacterPose = (sc, index) => {
  if (sc.character_pose) return sc.character_pose;
  const t = (sc.text || '').toLowerCase();
  if (sc.shock || t.includes('صدم') || t.includes('مليار') || t.includes('رصاص') || t.includes('حرق')) {
    return 'char_shock.png';
  }
  if (t.includes('غضب') || t.includes('حرب') || t.includes('قتل') || t.includes('جحيم') || t.includes('إعدام')) {
    return 'char_angry.png';
  }
  if (t.includes('كيف') || t.includes('ماذا') || t.includes('تفكير') || t.includes('سؤال') || t.includes('هل')) {
    return 'char_think.png';
  }
  if (sc.date || sc.level || t.includes('هنا') || t.includes('انظر') || t.includes('المستوى')) {
    return 'char_point.png';
  }
  if (t.includes('شرح') || t.includes('أدرك') || t.includes('قانون') || t.includes('حقيقة')) {
    return 'char_explain.png';
  }
  const poses = ['character.png', 'char_point.png', 'char_shock.png', 'char_think.png', 'char_angry.png', 'char_explain.png'];
  return poses[index % poses.length];
};

// شريط عنوان الفصل / المستوى والملاحظات البارزة (Chapter & Level Banner)
const ChapterHeader = ({level, shock, date, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 14}});

  const titleText = level || shock;
  if (!titleText && !date) return null;

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? 90 : 45,
        right: tall ? 35 : 60,
        transform: `scale(${pop})`,
        transformOrigin: 'top right',
        background: 'rgba(12, 17, 28, 0.92)',
        borderRight: '6px solid #e76f51',
        borderTop: '1px solid rgba(244, 162, 97, 0.3)',
        borderBottom: '1px solid rgba(244, 162, 97, 0.3)',
        borderLeft: '1px solid rgba(244, 162, 97, 0.3)',
        borderRadius: '14px',
        padding: tall ? '14px 26px' : '10px 22px',
        backdropFilter: 'blur(14px)',
        boxShadow: '0 16px 36px rgba(0,0,0,0.7)',
        zIndex: 35,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
      }}
    >
      {titleText && (
        <span
          style={{
            fontSize: tall ? 44 : 32,
            fontWeight: 900,
            color: '#f4a261',
            textShadow: '0 2px 10px rgba(244,162,97,0.3)',
            letterSpacing: '0.5px',
          }}
        >
          {titleText}
        </span>
      )}
      {date && (
        <span
          style={{
            fontSize: tall ? 28 : 22,
            fontWeight: 700,
            color: '#e0e1dd',
          }}
        >
          📅 {date}
        </span>
      )}
    </div>
  );
};

// شريط الكلمات المنطوقة (Captions) المتصل والمتزامن بدقة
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
        bottom: tall ? 390 : 55,
        left: tall ? 35 : 330,
        right: 45,
        textAlign: 'center',
        fontSize: tall ? 62 : 46,
        fontWeight: 900,
        lineHeight: 1.45,
        color: '#ffffff',
        textShadow: '0 4px 18px rgba(0,0,0,0.98), 0 0 10px rgba(0,0,0,0.9)',
        zIndex: 30,
      }}
    >
      {words.slice(start, start + size).map((w, i) => {
        const isCurrent = start + i === now;
        return (
          <span
            key={start + i}
            style={{
              color: isCurrent ? '#f4a261' : '#ffffff',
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

        // ظهور الشخصية بنسبة 25% من الجمل (كل 4 جمل أو عند التحديد المباشر)
        const showCharacter =
          sc.show_character !== undefined ? sc.show_character : index % 4 === 0;

        const pose = pickCharacterPose(sc, index);

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <SceneIllustration sc={sc} />
            <ChapterHeader
              level={sc.level}
              shock={sc.shock}
              date={sc.date}
              tall={tall}
            />
            {showCharacter && <CharacterBadge pose={pose} tall={tall} />}
            <Captions words={sc.words || []} tall={tall} />
            {sc.audio && <Audio src={staticFile(sc.audio)} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
