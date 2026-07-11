// ═══════════════════════════════════════════════════
//  TELEGRAM VIEW BOT API
//  2 Proxies • No Folder • Flat Structure
// ═══════════════════════════════════════════════════

const fetch = require('node-fetch');
const { HttpsProxyAgent } = require('https-proxy-agent');
const { HttpProxyAgent } = require('http-proxy-agent');

// ============ PROXY 1 ============
const PROXY_1 = {
  host: "m.floxy.io",
  port: 8080,
  user: "260614000dja5f5",
  pass: "2pkwte8b1bw8",
  url: "http://260614000dja5f5:2pkwte8b1bw8@m.floxy.io:8080"
};

// ============ PROXY 2 ============
const PROXY_2 = {
  host: "m-us.floxy.io",
  port: 10000,
  user: "26062510s6ykm4p",
  pass: "9emafg7v3ho9",
  url: "http://26062510s6ykm4p:9emafg7v3ho9@m-us.floxy.io:10000"
};

const PROXIES = [PROXY_1, PROXY_2];
let currentProxy = 0;

// ============ USER AGENTS ============
const UA_LIST = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
  "Mozilla/5.0 (X11; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Edg/120.0.0.0",
];

// ============ STATS ============
const stats = {
  sent: 0,
  failed: 0,
  cookie_fail: 0,
  key_fail: 0,
  verify_fail: 0,
  proxy1_used: 0,
  proxy2_used: 0,
  last_view: "0",
  startTime: Date.now()
};

// ============ HELPERS ============
function getProxy() {
  const proxy = PROXIES[currentProxy];
  currentProxy = (currentProxy + 1) % PROXIES.length;
  return proxy;
}

function getAgent(proxyUrl) {
  try {
    return new HttpsProxyAgent(proxyUrl);
  } catch(e) {
    try {
      return new HttpProxyAgent(proxyUrl);
    } catch(e2) {
      return null;
    }
  }
}

function parseLink(link) {
  link = link.trim().replace(/\/+$/, '');
  const patterns = [
    /t\.me\/([^\/]+)\/(\d+)/,
    /t\.me\/([^\/]+)\/(\d+)\?/,
  ];
  for (const p of patterns) {
    const m = link.match(p);
    if (m) return { channel: m[1], msgid: m[2] };
  }
  return null;
}

// ============ SEND VIEW ============
async function sendView(channel, msgid) {
  const proxy = getProxy();
  const agent = getAgent(proxy.url);
  const ua = UA_LIST[Math.floor(Math.random() * UA_LIST.length)];

  if (proxy === PROXY_1) stats.proxy1_used++;
  else stats.proxy2_used++;

  if (!agent) {
    stats.failed++;
    stats.verify_fail++;
    return { success: false, stage: "agent", proxy: proxy.host };
  }

  // STEP 1: Cookie
  let cookie = null;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(`https://t.me/${channel}/${msgid}`, {
        agent,
        timeout: 15000,
        headers: {
          "User-Agent": ua,
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
          "Connection": "keep-alive",
          "Upgrade-Insecure-Requests": "1",
        }
      });
      const raw = r.headers.get("set-cookie") || "";
      if (raw) { cookie = raw.split(";")[0]; break; }
    } catch(e) {}
  }

  if (!cookie) {
    stats.failed++;
    stats.cookie_fail++;
    return { success: false, stage: "cookie", proxy: proxy.host };
  }

  // STEP 2: Key
  let key = null;
  let nowView = "?";
  const embedHeaders = {
    "Accept": "*/*",
    "Accept-Encoding": "gzip, deflate, br",
    "Accept-Language": "en-US,en;q=0.9",
    "Connection": "keep-alive",
    "Content-Type": "application/x-www-form-urlencoded",
    "Cookie": cookie,
    "Host": "t.me",
    "Referer": `https://t.me/${channel}/${msgid}?embed=1`,
    "User-Agent": ua,
    "Origin": "https://t.me",
    "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Site": "same-origin",
  };

  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(`https://t.me/${channel}/${msgid}?embed=1`, {
        method: "POST",
        agent,
        timeout: 15000,
        headers: embedHeaders,
        body: "_rl=1"
      });
      const body = await r.text();
      const km = body.match(/data-view="([^"]+)"/);
      if (km) key = km[1];
      const vm = body.match(/<span class="tgme_widget_message_views">([^<]+)<\/span>/);
      if (vm) {
        nowView = vm[1].trim();
        if (nowView.includes("K")) nowView = nowView.replace("K", "00").replace(".", "");
        else if (nowView.includes("M")) nowView = nowView.replace("M", "000000").replace(".", "");
      }
      if (key) break;
    } catch(e) {}
  }

  if (!key) {
    stats.failed++;
    stats.key_fail++;
    return { success: false, stage: "key", proxy: proxy.host };
  }

  // STEP 3: Verify
  const verifyHeaders = {
    ...embedHeaders,
    "X-Requested-With": "XMLHttpRequest",
    "Accept": "*/*"
  };

  for (let i = 0; i < 2; i++) {
    try {
      await fetch(`https://t.me/v/?views=${key}`, {
        agent,
        timeout: 15000,
        headers: verifyHeaders
      });
      stats.sent++;
      stats.last_view = nowView;
      return { success: true, stage: "verify", views: nowView, proxy: proxy.host };
    } catch(e) {}
  }

  stats.failed++;
  stats.verify_fail++;
  return { success: false, stage: "verify", proxy: proxy.host };
}

