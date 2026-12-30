// ==UserScript==
// @name         NAI 작태 프리셋
// @namespace    seulgi.nai.preset
// @version      1.15.0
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

  const VERSION = '1.15.0', SITE = 'https://leso12.github.io/nai-preset/';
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
  const AIRY_NEG = 'low quality, bad anatomy, bad hands, bad feet, bad proportions, worst quality, jpeg artifacts, watermark, logo, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, 1.3::heavy shading, dark, painterly, 3d::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry';
  const DEFAULTS = {
    on: false, style: 's-bannri', chars: ['c-kairen'], extra: '', pose: 'side',
    styles: [
      { id: 's-airy-a', name: '추혜연 맑게 (최신)', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.6, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, artist:choo_hye_yeon, year 2024, year 2025, upper body, straight-on, facing viewer, light grey background, simple background, 1.3::clean thin lineart, flat color, light shading::, pale colors, bright, soft lighting, best quality, perfect anatomy, detailed line, detailed hair' + Q45, neg: UC45 + AIRY_NEG },
      { id: 's-thigh-a', name: '투샷 확정 · 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 1216, height: 832, seed: null,
        base: "1boy, 1girl, couple, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.3::cowboy shot, thighs up::, standing close together, filling the frame, 1.2::height difference::, rose garden, soft sunlight, dappled light, blurry background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, multiple girls, 1.3::full body, feet, wide shot, far away::, 1.2::simple face::, same height, chibi, size mismatch, white background, flat color, dull colors" },
      { id: 's-thigh-w', name: '투샷 확정 · 수채화', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 1216, height: 832, seed: null,
        base: "1boy, 1girl, couple, 0.5::artist:choo_hye_yeon::, 0.7::artist:soybean_(hisoybean)::, 0.9::artist:mery_(yangmalgage)::, 0.7::artist:m_m_pb::, 1.2::artist:bannri::, 1.7::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.3::cowboy shot, thighs up::, standing close together, filling the frame, 1.2::height difference::, 1.2::watercolor (medium), colorful, watercolor wash::, 1.1::pastel pink, sky blue and lavender shadows::, translucent light, pastel flowers, loose watercolor background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, multiple girls, 1.3::full body, feet, wide shot, far away::, 1.3::simple face, flat face, washed out face::, same height, chibi, size mismatch, 1.4::rainbow hair, multicolored hair, gradient hair::, 1.3::realistic, 3d, thick paint::, thick outlines, dull colors" },
      { id: 's-solo-full-a', name: '카이런 단독 확정 · 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::full body, head to toe::, standing, feet and shoes visible, filling the frame, looking at viewer, rose garden, soft sunlight, dappled light, blurry background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::upper body, close-up, cropped legs, feet out of frame, far away::, 1.2::simple face::, chibi, white background, flat color, dull colors" },
      { id: 's-erena-bun-a', name: '에레나 단독 · 토끼상 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, 1.2::artist:mery_(yangmalgage)::, artist:m_m_pb, artist:honnryou hanaru, artist:bannri, 1.4::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::bust portrait, chest up::, looking at viewer, filling the frame, rose garden, soft even daylight, blurry background, 1.1::soft cel shading, clean colors::, best quality, 1.2::detailed face, detailed eyes::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::full body, cowboy shot, lower body, far away::, 1.2::simple face::, chibi, white background, 1.3::realistic, painterly, heavy facial shading::, 1.2::long neck, long face::, yellow lighting, harsh sunlight, dull colors" },
      { id: 's-erena-joy-a', name: '에레나 단독 · 발랄 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, 1.2::artist:mery_(yangmalgage)::, artist:m_m_pb, artist:honnryou hanaru, artist:bannri, 1.4::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::bust portrait, chest up::, looking at viewer, 1.2::hair fluttering in wind, dynamic angle::, filling the frame, rose garden, soft even daylight, blurry background, 1.1::soft cel shading, clean colors::, best quality, 1.2::detailed face, detailed eyes::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::full body, cowboy shot, lower body, far away::, 1.2::simple face::, chibi, white background, 1.3::realistic, painterly, heavy facial shading::, 1.2::long neck, long face::, yellow lighting, harsh sunlight, dull colors" },
      { id: 's-erena-joy-b', name: '에레나 단독 · 발랄 푸른 장미', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, 1.2::artist:mery_(yangmalgage)::, artist:m_m_pb, artist:honnryou hanaru, artist:bannri, 1.4::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::bust portrait, chest up::, looking at viewer, 1.2::hair fluttering in wind, dynamic angle::, filling the frame, 1.2::blue roses::, rose garden, soft even daylight, blurry background, 1.1::soft cel shading, clean colors::, best quality, 1.2::detailed face, detailed eyes::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::full body, cowboy shot, lower body, far away::, 1.2::simple face::, chibi, white background, 1.3::realistic, painterly, heavy facial shading::, 1.2::long neck, long face::, yellow lighting, harsh sunlight, dull colors" },
      { id: 's-seed-e', name: '옛날 · 에레나 단독 푸른 장미', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.41, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: 1611387435,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, 1.2::artist:mery_(yangmalgage)::, artist:m_m_pb, artist:honnryou hanaru, artist:bannri, 1.4::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::bust portrait, chest up::, looking at viewer, filling the frame, 1.2::blue roses::, rose garden, soft even daylight, blurry background, 1.1::soft cel shading, clean colors::, best quality, 1.2::detailed face, detailed eyes::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::full body, cowboy shot, lower body, far away::, 1.2::simple face::, chibi, white background, 1.3::realistic, painterly, heavy facial shading::, 1.2::long neck, long face::, yellow lighting, harsh sunlight, dull colors" },
      { id: 's-seed-k1', name: '카이런 단독 · 옆을 보는', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: 1611387435,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::full body, head to toe::, standing, feet and shoes visible, filling the frame, 1.2::looking to the side, head turned slightly::, rose garden, soft sunlight, dappled light, blurry background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::upper body, close-up, cropped legs, feet out of frame, far away::, 1.2::simple face::, chibi, white background, flat color, dull colors" },
      { id: 's-seed-k2', name: '카이런 단독 · 깃을 만지는 손', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: 1611387435,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::full body, head to toe::, standing, feet and shoes visible, filling the frame, looking at viewer, 1.2::adjusting collar, hand on own collar, black gloves::, rose garden, soft sunlight, dappled light, blurry background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::upper body, close-up, cropped legs, feet out of frame, far away::, 1.2::simple face::, chibi, white background, flat color, dull colors" },
      { id: 's-seed-k3', name: '카이런 단독 · 달밤 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: 1611387435,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::full body, head to toe::, standing, feet and shoes visible, filling the frame, looking at viewer, rose garden, 1.2::night, moonlight, blue roses::, blurry background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::upper body, close-up, cropped legs, feet out of frame, far away::, 1.2::simple face::, chibi, white background, flat color, dull colors" },
      { id: 's-erena-bust-a', name: '에레나 단독 흉상 · 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, 1.2::artist:mery_(yangmalgage)::, artist:m_m_pb, artist:honnryou hanaru, artist:bannri, 1.4::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::bust portrait, chest up::, looking at viewer, filling the frame, rose garden, soft even daylight, blurry background, 1.1::soft cel shading, clean colors::, best quality, 1.2::detailed face, detailed eyes::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::full body, cowboy shot, lower body, far away::, 1.2::simple face::, chibi, white background, 1.3::realistic, painterly, heavy facial shading::, 1.2::long neck, long face::, yellow lighting, harsh sunlight, dull colors" },
      { id: 's-erena-full-a', name: '에레나 단독 전신 · 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, 1.2::artist:mery_(yangmalgage)::, artist:m_m_pb, artist:honnryou hanaru, artist:bannri, 1.4::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.7::full body, wide shot::, 1.3::standing on garden path, whole figure visible from head to shoes, legs, shoes::, looking at viewer, rose garden, soft even daylight, blurry background, 1.1::soft cel shading, clean colors::, best quality, 1.2::detailed face, detailed eyes::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.6::upper body, portrait, bust, close-up, cowboy shot, cropped legs, feet out of frame::, 1.2::simple face::, chibi, white background, 1.3::realistic, painterly, heavy facial shading::, 1.2::long neck, long face::, yellow lighting, harsh sunlight, dull colors" },
      { id: 's-body-a', name: '단독 전신 · 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.7::full body, wide shot::, 1.3::standing on garden path, whole figure visible from head to shoes, legs, shoes::, looking at viewer, rose garden, soft sunlight, dappled light, blurry background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.6::upper body, portrait, bust, close-up, cowboy shot, cropped legs, feet out of frame::, 1.2::simple face::, chibi, white background, flat color, dull colors" },
      { id: 's-solo-full-w', name: '단독 전신 · 수채화', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.5::artist:choo_hye_yeon::, 0.7::artist:soybean_(hisoybean)::, 0.9::artist:mery_(yangmalgage)::, 0.7::artist:m_m_pb::, 1.2::artist:bannri::, 1.7::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.7::full body, wide shot::, 1.3::standing, whole figure visible from head to shoes, legs, shoes::, looking at viewer, 1.2::watercolor (medium), colorful, watercolor wash::, 1.1::pastel pink, sky blue and lavender shadows::, translucent light, pastel flowers, loose watercolor background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.6::upper body, portrait, bust, close-up, cowboy shot, cropped legs, feet out of frame::, 1.3::simple face, flat face, washed out face::, chibi, 1.4::rainbow hair, multicolored hair, gradient hair::, 1.3::realistic, 3d, thick paint::, thick outlines, dull colors" },
      { id: 's-solo-bust-a', name: '단독 흉상 · 정원', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::bust portrait, chest up::, looking at viewer, filling the frame, rose garden, soft sunlight, dappled light, blurry background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::full body, cowboy shot, lower body, far away::, 1.2::simple face::, chibi, white background, flat color, dull colors" },
      { id: 's-solo-bust-w', name: '단독 흉상 · 수채화', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.5::artist:choo_hye_yeon::, 0.7::artist:soybean_(hisoybean)::, 0.9::artist:mery_(yangmalgage)::, 0.7::artist:m_m_pb::, 1.2::artist:bannri::, 1.7::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, 1.4::bust portrait, chest up::, looking at viewer, filling the frame, 1.2::watercolor (medium), colorful, watercolor wash::, 1.1::pastel pink, sky blue and lavender shadows::, translucent light, pastel flowers, loose watercolor background, best quality, 1.3::detailed face, defined facial features, detailed eyes::, 1.1::nose shadow, facial shading::, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, 2people, couple, 1.3::full body, cowboy shot, lower body, far away::, 1.3::simple face, flat face, washed out face::, chibi, 1.4::rainbow hair, multicolored hair, gradient hair::, 1.3::realistic, 3d, thick paint::, thick outlines, dull colors" },
      { id: 's-mix-22', name: '시험 22 · 공유 작태 그대로', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.6, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.1::artist:tobo_katsuo::, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, solo artist, -5::artist collaboration::, -5::unfinished::, year 2024, year 2025, -3::multiple views::, plain white background, upper body, best quality, perfect anatomy, detailed line, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry" },
      { id: 's-mix-23', name: '시험 23 · 공유 작태 + 맑은 색', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.3, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.1::artist:tobo_katsuo::, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, solo artist, -5::artist collaboration::, -5::unfinished::, year 2024, year 2025, -3::multiple views::, plain white background, upper body, 1.1::pale color, soft cel shading::, peach shadows, light blush, soft lighting, high key, best quality, perfect anatomy, detailed line, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry" },
      { id: 's-mix-20', name: '시험 20 · lentain 중심', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.9::artist:lentain::, 0.6::artist:sqloveraven::, 0.6::artist:suzumi (ccroquette)::, 0.4::artist:kurumi (recycllamo)::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.1::colored lineart, clean lineart::, light blush, soft lighting, detailed eyes, detailed hair, best quality, very aesthetic, highly detailed, masterpiece, no text", neg: "1.3::realistic, photorealistic, 3d, thick paint::, 1.2::black outlines, hatching (texture)::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-mix-21', name: '시험 21 · runa 중심', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.8::artist:runa (nori31291404)::, 0.6::artist:sqloveraven::, 0.5::artist:lentain::, 0.4::artist:chamsut0905::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.1::colored lineart, clean lineart::, light blush, soft lighting, detailed eyes, detailed hair, best quality, very aesthetic, highly detailed, masterpiece, no text", neg: "1.3::realistic, photorealistic, 3d, thick paint::, 1.2::black outlines, hatching (texture)::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-mix-13', name: '시험 13 · 셋 주력 + 둘 보조', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.9::artist:mgmg 1012::, 0.9::artist:muksal::, 0.9::artist:nong 345::, 0.3::artist:kim eb::, 0.3::artist:kayu (yukagoin)::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-mix-14', name: '시험 14 · 셋 주력 + 몽글 보조', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.8::artist:mgmg 1012::, 0.8::artist:muksal::, 0.8::artist:nong 345::, 0.5::artist:choo_hye_yeon::, 0.3::artist:quasarcake::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.2::brown lineart, thin delicate lineart::, 1.2::pale color, soft cel shading::, 0.7::watercolor (medium)::, peach shadows, lavender shadows, soft lighting, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "1.4::black outlines, thick outlines, black shadows, high contrast::, 1.3::realistic, 3d, painterly, thick paint, gradient background, drop shadow::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text" },
      { id: 's-mix-15', name: '시험 15 · mgmg 중심 + 몽글 보조', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 1.1::artist:mgmg 1012::, 0.5::artist:muksal::, 0.5::artist:nong 345::, 0.5::artist:choo_hye_yeon::, 0.3::artist:quasarcake::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.2::brown lineart, thin delicate lineart::, 1.2::pale color, soft cel shading::, 0.7::watercolor (medium)::, peach shadows, lavender shadows, soft lighting, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "1.4::black outlines, thick outlines, black shadows, high contrast::, 1.3::realistic, 3d, painterly, thick paint, gradient background, drop shadow::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text" },
      { id: 's-mix-11', name: '시험 11 · 여캐 몽글', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.2, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 1.1::artist:choo_hye_yeon::, 0.5::artist:quasarcake::, 0.4::artist:ningen mame::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.3::brown lineart, red lineart, thin delicate lineart::, 1.2::pale color, white theme, flat color, soft cel shading::, peach shadows, lavender shadows, translucent pale skin, soft lighting, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "1.4::black outlines, thick outlines, black shadows, high contrast::, 1.3::realistic, 3d, painterly, thick paint, gradient background, drop shadow::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text" },
      { id: 's-mix-18', name: '옛날 · 시험 18 · 새 다섯 섞기', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.8::artist:say hana::, 0.8::artist:dsmile::, 0.5::artist:unfair::, 0.4::artist:rolla::, 0.3::artist:momae mac::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-mix-19', name: '옛날 · 시험 19 · mgmg 얼굴 + 새 작가', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.9::artist:mgmg 1012::, 0.6::artist:say hana::, 0.5::artist:dsmile::, 0.3::artist:unfair::, 0.3::artist:rolla::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-6', name: '옛날 · 작가6 · say hana만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:say hana, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-7', name: '옛날 · 작가7 · dsmile만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:dsmile, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-8', name: '옛날 · 작가8 · unfair만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:unfair, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-9', name: '옛날 · 작가9 · rolla만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:rolla, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-10', name: '옛날 · 작가10 · momae mac만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:momae mac, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-mix-16', name: '옛날 · 시험 16 · 붉은 선 플랫', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.8::artist:choo_hye_yeon::, 0.5::artist:mgmg 1012::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.5::red lineart, colored lineart, thin delicate lineart::, 1.4::flat color, limited palette, pale color::, 1.1::hatching (texture)::, pale pink skin, light blue shadows, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "1.5::black outlines, thick outlines, black shadows, high contrast::, 1.4::gradient, glossy, shiny hair, soft shading, airbrushed::, 1.3::realistic, 3d, painterly, thick paint::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text" },
      { id: 's-mix-17', name: '옛날 · 시험 17 · 붉은 선 + 하늘', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.8::artist:choo_hye_yeon::, 0.5::artist:mgmg 1012::, -3::artist collaboration::, year 2024, year 2025, upper body, 1.2::blue sky, cumulonimbus cloud, day, outdoors::, cyan theme, 1.5::red lineart, colored lineart, thin delicate lineart::, 1.4::flat color, limited palette, pale color::, 1.1::hatching (texture)::, pale pink skin, light blue shadows, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "1.5::black outlines, thick outlines, black shadows, high contrast::, 1.4::gradient, glossy, shiny hair, soft shading, airbrushed::, 1.3::realistic, 3d, painterly, thick paint::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text" },
      { id: 's-airy-b', name: '옛날 · 섞은 작태 맑게 (최신)', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.61, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, 0.8::artist:choo_hye_yeon::, 0.8::artist:soybean_(hisoybean)::, 0.7::artist:mery_(yangmalgage)::, 0.7::artist:m_m_pb::, 1.0::artist:bannri, artist:etceteraart::, 1.0::artist:bloodybeni::, -5::artist collaboration::, -3::multiple views::, year 2024, year 2025, upper body, straight-on, facing viewer, light grey background, simple background, 1.2::clean thin lineart, flat color, light shading::, pale colors, bright, best quality, perfect anatomy, detailed line, detailed hair' + Q45, neg: UC45 + AIRY_NEG },
      { id: 's-full-22', name: '옛날 · 전신 투샷 · 시험 22', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.61, sampler: 'k_euler_ancestral', noise: 'karras', width: 1024, height: 1024, seed: null,
        base: "1boy, 1girl, couple, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, year 2025, -3::multiple views::, white background, 1.4::full body, wide shot::, standing side by side, 1.3::height difference, her head reaches just below his chin::, best quality, detailed face, detailed line, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, multiple girls, 1.4::upper body, cowboy shot, close-up, cropped legs, feet out of frame::, same height, chibi, size mismatch" },
      { id: 's-mix-12', name: '옛날 · 시험 12 · 다섯 작가 섞기', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, 0.7::artist:mgmg 1012::, 0.7::artist:kim eb::, 0.7::artist:muksal::, 0.7::artist:nong 345::, 0.7::artist:kayu (yukagoin)::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-1', name: '옛날 · 작가1 · mgmg만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:mgmg 1012, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-2', name: '옛날 · 작가2 · kim eb만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:kim eb, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-3', name: '옛날 · 작가3 · muksal만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:muksal, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-4', name: '옛날 · 작가4 · nong만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:nong 345, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-one-5', name: '옛날 · 작가5 · kayu만', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.21, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1girl, solo, artist:kayu (yukagoin), year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry" },
      { id: 's-mix-10', name: '시험 10 · 2번 얼굴 몽글하게', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1boy, solo, 0.8::artist:choo_hye_yeon::, 0.8::artist:bannri::, 0.7::artist:bloodybeni::, 0.6::artist:mery_(yangmalgage)::, -3::artist collaboration::, year 2024, year 2025, upper body, straight-on, facing viewer, white background, simple background, 1.2::clean thin lineart::, 1.1::pastel colors, pale color, soft gradient, light shading::, 0.7::watercolor (medium)::, brown lineart, light blush, lavender shadows, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "1.4::pure black, black shadows, high contrast::, 1.3::monochrome, greyscale, spot color, hatching (texture)::, 1.3::realistic, 3d, thick paint::, 1.2::multicolored hair, rainbow hair, neon::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, watermark, logo, text" },
      { id: 's-mix-9', name: '옛날 · 시험 9 몽글 수채화', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.22, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1boy, solo, 0.8::artist:choo_hye_yeon::, 0.6::artist:ask (askzy)::, 0.5::artist:ningen mame::, 0.5::artist:quasarcake::, 0.4::artist:rurudo::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.4::watercolor (medium), pastel colors, pale color::, 1.2::soft gradient, soft focus, white glow, high key::, 1.1::brown lineart, thin loose lineart::, lavender shadows, light blush, pink skin tint, paper texture, dark clothes in washed-out blue-grey watercolor, soft lighting, very aesthetic, masterpiece, no text", neg: "1.4::black shadows, pure black, high contrast, dark::, 1.3::monochrome, greyscale, flat color, hatching (texture)::, 1.3::realistic, 3d, thick paint, oil painting::, 1.3::multicolored hair, rainbow hair, neon, saturated::, thick outlines, black outlines, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text" },
      { id: 's-mix-7', name: '옛날 · 시험 7 2번 얼굴, 먹칠만 빼기', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.28, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1boy, solo, 0.8::artist:choo_hye_yeon::, 0.8::artist:bannri::, 0.7::artist:bloodybeni::, 0.6::artist:mery_(yangmalgage)::, -3::artist collaboration::, year 2024, year 2025, upper body, light grey background, simple background, 1.1::thin lineart, colored lineart, light shading::, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "1.4::monochrome, greyscale, spot color::, 1.2::black shadows, hatching (texture), high contrast::, 1.3::multicolored hair, rainbow hair, iridescent::, 1.2::realistic, 3d, painterly::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, artistic error, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text, makeup, blurry" },
      { id: 's-mix-8', name: '옛날 · 시험 8 주운 작태 고침', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.28, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1boy, solo, artist:choo_hye_yeon, 0.5::artist:quasarcake::, 0.5::artist:chenpeipeiii::, 0.4::artist:sho (sho lwlw)::, 0.4::artist:wanke::, -3::artist collaboration::, year 2024, year 2025, upper body, light grey background, simple background, 1.1::thin lineart, colored lineart, light shading::, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", neg: "1.4::monochrome, greyscale, spot color::, 1.2::black shadows, hatching (texture), high contrast::, 1.3::multicolored hair, rainbow hair, iridescent::, 1.2::realistic, 3d, painterly::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, artistic error, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text, makeup, blurry" },
      { id: 's-mix-4', name: '옛날 · 시험 4 2번 얼굴 + 맑은 색', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.25, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1boy, solo, 0.8::artist:choo_hye_yeon::, 0.8::artist:bannri::, 0.7::artist:bloodybeni::, 0.6::artist:mery_(yangmalgage)::, -3::artist collaboration::, year 2024, year 2025, upper body, straight-on, facing viewer, light grey background, simple background, 1.2::colored lineart, thin lineart::, 1.3::full color, soft pastel shading, watercolor shading::, colorful hair highlights, rosy skin tint, bright, soft lighting, best quality, perfect anatomy, detailed line, detailed hair, very aesthetic, masterpiece, no text", neg: "1.6::monochrome, greyscale, limited palette, spot color::, 1.4::black shadows, hatching (texture), ink, thick lineart, heavy black::, 1.2::painterly, 3d, realistic::, nsfw, lowres, worst quality, bad quality, low quality, jpeg artifacts, very displeasing, artistic error, film grain, dithering, halftone, screentone, multiple views, blank page, bad anatomy, bad hands, bad proportions, watermark, logo, text, 3::makeup::, sepia, beard, mustache, multiple boys, halo, blurry" },
      { id: 's-mix-5', name: '옛날 · 시험 5 2번 얼굴 + 주운 작태', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.15, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1boy, solo, 0.8::artist:choo_hye_yeon::, 0.7::artist:bannri::, 0.6::artist:bloodybeni::, 0.6::artist:mery_(yangmalgage)::, 0.6::artist:quasarcake::, 0.5::artist:chenpeipeiii::, 0.5::artist:sho (sho lwlw)::, -5::artist collaboration::, year 2024, year 2025, upper body, straight-on, facing viewer, light grey background, simple background, 1.2::colored lineart, thin lineart::, 1.3::full color, soft pastel shading, watercolor shading::, colorful hair highlights, rosy skin tint, bright, soft lighting, best quality, perfect anatomy, detailed line, detailed hair, very aesthetic, masterpiece, no text", neg: "1.6::monochrome, greyscale, limited palette, spot color::, 1.4::black shadows, hatching (texture), ink, thick lineart, heavy black::, 1.2::painterly, 3d, realistic::, nsfw, lowres, worst quality, bad quality, low quality, jpeg artifacts, very displeasing, artistic error, film grain, dithering, halftone, screentone, multiple views, blank page, bad anatomy, bad hands, bad proportions, watermark, logo, text, 3::makeup::, sepia, beard, mustache, multiple boys, halo, blurry" },
      { id: 's-mix-6', name: '옛날 · 시험 6 주운 작태 그대로', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5, rescale: 0.05, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: "1boy, solo, 0.8::artist:sho (sho lwlw)::, artist:lal!role, 0.8::artist:wanke::, 0.5::artist:yoneyama mai::, 0.3::artist:fuzichoco::, 0.65::artist:quasarcake::, artist:chenpeipeiii, artist:2015x127, artist:chuzenji, 0.8::artist:sqloveraven::, 0.8::artist:mx2j::, -5::artist collaboration::, year 2024, year 2025, upper body, straight-on, facing viewer, light grey background, simple background, best quality, amazing quality, very aesthetic, highres, incredibly absurdres, no text", neg: "blank page, text, logo, watermark, too many watermarks, reference, signature, artist name, dated, artistic error, scan artifacts, jpeg artifacts, upscaled, aliasing, film grain, heavy film grain, dithering, chromatic aberration, digital dissolve, halftone, screentones, artist:xinzoruo, artist:milkpanda, artist:kurukurumagical, artist collaboration, one-hour drawing challenge, toon (style), 1990s (style), 4koma, 2koma, mutation, deformed, distorted, disfigured, bad anatomy, unnatural hair, bad face, mob face, bad eyes, empty eyes, bad proportions, bad limbs, amputee, bad arm, bad hands, bad hand structure, extra digits, fewer digits, bad leg, extra leg, distorted composition, bad perspective, multiple views, disorganized colors, unfinished, incomplete, displeasing, very displeasing, unsatisfactory, inadequate, deficient, subpar, poor, blurry, lowres, worst quality, bad quality, fewer details, bad portrait, bad illustration" },
      { id: 's-mix-1', name: '옛날 · 시험 1 추혜연 중심', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.3, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, 1.1::artist:choo_hye_yeon::, 0.6::artist:bannri::, 0.5::artist:etceteraart::, 0.4::artist:soybean_(hisoybean)::, -3::artist collaboration::, year 2024, year 2025, upper body, straight-on, facing viewer, light grey background, simple background, 1.2::clean thin lineart, flat color, light shading::, bright, soft lighting, best quality, perfect anatomy, detailed line, detailed hair' + Q45, neg: UC45 + AIRY_NEG },
      { id: 's-mix-2', name: '시험 2 · 고르게', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.4, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, 0.8::artist:choo_hye_yeon::, 0.8::artist:bannri::, 0.7::artist:bloodybeni::, 0.6::artist:mery_(yangmalgage)::, -3::artist collaboration::, year 2024, year 2025, upper body, straight-on, facing viewer, light grey background, simple background, 1.2::clean thin lineart, flat color, light shading::, bright, soft lighting, best quality, perfect anatomy, detailed line, detailed hair' + Q45, neg: UC45 + AIRY_NEG },
      { id: 's-mix-3', name: '옛날 · 시험 3 선명한 미남', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.3, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, 0.9::artist:bloodybeni::, 0.8::artist:bannri::, 0.6::artist:m_m_pb::, 0.5::artist:choo_hye_yeon::, -3::artist collaboration::, year 2024, year 2025, upper body, straight-on, facing viewer, light grey background, simple background, 1.2::clean thin lineart, flat color, light shading::, bright, soft lighting, best quality, perfect anatomy, detailed line, detailed hair' + Q45, neg: UC45 + AIRY_NEG },
      { id: 's-choo', name: '옛날 · 추혜연 진하게', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.6, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, artist:choo_hye_yeon, year 2024, year 2025, plain white background, straight-on, portrait, best quality, perfect anatomy, detailed line, detailed hair' + Q45,
        neg: UC45 + 'low quality, bad anatomy, bad hands, bad feet, bad proportions, worst quality, jpeg artifacts, watermark, logo, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry' },
      { id: 's-bannri', name: '옛날 · bannri·bloodybeni', model: 'nai-diffusion-4-5-full', steps: 28, scale: 6, rescale: 0.6, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, 0.1::artist:tobo_katsuo::, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni, ::, solo artist, -5::artist collaboration::, -5::unfinished::, year 2024, year 2025, -3::multiple views::, -1::head framed out, hair framed out,::, plain white background, portrait, best quality, perfect anatomy, detailed line, detailed hair' + Q45,
        neg: UC45 + 'low quality, bad anatomy, bad hands, bad feet, bad proportions, worst quality, jpeg artifacts, watermark, logo, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry' },
      { id: 's-badnick', name: '옛날 · badnick69·nishikujic', model: 'nai-diffusion-4-5-full', steps: 28, scale: 5.5, rescale: 0.16, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: '1boy, solo, masterpiece, best quality, artist:badnick69_(camchi), artist:nishikujic, year 2025, artist:ratatatat74, white background, simple background, artist:zhibuji loom, artist:ugonba (howatoro), year 2024, artist:rehu_(astd5787), upper body, looking at viewer',
        neg: 'text, logo, watermark, too many watermarks, blank page, text-only page, reference, username, signature, artist:xinzoruo, artist:milkpanda, artist collaboration, variant set, large variant set, 4koma, 2koma, toon (style), oekaki, chibi, turnaround, film grain, monochrome, dithering, halftone, screentones, dated, old, 1990s (style), mutation, deformed, distorted, disfigured, artistic error, distorted anatomy, anatomical structure error, asymmetrical face, unnatural hair, bad eyes, cloudy eyes, blank eyes, pointy ears, bad proportions, bad limb, bad hands, extra hands, bad hand structure, extra digits, fewer digits, bad legs, extra legs, amputee, distorted composition, bad perspective, multiple views, negative space, animation error, chromatic aberration, disorganized colors, scan artifacts, jpeg artifacts, vertical lines, vertical banding, worst quality, bad quality, lowres, blurry, upscaled, fewer details, unfinished, incomplete, amateur, cheesy, unsatisfactory, inadequate, deficient, subpar, poor, displeasing, very displeasing, bad illustration, bad portrait' },
      { id: 's-tomato-k', name: '옛날 · 토마토 그림체 카이런용 (V5)', model: 'nai-diffusion-5-full', steps: 28, scale: 5.8, rescale: 0.28, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216,
        base: "1boy, solo,\n{newest,\nyear 2026,\nyear 2025,\nyear 2024,\n\nbest illustration quality,\nKorean webtoon illustration art style,\nKorean BL webtoon illustration art style,\nofficial webtoon art,\nwebtoon coloring},\n\n2.4::Korean BL webtoon illustration art style::,\n2.2::Korean idol webtoon illustration art style::,\n2.1::official webtoon art::,\n2::masterpiece::,\n1.5::best illustration::,\n1.3::artist:hwan_(mob_hwan)::,\n1.3::artist:yan_(bltyann)::,\n1.1::artist:yotti::,\n1.1::artist:0000k lll::,\n1.0::artist:kkia::,\n0.7::artist:mery (yangmalgage)::,\n0.6::artist:atie1225 ::,\n0.5::artist:chenpeipeii::,\n0.5::artist:alfi (tok)::,\n0.4::artist:beaker pour::,\n\n(quality & texture & detail),\n\n{best quality,\namazing quality,\nultra highres,\nextremely highres,\nextremely detailed,\nintricate details,\ndelicate features,\nhighly finished,\nclean detailed surfaces,\nrich material detail,\nprecise facial features,\nperfect anatomy,\ntop aesthetic,\nvery aesthetic,\nhigh complexity,\nhigh contrast},\n\n1.3::highly detailed digital illustration::,\n1.3::clean lineart::,\n1.2::crisp lineart::,\n1.2::webtoon coloring::,\n1.1::natural detailed textures::,\n0.7::ink (medium)::,\nvibrant color,\n\n(lighting & shadows),\n\n1.45::cel shading::,\n1.25::soft shading::,\n1.25::clear shadow shapes::,\n1.2::graphic shading::,\n1.2::hard shadows::,\n1.2::natural lighting::,\n1.2::natural shadows::,\n1.15::high contrast coloring::,\n1.15::defined form shading::,\n1.15::soft contact shadows::,\n1.15::consistent shadow direction::,\n1.1::clear light direction::,\n1.1::dynamic fabric fold shading::,\n1.1::clean highlight edges::,\n1.05::three-dimensional form shading::,\n1.05::smooth tonal transitions::,\n\n(character & composition),\n\n1.7::character-focused composition::,\n1.6::prominent character::,\n1.5::clear character presence::,\n1.4::character-centered framing::,\n1.35::natural character framing::,\n1.3::clear subject hierarchy::,\n1.25::character as primary subject::,\n1.2::natural composition::,\n1.2::varied perspective::,\n1.15::natural viewing angle::,\n1.15::natural body positioning::,\n1.15::clear silhouette::,\n1.1::natural visual flow::,\n1.15::appropriate depth::,\n1.1::natural spatial composition::,\n\n(scene & environment),\n\n1.25::contextually appropriate environment::,\n1.2::scene-specific environment::,\n1.2::detailed environment::,\n1.15::rich environmental details::,\n1.1::detailed background::,\n1.1::natural background detail::,\n1.2::character-environment integration::,\n1.15::character situated within the environment::,\n1.1::natural interaction with surroundings::,\n1.1::scene coherence::,\n1.1::scene appropriate lighting::,\n1.1::scene appropriate atmosphere::,\n\n(form & object integrity),\n\n1.2::clear object boundaries::,\n1.2::clear separation of forms::,\n1.15::distinct physical surfaces::,\n1.15::coherent object structure::,\n1.15::clean silhouette separation::,\n1.1::clear anatomical structure::,\n1.1::consistent physical continuity::,\n1.1::separate environmental elements::,\n\n(additional direction),\n-4::artist collaboration, simple illustration, simple art style, censored::,\n-2::painterly, brushstroke, photorealistic, ray tracing::,\n-1.5::flat color, screentone, hatching, thick lineart::,\n-1::artist name, watermark, text::,\n-2::sketch, unfinished::,\n-1::multiple views, bad anatomy, loli, big head, bad proportions::,\n-2::lower eyelashes, aquiline nose, no nose, long nose, sharp nose::,\n-1::monochrome, muted color, pale color, pastel color, anime coloring::,\n\nupper body, sitting by a window, leaning slightly, chin resting on one hand, looking at viewer, red roses on a white tablecloth in the foreground, warm natural window light, clear shadows across the face and clothes, cream white and deep red color palette, no text", neg: "girl,\nfeminine,\nnsfw,\nartist collaboration,\nunnatural,\nundetail,\nsketch,\nblurry lineart,\nfaint lineart,\npainterly,\nphotorealistic,\nplastic texture,\nclay texture,\npixel art,\n3d,\nabstract,\nlow quality,\nlowres,\nlow-resolution,\nworst quality,\nnormal quality,\njpeg artifacts,\nupscaled,\nfewer details,\nbad anatomy,\nbad hands,\nbad feet,\nbad proportions,\nbad posture,\nbad limbs,\nbad arm,\nbad leg,\nbad hand structure,\nmalformed hands,\nunclear fingertips,\nmissing limbs,\nextra limbs,\nextra arms,\nextra legs,\nmissing fingers,\nextra fingers,\nextra digit,\nextra digits,\nfewer digits,\nfused fingers,\nextra toes,\nx-ray,\nbad face,\nbad portrait,\nbad eyes,\npoorly drawn eyes,\npoorly drawn face,\ndistorted face,\ndistorted facial features,\ncloned face,\nugly,\nmob face,\nempty eyes,\nextra eyes,\nlazy eye,\nasymmetrical eyes,\ncross-eyed,\nsmall eyes,\ncloudy eyes,\nbig nose,\nbig mouth,\nwrong body proportions,\nunrealistic proportions,\ndistorted body,\nbig head,\nwrong head size,\nlong neck,\nunnatural hair,\nlong hair,\nhairy,\nbeard,\narmpit hair,\nmutation,\nmutated,\ndisfigured,\ndeformed,\ndistorted,\nunfinished,\nincomplete,\namateur style,\ncheesy,\nunsatisfactory,\ninadequate,\ndeficient,\nsubpar,\npoor,\ndispleasing,\nvery displeasing,\nbad lighting,\nbad shadows,\ninconsistent lighting,\ninconsistent shadows,\ninconsistent light direction,\ninconsistent shadow direction,\nfloating shadows,\ndetached shadows,\nmissing shadows,\nexcessive bloom,\noverexposure,\nunderexposure,\nharsh lighting,\nflat lighting,\nray traced lighting,\nvolumetric lighting,\nsubsurface scattering,\ngrainy,\nblurry,\nairbrushed,\nchromatic aberration,\nscan artifacts,\naliasing,\ndithering,\nhalftone,\nscreentone,\ndigital dissolve,\nfilm grain,\nbad composition,\ndistorted composition,\nbad perspective,\ncropped,\nawkward,\ndisorganized colors,\nunrealistic colors,\nmessy details,\nbad illustration,\nsplit theme,\nsplit screen,\nmultiple views,\nmultiple scenes,\nmultiple shots,\nmultiple panels,\ncomic panels,\npanel layout,\npanel borders,\npanel divisions,\nsplit panels,\ndivided composition,\ncollage,\nmontage,\ndiptych,\ntriptych,\nstoryboard,\ncomic strip,\nsequence of scenes,\nsequential panels,\ninset panel,\ninset image,\npicture within picture,\nseparate frames,\nmultiple frames,\nmultiple compositions,\nscene transition,\nwrong background,\ninappropriate background,\nunrelated background,\nrandom background,\nbackground mismatch,\ndistorted background,\nbad background,\npoorly drawn background,\nempty background,\nflat background,\nbackground artifacts,\nbackground distortion,\nbackground perspective error,\ninconsistent environment,\ninconsistent scale,\nincorrect environmental proportions,\nfloating objects,\ndisconnected objects,\nrandom objects,\nunwanted objects,\nnegative space,\nblank page,\nerror,\nwatermark,\nusername,\nartist name,\nartist:xinzoruo,\nartist:milkpanda,\nartist:kurukurumagical,\nlogo,\nsignature,\nreference,\nsubtitles,\ncaptions,\nweb address,\ntime signature,\n4koma,\n3koma,\n2koma,\ndated,\n1990's style,\nartistic error,\nbkub,\none-hour drawing challenge,\nchibi,\noversaturated,\nglossy,\nshiny skin,\noily skin,\nplastic skin,\nsticky,\nduplicate,\npale color,\nfaded color,\nlow saturation" },
      { id: 's-tomato-e', name: '옛날 · 토마토 그림체 에레나용 (V5)', model: 'nai-diffusion-5-full', steps: 28, scale: 5.8, rescale: 0.28, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216,
        base: "1girl, solo,\n{newest,\nyear 2026,\nyear 2025,\nyear 2024,\n\nbest illustration quality,\nKorean webtoon illustration art style,\nKorean romance fantasy webtoon illustration art style,\nofficial webtoon art,\nwebtoon coloring},\n\n2.4::Korean romance fantasy webtoon illustration art style::,\n2.2::Korean idol webtoon illustration art style::,\n2.1::official webtoon art::,\n2::masterpiece::,\n1.5::best illustration::,\n1.3::artist:hwan_(mob_hwan)::,\n1.3::artist:yan_(bltyann)::,\n1.1::artist:yotti::,\n1.1::artist:0000k lll::,\n1.0::artist:kkia::,\n0.7::artist:mery (yangmalgage)::,\n0.6::artist:atie1225 ::,\n0.5::artist:chenpeipeii::,\n0.5::artist:alfi (tok)::,\n0.4::artist:beaker pour::,\n\n(quality & texture & detail),\n\n{best quality,\namazing quality,\nultra highres,\nextremely highres,\nextremely detailed,\nintricate details,\ndelicate features,\nhighly finished,\nclean detailed surfaces,\nrich material detail,\nprecise facial features,\nperfect anatomy,\ntop aesthetic,\nvery aesthetic,\nhigh complexity,\nhigh contrast},\n\n1.3::highly detailed digital illustration::,\n1.3::clean lineart::,\n1.2::crisp lineart::,\n1.2::webtoon coloring::,\n1.1::natural detailed textures::,\n0.7::ink (medium)::,\nvibrant color,\n\n(lighting & shadows),\n\n1.45::cel shading::,\n1.25::soft shading::,\n1.25::clear shadow shapes::,\n1.2::graphic shading::,\n1.2::hard shadows::,\n1.2::natural lighting::,\n1.2::natural shadows::,\n1.15::high contrast coloring::,\n1.15::defined form shading::,\n1.15::soft contact shadows::,\n1.15::consistent shadow direction::,\n1.1::clear light direction::,\n1.1::dynamic fabric fold shading::,\n1.1::clean highlight edges::,\n1.05::three-dimensional form shading::,\n1.05::smooth tonal transitions::,\n\n(character & composition),\n\n1.7::character-focused composition::,\n1.6::prominent character::,\n1.5::clear character presence::,\n1.4::character-centered framing::,\n1.35::natural character framing::,\n1.3::clear subject hierarchy::,\n1.25::character as primary subject::,\n1.2::natural composition::,\n1.2::varied perspective::,\n1.15::natural viewing angle::,\n1.15::natural body positioning::,\n1.15::clear silhouette::,\n1.1::natural visual flow::,\n1.15::appropriate depth::,\n1.1::natural spatial composition::,\n\n(scene & environment),\n\n1.25::contextually appropriate environment::,\n1.2::scene-specific environment::,\n1.2::detailed environment::,\n1.15::rich environmental details::,\n1.1::detailed background::,\n1.1::natural background detail::,\n1.2::character-environment integration::,\n1.15::character situated within the environment::,\n1.1::natural interaction with surroundings::,\n1.1::scene coherence::,\n1.1::scene appropriate lighting::,\n1.1::scene appropriate atmosphere::,\n\n(form & object integrity),\n\n1.2::clear object boundaries::,\n1.2::clear separation of forms::,\n1.15::distinct physical surfaces::,\n1.15::coherent object structure::,\n1.15::clean silhouette separation::,\n1.1::clear anatomical structure::,\n1.1::consistent physical continuity::,\n1.1::separate environmental elements::,\n\n(additional direction),\n-4::artist collaboration, simple illustration, simple art style, censored::,\n-2::painterly, brushstroke, photorealistic, ray tracing::,\n-1.5::flat color, screentone, hatching, thick lineart::,\n-1::artist name, watermark, text::,\n-2::sketch, unfinished::,\n-1::multiple views, bad anatomy, loli, big head, bad proportions::,\n-2::lower eyelashes, aquiline nose, no nose, long nose, sharp nose::,\n-1::monochrome, muted color, pale color, pastel color, anime coloring::,\n\nupper body, sitting by a window, leaning slightly, bright cheerful smile, looking at viewer, red roses on a white tablecloth in the foreground, warm natural window light, clear shadows across the face and clothes, cream white and deep red color palette, no text", neg: "boy,\nchild, loli,\nnsfw,\nartist collaboration,\nunnatural,\nundetail,\nsketch,\nblurry lineart,\nfaint lineart,\npainterly,\nphotorealistic,\nplastic texture,\nclay texture,\npixel art,\n3d,\nabstract,\nlow quality,\nlowres,\nlow-resolution,\nworst quality,\nnormal quality,\njpeg artifacts,\nupscaled,\nfewer details,\nbad anatomy,\nbad hands,\nbad feet,\nbad proportions,\nbad posture,\nbad limbs,\nbad arm,\nbad leg,\nbad hand structure,\nmalformed hands,\nunclear fingertips,\nmissing limbs,\nextra limbs,\nextra arms,\nextra legs,\nmissing fingers,\nextra fingers,\nextra digit,\nextra digits,\nfewer digits,\nfused fingers,\nextra toes,\nx-ray,\nbad face,\nbad portrait,\nbad eyes,\npoorly drawn eyes,\npoorly drawn face,\ndistorted face,\ndistorted facial features,\ncloned face,\nugly,\nmob face,\nempty eyes,\nextra eyes,\nlazy eye,\nasymmetrical eyes,\ncross-eyed,\nsmall eyes,\ncloudy eyes,\nbig nose,\nbig mouth,\nwrong body proportions,\nunrealistic proportions,\ndistorted body,\nbig head,\nwrong head size,\nlong neck,\nunnatural hair,\nlong hair,\nhairy,\nbeard,\narmpit hair,\nmutation,\nmutated,\ndisfigured,\ndeformed,\ndistorted,\nunfinished,\nincomplete,\namateur style,\ncheesy,\nunsatisfactory,\ninadequate,\ndeficient,\nsubpar,\npoor,\ndispleasing,\nvery displeasing,\nbad lighting,\nbad shadows,\ninconsistent lighting,\ninconsistent shadows,\ninconsistent light direction,\ninconsistent shadow direction,\nfloating shadows,\ndetached shadows,\nmissing shadows,\nexcessive bloom,\noverexposure,\nunderexposure,\nharsh lighting,\nflat lighting,\nray traced lighting,\nvolumetric lighting,\nsubsurface scattering,\ngrainy,\nblurry,\nairbrushed,\nchromatic aberration,\nscan artifacts,\naliasing,\ndithering,\nhalftone,\nscreentone,\ndigital dissolve,\nfilm grain,\nbad composition,\ndistorted composition,\nbad perspective,\ncropped,\nawkward,\ndisorganized colors,\nunrealistic colors,\nmessy details,\nbad illustration,\nsplit theme,\nsplit screen,\nmultiple views,\nmultiple scenes,\nmultiple shots,\nmultiple panels,\ncomic panels,\npanel layout,\npanel borders,\npanel divisions,\nsplit panels,\ndivided composition,\ncollage,\nmontage,\ndiptych,\ntriptych,\nstoryboard,\ncomic strip,\nsequence of scenes,\nsequential panels,\ninset panel,\ninset image,\npicture within picture,\nseparate frames,\nmultiple frames,\nmultiple compositions,\nscene transition,\nwrong background,\ninappropriate background,\nunrelated background,\nrandom background,\nbackground mismatch,\ndistorted background,\nbad background,\npoorly drawn background,\nempty background,\nflat background,\nbackground artifacts,\nbackground distortion,\nbackground perspective error,\ninconsistent environment,\ninconsistent scale,\nincorrect environmental proportions,\nfloating objects,\ndisconnected objects,\nrandom objects,\nunwanted objects,\nnegative space,\nblank page,\nerror,\nwatermark,\nusername,\nartist name,\nartist:xinzoruo,\nartist:milkpanda,\nartist:kurukurumagical,\nlogo,\nsignature,\nreference,\nsubtitles,\ncaptions,\nweb address,\ntime signature,\n4koma,\n3koma,\n2koma,\ndated,\n1990's style,\nartistic error,\nbkub,\none-hour drawing challenge,\nchibi,\noversaturated,\nglossy,\nshiny skin,\noily skin,\nplastic skin,\nsticky,\nduplicate,\npale color,\nfaded color,\nlow saturation" },
      { id: 's-suzumi', name: '옛날 · suzumi·mgmg', model: 'nai-diffusion-5-full', steps: 28, scale: 5, rescale: 0.16, sampler: 'k_euler_ancestral', noise: 'karras', width: 832, height: 1216, seed: null,
        base: 'high complexity, 1.2::Masterpiece, best quality, amazing quality, highres, high quality, highly detailed, very aesthetic, 4k, detailed clothes, detailed face, detailed eyes::, 0.37::artist:gogalking ::, 0.3::artist:pigeon666 ::, 0.3::artist:raimei_naru::, 0.7::artist:mgmg_1012 ::, 0.8::artist:suzumi (ccroquette)::, 0.6::artist:soybean_(hisoybean)::, year 2024, year 2025, year 2026, 1boy, solo, solo focus, upper body, looking at viewer, white background, perfect anatomy, defined body, 0.3::hatching (texture)::, 2::high_contrast::, -2::blurry::, -2::unfinished::',
        neg: 'nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, bad illustration, bad portrait, blurry, fewer details, unfinished, incomplete, moire, aliasing, upscaled, text, logo, watermark, too many watermarks, username, signature, artist name, reference, 2::multiple views, turnaround, variant set, large variant set::, blank page, text-only page, negative space, dated, 1990s (style), oekaki, toon_(style), disorganized colors, mutation, deformed, distorted, disfigured, bad anatomy, bad proportions, bad perspective, bad face, mob face, asymmetrical face, bad eyes, empty eyes, unnatural hair, bad hands, extra digits, fewer digits, bad limbs, extra limbs, 2::lower eyelashes, spiked eyelashes::, 3::beard, mustache::, freckles, photorealistic, 2::artist collaboration::, artist:soranamae, artist:qianben shan, artist:toratora_(toratorayatora), artist:milkpanda, artist:bich_hoan, muted colors, sepia, monochrome' },
    ],
    charList: [
      { id: 'c-kairen-like', name: '카이런 (최신)',
        prompt: 'boy, adult, mature male, male focus, 1.3::handsome, beautiful face, sculpted face, elegant::, pale skin, 1.3::straight-on, facing viewer::, upper body, looking at viewer, 1.2::dark navy hair::, short hair, 1.2::layered hair, thick hair::, 1.1::parted bangs, asymmetrical bangs::, straight eyebrows, 1.3::black eyes::, 1.2::open eyes, large irises, eye highlights::, 1.2::beautiful detailed eyes::, almond eyes, long straight nose, closed mouth, small mouth, thin lips, 1.1::defined jawline::, thick neck, broad shoulders, aloof, calm, cool gaze, black military uniform, 1.2::closed high collar, standing collar::, white shirt collar, silver embroidery, silver frogging, epaulettes',
        neg: '1girl, feminine, 1.5::half-closed eyes, jitome, sleepy, tired, bags under eyes, empty eyes, dull eyes::, 1.3::small irises, small pupils, dot eyes, narrow eyes::, white pupils, ringed eyes, uneven eyes, cross-eyed, three-quarter view, from side, profile, looking away, head tilt, close-up, 1.2::gaunt, hollow cheeks, long face, sickly::, hair over eyes, hair over one eye, 1.2::shota, child, baby face::, blunt bangs, bowl cut, messy hair, stray hair, ahoge, thin eyebrows, 1.2::eyeshadow, red eyelids, lower eyelashes::, sanpaku, 1.4::green eyes, blue eyes, brown eyes, grey eyes, light-colored eyes, colored sclera::, 1.2::wide-set eyes, thick eyeliner, wide face, big nose::, mole, mole under eye, earrings, piercing, nostrils, wide mouth, thick lips, puffy lips, 1.3::frown, angry, glaring, smirk, evil, v-shaped eyebrows, furrowed brow::, shadow on face, smile, blush, pointy chin, 1.3::middle-aged, old, wrinkles::, facial hair, glasses, lapels, coat, medal ribbons' },
      { id: 'c-kairen-full', name: '카이런 (확정)', prompt: "boy, 1.2::man in his late 20s::, 1.3::very tall, muscular, broad shoulders, thick muscular chest, pectorals, fitted uniform::, 1.4::handsome, chiseled face, sharp defined facial features::, pale skin, 1.3::dark navy hair::, short layered hair, parted bangs, 1.2::thick eyebrows::, 1.1::eyebrows slanting upward::, 1.3::black eyes::, 1.2::large irises, irises touching lower eyelids::, long sharp eyes, soft shadow around eyes, eyelashes, 1.2::high nose bridge, sharp jawline::, closed mouth, 1.2::cold expression, aloof::, black military uniform, high collar, silver embroidery, silver aiguillette, epaulettes, black trousers", neg: "girl, brown hair, dress, 1.3::long face, gaunt, middle-aged, old::, 1.2::teenage, boyish, shota, short stature::, 1.3::skinny, slim, narrow shoulders, flat chest::, bara, 1.2::soft face, gentle expression::, thin eyebrows, half-closed eyes, sleepy, tired, empty eyes, round eyes, 1.5::sanpaku, sclera visible below iris, small irises, small pupils, upturned eyes::, 1.4::brown eyes, green eyes, blue eyes, grey eyes::, hair over eyes, 1.4::smile, smirk::, 1.3::glaring, angry, evil, furrowed brow::, blush, facial hair, bowtie, coat, cape" },
      { id: 'c-erena-bun', name: '에레나 (확정)', prompt: "girl, 1.3::adult woman in her mid 20s::, slender, slim waist, 1.2::lovely, pretty face::, pale skin, 1.3::brown hair::, 1.6::short bob cut, jaw-length hair::, 1.3::straight smooth hair, rounded silhouette, tapered nape::, 1.2::hair tucked behind ear::, 1.6::side part, asymmetrical bangs::, 1.5::bangs swept to one side::, 1.2::parted bangs, forehead::, sidelocks, 1.6::large round eyes, doe eyes::, 1.3::rounded upper eyelids, level eye corners::, 1.4::big round irises, irises touching eyelids::, short soft eyelashes, sparkling eyes, eye highlights, 1.4::brown eyes::, small cute nose, thin eyebrows, 1.3::cheerful, lively, bright happy smile::, open mouth, light blush, looking at viewer, 1.2::head tilt::, 1.4::pure white dress::, lace trim, short sleeves, modest neckline", neg: "boy, 1.4::child, loli, childlike proportions::, tall, muscular, plump, wide hips, blue hair, black hair, 1.4::black eyes, red eyes, orange eyes::, two-tone hair, gradient hair, pink hair, 1.5::long hair, medium hair, shoulder-length hair::, 1.5::curly hair, curled ends, flipped ends, wavy hair, drill hair::, hair bun, animal ears, rabbit ears, 1.5::blunt bangs, center part, curtain bangs, hime cut::, 1.4::hair between eyes, covered forehead, bangs covering eyebrows::, 1.5::tsurime, cat eyes, upturned eyes, narrow eyes, winged eyeliner, sharp eye corners, elongated eyes, long eyelashes::, 1.4::tareme, droopy eyes, downturned eyes::, 1.4::half-closed eyes, closed eyes, almond eyes::, 1.4::wide-eyed, surprised, sclera visible around iris, small irises::, 1.2::calm, serious, melancholy::, sharp face, mole, 1.3::cleavage, see-through, lingerie, underwear, short dress::, grey dress, green dress, black dress, tailcoat, suit, military uniform, epaulettes, bowtie, gloves, veil" },
      { id: 'c-erena-joy', name: '옛날 · 에레나 · 발랄', prompt: "girl, 1.3::adult woman in her mid 20s::, slender, slim waist, 1.2::lovely, pretty face::, pale skin, 1.3::brown hair::, 1.6::short bob cut, jaw-length hair::, 1.3::straight smooth hair, rounded silhouette, tapered nape::, 1.2::hair tucked behind ear::, wispy light bangs, 1.6::large round eyes, wide open eyes, tareme::, 1.2::big round irises::, sparkling eyes, eye highlights, 1.4::brown eyes::, small cute nose, thin eyebrows, 1.4::cheerful, lively, bright happy smile, open mouth::, light blush, looking at viewer, 1.2::head tilt::, 1.4::pure white dress::, lace trim, short sleeves, modest neckline", neg: "boy, 1.4::child, loli, childlike proportions::, tall, muscular, plump, wide hips, blue hair, black hair, 1.4::black eyes, red eyes, orange eyes::, two-tone hair, gradient hair, pink hair, 1.5::long hair, medium hair, shoulder-length hair::, 1.5::curly hair, curled ends, flipped ends, wavy hair, drill hair::, hair bun, animal ears, rabbit ears, blunt bangs, 1.5::tsurime, cat eyes, upturned eyes, narrow eyes, winged eyeliner::, 1.4::half-closed eyes, closed eyes, almond eyes::, 1.2::calm, serious, melancholy::, sharp face, mole, 1.3::cleavage, see-through, lingerie, underwear, short dress::, grey dress, green dress, black dress, tailcoat, suit, military uniform, epaulettes, bowtie, gloves, veil, hat" },
      { id: 'c-erena-joy2', name: '옛날 · 에레나 발랄 · 눈 자연스럽게', prompt: "girl, 1.3::adult woman in her mid 20s::, slender, slim waist, 1.2::lovely, pretty face::, pale skin, 1.3::brown hair::, 1.6::short bob cut, jaw-length hair::, 1.3::straight smooth hair, rounded silhouette, tapered nape::, 1.2::hair tucked behind ear::, wispy light bangs, 1.4::large round eyes, tareme::, 1.4::big round irises, irises touching eyelids::, soft eyelids, sparkling eyes, eye highlights, 1.4::brown eyes::, small cute nose, thin eyebrows, 1.3::cheerful, lively, bright happy smile::, open mouth, light blush, looking at viewer, 1.2::head tilt::, 1.4::pure white dress::, lace trim, short sleeves, modest neckline", neg: "boy, 1.4::child, loli, childlike proportions::, tall, muscular, plump, wide hips, blue hair, black hair, 1.4::black eyes, red eyes, orange eyes::, two-tone hair, gradient hair, pink hair, 1.5::long hair, medium hair, shoulder-length hair::, 1.5::curly hair, curled ends, flipped ends, wavy hair, drill hair::, hair bun, animal ears, rabbit ears, blunt bangs, 1.5::tsurime, cat eyes, upturned eyes, narrow eyes, winged eyeliner::, 1.4::half-closed eyes, closed eyes, almond eyes::, 1.4::wide-eyed, surprised, sclera visible around iris, small irises::, 1.2::calm, serious, melancholy::, sharp face, mole, 1.3::cleavage, see-through, lingerie, underwear, short dress::, grey dress, green dress, black dress, tailcoat, suit, military uniform, epaulettes, bowtie, gloves, veil, hat" },
      { id: 'c-erena-full', name: '옛날 · 에레나 · 흰 원피스', prompt: "girl, 1.3::adult woman in her mid 20s::, slender, slim waist, 1.2::lovely, pretty face::, pale skin, 1.3::brown hair::, 1.6::short bob cut, jaw-length hair::, 1.3::straight smooth hair, rounded silhouette, tapered nape::, 1.2::hair tucked behind ear::, wispy light bangs, 1.4::big round clear eyes, tareme::, detailed eyes, eye highlights, 1.4::brown eyes::, 1.2::small cute nose, small mouth::, thin eyebrows, 1.2::gentle warm smile::, light blush, looking at viewer, 1.4::pure white dress::, lace trim, short sleeves, modest neckline, hands clasped in front", neg: "boy, 1.4::child, loli, childlike proportions::, tall, muscular, plump, wide hips, blue hair, black hair, 1.4::black eyes, red eyes, orange eyes::, two-tone hair, gradient hair, pink hair, 1.5::long hair, medium hair, shoulder-length hair::, 1.5::curly hair, curled ends, flipped ends, wavy hair, drill hair::, hair bun, animal ears, rabbit ears, blunt bangs, 1.5::tsurime, cat eyes, upturned eyes, narrow eyes, winged eyeliner::, half-closed eyes, sharp face, mole, 1.3::cleavage, see-through, lingerie, underwear, short dress::, grey dress, green dress, black dress, tailcoat, suit, military uniform, epaulettes, bowtie, gloves, veil, hat" },
      { id: 'c-kairen-adult', name: '카이런 20대 후반 (시험)', prompt: "boy, male focus, 1.2::young adult man in his late 20s::, 1.3::handsome, beautiful face, sculpted face, well-proportioned face::, oval face, pale skin, straight-on, facing viewer, upper body, looking at viewer, 1.2::dark navy hair::, short hair, layered hair, parted bangs, asymmetrical bangs, 1.2::thick eyebrows::, 1.1::eyebrows slanting upward toward the temples::, 1.3::black eyes::, 1.2::large irises, irises touching lower eyelids, level gaze::, eye highlights, beautiful detailed eyes, long eyes, soft shadow around eyes, double eyelids, lower eyelashes, high nose bridge, long straight nose, closed mouth, thin lips, defined jawline, broad shoulders, tall, calm, cold expression, cool gaze, black military uniform, closed high collar, white shirt collar, silver embroidery, silver frogging, epaulettes", neg: "1girl, feminine, 1.4::long face, narrow face, gaunt, hollow cheeks::, 1.3::middle-aged, old, mature, wrinkles, nasolabial folds::, 1.2::teenage, boyish, shota, child, baby face, round face::, thin eyebrows, droopy eyebrows, half-closed eyes, 1.2::jitome, sleepy, tired, bags under eyes, empty eyes, dull eyes::, round eyes, tareme, 1.5::sanpaku, sclera visible below iris, small irises, small pupils, upturned eyes::, 1.4::green eyes, blue eyes, brown eyes, grey eyes, light-colored eyes::, heavy blush, colorful eyeshadow, big nose, thick lips, wide face, bowl cut, blunt bangs, hair over eyes, 1.3::glaring, angry, evil, smirk, furrowed brow::, smile, facial hair, muscular, bara, mole, earrings, glasses, lapels, medal ribbons" },
      { id: 'c-erena-soft', name: '에레나 몽글 (시험)',
        prompt: "girl, adult, young woman, 1.2::cute, beautiful, delicate face::, pale skin, 1.3::brown hair::, 1.4::bob cut, short bob::, swept bangs, hair between eyes, loose strands, 1.3::large eyes, beautiful detailed eyes, detailed iris::, 1.2::long eyelashes, eyelashes, red eyeliner::, 1.2::light brown eyes, amber eyes::, eye highlights, thin eyebrows, 1.2::hatching blush, blush lines, nose blush::, small nose, parted lips, looking at viewer, slight head tilt, slender, flat chest, black tailcoat, black vest, white shirt, white bowtie",
        neg: "boy, child, loli, 1.3::long hair, medium hair, curly hair, twintails, hair bun::, 1.2::two-tone hair, pink hair, grey hair, blonde hair::, blue eyes, green eyes, red eyes, black eyes, narrow eyes, half-closed eyes, empty eyes, angry, thick eyebrows, thick lips, lipstick, wide open mouth, mole, large breasts, cleavage, dress, skirt, maid" },
      { id: 'c-erena-like', name: '에레나 (최신)',
        prompt: 'girl, adult, young woman, 1.3::beautiful, pretty face, elegant::, pale skin, 1.3::straight-on, facing viewer::, upper body, looking at viewer, 1.3::brown hair::, 1.5::bob cut, short bob::, 1.3::short hair, chin-length hair, straight hair, rounded ends::, 1.1::swept bangs, thick bangs, hair between eyes::, hair tucked behind one ear, shiny hair, 1.3::round eyes, large eyes::, 1.2::beautiful detailed eyes, detailed iris, eye highlights::, 0.4::tareme::, 1.2::brown eyes::, eyelashes, thin eyebrows, small nose, 1.1::smile::, 0.8::open mouth::, soft expression, slender, flat chest, black tailcoat, black vest, white shirt, wing collar, white bowtie, long sleeves, arms behind back',
        neg: '1.2::boy, male::, child, loli, 1.2::droopy eyes, half-closed eyes, sleepy, narrow eyes::, 1.2::tsurime, cat eyes, winged eyeliner::, three-quarter view, from side, profile, looking away, head tilt, leaning, cowboy shot, close-up, 1.4::long hair, medium hair, shoulder-length hair, wavy hair, curly hair, curled ends, hair bun, low bun, updo::, 1.3::two-tone hair, colored inner hair, multicolored hair, pink hair, blonde hair::, blue eyes, uneven eyes, 1.3::mole, mole under eye, mole under mouth::, eyeshadow, red eyelids, heavy blush, medium breasts, large breasts, cleavage, dress, skirt, maid, large bow, neck ribbon, teeth, empty eyes, sanpaku, angry, glasses' },
      { id: 'c-kairen-short', name: '옛날 · 카이런 짧게 (시험)', prompt: "boy, adult, mature male, 1.2::handsome, sharp facial features::, pale skin, 1.2::dark navy hair::, short hair, parted bangs, hair between eyes, 1.3::black eyes::, eye highlights, eyelashes, straight eyebrows, long straight nose, closed mouth, thin lips, defined jawline, cool gaze, expressionless, 1.2::three-quarter view::, looking at viewer, broad shoulders, black military uniform, closed high collar, silver embroidery, epaulettes", neg: "1girl, feminine, 1.2::shota, child, baby face::, middle-aged, old, wrinkles, facial hair, 1.4::green eyes, blue eyes, brown eyes, grey eyes, light-colored eyes::, 1.2::half-closed eyes, jitome, empty eyes, bags under eyes::, small irises, sanpaku, smile, smirk, angry, frown, 1.2::thick eyebrows, big nose, thick lips::, bowl cut, glasses, earrings, mole, hat" },
      { id: 'c-kairen-angle', name: '옛날 · 카이런 비스듬히 (시험)',
        prompt: 'boy, adult, 1.2::handsome, sharp features::, pale skin, 1.2::dark navy hair::, short layered hair, parted bangs, hair between eyes, straight eyebrows, 1.2::black eyes::, eye highlights, 0.5::tsurime::, long nose, thin lips, slightly parted lips, jawline, slim, broad shoulders, expressionless, cool gaze, looking at viewer, 1.1::three-quarter view, head tilt::, black military uniform, high collar, silver embroidery, silver frogging, epaulettes, hand on own collar',
        neg: 'girl, shota, child, 1.2::half-closed eyes, sleepy, empty eyes, small pupils::, blue eyes, brown eyes, purple eyes, bowl cut, thick eyebrows, thick lips, smile, smirk, angry, old, facial hair, muscular, earrings, hat' },
      { id: 'c-erena', name: '옛날 · 에레나',
        prompt: 'girl, adult, pretty, pale skin, 1.2::light brown hair::, short hair, bob cut, 1.1::swept bangs, hair between eyes::, floating hair, 1.2::brown eyes::, detailed eyes, eye highlights, thin eyebrows, small nose, 0.8::light smile::, slightly parted lips, slim, looking at viewer, head tilt, black tailcoat, black vest, white shirt, wing collar, white bowtie, long sleeves',
        neg: '1.2::boy, male::, child, loli, 1.3::eyeshadow, red eyelids, thick eyelashes, lower eyelashes::, long hair, blue hair, black hair, blue eyes, cleavage, large breasts, dress, skirt, maid, wide mouth, thick lips, teeth, empty eyes, sanpaku, angry, glasses' },
      { id: 'c-kairen-soft', name: '옛날 · 카이런 맑게',
        prompt: 'boy, adult, mature male, male focus, handsome, pale skin, dark navy hair, short hair, 1.1::parted bangs, hair between eyes, messy hair::, thin straight eyebrows, 1.2::black eyes::, long eyes, 0.5::sharp eyes, half-closed eyes::, eye highlights, straight nose, 0.8::slightly parted lips::, thin lips, slim jaw, broad shoulders, languid, cool gaze, looking at viewer, head tilt, black military uniform, open collar, white shirt, collarbone, silver embroidery, silver frogging, hand on own collar',
        neg: '1girl, breasts, feminine, shota, baby face, 1.3::eyeshadow, red eyelids, thick eyelashes, lower eyelashes::, 1.2::wide mouth, thick lips, frown, teeth::, shadow on face, small pupils, sanpaku, grey eyes, blue eyes, brown eyes, angry, glaring, smile, middle-aged, facial hair, glasses' },
      { id: 'c-kairen', name: '옛날 · 카이런',
        prompt: 'boy, adult, 1.1::mature male, aged up::, 1.3::handsome::, dark navy hair, short hair, 1.2::parted bangs, swept bangs::, 1.1::straight eyebrows::, -1::v-shaped eyebrows::, 1.5::black eyes::, 1.3::large irises::, 1.2::detailed eyes, eye highlights::, long eyes, eyelashes, 0.4::half-closed eyes::, straight nose, defined jawline, broad shoulders, calm, expressionless, closed mouth, looking at viewer, black military uniform, high collar, silver embroidery, silver frogging, epaulettes',
        neg: '1.4::small pupils, small irises, sanpaku::, 1.4::green eyes, grey eyes, light-colored eyes, blue eyes, purple eyes::, 1.2::glaring, angry, furrowed brow::, 1.2::shota, young, teenage, baby face::, 1.2::pointy chin, narrow face, thin neck, narrow shoulders::, blunt bangs, blush, empty eyes, small eyes, round eyes, thin eyebrows, smile, middle-aged, wrinkled skin, glasses' },
      { id: 'c-kairen-light', name: '옛날 · 카이런 가볍게',
        prompt: 'boy, adult, mature male, male focus, handsome, dark navy hair, short hair, parted bangs, swept bangs, straight eyebrows, 1.2::black eyes::, detailed eyes, eye highlights, eyelashes, straight nose, defined jawline, broad shoulders, cool gaze, expressionless, closed mouth, black military uniform, high collar, silver embroidery, silver frogging, epaulettes',
        neg: '1girl, breasts, feminine, shota, baby face, small pupils, sanpaku, grey eyes, blue eyes, brown eyes, angry, glaring, smile, blush, middle-aged, facial hair, glasses' },
    ],
  };
  /* 투샷용 짧은 글: V4.5는 기본+캐릭터를 합쳐 512토큰까지만 읽음 */
  DEFAULTS.duo = {
    'c-erena-bun': { p: "girl, 1.3::adult woman in her mid 20s::, slender, lovely face, pale skin, 1.3::brown hair::, 1.6::short bob cut, jaw-length hair::, 1.2::straight hair, rounded silhouette::, 1.6::side part, asymmetrical bangs::, 1.5::bangs swept to one side, forehead::, 1.6::large round eyes, doe eyes::, 1.3::big round irises::, eye highlights, 1.4::brown eyes::, small cute nose, 1.3::cheerful bright smile::, light blush, looking at viewer, 1.4::pure white dress::, lace trim, short sleeves, modest neckline", n: "boy, 1.4::child, loli, childlike proportions::, 1.3::cleavage, see-through, underwear, short dress::, tall, muscular, blue hair, black hair, 1.4::black eyes, red eyes::, 1.5::long hair, medium hair::, 1.4::curly hair, wavy hair::, 1.5::blunt bangs, center part::, 1.4::hair between eyes, covered forehead::, 1.5::tsurime, cat eyes, narrow eyes, winged eyeliner::, 1.4::tareme, droopy eyes::, half-closed eyes, 1.3::wide-eyed, surprised, small irises::, black dress, military uniform, epaulettes, gloves" },
    's-mix-22': { p: "1boy, 1girl, 0.1::artist:tobo_katsuo::, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, -5::unfinished::, year 2024, year 2025, -3::multiple views::, plain white background, upper body, best quality, perfect anatomy, detailed line, detailed hair, very aesthetic, masterpiece, no text", n: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, multiple girls", r: 0.6 },
    's-mix-23': { p: "1boy, 1girl, 0.1::artist:tobo_katsuo::, 0.7::artist:soybean_(hisoybean)::, artist:raineemeow, artist:mery_(yangmalgage), artist:m_m_pb, artist:honnryou hanaru, 1.2::artist:bannri, artist:etceteraart::, 2::artist:bloodybeni::, -5::artist collaboration::, -5::unfinished::, year 2024, year 2025, -3::multiple views::, plain white background, upper body, 1.1::pale color, soft cel shading::, peach shadows, light blush, soft lighting, high key, best quality, perfect anatomy, detailed line, detailed hair, very aesthetic, masterpiece, no text", n: "nsfw, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, low quality, bad anatomy, bad hands, bad feet, bad proportions, watermark, name, artist:Ame (Uten Cancel), artist:da_mao_banlangen, artist:gaoo_(frpjx283), artist:ishikawa hideki, 5::makeup::, sepia, shark teeth, beard, mustache, multiple boys, halo, background halo, blurry, multiple girls", r: 0.3 },
    's-mix-20': { p: "1boy, 1girl, 0.9::artist:lentain::, 0.6::artist:sqloveraven::, 0.6::artist:suzumi (ccroquette)::, 0.4::artist:kurumi (recycllamo)::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.1::colored lineart, clean lineart::, light blush, soft lighting, detailed eyes, detailed hair, best quality, very aesthetic, highly detailed, masterpiece, no text", n: "1.3::realistic, photorealistic, 3d, thick paint::, 1.2::black outlines, hatching (texture)::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry, multiple boys, multiple girls", r: 0.2 },
    's-mix-21': { p: "1boy, 1girl, 0.8::artist:runa (nori31291404)::, 0.6::artist:sqloveraven::, 0.5::artist:lentain::, 0.4::artist:chamsut0905::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.1::colored lineart, clean lineart::, light blush, soft lighting, detailed eyes, detailed hair, best quality, very aesthetic, highly detailed, masterpiece, no text", n: "1.3::realistic, photorealistic, 3d, thick paint::, 1.2::black outlines, hatching (texture)::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry, multiple boys, multiple girls", r: 0.2 },
    's-mix-18': { p: "1boy, 1girl, 0.8::artist:say hana::, 0.8::artist:dsmile::, 0.5::artist:unfair::, 0.4::artist:rolla::, 0.3::artist:momae mac::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry, multiple boys, multiple girls", r: 0.2 },
    's-mix-19': { p: "1boy, 1girl, 0.9::artist:mgmg 1012::, 0.6::artist:say hana::, 0.5::artist:dsmile::, 0.3::artist:unfair::, 0.3::artist:rolla::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry, multiple boys, multiple girls", r: 0.2 },
    's-mix-16': { p: "1boy, 1girl, 0.8::artist:choo_hye_yeon::, 0.5::artist:mgmg 1012::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.5::red lineart, colored lineart, thin delicate lineart::, 1.4::flat color, limited palette, pale color::, 1.1::hatching (texture)::, pale pink skin, light blue shadows, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "1.5::black outlines, thick outlines, black shadows, high contrast::, 1.4::gradient, glossy, shiny hair, soft shading, airbrushed::, 1.3::realistic, 3d, painterly, thick paint::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text, multiple boys, multiple girls", r: 0.2 },
    's-mix-17': { p: "1boy, 1girl, 0.8::artist:choo_hye_yeon::, 0.5::artist:mgmg 1012::, -3::artist collaboration::, year 2024, year 2025, upper body, 1.2::blue sky, cumulonimbus cloud, day, outdoors::, cyan theme, 1.5::red lineart, colored lineart, thin delicate lineart::, 1.4::flat color, limited palette, pale color::, 1.1::hatching (texture)::, pale pink skin, light blue shadows, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "1.5::black outlines, thick outlines, black shadows, high contrast::, 1.4::gradient, glossy, shiny hair, soft shading, airbrushed::, 1.3::realistic, 3d, painterly, thick paint::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text, multiple boys, multiple girls", r: 0.2 },
    's-mix-13': { p: "1boy, 1girl, 0.9::artist:mgmg 1012::, 0.9::artist:muksal::, 0.9::artist:nong 345::, 0.3::artist:kim eb::, 0.3::artist:kayu (yukagoin)::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry, multiple boys, multiple girls", r: 0.2 },
    's-mix-14': { p: "1boy, 1girl, 0.8::artist:mgmg 1012::, 0.8::artist:muksal::, 0.8::artist:nong 345::, 0.5::artist:choo_hye_yeon::, 0.3::artist:quasarcake::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.2::brown lineart, thin delicate lineart::, 1.2::pale color, soft cel shading::, 0.7::watercolor (medium)::, peach shadows, lavender shadows, soft lighting, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "1.4::black outlines, thick outlines, black shadows, high contrast::, 1.3::realistic, 3d, painterly, thick paint, gradient background, drop shadow::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text, multiple boys, multiple girls", r: 0.2 },
    's-mix-15': { p: "1boy, 1girl, 1.1::artist:mgmg 1012::, 0.5::artist:muksal::, 0.5::artist:nong 345::, 0.5::artist:choo_hye_yeon::, 0.3::artist:quasarcake::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, 1.2::brown lineart, thin delicate lineart::, 1.2::pale color, soft cel shading::, 0.7::watercolor (medium)::, peach shadows, lavender shadows, soft lighting, high key, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "1.4::black outlines, thick outlines, black shadows, high contrast::, 1.3::realistic, 3d, painterly, thick paint, gradient background, drop shadow::, 1.2::monochrome, greyscale, dark, neon, purple theme::, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, extra digits, watermark, logo, text, multiple boys, multiple girls", r: 0.2 },
    's-mix-12': { p: "1boy, 1girl, 0.7::artist:mgmg 1012::, 0.7::artist:kim eb::, 0.7::artist:muksal::, 0.7::artist:nong 345::, 0.7::artist:kayu (yukagoin)::, -3::artist collaboration::, year 2024, year 2025, upper body, white background, simple background, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, monochrome, greyscale, multiple views, artist collaboration, bad anatomy, bad hands, extra digits, watermark, signature, logo, text, blurry, multiple boys, multiple girls", r: 0.2 },
    's-mix-10': { p: "1boy, 1girl, 0.8::artist:choo_hye_yeon::, 0.8::artist:bannri::, 0.7::artist:bloodybeni::, 0.6::artist:mery_(yangmalgage)::, -3::artist collaboration::, year 2024, year 2025, upper body, straight-on, facing viewer, white background, simple background, 1.2::clean thin lineart::, 1.1::pastel colors, soft gradient, light shading::, 0.7::watercolor (medium)::, brown lineart, light blush, lavender shadows, soft lighting, best quality, detailed hair, very aesthetic, masterpiece, no text", n: "1.4::pure black, black shadows, high contrast::, 1.3::monochrome, greyscale, spot color, hatching (texture)::, 1.3::realistic, 3d, thick paint::, multiple boys, multiple girls, nsfw, lowres, worst quality, bad quality, jpeg artifacts, very displeasing, film grain, halftone, screentone, multiple views, bad anatomy, bad hands, watermark, logo, text, blurry", r: 0.4 },
    's-airy-a': { p: '1boy, 1girl, artist:choo_hye_yeon, year 2024, year 2025, upper body, straight-on, facing viewer, heads at similar height, light grey background, simple background, 1.3::clean thin lineart, flat color, light shading::, vivid colors, bright, soft lighting, best quality, detailed line, detailed hair, very aesthetic, masterpiece, no text',
      n: 'nsfw, lowres, artistic error, worst quality, bad quality, jpeg artifacts, very displeasing, multiple views, logo, watermark, low quality, bad anatomy, bad hands, bad proportions, 3::makeup::, 1.3::heavy shading, dark, painterly, 3d, realistic, retro artstyle::, multiple boys, multiple girls, size difference, giant, cropped head, blurry, 1.2::desaturated, faded, grey tint::, thick lineart, black shadows, hatching (texture)', r: 0.3 },
    'c-kairen-adult': { p: "boy, 1.2::young adult man in his late 20s::, 1.3::handsome, sculpted face, well-proportioned face::, oval face, pale skin, 1.2::dark navy hair::, short layered hair, parted bangs, 1.2::thick eyebrows::, 1.1::eyebrows slanting upward toward the temples::, 1.3::black eyes::, 1.2::large irises, irises touching lower eyelids, level gaze::, eye highlights, beautiful detailed eyes, long eyes, soft shadow around eyes, double eyelids, lower eyelashes, high nose bridge, long straight nose, closed mouth, thin lips, defined jawline, broad shoulders, tall, calm, cold expression, black military uniform, high collar, silver embroidery, silver frogging, epaulettes", n: "girl, brown hair, 1.4::long face, narrow face, gaunt, hollow cheeks::, 1.3::middle-aged, old, mature, wrinkles, nasolabial folds::, 1.2::teenage, boyish, shota, child, baby face, round face::, thin eyebrows, droopy eyebrows, half-closed eyes, 1.2::jitome, sleepy, tired, bags under eyes, empty eyes, dull eyes::, round eyes, tareme, 1.5::sanpaku, sclera visible below iris, small irises, small pupils, upturned eyes::, 1.4::brown eyes, green eyes, blue eyes, grey eyes::, hair over eyes, 1.4::smile, smirk::, 1.3::heavy blush, glaring, angry, evil, furrowed brow::, facial hair, muscular, bara, bowtie" },
    'c-kairen-like': { p: 'boy, adult, 1.3::handsome, chiseled features, sharp facial features, sculpted face::, pale skin, 1.2::dark navy hair::, short layered hair, parted bangs, 1.1::defined straight eyebrows::, 1.2::open eyes, eye highlights::, 1.2::black eyes, beautiful detailed eyes::, 0.6::tsurime::, long eyes, 1.2::high nose bridge, long straight nose::, thin lips, closed mouth, 1.2::sharp jawline::, slim, broad shoulders, 1.2::cold expression, expressionless, aloof::, piercing gaze, black military uniform, high collar, silver embroidery, silver frogging, epaulettes',
      n: 'girl, brown hair, brown eyes, green eyes, grey eyes, 1.6::half-closed eyes, jitome, sleepy, tired, narrow eyes, empty eyes, dull eyes::, small irises, small pupils, bags under eyes, red eyelids, eyeshadow, hair over eyes, thick eyebrows, wavy hair, pompadour, muscular, bara, bulky, 1.5::smile, light smile, smirk::, 1.3::blush, tareme, round eyes, large eyes, friendly, gentle expression, round face::, glaring, frown, angry, evil, old, middle-aged, facial hair, bowtie' },
    'c-erena-like': { p: 'girl, adult, young woman, 1.2::cute, lovely, pretty face::, pale skin, 1.3::brown hair, solid color hair::, 1.5::bob cut, short bob::, chin-length hair, rounded ends, 1.2::swept bangs, parted bangs::, 1.1::round eyes::, beautiful detailed eyes, eye highlights, 1.4::brown eyes, brown irises::, thin eyebrows, small nose, 1.1::gentle smile::, 0.5::open mouth::, soft expression, slender, flat chest, black tailcoat, black vest, white shirt, white bowtie, arms behind back',
      n: 'boy, child, loli, blue hair, black hair, 1.5::black eyes, black irises::, 1.4::two-tone hair, gradient hair, pink hair, orange hair::, 1.3::red eyes, orange eyes, wide-eyed, surprised, constricted pupils, wide open mouth::, blunt bangs, 1.3::long hair, medium hair, curly hair, curled ends, wavy hair, hair bun::, forehead, no bangs, droopy eyes, half-closed eyes, tsurime, mole, large breasts, skirt, military uniform, epaulettes' },
  };
  DEFAULTS.style = 's-airy-a'; DEFAULTS.chars = ['c-kairen-like']; DEFAULTS.rev = 8;

  /* ---------- 저장 ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uid = (p) => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let S = clone(DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.styles) && Array.isArray(saved.charList)) {
      S = Object.assign(clone(DEFAULTS), saved, { rev: saved.rev || 1 });
      if (S.rev < 3) { // 새 기본 항목을 한 번만 넣고 골라 둠
        const add = (k, id) => { if (!S[k].some((x) => x.id === id)) S[k].unshift(clone(DEFAULTS[k].find((x) => x.id === id))); };
        if (S.rev < 2) { add('styles', 's-badnick'); add('charList', 'c-kairen-light'); }
        const had = S.styles.find((x) => /choo_hye_yeon/.test(x.base));
        if (!had) add('styles', 's-choo');
        S.style = had ? had.id : 's-choo';
        if (!S.chars.length) { add('charList', 'c-kairen-light'); S.chars = ['c-kairen-light']; }
        S.rev = 3;
      }
      if (S.rev < 4) {
        const put = (k, id, ks) => {
          const d = clone(DEFAULTS[k].find((x) => x.id === id)), old = S[k].find((x) => x.id === id || ks.every((q) => String(x[q] ?? '') === String(d[q] ?? '')));
          if (old) { old.name = d.name; return old.id; }
          S[k].unshift(d); return id;
        };
        put('styles', 's-airy-b', ['base', 'neg']); S.style = put('styles', 's-airy-a', ['base', 'neg']);
        put('charList', 'c-kairen-soft', ['prompt', 'neg']); S.chars = [put('charList', 'c-erena', ['prompt', 'neg'])];
        S.rev = 4;
      }
      if (S.rev < 5) {
        for (const id of ['c-erena-like', 'c-kairen-like']) if (!S.charList.some((x) => x.id === id)) S.charList.unshift(clone(DEFAULTS.charList.find((x) => x.id === id)));
        if (S.styles.some((x) => x.id === 's-airy-a')) S.style = 's-airy-a';
        S.chars = ['c-kairen-like']; S.rev = 5;
      }
      if (S.rev < 6) { // 직접 고친 적 없는 항목만 새 내용으로 바꿈
        const len = {"c-kairen-like": [645, 395], "c-erena-like": [519, 434]};
        for (const x of S.charList) if (len[x.id] && x.prompt.length === len[x.id][0] && x.neg.length === len[x.id][1]) { const d = DEFAULTS.charList.find((y) => y.id === x.id); x.prompt = d.prompt; x.neg = d.neg; }
        for (const x of S.styles) if (/^s-airy-[ab]$/.test(x.id)) x.base = x.base.replace('upper body, three-quarter view, ', 'upper body, ');
        S.synced = {}; S.rev = 6;
      }
      if (S.rev < 7) {
        for (const k of ['styles', 'charList']) for (const x of S[k]) { const d = DEFAULTS[k].find((y) => y.id === x.id); if (d) { x.name = d.name; } }
        S.rev = 7;
      }
      if (S.rev < 8) { // 투샷은 두 명을 고르면 자동으로 바뀌므로 따로 둔 작태를 정리
        S.styles = S.styles.filter((x) => x.id !== 's-airy-duo'); if (S.style === 's-airy-duo') S.style = 's-airy-a';
        S.rev = 8;
        localStorage.setItem(KEY, JSON.stringify(S));
      }
    }
  } catch (e) { /* 저장본이 깨졌으면 기본값 */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast('저장하지 못했어요: ' + e.message, true); return false; }
  }
  const rawStyle = () => S.styles.find((s) => s.id === S.style) || null;
  const short = (x) => { const d = (S.duoNet || DEFAULTS.duo)[x.id]; if (!d) return null; const o = [...DEFAULTS.styles, ...DEFAULTS.charList].find((y) => y.id === x.id), g = sig(x); return (S.synced || {})[x.id] === g || (o && sig(o) === g) ? d : null; }; // 직접 고친 항목은 고친 글 그대로
  const curStyle = () => { const st = rawStyle(); if (!st || !pose()) return st; const d = short(st), up = pose().tall, tall = up ? st.width > st.height : st.height > st.width && !/cowboy shot/.test(st.base); return { ...st, ...(d ? { base: d.p, neg: d.n, rescale: Number.isFinite(d.r) && d.r >= 0 && d.r <= 1 ? d.r : st.rescale } : {}), width: tall ? st.height : st.width, height: tall ? st.width : st.height }; };
  /* 투샷 포즈: 남녀 둘을 골랐을 때만. 맞지 않는 태그(정면, 뒷짐 등)는 빼고 넣음 */
  const FRONT = ['straight-on', 'facing viewer', 'looking at viewer'], SIDE = ['three-quarter view', 'from side', 'profile', 'looking away', 'head tilt', 'leaning'];
  const TRIM = ['black trousers', 'fitted uniform', 'pectorals', 'eyelashes', 'sharp defined facial features', 'filling the frame', 'blurry background', 'detailed line']; // 안는 자세는 문구가 길어서 뒤가 잘리지 않게 덜 중요한 것부터 뺌
  const POSES = {
    side: { name: '나란히', base: 'couple, side by side' },
    arm: { name: '어깨 감싸기', base: 'couple, arm around shoulder', boy: 'source#arm around shoulder', girl: 'target#arm around shoulder', drop: ['arms behind back'], dropN: ['leaning', 'head tilt'] },
    hands: { name: '손잡기', base: 'couple, side by side, holding hands', boy: 'mutual#holding hands', girl: 'mutual#holding hands', drop: ['arms behind back'] },
    face: { name: '마주 보기', base: 'couple, facing another, eye contact', boy: 'mutual#looking at another', girl: 'mutual#looking at another', drop: FRONT, dropN: SIDE, dropB: FRONT },
    back: { name: '백허그', tall: true, at: { boy: { x: 0.5, y: 0.3 }, girl: { x: 0.5, y: 0.5 } }, base: 'couple, hug from behind, upper body', boy: '1.3::source#hug from behind::, standing behind her, arms wrapped around her shoulders, face next to her head, looking down at her', girl: '1.3::target#hug from behind::, back against his chest, hands on his arms', drop: [...TRIM, 'hands clasped in front', 'arms behind back'], dropN: ['leaning'], dropB: [...TRIM, 'cowboy shot', 'thighs up', 'standing close together'] },
    lift: { name: '한 팔로 안아 들기', tall: true, at: { boy: { x: 0.5, y: 0.5 }, girl: { x: 0.5, y: 0.3 } }, base: 'couple, carrying, faces close together', boy: '1.3::source#carrying, lifting her up with one arm::, her weight on his forearm, other arm at his side, looking at another', girl: '1.3::target#carrying, sitting on his forearm::, 1.3::arms around his neck::, feet off the ground, looking at another', drop: [...TRIM, 'hands clasped in front', 'arms behind back', ...FRONT], dropN: ['leaning', ...SIDE], dropB: [...TRIM, 'standing close together', ...FRONT] },
    neck: { name: '한 팔로 허리 안기', at: { boy: { x: 0.3, y: 0.5 }, girl: { x: 0.7, y: 0.5 } }, base: 'couple, hug, facing another, eye contact', boy: '1.3::source#one arm around her waist::, other arm at his side, looking down at another', girl: '1.3::arms around his neck::, leaning on his chest, looking up at another', drop: [...TRIM, 'hands clasped in front', 'arms behind back', ...FRONT], dropN: ['leaning', ...SIDE], dropB: [...TRIM, ...FRONT] },
  };
  const dropTags = (t, list) => (list || []).reduce((x, k) => x.replace(new RegExp('(^|,|::)\\s*' + k + '\\s*(?=,|::|$)', 'gi'), (m, a) => (a === ',' ? '' : a)), t)
    .replace(/-?\d[\d.]*::\s*::/g, '').replace(/(\d::)\s*,\s*/g, '$1').replace(/(,\s*){2,}/g, ', ').replace(/^[\s,]+|[\s,]+$/g, '');
  const rawChars = () => S.chars.map((id) => S.charList.find((c) => c.id === id)).filter(Boolean);
  const pose = () => { const g = rawChars().map((c) => gender(c.prompt)); return g.length === 2 && g.includes('boy') && g.includes('girl') ? POSES[S.pose] || POSES.side : null; };
  const curChars = () => { const o = pose(); return rawChars().map((c) => { if (!o) return c; const d = short(c); if (d) c = { ...c, prompt: d.p, neg: d.n }; const add = o[gender(c.prompt)]; return { ...c, prompt: [dropTags(c.prompt, o.drop), add].filter(Boolean).join(', '), neg: dropTags(c.neg, o.dropN) }; }); };
  const spot = (i, n) => { const o = n === 2 && pose(), c = o && o.at && rawChars()[i]; return c ? { ...o.at[gender(c.prompt)] } : { x: n === 2 ? (i ? 0.7 : 0.3) : 0.5, y: 0.5 }; };

  const gender = (t) => (/(^|,|\s)(1?girl|female)\b/i.test(t) ? 'girl' : /(^|,|\s)(1?boy|male)\b/i.test(t) ? 'boy' : '');
  /* 고른 캐릭터에 맞춰 1boy/1girl/solo를 맞춘 기본 프롬프트 */
  function fullBase() {
    const st = curStyle(); if (!st) return '';
    let b = [st.base, S.extra].map((x) => x.trim().replace(/,\s*$/, '')).filter(Boolean).join(', ');
    const g = curChars().map((c) => gender(c.prompt));
    if (g.length && g.every(Boolean) && /\b1 ?(boy|girl)\b/i.test(b)) {
      const n = (k) => g.filter((x) => x === k).length, w = (k) => (n(k) ? n(k) + k + (n(k) > 1 ? 's' : '') : '');
      let done = false;
      b = b.split(/,(?![^:]*\)::)/).map((t) => t.trim()).map((t) => {
        if (/^1 ?(boy|girl)$/i.test(t)) { if (done) return ''; done = true; return [w('boy'), w('girl')].filter(Boolean).join(', '); }
        return g.length > 1 && /^(solo|solo focus|portrait)$/i.test(t) ? '' : t;
      }).filter(Boolean).join(', ');
    }
    const o = pose();
    if (o) {
      b = dropTags(b, o.dropB); const have = new Set(b.split(/,|::/).map((t) => t.trim()));
      const add = o.base.split(', ').filter((t) => !have.has(t)).join(', ');
      if (o !== POSES.side) b = dropTags(b, ['standing together', ...(o.base.includes('side by side') ? [] : ['side by side'])]);
      if (add) b = b.replace(/^((?:1boy|1girl)(?:, (?:1boy|1girl))?)/, '$1, ' + add);
    }
    return b;
  }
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
      thumb: /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(o.thumb || '') && o.thumb.length < 40000 ? o.thumb : '',
      picSeed: num(o.picSeed), note: String(o.note || '').slice(0, 80),
    };
  }
  const cleanChar = (o) => ({ id: uid('c'), name: String(o.name || '이름 없는 캐릭터').slice(0, 60), prompt: String(o.prompt || ''), neg: String(o.neg || '') });

  /* ---------- 요청 바꾸기 ---------- */
  class Blocked extends Error {}
  /* 칸을 채운 뒤에 사용자가 화면에서 고쳤으면 그 글을 씀 */
  const toks = (t) => String(t || '').toLowerCase().split(/,|::/).map((x) => x.trim()).filter((x) => x && !/^-?[\d.]+$/.test(x));
  const auto = new Set(toks(Q45 + ',' + UC45));
  function screenEdit(req, base, st, chars) {
    if (!filled || filled !== combo()) return false;
    const c = ((req.parameters.v4_prompt || {}).caption) || {}, n = ((req.parameters.v4_negative_prompt || {}).caption) || {};
    const cs = c.char_captions || [], ns = n.char_captions || [];
    if (cs.length !== chars.length) return false;
    const pure = (t) => toks(t).filter((x) => !auto.has(x)), eq = (a, b) => pure(a).join() === pure(b).join();
    const near = (a, b) => { const x = pure(a), y = new Set(pure(b)); return !y.size || x.filter((q) => y.has(q)).length >= y.size * 0.4; };
    if (!near(c.base_caption, base) || !chars.every((x, i) => near(cs[i].char_caption, x.prompt))) return false; // 채워진 적 없는 화면
    const raw = (t) => String(t || '').replace(/[\s,]+/g, ' ').trim();
    return !(eq(c.base_caption, base) && eq(n.base_caption, st.neg) && chars.every((x, i) => raw(cs[i].char_caption) === raw(x.prompt) && raw((ns[i] || {}).char_caption) === raw(x.neg)));
  }
  function rewrite(req) {
    const st = curStyle();
    if (!st) throw new Blocked('고른 작태가 없어요. 작태를 고르거나 프리셋을 꺼 주세요.');
    const out = clone(req);
    const p = out.parameters;
    if (!p || typeof p !== 'object') throw new Blocked('NovelAI 요청 형식이 바뀐 것 같아요. 프리셋을 끄고 써 주세요.');
    const model = String(out.model || '');
    const screen = model.replace(/-inpainting$/, '');
    if (screen !== st.model) {
      const want = MODELS[st.model] + (st.model === 'nai-diffusion-5-full' ? ' (Effort: High)' : '');
      throw new Blocked('모델을 ' + want + '로 바꿔 주세요');
    }
    const base = fullBase();
    const chars = curChars();
    const isNew = !out.action || out.action === 'generate';
    const oldP = p.v4_prompt || {}, oldN = p.v4_negative_prompt || {};
    const n2 = chars.length, seen = (((oldP.caption || {}).char_captions) || []).map((c) => (c.centers || [])[0]);
    const own = oldP.use_coords && seen.length === n2 && seen.every(Boolean) && seen.some((c) => c.x !== seen[0].x || c.y !== seen[0].y); // 화면에서 직접 정한 위치는 그대로
    const at = (i) => (own ? { x: seen[i].x, y: seen[i].y } : spot(i, n2)), coords = own || n2 === 2;
    const edited = screenEdit(req, base, st, chars);
    if (!edited) {
    out.input = base;
    if ('prompt' in p) p.prompt = base;
    p.negative_prompt = st.neg;
    if ('uc' in p) p.uc = st.neg;
    p.v4_prompt = Object.assign({}, oldP, { caption: { base_caption: base, char_captions: chars.map((c, i) => ({ char_caption: c.prompt, centers: [at(i)] })) }, use_coords: coords, use_order: oldP.use_order ?? true });
    p.v4_negative_prompt = Object.assign({}, oldN, { caption: { base_caption: st.neg, char_captions: chars.map((c, i) => ({ char_caption: c.neg, centers: [at(i)] })) } });
    p.characterPrompts = chars.map((c, i) => ({ prompt: c.prompt, uc: c.neg, center: at(i), enabled: true }));
    if ('use_coords' in p) p.use_coords = coords;
    }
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
    toast((edited ? '✎ 화면에서 고친 글로 · ' : '✓ ') + [st.name, ...chars.map((c) => c.name)].join(' · ') + (st.seed !== null ? ' · 시드 고정' : '') + (isNew ? '' : ' · i2i') + (refs ? ' · 참조' : ''));
    return out;
  }
  /* 얼굴 고정: 고른 캐릭터의 기준 그림을 NovelAI 정밀 참조(Character)로 붙임. 켰을 때만, 한 명일 때만 (둘을 넣으면 얼굴이 섞임) */
  const REF = 'naiPreset.ref.v1';
  const refs = () => { try { return JSON.parse(localStorage.getItem(REF)) || {}; } catch (e) { return {}; } };
  const faceOf = () => { const cs = rawChars(); return S.face && cs.length === 1 ? refs()[cs[0].id] || '' : ''; };
  async function refCanvas(src, w, h) {
    const b = await createImageBitmap(src), W = w || b.width, H = h || b.height, k = Math.min(W / b.width, H / b.height), c = document.createElement('canvas');
    c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high';
    x.drawImage(b, Math.round((W - b.width * k) / 2), Math.round((H - b.height * k) / 2), Math.round(b.width * k), Math.round(b.height * k)); return c;
  }
  const dataBlob = (u) => { const t = atob(u.split(',')[1]), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); };
  async function addFace(req) {
    const u = faceOf(), p = req.parameters; if (!u) return req;
    if (!/^nai-diffusion-4-5/.test(req.model)) throw new Blocked('얼굴 고정은 V4.5에서만 돼요. 끄거나 V4.5 작태를 골라 주세요');
    if (['director_reference_images', 'director_reference_images_cached', 'reference_image_multiple', 'reference_image_multiple_cached'].some((k) => Array.isArray(p[k]) && p[k].length)) throw new Blocked('화면에 넣은 참조 그림이 있어요. 그걸 빼거나 얼굴 고정을 꺼 주세요');
    let png; try { png = (await refCanvas(dataBlob(u), 1024, 1536)).toDataURL('image/png').split(',')[1]; } catch (e) { throw new Blocked('기준 그림을 읽지 못했어요. 다시 넣어 주세요'); }
    const lv = S.face === 'soft' ? [0.7, 0.4] : [1, 0];
    Object.assign(p, { director_reference_images: [png], director_reference_descriptions: [{ caption: { base_caption: 'character', char_captions: [] }, legacy_uc: false }], director_reference_information_extracted: [1], director_reference_strength_values: [lv[0]], director_reference_secondary_strength_values: [lv[1]] });
    toast('✓ ' + rawChars()[0].name + ' · 얼굴 고정 (+' + 5 * (p.n_samples || 1) + ' Anlas)');
    return req;
  }
  async function newBody(body) {
    if (typeof body === 'string') return JSON.stringify(await addFace(rewrite(JSON.parse(body))));
    if (body instanceof FormData) {
      const part = body.get('request');
      if (part === null) throw new Blocked('NovelAI 요청 형식이 바뀐 것 같아요. 프리셋을 끄고 써 주세요.');
      const req = rewrite(JSON.parse(typeof part === 'string' ? part : await part.text()));
      if (faceOf()) throw new Blocked('이 방식에서는 얼굴 고정을 못 붙여요. 얼굴 고정을 꺼 주세요');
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
    const manual = () => toast('모델을 ' + want + (st.model === 'nai-diffusion-5-full' ? ' (Effort High)' : '') + '로 바꿔 주세요', true);
    if (!el) return toast('켜짐 · 모델 ' + want + ' 확인');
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
    toast('켜짐 · ' + want);
  }

  /* ---------- NovelAI 화면 칸에 채우기: 프롬프트를 담은 PNG를 NovelAI의 불러오기 기능에 건넴 ---------- */
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (u) => { let c = 0xffffffff; for (const b of u) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  async function presetPng(noSeed) {
    const st = curStyle(), cs = curChars();
    const base = fullBase();
    const c = { prompt: base, steps: st.steps, height: st.height, width: st.width, scale: st.scale, uncond_scale: 0, cfg_rescale: st.rescale, n_samples: 1, noise_schedule: st.noise, sampler: st.sampler, legacy_v3_extend: false, uc: st.neg, request_type: 'PromptGenerateRequest',
      v4_prompt: { caption: { base_caption: base, char_captions: cs.map((x, i) => ({ char_caption: x.prompt, centers: [spot(i, cs.length)] })) }, use_coords: cs.length === 2, use_order: true, legacy_uc: false },
      v4_negative_prompt: { caption: { base_caption: st.neg, char_captions: cs.map((x, i) => ({ char_caption: x.neg, centers: [spot(i, cs.length)] })) }, use_coords: false, use_order: false, legacy_uc: false } };
    if (st.seed !== null && !noSeed) c.seed = st.seed;
    const hash = Object.keys(KNOWN_SOURCE).find((k) => KNOWN_SOURCE[k] === st.model);
    const info = { Title: 'NAI preset', Description: base, Software: 'NovelAI', Source: 'NovelAI Diffusion ' + (/4-5/.test(st.model) ? 'V4.5' : 'V5') + (hash ? ' ' + hash : ''), Comment: JSON.stringify(c).replace(/[\u0080-\uffff]/g, (x) => '\\u' + x.charCodeAt(0).toString(16).padStart(4, '0')) };
    const cv = document.createElement('canvas'); cv.width = 208; cv.height = 304;
    const x = cv.getContext('2d'); x.fillStyle = '#1d2145'; x.fillRect(0, 0, 208, 304); x.fillStyle = '#f3e6a8'; x.font = 'bold 18px sans-serif'; x.textAlign = 'center'; x.fillText('NAI 프리셋', 104, 145); x.font = '13px sans-serif'; x.fillText(st.name.slice(0, 24), 104, 170);
    const png = new Uint8Array(await (await new Promise((ok) => cv.toBlob(ok, 'image/png'))).arrayBuffer());
    const chunks = Object.entries(info).map(([k, v]) => {
      const d = new TextEncoder().encode('tEXt' + k + '\0' + v.replace(/[^\x20-\x7e]/g, '?')), o = new Uint8Array(d.length + 8), w = new DataView(o.buffer);
      w.setUint32(0, d.length - 4); o.set(d, 4); w.setUint32(d.length + 4, crc(d)); return o;
    });
    return new File([png.subarray(0, 33), ...chunks, png.subarray(33)], 'nai-preset-' + (st.name.replace(/[^\w가-힣]+/g, '_') || 'style') + '.png', { type: 'image/png' });
  }
  function savePng(f) {
    const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  }
  let filled = '', filling = false, again = false;
  const combo = () => { const st = curStyle(); return st ? JSON.stringify([fullBase(), st.neg, st.model, st.width, st.rescale, curChars().map((c) => [c.prompt, c.neg])]) : ''; };
  const shown = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  function importBox() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!/has metadata/i.test(n.nodeValue)) continue;
      for (let e = n.parentElement; e && e !== document.body; e = e.parentElement) {
        const btn = [...e.querySelectorAll('button,[role=button]')].find((b) => /^\s*import/i.test(b.textContent) && shown(b));
        if (btn) return { box: e, btn };
      }
    }
    return null;
  }
  function tick(box, label, want) {
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    const row = (name) => {
      w.currentNode = box;
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (n.nodeValue.trim().toLowerCase() !== name) continue;
        let e = n.parentElement;
        for (let i = 0; i < 4 && e && e !== box; i++, e = e.parentElement) {
          const c = e.querySelector('input[type=checkbox],[role=checkbox]'); if (c) return { ctl: c };
          const sib = e.previousElementSibling; if (sib && shown(sib) && sib.getBoundingClientRect().width < 80) return { ctl: sib, look: getComputedStyle(sib).backgroundColor };
        }
        return null;
      }
      return null;
    };
    const x = row(label); if (!x) return;
    let on;
    if (x.ctl.type === 'checkbox') on = x.ctl.checked;
    else if (x.ctl.getAttribute('aria-checked') !== null) on = x.ctl.getAttribute('aria-checked') === 'true';
    else { const p = row('prompt'); if (!p || !p.look) return; on = p.look === x.look; } // Prompt는 처음부터 체크돼 있음
    if (on !== want) x.ctl.click();
  }
  /* 예전에 프리셋이 화면 시드 칸에 넣어 둔 값만 지움. 직접 넣은 시드는 그대로 */
  function clearSeed() {
    const mine = new Set(['66234947', ...S.styles.filter((x) => x.seed !== null).map((x) => String(x.seed))]);
    for (const e of document.querySelectorAll('input')) {
      if (!mine.has(e.value.trim()) || !/^(number|text)$/.test(e.type)) continue;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, '');
      e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  /* 고른 조합을 NovelAI 화면 칸에 채움. 불러오기 창의 체크와 Import까지 대신 누름 */
  async function fillScreen(manual) {
    const st = curStyle(); if (!st) return manual ? toast('작태를 먼저 골라 주세요', true) : false;
    if (filling) { again = true; return false; }
    filling = true; again = false;
    const key = combo(); let ok = false, left = false;
    try {
      const f = await presetPng(true), host = document.getElementById('nai-preset-host');
      const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
      const target = document.elementsFromPoint(cx, cy).find((e) => e !== host) || document.body;
      for (const type of ['dragenter', 'dragover', 'drop']) {
        const dt = new DataTransfer(); dt.items.add(f);
        target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, composed: true, dataTransfer: dt, clientX: cx, clientY: cy }));
        await wait(type === 'drop' ? 0 : 80);
      }
      const d = await until(importBox, 4000);
      if (d) {
        await wait(150);
        for (const l of ['prompt', 'undesired content', 'characters', 'settings']) tick(d.box, l, true);
        tick(d.box, 'seed', false); // 시드는 보낼 때 넣음. 화면 칸에 남으면 NovelAI가 같은 설정이라며 생성을 막음
        await wait(120);
        const b = importBox(); if (b) b.btn.click();
        ok = !!(await until(() => !importBox(), 2500)); left = !ok;
      }
    } catch (e) { ok = false; }
    clearSeed();
    filling = false;
    if (ok) filled = key;
    if (again) return fillScreen(manual);
    const name = [st.name, ...curChars().map((c) => c.name)].join(' · ');
    if (ok) toast('✓ 채웠어요 · ' + name);
    else if (left) toast('아래로 내려서 Import만 눌러 주세요', true);
    else if (manual) { savePng(await presetPng()); toast('그림으로 저장했어요. 켜 두면 안 채워도 돼요', true); }
    else toast('✓ ' + name + ' (생성할 때 적용)');
    return ok;
  }
  /* 모델을 맞춘 다음 화면에 채움 */
  async function applyNow() {
    await matchModel();
    const bad = !root.querySelector('.toast').hidden && root.querySelector('.toast').classList.contains('bad');
    const act = toastAct; const ok = await fillScreen(false);
    if (bad) toast('모델을 ' + MODELS[curStyle().model] + '로 바꿔 주세요', true);
    return { ok, act };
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
  async function makeThumb(file) {
    try {
      const b = await createImageBitmap(file), w = 120, h = 150, k = Math.max(w / b.width, h / b.height), c = document.createElement('canvas');
      c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
      x.drawImage(b, (w - b.width * k) / 2, Math.min(0, (h - b.height * k) * 0.15), b.width * k, b.height * k);
      return c.toDataURL('image/jpeg', 0.75);
    } catch (e) { return ''; }
  }
  async function addFiles(files) {
    const list = [...files].filter((f) => /^image\//.test(f.type) || /\.(png|webp)$/i.test(f.name));
    if (!list.length) return toast('PNG 원본을 넣어 주세요', true);
    const got = []; let err = '';
    for (const f of list) { try { got.push(await fromImage(f)); } catch (e) { err = e.message; } }
    if (!got.length) return toast(err || '그림을 읽지 못했어요', true);
    const g = got[0], mine = curChars().length > 0;
    S.style = g.style.id; S.on = true;
    const usePic = () => { S.chars = g.chars.map((c) => keepChar(c).id); save(); render(); };
    if (!mine && g.chars.length) usePic();
    save(); if (small()) open = false; view = null; render(); await applyNow();
    if (!modelOk() && picker()) return;
    const name = g.style.name + (got.length > 1 ? ' 외 ' + (got.length - 1) + '개' : '');
    toast('✓ ' + name + (err ? ' (일부 실패)' : ''), false, mine && g.chars.length ? { label: '그림 속 캐릭터로', run: () => { usePic(); applyNow(); } } : null);
  }
  function keepChar(c) {
    const old = S.charList.find((y) => same(c, y, ['prompt', 'neg'])); if (old) return old;
    const n = cleanChar({ ...c, name: freeName(S.charList, '그림 캐릭터') }); S.charList.unshift(n); return n;
  }
  async function fromImage(file) {
    let info = pngText(await file.arrayBuffer());
    if (!info.Comment) { try { info = await hiddenText(file); } catch (e) { info = {}; } }
    if (!info.Comment) throw new Error('프롬프트가 없는 그림이에요. 원본을 넣어 주세요');
    const c = JSON.parse(info.Comment), src = String(info.Source || ''), hash = (src.match(/[0-9A-F]{8}$/) || [])[0];
    const known = KNOWN_SOURCE[hash];
    const model = known || (/V5/.test(src) ? 'nai-diffusion-5-full' : /V4\.5/.test(src) ? 'nai-diffusion-4-5-full' : null);
    if (!model) throw new Error('V4.5나 V5 그림만 쓸 수 있어요');
    const vp = (c.v4_prompt && c.v4_prompt.caption) || {}, vn = (c.v4_negative_prompt && c.v4_negative_prompt.caption) || {};
    const st = cleanStyle({ model, steps: c.steps, scale: c.scale, rescale: c.cfg_rescale, sampler: c.sampler, noise: c.noise_schedule, width: c.width, height: c.height, seed: null, base: vp.base_caption || c.prompt, neg: vn.base_caption || c.uc, thumb: await makeThumb(file), picSeed: c.seed, note: [/Img2Img/i.test(c.request_type || '') && 'Image2Image로 만든 그림', (c.director_reference_strengths || c.reference_strength_multiple || []).length && '참조 그림을 쓴 그림', !known && 'Full/Curated 확인 필요'].filter(Boolean).join(' · ') });
    st.name = artist(st.base) || '새 작태';
    const chars = (vp.char_captions || []).map((x, i) => ({ prompt: String(x.char_caption || ''), neg: ((vn.char_captions || [])[i] || {}).char_caption || '' })).filter((x) => x.prompt);
    let x = S.styles.find((y) => same(st, y, ['base', 'neg', 'model', 'scale', 'rescale', 'steps', 'width', 'height']));
    if (x) { if (!x.thumb) x.thumb = st.thumb; if (x.picSeed == null) x.picSeed = st.picSeed; } else { st.name = freeName(S.styles, st.name); S.styles.unshift(st); x = st; }
    return { style: x, chars };
  }

  /* 채팅 답변을 통째로 읽기: 제목 줄 다음에 나오는 한글 없는 줄을 프롬프트로 봄 */
  const artist = (b) => (b.match(/artist:\s*([^,:]+)/g) || []).slice(0, 2).map((a) => a.replace(/artist:\s*/, '').replace(/[_ ]?\(.*$/, '').trim()).join('·');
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
    try { j = JSON.parse(txt.trim().replace(/^```\w*\s*|\s*```$/g, '')); } catch (e) { const got = parseReply(txt); if (!got) return toast('프롬프트를 못 찾았어요. 답변을 통째로 복사해 주세요', true); j = got.list; missing = got.missing; }
    const list = Array.isArray(j) ? j : j && j.styles ? [...j.styles.map((s) => ({ ...s, type: 'style' })), ...(j.charList || []).map((c) => ({ ...c, type: 'char' }))] : [j];
    let a = 0, b = 0; const names = [], picked = [], backup = list.length > 6;
    let first = null;
    for (const o of list) {
      if (!o || typeof o !== 'object') continue;
      if (o.type === 'style' && o.base) {
        const x = cleanStyle(o), old = S.styles.find((y) => same(x, y, ['base', 'neg', 'model', 'scale', 'rescale', 'steps', 'seed', 'width', 'height']));
        if (!old) { x.name = freeName(S.styles, x.name); S.styles.unshift(x); }
        if (!first) { first = old || x; names.push(first.name); } a++;
      } else if (o.type === 'char' && o.prompt) {
        const x = cleanChar(o), old = S.charList.find((y) => same(x, y, ['prompt', 'neg']));
        if (!old) { x.name = freeName(S.charList, x.name); S.charList.push(x); }
        picked.push((old || x).id); names.push((old || x).name); b++;
      }
    }
    if (!a && !b) return toast('작태를 못 찾았어요', true);
    if (!backup) { if (first) S.style = first.id; if (picked.length) S.chars = picked; }
    save(); view = null; render();
    if (backup) return toast('가져왔어요 · 작태 ' + a + '개, 캐릭터 ' + b + '개');
    if (!S.on) { S.on = true; save(); render(); }
    if (small()) { open = false; render(); }
    await applyNow();
    const st = curStyle();
    toast(missing.length ? missing.join(', ') + ' 값이 없어 기본값을 넣었어요' : '✓ ' + names.join(' · '), missing.length);
  }

  /* ---------- 작태·캐릭터 자동 업데이트: 글자 데이터만 받음 ---------- */
  let newer = '', news = null, lastPull = 0;
  const later = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  const sig = (x) => JSON.stringify(['model', 'steps', 'scale', 'rescale', 'seed', 'width', 'height', 'base', 'prompt', 'neg'].map((k) => x[k] ?? null));
  function useNews() {
    if (!news) return; const p = news; news = null;
    if (p.style && S.styles.some((x) => x.id === p.style)) S.style = p.style;
    const c = (p.chars || []).filter((id) => S.charList.some((x) => x.id === id)); if (c.length) S.chars = c;
    S.on = true; if (small()) open = false; save(); render(); applyNow();
  }
  async function pull() {
    if (!/\/image/.test(location.pathname) || Date.now() - lastPull < 300000) return;
    lastPull = Date.now();
    let j; try { const r = await realFetch.call(window, SITE + 'presets.json?t=' + lastPull, { cache: 'no-store', credentials: 'omit' }); if (!r.ok) return; j = await r.json(); } catch (e) { return; }
    if (/^\d+\.\d+\.\d+$/.test(j.version || '') && later(j.version, VERSION)) newer = j.version;
    const okDuo = j.duo && typeof j.duo === 'object' && Object.values(j.duo).every((d) => d && typeof d.p === 'string' && typeof d.n === 'string'); if (okDuo) S.duoNet = j.duo;
    S.synced = S.synced || {}; const removed = S.removed || []; let added = 0;
    for (const [k, clean, re] of [['styles', cleanStyle, /^s-[\w-]{1,40}$/], ['charList', cleanChar, /^c-[\w-]{1,40}$/]]) {
      for (const o of [...(Array.isArray(j[k]) ? j[k] : [])].reverse()) {
        if (!o || !re.test(o.id || '') || removed.includes(o.id)) continue;
        const x = { ...clean(o), id: o.id }, oldSig = (q) => { try { const v = JSON.parse(q); return JSON.stringify(v.length > 10 ? v.slice(1) : v); } catch (e) { return q; } }; if (S.synced[o.id] !== undefined) S.synced[o.id] = oldSig(S.synced[o.id]);
        const i = S[k].findIndex((y) => y.id === o.id), g = sig(x);
        if (i < 0) { S[k].unshift(x); added++; }
        else if (sig(S[k][i]) !== g && (S.synced[o.id] === undefined ? DEFAULTS[k].some((d) => d.id === o.id && sig(d) === sig(S[k][i])) : S.synced[o.id] === sig(S[k][i]))) { S[k][i] = { ...S[k][i], ...x, thumb: S[k][i].thumb }; added++; }
        S.synced[o.id] = i < 0 || sig(S[k][i]) === g ? g : S.synced[o.id];
      }
    }
    const first = S.seen === undefined; const fresh = Number(j.news) > (S.seen ?? -1); if (Number.isFinite(Number(j.news))) S.seen = Number(j.news);
    save(); if (!view) render();
    if (added && fresh && !first && j.pick) { news = j.pick; toast('새 작태가 들어왔어요', false, { label: '쓰기', run: useNews }); }
  }

  /* ---------- 화면 ---------- */
  const touch = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches), small = () => window.innerWidth <= 640;
  let refFor = '', root, view = null, open = false, toastTimer;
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
  h3{font-size:14px;margin:18px 0 8px}.row{display:flex;gap:6px;margin-bottom:6px}.pick{flex:1;text-align:left;min-width:0}.pick span{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pick small{color:#a9add0;font-size:12px}.pick.on{border-color:#f3e6a8;background:#2b2d49}.pick.on span::before{content:"✓ ";color:#f3e6a8}
  label{display:block;font-size:13px;color:#c5c8e4;margin:12px 0 4px}input,textarea,select{width:100%;background:#0c0e20;color:#f1effa;border:1px solid #3a4070;border-radius:8px;padding:9px 10px;font-size:14px}textarea{min-height:110px;resize:vertical;line-height:1.45}
  .g{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.act{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}.ok{background:#f3e6a8;color:#1b1d33;border-color:#f3e6a8;font-weight:700}.del{color:#ffb3ab;margin-left:auto}
  .toast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483002;max-width:min(420px,92vw);width:max-content;display:flex;align-items:center;gap:10px;background:#20254d;color:#f4f1e6;border:1px solid #6e77b8;border-radius:22px;padding:8px 16px;font-size:13px;line-height:1.4;word-break:keep-all}.toast span{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.toast button{flex:none;min-height:32px;padding:4px 12px;font-size:13px;border-radius:16px;background:#f3e6a8;color:#1b1d33;border-color:#f3e6a8;font-weight:700}.toast.bad{background:#4a1f28;border-color:#ff9c92}
  .now{display:flex;gap:12px;align-items:center;padding:12px;border:1px solid #343a66;border-radius:12px;margin-bottom:10px;background:#191c3a}.now.on{border-color:#f3e6a8}.now div,.pick div{min-width:0;flex:1}.now b,.now span,.now small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.now b{font-size:16px}.now span{color:#d9dbf0}.now small{color:#a9add0;font-size:12px;margin-top:2px}
  .th{flex:none;width:44px;height:55px;border-radius:7px;object-fit:cover;background:#2b3060;color:#f3e6a8;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:18px;text-transform:uppercase}.now .th{width:60px;height:75px}.pick{display:flex;align-items:center;gap:10px}
  .upd{display:block;text-align:center;background:#f3e6a8;color:#1b1d33;font-weight:700;border-radius:10px;padding:12px;margin-bottom:12px;text-decoration:none}.drop{display:block;width:100%;padding:14px 8px;border:2px dashed #6e77b8;background:#191c3a;border-radius:12px;text-align:center}.drop b{display:block;font-size:16px;color:#f3e6a8}.drop span{color:#c5c8e4;font-size:13px}.two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
  .pose{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.pose button[aria-pressed=true]{border-color:#f3e6a8;background:#2c2d4a}.pose button[aria-pressed=true]::before{content:'✓ ';color:#f3e6a8}
  .three{grid-template-columns:1fr 1fr 1fr}
  details{border-top:1px solid #2a2f56;margin-top:14px;padding-top:4px}summary{cursor:pointer;padding:10px 0;color:#c5c8e4;font-size:14px}summary:focus-visible{outline:2px solid #f3e6a8}
  .pb{margin:0 0 12px}.pb div{display:flex;align-items:center;justify-content:space-between}.pb b{font-size:13px}.pb button{min-height:32px;padding:4px 10px;font-size:13px}.pb p,.peek{margin:6px 0 0;background:#0c0e20;border-radius:8px;padding:9px 10px;font-size:13px;line-height:1.5;max-height:110px;overflow:auto;overflow-wrap:anywhere;color:#d9dbf0;user-select:text}
  .big{display:flex;gap:14px;align-items:flex-start}.big>div{flex:1;min-width:0}.big .th{width:84px;height:105px;font-size:30px}.sub{display:block;color:#a9add0;font-size:12px;margin-top:6px}
  .opt,.chk{display:flex;align-items:center;gap:10px;margin:0 0 6px;padding:11px 12px;border:1px solid #3a4070;border-radius:8px;cursor:pointer;font-size:14px;color:#eceaf4}.opt.on{border-color:#f3e6a8;background:#2b2d49}.opt b,.opt small{display:block}.opt small{color:#a9add0;font-size:12px}.opt input,.chk input{width:18px;height:18px;margin:0;flex:none;accent-color:#f3e6a8}.chk{margin-top:8px}
  .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.chips button{border-radius:20px;min-height:36px;padding:6px 14px}.chips .on{border-color:#f3e6a8;background:#f3e6a8;color:#1b1d33;font-weight:700}
  .warn{background:#3a3320;color:#f6e9b8;border-radius:8px;padding:10px 12px;font-size:13px;line-height:1.5;margin:8px 0;word-break:keep-all}
  @media (max-width:640px){.pan{width:100vw;border-left:0}.hd{padding-top:max(14px,env(safe-area-inset-top))}.ft{padding-bottom:max(12px,env(safe-area-inset-bottom))}.bd{padding-bottom:max(24px,env(safe-area-inset-bottom))}input,textarea,select{font-size:16px}button{min-height:44px}.tab{top:30%;padding:14px 9px}.toast{top:max(18px,env(safe-area-inset-top))}}
  .ft{display:flex;gap:8px;padding:12px 16px;border-top:1px solid #2a2f56;background:#13152c}.ft .ok{flex:1}
  .over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(19,21,44,.94);border:3px dashed #f3e6a8;color:#f3e6a8;font-size:20px;font-weight:700;pointer-events:none}
  [hidden]{display:none!important}`;
  let toastAct = null;
  function toast(msg, bad, act) {
    if (!root) return;
    const t = root.querySelector('.toast'); toastAct = act || null;
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (act ? '<button data-a="toast-act">' + esc(act.label) + '</button>' : '');
    t.className = 'toast' + (bad ? ' bad' : ''); t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, act ? 5000 : bad ? 4000 : 1800);
  }
  const thumb = (s) => (s && s.thumb ? `<img class="th" src="${s.thumb}" alt="">` : `<i class="th">${esc(((s && s.name) || '?').trim().slice(0, 1))}</i>`);
  const setLine = (s) => `${MODELS[s.model]} · G${s.scale} · R${s.rescale} · ${s.width}×${s.height}${s.seed !== null ? ' · 시드 고정' : ''}`;
  const block = (t, v) => (v ? `<div class="pb"><div><b>${t}</b><button data-a="cp">복사</button></div><p>${esc(v)}</p></div>` : '');
  const styleRow = (s) => `<div class="row"><button class="pick ${s.id === S.style ? 'on' : ''}" aria-pressed="${s.id === S.style}" data-a="style" data-id="${s.id}">${thumb(s)}<div><span>${esc(s.name)}</span><small>${MODELS[s.model]} · G${s.scale} · R${s.rescale}</small></div></button><button data-a="edit-style" data-id="${s.id}" aria-label="${esc(s.name)} 수정">수정</button></div>`;
  const charRow = (c) => { const on = S.chars.includes(c.id); return `<div class="row"><button class="pick ${on ? 'on' : ''}" aria-pressed="${on}" data-a="char" data-id="${c.id}"><div><span>${esc(c.name)}</span></div></button>${S.chars.length && !on ? `<button data-a="char-add" data-id="${c.id}" aria-label="${esc(c.name)} 같이 그리기">+ 같이</button>` : S.chars.length > 1 ? `<button data-a="char-del" data-id="${c.id}" aria-label="${esc(c.name)} 빼기">빼기</button>` : ''}<button data-a="edit-char" data-id="${c.id}" aria-label="${esc(c.name)} 수정">수정</button></div>`; };
  /* 최신 / 내가 넣은 것 / 예전 것(접힘) */
  const given = new Set([...DEFAULTS.styles, ...DEFAULTS.charList].map((x) => x.id));
  function groups(list, used, row) {
    const old = (x) => /^옛날/.test(x.name), ours = (x) => given.has(x.id) || (S.synced || {})[x.id] !== undefined;
    const now = list.filter((x) => !old(x) && ours(x)), mine = list.filter((x) => !old(x) && !ours(x)), past = list.filter(old);
    return now.map(row).join('') + (mine.length ? `<details ${mine.some(used) || mine.length < 4 ? 'open' : ''}><summary>내가 넣은 것 ${mine.length}</summary>${mine.map(row).join('')}</details>` : '') +
      (past.length ? `<details ${past.some(used) ? 'open' : ''}><summary>예전 것 ${past.length}</summary>${past.map(row).join('')}</details>` : '');
  }
  function faceBox(cs) {
    const R = refs(), one = cs.length === 1;
    return `<h3>얼굴 고정</h3><p class="hint" style="margin-top:-4px">기준 그림의 얼굴로 뽑아요. 켜면 한 장마다 5 Anlas가 더 들어요.${one ? '' : ' 두 명을 고르면 얼굴이 섞여서 붙이지 않아요.'}</p>` +
      cs.map((c) => `<div class="row"><button class="pick" data-a="ref" data-id="${c.id}">${R[c.id] ? `<img class="th" src="${R[c.id]}" alt="">` : '<i class="th">+</i>'}<div><span>${esc(c.name)} 기준 그림</span><small>${R[c.id] ? '누르면 바꿔요' : '눌러서 넣기'}</small></div></button>${R[c.id] ? `<button data-a="ref-del" data-id="${c.id}" aria-label="${esc(c.name)} 기준 그림 빼기">빼기</button>` : ''}</div>`).join('') +
      (one && R[cs[0].id] ? `<div class="pose three">${[['', '끄기'], ['soft', '약하게'], ['hard', '강하게']].map(([k, n]) => `<button data-a="face" data-id="${k}" aria-pressed="${(S.face || '') === k}">${n}</button>`).join('')}</div>` : '');
  }
  function listHtml() {
    const st = curStyle(), cs = curChars();
    return `${newer ? `<a class="upd" href="${SITE}nai-preset.user.js" target="_blank" rel="noopener">새 버전 ${esc(newer)} 업데이트</a>` : ''}
    <div class="two" style="margin:0 0 14px"><button class="drop" data-a="img"><b>그림 넣기</b><span>${touch ? '고르면 바로 적용' : '끌어다 놓아도 돼요'}</span></button><button class="drop" data-a="clip"><b>글 넣기</b><span>복사한 답변</span></button></div>
    <div class="now ${S.on ? 'on' : ''}">${thumb(st)}<div><b>${st ? esc(st.name) : '작태를 골라 주세요'}</b><span>${cs.length ? cs.map((c) => esc(c.name)).join(', ') : '캐릭터 없음'}</span><small>${st ? setLine(st) : ''}</small></div></div>
    <button class="main ${S.on ? 'on' : ''}" data-a="toggle">${S.on ? '켜짐 · 누르면 끄기' : '이 조합으로 켜기'}</button>
    <p class="hint">${S.on ? '고르면 NovelAI 칸에 바로 채워져요. 화면에서 고쳐 써도 돼요.' : '지금은 꺼져 있어서 NovelAI 화면에 적힌 대로 생성돼요.'}</p>
    ${st ? `<div class="two"><button data-a="fill">다시 채우기</button><button data-a="png">프롬 담긴 그림 저장</button></div>` : ''}
    ${st ? `<details><summary>프롬프트 보기·복사</summary>${block('기본 프롬프트', fullBase())}${block('원치 않는 콘텐츠', st.neg)}${cs.map((c) => block(esc(c.name), c.prompt) + block(esc(c.name) + ' 원치 않는 콘텐츠', c.neg)).join('')}</details>` : ''}
        <h3>작태</h3>${groups(S.styles, (x) => x.id === S.style, styleRow)}
    <h3>캐릭터</h3><p class="hint" style="margin-top:-4px">누르면 그 캐릭터로 바뀌어요. 둘을 같이 그리려면 '+ 같이'를 누르세요.</p>${groups(S.charList, (x) => S.chars.includes(x.id), charRow)}
    ${cs.length ? faceBox(cs) : ''}
    ${pose() ? `<h3>투샷 포즈</h3><p class="hint" style="margin-top:-4px">가로 화면과 투샷용 짧은 프롬프트로 자동으로 바뀌어요. 먼저 고른 사람이 왼쪽에 서요.</p><div class="pose">${Object.entries(POSES).map(([k, o]) => `<button data-a="pose" data-id="${k}" aria-pressed="${pose() === o}">${o.name}</button>`).join('')}</div>` : ''}
    <div class="two"><button data-a="new-char">캐릭터 직접 쓰기</button><button data-a="new-style">작태 직접 쓰기</button></div>
    <h3>더할 태그</h3><input id="extra" aria-label="더할 태그" value="${esc(S.extra)}" placeholder="배경, 포즈 등. 예: sitting, library">
    <details><summary>백업하고 옮기기</summary><p class="hint">전체를 복사해서 다른 기기의 '복사한 글 넣기'로 넣으면 그대로 옮겨져요.</p><button data-a="copy">전체 복사하기</button></details>
    <input type="file" accept="image/png,image/webp" id="file" multiple hidden><input type="file" accept="image/*" id="reffile" hidden>`;
  }
  const area = (id, label, v) => `<label for="${id}">${label}</label><textarea id="${id}">${esc(v)}</textarea>`;
  const field = (id, label, v, extra) => `<div><label for="${id}">${label}</label><input id="${id}" value="${esc(v ?? '')}" inputmode="decimal" ${extra || ''}></div>`;
  function editHtml() {
    if (view.edit === 'paste') return `${area('txt', 'Claude 답변이나 백업한 글을 통째로 붙여넣으세요', '')}<div class="act"><button class="ok" data-a="paste-ok">추가하기</button><button data-a="back">취소</button></div>`;
    if (view.edit === 'char') { const c = S.charList.find((x) => x.id === view.id); return `<label for="name">이름</label><input id="name" value="${esc(c.name)}">${area('prompt', '캐릭터 프롬프트', c.prompt)}${area('neg', '캐릭터 원치 않는 콘텐츠', c.neg)}<div class="act"><button class="ok" data-a="save-char">저장</button><button data-a="back">취소</button><button class="del" data-a="del-char">삭제</button></div>`; }
    const s = S.styles.find((x) => x.id === view.id);
    return `<label for="name">이름</label><input id="name" value="${esc(s.name)}"><label for="model">모델</label><select id="model">${Object.entries(MODELS).map(([k, v]) => `<option value="${k}" ${k === s.model ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <div class="g">${field('scale', 'Guidance', s.scale)}${field('rescale', 'Rescale', s.rescale)}${field('steps', 'Steps', s.steps)}${field('seed', '시드 (비우면 랜덤)', s.seed)}${field('width', '가로', s.width)}${field('height', '세로', s.height)}</div>${s.picSeed != null ? `<div class="act" style="margin-top:8px"><button data-a="picseed">그림 시드 넣기 (${s.picSeed})</button></div>` : ''}${s.note ? `<p class="warn">${esc(s.note)}</p>` : ''}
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
    root.querySelector('.hd b').textContent = view ? { style: '작태 수정', char: '캐릭터 수정', paste: '글 붙여넣기'}[view.edit] : 'NAI 작태 프리셋';
    bd.innerHTML = view ? editHtml() : listHtml(); bd.dataset.list = view ? '0' : '1'; bd.scrollTop = y;
  }
  const val = (id) => root.getElementById(id).value;
  async function onClick(e) {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.dataset.id, a = b.dataset.a;
    if (a === 'open') { open = true; view = null; }
    else if (a === 'close') { open = false; view = null; }
    else if (a === 'back') view = null;
    else if (a === 'toast-act') { const f = toastAct; root.querySelector('.toast').hidden = true; if (f) f.run(); return; }
    else if (a === 'picseed') { root.getElementById('seed').value = S.styles.find((x) => x.id === view.id).picSeed; return; }
    else if (a === 'fill') { if (small()) { open = false; render(); } return fillScreen(true); }
    else if (a === 'png') { savePng(await presetPng()); return toast('저장했어요'); }
    else if (a === 'cp') { const t = b.closest('.pb').querySelector('p').textContent; try { await navigator.clipboard.writeText(t); toast('복사했어요.'); } catch (err) { window.prompt('아래 글을 복사해 주세요.', t); } return; }
    else if (a === 'toggle') { S.on = !S.on; save(); if (S.on && small()) open = false; render(); if (S.on) await applyNow(); else toast('꺼짐'); return; }
    else if (a === 'style') { S.style = id; save(); render(); if (S.on) await applyNow(); return; }
    else if (a === 'char') { S.chars = S.chars.length === 1 && S.chars[0] === id ? [] : [id]; save(); render(); if (S.on) await applyNow(); return; }
    else if (a === 'pose') { S.pose = id; save(); render(); if (S.on) await applyNow(); return; }
    else if (a === 'char-add') { S.chars = [...S.chars, id]; save(); render(); if (S.on) await applyNow(); return; }
    else if (a === 'char-del') { S.chars = S.chars.filter((x) => x !== id); save(); render(); if (S.on) await applyNow(); return; }
    else if (a === 'edit-style') view = { edit: 'style', id };
    else if (a === 'edit-char') view = { edit: 'char', id };
    else if (a === 'new-style') { const s = cleanStyle({ name: '새 작태' }); S.styles.push(s); S.style = s.id; save(); view = { edit: 'style', id: s.id }; }
    else if (a === 'new-char') { const c = cleanChar({ name: '새 캐릭터' }); S.charList.push(c); save(); view = { edit: 'char', id: c.id }; }
    else if (a === 'clip') { let t = ''; try { t = await navigator.clipboard.readText(); } catch (err) { /* 권한 없음 */ } if (t.trim()) return fromText(t); view = { edit: 'paste' }; render(); toast('칸을 길게 눌러 붙여넣으세요'); return; }
    else if (a === 'paste') view = { edit: 'paste' };
    else if (a === 'paste-ok') return fromText(val('txt'));
    else if (a === 'ref') { refFor = id; root.getElementById('reffile').click(); return; }
    else if (a === 'ref-del') { const R = refs(); delete R[id]; localStorage.setItem(REF, JSON.stringify(R)); render(); return; }
    else if (a === 'face') { S.face = id; save(); render(); toast(id ? '얼굴 고정 켬 · 장당 +5 Anlas' : '얼굴 고정 끔'); return; }
    else if (a === 'img') return root.getElementById('file').click();
    else if (a === 'copy') { const t = JSON.stringify({ styles: S.styles.map(({ thumb: _, ...x }) => x), charList: S.charList }); try { await navigator.clipboard.writeText(t); toast('복사했어요.'); } catch (err) { window.prompt('아래 글을 복사해 주세요.', t); } return; }
    else if (a === 'save-style') {
      const o = {}; for (const k of ['name', 'model', 'scale', 'rescale', 'steps', 'seed', 'width', 'height', 'base', 'neg']) o[k] = val(k);
      const i = S.styles.findIndex((x) => x.id === view.id), old = S.styles[i];
      S.styles[i] = { ...cleanStyle({ ...old, ...o }), id: old.id }; save(); view = null; toast('저장했어요.');
    } else if (a === 'dup-style') { const o = S.styles.find((x) => x.id === view.id), s = { ...clone(o), id: uid('s'), name: o.name + ' 복사본' }; S.styles.push(s); save(); view = { edit: 'style', id: s.id }; }
    else if (a === 'save-char') { const c = S.charList.find((x) => x.id === view.id); c.name = val('name') || c.name; c.prompt = val('prompt'); c.neg = val('neg'); save(); view = null; toast('저장했어요.'); }
    else if (a === 'del-style') { if (!window.confirm('이 작태를 삭제할까요?')) return; S.removed = [...(S.removed || []), view.id]; S.styles = S.styles.filter((x) => x.id !== view.id); if (S.style === view.id) { S.style = S.styles[0] ? S.styles[0].id : ''; } save(); view = null; }
    else if (a === 'del-char') { if (!window.confirm('이 캐릭터를 삭제할까요?')) return; S.removed = [...(S.removed || []), view.id]; S.charList = S.charList.filter((x) => x.id !== view.id); S.chars = S.chars.filter((x) => x !== view.id); save(); view = null; }
    render();
  }
  function mount() {
    if (root || !document.body) return;
    const host = document.createElement('div'); host.id = 'nai-preset-host';
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><button class="tab" data-a="open"></button><section class="pan" hidden aria-label="NAI 작태 프리셋"><div class="hd"><b></b><button data-a="close">닫기</button></div><div class="bd"></div><div class="over" hidden>여기에 놓으세요</div></section><div class="toast" role="status" hidden></div>`;
    root.addEventListener('click', (e) => { onClick(e).catch((err) => toast('문제가 생겼어요: ' + err.message, true)); });
    root.addEventListener('input', (e) => { if (e.target.id === 'extra') { S.extra = e.target.value; save(); } });
    root.addEventListener('change', (e) => {
      if (e.target.id === 'reffile' && e.target.files[0]) { const f = e.target.files[0], id = refFor; e.target.value = ''; (async () => {
        try { const R = refs(); R[id] = (await refCanvas(f, 832, 1216)).toDataURL('image/jpeg', 0.92); localStorage.setItem(REF, JSON.stringify(R)); render(); toast('기준 그림을 넣었어요'); } catch (x) { toast('그림을 넣지 못했어요', true); }
      })(); return; }
      if (e.target.id === 'file' && e.target.files[0]) { const f = [...e.target.files]; e.target.value = ''; addFiles(f); }
    });
    // 우리 창에 놓은 그림은 NovelAI가 가져가지 않게 먼저 받음
    const pan = root.querySelector('.pan'), over = root.querySelector('.over'), tabEl = root.querySelector('.tab'), ours = (e) => (e.composedPath().includes(pan) || e.composedPath().includes(tabEl)) && e.dataTransfer && [...e.dataTransfer.types].includes('Files');
    for (const t of ['dragenter', 'dragover', 'drop']) window.addEventListener(t, (e) => {
      const mine = ours(e); over.hidden = !mine || t === 'drop';
      if (!mine) return;
      e.preventDefault(); e.stopImmediatePropagation(); e.dataTransfer.dropEffect = 'copy';
      if (t === 'drop') addFiles(e.dataTransfer.files);
    }, true);
    window.addEventListener('dragleave', (e) => { if (!e.relatedTarget || !e.composedPath().includes(pan)) over.hidden = true; }, true);
    // NovelAI 단축키가 입력칸 글자를 가로채지 않게
    for (const t of ['keydown', 'keyup', 'keypress', 'paste', 'copy', 'cut']) host.addEventListener(t, (e) => e.stopPropagation());
    document.body.appendChild(host); render(); pull();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
    let path = location.pathname;
    setInterval(() => { if (!host.isConnected) document.body.appendChild(host); if (path !== location.pathname) { path = location.pathname; render(); pull(); } }, 1000);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
