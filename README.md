# /animate: Claude draws every frame

Drag in a picture you love, ask for anything, and Claude animates it in code. No After Effects, no video credits, no AI images.

<p align="center"><img src="assets/balloon.gif" width="320" alt="A hand-drawn hot-air balloon at sunrise, made with /animate"></p>

Every frame above was drawn by Claude with this skill: wobbly hand-made edges, lines that thicken and thin, blotchy paint on paper, and a camera that opens close and pulls out.

![Second 0, second 6, a morning sky and a dusk sky](assets/balloon-four.jpg)

## Install

**Claude app (Pro, Max, Team):**
1. Download [`animate.zip`](assets/animate.zip). Do not unzip it.
2. In Settings, turn on Code execution and file creation.
3. Go to Customize > Skills > + > Create skill > Upload a skill, and pick `animate.zip`.
4. Open a new chat and type `/animate`.

**Claude Code (renders the mp4):**
```bash
claude plugin marketplace add charlie947/animate-skill
claude plugin install animate-skill@animate-skill
```
Or copy it in by hand:
```bash
git clone https://github.com/charlie947/animate-skill
cp -R animate-skill/skills/animate ~/.claude/skills/
cd ~/.claude/skills/animate && npm i puppeteer
```
You also need Node.js 22+ and FFmpeg (`brew install ffmpeg` on a Mac). Start a new session and type `/animate`.

## Try it

Drag in any picture whose style you like, then paste:

```
/animate A hot-air balloon rising through sunrise clouds. Start close on the balloon, then pull out to show the whole sky. 15 seconds, vertical.
```

## Three ways it works

| Mode | Use it when | Ask |
|---|---|---|
| Bring it to life | You own the painting, or it is out of copyright | `/animate Bring this painting to life. Only the water moves.` |
| New scene from its textures | Same look, new subject | `/animate Make a new scene in this style: [subject]. Use its own textures for every fill.` |
| Draw by hand | A subject the reference does not have, or no reference | `/animate Draw a new scene by hand with the kit: [subject].` |

## What makes it look hand-made

The skill ships `kit.js`, a small drawing kit, and these rules:

- Every edge wobbles. No perfect circles or boxes.
- Lines thicken and thin, and taper at the ends.
- Colour goes on as blotchy paint with paper grain.
- One big subject, at least a third of the frame.
- No two copies match.
- Open close, then pull out. That reveal is the hook.
- Still shapes are drawn once and reused, so a 15-second clip renders in minutes.

## Examples

Open any of these in Chrome to watch it play, or render it to an mp4:

```bash
node ~/.claude/skills/animate/render.js skills/animate/examples/balloon-sunrise.html balloon.mp4 15 30
```

- `skills/animate/examples/balloon-sunrise.html`: balloon at sunrise, close then pull-out
- `skills/animate/examples/fox-scene.html`: a fox in falling snow
- `skills/animate/examples/cat-scene.html`: a cat at a rainy window

![A fox in falling snow and a cat at a rainy window](assets/fox-cat.jpg)

## The full guide

18 paste-ready prompts, a fix-it table and the PDF: [charliehills.ai/guides/animate-anything-with-claude](https://charliehills.ai/guides/animate-anything-with-claude)

## Keep it honest

Never put an AI-generated image in a piece you say Claude drew. Only bring a painting to life if it is yours, out of copyright, or you have the rights.

MIT licence. Made by [Charlie Hills](https://charliehills.ai). If it helps you, a star helps other people find it.