// ============ MAIN HANDLER ============
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const startTime = Date.now();

  try {
    // Build a safe URL. Fall back to a placeholder host so parsing never throws.
    const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
    const host = req.headers.host || 'localhost';
    const url = new URL(req.url || '/', `${proto}://${host}`);
    const params = url.searchParams;

    // Normalize the pathname (strip a leading /api and trailing slashes).
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    const isRoot = pathname === '' || pathname === '/' || pathname === '/api';

    // Root info (only when no action params are supplied)
    const hasAction =
      params.has('view') ||
      params.get('stats') === '1' ||
      params.get('test') === '1' ||
      params.get('reset') === '1';

    if (isRoot && !hasAction) {
      return res.status(200).json({
        api: "Telegram View Bot v2.0",
        endpoints: {
          send_view: "/api/?view=https://t.me/channel/123",
          send_bulk: "/api/?view=https://t.me/channel/123&count=5",
          stats: "/api/?stats=1",
          test_proxy: "/api/?test=1",
          reset: "/api/?reset=1"
        },
        proxies: {
          proxy1: `${PROXY_1.host}:${PROXY_1.port}`,
          proxy2: `${PROXY_2.host}:${PROXY_2.port}`
        },
        status: "online"
      });
    }

    // Test proxy
    if (params.get('test') === '1') {
      const results = [];
      for (const proxy of PROXIES) {
        try {
          const agent = getAgent(proxy.url);
          const r = await fetch('https://api.ipify.org?format=json', {
            agent, timeout: 10000,
            headers: { "User-Agent": "Mozilla/5.0" }
          });
          const data = await r.json();
          results.push({ proxy: `${proxy.host}:${proxy.port}`, status: "connected", ip: data.ip });
        } catch(e) {
          results.push({ proxy: `${proxy.host}:${proxy.port}`, status: "failed", error: e.message });
        }
      }
      return res.status(200).json({ test: "proxy_check", results });
    }

    // Stats
    if (params.get('stats') === '1') {
      const elapsed = (Date.now() - stats.startTime) / 1000;
      const rate = elapsed > 0 ? (stats.sent / elapsed) : 0;
      const total = stats.sent + stats.failed;
      return res.status(200).json({
        stats: {
          sent: stats.sent,
          failed: stats.failed,
          total,
          cookie_fail: stats.cookie_fail,
          key_fail: stats.key_fail,
          verify_fail: stats.verify_fail,
          proxy1_used: stats.proxy1_used,
          proxy2_used: stats.proxy2_used,
          last_view: stats.last_view,
          rate: parseFloat(rate.toFixed(2)),
          uptime: Math.floor(elapsed) + "s",
          success_rate: total > 0 ? parseFloat(((stats.sent / total) * 100).toFixed(1)) : 0
        },
        proxies: {
          proxy1: { host: PROXY_1.host, used: stats.proxy1_used },
          proxy2: { host: PROXY_2.host, used: stats.proxy2_used }
        }
      });
    }

    // Reset
    if (params.get('reset') === '1') {
      stats.sent = 0;
      stats.failed = 0;
      stats.cookie_fail = 0;
      stats.key_fail = 0;
      stats.verify_fail = 0;
      stats.proxy1_used = 0;
      stats.proxy2_used = 0;
      stats.last_view = "0";
      stats.startTime = Date.now();
      return res.status(200).json({ status: "reset", message: "All stats cleared" });
    }

    // Send view
    const viewLink = params.get('view');
    if (!viewLink) {
      return res.status(400).json({
        error: "Missing 'view' parameter",
        usage: "/api/?view=https://t.me/channel/123"
      });
    }

    const parsed = parseLink(viewLink);
    if (!parsed) {
      return res.status(400).json({
        error: "Invalid link format",
        expected: "https://t.me/channel/postid",
        received: viewLink
      });
    }

    const { channel, msgid } = parsed;
    const requestedCount = parseInt(params.get('count'), 10);
    const count = Math.min(Math.max(Number.isNaN(requestedCount) ? 1 : requestedCount, 1), 10);
    const results = [];

    for (let i = 0; i < count; i++) {
      const result = await sendView(channel, msgid);
      results.push({ attempt: i + 1, ...result });
    }

    return res.status(200).json({
      target: { channel, msgid, link: viewLink },
      requested: Number.isNaN(requestedCount) ? 1 : requestedCount,
      processed: count,
      results,
      summary: {
        success: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
        current_views: stats.last_view
      },
      response_time: (Date.now() - startTime) + "ms"
    });

  } catch (error) {
    return res.status(500).json({
      error: "Internal server error",
      message: error.message
    });
  }
};
