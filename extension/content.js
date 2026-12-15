(() => {
  const MARK = 'data-tcl-done';
  const BTN_LABEL = '複製乾淨連結';

  // 各語系的「分享」字樣，用 substring 比對，所以 Instagram 的「分享貼文 / Share Post」也會中
  const SHARE_WORDS = [
    '分享', 'Share', 'シェア', '공유', 'Compartir', 'Partager', 'Teilen', 'Condividi',
    'Compartilhar', 'Поделиться', 'Delen', 'Udostępnij', 'Paylaş', 'Bagikan',
    'Chia sẻ', 'แชร์', 'مشاركة', 'Dela', 'Del', 'Jaa',
  ];

  // Threads 的 svg 用 title 屬性/<title> 標記，Instagram 用 aria-label
  const SHARE_SELECTOR = SHARE_WORDS
    .flatMap((w) => [`svg[title*="${w}" i]`, `svg[aria-label*="${w}" i]`])
    .join(',');

  const icon = (size, paths, width) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" ` +
    `stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  const LINK_PATHS =
    '<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/>' +
    '<path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/>';
  const OK_PATHS = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';

  // ---------------------------------------------------------------- Threads

  // 只保留 /@user/post/ID，丟掉 query、hash 與多餘路徑
  function cleanThreadsUrl(href) {
    const u = new URL(href, location.origin);
    const m = u.pathname.match(/^\/(@[^/]+)\/post\/([^/?#]+)/);
    return m ? `${u.origin}/${m[1]}/post/${m[2]}` : `${u.origin}${u.pathname}`;
  }

  // 從按鈕往上找最近、含有貼文時間連結的容器
  function findThreadsPostUrl(fromEl) {
    let node = fromEl;
    while (node && node !== document.body) {
      const a = node.querySelector('a[href*="/post/"] time')?.closest('a');
      if (a) return cleanThreadsUrl(a.getAttribute('href'));
      node = node.parentElement;
    }
    if (/\/post\//.test(location.pathname)) return cleanThreadsUrl(location.href);
    return null;
  }

  // -------------------------------------------------------------- Instagram

  const IG_MEDIA_LINKS =
    'a[href*="/p/"], a[href*="/reel/"], a[href*="/reels/"], a[href*="/tv/"]';
  // /reels/audio/… 之類的子頁面不是貼文
  const IG_NOT_A_POST = new Set(['audio', 'explore', 'tagged', 'liked_by', 'comments', 'c']);

  // /username/p/CODE/?igsh=… → /p/CODE/；/reels/CODE/ → /reel/CODE/
  function instagramPostUrl(href) {
    let u;
    try {
      u = new URL(href, location.origin);
    } catch {
      return null;
    }
    const m = u.pathname.match(/^\/(?:[^/]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
    if (!m || IG_NOT_A_POST.has(m[2])) return null;
    const kind = m[1] === 'reels' ? 'reel' : m[1];
    return `${u.origin}/${kind}/${m[2]}/`;
  }

  // 貼文連結之外（個人檔案、限時動態…）就只去掉 query 與 hash
  function cleanInstagramUrl(href) {
    const u = new URL(href, location.origin);
    return instagramPostUrl(href) || `${u.origin}${u.pathname}`;
  }

  function findInstagramPostUrl(fromEl) {
    let node = fromEl;
    while (node && node !== document.body) {
      const links = [...node.querySelectorAll(IG_MEDIA_LINKS)];
      // 貼文時間那顆連結最可靠，其次才是容器裡任何一個貼文連結
      const ordered = [...links.filter((a) => a.querySelector('time')), ...links];
      for (const a of ordered) {
        const url = instagramPostUrl(a.getAttribute('href'));
        if (url) return url;
      }
      node = node.parentElement;
    }
    return instagramPostUrl(location.href);
  }

  // 按讚數等文字放在 span，複製外殼時要清掉
  const stripSpans = (wrap) => wrap.querySelectorAll('span').forEach((el) => el.remove());

  const hasIcon = (el) => el.matches('svg') || !!el.querySelector('svg');

  // reels 的每個動作連同次數自成一組（整組只有一顆 icon），動態牆則是整列 icon 與數字平鋪。
  // 前者要整組複製、插在整組後面；後者只複製分享鈕本身。
  const soloGroup = (row) => row.querySelectorAll('svg').length === 1;

  // 不管數字包在 span 還是 div 裡：沒有 icon 又有文字的容器就整個拿掉，
  // 連它的 padding / margin 一起消失，只留下 icon
  function stripCounts(wrap) {
    const svg = wrap.querySelector('svg');
    if (!svg) return;
    wrap.querySelectorAll('*').forEach((el) => {
      if (!el.contains(svg) && !svg.contains(el) && el.textContent.trim()) el.remove();
    });
    // 漏網的純文字節點（直接貼在 icon 旁邊的那種）
    const walker = document.createTreeWalker(wrap, NodeFilter.SHOW_TEXT);
    const dead = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeValue.trim() && !svg.contains(n)) dead.push(n);
    }
    dead.forEach((n) => n.remove());
  }

  // ------------------------------------------------------------------ sites

  const SITES = [
    {
      name: 'threads',
      match: /(^|\.)threads\.(com|net)$/,
      iconSize: 18,
      strokeWidth: 2,
      // 跟原生 icon 用同一個色票變數，深色模式也會跟著變
      iconColor: 'var(--barcelona-charcoal-icon, #424242)',
      strip: stripSpans,
      // 複製該列最後一顆按鈕（儲存）的外殼
      pickTemplate: (cell, row) => row.lastElementChild,
      insert: (cell, row, node) => row.appendChild(node),
      findPostUrl: findThreadsPostUrl,
    },
    {
      name: 'instagram',
      match: /(^|\.)instagram\.com$/,
      iconSize: 24,
      // 跟原生 icon 同樣粗細
      strokeWidth: 2,
      // Instagram 的 icon 顏色是繼承來的，跟著走就會對
      iconColor: '',
      // 分享鈕那一格帶著分享次數，複製過來要清掉
      strip: stripCounts,
      // reels：複製整組（次數會被 strip 掉），才有跟其他動作一樣的間距
      // 動態牆：分享鈕自己就是最合適的外殼
      pickTemplate: (cell, row) => (soloGroup(row) ? row : cell),
      insert: (cell, row, node) => {
        let anchor = soloGroup(row) ? row : cell;
        // 次數常常是後面獨立的節點，而且本身也是 role="button"（點了看誰分享），
        // 所以用「有沒有 icon」判斷，跳過去才不會卡在 icon 跟它的數字中間
        while (anchor.nextElementSibling && !hasIcon(anchor.nextElementSibling) &&
               anchor.nextElementSibling.textContent.trim()) {
          anchor = anchor.nextElementSibling;
        }
        anchor.after(node);
      },
      findPostUrl: findInstagramPostUrl,
    },
  ];

  const site = SITES.find((s) => s.match.test(location.hostname));
  if (!site) return;

  // ----------------------------------------------------------------- shared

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

  // 從按鈕往上找「這一格」：還是只包著這一顆按鈕的最外層，它的 parent 就是按鈕列
  function findCell(btn) {
    let cell = btn;
    while (cell.parentElement && cell.parentElement !== document.body) {
      if (cell.parentElement.querySelectorAll('[role="button"]').length > 1) break;
      cell = cell.parentElement;
    }
    return cell;
  }

  // 複製原生按鈕的外殼，換上自己的 icon，外觀與 hover 都跟原生一致
  function makeButton(template) {
    const wrap = template.cloneNode(true);
    wrap.removeAttribute(MARK); // 整組複製時會把掃描標記也帶過來
    site.strip(wrap);
    const btn = wrap.matches('[role="button"]') ? wrap : wrap.querySelector('[role="button"]');
    const svgHost = wrap.querySelector('svg')?.parentElement;
    if (!btn || !svgHost) return null;

    btn.removeAttribute('aria-expanded');
    btn.removeAttribute('aria-haspopup');
    btn.setAttribute('aria-label', BTN_LABEL);
    btn.title = BTN_LABEL;

    const setIcon = (paths) => {
      svgHost.querySelector('svg')?.remove();
      svgHost.insertAdjacentHTML('afterbegin', icon(site.iconSize, paths, site.strokeWidth));
      if (site.iconColor) svgHost.querySelector('svg').style.color = site.iconColor;
    };
    setIcon(LINK_PATHS);

    const run = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const url = site.findPostUrl(btn);
      if (!url) return toast('找不到這則貼文的連結');
      const ok = await copy(url);
      toast(ok ? '已複製乾淨連結' : '複製失敗');
      if (ok) {
        setIcon(OK_PATHS);
        setTimeout(() => setIcon(LINK_PATHS), 1500);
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
    document.querySelectorAll(SHARE_SELECTOR).forEach((svg) => {
      const btn = svg.closest('[role="button"]');
      if (!btn || btn.closest('[data-tcl-btn]')) return;
      const cell = findCell(btn);
      const row = cell.parentElement;
      if (!row || row.hasAttribute(MARK)) return;
      row.setAttribute(MARK, '1');
      const template = site.pickTemplate(cell, row);
      const node = template && makeButton(template);
      if (node) site.insert(cell, row, node);
    });
  }

  let timer;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(scan, 150);
  }).observe(document.body, { childList: true, subtree: true });
  scan();
})();
