import React from 'react';
import {Composition, staticFile} from 'remotion';
import {Video} from './Video';

const load = async () => (await fetch(staticFile('data.json'))).json();
const total = (s) => s.reduce((a, x) => a + x.frames, 0);

const meta = (tall) => async () => {
  const data = await load();
  const scenes = data.scenes || [];
  return {durationInFrames: Math.max(30, total(scenes)), props: {data, scenes, tall}};
};

export const Root = () => (
  <>
    {/* المقاس العمودي 9:16 للفيديوهات القصيرة (Shorts / Reels / TikTok) */}
    <Composition
      id="Short"
      component={Video}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={900}
      defaultProps={{data: null, scenes: [], tall: true}}
      calculateMetadata={meta(true)}
    />
    {/* المقاس الأفقي 16:9 لفيديوهات اليوتيوب الطويلة */}
    <Composition
      id="Long"
      component={Video}
      fps={30}
      width={1920}
      height={1080}
      durationInFrames={900}
      defaultProps={{data: null, scenes: [], tall: false}}
      calculateMetadata={meta(false)}
    />
  </>
);
