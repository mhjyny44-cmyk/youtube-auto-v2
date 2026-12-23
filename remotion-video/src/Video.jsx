import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, interpolate,
  useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';
import '@fontsource/cairo/latin-700.css';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const panel = {background: 'rgba(8,12,10,.82)', border: '2px solid #7dffb0', borderRadius: 8, color: '#fff'};

const Background = ({sc}) => {
  const f = useCurrentFrame();
  const style = {width: '100%', height: '100%', objectFit: 'cover',
    filter: 'grayscale(.75) contrast(1.15) brightness(.75)',
    transform: `scale(${interpolate(f, [0, sc.frames], [1.04, 1.14])})`};
  if (!sc.media) return <AbsoluteFill style={{background: 'radial-gradient(circle,#26352d,#050706)'}} />;
  return sc.media.endsWith('.mp4')
    ? <OffthreadVideo muted src={staticFile(sc.media)} style={style} />
    : <Img src={staticFile(sc.media)} style={style} />;
};

const CCTV = ({date, offset}) => {
  const f = useCurrentFrame();
  const t = Math.floor((offset + f) / 30);
  const clock = [t / 3600, (t / 60) % 60, t % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':');
  return (
    <AbsoluteFill style={{color: '#fff', fontSize: 34, fontWeight: 700}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 2px,transparent 2px 5px)'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 220px 60px #000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, height: 90, top: `${(f * 0.7) % 110}%`,
        background: 'linear-gradient(transparent,rgba(180,255,210,.08),transparent)'}} />
      <div style={{position: 'absolute', top: 60, left: 50}}>
        <span style={{color: '#ff3b30', opacity: f % 30 < 18 ? 1 : 0.2}}>● </span>REC · CAM 04
      </div>
      <div style={{position: 'absolute', top: 60, right: 50, textAlign: 'right'}}>
        <div>{date}</div><div>{clock}</div>
        <div dir="rtl" style={{fontSize: 26, color: '#ffd60a'}}>مشهد تمثيلي</div>
      </div>
    </AbsoluteFill>
  );
};

const Evidence = ({ev, tall}) => {
  const f = useCurrentFrame();
  return (
    <div dir="rtl" style={{...panel, position: 'absolute', right: tall ? 140 : 60, top: tall ? 330 : 280,
      width: tall ? 800 : 500, padding: 28, textAlign: 'center',
      transform: `translateX(${interpolate(f, [0, 14], [1100, 0], clamp)}px)`}}>
      <div style={{fontSize: 28, color: '#7dffb0'}}>دليل</div>
      {ev.image && <Img src={staticFile(`evidence/${ev.image}`)} style={{width: '100%', height: 280, objectFit: 'cover'}} />}
      <div style={{fontSize: 42, fontWeight: 900}}>{ev.title}</div>
      <div style={{fontSize: 30}}>{ev.note}</div>
    </div>
  );
};

// خريطة توضيحية مرسومة من الإحداثيات (بدون خدمة خرائط خارجية)
const MapView = ({map, tall}) => {
  const f = useCurrentFrame();
  const [a, b] = map.points;
  const span = Math.max(Math.abs(a.lon - b.lon), Math.abs(a.lat - b.lat)) * 1.5;
  const xy = (p) => [400 + ((p.lon - (a.lon + b.lon) / 2) / span) * 600,
                     250 - ((p.lat - (a.lat + b.lat) / 2) / span) * 350];
  const [p, q] = [xy(a), xy(b)];
  const k = interpolate(f, [15, 90], [0, 1], clamp);
  return (
    <svg viewBox="0 0 800 500" style={{...panel, position: 'absolute', width: tall ? 940 : 900,
      left: tall ? 70 : 60, top: tall ? 340 : 230}}>
      {[...Array(9)].map((_, i) => <path key={i} d={`M${i * 100} 0V500M0 ${i * 70}H800`} stroke="#7dffb022" />)}
      <line x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * k} y2={p[1] + (q[1] - p[1]) * k}
        stroke="#ff453a" strokeWidth="6" strokeDasharray="14 8" />
      {[[p, a], [q, b]].map(([[x, y], pt], i) => (
        <g key={i} opacity={i && k < 1 ? 0.3 : 1}>
          <circle cx={x} cy={y} r={11 + (f % 20) / 4} fill="#ff453a" />
          <text x={x} y={y - 30} fill="#fff" fontSize="30" textAnchor="middle" direction="rtl">{pt.name}</text>
        </g>
      ))}
      <text x="400" y="480" fill="#7dffb0" fontSize="28" textAnchor="middle" direction="rtl">{map.title} (رسم توضيحي)</text>
    </svg>
  );
};

const Captions = ({words, tall}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const size = tall ? 4 : 6;
  let now = words.findIndex((w, i) => !words[i + 1] || t < words[i + 1].s);
  const start = Math.floor(Math.max(now, 0) / size) * size;
  return (
    <div dir="rtl" style={{position: 'absolute', bottom: tall ? 430 : 70, left: 60, right: 60, textAlign: 'center',
      fontSize: tall ? 76 : 62, fontWeight: 900, lineHeight: 1.6, color: '#fff', textShadow: '0 4px 12px #000, 0 0 6px #000'}}>
      {words.slice(start, start + size).map((w, i) => (
        <span key={start + i} style={{color: start + i === now ? '#ffd60a' : '#fff'}}>{w.w} </span>
      ))}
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
  let date = data.date;
  // التاريخ يستمر من آخر مشهد حدّده، حتى داخل الـShorts
  const dates = data.scenes.map((s) => (date = s.date || date));
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: 'Cairo, sans-serif'}}>
      <Audio src={staticFile('music.mp3')} volume={0.1} loop />
      {scenes.map((sc) => {
        const offset = from;
        from += sc.frames;
        return (
          <Sequence key={sc.id} from={offset} durationInFrames={sc.frames}>
            <Background sc={sc} />
            <CCTV date={dates[sc.id - 1]} offset={offset} />
            {sc.map ? <MapView map={sc.map} tall={tall} /> : sc.evidence && <Evidence ev={sc.evidence} tall={tall} />}
            <Captions words={sc.words} tall={tall} />
            <Audio src={staticFile(sc.audio)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
