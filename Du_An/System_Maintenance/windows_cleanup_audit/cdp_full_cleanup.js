'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');

const portFile = path.join(process.env.APPDATA, 'Antigravity', 'DevToolsActivePort');
const outShot = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\0e636f3d-b07a-4e6e-a095-7d25f05a44f3\\antigravity_uninstalled_verified.jpg';

const FULL_TEARDOWN_EXPR = `(() => {
  if (typeof window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__ === 'function') {
    try { window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__(); } catch (e) {}
  }
  if (Array.isArray(window.__AGY_TBO_TIMERS__)) {
    window.__AGY_TBO_TIMERS__.forEach(id => clearTimeout(id));
    window.__AGY_TBO_TIMERS__ = [];
  }
  if (window.__AGY_TICK_RAF__) {
    cancelAnimationFrame(window.__AGY_TICK_RAF__);
    window.__AGY_TICK_RAF__ = 0;
  }
  if (window.__AGY_MODAL_OBSERVER__) {
    try { window.__AGY_MODAL_OBSERVER__.disconnect(); } catch (e) {}
    window.__AGY_MODAL_OBSERVER__ = null;
  }
  if (window.__AGY_SHELL_RO__) {
    try { window.__AGY_SHELL_RO__.disconnect(); } catch (e) {}
    window.__AGY_SHELL_RO__ = null;
  }
  if (window.__AGY_SCROLL_AC__) {
    try { window.__AGY_SCROLL_AC__.abort(); } catch (e) {}
    window.__AGY_SCROLL_AC__ = null;
  }
  if (window.__AGY_METEOR_STATE__) {
    try {
      const id = window.__AGY_METEOR_STATE__.getRafId ? window.__AGY_METEOR_STATE__.getRafId() : window.__AGY_METEOR_STATE__.rafId;
      if (id) cancelAnimationFrame(id);
      if (window.__AGY_METEOR_STATE__.ac) window.__AGY_METEOR_STATE__.ac.abort();
    } catch (e) {}
    window.__AGY_METEOR_STATE__ = null;
  }
  [
    'agy-meteor-canvas',
    'test-meteor-canvas',
    'antigravity-custom-theme-active',
    'antigravity-ho-ly-chibi-theme',
    'agy-custom-overview-fix',
    'agy-custom-theme-sidebar-btn',
    'agy-custom-theme-settings-btn',
    'agy-custom-theme-modal-backdrop'
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll('[data-agy-scroll-bound]').forEach(el => delete el.dataset.agyScrollBound);
  document.querySelectorAll('[data-agy-tbo-mounted]').forEach(el => delete el.dataset.agyTboMounted);
  window.__AGY_HOLE_EL__ = null;
  window.__AGY_BLUR_CACHE__ = null;
  window.__ANTIGRAVITY_APPLY_CUSTOM_THEME__ = undefined;
  window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__ = undefined;
  window.__ANTIGRAVITY_OPEN_THEME_MODAL__ = undefined;
  const shell = document.querySelector('.agy-shell');
  if (shell) {
    delete shell.dataset.agyHoleActive;
    delete shell.dataset.agySideGlass;
    ['--agy-hole-clip', '--agy-l-glass-bg', '--agy-side-w', '--agy-side-t', '--agy-side-h', '--agy-side-b'].forEach(p => shell.style.removeProperty(p));
  }
  if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
    try { window.electronNative.setTitleBarOverlay({ color: '#111114', symbolColor: '#f8fafc' }); } catch (e) {}
  }
  const styleActive = Boolean(document.getElementById('antigravity-custom-theme-active'));
  const canvasActive = Boolean(document.getElementById('agy-meteor-canvas'));
  const shellBg = shell ? getComputedStyle(shell).backgroundImage : null;
  return {
    cleaned: true,
    styleActive,
    canvasActive,
    shellBg,
    observerNull: window.__AGY_MODAL_OBSERVER__ === null,
    meteorNull: window.__AGY_METEOR_STATE__ === null
  };
})()`;

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, { timeout: 2500 }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

function sendCdp(ws, id, method, params) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(method + ' timeout')), 4000);
    function onMsg(ev) {
      const msg = JSON.parse(String(ev.data));
      if (msg.id === id) {
        clearTimeout(timer);
        ws.removeEventListener('message', onMsg);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    }
    ws.addEventListener('message', onMsg);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

(async () => {
  if (!fs.existsSync(portFile)) {
    console.log('No DevToolsActivePort file found.');
    return;
  }
  const port = parseInt(fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/)[0], 10);
  const targets = await fetchJson(`http://127.0.0.1:${port}/json`);
  const pages = (Array.isArray(targets) ? targets : []).filter(t => t && t.type === 'page' && t.webSocketDebuggerUrl && String(t.url || '').includes('127.0.0.1'));
  console.log('Found page count:', pages.length);

  let shotSaved = false;
  for (let idx = 0; idx < pages.length; idx++) {
    const p = pages[idx];
    const ws = new WebSocket(p.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.addEventListener('open', res, { once: true });
      ws.addEventListener('error', rej, { once: true });
    });
    const evalRes = await sendCdp(ws, 1, 'Runtime.evaluate', { expression: FULL_TEARDOWN_EXPR, returnByValue: true });
    console.log(`Page ${p.id} (${p.title}):`, JSON.stringify(evalRes.result && evalRes.result.value));
    if (!shotSaved && String(p.title || '').includes('Antigravity')) {
      // Wait brief paint frame so native UI renders cleanly
      await new Promise(r => setTimeout(r, 150));
      const shot = await sendCdp(ws, 2, 'Page.captureScreenshot', { format: 'jpeg', quality: 88 });
      fs.writeFileSync(outShot, Buffer.from(shot.data, 'base64'));
      console.log('Saved native UI verification screenshot:', outShot);
      shotSaved = true;
    }
    ws.close();
  }
})().catch(err => {
  console.error('CDP cleanup error:', err.message);
  process.exit(1);
});
