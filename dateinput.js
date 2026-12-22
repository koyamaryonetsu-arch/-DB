/* 日付の入力（2026-11-20）: アプリの日付欄を全部そろえる
 *  ・打っても 📅 で選んでもよい
 *  ・全角の数字は半角に（２０２６０１０９ → 2026/1/9（金））
 *  ・見せ方は「2026/1/9（金）」（0 を付けない・曜日つき）
 *  ・年を省いた時（1/9・0109・109）は「今日以降で一番近い日」。過去の日は年まで打つ
 *  使い方:
 *   - <input class="smart-date"> … 打った文字を離れた時に「2026/1/9（金）」に直す。右に 📅 を付ける（一覧のセルの中で直す狭い欄は、欄の下に「📅 カレンダー」を出す。2026-12-22）
 *   - <input type="date"> … 値（YYYY-MM-DD）はそのまま。前に打てる欄を出し、日付の欄は 📅 だけにする
 *   - window.DATEIN.parse(文字) → 'YYYY-MM-DD' / ''（空）/ null（日付でない）、window.DATEIN.fmt('YYYY-MM-DD') → '2026/1/9（金）'
 */
(function () {
  'use strict';
  const DOW = '日月火水木金土';
  const pad = (n) => String(n).padStart(2, '0');
  function today0() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function valid(y, mo, d) {
    if (!y || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    const dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return `${y}-${pad(mo)}-${pad(d)}`;
  }
  // 年を省いた時: 今日以降で一番近い日（今日も入る）
  function future(mo, d) {
    const t = today0(); let y = t.getFullYear();
    let iso = valid(y, mo, d);
    if (iso && new Date(y, mo - 1, d) < t) iso = valid(y + 1, mo, d) || valid(y + 2, mo, d);   // 2/29 は次のうるう年まで見ない（その時は null）
    if (!iso) { iso = valid(y + 1, mo, d); }
    return iso;
  }
  function norm(s) {
    s = String(s == null ? '' : s);
    try { s = s.normalize('NFKC'); } catch (e) {}
    return s.replace(/[（(][日月火水木金土][)）]/g, '').replace(/[\s　]/g, '').replace(/[－ー―‐−]/g, '-').replace(/[／]/g, '/').trim();
  }
  function parse(input) {
    const s = norm(input);
    if (!s) return '';
    let m;
    if ((m = s.match(/^(\d{4})[\/\-.年](\d{1,2})[\/\-.月](\d{1,2})日?$/))) return valid(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{4})(\d{2})(\d{2})$/))) return valid(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/))) return valid(2000 + +m[1], +m[2], +m[3]);   // 26/1/9
    if ((m = s.match(/^(\d{2})(\d{2})(\d{2})$/))) return valid(2000 + +m[1], +m[2], +m[3]);                     // 260109
    if ((m = s.match(/^(\d{1,2})[\/\-.月](\d{1,2})日?$/))) return future(+m[1], +m[2]);
    if ((m = s.match(/^(\d{2})(\d{2})$/))) return future(+m[1], +m[2]);
    if ((m = s.match(/^(\d)(\d{2})$/))) return future(+m[1], +m[2]);
    return null;
  }
  function fmt(iso) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return String(iso || '');
    const dt = new Date(+m[1], +m[2] - 1, +m[3]);
    return `${+m[1]}/${+m[2]}/${+m[3]}（${DOW[dt.getDay()]}）`;
  }
  window.DATEIN = { parse, fmt };

  const VALUE = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const fire = (el, type) => el.dispatchEvent(new Event(type, { bubbles: true }));
  // 📅 を押した時に出すカレンダー（2026-11-24〜 アプリの中のカレンダー。iPhone などで端末の日付の欄が開かない・数字が崩れるため、端末の欄は使わない）
  let CAL = null;
  function closeCal() {
    if (!CAL) return;
    CAL.box.remove(); document.removeEventListener('pointerdown', CAL.outside, true); document.removeEventListener('keydown', CAL.key, true);
    window.removeEventListener('resize', CAL.place); CAL = null;
  }
  function isoOf(dt) { return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`; }
  function openCal(anchor, iso, onPick) {
    closeCal();
    const sel = /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso : '';
    const base = sel ? new Date(+sel.slice(0, 4), +sel.slice(5, 7) - 1, 1) : new Date(today0().getFullYear(), today0().getMonth(), 1);
    let y = base.getFullYear(), m = base.getMonth();
    const box = document.createElement('div'); box.className = 'di-cal-pop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'カレンダー');
    const tIso = isoOf(today0());
    const draw = () => {
      const first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay());
      let cells = '';
      for (let i = 0; i < 42; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), di = isoOf(d);
        if (i === 35 && d.getMonth() !== m) break;   // 5週で足りる月は6週目を出さない
        cells += `<button type="button" class="di-day${d.getMonth() !== m ? ' out' : ''}${di === tIso ? ' today' : ''}${di === sel ? ' sel' : ''}${d.getDay() === 0 ? ' sun' : d.getDay() === 6 ? ' sat' : ''}" data-d="${di}">${d.getDate()}</button>`;
      }
      box.innerHTML = `<div class="di-cal-h"><button type="button" data-nav="-12" title="前の年">«</button><button type="button" data-nav="-1" title="前の月">‹</button>
        <b>${y}年${m + 1}月</b><button type="button" data-nav="1" title="次の月">›</button><button type="button" data-nav="12" title="次の年">»</button></div>
        <div class="di-cal-w">${[...DOW].map((w, i) => `<span class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</span>`).join('')}</div>
        <div class="di-cal-g">${cells}</div>
        <div class="di-cal-f"><button type="button" data-act="today">今日</button><button type="button" data-act="clear">消す</button><button type="button" data-act="close">閉じる</button></div>`;
    };
    draw();
    document.body.appendChild(box);
    const place = () => {
      const r = anchor.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, w = box.offsetWidth, h = box.offsetHeight;
      let left = Math.min(Math.max(8, r.right - w), vw - w - 8), top = r.bottom + 6;
      if (top + h > vh - 8) top = Math.max(8, r.top - h - 6);
      box.style.left = Math.max(8, left) + 'px'; box.style.top = top + 'px';
    };
    place();
    box.addEventListener('pointerdown', (e) => e.preventDefault());   // 押しても、打つ欄から離れない
    box.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.nav) { const k = +b.dataset.nav; const d = new Date(y, m + k, 1); y = d.getFullYear(); m = d.getMonth(); draw(); place(); return; }
      if (b.dataset.d) { closeCal(); onPick(b.dataset.d); return; }
      if (b.dataset.act === 'today') { closeCal(); onPick(tIso); return; }
      if (b.dataset.act === 'clear') { closeCal(); onPick(''); return; }
      closeCal();
    });
    const outside = (e) => { if (!box.contains(e.target) && e.target !== anchor) closeCal(); };
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeCal(); } };
    document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', key, true); window.addEventListener('resize', place);
    CAL = { box, outside, key, place };
  }
  function pickerFor(onPick, getIso) {
    const wrap = document.createElement('span'); wrap.className = 'di-pick';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'di-cal'; btn.textContent = '📅'; btn.title = 'カレンダーで選ぶ'; btn.tabIndex = -1;
    // 前の作り（隠した type=date の欄）は、値を入れる時の受け口として残す（押しても開かない・見えない）
    const hid = document.createElement('input'); hid.type = 'date'; hid.className = 'di-hidden'; hid.tabIndex = -1; hid.setAttribute('aria-hidden', 'true'); hid.dataset.diSkip = '1';
    wrap.appendChild(btn); wrap.appendChild(hid);
    btn.addEventListener('mousedown', (e) => e.preventDefault());   // 欄から離れない（表の中で直している時に閉じない）
    btn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (CAL && CAL.anchor === btn) { closeCal(); return; }
      openCal(btn, getIso() || '', onPick); if (CAL) CAL.anchor = btn;
    });
    ['input', 'change'].forEach((t) => hid.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'change' || hid.value) onPick(hid.value); }));
    return wrap;
  }
  // 日付を打つ欄は、端末の「数字だけ」のキーボードにする（2026-11-24 iPhone）
  //  iPhone の日本語キーボードの数字は、予測変換・ライブ変換で「2」→「2021年」のように勝手に変わる（覚えた言葉が出る）。
  //  inputmode="decimal" は数字と「.」だけの端末のキーボードで、変換も予測も出ない。「12.9」「1209」「20261209」と打てる
  const COARSE = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  // iPhone で、打った「2」が「2021年」のように別の文字に置き換わる（2026-11-24 小山さんの iPhone。キーボードを数字だけにしても起きた）。
  //  打った時に「数字・.・/・-」以外が入ってきたら、それは止めて、押したキーの数字だけ入れる（貼り付けは今まで通り）
  const DATE_OK = /^[0-9０-９.．/／\-－]*$/;
  const DBG = /[?&]datedebug=1/.test(location.search);
  function dbg(msg) {
    if (!DBG) return;
    let box = document.getElementById('diDebug');
    if (!box) { box = document.createElement('pre'); box.id = 'diDebug'; box.style.cssText = 'position:fixed;left:4px;right:4px;top:4px;max-height:40vh;overflow:auto;z-index:5000;background:rgba(15,23,42,.88);color:#e2e8f0;font-size:11px;padding:6px;border-radius:6px;white-space:pre-wrap;margin:0;pointer-events:none'; document.body.appendChild(box); }
    box.textContent = (msg + '\n' + box.textContent).slice(0, 3000);
  }
  function guardTyping(el) {
    let lastKey = '', before = '', selS = 0, selE = 0, have = false;
    el.addEventListener('keydown', (e) => { lastKey = /^[0-9.\/-]$/.test(e.key || '') ? e.key : ''; dbg(`keydown key=${JSON.stringify(e.key)} code=${e.keyCode}`); });
    el.addEventListener('beforeinput', (e) => {
      before = el.value; selS = el.selectionStart || 0; selE = el.selectionEnd || 0; have = true;
      const data = e.data != null ? e.data : (e.dataTransfer ? e.dataTransfer.getData('text/plain') : '');
      dbg(`beforeinput type=${e.inputType} data=${JSON.stringify(data)} value=${JSON.stringify(el.value)} cancelable=${e.cancelable}`);
      // 「調整中」が入っている時（2026-12-15）: 消す → 白紙に。数字を打つ → 「調整中」を消してその数字から（1文字ずつは消せなかった）
      if (/調整中/.test(el.value) && e.cancelable && (/^delete/.test(e.inputType || '') || (data && DATE_OK.test(data)))) {
        e.preventDefault(); have = false;
        const v = /^delete/.test(e.inputType || '') ? '' : data;
        VALUE.set.call(el, v); try { el.setSelectionRange(v.length, v.length); } catch (err) {} el.classList.remove('invalid'); fire(el, 'input');
        return;
      }
      if (/^insertFrom(Paste|Drop)/.test(e.inputType || '') || !data || DATE_OK.test(data)) return;
      if (e.cancelable) {
        e.preventDefault();
        if (lastKey) { const v = before.slice(0, selS) + lastKey + before.slice(selE); VALUE.set.call(el, v); try { el.setSelectionRange(selS + 1, selS + 1); } catch (err) {} fire(el, 'input'); }
        dbg('  → 止めて ' + JSON.stringify(lastKey) + ' だけ入れた');
      }
    });
    el.addEventListener('input', (e) => {
      dbg(`input type=${e.inputType || ''} data=${JSON.stringify(e.data)} value=${JSON.stringify(el.value)}`);
      // 止められない時の予備: 打った後に「年」などが入っていたら、打つ前の値＋押したキーに戻す
      if (/^insertFrom(Paste|Drop)/.test(e.inputType || '') || !e.inputType || !have) { lastKey = ''; have = false; return; }
      // 止められない時の予備: 「調整中」を消そうとした → 白紙に（数字を打った時は その数字から）
      if (/調整中/.test(before) && el.value !== before) {
        const v = /^delete/.test(e.inputType || '') ? '' : (lastKey || '');
        VALUE.set.call(el, v); try { el.setSelectionRange(v.length, v.length); } catch (err) {}
        lastKey = ''; have = false; return;
      }
      if (!DATE_OK.test(el.value.replace(/[（(][日月火水木金土][)）]/g, '').replace(/[年月日]/g, (c) => (before.indexOf(c) !== -1 ? '' : c)))) {
        const v = before.slice(0, selS) + (lastKey || '') + before.slice(selE);
        VALUE.set.call(el, v); try { el.setSelectionRange(selS + (lastKey ? 1 : 0), selS + (lastKey ? 1 : 0)); } catch (err) {}
        dbg('  → 戻して ' + JSON.stringify(v));
      }
      lastKey = ''; have = false;
    });
  }
  function noIme(el) {
    guardTyping(el);
    el.inputMode = 'decimal';
    el.setAttribute('autocomplete', 'off'); el.setAttribute('autocorrect', 'off'); el.setAttribute('autocapitalize', 'off');
    el.setAttribute('spellcheck', 'false'); el.setAttribute('enterkeyhint', 'done');
    if (COARSE && /^例 ?9\/12$/.test(el.placeholder || '')) el.placeholder = '例 12.9・1209';
  }
  // 打つ欄（.smart-date）
  function enhanceSmart(el) {
    if (el.dataset.diDone) return; el.dataset.diDone = '1';
    noIme(el);
    const tidy = () => { if (el.value.trim() === '調整中') return; const iso = parse(el.value); if (iso) VALUE.set.call(el, fmt(iso)); };
    el.addEventListener('blur', tidy);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) tidy(); });
    // 一覧のセルの中で直す欄（とても狭い）は、横に 📅 を付けない。欄の下に「📅 カレンダー」を出す（showAdj）
    if (el.readOnly || el.disabled || el.classList.contains('inline-edit')) return;
    const p = pickerFor((iso) => {
      VALUE.set.call(el, iso ? fmt(iso) : '');
      el.classList.remove('invalid');
      fire(el, 'input'); fire(el, 'change');
    }, () => parse(el.value) || '');
    // 欄と 📅 を1つの箱に入れて、横に並べる（欄の幅は今までどおり）
    const wrap = document.createElement('span'); wrap.className = 'di-wrap';
    el.parentNode.insertBefore(wrap, el); wrap.appendChild(el); wrap.appendChild(p);
    el.classList.add('di-has-pick');
  }
  // 選ぶだけの欄（type=date）: 前に打てる欄を出す。値の出し入れは今までどおり type=date の欄で
  function enhanceNative(el) {
    if (el.dataset.diDone || el.dataset.diSkip) return; el.dataset.diDone = '1';
    const tx = document.createElement('input'); tx.type = 'text'; noIme(tx);
    tx.className = 'di-text ' + String(el.className || '').replace(/\btask-due-input\b/, '').trim();
    tx.placeholder = el.getAttribute('placeholder') || '例 1/9';
    tx.title = el.title || '日付（打つか 📅 で選ぶ）'; tx.disabled = el.disabled; tx.readOnly = el.readOnly;
    if (el.getAttribute('aria-label')) tx.setAttribute('aria-label', el.getAttribute('aria-label'));
    const show = () => { VALUE.set.call(tx, el.value ? fmt(VALUE.get.call(el)) : ''); tx.classList.remove('invalid'); };
    // プログラムで値を入れた時も、打つ欄に出す
    Object.defineProperty(el, 'value', { configurable: true, get() { return VALUE.get.call(el); }, set(v) { VALUE.set.call(el, v); show(); } });
    const commit = () => {
      const raw = tx.value.trim();
      const iso = parse(raw);
      if (iso === null) { tx.classList.add('invalid'); tx.title = '日付として読めません（例: 1/9・0109・2026/1/9）'; return; }
      tx.classList.remove('invalid');
      if (iso === VALUE.get.call(el)) { show(); return; }
      VALUE.set.call(el, iso); show(); fire(el, 'input'); fire(el, 'change');
    };
    ['input', 'change'].forEach((t) => tx.addEventListener(t, (e) => e.stopPropagation()));   // 打っている途中は、元の欄の動きを起こさない
    tx.addEventListener('blur', commit);
    tx.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); commit(); } });
    el.addEventListener('change', show); el.addEventListener('input', show);
    el.classList.add('di-native'); el.tabIndex = -1;
    const box = document.createElement('span'); box.className = 'di-box';
    el.parentNode.insertBefore(box, el);
    box.appendChild(tx);
    box.appendChild(pickerFor((iso) => { if (iso !== VALUE.get.call(el)) { VALUE.set.call(el, iso); show(); fire(el, 'input'); fire(el, 'change'); } }, () => VALUE.get.call(el)));
    box.appendChild(el);
    show();
  }
  // 「調整中」（2026-12-11）: data-adj の欄（調査日・作業開始日・作業完了日）は、選んでいる間、欄の下に「調整中」を出す。
  //   押すと欄に「調整中」が入る（数字しか打てない欄なので、打たずに選ぶ）。一覧の中で直している時は、そのまま決まる
  const ADJ = '調整中';
  let ADJ_BOX = null, ADJ_EL = null, ADJ_TIMER = 0;
  const isInlineDate = (el) => el.classList.contains('inline-edit') && el.classList.contains('smart-date');
  function hideAdj() { if (ADJ_BOX) ADJ_BOX.style.display = 'none'; ADJ_EL = null; if (ADJ_TIMER) { clearInterval(ADJ_TIMER); ADJ_TIMER = 0; } }
  function showAdj(el) {
    if (el.readOnly || el.disabled) return;
    if (!ADJ_BOX) {
      ADJ_BOX = document.createElement('div'); ADJ_BOX.className = 'di-adj-pop';
      ADJ_BOX.addEventListener('pointerdown', (e) => e.preventDefault());   // 欄から離れない
      ADJ_BOX.addEventListener('mousedown', (e) => e.preventDefault());
      ADJ_BOX.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        const b = e.target.closest('button'); if (!b) return;
        const t = ADJ_EL; if (!t || !t.isConnected) { hideAdj(); return; }
        hideAdj();
        if (b.dataset.cal) {   // 📅 カレンダー（一覧の中で直す欄）: 選んだらそのまま決まる。選ばずに閉じたら、欄は開いたまま（打てる）
          openCal(t, parse(t.value) || '', (iso) => {
            if (!t.isConnected) return;
            VALUE.set.call(t, iso ? fmt(iso) : ''); t.classList.remove('invalid'); fire(t, 'input'); fire(t, 'change'); t.blur();
          });
          t.addEventListener('blur', closeCal, { once: true });   // 打って Enter・Tab で決めた時、カレンダーも閉じる
          return;
        }
        if (b.dataset.same) {   // 開始日と同日（2026-12-14）: 作業開始日と同じ日を入れる
          VALUE.set.call(t, b.dataset.same); t.classList.remove('invalid'); fire(t, 'input'); fire(t, 'change');
          if (t.classList.contains('inline-edit')) t.blur(); else t.focus();
          return;
        }
        if (b.dataset.redo) {   // 再調査・再提出・再作業（2026-12-11）: アプリに知らせる（前の回の日付を残して、新しく入れられるようにする）
          t.dispatchEvent(new CustomEvent('di-redo', { bubbles: true, detail: { label: b.dataset.redo } }));
          return;
        }
        VALUE.set.call(t, ADJ); t.classList.remove('invalid'); fire(t, 'input'); fire(t, 'change');
        if (t.classList.contains('inline-edit')) t.blur(); else t.focus();
      });
      document.body.appendChild(ADJ_BOX);
    }
    ADJ_BOX.innerHTML = (isInlineDate(el) ? '<button type="button" class="di-adj di-calbtn" data-cal="1">📅 カレンダー</button>' : '') + (el.dataset.adj ? '<button type="button" class="di-adj">🕓 調整中</button>' : '') +
      (el.dataset.redo ? `<button type="button" class="di-adj di-redo" data-redo="${el.dataset.redo}">🔁 ${el.dataset.redo}</button>` : '') +
      (sameOf(el) ? `<button type="button" class="di-adj di-same" data-same="${sameOf(el)}">📌 開始日と同日</button>` : '');
    ADJ_EL = el; ADJ_BOX.style.display = 'block';
    placeAdj();
    // 欄が消えた（一覧の中で直し終わって描き直した など）・ほかへ移ったら、すぐ消す（残ると隣の行の欄に重なる）
    if (!ADJ_TIMER) ADJ_TIMER = setInterval(() => { if (!ADJ_EL || !ADJ_EL.isConnected || document.activeElement !== ADJ_EL) hideAdj(); }, 150);
  }
  // 「開始日と同日」の日付: 一覧の中は data-sameval、編集画面は data-same の欄（作業開始日）の値。日付でない時は出さない
  function sameOf(el) {
    let v = el.dataset.sameval || '';
    if (!v && el.dataset.same) { const s = document.getElementById(el.dataset.same); v = s ? s.value : ''; }
    v = String(v || '').trim();
    return v && parse(v) ? v.replace(/"/g, '') : '';
  }
  function placeAdj() {
    if (!ADJ_BOX || !ADJ_EL) return;
    const r = ADJ_EL.getBoundingClientRect();
    if (!r.width && !r.height) { hideAdj(); return; }
    ADJ_BOX.style.left = Math.max(4, Math.min(r.left, window.innerWidth - 120)) + 'px';
    ADJ_BOX.style.top = (r.bottom + 2) + 'px';
  }
  document.addEventListener('focusin', (e) => { const t = e.target; if (t && t.matches && t.matches('input[data-adj], input[data-redo], input[data-same], input[data-sameval], input.inline-edit.smart-date')) showAdj(t); else hideAdj(); });
  document.addEventListener('focusout', (e) => { if (e.target === ADJ_EL) setTimeout(() => { if (document.activeElement !== ADJ_EL) hideAdj(); }, 0); });
  window.addEventListener('scroll', placeAdj, true);   // 画面が動いたら、欄の下に付いていく
  window.addEventListener('resize', placeAdj);
  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.matches && root.matches('input.smart-date')) enhanceSmart(root);
    if (root.matches && root.matches('input[type="date"]')) enhanceNative(root);
    root.querySelectorAll('input.smart-date').forEach(enhanceSmart);
    root.querySelectorAll('input[type="date"]').forEach(enhanceNative);
  }
  function start() {
    scan(document.body);
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) scan(n); }))).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
