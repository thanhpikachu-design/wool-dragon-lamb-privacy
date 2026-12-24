/* Quảng cáo thử của mình: bản web cho chủ máy kiểm tra, chiếu clip các game của studio thay cho quảng cáo thật.
   CHỈ dùng cho bản web trên trang của mình. Không đưa vào gói Playgama, CrazyGames, Android, và gỡ khi bật quảng cáo thật.

   <script src="quang-cao-thu/quang-cao-thu.js"></script>
   const ad = QuangCaoThu({self: 'bus-depot-jam', lang: () => 'vi', sound: () => true, hold: on => { dừng hoặc chạy lại game, nhạc }});
   await ad.reward()   true: xem hết, cộng thưởng · false: đóng sớm, không cộng · null: không có quảng cáo, hoặc đang mở quảng cáo khác
   await ad.inter()    quảng cáo giữa hai màn, bỏ qua được sau 5 giây · true: đã hiện · null: không có
   ad.banner(khung)    dải 320×50        ad.box(khung)   khung 300×250        cả hai trả về hàm gỡ đi

   Thử nhanh bằng địa chỉ: ?ad=fast  mỗi quảng cáo 3 giây · ?ad=none  giả như không có quảng cáo. Mất mạng cũng coi như không có, giống quảng cáo thật. */
