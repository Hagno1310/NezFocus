// Dev only: plays Bình (seed user) answering the calls An makes from a phone, to try S-CALL-01
// with one device (P3-B6.3 #157). Needs `pnpm dev:infra`, the backend and `pnpm db:seed`.
//
//   node scripts/fake-peer.mjs <mode> [seconds]
//
//   answer [s]  answer, open the call in this PC's browser (camera + mic); hang up after s seconds
//   nomedia     answer but never join LiveKit → `connect-failed` after 15 s (DMVC-01 AC6)
//   decline     decline → `declined`
//   ignore      never answer → `no-answer` after 45 s
//   busy        Chi keeps ringing Bình, so An's call is `busy` at once (DMVC-01 AC4)
//   call <user> [video] [s]  PEER rings <user> (the phone, S-CALL-02); cancel after s seconds,
//                otherwise join in the browser once answered
//
// Env: API (default http://localhost:3000), LIVEKIT_BROWSER_URL (default ws://localhost:7880),
// PEER (default binh.tran): the seed user to play; seed friendships are all with An, so a phone
// signed in as someone else (Tuấn…) calls PEER=an.nguyen.
import { exec } from 'node:child_process';
import WebSocket from 'ws';

const API = process.env.API ?? 'http://localhost:3000';
const LIVEKIT = process.env.LIVEKIT_BROWSER_URL ?? 'ws://localhost:7880';
const PEER = process.env.PEER ?? 'binh.tran';
const PASSWORD = 'NezFocus@2026'; // users.seed.ts DEV_PASSWORD
const [mode = 'answer', ...rest] = process.argv.slice(2);
const after = mode === 'call' ? undefined : rest[0];
const MODES = ['answer', 'nomedia', 'decline', 'ignore', 'busy', 'call'];
if (!MODES.includes(mode)) {
  console.error(`mode: ${MODES.join(' | ')}`);
  process.exit(1);
}
const log = (...a) => console.log(new Date().toLocaleTimeString(), ...a);

