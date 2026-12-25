import React from 'react';
import {Composition, staticFile} from 'remotion';
import {Video} from './Video';

const load = async () => (await fetch(staticFile('data.json'))).json();
const total = (s) => s.reduce((a, x) => a + x.frames, 0);

// مقاطع Shorts: تبدأ من كل مشهد highlight وتمتد من 45 إلى 58 ثانية (~1750 إطاراً)
const clip = (scenes, n) => {
  let i = scenes.findIndex((s) => s.highlight === n);
  if (i < 0) i = Math.floor(((n - 1) * scenes.length) / 3);
  const out = [];
  for (const s of scenes.slice(i)) {
    if (total(out) + s.frames > 1750) break;
    out.push(s);
  }
  return out;
};

const meta = (n) => async () => {
  const data = await load();
  const scenes = n ? clip(data.scenes, n) : data.scenes;
  return {durationInFrames: total(scenes), props: {data, scenes}};
};

export const Root = () => (
  <>
    {[0, 1, 2, 3].map((n) => (
      <Composition key={n} id={n ? `Short${n}` : 'Long'} component={Video} fps={30}
        width={n ? 1080 : 1920} height={n ? 1920 : 1080} durationInFrames={30}
        defaultProps={{data: null, scenes: []}} calculateMetadata={meta(n)} />
    ))}
  </>
);
