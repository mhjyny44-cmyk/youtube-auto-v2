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

// خلفية الرسم التوضيحي الكرتوني مع حركات كاميرا متناوبة ودخول مرن وتفاعل صوتي
const SceneIllustration = ({sc, index}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const totalFrames = Math.max(1, sc.frames || 90);
  const currentTime = f / fps;

  // 1. دخول ديناميكي سريع (Spring Pop) خلال أول 0.3 ثانية
  const enterSpring = spring({
    frame: f,
    fps,
    config: {damping: 14, mass: 0.7, stiffness: 180},
  });
  const popScale = interpolate(enterSpring, [0, 1], [1.08, 1.0], clamp);
  const slideY = interpolate(enterSpring, [0, 1], [18, 0], clamp);

  // 2. تنويع حركات الكاميرا الـ 5 المبرمجة بحيث لا تتكرر حركتان متتاليتان
  const mode = (index !== undefined ? index : (sc.id || 1) - 1) % 5;
  let baseScale = 1.0;
  let panX = 0;
  let panY = 0;
  let rotateDeg = 0;

  if (mode === 0) {
    // 1. تقريب ناعم (Zoom In) من 1.0 إلى 1.12
    baseScale = interpolate(f, [0, totalFrames], [1.0, 1.12], clamp);
  } else if (mode === 1) {
    // 2. تبعيد كاشف (Zoom Out) من 1.14 إلى 1.0
    baseScale = interpolate(f, [0, totalFrames], [1.14, 1.0], clamp);
  } else if (mode === 2) {
    // 3. تحريك أفقي (Pan Left / Right) مع تكبير 1.08 لتجنب الحواف السوداء
    baseScale = 1.08;
    const isEven = index % 2 === 0;
    panX = interpolate(f, [0, totalFrames], isEven ? [-22, 22] : [22, -22], clamp);
  } else if (mode === 3) {
    // 4. دفعة صدمة سريعة (Impact Punch) من 1.12 إلى 1.02 في أول 0.25 ثانية (~8 إطارات)
    const punchFrames = Math.min(8, totalFrames);
    if (f <= punchFrames) {
      baseScale = interpolate(f, [0, punchFrames], [1.12, 1.02], clamp);
    } else {
      baseScale = interpolate(f, [punchFrames, totalFrames], [1.02, 1.06], clamp);
    }
  } else if (mode === 4) {
    // 5. انجراف مائل خفيف (Subtle Tilt Drift) بزاوية -1.5 إلى +1.5 درجة
    baseScale = 1.06;
    rotateDeg = interpolate(f, [0, totalFrames], [-1.5, 1.5], clamp);
  }

  // 3. تفاعل نبض ذروة الصوت (Audio-Reactive Pulse)
  const words = sc.words || [];
  const isSpeaking = words.some(
    (w) => currentTime >= w.s - 0.04 && currentTime <= w.e + 0.04
  );
  const pulseSin = Math.sin((f * Math.PI) / 6);
  const voicePulse = isSpeaking ? interpolate(pulseSin, [-1, 1], [1.0, 1.025]) : 1.0;
  const glowBrightness = isSpeaking ? interpolate(pulseSin, [-1, 1], [1.0, 1.08]) : 1.0;

  const finalScale = popScale * baseScale * voicePulse;
  const mediaSrc = sc.media || (sc.medias && sc.medias[0]) || null;

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#fffbeb'}}>
      {mediaSrc ? (
        <Img
          key={mediaSrc}
          src={staticFile(mediaSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: `contrast(1.08) brightness(${1.0 * glowBrightness}) saturate(1.15)`,
            transform: `scale(${finalScale}) translate(${panX}px, ${panY + slideY}px) rotate(${rotateDeg}deg)`,
            transformOrigin: 'center center',
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at center, #fef08a 0%, #fde047 100%)',
          }}
        />
      )}

      {/* توهج ضوئي مبهج يتفاعل مع الصوت */}
      {isSpeaking && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 45px rgba(255, 183, 3, 0.25)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* تدرج سينمائي لطيف لضمان وضوح قراءة النصوص مع عدم إظلام المشهد */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.3) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// كلمة التأثير المركزية الكبيرة (Center Impact Word)
const CenterImpactWord = ({sc, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const word = sc.center_word || sc.shock;
  if (!word) return null;

  const pop = spring({
    frame: f,
    fps,
    config: {damping: 10, mass: 0.5, stiffness: 200},
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: '42%',
        left: '50%',
        transform: `translate(-50%, -50%) scale(${pop})`,
        zIndex: 38,
        textAlign: 'center',
        pointerEvents: 'none',
        width: '90%',
      }}
    >
      <span
        style={{
          fontFamily: 'Cairo, sans-serif',
          fontSize: tall ? 72 : 60,
          fontWeight: 900,
          color: '#ffb703',
          WebkitTextStroke: '3px #000000',
          textShadow: '0 8px 24px rgba(0,0,0,0.9), 4px 4px 0px #000, -4px -4px 0px #000, 4px -4px 0px #000, -4px 4px 0px #000',
          display: 'inline-block',
          padding: '6px 20px',
          letterSpacing: '1px',
          lineHeight: 1.2,
        }}
      >
        {word}
      </span>
    </div>
  );
};

// ظهور شخصية القناة بالشاص بنسبة 25% في يسار الشاشة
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

const pickCharacterPose = (sc, index) => {
  if (sc.character_pose) return sc.character_pose;
  const t = (sc.text || '').toLowerCase();
  if (sc.shock || t.includes('صدم') || t.includes('مفاجأة') || t.includes('سرعة')) {
    return 'char_shock.png';
  }
  if (t.includes('غضب') || t.includes('عملاق') || t.includes('تحدي')) {
    return 'char_angry.png';
  }
  if (t.includes('كيف') || t.includes('فكرت') || t.includes('سؤال')) {
    return 'char_think.png';
  }
  if (sc.date || sc.level || t.includes('مرحبا') || t.includes('انظر')) {
    return 'char_point.png';
  }
  if (t.includes('خطة') || t.includes('نجح') || t.includes('بطل')) {
    return 'char_explain.png';
  }
  const poses = ['character.png', 'char_point.png', 'char_shock.png', 'char_think.png', 'char_angry.png', 'char_explain.png'];
  return poses[index % poses.length];
};

// بطاقة العنوان أعلى الشاشة بتصميم ملصق ورقي أبيض (White Sticker Badge)
const PaperStickerHeader = ({level, shock, date, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12, stiffness: 160}});

  const titleText = level || (shock && !level ? shock : null);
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
        border: '4px solid #ffffff',
        borderRadius: '16px',
        padding: tall ? '10px 24px' : '8px 20px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.35), 0 3px 8px rgba(0,0,0,0.22)',
        zIndex: 35,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <div
        style={{
          background: '#ffb703',
          color: '#000000',
          borderRadius: '8px',
          padding: '2px 8px',
          fontSize: tall ? 22 : 18,
          fontWeight: 900,
        }}
      >
        📌
      </div>

      <div style={{display: 'flex', flexDirection: 'column'}}>
        {titleText && (
          <span
            style={{
              fontSize: tall ? 34 : 26,
              fontWeight: 900,
              color: '#1a1f2c',
              lineHeight: 1.2,
            }}
          >
            {titleText}
          </span>
        )}
        {date && (
          <span
            style={{
              fontSize: tall ? 20 : 16,
              fontWeight: 700,
              color: '#555555',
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

// شريط الكلمات المنطوقة (Captions)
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
              color: isCurrent ? '#ffb703' : '#ffffff',
              display: 'inline-block',
              transform: isCurrent ? 'scale(1.12)' : 'scale(1)',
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

        // ظهور شخصية القناة بالشاص بنسبة 25% (كل 4 لقطات)
        const showCharacter =
          sc.show_character !== undefined ? sc.show_character : index % 4 === 0;

        const pose = pickCharacterPose(sc, index);

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <SceneIllustration sc={sc} index={index} />
            <PaperStickerHeader
              level={sc.level}
              shock={sc.shock}
              date={sc.date}
              tall={tall}
            />
            <CenterImpactWord sc={sc} tall={tall} />
            {showCharacter && <CharacterBadge pose={pose} tall={tall} />}
            <Captions words={sc.words || []} tall={tall} />
            {sc.audio && <Audio src={staticFile(sc.audio)} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
