---
name: animate
description: Make a short animated vertical video from a reference the user drags in (an image or a video) and whatever they ask for. Claude brings the reference to life with code, or builds a new scene from its real textures, then renders an mp4. Use when the user types /animate, drops in a reference and asks for a video "in this style", or wants any idea animated with a look to match.
---

# /animate

The user gives two things: a reference (an image or a video) and what they want. You make a 9:16 video (1080x1920) that looks like the reference. Everything is code: one web page plus `render.js`. No image or video AI, nothing to pay for.

One-time setup: Node.js 22+, FFmpeg, and `npm i puppeteer` in this skill's folder. In the Claude app (no terminal), build `scene.html` and show it as a live page in the chat. The user turns it into an mp4 later in Claude Code with step 5.

## Why pixels, not drawings
Shapes drawn from scratch in code look flat next to a real picture (tested 08/12/2026: a hand-drawn Great Wave read as a blue dome). Moving the reference's own pixels keeps every brush mark, texture and colour. Draw from scratch only the few new things the story needs, in the reference's palette and line. When a whole scene must be drawn, use `kit.js` and section 2b: clean code shapes are what look flat, not drawing itself.

## 1. Read the reference
- Video: take one sharp frame for the look, and measure the pace: `ffmpeg -i ref.mp4 -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep -c pts_time` cuts, divided by its length.
- Use the largest copy you can get. The 9:16 window must be at least 1080 px wide in source pixels, or it goes soft.
- Write `style.md`: palette (sample the real colours), line weight and colour, texture, how things enter, and the one thing that makes this look.

## 2. Pick the mode
- **Bring it to life** (default for a painting, an illustration or a scene): the reference itself moves. A WebGL shader displaces only the parts that should move (water, sky, fabric, foliage), found by colour masks. A slow pan or push across a 9:16 window tells the story. New story elements sit on top, drawn in its style.
- **New scene from its textures** (when the subject must change completely): cut real texture patches from the reference (paper, brush strokes, fills) and use them as the fills of the new shapes. Never fill with flat colour.
- **Draw a new scene by hand** (when the user asks for something the reference does not contain, or gives no image): paste `kit.js` into the page and draw with it. Worked example: `examples/balloon-sunrise.html`.

## 2b. Make a drawn scene look hand-made, not coded (learned 08/12/2026, seven rounds on one hook)
Clean code shapes read as clip art: perfect circles, even domes, one line weight, the same shape copied at three sizes. Changing the subject does not fix it. Changing how you draw does.
- **Every edge wobbles.** Build outlines with `shape()` (smooth curve plus a little noise), never `arc()` or `rect()`.
- **Lines thicken and thin.** Use `ink()`/`line()`, which vary the width along the stroke and taper the ends.
- **Fills are blotchy paint.** Use `paint()`: a base colour, lighter and darker blotches, paper grain, darker pigment at the edge, an optional rim light.
- **Soft shadows lift things off the page.** Pass `shadow` to `paint()` so the subject sits above the background.
- **No two copies match.** Give every instance its own seed, size and rotation.
- **Choose soft, living subjects.** Balloons, clouds, animals, plants and weather look hand-made easily. Towers, houses and boats turn into circles and boxes. If the ask is a hard object, draw it with the kit and keep it large.
- **One big subject.** It fills a third of the frame or more. Many small things read as a busy stock illustration.
- **Open close, then pull out.** `cam()` starts tight on the subject and eases out to the whole scene by about 4.5 s. That reveal is the hook.
- **Take the reference's principles, never its fingerprints.** If the reference has a shape on cream paper with looping white lines and doodles, do not use those. Use its quality: hand-made edges, rich colour, one living subject.
- **Never put an AI-generated image in a scene you say Claude drew.** It makes the claim false.

## 2c. Keep renders fast and clean
- **Draw still things once.** Background, clouds and the body of the subject do not change shape, so draw each into `cached()` once and `blit()` it every frame. Redrawing blurred, textured shapes every frame took over 2 s a frame (a 15 s clip ran past 18 minutes). Cached, it is a few milliseconds.
- **Texture covers the whole canvas.** `paint()` lays paper texture at the canvas's own size. If you add your own texture inside a moved or scaled shape, draw it at identity size or you get a hard square seam.
- **Check stills at full size beside the reference, then a moving clip.** A still can hide stepping or a stuck element.

## 3. Plan the beats
4-6 beats for the length asked (default 15 s). One idea per beat, one caption per beat in a frame that belongs to the reference. Every fact on screen must be true.
- **The reference turns into the subject by second 3.** A painting that only sways is a screensaver. For a drawn scene, the camera pull-out does this job: frame one is the subject up close. Pick the one transformation that makes the ask obvious without words.
- **Something changes in every second.** A held frame longer than about 1 s reads as the video freezing. Plan a beat for the last third, not only the first.

## 4. Build `scene.html`
- Two layers: a WebGL canvas for the reference, a 2D canvas on top for story elements and captions.
- It defines `window.seek(t)`, which draws the exact frame for `t` seconds, and sets `window.ready = true` once the image has loaded. No timers, no running CSS animation, no unseeded randomness.
- Motion stays subtle on the reference (about 0.15% of the width), so it looks alive, not melted.
- Worked examples, all drawn by hand with `kit.js` (open one in Chrome to watch it, or render it with step 5):
  - `examples/balloon-sunrise.html`: tight on a striped balloon, pulling out to a sunrise sky with drifting clouds and a second balloon.
  - `examples/fox-scene.html`: a fox in falling snow.
  - `examples/cat-scene.html`: a cat at a rainy window.

## 5. Make the video
`node <this skill's folder>/render.js scene.html out.mp4 15 30`

## 6. Check before you hand it over
- Look at 5 stills across the timeline next to the reference. Would someone stop scrolling on frame one? Same texture, same palette, same line?
- `ffprobe` shows `h264` and 1080x1920.
- Make a 1-frame-a-second sheet (`ffmpeg -i out.mp4 -vf "fps=1,scale=180:-1,tile=8x2" -frames:v 1 sheet.jpg`) and look at it. Neighbouring tiles that look the same mean a static run: add a beat there.

## Never
- Pass off someone else's copyrighted artwork as yours. Bring-to-life mode is for public-domain work (paintings out of copyright), the user's own images, or images they have the rights to. For anything else, use new-scene mode and match the style only.
- Copy the signature look of a video the user showed you as inspiration. Take its method (drawn in code, from a reference), never its subject or visual hook.
- Add colours the reference does not have, except one the story needs (say so in `style.md`).
