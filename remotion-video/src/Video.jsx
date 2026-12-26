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

// خلفية الرسم التوضيحي مع دخول حركي سريع (Spring Pop) وتفاعل صوتي وتحريك كاميرا مستمر
const SceneIllustration = ({sc}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const totalFrames = Math.max(1, sc.frames || 90);
  const currentTime = f / fps;

  // 1. دخول ديناميكي سريع (Spring Pop / Slide) خلال أول 0.3 ثانية (~9 إطارات)
  const enterSpring = spring({
    frame: f,
    fps,
    config: {damping: 14, mass: 0.7, stiffness: 180},
  });
  const popScale = interpolate(enterSpring, [0, 1], [1.08, 1.0], clamp);
  const slideY = interpolate(enterSpring, [0, 1], [18, 0], clamp);

  // 2. تحريك كاميرا مستمر طوال الجملة (Ken Burns: Zoom In / Pan)
  const mode = (sc.id || 1) % 4;
  let zStart = 1.0, zEnd = 1.12, pXStart = -8, pXEnd = 8, pYStart = -4, pYEnd = 4;
  if (mode === 1) {
    zStart = 1.12; zEnd = 1.02; pXStart = 8; pXEnd = -8; pYStart = 4; pYEnd = -4;
  } else if (mode === 2) {
    zStart = 1.02; zEnd = 1.15; pXStart = -12; pXEnd = 4; pYStart = 6; pYEnd = -4;
  } else if (mode === 3) {
    zStart = 1.14; zEnd = 1.04; pXStart = 12; pXEnd = -4; pYStart = -5; pYEnd = 6;
  }

  const baseScale = interpolate(f, [0, totalFrames], [zStart, zEnd], clamp);
  const panX = interpolate(f, [0, totalFrames], [pXStart, pXEnd], clamp);
  const panY = interpolate(f, [0, totalFrames], [pYStart, pYEnd], clamp);

  // 3. تفاعل نبض ذروة الصوت (Audio-Reactive Pulse: Scale 1.00 to 1.03 وتوهج خفيف)
  // نحسب ما إذا كان المعلق ينطق كلمة في الإطار الحالي مع نبض إيقاعي متزامن
  const words = sc.words || [];
  const isSpeaking = words.some(
    (w) => currentTime >= w.s - 0.04 && currentTime <= w.e + 0.04
  );
  const pulseSin = Math.sin((f * Math.PI) / 6); // نبض دوري سريع مع ضربات الكلمات
  const voicePulse = isSpeaking ? interpolate(pulseSin, [-1, 1], [1.0, 1.025]) : 1.0;
  const glowBrightness = isSpeaking ? interpolate(pulseSin, [-1, 1], [1.0, 1.08]) : 1.0;

  const finalScale = popScale * baseScale * voicePulse;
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
            filter: `contrast(1.15) brightness(${0.92 * glowBrightness}) saturate(1.12)`,
            transform: `scale(${finalScale}) translate(${panX}px, ${panY + slideY}px)`,
            transformOrigin: 'center center',
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at center, #2b3345 0%, #111520 100%)',
          }}
        />
      )}

      {/* توهج خفيف للإطار يتفاعل مع الصوت */}
      {isSpeaking && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 50px rgba(244, 162, 97, 0.18)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* ملمس ورقي محبب ووثائقي */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at center, rgba(245, 230, 200, 0.03) 0%, rgba(8, 12, 18, 0.55) 100%)',
          mixBlendMode: 'multiply',
          pointerEvents: 'none',
        }}
      />

      {/* تدرج سينمائي لضمان وضوح وقراءة النصوص */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(5,7,12,0.92) 0%, rgba(5,7,12,0.12) 45%, rgba(5,7,12,0.6) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// ظهور شخصية القناة بالشاص والوضعيات الست بنسبة 25% في يسار الشاشة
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

// تحديد وضعية الشخصية حسب المعنى الدرامي للقطة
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

// ملصق عنوان ورقي (White Sticker Badge) مع حواف بيضاء وظل ناعم بارز
const PaperStickerHeader = ({level, shock, date, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12, stiffness: 160}});

  const titleText = level || shock;
  if (!titleText && !date) return null;

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? 85 : 45,
        right: tall ? 35 : 60,
        transform: `scale(${pop}) rotate(-1.5deg)`,
        transformOrigin: 'top right',
        background: '#ffffff',
        border: '3px solid #f8f9fa',
        borderRadius: '16px',
        padding: tall ? '12px 28px' : '9px 24px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.35), 0 3px 8px rgba(0,0,0,0.22)',
        zIndex: 35,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      {/* شارة أيقونة صغيرة */}
      <div
        style={{
          background: '#e76f51',
          color: '#ffffff',
          borderRadius: '8px',
          padding: '2px 8px',
          fontSize: tall ? 24 : 18,
          fontWeight: 900,
        }}
      >
        {shock ? '⚠️' : '📌'}
      </div>

      <div style={{display: 'flex', flexDirection: 'column'}}>
        {titleText && (
          <span
            style={{
              fontSize: tall ? 38 : 28,
              fontWeight: 900,
              color: '#1a1f2c',
              lineHeight: 1.2,
              letterSpacing: '-0.3px',
            }}
          >
            {titleText}
          </span>
        )}
        {date && (
          <span
            style={{
              fontSize: tall ? 22 : 17,
              fontWeight: 700,
              color: '#6c757d',
              marginTop: '2px',
            }}
          >
            📅 {date}
          </span>
        )}
      </div>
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
        fontSize: tall ? 60 : 45,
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
              transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
              margin: '0 6px',
              transition: 'transform 0.08s ease',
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

        // ظهور شخصية القناة بالشاص بنسبة 25% (كل 4 لقطات أو بالتعيين)
        const showCharacter =
          sc.show_character !== undefined ? sc.show_character : index % 4 === 0;

        const pose = pickCharacterPose(sc, index);

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <SceneIllustration sc={sc} />
            <PaperStickerHeader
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
