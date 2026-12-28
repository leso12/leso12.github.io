// ==UserScript==
// @name         NAI 작태 프리셋
// @namespace    seulgi.nai.preset
// @version      1.1.0
// @description  작태와 캐릭터를 골라 두면, 생성 버튼을 누를 때 프롬프트와 설정을 자동으로 맞춰 줍니다. (비공식)
// @match        https://novelai.net/*
// @run-at       document-start
// @grant        none
// @noframes
// @homepageURL  https://leso12.github.io/nai-preset/
// @updateURL    https://leso12.github.io/nai-preset/nai-preset.user.js
// @downloadURL  https://leso12.github.io/nai-preset/nai-preset.user.js
// ==/UserScript==
// 자동으로 생성을 누르지 않습니다. 직접 누른 생성 요청의 값만 바꿉니다.
// 요청 형식은 MIT 라이선스 공개 도구 dear-my-mrs/nai-autosaver (c) 2026 w7k4x9 를 참고했습니다.
(function () {
  'use strict';
  if (window.__naiPreset) return;
  window.__naiPreset = true;

  const KEY = 'naiPreset.v1';
  const GEN = /\/ai\/generate-image(-stream)?(\?|$)/;
  const MODELS = {
    'nai-diffusion-4-5-full': 'V4.5 Full',
    'nai-diffusion-4-5-curated': 'V4.5 Curated',
    'nai-diffusion-5-full': 'V5 Full',
    'nai-diffusion-5-curated': 'V5 Curated',
  };
  const KNOWN_SOURCE = { '4BDE2A90': 'nai-diffusion-4-5-full', '0ADF9AB7': 'nai-diffusion-5-full' };

  /* ---------- 기본 프리셋 ---------- */
  const Q45 = ', very aesthetic, masterpiece, no text';
  const UC45 = 'nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, ';
  const DEFAULTS = {
    on: false, style: 's-bannri', chars: ['c-kairen'], extra: '',
    styles: [
      { id: 's-bannri', name: 'bannri·bloodybeni', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.6, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, 0.1::artist:tobo_katsuo::, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni, ::, solo artist, -5::artist collaboration::, -5::unfinished::, year 2024, year 2025, -3::multiple views::, -1::head framed out, hair framed out,::, plain white background, portrait, best quality, perfect anatomy, detailed line, detailed hair' + Q45,
        neg: UC45 + 'low quality, bad anatomy, bad hands, bad feet, bad proportions, worst quality, jpeg artifacts, watermark, logo, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry' },
      { id: 's-badnick', name: 'badnick69·nishikujic', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5.5, rescale: 0.16, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, masterpiece, best quality, artist:badnick69_(camchi), artist:nishikujic, year 2025, artist:ratatatat74, white background, simple background, artist:zhibuji loom, artist:ugonba (howatoro), year 2024, artist:rehu_(astd5787), upper body, looking at viewer',
        neg: 'text, logo, watermark, too many watermarks, blank page, text-only page, reference, username, signature, artist:xinzoruo, artist:milkpanda, artist collaboration, variant set, large variant set, 4koma, 2koma, toon (style), oekaki, chibi, turnaround, film grain, monochrome, dithering, halftone, screentones, dated, old, 1990s (style), mutation, deformed, distorted, disfigured, artistic error, distorted anatomy, anatomical structure error, asymmetrical face, unnatural hair, bad eyes, cloudy eyes, blank eyes, pointy ears, bad proportions, bad limb, bad hands, extra hands, bad hand structure, extra digits, fewer digits, bad legs, extra legs, amputee, distorted composition, bad perspective, multiple views, negative space, animation error, chromatic aberration, disorganized colors, scan artifacts, jpeg artifacts, vertical lines, vertical banding, worst quality, bad quality, lowres, blurry, upscaled, fewer details, unfinished, incomplete, amateur, cheesy, unsatisfactory, inadequate, deficient, subpar, poor, displeasing, very displeasing, bad illustration, bad portrait' },
      { id: 's-suzumi', name: 'suzumi·mgmg (zip)', model: 'nai-diffusion-5-full', steps: 28, scale: 5, rescale: 0.16, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: 'high complexity, 1.2::Masterpiece, best quality, amazing quality, highres, high quality, highly detailed, very aesthetic, 4k, detailed clothes, detailed face, detailed eyes::, 0.37::artist:gogalking ::, 0.3::artist:pigeon666 ::, 0.3::artist:raimei_naru::, 0.7::artist:mgmg_1012 ::, 0.8::artist:suzumi (ccroquette)::, 0.6::artist:soybean_(hisoybean)::, year 2024, year 2025, year 2026, 1boy, solo, solo focus, upper body, looking at viewer, white background, perfect anatomy, defined body, 0.3::hatching (texture)::, 2::high_contrast::, -2::blurry::, -2::unfinished::',
        neg: 'nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, bad illustration, bad portrait, blurry, fewer details, unfinished, incomplete, moire, aliasing, upscaled, text, logo, watermark, too many watermarks, username, signature, artist name, reference, 2::multiple views, turnaround, variant set, large variant set::, blank page, text-only page, negative space, dated, 1990s (style), oekaki, toon_(style), disorganized colors, mutation, deformed, distorted, disfigured, bad anatomy, bad proportions, bad perspective, bad face, mob face, asymmetrical face, bad eyes, empty eyes, unnatural hair, bad hands, extra digits, fewer digits, bad limbs, extra limbs, 2::lower eyelashes, spiked eyelashes::, 3::beard, mustache::, freckles, photorealistic, 2::artist collaboration::, artist:soranamae, artist:qianben shan, artist:toratora_(toratorayatora), artist:milkpanda, artist:bich_hoan, muted colors, sepia, monochrome' },
    ],
    charList: [
      { id: 'c-kairen', name: '카이런',
        prompt: 'boy, adult, 1.1::mature male, aged up::, 1.3::handsome::, dark navy hair, short hair, 1.2::parted bangs, swept bangs::, 1.1::straight eyebrows::, -1::v-shaped eyebrows::, 1.5::black eyes::, 1.3::large irises::, 1.2::detailed eyes, eye highlights::, long eyes, eyelashes, 0.4::half-closed eyes::, straight nose, defined jawline, broad shoulders, calm, expressionless, closed mouth, looking at viewer, black military uniform, high collar, silver embroidery, silver frogging, epaulettes',
        neg: '1.4::small pupils, small irises, sanpaku::, 1.4::green eyes, grey eyes, light-colored eyes, blue eyes, purple eyes::, 1.2::glaring, angry, furrowed brow::, 1.2::shota, young, teenage, baby face::, 1.2::pointy chin, narrow face, thin neck, narrow shoulders::, blunt bangs, blush, empty eyes, small eyes, round eyes, thin eyebrows, smile, middle-aged, wrinkled skin, glasses' },
      { id: 'c-kairen-light', name: '카이런 (가볍게)',
        prompt: 'boy, adult, mature male, male focus, handsome, dark navy hair, short hair, parted bangs, swept bangs, straight eyebrows, 1.2::black eyes::, detailed eyes, eye highlights, eyelashes, straight nose, defined jawline, broad shoulders, cool gaze, expressionless, closed mouth, black military uniform, high collar, silver embroidery, silver frogging, epaulettes',
        neg: '1girl, breasts, feminine, shota, baby face, small pupils, sanpaku, grey eyes, blue eyes, brown eyes, angry, glaring, smile, blush, middle-aged, facial hair, glasses' },
    ],
  };
  DEFAULTS.style = 's-badnick'; DEFAULTS.chars = ['c-kairen-light']; DEFAULTS.rev = 2;

  /* ---------- 저장 ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uid = (p) => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let S = clone(DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.styles) && Array.isArray(saved.charList)) {
      S = Object.assign(clone(DEFAULTS), saved, { rev: saved.rev || 1 });
      if (S.rev < 2) { // 1.1에서 추가된 기본 항목을 한 번만 넣고 골라 둠
        for (const [k, id] of [['styles', 's-badnick'], ['charList', 'c-kairen-light']]) if (!S[k].some((x) => x.id === id)) S[k].push(clone(DEFAULTS[k].find((x) => x.id === id)));
        S.style = 's-badnick'; S.chars = ['c-kairen-light']; S.rev = 2;
        localStorage.setItem(KEY, JSON.stringify(S));
      }
    }
  } catch (e) { /* 저장본이 깨졌으면 기본값 */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast('저장하지 못했어요: ' + e.message, true); return false; }
  }
  const curStyle = () => S.styles.find((s) => s.id === S.style) || null;
  const curChars = () => S.chars.map((id) => S.charList.find((c) => c.id === id)).filter(Boolean);

  const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
  function cleanStyle(o) {
    const size = (v, d) => { const n = num(v); return n && n >= 64 && n <= 2048 ? Math.round(n / 64) * 64 : d; };
    return {
      id: uid('s'), name: String(o.name || '이름 없는 작태').slice(0, 60),
      model: MODELS[o.model] ? o.model : 'nai-diffusion-4-5-full',
      steps: Math.min(50, Math.max(1, Math.round(num(o.steps) ?? 28))), scale: Math.min(10, Math.max(0, num(o.scale) ?? 5)), rescale: Math.min(1, Math.max(0, num(o.rescale) ?? 0)),
      sampler: String(o.sampler || 'k_euler_ancestral'), noise: String(o.noise || 'karras'),
      width: size(o.width, 832), height: size(o.height, 1216), seed: num(o.seed),
      base: String(o.base || ''), neg: String(o.neg || ''),
    };
  }
  const cleanChar = (o) => ({ id: uid('c'), name: String(o.name || '이름 없는 캐릭터').slice(0, 60), prompt: String(o.prompt || ''), neg: String(o.neg || '') });

  /* ---------- 요청 바꾸기 ---------- */
  class Blocked extends Error {}
  function rewrite(req) {
    const st = curStyle();
    if (!st) throw new Blocked('고른 작태가 없어요. 작태를 고르거나 프리셋을 꺼 주세요.');
    const out = clone(req);
    const p = out.parameters;
    if (!p || typeof p !== 'object') throw new Blocked('NovelAI 요청 형식이 바뀐 것 같아요. 프리셋을 끄고 써 주세요.');
    const model = String(out.model || '');
    const screen = model.replace(/-inpainting$/, '');
    if (screen !== st.model) {
      const shown = screen === 'nai-diffusion-5-full-medium' ? 'V5 Full (Effort: Medium)' : MODELS[screen] || screen || '알 수 없음';
      const want = MODELS[st.model] + (st.model === 'nai-diffusion-5-full' ? ' (Effort: High)' : '');
      throw new Blocked('모델이 달라서 생성을 막았어요.\n지금: ' + shown + '\n필요: ' + want);
    }
    const base = [st.base.trim().replace(/,\s*$/, ''), S.extra.trim().replace(/,\s*$/, '')].filter(Boolean).join(', ');
    const chars = curChars();
    const isNew = !out.action || out.action === 'generate';
    const oldP = p.v4_prompt || {}, oldN = p.v4_negative_prompt || {};
    const mid = () => [{ x: 0.5, y: 0.5 }];
    out.input = base;
    if ('prompt' in p) p.prompt = base;
    p.negative_prompt = st.neg;
    if ('uc' in p) p.uc = st.neg;
    p.v4_prompt = Object.assign({}, oldP, { caption: { base_caption: base, char_captions: chars.map((c) => ({ char_caption: c.prompt, centers: mid() })) }, use_coords: false, use_order: oldP.use_order ?? true });
    p.v4_negative_prompt = Object.assign({}, oldN, { caption: { base_caption: st.neg, char_captions: chars.map((c) => ({ char_caption: c.neg, centers: mid() })) } });
    p.characterPrompts = chars.map((c) => ({ prompt: c.prompt, uc: c.neg, center: { x: 0.5, y: 0.5 }, enabled: true }));
    if ('use_coords' in p) p.use_coords = false;
    p.steps = st.steps; p.scale = st.scale; p.cfg_rescale = st.rescale; p.sampler = st.sampler; p.noise_schedule = st.noise;
    if ('skip_cfg_above_sigma' in p) p.skip_cfg_above_sigma = null;
    if (isNew) { p.width = st.width; p.height = st.height; }
    if (st.seed !== null) {
      p.seed = Math.max(0, Math.floor(st.seed)) % 4294967296;
      if ('extra_noise_seed' in p) p.extra_noise_seed = p.seed;
    }
    // 화면에 표시된 비용보다 비싸질 수 있는 경우엔 먼저 물어봄
    const op = req.parameters;
    const pricier = p.steps > (op.steps || 0) || p.width * p.height > (op.width || 0) * (op.height || 0);
    if (pricier && (p.steps > 28 || p.width * p.height > 1048576)) {
      if (!window.confirm('프리셋이 ' + p.steps + '스텝, ' + p.width + '×' + p.height + '라서 화면에 보이는 것보다 Anlas가 더 들 수 있어요. 그래도 생성할까요?')) throw new Blocked('생성을 취소했어요.');
    }
    const refs = Array.isArray(p.director_reference_images) ? p.director_reference_images.length : 0;
    toast('적용됨 · ' + st.name + (chars.length ? ' + ' + chars.map((c) => c.name).join(', ') : '') +
      '\n' + MODELS[st.model] + ' · G' + p.scale + ' · R' + p.cfg_rescale + ' · 시드 ' + p.seed +
      (isNew ? '' : '\nImage2Image/인페인트 그림이 같이 들어갔어요') + (refs ? '\n참조 그림 ' + refs + '장이 같이 들어갔어요' : ''));
    return out;
  }
  async function newBody(body) {
    if (typeof body === 'string') return JSON.stringify(rewrite(JSON.parse(body)));
    if (body instanceof FormData) {
      const part = body.get('request');
      if (part === null) throw new Blocked('NovelAI 요청 형식이 바뀐 것 같아요. 프리셋을 끄고 써 주세요.');
      const req = rewrite(JSON.parse(typeof part === 'string' ? part : await part.text()));
      const next = new FormData();
      for (const [k, v] of body.entries()) {
        if (k === 'request') {
          const json = JSON.stringify(req);
          if (typeof v === 'string') next.append(k, json); else next.append(k, new Blob([json], { type: v.type || 'application/json' }), v.name || 'blob');
        } else if (typeof v === 'string') next.append(k, v); else next.append(k, v, v.name || 'blob');
      }
      return next;
    }
    if (body instanceof Blob) return new Blob([await newBody(await body.text())], { type: body.type || 'application/json' });
    if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return newBody(new TextDecoder().decode(body));
    throw new Blocked('NovelAI 요청 형식을 읽지 못했어요. 프리셋을 끄고 써 주세요.');
  }
  async function guarded(body) {
    try { return await newBody(body); } catch (e) {
      const msg = e instanceof Blocked ? e.message : '프리셋을 적용하지 못해서 생성을 막았어요.\n' + (e && e.message);
      toast(msg, true);
      throw new Error(msg);
    }
  }
  const noType = (h) => { const x = new Headers(h || {}); x.delete('content-type'); return x; };
  const realFetch = window.fetch;
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : (input && input.url) || '';
    if (!S.on || !GEN.test(url)) return realFetch.apply(this, arguments);
    if (input instanceof Request && !(init && 'body' in init)) {
      const multi = /multipart\/form-data/i.test(input.headers.get('content-type') || '');
      const body = await guarded(multi ? await input.clone().formData() : await input.clone().text());
      return realFetch.call(this, input.url, { method: input.method, headers: multi ? noType(input.headers) : input.headers, body, credentials: input.credentials, mode: input.mode, signal: input.signal });
    }
    const next = Object.assign({}, init);
    next.body = await guarded(next.body);
    if (next.body instanceof FormData) next.headers = noType(next.headers);
    return realFetch.call(this, input, next);
  };
  const X = window.XMLHttpRequest.prototype, xOpen = X.open, xSend = X.send;
  X.open = function (m, u) { this.__naiUrl = String(u || ''); return xOpen.apply(this, arguments); };
  X.send = function (body) {
    if (!S.on || !GEN.test(this.__naiUrl || '')) return xSend.apply(this, arguments);
    guarded(body).then((b) => xSend.call(this, b), () => { this.dispatchEvent(new ProgressEvent('error')); this.dispatchEvent(new ProgressEvent('loadend')); });
  };

  /* ---------- 화면 모델 맞추기 ---------- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function until(fn, ms) { const end = Date.now() + ms; for (;;) { const v = fn(); if (v) return v; if (Date.now() > end) return null; await wait(80); } }
  const picker = () => document.querySelector('input[aria-label="Select the Model"]');
  const shownModel = (el) => String((el.closest('[class*=control]') || el.parentElement).textContent || '').trim();
  const modelOk = () => { const st = curStyle(), el = picker(); return !!(st && el && shownModel(el) === MODELS[st.model]); };
  async function matchModel() {
    const st = curStyle(); if (!st) return;
    const want = MODELS[st.model], el = picker();
    const manual = () => toast('모델을 직접 ' + want + (st.model === 'nai-diffusion-5-full' ? ' (Effort: High)' : '') + '로 바꿔 주세요.\n다르면 생성할 때 막아 드려요.', true);
    if (!el) return manual();
    if (shownModel(el) !== want) {
      el.focus();
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, which: 40, bubbles: true, cancelable: true }));
      const label = 'NAI Diffusion ' + want;
      const opt = await until(() => [...document.querySelectorAll('[role=option], [id*="-option-"]')].find((o) => { const t = o.textContent.trim(); return t.startsWith(label) && !/^[\d.]/.test(t.slice(label.length)); }), 2000);
      if (!opt) { el.blur(); return manual(); }
      for (const t of ['mousedown', 'mouseup']) opt.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, button: 0 }));
      opt.click();
      if (!(await until(() => picker() && shownModel(picker()) === want, 3000))) return manual();
    }
    if (st.model === 'nai-diffusion-5-full') {
      const b = await until(() => { const l = [...document.querySelectorAll('span')].find((s) => s.textContent.trim() === 'Effort'); return l && [...l.parentElement.querySelectorAll('button')].find((x) => x.textContent.trim() === 'High'); }, 1500);
      if (b) b.click(); else return manual();
    }
    toast('켰어요 · 모델 ' + want);
  }

  /* ---------- 그림에서 작태 꺼내기 ---------- */
  function pngText(buf) {
    const d = new DataView(buf), u = new Uint8Array(buf), out = {};
    if (buf.byteLength < 16 || d.getUint32(0) !== 0x89504e47) return out;
    for (let i = 8; i + 12 <= buf.byteLength;) {
      const n = d.getUint32(i), t = String.fromCharCode(u[i + 4], u[i + 5], u[i + 6], u[i + 7]);
      const s = u.subarray(i + 8, i + 8 + n), z = s.indexOf(0);
      if (t === 'tEXt' && z > 0) out[new TextDecoder('latin1').decode(s.subarray(0, z))] = new TextDecoder().decode(s.subarray(z + 1));
      if (t === 'iTXt' && z > 0 && s[z + 1] === 0) {
        let q = s.indexOf(0, z + 3); q = s.indexOf(0, q + 1);
        out[new TextDecoder().decode(s.subarray(0, z))] = new TextDecoder().decode(s.subarray(q + 1));
      }
      i += 12 + n;
    }
    return out;
  }
  async function hiddenText(file) {
    const bmp = await createImageBitmap(file, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const w = bmp.width, h = bmp.height;
    if (w * h > 3e7) return {};
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(bmp, 0, 0);
    const px = cx.getImageData(0, 0, w, h).data;
    let pos = 0;
    const read = (len) => { const o = new Uint8Array(len); for (let i = 0; i < len; i++) { let b = 0; for (let k = 0; k < 8; k++, pos++) { const x = Math.floor(pos / h), y = pos % h; b = (b << 1) | (px[(y * w + x) * 4 + 3] & 1); } o[i] = b; } return o; };
    if (w * h < 19 * 8 || new TextDecoder('latin1').decode(read(15)) !== 'stealth_pngcomp') return {};
    const len = new DataView(read(4).buffer).getUint32(0) / 8;
    if (!Number.isInteger(len) || (len + 19) * 8 > w * h) return {};
    const stream = new Blob([read(len)]).stream().pipeThrough(new DecompressionStream('gzip'));
    return JSON.parse(await new Response(stream).text());
  }
  async function fromImage(file) {
    let info = pngText(await file.arrayBuffer());
    if (!info.Comment) { try { info = await hiddenText(file); } catch (e) { info = {}; } }
    if (!info.Comment) return toast('이 그림엔 작태 기록이 안 남아 있어요.\n캡처나 다시 저장한 그림 말고 원본 파일을 넣어 주세요.', true);
    const c = JSON.parse(info.Comment), src = String(info.Source || ''), hash = (src.match(/[0-9A-F]{8}$/) || [])[0];
    const known = KNOWN_SOURCE[hash];
    const model = known || (/V5/.test(src) ? 'nai-diffusion-5-full' : /V4\.5/.test(src) ? 'nai-diffusion-4-5-full' : null);
    if (!model) return toast('V4.5나 V5로 뽑은 그림이 아니라서 쓸 수 없어요.\n(' + (src || '모델 기록 없음') + ')', true);
    const vp = (c.v4_prompt && c.v4_prompt.caption) || {}, vn = (c.v4_negative_prompt && c.v4_negative_prompt.caption) || {};
    const st = cleanStyle({ name: '주운 작태 ' + (S.styles.length + 1), model, steps: c.steps, scale: c.scale, rescale: c.cfg_rescale, sampler: c.sampler, noise: c.noise_schedule, width: c.width, height: c.height, seed: null, base: vp.base_caption || c.prompt, neg: vn.base_caption || c.uc });
    S.styles.push(st); S.style = st.id;
    const chars = (vp.char_captions || []).map((x, i) => ({ p: x.char_caption, n: ((vn.char_captions || [])[i] || {}).char_caption || '' })).filter((x) => x.p);
    save(); view = { edit: 'style', id: st.id }; render();
    if (chars.length && window.confirm('작태를 저장했어요. 그림 속 캐릭터 프롬프트 ' + chars.length + '개도 캐릭터 목록에 저장할까요?\n(지금 고른 캐릭터는 그대로예요)')) {
      chars.forEach((x) => S.charList.push(cleanChar({ name: '주운 캐릭터 ' + (S.charList.length + 1), prompt: x.p, neg: x.n }))); save(); render();
    }
    toast('작태를 꺼냈어요. 이름을 정하고 저장하세요.' + (known ? '' : '\n모델 버전은 추정이라 Full/Curated를 확인해 주세요.') + (c.strength != null && /Img2Img/i.test(c.request_type || '') ? '\nImage2Image로 만든 그림이라 이 작태만으로는 똑같이 안 나와요.' : ''), !known);
  }
  /* 채팅 답변을 통째로 읽기: 제목 줄 다음에 나오는 한글 없는 줄을 프롬프트로 봄 */
  function parseReply(txt) {
    const lines = String(txt).replace(/\r/g, '').split('\n').map((l) => l.trim());
    const plain = (l) => l.replace(/^[#>\-•\s]+|[*`_]{2,}/g, '').trim();
    const head = (l) => {
      const t = plain(l); if (!t || t.length > 70 || (t.match(/,/g) || []).length > 2) return null;
      let m;
      if ((m = t.match(/^캐릭터\s*(\d+)(.*)$/))) return { k: /Undesired|원치 않는/i.test(m[2]) ? 'cn' : 'cp', i: +m[1], rest: m[2] };
      if (/^(Undesired Content|원치 않는 콘텐츠)/i.test(t)) return { k: 'neg' };
      if ((m = t.match(/^(?:기본\s*)?프롬프트\s*(.*)$/)) || (m = t.match(/^Base Prompt\s*(.*)$/i))) return { k: 'base', rest: m[1] };
      return null;
    };
    const styles = [], chars = {}; let cur = null, buf = [], neg = '', cname = (r) => ((r || '').match(/[가-힣]{2,}/g) || []).find((w) => !/^(그대로|공통|왼쪽|오른쪽|원문|원본|프롬프트|전체)$/.test(w));
    const flush = () => {
      const v = buf.join(' ').replace(/\s+/g, ' ').trim().replace(/[,\s]+$/, ''); buf = [];
      if (!cur || !v) return;
      if (cur.k === 'base') styles.push({ base: v, label: cname(cur.rest) || '' });
      else if (cur.k === 'neg') neg = neg || v;
      else { const c = chars[cur.i] || (chars[cur.i] = { prompt: '', neg: '' }); if (cur.k === 'cp') { c.prompt = v; c.name = cname(cur.rest); } else c.neg = v; }
      cur = null;
    };
    for (const l of lines) {
      const h = head(l);
      if (h) { flush(); cur = h; continue; }
      if (/^```/.test(l)) { if (buf.length) flush(); continue; }
      if (!cur) continue;
      if (!l || /[가-힣]/.test(l) || !/[,:]/.test(l)) { if (buf.length) flush(); continue; }
      buf.push(l);
    }
    flush();
    if (!styles.length) return null;
    const t = txt.replace(/\*/g, ''), f = (re) => { const m = t.match(re); return m ? Number(m[1]) : null; };
    const modelLine = lines.map(plain).find((l) => /모델/.test(l) && /V(4\.5|5)\b/.test(l)) || t, mm = modelLine.match(/V(4\.5|5)\s*(Full|Curated)?/i);
    const model = 'nai-diffusion-' + (mm && mm[1] === '4.5' ? '4-5' : '5') + '-' + (mm && /curated/i.test(mm[2] || '') ? 'curated' : 'full');
    const wh = t.match(/(\d{3,4})\s*[×xX]\s*(\d{3,4})/), q = /Quality Tags[^\n,.]{0,12}켜/i.test(t), uc = /UC Preset[^\n,.]{0,6}Heavy/i.test(t);
    const missing = [!mm && '모델', f(/Guidance\D{0,4}([\d.]+)/i) === null && 'Guidance', f(/Rescale\D{0,4}([\d.]+)/i) === null && 'Rescale'].filter(Boolean);
    const artist = (b) => (b.match(/artist:\s*([^,:]+)/g) || []).slice(0, 2).map((a) => a.replace(/artist:\s*/, '').replace(/[_ ]?\(.*$/, '').trim()).join('·');
    return {
      missing,
      list: [
        ...styles.map((x) => ({ type: 'style', name: [artist(x.base) || '붙여넣은 작태', x.label].filter(Boolean).join(' '), model, steps: f(/Steps\D{0,4}(\d+)/i), scale: f(/Guidance\D{0,4}([\d.]+)/i), rescale: f(/Rescale\D{0,4}([\d.]+)/i), seed: f(/Seed\s*:?\s*(\d{4,})/i), width: wh && wh[1], height: wh && wh[2],
          base: x.base.replace(/,\s*$/, '') + (q ? Q45 : ''), neg: (uc ? UC45 : '') + neg })),
        ...Object.values(chars).filter((c) => c.prompt).map((c) => ({ type: 'char', name: c.name || (/navy hair/.test(c.prompt) ? '카이런' : '캐릭터'), prompt: c.prompt, neg: c.neg })),
      ],
    };
  }
  const same = (a, b, ks) => ks.every((k) => String(a[k] ?? '') === String(b[k] ?? ''));
  const freeName = (arr, n) => { let x = n, i = 2; while (arr.some((o) => o.name === x)) x = n + ' ' + i++; return x; };
  async function fromText(txt) {
    let j, missing = [];
    try { j = JSON.parse(txt.trim().replace(/^```\w*\s*|\s*```$/g, '')); } catch (e) { const got = parseReply(txt); if (!got) return toast('붙여넣은 글에서 프롬프트를 찾지 못했어요.\n채팅 답변을 \'기본 프롬프트\' 제목까지 포함해서 복사해 주세요.', true); j = got.list; missing = got.missing; }
    const list = Array.isArray(j) ? j : j && j.styles ? [...j.styles.map((s) => ({ ...s, type: 'style' })), ...(j.charList || []).map((c) => ({ ...c, type: 'char' }))] : [j];
    let a = 0, b = 0; const names = [], picked = [], backup = list.length > 6;
    let first = null;
    for (const o of list) {
      if (!o || typeof o !== 'object') continue;
      if (o.type === 'style' && o.base) {
        const x = cleanStyle(o), old = S.styles.find((y) => same(x, y, ['base', 'neg', 'model', 'scale', 'rescale', 'steps', 'seed', 'width', 'height']));
        if (!old) { x.name = freeName(S.styles, x.name); S.styles.push(x); }
        if (!first) { first = old || x; names.push(first.name); } a++;
      } else if (o.type === 'char' && o.prompt) {
        const x = cleanChar(o), old = S.charList.find((y) => same(x, y, ['prompt', 'neg']));
        if (!old) { x.name = freeName(S.charList, x.name); S.charList.push(x); }
        picked.push((old || x).id); names.push((old || x).name); b++;
      }
    }
    if (!a && !b) return toast('작태나 캐릭터를 찾지 못했어요.', true);
    if (!backup) { if (first) S.style = first.id; if (picked.length) S.chars = picked; }
    save(); view = null; render();
    if (backup) return toast('가져왔어요 · 작태 ' + a + '개, 캐릭터 ' + b + '개');
    if (!S.on) { S.on = true; save(); render(); }
    await matchModel(true);
    const st = curStyle();
    toast('입력했어요 · ' + names.join(' + ') + (st ? '\n' + MODELS[st.model] + ' · G' + st.scale + ' · R' + st.rescale + ' · ' + st.width + '×' + st.height : '') + (missing.length ? '\n글에 ' + missing.join(', ') + ' 값이 없어서 기본값을 넣었어요. 수정에서 확인해 주세요.' : '\n이제 생성을 누르면 돼요.') + (modelOk() ? '' : '\n모델은 직접 ' + MODELS[st.model] + '로 바꿔 주세요.'), missing.length || !modelOk());
  }

  /* ---------- 화면 ---------- */
  let root, view = null, open = false, toastTimer;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CSS = `
  :host{all:initial}*{box-sizing:border-box;font-family:Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
  .tab{position:fixed;right:0;top:38%;z-index:2147483000;border:1px solid #3a4070;border-right:0;border-radius:10px 0 0 10px;background:#1d2145;color:#f4f1e6;padding:12px 9px;font-size:13px;font-weight:700;cursor:pointer;line-height:1.35;max-width:92px;word-break:keep-all}
  .tab.on{background:#f3e6a8;color:#1b1d33;border-color:#f3e6a8}
  .pan{position:fixed;right:0;top:0;bottom:0;width:min(370px,100vw);z-index:2147483001;background:#13152c;color:#eceaf4;border-left:1px solid #343a66;display:flex;flex-direction:column;font-size:14px}
  .hd{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid #2a2f56}.hd b{font-size:16px;flex:1}
  .bd{flex:1;overflow:auto;padding:14px 16px 24px;overscroll-behavior:contain}
  button{font-size:14px;border:1px solid #3a4070;background:#1f2347;color:#eceaf4;border-radius:8px;padding:9px 12px;cursor:pointer;min-height:40px}button:hover{border-color:#8189c4}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid #f3e6a8;outline-offset:1px}
  .main{width:100%;font-weight:700;font-size:15px;min-height:48px;margin-bottom:6px}.main.on{background:#f3e6a8;color:#1b1d33;border-color:#f3e6a8}
  .hint{color:#a9add0;font-size:13px;line-height:1.5;margin:4px 0 14px;word-break:keep-all}
  h3{font-size:14px;margin:18px 0 8px}.row{display:flex;gap:6px;margin-bottom:6px}.pick{flex:1;text-align:left;min-width:0}.pick span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pick small{color:#a9add0;font-size:12px}.pick.on{border-color:#f3e6a8;background:#2b2d49}.pick.on span::before{content:"✓ ";color:#f3e6a8}
  label{display:block;font-size:13px;color:#c5c8e4;margin:12px 0 4px}input,textarea,select{width:100%;background:#0c0e20;color:#f1effa;border:1px solid #3a4070;border-radius:8px;padding:9px 10px;font-size:14px}textarea{min-height:110px;resize:vertical;line-height:1.45}
  .g{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.act{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}.ok{background:#f3e6a8;color:#1b1d33;border-color:#f3e6a8;font-weight:700}.del{color:#ffb3ab;margin-left:auto}
  .toast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483002;max-width:min(440px,92vw);background:#20254d;color:#f4f1e6;border:1px solid #6e77b8;border-radius:10px;padding:12px 16px;font-size:14px;line-height:1.5;white-space:pre-line;word-break:keep-all}.toast.bad{background:#4a1f28;border-color:#ff9c92}
  [hidden]{display:none!important}`;
  function toast(msg, bad) {
    if (!root) return;
    const t = root.querySelector('.toast'); t.textContent = msg; t.className = 'toast' + (bad ? ' bad' : ''); t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, bad ? 9000 : 5000);
  }
  function listHtml() {
    const st = curStyle();
    return `<button class="main ${S.on ? 'on' : ''}" data-a="toggle">${S.on ? '켜짐 · 누르면 끄기' : '꺼짐 · 누르면 켜기'}</button>
    <p class="hint">켜 두면 NovelAI 화면에 적힌 프롬프트 대신 아래에서 고른 내용으로 생성돼요. 화면의 글자는 안 바뀌는 게 정상이에요.</p>
    <button class="main ok" data-a="clip">채팅 답변 복사한 것 자동 입력</button><p class="hint">Claude 답변을 통째로 복사한 다음 이 버튼을 누르세요. 작태, 캐릭터, 설정을 한 번에 넣고 켜 줘요.</p>
    <h3>작태</h3>${S.styles.map((s) => `<div class="row"><button class="pick ${s.id === S.style ? 'on' : ''}" data-a="style" data-id="${s.id}"><span>${esc(s.name)}</span><small>${MODELS[s.model]} · G${s.scale} · R${s.rescale}${s.seed !== null ? ' · 시드 고정' : ''}</small></button><button data-a="edit-style" data-id="${s.id}" aria-label="${esc(s.name)} 수정">수정</button></div>`).join('')}
    <h3>캐릭터 (여러 명 가능)</h3>${S.charList.map((c) => `<div class="row"><button class="pick ${S.chars.includes(c.id) ? 'on' : ''}" data-a="char" data-id="${c.id}"><span>${esc(c.name)}</span></button><button data-a="edit-char" data-id="${c.id}" aria-label="${esc(c.name)} 수정">수정</button></div>`).join('')}
    <div class="row"><button data-a="new-char">캐릭터 새로 만들기</button></div>
    <label for="extra">이번에만 더할 태그 (배경, 포즈 등)</label><input id="extra" value="${esc(S.extra)}" placeholder="예: sitting, library">
    <h3>작태 추가</h3><div class="act" style="margin-top:0"><button data-a="img">그림에서 꺼내기</button><button data-a="paste">글 직접 붙여넣기</button><button data-a="new-style">직접 만들기</button></div>
    <h3>백업</h3><div class="act" style="margin-top:0"><button data-a="copy">전체 복사하기</button></div><p class="hint">복사한 글을 다른 기기의 '글 직접 붙여넣기'에 넣으면 그대로 옮겨져요.</p>
    <input type="file" accept="image/png,image/webp" id="file" hidden>`;
  }
  const area = (id, label, v) => `<label for="${id}">${label}</label><textarea id="${id}">${esc(v)}</textarea>`;
  const field = (id, label, v, extra) => `<div><label for="${id}">${label}</label><input id="${id}" value="${esc(v ?? '')}" inputmode="decimal" ${extra || ''}></div>`;
  function editHtml() {
    if (view.edit === 'paste') return `${area('txt', 'Claude 답변이나 백업한 글을 통째로 붙여넣으세요', '')}<div class="act"><button class="ok" data-a="paste-ok">추가하기</button><button data-a="back">취소</button></div>`;
    if (view.edit === 'char') { const c = S.charList.find((x) => x.id === view.id); return `<label for="name">이름</label><input id="name" value="${esc(c.name)}">${area('prompt', '캐릭터 프롬프트', c.prompt)}${area('neg', '캐릭터 원치 않는 콘텐츠', c.neg)}<div class="act"><button class="ok" data-a="save-char">저장</button><button data-a="back">취소</button><button class="del" data-a="del-char">삭제</button></div>`; }
    const s = S.styles.find((x) => x.id === view.id);
    return `<label for="name">이름</label><input id="name" value="${esc(s.name)}"><label for="model">모델</label><select id="model">${Object.entries(MODELS).map(([k, v]) => `<option value="${k}" ${k === s.model ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <div class="g">${field('scale', 'Guidance', s.scale)}${field('rescale', 'Rescale', s.rescale)}${field('steps', 'Steps', s.steps)}${field('seed', '시드 (비우면 랜덤)', s.seed)}${field('width', '가로', s.width)}${field('height', '세로', s.height)}</div>
    ${area('base', '기본 프롬프트', s.base)}${area('neg', '원치 않는 콘텐츠', s.neg)}<p class="hint">Quality Tags와 UC Preset은 자동으로 붙지 않아요. 필요하면 여기에 직접 적어 주세요. 그림에서 꺼낸 작태에는 이미 들어 있어요.</p>
    <div class="act"><button class="ok" data-a="save-style">저장</button><button data-a="back">취소</button><button data-a="dup-style">복제</button><button class="del" data-a="del-style">삭제</button></div>`;
  }
  function render() {
    if (!root) return;
    const tab = root.querySelector('.tab'), pan = root.querySelector('.pan'), here = /\/image/.test(location.pathname);
    tab.hidden = open || !here; pan.hidden = !open || !here;
    tab.classList.toggle('on', S.on); tab.textContent = S.on ? '프리셋 켜짐' : '프리셋';
    tab.title = S.on && curStyle() ? curStyle().name : '';
    const bd = root.querySelector('.bd'), y = view ? 0 : bd.dataset.list === '1' ? bd.scrollTop : 0;
    root.querySelector('.hd b').textContent = view ? { style: '작태 수정', char: '캐릭터 수정', paste: '글 붙여넣기' }[view.edit] : 'NAI 작태 프리셋';
    bd.innerHTML = view ? editHtml() : listHtml(); bd.dataset.list = view ? '0' : '1'; bd.scrollTop = y;
  }
  const val = (id) => root.getElementById(id).value;
  async function onClick(e) {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.dataset.id, a = b.dataset.a;
    if (a === 'open') { open = true; view = null; }
    else if (a === 'close') { open = false; view = null; }
    else if (a === 'back') view = null;
    else if (a === 'toggle') { S.on = !S.on; save(); render(); if (S.on) await matchModel(); else toast('껐어요. 이제 화면에 적힌 내용대로 생성돼요.'); return; }
    else if (a === 'style') { S.style = id; save(); render(); if (S.on) await matchModel(); return; }
    else if (a === 'char') { S.chars = S.chars.includes(id) ? S.chars.filter((x) => x !== id) : [...S.chars, id]; save(); }
    else if (a === 'edit-style') view = { edit: 'style', id };
    else if (a === 'edit-char') view = { edit: 'char', id };
    else if (a === 'new-style') { const s = cleanStyle({ name: '새 작태' }); S.styles.push(s); S.style = s.id; save(); view = { edit: 'style', id: s.id }; }
    else if (a === 'new-char') { const c = cleanChar({ name: '새 캐릭터' }); S.charList.push(c); save(); view = { edit: 'char', id: c.id }; }
    else if (a === 'clip') { let t = ''; try { t = await navigator.clipboard.readText(); } catch (err) { /* 권한 없음 */ } if (t.trim()) return fromText(t); view = { edit: 'paste' }; render(); toast('클립보드를 읽을 수 없어서 붙여넣기 칸을 열었어요.'); return; }
    else if (a === 'paste') view = { edit: 'paste' };
    else if (a === 'paste-ok') return fromText(val('txt'));
    else if (a === 'img') return root.getElementById('file').click();
    else if (a === 'copy') { const t = JSON.stringify({ styles: S.styles, charList: S.charList }); try { await navigator.clipboard.writeText(t); toast('복사했어요.'); } catch (err) { window.prompt('아래 글을 복사해 주세요.', t); } return; }
    else if (a === 'save-style') {
      const o = {}; for (const k of ['name', 'model', 'scale', 'rescale', 'steps', 'seed', 'width', 'height', 'base', 'neg']) o[k] = val(k);
      const i = S.styles.findIndex((x) => x.id === view.id), old = S.styles[i];
      S.styles[i] = { ...cleanStyle({ ...old, ...o }), id: old.id }; save(); view = null; toast('저장했어요.');
    } else if (a === 'dup-style') { const o = S.styles.find((x) => x.id === view.id), s = { ...clone(o), id: uid('s'), name: o.name + ' 복사본' }; S.styles.push(s); save(); view = { edit: 'style', id: s.id }; }
    else if (a === 'save-char') { const c = S.charList.find((x) => x.id === view.id); c.name = val('name') || c.name; c.prompt = val('prompt'); c.neg = val('neg'); save(); view = null; toast('저장했어요.'); }
    else if (a === 'del-style') { if (!window.confirm('이 작태를 삭제할까요?')) return; S.styles = S.styles.filter((x) => x.id !== view.id); if (S.style === view.id) { S.style = S.styles[0] ? S.styles[0].id : ''; } save(); view = null; }
    else if (a === 'del-char') { if (!window.confirm('이 캐릭터를 삭제할까요?')) return; S.charList = S.charList.filter((x) => x.id !== view.id); S.chars = S.chars.filter((x) => x !== view.id); save(); view = null; }
    render();
  }
  function mount() {
    if (root || !document.body) return;
    const host = document.createElement('div'); host.id = 'nai-preset-host';
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><button class="tab" data-a="open"></button><section class="pan" hidden aria-label="NAI 작태 프리셋"><div class="hd"><b></b><button data-a="close">닫기</button></div><div class="bd"></div></section><div class="toast" role="status" hidden></div>`;
    root.addEventListener('click', (e) => { onClick(e).catch((err) => toast('문제가 생겼어요: ' + err.message, true)); });
    root.addEventListener('input', (e) => { if (e.target.id === 'extra') { S.extra = e.target.value; save(); } });
    root.addEventListener('change', (e) => { if (e.target.id === 'file' && e.target.files[0]) { const f = e.target.files[0]; e.target.value = ''; fromImage(f).catch((err) => toast('그림을 읽지 못했어요: ' + err.message, true)); } });
    // NovelAI 단축키가 입력칸 글자를 가로채지 않게
    for (const t of ['keydown', 'keyup', 'keypress', 'paste', 'copy', 'cut']) host.addEventListener(t, (e) => e.stopPropagation());
    document.body.appendChild(host); render();
    let path = location.pathname;
    setInterval(() => { if (!host.isConnected) document.body.appendChild(host); if (path !== location.pathname) { path = location.pathname; render(); } }, 1000);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
