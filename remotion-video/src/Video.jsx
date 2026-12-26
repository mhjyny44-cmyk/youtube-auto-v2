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

// شريط توثيق الكاميرا الواقعي (REC • BODYCAM)
const BodycamOverlay = () => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 15) % 2 === 0;
  return (
    <div
      style={{
        position: 'absolute',
        top: 40,
        left: 45,
        zIndex: 45,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        background: 'rgba(0, 0, 0, 0.70)',
        padding: '8px 16px',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        color: '#ffffff',
        fontFamily: 'monospace, sans-serif',
        fontSize: '20px',
        fontWeight: 'bold',
        letterSpacing: '2px',
        boxShadow: '0 4px 14px rgba(0,0,0,0.6)',
      }}
    >
      <div
        style={{
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          backgroundColor: '#ff1e1e',
          opacity: blink ? 1 : 0.2,
          boxShadow: blink ? '0 0 10px #ff1e1e' : 'none',
        }}
      />
      <span>REC • BODYCAM</span>
    </div>
  );
};

// حركة الكاميرا المتغيرة وفق معيار موشن خام (P4: Zoom/Pan/Drift)
const SceneIllustration = ({sc, index}) => {
  const f = useCurrentFrame();
  const totalFrames = Math.max(1, sc.frames || 90);
  const mode = (index !== undefined ? index : 0) % 4;
  
  let baseScale = 1.0;
  let panX = 0;
  let panY = 0;

  if (mode === 0) {
    // Zoom-in تدريجي
    baseScale = interpolate(f, [0, totalFrames], [1.0, 1.12], clamp);
  } else if (mode === 1) {
    // Zoom-out تدريجي
    baseScale = interpolate(f, [0, totalFrames], [1.14, 1.02], clamp);
  } else if (mode === 2) {
    // Pan أفقي سلس
    baseScale = 1.08;
    panX = interpolate(f, [0, totalFrames], [-20, 20], clamp);
  } else {
    // Punch-in سريع ثم ثبات سينمائي
    baseScale = f < 10 ? interpolate(f, [0, 10], [1.15, 1.05], clamp) : 1.05;
  }

  const mediaSrc = sc.media || (sc.medias && sc.medias[0]) || null;

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#05070a'}}>
      {mediaSrc ? (
        <OffthreadVideo
          key={mediaSrc}
          src={staticFile(mediaSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${baseScale}) translate(${panX}px, ${panY}px)`,
          }}
          muted
        />
      ) : (
        <AbsoluteFill style={{background: '#0d131f'}} />
      )}

      {/* تدرج سينمائي لحماية وضوح النصوص والتيبوغرافيا العربية */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.5) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// كلمة التأثير المركزية (Center Impact Word) لحظات الذروة والمفاجأة
const CenterImpactWord = ({sc, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const word = sc.center_word || sc.shock;
  if (!word) return null;

  const pop = spring({
    frame: f,
    fps,
    config: {damping: 10, mass: 0.5, stiffness: 220},
  });

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: '40%',
        left: '50%',
        transform: `translate(-50%, -50%) scale(${pop})`,
        zIndex: 40,
        textAlign: 'center',
        pointerEvents: 'none',
        width: '90%',
      }}
    >
      <span
        style={{
          fontFamily: 'Cairo, sans-serif',
          fontSize: tall ? 68 : 56,
          fontWeight: 900,
          color: '#ffc300',
          WebkitTextStroke: '3px #000000',
          textShadow: '0 8px 30px rgba(0,0,0,0.95), 4px 4px 0px #000, -4px -4px 0px #000',
          display: 'inline-block',
          padding: '6px 20px',
          lineHeight: 1.25,
        }}
      >
        {word}
      </span>
    </div>
  );
};

// حضور شخصية القناة بالشاص بنسبة 25% مع ارتداد وانبثاق متناسق
const CharacterBadge = ({pose, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const floatY = Math.sin(f / 12) * 5;
  const width = tall ? 380 : 320;

  return (
    <div
      style={{
        position: 'absolute',
        left: tall ? 30 : 60,
        bottom: tall ? 260 : 40,
        width,
        transform: `translateY(${(1 - enter) * 120 + floatY}px) scale(${enter})`,
        transformOrigin: 'bottom left',
        zIndex: 42,
        filter: 'drop-shadow(0 16px 30px rgba(0,0,0,0.9))',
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

// بطاقة العنوان بالأعلى (Sticker Badge)
const PaperStickerHeader = ({level, shock, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12, stiffness: 180}});

  const titleText = level || shock || null;
  if (!titleText) return null;

  return (
    <div
      dir="rtl"
      style={{
        position: 'absolute',
        top: tall ? 80 : 40,
        right: tall ? 30 : 50,
        transform: `scale(${pop}) rotate(-1deg)`,
        transformOrigin: 'top right',
        background: '#ffffff',
        borderRadius: '14px',
        padding: tall ? '10px 22px' : '8px 18px',
        boxShadow: '0 12px 28px rgba(0,0,0,0.45)',
        zIndex: 44,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <div
        style={{
          background: '#d90429',
          color: '#ffffff',
          borderRadius: '8px',
          padding: '2px 8px',
          fontSize: tall ? 22 : 18,
          fontWeight: 900,
        }}
      >
        🚨
      </div>
      <span
        style={{
          fontSize: tall ? 30 : 24,
          fontWeight: 900,
          color: '#111827',
          fontFamily: 'Cairo, sans-serif',
        }}
      >
        {titleText}
      </span>
    </div>
  );
};

// الكابشن المضيء كلمة بكلمة (Word-Lit Caption Composition)
// يظهر كامل الجملة خافتة، ويضيء الكلمة المنطوقة بدقة عند نطقها
const WordLitCaption = ({words, tall}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const currentTime = f / fps;

  if (!words || words.length === 0) return null;

  // تقسيم الكلمات لمجموعات مقروءة تتناسب مع مساحة العرض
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
        bottom: tall ? 370 : 60,
        left: tall ? 30 : 360,
        right: 40,
        textAlign: 'center',
        zIndex: 43,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: tall ? '10px 14px' : '8px 12px',
        fontFamily: 'Cairo, sans-serif',
        fontFeatureSettings: '"liga" 1, "calt" 1',
      }}
    >
      {currentChunk.map((w, idx) => {
        const realIdx = chunkStart + idx;
        const isCurrent = currentTime >= w.s && currentTime <= (w.e + 0.05);
        const isPast = currentTime > w.e + 0.05;

        let color = 'rgba(255, 255, 255, 0.40)';
        let scale = 1.0;
        let textShadow = '0 2px 8px rgba(0,0,0,0.8)';

        if (isCurrent) {
          color = '#ffdd00';
          scale = 1.15;
          textShadow = '0 0 16px rgba(255, 221, 0, 0.85), 0 4px 14px rgba(0,0,0,0.95)';
        } else if (isPast) {
          color = '#ffffff';
        }

        return (
          <span
            key={realIdx}
            style={{
              color,
              fontSize: tall ? 52 : 44,
              fontWeight: 900,
              transform: `scale(${scale})`,
              transition: 'transform 0.06s ease, color 0.06s ease',
              display: 'inline-block',
              textShadow,
              letterSpacing: '0.5px',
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

  return (
    <AbsoluteFill style={{background: '#040608', fontFamily: 'Cairo, sans-serif'}}>
      <Audio src={staticFile('music.mp3')} volume={0.10} loop />
      <BodycamOverlay />
      {scenes.map((sc, index) => {
        const offset = from;
        from += sc.frames;

        // حضور شخصية الشاص بنسبة 25% (كل 4 لقطات)
        const showCharacter =
          sc.show_character !== undefined ? sc.show_character : index % 4 === 0;

        const poses = ['character.png', 'char_point.png', 'char_shock.png', 'char_think.png', 'char_angry.png', 'char_explain.png'];
        const pose = sc.character_pose || poses[index % poses.length];

        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <SceneIllustration sc={sc} index={index} />
            <PaperStickerHeader level={sc.level} shock={sc.shock} tall={tall} />
            <CenterImpactWord sc={sc} tall={tall} />
            {showCharacter && <CharacterBadge pose={pose} tall={tall} />}
            <WordLitCaption words={sc.words || []} tall={tall} />
            {sc.audio && <Audio src={staticFile(sc.audio)} volume={1.0} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
