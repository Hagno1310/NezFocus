// PROTOTYPE. Cảnh 3D của landing page. Đóng gói thành scene.bundle.js (script thường, ảnh nhúng sẵn)
// vì mở bằng file:// thì trình duyệt chặn ES module và texture từ tệp.
// Đóng gói lại: esbuild scene.js --bundle --minify --format=iife --loader:.png=dataurl --outfile=scene.bundle.js
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import binh from './img/binh.png';
import chi from './img/chi.png';
import dung from './img/dung.png';
import giang from './img/giang.png';
import ha from './img/ha.png';
import khanh from './img/khanh.png';

T.ColorManagement.enabled = false;
const faces = [binh, chi, dung, giang, ha, khanh];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = innerWidth < 760;
const booting = () => document.documentElement.classList.contains('boot');
const $ = (s) => document.querySelector(s);
const mouse = { x: 0, y: 0 };
if (!still) addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; });
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; };
const makeRenderer = (alpha, sharp = 1.25) => {
  const r = new T.WebGLRenderer({ antialias: true, alpha, powerPreference: 'high-performance' });
  r.outputColorSpace = T.LinearSRGBColorSpace;
  r.setPixelRatio(Math.min(devicePixelRatio, sharp));
  return r;
};
const glow = (rgb) => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.25, `rgba(${rgb},.45)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

/* ───────── Khu ký túc xá: một renderer dùng cho cả đầu trang và cuối trang ───────── */
const GROUND = -6;
const wall = {
  vertexShader: `uniform vec3 uSize; varying vec3 vP; varying vec3 vN; varying float vD; varying float vY;
    void main(){ vP=position*uSize; vP.y+=uSize.y*.5; vN=normal; vec4 w=modelMatrix*vec4(position*uSize,1.); vY=w.y; vec4 m=viewMatrix*w; vD=-m.z; gl_Position=projectionMatrix*m; }`,
  fragmentShader: `uniform vec3 uSize,uTop,uBot,uFog; uniform float uSeed,uShare,uTime,uBlank; varying vec3 vP,vN; varying float vD,vY;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+uSeed*17.)*43758.5453); }
    void main(){
      float side=abs(vN.x), wide=mix(uSize.x,uSize.z,side), u=mix(vP.x,vP.z,side)+wide*.5, top=uSize.y-vP.y;
      vec3 c=mix(uTop,uBot,clamp(top/uSize.y,0.,1.)); c*=vN.x<-.5?1.3:vN.x>.5?.55:1.;
      if(vN.y>.5) c=uTop*1.7;
      else {
        float n=max(1.,floor((wide-.7)/1.5)), pad=(wide-n*1.5)*.5; vec2 q=vec2((u-pad)/1.5,(top-.8)/1.9), id=floor(q), f=fract(q)-.5;
        bool ok=q.x>0.&&q.x<n&&q.y>0.&&vP.y>.6&&!(uBlank>0.&&side<.5&&id.y>=1.&&id.y<3.);
        c+=smoothstep(.22,.0,top)*.35;                                   // gờ mái
        c*=1.-.10*step(.93,fract(top/1.9+.08));                          // ngấn tầng
        if(ok){
          vec2 d=abs(f)-vec2(.27,.29); float m=1.-smoothstep(0.,.03,max(d.x,d.y));
          float r=h(id+side*9.), on=step(1.-uShare,r)*smoothstep(0.,.35,uTime-.3-h(id+3.)*3.);
          on*=.9+.1*sin(uTime*(.6+r*2.)+r*40.);
          vec3 lamp=h(id+7.)<.76?mix(vec3(1.,.66,.27),vec3(1.,.9,.64),f.y*-1.+.5):mix(vec3(.4,.62,1.),vec3(.8,.9,1.),f.y*-1.+.5);
          float bar=smoothstep(.018,.03,abs(f.x))*smoothstep(.018,.03,abs(f.y+.06));
          vec3 glass=mix(vec3(.045,.06,.17),lamp*mix(.6,1.,bar),on);
          c=mix(c,glass,m); c+=lamp*on*(1.-m)*exp(-dot(max(d,0.),max(d,0.))*26.)*.34;
        }
      }
      c=mix(c,uFog,smoothstep(34.,120.,vD)*.92); c=mix(c,vec3(.80,.50,.62),smoothstep(3.,-6.,vY)*.38);
      gl_FragColor=vec4(c,1.);
    }`,
};

async function city() {
  const hero = $('.hero'), end = $('.end');
  const renderer = makeRenderer(false, small ? 1.75 : 1.25), el = renderer.domElement;
  el.className = 'gl3';
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 300);
  const time = { value: 0 }, fog = new T.Color('#5B52B4');
  const sky = (stops) => canvasTex(4, 512, (g) => { const l = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([a, c]) => l.addColorStop(a, c)); g.fillStyle = l; g.fillRect(0, 0, 4, 512); });
  const skies = {
    hero: sky([[0, '#060A20'], [.35, '#121A52'], [.64, '#373C9B'], [.84, '#8660B6'], [1, '#EE9F82']]),
    end: sky([[0, '#4C4AB0'], [.16, '#2A2F86'], [.45, '#1A2264'], [.8, '#6A56B4'], [1, '#F0A080']]),
  };
  const box = new T.BoxGeometry(1, 1, 1), imgs = await Promise.all(faces.map(load));
  const warm = glow('255,196,96'), dot = glow('255,226,170');

  // Cửa sổ lớn có người: rèm, ánh đèn, bậu cửa
  const rooms = imgs.map((im) => canvasTex(240, 270, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 270); l.addColorStop(0, '#FFF1C6'); l.addColorStop(1, '#FFB650'); g.fillStyle = l; g.fillRect(0, 0, 240, 270);
    g.drawImage(im, 42, 74, 156, 156);
    g.fillStyle = '#E98359'; g.beginPath(); g.moveTo(0, 0); g.lineTo(74, 0); g.quadraticCurveTo(64, 110, 0, 160); g.fill(); g.beginPath(); g.moveTo(240, 0); g.lineTo(166, 0); g.quadraticCurveTo(176, 110, 240, 160); g.fill();
    g.fillStyle = '#7A4A5A'; g.fillRect(0, 232, 240, 38); g.fillStyle = '#39458F'; g.fillRect(34, 206, 74, 26); g.fillStyle = '#F6F8FE'; g.fillRect(118, 214, 84, 18);
    g.strokeStyle = '#7986DC'; g.lineWidth = 12; g.strokeRect(6, 6, 228, 258);
  }));

  const building = (g, [x, w, h], z, share, near, turn = 0) => {
    const d = near ? 6 : 4 + rnd() * 4, wideFace = w > 6.5;
    const m = new T.Mesh(box, new T.ShaderMaterial({ ...wall, uniforms: {
      uSize: { value: new T.Vector3(w, h, d) }, uTop: { value: new T.Color(wideFace ? '#2C3A86' : '#3C4BA2') }, uBot: { value: new T.Color(wideFace ? '#191F55' : '#262E72') },
      uFog: { value: fog }, uSeed: { value: rnd() * 10 }, uShare: { value: share }, uTime: time, uBlank: { value: near && wideFace ? 1 : 0 } } }));
    m.position.set(x, GROUND + h / 2, z); m.rotation.y = turn; m.frustumCulled = false; g.add(m);
    if (!near) return;
    const top = h / 2, metal = new T.MeshBasicMaterial({ color: '#5866C4' }), dark = new T.MeshBasicMaterial({ color: '#3B478F' });
    const add = (geo, mat, px, py, pz) => { const o = new T.Mesh(geo, mat); o.position.set(px, py, pz); m.add(o); return o; };
    if (wideFace) {
      add(new T.CylinderGeometry(.8, .8, 1.3, 20), dark, w * .22, top + 1.1, 0); add(new T.CylinderGeometry(.86, .86, .16, 20), metal, w * .22, top + 1.8, 0);
      [-1, 1].forEach((s) => add(new T.CylinderGeometry(.06, .06, .6), metal, w * .22 + s * .55, top + .3, .4));
      const n = w > 7.2 ? 2 : 2, step = (w - 1) / n;
      for (let i = 0; i < n; i++) {
        const px = -w / 2 + .5 + step * (i + .5), py = top - .8 - 1.9 * 2;
        add(new T.PlaneGeometry(2.35, 2.65), new T.MeshBasicMaterial({ map: rooms[(who++) % 6], color: '#E2DCD6', transparent: true }), px, py, d / 2 + .06).renderOrder = 2;
        add(new T.BoxGeometry(2.8, .2, .5), metal, px, py - 1.4, d / 2 + .2);
        const s = new T.Sprite(new T.SpriteMaterial({ map: warm, blending: T.AdditiveBlending, depthWrite: false, opacity: .3 })); s.renderOrder = 1; s.scale.set(7, 7, 1); s.position.set(px, py, d / 2 + .4); m.add(s);
      }
    } else {
      const pts = []; [-1, 1].forEach((s) => add(new T.CylinderGeometry(.05, .05, 1.8), metal, s * (w / 2 - .3), top + .9, d / 2 - .3));
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector3((t - .5) * (w - .6), top + 1.8 - 4.4 * t * (1 - t), d / 2 - .3)); }
      m.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#7986DC' })));
      m.add(new T.Points(new T.BufferGeometry().setFromPoints(pts.filter((_, i) => i % 2)), new T.PointsMaterial({ map: dot, size: 1.1, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
    }
  };
  let who = 0;
  const layouts = {
    hero: [[-21.5, 7, 8], [-14, 6, 5.6], [-6.6, 7.4, 9.2], [.6, 6, 6.6], [8, 7.6, 18], [15.4, 6, 14], [22.6, 7.4, 21]],
    end: [[-21.6, 7, 17], [-14.4, 6, 12], [-7.200, 7, 8.6], [0, 6, 5], [7.200, 7, 8.600], [14.4, 6, 12.6], [21.6, 7, 18]],
  };
  const groups = {};
  for (const k of ['hero', 'end']) {
    const g = groups[k] = new T.Group(); scene.add(g); who = 0;
    layouts[k].forEach((b, i) => building(g, b, 0, k === 'hero' ? .36 : .96, true, (3 - i) * .035));
    for (let row = 1; row < 4; row++) for (let x = -30 - row * 14; x < 30 + row * 14;) {
      const w = 5 + rnd() * 5, side = x / (30 + row * 14), h = (k === 'hero' ? 3 + Math.max(0, side + .1) * 19 : 6 + Math.abs(side) * 17) + rnd() * 5 + row * 1.2;
      building(g, [x + w / 2, w, h], -13 * row, k === 'hero' ? .42 : .8, false, (rnd() - .5) * .3); x += w + 1 + rnd() * 3;
    }
  }

  // Sao, trăng
  const starPts = []; for (let i = 0; i < 700; i++) { const x = (rnd() - .5) * 260, y = rnd() * 80 - 6; if (!(x < 2 && x > -70 && y < 44)) starPts.push(new T.Vector3(x, y, -100 - rnd() * 30)); }
  const stars = new T.Points(new T.BufferGeometry().setFromPoints(starPts), new T.PointsMaterial({ map: glow('235,240,255'), size: 1.500, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); scene.add(stars);
  const moon = new T.Group();
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glow('200,214,255'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .5 })); halo.scale.set(42, 42, 1);
  const ball = new T.Mesh(new T.SphereGeometry(4.2, 48, 48), new T.MeshBasicMaterial({ color: '#C9D2EC', map: canvasTex(512, 256, (g) => {
    g.fillStyle = '#E9EFFF'; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 46; i++) { const r = 5 + rnd() * 20; g.fillStyle = `rgba(120,142,204,${.22 + rnd() * .3})`; g.beginPath(); g.arc(rnd() * 512, 30 + rnd() * 196, r, 0, 7); g.fill(); }
  }) })); moon.add(halo, ball); moon.position.set(3, 28, -60); scene.add(moon);

  // Đèn trời
  const lampTex = canvasTex(128, 160, (g) => {
    const r = g.createRadialGradient(64, 84, 6, 64, 84, 64); r.addColorStop(0, 'rgba(255,170,80,.75)'); r.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 160);
    const b = g.createRadialGradient(64, 104, 2, 64, 88, 34); b.addColorStop(0, '#FFFBE6'); b.addColorStop(.5, '#FFC766'); b.addColorStop(1, '#F07C3C'); g.fillStyle = b; g.beginPath(); g.moveTo(46, 58); g.quadraticCurveTo(64, 48, 82, 58); g.lineTo(78, 110); g.lineTo(50, 110); g.closePath(); g.fill();
  });
  const lamps = Array.from({ length: small ? 16 : 34 }, () => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: lampTex, transparent: true, depthWrite: false })), z = -30 + rnd() * 34, k = 1.500 + rnd() * 1.6;
    s.scale.set(k, k * 1.25, 1); s.userData = { x: (rnd() - .5) * 56, z, o: rnd() * 40, v: .7 + rnd() * .9 }; scene.add(s); return s;
  });


  let host, look = { x: 0, y: 0 };
  // Thanh địa chỉ điện thoại co giãn cũng bắn resize: cỡ không đổi thì không cấp phát lại
  let sized = '';
  const size = (force) => { const w = host.clientWidth, h = host.clientHeight; if (force !== true && sized === w + 'x' + h) return; sized = w + 'x' + h; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const go = (next) => {
    if (host === next) return; host = next; host.prepend(el);
    const isHero = host === hero; groups.hero.visible = isHero; moon.visible = isHero && !small; groups.end.visible = !isHero; scene.background = isHero ? skies.hero : skies.end; stars.position.x = isHero ? 0 : 0; time.value = still ? 9 : 0; size();
  };
  // Dựng shader và texture của cả hai cảnh ngay từ đầu để cuộn tới cuối trang không khựng
  host = hero; size(); await renderer.compileAsync(scene, cam); renderer.render(scene, cam); host = null;
  go(end); renderer.render(scene, cam); go(hero); renderer.render(scene, cam); addEventListener('resize', () => { size(); if (still) frame(); });
  let prev = performance.now(), slow = 0, count = 0;
  const frame = () => {
    const vh = innerHeight, a = hero.getBoundingClientRect(), b = end.getBoundingClientRect();
    const target = a.bottom > 0 ? hero : b.top < vh ? end : null, now = performance.now(), gap = now - prev, dt = Math.min(gap / 1000, .05); prev = now;
    // Máy yếu: giảm dần độ phân giải
    if (target && gap < 250 && ++count > 30) { slow += gap; if (count === 90) { if (slow / 60 > 21) { if (renderer.getPixelRatio() > .75) { renderer.setPixelRatio(renderer.getPixelRatio() * .8); size(true); } } count = 0; slow = 0; } }
    if (target && !booting()) {
      go(target); if (!still) time.value += dt;
      const t = time.value, r = target.getBoundingClientRect(), s = target === hero ? Math.min(1, Math.max(0, -r.top / r.height)) : Math.min(1, Math.max(0, r.top / vh)) * .6;
      look.x += (mouse.x - look.x) * .05; look.y += (mouse.y - look.y) * .05;
      cam.position.set(look.x * 3.4, 9 - look.y * 1.300 + s * 9, 40 - s * 9); cam.lookAt(look.x * .6, 9 + s * 1.5, 0);
      ball.rotation.y = t * .04;
      lamps.forEach((l, i) => { const u = l.userData, y = ((u.o + t * u.v) % 40); l.visible = target === end || i % 4 === 0 && u.x > 0; l.position.set((target === end ? Math.sign(u.x) * (15 + Math.abs(u.x) * .55) : u.x) + Math.sin(t * .4 + i) * 1.200, GROUND + y, u.z); l.material.opacity = Math.min(1, y / 5, (40 - y) / 8); });
      renderer.render(scene, cam);
    }
    if (!still) requestAnimationFrame(frame);
  };
  frame(); if (still) addEventListener('scroll', frame, { passive: true });
}

/* ───────── Vòng nhịp ───────── */
async function beat() {
  const box = $('.ring'), sec = $('.beat'), renderer = makeRenderer(true, small ? 3 : 2), el = renderer.domElement; el.className = 'glring'; box.prepend(el);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 50); cam.position.z = 12.69;
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .38;
  const root = new T.Group(); scene.add(root);
  const R = 2.1, colors = { focus: '#5C9BFF', short: '#FFB648', long: '#FF8466' }, col = new T.Color(colors.focus), goal = new T.Color();
  const key = new T.PointLight('#fff', 34); key.position.set(-4, 5, 6); const tint = new T.PointLight(col, 40); tint.position.set(3, -3, 3); scene.add(key, tint);

  class Turn extends T.Curve { constructor(r) { super(); this.r = r; } getPoint(t, v = new T.Vector3()) { const a = Math.PI / 2 - t * Math.PI * 1.99999; return v.set(Math.cos(a) * this.r, Math.sin(a) * this.r, 0); } }
  const uni = { uP: { value: 0 }, uDash: { value: 0 }, uC: { value: col }, uT: { value: 0 } };
  const lit = new T.ShaderMaterial({ uniforms: uni,
    vertexShader: 'varying float vA; varying vec3 vN,vV; void main(){ vA=uv.x; vec4 m=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-m.xyz); gl_Position=projectionMatrix*m; }',
    fragmentShader: 'uniform float uP,uDash,uT; uniform vec3 uC; varying float vA; varying vec3 vN,vV; void main(){ if(vA>uP||(uDash>.5&&fract(vA*34.)>.66)) discard; float f=max(dot(vN,vV),0.); float run=smoothstep(.12,0.,abs(fract(vA-uT*.09)-.5)); vec3 c=mix(uC*.55,mix(uC,vec3(1.),.22),f)+vec3(.45)*pow(max(dot(vN,normalize(vec3(-.4,.6,.7))),0.),24.); gl_FragColor=vec4(c+run*.12,1.); }' });
  const track = new T.Mesh(new T.TorusGeometry(R, .15, 32, 160), new T.MeshPhysicalMaterial({ color: '#AFC6FF', roughness: .08, metalness: .1, clearcoat: 1, transparent: true, opacity: .3, envMapIntensity: 1.5 }));
  const one = new T.Mesh(new T.TubeGeometry(new Turn(R), 300, .115, 20), lit), two = new T.Group();
  [R - .1, R + .1].forEach((r) => two.add(new T.Mesh(new T.TubeGeometry(new Turn(r), 300, .05, 14), lit)));
  const lens = new T.Mesh(new T.SphereGeometry(1.52, 64, 48), new T.MeshPhysicalMaterial({ color: '#0D1644', roughness: .12, metalness: .25, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: .72, envMap: scene.environment, envMapIntensity: .07 })); lens.scale.z = .16; lens.position.z = -.35;
  const rim = new T.Mesh(new T.TorusGeometry(1.54, .022, 12, 120), new T.MeshBasicMaterial({ color: '#DCE8FF', transparent: true, opacity: .6 })); rim.position.z = -.3;
  const headTex = glow('255,255,255'), head = new T.Sprite(new T.SpriteMaterial({ map: headTex, color: col, blending: T.AdditiveBlending, depthWrite: false })); head.scale.set(1.5, 1.5, 1);
  root.add(track, one, two, lens, rim, head);
  // Vạch phút
  const ticks = new T.InstancedMesh(new T.BoxGeometry(.018, .1, .03), new T.MeshBasicMaterial({ color: '#BFD0FF', transparent: true, opacity: .6 }), 60), o = new T.Object3D();
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; o.position.set(Math.cos(a) * 1.74, Math.sin(a) * 1.74, -.1); o.rotation.z = a - Math.PI / 2; o.scale.setScalar(i % 5 ? .7 : 1.35); o.updateMatrix(); ticks.setMatrixAt(i, o.matrix); } root.add(ticks);

  const seats = (await Promise.all(faces.map(load))).map((im, i) => {
    const g = new T.Group(), a = Math.PI / 2 - i * Math.PI / 3; g.position.set(Math.cos(a) * R, Math.sin(a) * R, .22);
    const t = new T.Texture(im); t.needsUpdate = true; t.anisotropy = 8;
    g.add(new T.Mesh(new T.CircleGeometry(.375, 48), new T.MeshBasicMaterial({ map: t })), new T.Mesh(new T.TorusGeometry(.395, .038, 16, 60), new T.MeshPhysicalMaterial({ color: '#E8EFFF', roughness: .1, metalness: .85, clearcoat: 1 })));
    const s = new T.Sprite(new T.SpriteMaterial({ map: headTex, color: col, blending: T.AdditiveBlending, depthWrite: false, opacity: .5 })); s.scale.set(1.7, 1.7, 1); s.position.z = -.15; g.add(s); root.add(g); return g;
  });

  // Bụi sáng quay quanh phòng
  const N = 420, pos = new Float32Array(N * 3), orb = Array.from({ length: N }, () => [1.700 + rnd() * 1.6, rnd() * 6.28, (rnd() - .5) * 1.8, .05 + rnd() * .16]);
  const dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)), new T.PointsMaterial({ map: headTex, color: col, size: .1, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); dust.frustumCulled = false; root.add(dust);

  // Vật của từng pha: chồng sách, cốc nước, trăng
  const std = (c, m = 0) => new T.MeshPhysicalMaterial({ color: c, roughness: .28, metalness: m, clearcoat: .8 }), prop = { focus: new T.Group(), short: new T.Group(), long: new T.Group() };
  ['#547FE4', '#FFC65E', '#F6F8FE'].forEach((c, i) => {
    const b = new T.Group(), w = .95 - i * .1; b.add(new T.Mesh(new T.BoxGeometry(w, .17, .68), std(c))); const p = new T.Mesh(new T.BoxGeometry(w - .04, .11, .68), std('#FFFFFF')); p.position.x = .045; b.add(p);
    b.position.y = i * .175 - .18; b.rotation.y = i * .4 - .3; prop.focus.add(b);
  });
  const cup = new T.Mesh(new T.LatheGeometry([[0, -.35], [.27, -.35], [.32, -.28], [.36, .35], [.31, .35], [.28, -.2], [0, -.24]].map(([x, y]) => new T.Vector2(x, y)), 40), std('#F6F8FE')); cup.material.side = T.DoubleSide;
  const ear = new T.Mesh(new T.TorusGeometry(.19, .05, 14, 30), std('#F6F8FE')); ear.position.x = .42; const tea = new T.Mesh(new T.CircleGeometry(.315, 36), std('#8A4B22')); tea.rotation.x = -Math.PI / 2; tea.position.y = .25; prop.short.add(cup, ear, tea);
  const sh = new T.Shape(); sh.absarc(0, 0, .5, .75, Math.PI * 2 - .75, false); sh.absarc(.366, 0, .3408, -Math.PI / 2 - .0, Math.PI / 2, true);
  prop.long.add(new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .12, bevelSize: .05, bevelThickness: .05, bevelSegments: 5, curveSegments: 30 }), std('#FFE3A3', .2)));
  Object.values(prop).forEach((g) => { g.position.set(small ? 1.95 : 2.55, -2.2, .6); g.scale.setScalar(0); scene.add(g); });

  const size = () => { renderer.setSize(el.clientWidth, el.clientHeight, false); }; size(); new ResizeObserver(size).observe(el);
  // Dựng sẵn vật của mọi pha, để lần đầu đổi pha không khựng
  Object.values(prop).forEach((g) => g.scale.setScalar(.01)); await renderer.compileAsync(scene, cam); renderer.render(scene, cam); Object.values(prop).forEach((g) => g.scale.setScalar(0));
  let prev = performance.now(), t = 0, last = null, since = 9, shown = 0, on = true, slow = 0, count = 0;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && still) draw(); }).observe(sec);
  const draw = () => {
    const now = performance.now(), dt = Math.min((now - prev) / 1000, .05), { key: k, progress } = window.nezBeat; prev = now; t += still ? 0 : dt; since += dt;
    if (k !== last) { since = last ? 0 : 9; last = k; }
    const f = still ? 1 : .06; col.lerp(goal.set(colors[k]), f); tint.color.copy(col); head.material.color.copy(col); dust.material.color.copy(col); seats.forEach((s) => s.children[2].material.color.copy(col));
    shown += (progress - shown) * (still ? 1 : .07); uni.uP.value = shown; uni.uT.value = t; uni.uDash.value = k === 'short' ? 1 : 0; one.visible = k !== 'long'; two.visible = k === 'long';
    const a = Math.PI / 2 - shown * Math.PI * 2; head.position.set(Math.cos(a) * R, Math.sin(a) * R, .2);
    root.rotation.y += (mouse.x * .32 + Math.sin(t * .5) * .07 - root.rotation.y) * .06; root.rotation.x += (mouse.y * .22 + Math.cos(t * .4) * .05 - root.rotation.x) * .06;
    // "Cả phòng thở ra": lần lượt từng người, cách nhau 40ms
    seats.forEach((s, i) => { const q = Math.min(1, Math.max(0, (since - i * .04) / 1.1)); s.scale.setScalar(1 + Math.sin(q * Math.PI) * .2); s.rotation.set(-root.rotation.x, -root.rotation.y, 0); });
    const pace = k === 'focus' ? 1 : .4; orb.forEach((d, i) => { d[1] -= d[3] * dt * pace; pos[i * 3] = Math.cos(d[1]) * d[0]; pos[i * 3 + 1] = Math.sin(d[1]) * d[0]; pos[i * 3 + 2] = d[2] + Math.sin(t + i) * .1; }); dust.geometry.attributes.position.needsUpdate = true;
    for (const [n, g] of Object.entries(prop)) { const s = g.scale.x + ((n === k ? 1 : 0) - g.scale.x) * (still ? 1 : .09); g.scale.setScalar(s); g.visible = s > .01; g.position.y = -2.2 + Math.sin(t * 1.1) * .09; g.rotation.set(.38, n === 'long' ? Math.sin(t * .6) * .6 : t * .45, n === 'long' ? .5 : .08); }
    renderer.render(scene, cam);
  };
  const loop = () => {
    const gap = performance.now() - prev;
    if (on && !booting()) {
      // Máy yếu: giảm dần độ phân giải
      if (gap < 250) { slow += gap; if (++count === 60) { if (slow / 60 > 21 && renderer.getPixelRatio() > 1.5) { renderer.setPixelRatio(Math.max(1.5, renderer.getPixelRatio() * .8)); size(); } count = 0; slow = 0; } }
      draw();
    }
    requestAnimationFrame(loop);
  };
  if (still) { draw(); setInterval(() => on && draw(), 1000); } else loop();
}

// Không có WebGL: giữ nguyên bản SVG. Làm lần lượt để màn chờ còn kịp vẽ; trang đợi nezScene rồi mới mở
window.nezScene = city().then(() => document.documentElement.classList.add('gl-city')).catch((e) => console.warn('3D city off', e)).then(() => { window.nezStep?.(.8); return beat(); }).then(() => document.documentElement.classList.add('gl-ring')).catch((e) => { document.querySelector('.glring')?.remove(); console.warn('3D ring off', e); });
