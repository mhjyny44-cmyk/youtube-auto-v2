import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';

const stripDiacritics = (txt: string) => (txt || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '');

export const TopProgressBar: React.FC<{totalFrames: number}> = ({totalFrames}) => {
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
          boxShadow: '0 0 12px rgba(245, 158, 11, 0.8)',
        }}
      />
    </div>
  );
};

export const SvgStickman: React.FC<{expression?: string; pose?: string; frame?: number}> = ({
  expression = 'happy',
  pose = 'explain',
  frame = 0,
}) => {
  return (
    <svg width="220" height="320" viewBox="0 0 200 300" style={{filter: 'drop-shadow(0px 8px 16px rgba(0,0,0,0.5))'}}>
      <circle cx="100" cy="60" r="35" fill="#f8fafc" stroke="#0f172a" strokeWidth="6" />
      {expression === 'shocked' ? (
        <>
          <circle cx="88" cy="55" r="5" fill="#0f172a" />
          <circle cx="112" cy="55" r="5" fill="#0f172a" />
          <ellipse cx="100" cy="75" rx="8" ry="12" fill="#0f172a" />
        </>
      ) : expression === 'angry' ? (
        <>
          <line x1="82" y1="48" x2="94" y2="54" stroke="#0f172a" strokeWidth="4" />
          <line x1="118" y1="48" x2="106" y2="54" stroke="#0f172a" strokeWidth="4" />
          <circle cx="88" cy="58" r="4" fill="#0f172a" />
          <circle cx="112" cy="58" r="4" fill="#0f172a" />
          <path d="M 88 78 Q 100 70 112 78" stroke="#0f172a" strokeWidth="4" fill="none" />
        </>
      ) : expression === 'scared' || expression === 'sad' ? (
        <>
          <circle cx="88" cy="55" r="4" fill="#0f172a" />
          <circle cx="112" cy="55" r="4" fill="#0f172a" />
          <path d="M 88 76 Q 100 68 112 76" stroke="#0f172a" strokeWidth="4" fill="none" />
        </>
      ) : (
        <>
          <circle cx="88" cy="55" r="4" fill="#0f172a" />
          <circle cx="112" cy="55" r="4" fill="#0f172a" />
          <path d="M 88 72 Q 100 82 112 72" stroke="#0f172a" strokeWidth="4" fill="none" />
        </>
      )}
      <line x1="100" y1="95" x2="100" y2="200" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
      {pose === 'point' ? (
        <>
          <line x1="100" y1="120" x2="160" y2="100" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
          <line x1="100" y1="120" x2="60" y2="160" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
        </>
      ) : pose === 'shrug' ? (
        <>
          <line x1="100" y1="120" x2="50" y2="90" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
          <line x1="100" y1="120" x2="150" y2="90" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="100" y1="120" x2="60" y2="150" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
          <line x1="100" y1="120" x2="140" y2="150" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      <line x1="100" y1="200" x2="70" y2="280" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
      <line x1="100" y1="200" x2="130" y2="280" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
};

const Background: React.FC<{type?: string}> = ({type}) => {
  switch (type) {
    case 'office':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, #1e293b 0%, #0f172a 100%)'}}>
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%', background: '#111827', borderTop: '4px solid #334155'}} />
        </div>
      );
    case 'street':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 30%, #312e81 0%, #0f172a 100%)'}}>
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: '35%', background: '#1e1b4b', borderTop: '4px dashed #f59e0b'}} />
        </div>
      );
    case 'vault':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, #374151 0%, #111827 100%)'}}>
          <div style={{position: 'absolute', inset: '10%', border: '8px solid #4b5563', borderRadius: 24, opacity: 0.3}} />
        </div>
      );
    case 'sky':
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 20%, #0284c7 0%, #0c4a6e 60%, #0f172a 100%)'}} />
      );
    case 'comic':
    default:
      return (
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, #7c2d12 0%, #18181b 100%)'}}>
          <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px', opacity: 0.08}} />
        </div>
      );
  }
};

const CharacterLayer: React.FC<{sc: any; frame: number; fps: number}> = ({sc, frame, fps}) => {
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
  const translateY = interpolate(intro, [0, 1], [150, 0]) + interpolate(outro, [0, 1], [150, 0]);

  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '12%',
        right: '8%',
        opacity,
        transform: `translateY(${translateY}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 20,
      }}
    >
      <Img
        src={staticFile('character.png')}
        style={{width: 320, height: 'auto', maxHeight: 480, objectFit: 'contain'}}
        onError={(e) => {
          (e.currentTarget as HTMLElement).style.display = 'none';
        }}
      />
    </div>
  );
};

export const SceneView: React.FC<{sc: any; index: number; tall: boolean}> = ({sc, index, tall}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scale = interpolate(frame, [0, sc.frames || 90], [1.0, 1.08], {
    extrapolateRight: 'clamp',
  });
  const cleanText = stripDiacritics(sc.text);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {sc.sfx && sc.sfx !== 'none' && (
        <Audio src={staticFile('sfx/whoosh.mp3')} volume={0.5} />
      )}
      {sc.audio && (
        <Audio src={staticFile(sc.audio)} />
      )}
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
      <div
        style={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
        }}
      >
        <SvgStickman expression={sc.expression} pose={sc.pose} frame={frame} />
      </div>
      <CharacterLayer sc={sc} frame={frame} fps={fps} />
      <div
        style={{
          position: 'absolute',
          bottom: tall ? '18%' : '10%',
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
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: '2px solid rgba(245, 158, 11, 0.4)',
            borderRadius: 20,
            padding: '16px 28px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(10px)',
            maxWidth: tall ? '90%' : '75%',
            textAlign: 'center',
          }}
        >
          <span
            dir="rtl"
            style={{
              fontSize: tall ? 44 : 40,
              fontWeight: 900,
              color: '#f8fafc',
              lineHeight: 1.5,
              textShadow: '0 2px 10px rgba(0,0,0,0.8)',
            }}
          >
            {cleanText}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Video: React.FC<{data: any; scenes: any[]; tall?: boolean}> = ({data, scenes, tall: isTallProp}) => {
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
