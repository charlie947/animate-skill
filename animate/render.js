// Turns a page that draws itself from window.seek(t) into a vertical mp4.
// Usage: node render.js scene.html out.mp4 [seconds=15] [fps=30]
const puppeteer = require('puppeteer');
const { spawn } = require('child_process');
const path = require('path');
const [scene, out, secs = '15', fps = '30'] = process.argv.slice(2);
(async () => {
  const b = await puppeteer.launch({ headless: true, args: ['--use-mock-keychain', '--hide-scrollbars', '--allow-file-access-from-files', '--use-angle=swiftshader'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1080, height: 1920 });
  await p.goto('file://' + path.resolve(scene), { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction('window.ready === true', { timeout: 60000 }).catch(() => {});
  const enc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-crf', '18', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(+secs * +fps);
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => window.seek(t), i / +fps);
    enc.stdin.write(await p.screenshot({ type: 'png' }));
  }
  enc.stdin.end();
  await b.close();
  enc.on('close', c => { console.log(c === 0 ? 'wrote ' + out : 'encode failed ' + c); process.exit(c); });
})();