async function api(token, path, body) {
  const res = await fetch(`${API}/api/v1${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Client-Platform': 'android',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : undefined;
  if (!res.ok) throw new Error(`${path} ${res.status} ${text}`);
  return json;
}

// The access token lives 15 minutes: sign in again every 10 so the script can run for hours.
async function signIn(username) {
  const login = () =>
    api(null, '/auth/login', {
      email: `${username}@gmail.com`,
      password: PASSWORD,
      device: { id: `fake-peer-${username}`, name: 'fake-peer' },
    });
  const s = await login();
  const me = { token: s.access_token, id: s.user.id };
  setInterval(() => {
    login()
      .then((n) => (me.token = n.access_token))
      .catch((e) => log('re-sign-in failed', e.message));
  }, 10 * 60_000);
  return me;
}

// Gateway: HELLO (10) → IDENTIFY (2), heartbeats (1); dispatches (0) to `on`.
function gateway(token, on) {
  const ws = new WebSocket(
    `${API.replace(/^http/, 'ws')}/gateway?v=1&encoding=json`,
  );
  let beat;
  let seq = null;
  ws.on('message', (raw) => {
    const f = JSON.parse(raw.toString());
    if (f.s) seq = f.s;
    if (f.op === 10) {
      ws.send(
        JSON.stringify({
          op: 2,
          d: {
            token,
            device: {
              platform: 'android',
              app_version: '0.1.0',
              device_id: 'fake-peer',
            },
          },
        }),
      );
      beat = setInterval(
        () => ws.send(JSON.stringify({ op: 1, d: seq })),
        f.d.heartbeat_interval,
      );
    }
    if (f.op === 0) on(f.t, f.d);
  });
  ws.on('close', (code, reason) => {
    clearInterval(beat);
    log(`Gateway closed ${code} ${reason}`);
    process.exit(1);
  });
  return new Promise((ok) => ws.on('open', ok));
}

const openBrowser = (url) =>
  exec(
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
        ? `open "${url}"`
        : `xdg-open "${url}"`,
  );

const binh = await signIn(PEER);
log(
  `${PEER} signed in (${binh.id}), mode: ${mode}${after ? ` ${after}s` : ''}`,
);

// busy: Chi rings Bình and keeps ringing (a new call when the 45 s run out).
if (mode === 'busy') {
  const chi = await signIn('chi.le');
  const dm = await api(chi.token, '/users/@me/channels', {
    recipient_id: binh.id,
  });
  const ring = async () => {
    const c = await api(chi.token, `/channels/${dm.id}/calls`, {
      has_video: false,
    });
    log(`Chi rings Bình (call ${c.id}): Bình is busy now`);
  };
  await gateway(chi.token, (t, d) => {
    if (t === 'CALL_DELETE' && d.caller_id === chi.id) void ring();
  });
  await ring();
}

// call: PEER rings the phone's user (S-CALL-02); joins in the browser once answered.
if (mode === 'call') {
  const [user, ...opts] = rest;
  if (!user) {
    console.error('call <username> [video] [cancel-after-seconds]');
    process.exit(1);
  }
  const video = opts.includes('video');
  const cancel = opts.find((o) => /^\d+$/.test(o));
  const target = await api(
    binh.token,
    `/users/lookup?username=${encodeURIComponent(user)}`,
  ).then(
    (r) => r.user.id,
    () => null,
  );
  if (!target) {
    console.error(`no user ${user}`);
    process.exit(1);
  }
  const dm = await api(binh.token, '/users/@me/channels', {
    recipient_id: target,
  });
  let current = null;
  await gateway(binh.token, async (t, c) => {
    if (!t.startsWith('CALL_') || c.id !== current) return;
    log(t, c.status, c.end_reason ?? '');
    if (t === 'CALL_UPDATE' && c.status === 'active') {
      const { token } = await api(binh.token, '/voice/token', {
        call_id: c.id,
      });
      log('answered; join within 15 s in the browser (opening it)');
      openBrowser(
        `https://meet.livekit.io/custom?liveKitUrl=${encodeURIComponent(LIVEKIT)}&token=${token}`,
      );
    }
    if (t === 'CALL_DELETE') process.exit(0);
  });
  const c = await api(binh.token, `/channels/${dm.id}/calls`, {
    has_video: video,
  });
  current = c.id;
  log(`${PEER} rings ${user} (${video ? 'video' : 'thoại'}, call ${c.id})`);
  if (cancel)
    setTimeout(
      () => {
        log(`cancelling after ${cancel}s`);
        void api(binh.token, `/calls/${c.id}/end`, {}).catch((e) =>
          log(e.message),
        );
      },
      Number(cancel) * 1000,
    );
} else
  await gateway(binh.token, (t, call) =>
    onCall(t, call).catch((e) => log('failed:', e.message)),
  );

async function onCall(t, call) {
  if (!t.startsWith('CALL_')) return;
  log(
    t,
    call.status,
    call.end_reason ?? '',
    `(${call.has_video ? 'video' : 'thoại'}, call ${call.id})`,
  );
  // Only calls to PEER; the busy helper's own call is Chi's.
  if (t !== 'CALL_CREATE' || call.callee_id !== binh.id || mode === 'busy')
    return;
  if (mode === 'ignore') return log('not answering: missed after 45 s');
  await new Promise((r) => setTimeout(r, 2000)); // let the phone show `calling`
  if (mode === 'decline')
    return api(binh.token, `/calls/${call.id}/decline`, {});
  await api(binh.token, `/calls/${call.id}/accept`, {});
  if (mode === 'nomedia')
    return log('answered without media: failed after 15 s');
  const { token } = await api(binh.token, '/voice/token', { call_id: call.id });
  const url = `https://meet.livekit.io/custom?liveKitUrl=${encodeURIComponent(LIVEKIT)}&token=${token}`;
  log('answered; join within 15 s in the browser (opening it):\n', url);
  openBrowser(url);
  if (after)
    setTimeout(
      () => {
        log(`hanging up after ${after}s`);
        void api(binh.token, `/calls/${call.id}/end`, {}).catch((e) =>
          log(e.message),
        );
      },
      Number(after) * 1000,
    );
}
if (mode !== 'call')
  log(`waiting for the phone to call ${PEER} (Ctrl+C to stop)`);