window.QuangCaoThu = (() => {
  'use strict';
  const BASE = new URL('.', document.currentScript.src).href, HOME = 'https://thanhpikachu-design.github.io/games/', mode = new URLSearchParams(location.search).get('ad');
  const GAMES = [['bus-depot-jam', 'Bus Depot Jam'], ['rope-cut-garden', 'Rope Cut Garden'], ['sand-bus-beach', 'Sand Bus Beach']];
  // Quảng cáo thử, Nhận thưởng sau {0}, Bỏ qua sau {0}, Đã có thưởng, Đóng quảng cáo?…, Xem tiếp, Đóng
  const WORDS = {
    "en": ["Test ad", "Reward in {0}", "Skip in {0}", "Reward granted", "Close the ad? You lose the reward.", "Keep watching", "Close"],
    "vi": ["Quảng cáo thử", "Nhận thưởng sau {0}", "Bỏ qua sau {0}", "Đã có thưởng", "Đóng quảng cáo? Bạn sẽ mất phần thưởng.", "Xem tiếp", "Đóng"],
    "es": ["Anuncio de prueba", "Recompensa en {0}", "Saltar en {0}", "¡Recompensa conseguida!", "¿Cerrar el anuncio? Pierdes la recompensa.", "Seguir viendo", "Cerrar"],
    "pt": ["Anúncio de teste", "Recompensa em {0}", "Saltar em {0}", "Recompensa garantida", "Fechar o anúncio? Perdes a recompensa.", "Continuar a ver", "Fechar"],
    "pt-BR": ["Anúncio de teste", "Recompensa em {0}", "Pular em {0}", "Recompensa liberada", "Fechar o anúncio? Você perde a recompensa.", "Continuar assistindo", "Fechar"],
    "fr": ["Pub de test", "Récompense dans {0}", "Passer dans {0}", "Récompense obtenue", "Fermer la pub ? Tu perds la récompense.", "Continuer à regarder", "Fermer"],
    "de": ["Testanzeige", "Belohnung in {0}", "Überspringen in {0}", "Belohnung erhalten", "Werbung schließen? Dann ist die Belohnung weg.", "Weiter ansehen", "Schließen"],
    "it": ["Pubblicità di prova", "Premio tra {0}", "Salta tra {0}", "Premio ottenuto", "Chiudere la pubblicità? Perdi il premio.", "Continua a guardare", "Chiudi"],
    "ru": ["Тестовая реклама", "Награда через {0}", "Пропустить через {0}", "Награда получена", "Закрыть рекламу? Награда пропадёт.", "Досмотреть", "Закрыть"],
    "tr": ["Test reklamı", "Ödüle kalan: {0}", "{0} sonra geçebilirsin", "Ödül senin", "Reklam kapansın mı? Ödülü kaybedersin.", "İzlemeye devam et", "Kapat"],
    "id": ["Iklan uji coba", "Hadiah dalam {0}", "Lewati dalam {0}", "Hadiah sudah masuk", "Tutup iklan? Hadiahnya hangus, lho.", "Lanjut nonton", "Tutup"],
    "fil": ["Test ad", "Reward pagkalipas ng {0}", "Skip pagkalipas ng {0}", "Nakuha na ang reward", "Isara ang ad? Mawawala ang reward mo.", "Ituloy ang panonood", "Isara"],
    "hi": ["टेस्ट ऐड", "{0} में इनाम", "{0} में स्किप", "इनाम मिल गया", "ऐड बंद करना है? इनाम नहीं मिलेगा।", "देखते रहो", "बंद करो"],
    "ar": ["إعلان تجريبي", "المكافأة بعد {0}", "التخطي بعد {0}", "وصلت المكافأة", "إغلاق الإعلان؟ ستخسر المكافأة.", "تابع المشاهدة", "إغلاق"],
    "ur": ["ٹیسٹ اشتہار", "{0} میں انعام", "{0} میں اسکپ", "انعام مل گیا", "اشتہار بند کرنا ہے؟ انعام نہیں ملے گا۔", "دیکھتے رہو", "بند کرو"],
    "bn": ["টেস্ট অ্যাড", "{0} পরে পুরস্কার", "{0} পরে স্কিপ", "পুরস্কার পেয়ে গেছ", "অ্যাড বন্ধ করবে? পুরস্কার পাবে না।", "দেখতে থাকো", "বন্ধ করো"],
    "sw": ["Tangazo la majaribio", "Zawadi baada ya {0}", "Ruka baada ya {0}", "Umepata zawadi", "Ufunge tangazo? Utakosa zawadi.", "Endelea kutazama", "Funga"],
    "am": ["የሙከራ ማስታወቂያ", "ሽልማት ከ{0} በኋላ", "ከ{0} በኋላ ዝለል", "ሽልማቱን አግኝተሃል", "ማስታወቂያውን ትዘጋዋለህ? ሽልማቱን ታጣለህ።", "ማየት ቀጥል", "ዝጋ"],
    "ne": ["टेस्ट विज्ञापन", "{0} मा इनाम", "{0} मा स्किप", "इनाम पाइयो", "विज्ञापन बन्द गर्ने? इनाम पाइँदैन।", "हेरिराख", "बन्द गर"],
    "si": ["ටෙස්ට් ඇඩ්", "තෑග්ගට තව {0}", "මඟ හරින්න තව {0}", "තෑග්ග ලැබුණා", "ඇඩ් එක වහනවද? එතකොට තෑග්ග නැති වෙනවා.", "දිගටම බලන්න", "වහන්න"],
    "my": ["စမ်းသပ်ကြော်ငြာ", "{0} နေရင် ဆုရမယ်", "{0} နေရင် ကျော်လို့ရမယ်", "ဆု ရပြီ", "ကြော်ငြာ ပိတ်မှာလား? ပိတ်ရင် ဆုမရတော့ဘူး။", "ဆက်ကြည့်မယ်", "ပိတ်မယ်"],
    "km": ["ពាណិជ្ជកម្មសាកល្បង", "បានរង្វាន់ក្នុង {0} ទៀត", "រំលងបានក្នុង {0} ទៀត", "បានរង្វាន់ហើយ", "បិទ​ពាណិជ្ជកម្ម​មែនទេ? អ្នក​នឹង​អត់​បាន​រង្វាន់​ទេ។", "មើលបន្ត", "បិទ"],
    "th": ["โฆษณาทดสอบ", "รับรางวัลในอีก {0}", "ข้ามได้ในอีก {0}", "ได้รางวัลแล้ว", "ปิดโฆษณาเลยไหม? จะไม่ได้รางวัลนะ", "ดูต่อ", "ปิด"],
    "ja": ["テスト広告", "報酬まで {0}", "スキップまで {0}", "報酬ゲット", "広告を閉じる？ 報酬はもらえなくなるぞ。", "続きを見る", "閉じる"],
    "ko": ["테스트 광고", "보상까지 {0}", "건너뛰기까지 {0}", "보상 지급 완료", "광고를 닫을까요? 보상을 못 받아요.", "계속 보기", "닫기"],
    "zh-CN": ["测试广告", "奖励倒计时：{0}", "跳过倒计时：{0}", "奖励已到手", "要关闭广告吗？奖励会没了哦。", "继续观看", "关闭"],
    "zh-TW": ["測試廣告", "獎勵倒數：{0}", "略過倒數：{0}", "獎勵入袋", "要關閉廣告嗎？獎勵會不見喔。", "繼續看", "關閉"]
  };
  const CSS = `:host{all:initial}*{box-sizing:border-box;margin:0;font-family:system-ui,"Noto Sans",sans-serif}button,a{font:inherit;color:inherit;border:0;background:none;cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent}
.full{position:fixed;inset:0;z-index:2147483000;background:#05070c;color:#fff;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation}.pic{position:absolute;inset:0 0 calc(78px + env(safe-area-inset-bottom))}.pic i{position:absolute;inset:-30px;background:center/cover;filter:blur(22px) brightness(.45)}.pic video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.bar{position:absolute;inset:0 0 auto;height:4px;background:#fff3}.bar i{display:block;height:100%;width:0;background:#ffc83a}.top{position:absolute;inset:max(12px,env(safe-area-inset-top)) 0 auto;display:flex;align-items:center;gap:8px;padding:0 12px;font-size:15px;line-height:1.5}
.tag{background:#ffc83a;color:#201600;font-weight:700;padding:3px 9px;border-radius:6px}.count{margin-inline-start:auto;background:#000c;padding:6px 13px;border-radius:18px;text-align:center}.count:empty{visibility:hidden}.x{flex:none;width:44px;height:44px;border-radius:50%;background:#000c;font-size:20px;line-height:1}.x:disabled{opacity:.3;cursor:default}
.foot{position:absolute;inset:auto 0 0;height:calc(78px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:12px;padding:0 14px env(safe-area-inset-bottom);background:#f4f6fa;color:#1a2230}.foot img{width:54px;height:54px;border-radius:12px}.foot b{flex:1;font-size:18px;line-height:1.25}.get{background:#1a73e8;color:#fff;font-weight:700;font-size:16px;padding:12px 24px;border-radius:9px}
.ask{position:absolute;inset:0;display:grid;place-items:center;background:#000b;padding:20px}.ask div{background:#fff;color:#1a2230;border-radius:16px;padding:22px;max-width:320px;width:100%;text-align:center;font-size:17px;line-height:1.5}.ask p{margin-bottom:16px;text-wrap:balance}.ask button{display:block;width:100%;min-height:48px;border-radius:10px;font-weight:700;line-height:1.4;padding:8px}.keep{background:#1a73e8;color:#fff}.leave{color:#5b6677}
.strip{width:320px;max-width:100%;height:50px;display:flex;align-items:center;gap:8px;padding:0 8px;background:#f4f6fa;color:#1a2230;overflow:hidden}.strip img{width:38px;height:38px;border-radius:8px}.strip div{flex:1;min-width:0}.strip b{display:block;font-size:15px;line-height:1.25}.strip small{display:block;font-size:12px;line-height:1.35;color:#5b6677;white-space:nowrap}.strip .get{font-size:14px;padding:7px 14px;border-radius:7px}
.box{position:relative;width:300px;height:250px;max-width:100%;overflow:hidden;background:center 30%/cover}.box .tag{position:absolute;top:8px;inset-inline-start:8px;font-size:12px;line-height:1.5}.box .strip{position:absolute;inset:auto 0 0;width:auto;height:58px}`;
  const LTR = t => `\u2066${t}\u2069`;
  let turn = Math.floor(Math.random() * GAMES.length), shown = null;

  return function create({self = '', lang = () => document.documentElement.lang || navigator.language, sound = () => true, hold = () => {}} = {}) {
    const list = GAMES.filter(g => g[0] !== self), seen = {reward: 0, inter: 0, banner: 0, box: 0}, next = () => list[turn++ % list.length];
    const code = () => { const l = String(lang() || 'en'), low = l.toLowerCase(); return Object.keys(WORDS).find(k => k.toLowerCase() === low) || (/^zh.*(hant|tw|hk|mo)/.test(low) ? 'zh-TW' : /^zh/.test(low) ? 'zh-CN' : /^(tl|fil)/.test(low) ? 'fil' : /^in\b/.test(low) ? 'id' : WORDS[low.split('-')[0]] ? low.split('-')[0] : 'en'); };
    const say = (i, a) => (WORDS[code()] || WORDS.en)[i].replace('{0}', a), rtl = () => /^(ar|ur)/.test(code());
    /** A part of its own: the page's styles do not reach in, ours do not reach out. */
    const part = (host, html) => { const d = document.createElement('div'); d.className = 'quang-cao-thu'; d.attachShadow({mode: 'open'}).innerHTML = `<style>${CSS}</style>${html}`; host.append(d); return d; };
    const nothing = () => mode === 'none' || navigator.onLine === false || !list.length;

    async function full(kind) {
      if (shown || nothing()) return null;
      const [id, name] = next(), total = mode === 'fast' ? 3 : kind === 'reward' ? 15 : 5, dir = rtl() ? 'rtl' : 'ltr';
      const d = shown = part(document.body, `<div class="full" dir="ltr" role="dialog" aria-modal="true" aria-label="${say(0)}"><div class="pic"><i style="background-image:url('${BASE}${id}.webp')"></i><video src="${BASE}${id}.mp4" poster="${BASE}${id}.webp" playsinline loop preload="auto"></video></div><div class="bar"><i></i></div><div class="top"><span class="tag" dir="${dir}">${say(0)}</span><span class="count" dir="${dir}"></span><button class="x" aria-label="${say(6)}" disabled>✕</button></div><div class="foot"><img src="${BASE}${id}-icon.webp" alt=""><b>${name}</b><a class="get" href="${HOME}${id}/" target="_blank" rel="noopener">Play</a></div></div>`);
      const q = s => d.shadowRoot.querySelector(s), film = q('video'), x = q('.x'), count = q('.count'), bar = q('.bar i'); let left = total, won = false, asking = false, last = performance.now(), end; const over = new Promise(r => { end = r; });
      const keys = e => { e.stopPropagation(); if (e.key === 'Escape' && !x.disabled) { e.preventDefault(); x.click(); } }, run = () => { film.play().catch(() => { film.muted = true; film.play().catch(() => {}); }); }, sleep = () => { last = performance.now(); if (document.hidden || asking) film.pause(); else run(); };
      try {
        seen[kind]++; hold(true); film.muted = !sound(); run(); window.addEventListener('keydown', keys, true); document.addEventListener('visibilitychange', sleep);
        const tick = () => { if (!d.isConnected) return; const n = performance.now(); if (!document.hidden && !asking) left -= Math.min(1, (n - last) / 1000); last = n; const s = Math.max(0, Math.ceil(left)), clock = LTR(`0:${String(s).padStart(2, '0')}`), text = s ? say(kind === 'reward' ? 1 : 2, clock) : kind === 'reward' ? say(3) : ''; if (count.textContent !== text) count.textContent = text; bar.style.width = `${Math.min(100, (1 - left / total) * 100)}%`; if (left <= 0) won = true; if (x.disabled && (won || kind === 'reward' && total - left >= 5)) x.disabled = false; setTimeout(tick, 100); };
        x.onclick = () => { if (won) return end(true); if (asking) return; asking = true; sleep(); const a = document.createElement('div'); a.className = 'ask'; a.dir = dir; a.innerHTML = `<div><p>${say(4)}</p><button class="keep">${say(5)}</button><button class="leave">${say(6)}</button></div>`; q('.full').append(a); a.querySelector('.keep').onclick = () => { asking = false; a.remove(); sleep(); }; a.querySelector('.leave').onclick = () => end(false); };
        tick(); return await over;
      } finally { window.removeEventListener('keydown', keys, true); document.removeEventListener('visibilitychange', sleep); film.pause(); film.removeAttribute('src'); d.remove(); shown = null; hold(false); }
    }
    const strip = ([id, name], small) => `<img src="${BASE}${id}-icon.webp" alt=""><div><b>${name}</b><small dir="${rtl() ? 'rtl' : 'ltr'}">${small}</small></div><a class="get" href="${HOME}${id}/" target="_blank" rel="noopener">Play</a>`;
    return {
      seen, get open() { return !!shown; }, reward: () => full('reward'), inter: () => full('inter'),
      banner(host) { if (nothing()) return () => {}; seen.banner++; const d = part(host, `<div class="strip" dir="ltr">${strip(next(), `${say(0)} · ${LTR('320×50')}`)}</div>`); return () => d.remove(); },
      box(host) { if (nothing()) return () => {}; seen.box++; const g = next(), d = part(host, `<div class="box" dir="ltr" style="background-image:url('${BASE}${g[0]}.webp')"><span class="tag" dir="${rtl() ? 'rtl' : 'ltr'}">${say(0)}</span><div class="strip">${strip(g, LTR('300×250'))}</div></div>`); return () => d.remove(); },
    };
  };
})();
