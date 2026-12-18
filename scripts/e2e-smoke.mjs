import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { preview } from 'vite';

const PORT = 4177;
const CDP_PORT = 9233;

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome/Edge/Chromium binary for E2E test.');
}

async function waitForCdp(timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      if (res.ok) {
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Timed out waiting for Chrome DevTools Protocol.');
}

function createCdpClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();
    const listeners = new Map();

    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        on(method, fn) {
          if (!listeners.has(method)) listeners.set(method, []);
          listeners.get(method).push(fn);
        },
        close() {
          ws.close();
        },
      });
    });

    ws.addEventListener('error', (err) => reject(err));
    ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(String(evt.data));
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
        else res(msg.result);
      } else if (msg.method && listeners.has(msg.method)) {
        for (const fn of listeners.get(msg.method)) fn(msg.params);
      }
    });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  const server = await preview({
    preview: { host: '127.0.0.1', port: PORT, strictPort: true },
    logLevel: 'silent',
  });
  const chromePath = findChrome();
  const browser = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      `--remote-debugging-port=${CDP_PORT}`,
      '--window-size=1280,720',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  const pageErrors = [];
  let cdp;

  try {
    const wsUrl = await waitForCdp();
    cdp = await createCdpClient(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    cdp.on('Runtime.exceptionThrown', (params) => {
      const desc = params?.exceptionDetails?.exception?.description || params?.exceptionDetails?.text || 'Unknown exception';
      pageErrors.push(desc);
    });

    const evalJs = async (expression) => {
      const res = await cdp.send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        throw new Error(`Eval error: ${res.exceptionDetails.text}`);
      }
      return res.result?.value;
    };

    const setViewport = async (width, height, mobile = false) => {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: mobile ? 2 : 1,
        mobile,
      });
      await sleep(250);
    };

    const clickByText = async (needle) => {
      const ok = await evalJs(`(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const target = btns.find((b) => (b.textContent || '').toLowerCase().includes(${JSON.stringify(needle.toLowerCase())}));
        if (!target) return false;
        target.click();
        return true;
      })()`);
      if (!ok) throw new Error(`Button containing "${needle}" not found`);
      await sleep(250);
    };

    console.log('1. Opening Yarville...');
    await setViewport(1280, 720, false);
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
    await sleep(1400);

    // Clear any saved state, force deterministic pt-BR locale, seed a test session if AuthScreen is active, and reload cleanly
    await evalJs(`localStorage.clear(); localStorage.setItem('yarville_lang', 'pt-BR'); localStorage.setItem('yarville_auth_session', JSON.stringify({ email: 'e2e@yarville.test', username: 'E2EPlayer', token: 'e2e-local-token' }));`);
    await cdp.send('Page.reload', {});
    await sleep(1200);

    const hasTitle = await evalJs(`document.body.innerText.includes('YARVILLE')`);
    if (!hasTitle) throw new Error('Home screen did not render YARVILLE title');
    console.log('   ✓ Home screen rendered');

    console.log('2. Starting New Game & Character Creation...');
    await clickByText('Novo Jogo');
    await sleep(400);
    await clickByText('Vamos Começar');
    await sleep(400);
    await clickByText('Confirmar');
    await sleep(300);

    const hasWelcome = await evalJs(`document.body.innerText.includes('Bem-vindo a Yarville')`);
    if (!hasWelcome) throw new Error('Welcome black intro screen did not appear');
    console.log('   ✓ "Bem-vindo a Yarville" intro screen appeared');

    await sleep(3300);

    const hasIntroTutorial = await evalJs(`document.body.innerText.includes('Primeiros Passos')`);
    if (!hasIntroTutorial) throw new Error('Pre-door intro tutorial did not appear after welcome fade');
    console.log('   ✓ Pre-door intro tutorial appeared');

    await clickByText('Entendi');
    await sleep(400);

    const hasCanvas = await evalJs(`Boolean(document.querySelector('canvas'))`);
    if (!hasCanvas) throw new Error('Game Phaser canvas did not mount');
    console.log('   ✓ Phaser game canvas mounted');

    console.log('3. Testing Map Layout (Desktop, Mobile Portrait, Mobile Landscape)...');
    await evalJs(`document.querySelector('[data-tutorial-target="map"]')?.click()`);
    await sleep(400);
    const desktopMapOk = await evalJs(`(() => {
      const h2 = Array.from(document.querySelectorAll('h2')).find((el) => el.textContent?.includes('Mapa de Yarville'));
      if (!h2) return false;
      const modal = h2.closest('.rounded-xl');
      const r = modal?.getBoundingClientRect();
      return Boolean(r && r.left >= 0 && r.right <= window.innerWidth + 1);
    })()`);
    if (!desktopMapOk) throw new Error('Desktop map modal overflowed or did not render');
    console.log('   ✓ Desktop map fits cleanly');

    // Mobile Portrait (390x844)
    await setViewport(390, 844, true);
    const portraitCheck = await evalJs(`(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const left = btns.find((b) => b.textContent?.includes('Esquerda'));
      const right = btns.find((b) => b.textContent?.includes('Direita'));
      if (!left || !right) return { ok: false, reason: 'Missing Left/Right buttons' };
      const lr = left.getBoundingClientRect();
      const rr = right.getBoundingClientRect();
      const h2 = Array.from(document.querySelectorAll('h2')).find((el) => el.textContent?.includes('Mapa de Yarville'));
      const modal = h2?.closest('.rounded-xl')?.getBoundingClientRect();
      return {
        ok: Math.abs(lr.width - rr.width) <= 2 && Boolean(modal && modal.right <= window.innerWidth + 1),
        leftW: Math.round(lr.width),
        rightW: Math.round(rr.width),
        modalRight: modal ? Math.round(modal.right) : 0,
      };
    })()`);
    if (!portraitCheck.ok) {
      throw new Error(`Portrait map check failed: ${JSON.stringify(portraitCheck)}`);
    }
    console.log(`   ✓ Mobile portrait map OK (Left=${portraitCheck.leftW}px, Right=${portraitCheck.rightW}px)`);

    // Mobile Landscape (844x390)
    await setViewport(844, 390, true);
    const landscapeCheck = await evalJs(`(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const north = btns.find((b) => b.textContent?.includes('Norte'));
      const south = btns.find((b) => b.textContent?.includes('Sul'));
      if (!north || !south) return { ok: false, reason: 'Missing North/South buttons' };
      const nr = north.getBoundingClientRect();
      const sr = south.getBoundingClientRect();
      const h2 = Array.from(document.querySelectorAll('h2')).find((el) => el.textContent?.includes('Mapa de Yarville'));
      const modal = h2?.closest('.rounded-xl')?.getBoundingClientRect();
      return {
        ok: Math.abs(nr.width - sr.width) <= 2 && Boolean(modal && modal.right <= window.innerWidth + 1),
        northW: Math.round(nr.width),
        southW: Math.round(sr.width),
        modalRight: modal ? Math.round(modal.right) : 0,
      };
    })()`);
    if (!landscapeCheck.ok) {
      throw new Error(`Landscape map check failed: ${JSON.stringify(landscapeCheck)}`);
    }
    console.log(`   ✓ Mobile landscape map OK (North=${landscapeCheck.northW}px, South=${landscapeCheck.southW}px, right=${landscapeCheck.modalRight}px)`);

    // Close map
    await clickByText('Fechar');
    await setViewport(1280, 720, false);

    console.log('4. Testing Backpack & Help Modal...');
    await evalJs(`document.querySelector('[data-tutorial-target="bag"]')?.click()`);
    await sleep(300);
    const bagOk = await evalJs(
      `document.body.innerText.includes('Comidas na Mochila') && document.body.innerText.includes('Presentes na Mochila')`
    );
    if (!bagOk) throw new Error('Backpack modal missing food or gifts sections');
    console.log('   ✓ Backpack renders Food & Gifts sections');

    await evalJs(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await sleep(250);

    await evalJs(`document.querySelector('[data-tutorial-target="help"]')?.click()`);
    await sleep(300);
    const helpOk = await evalJs(`document.body.innerText.includes('Ver Tutorial Interativo')`);
    if (!helpOk) throw new Error('Help modal missing Replay Interactive Tutorial button');
    console.log('   ✓ Help modal & Interactive Tutorial replay button present');

    if (pageErrors.length > 0) {
      throw new Error(`Uncaught runtime errors detected:\n${pageErrors.join('\n')}`);
    }

    console.log('\nALL E2E SMOKE TESTS PASSED!');
  } finally {
    cdp?.close();
    browser.kill();
    server.httpServer.close();
  }
}

run().catch((err) => {
  console.error('\nE2E SMOKE TEST FAILED:', err.message || err);
  process.exit(1);
});
