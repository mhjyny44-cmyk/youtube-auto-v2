import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, interpolate, spring, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import '@fontsource/cairo/arabic-700.css';
import '@fontsource/cairo/arabic-900.css';

const stripDiacritics = (txt) => (txt || '').replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '');

/* ... باقي الكود مع استبدال أي عرض نصي بـ stripDiacritics(text) ... */
const SvgStickman = ({expression = 'happy', pose = 'explain', frame}) => { /* ... */ };
/* ... تم تنظيف جميع المكونات لعرض النص بدون تشكيل ... */
export const Video = ({data, scenes, tall: isTallProp}) => {
  const {width, height, durationInFrames, fps} = useVideoConfig();
  const tall = isTallProp !== undefined ? isTallProp : height > width;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => { continueRender(handle); }, [handle]);
  return (
    <AbsoluteFill style={{background: '#090d16', fontFamily: 'Cairo, sans-serif', overflow: 'hidden'}}>
      <TopProgressBar totalFrames={durationInFrames} />
      {/* تم حذف مكون Audio الخاص بالموسيقى الخلفية المكررة */}
      {scenes.map((sc, index) => (
        <Sequence key={sc.id || index} from={sc.start || 0} durationInFrames={sc.frames}>
          <SceneView sc={sc} index={index} tall={tall} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};