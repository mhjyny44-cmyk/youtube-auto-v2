# Ready people, places and props
Look at `assets/cast.jpg` and `assets/places.jpg` first. One line loads everything:

`const Q = require('../../library/arab.js')` gives the engine (`Camera`, `C`, `S`, `F`, `CAST`) plus all functions below. Exact arguments stand at each function in `library/`. Shots to copy: `projects/example_mind_reader/story.js`.

In argument lists: `c` canvas, `cm` camera, `t` time, `o` options, `s` size, `x, y` pixels.

## People (`CAST`)
| Who | Name |
|---|---|
| Hero (change him to the user's own character) | `hero` |
| Father in thobe and red shemagh, mother, grandfather, grandmother | `abu`, `um`, `jad`, `jadda` |
| School guard, headmaster, teacher (man), teacher (woman), shopkeeper | `haris`, `mudeer`, `ustath`, `ustatha`, `baye3` |
| Men in black suits with dark glasses | `rajul`, `rajul2` |
| Bully (tall) | `fahad` |
| Boys | `salem`, `omar`, `ziad` (glasses), `yousef` (thobe) |
| Girls | `noor` (hijab), `layla`, `sara` |
| Others | `didi` (young woman), `debt` (man in green), `sci` (scientist), `king`, `rani` |

The older names in the example shots (maa, papa, nani, guard, sir, miss, meera, kabir...) already point at these people.

New person: copy a line in `library/arab.js` and change `skin` (fair, wheat, tan, brown, deep), `top` (hoodie, sweater, shirt, robe, varsity), colours and `hair` (short, messy, curly, long, bob, bun, bald, fringe). Add `...shemagh('red' | 'white')` or `...hijab(colour, darker)`, `under: beard(colour)`, `face: mous(colour)`, `glasses: true`, `deco: suitDeco(tie)`, `thobeDeco` or `abayaDeco(colour)`.

- `place(c, cm, who, {x,z}, pose, light)` stands someone in a 3D set.
- `fig(c, who, x, y, s, pose)` draws someone flat; `x, y` = between the feet. Heights at s = 1: hero 800, kid 880, tall 1035 pixels.
- `dfig(c, colour, alpha, fn, {rim, rx})` tints only the figures and adds a rim light: use it at night.
- `POSE.pointLaugh(t,i,dir)`, `bow(k,dir)`, `hands(t)`, `wave(t)`, `behind()`, `crossed()`; `groundSit`, `kneel`, `headHold`.
- **Arms:** hanging hand of a tall person `[±150,-350]`, of a kid `[±118,-275]`. For a raised hand or a pointing arm put the elbow down: `armR bend: 1`, `armL bend: -1`. A straight pointing arm needs the hand about 370 (kid) or 440 (tall) from the centre.

## Flat places (inside `view(c, {x,y,z,rot,sx,sy}, fn)`: x,y stays in the centre, z zooms)
| Place | Call |
|---|---|
| School front with open gate | `schoolGate(c,t,{time:'morning'|'day'|'night', sign, blur})` |
| City at night, lights can go out in a wave | `cityNight(c,t,{on: x => 0..1})` |
| Bedroom at night, door opens | `roomNight(c,t,{door:0..1, inDoor(c,x,y), blur})` |
| Majlis | `majlis(c,t,{time, blur})` |
| Old market | `souq(c,t,{time, blur})` |
| Classroom front with chalkboard | `boardWall(c,t,fn)` |
| Roof at sunset | `terrace(c,t,o)` |
| Block of flats, bed from above, yard at night | `building`, `bed`, `yard` |
| Inside his head | `voidBg(c,t,colours...)` |

`blur: 6-12` turns a place into a soft background for close-ups. `sky(c,time)` and `palm(c,x,y,s)` help to build new places.

## 3D sets (with `new Camera(...)`)
`classroom`, `seats`, `desk`, `chair` · `S.corridor` (hall with lockers) · `kitchen`, `nightKitchen`, `table` · `bus`, `busSeat`, `busSide` · `canteen`, `counter` · `hallA`, `stage`, `hallB`

## Props and effects
- **Story:** `suvFront`, `suv` (black cars), `key`, `palmUp` (open hand), `gateDoor` (big old door), `dallah`, `finjan`
- **Food:** paratha (use it as flat bread), plate, dish, tumbler, glass, samosa (sambousa), leaf
- **School and home:** paper, sheet, pen, bag, chess, crown, gasCyl, flame, clock, bulb
- **Mind:** `F.bubble` with `ICN` icons, ring, glow, brain, xray, monster, brokenHeart, heart, spark
- **Air and crowd:** smoke, puffs, eyes, mini · **Screen:** thumb, counter10, text (Arabic works, right to left)
