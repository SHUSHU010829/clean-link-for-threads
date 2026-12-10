(() => {
  const MARK = 'data-tcl-done';
  const SHARE_LABELS = ['分享', 'Share', 'シェア', '공유', 'Compartir', 'Partager', 'Teilen', 'Condividi', 'Compartilhar'];

  const ICON_LINK = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>`;
  const ICON_OK = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

  // Threads 的 svg 用 title 屬性/<title> 標記，不是 aria-label
  const labelSel = (labels) =>
    labels.flatMap((l) => [`svg[title="${l}"]`, `svg[aria-label="${l}"]`]).join(',');

  // 只保留 /@user/post/ID，丟掉 query、hash 與多餘路徑
  function cleanUrl(href) {
    const u = new URL(href, location.origin);
    const m = u.pathname.match(/^\/(@[^/]+)\/post\/([^/?#]+)/);
    return m ? `${u.origin}/${m[1]}/post/${m[2]}` : `${u.origin}${u.pathname}`;
  }

  // 從按鈕往上找最近、含有貼文時間連結的容器
  function findPostUrl(fromEl) {
    let node = fromEl;
    while (node && node !== document.body) {
      const a = node.querySelector('a[href*="/post/"] time')?.closest('a');
      if (a) return cleanUrl(a.getAttribute('href'));
      node = node.parentElement;
    }
    if (/\/post\//.test(location.pathname)) return cleanUrl(location.href);
    return null;
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText =
      'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);z-index:2147483647;' +
      'background:rgba(0,0,0,.85);color:#fff;padding:8px 14px;border-radius:999px;font-size:14px;' +
      'pointer-events:none;transition:opacity .3s';
    document.body.appendChild(t);
    setTimeout(() => (t.style.opacity = '0'), 1400);
    setTimeout(() => t.remove(), 1800);
  }

  // 複製該列最後一顆按鈕（儲存）的外殼，換上自己的 icon，外觀與 hover 都跟原生一致
  function makeButton(template) {
    const wrap = template.cloneNode(true);
    wrap.querySelectorAll('span').forEach((el) => el.remove());
    const btn = wrap.querySelector('[role="button"]');
    btn.removeAttribute('aria-expanded');
    btn.removeAttribute('aria-haspopup');
    btn.setAttribute('aria-label', '複製乾淨連結');
    btn.title = '複製乾淨連結';
    const svgHost = wrap.querySelector('svg').parentElement;
    const setIcon = (html) => {
      svgHost.querySelector('svg')?.remove();
      svgHost.insertAdjacentHTML('afterbegin', html);
      // 跟原生 icon 用同一個色票變數，深色模式也會跟著變
      svgHost.querySelector('svg').style.color = 'var(--barcelona-charcoal-icon, #424242)';
    };
    setIcon(ICON_LINK);

    const run = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const url = findPostUrl(btn);
      if (!url) return toast('找不到這則貼文的連結');
      const ok = await copy(url);
      toast(ok ? '已複製乾淨連結' : '複製失敗');
      if (ok) {
        setIcon(ICON_OK);
        setTimeout(() => setIcon(ICON_LINK), 1500);
      }
    };
    btn.addEventListener('click', run);
    btn.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && run(e));
    ['mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach((t) =>
      btn.addEventListener(t, (e) => e.stopPropagation())
    );
    wrap.setAttribute('data-tcl-btn', '1');
    return wrap;
  }

  function scan() {
    document.querySelectorAll(labelSel(SHARE_LABELS)).forEach((svg) => {
      // svg → role=button → 外層 wrap → 按鈕列 row
      const wrap = svg.closest('[role="button"]')?.parentElement;
      const row = wrap?.parentElement;
      if (!row || row.hasAttribute(MARK)) return;
      row.setAttribute(MARK, '1');
      const template = row.lastElementChild;
      row.appendChild(makeButton(template));
    });
  }

  let timer;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(scan, 150);
  }).observe(document.body, { childList: true, subtree: true });
  scan();
})();
