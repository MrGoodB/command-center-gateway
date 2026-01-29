const http = require('http');
const httpProxy = require('http-proxy');

const proxy = httpProxy.createProxyServer({});

const routes = {
  '/ai-news': 'http://localhost:3000',
  '/email': 'http://localhost:3001',
};

// Landing page HTML
const landingPage = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>🐾 Command Center</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      min-height: 100vh;
      background: linear-gradient(135deg, #1e1b4b 0%, #581c87 50%, #1e1b4b 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      padding: 20px;
    }
    .container { max-width: 800px; width: 100%; }
    h1 { color: white; font-size: 3rem; text-align: center; margin-bottom: 0.5rem; }
    .subtitle { color: #c4b5fd; text-align: center; font-size: 1.25rem; margin-bottom: 3rem; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; }
    .card {
      background: rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 1rem;
      padding: 2rem;
      text-decoration: none;
      transition: all 0.2s;
    }
    .card:hover {
      transform: translateY(-4px);
      border-color: #a855f7;
      background: rgba(255,255,255,0.15);
    }
    .card-icon { font-size: 3.5rem; margin-bottom: 1rem; }
    .card-title { color: white; font-size: 1.5rem; font-weight: bold; margin-bottom: 0.5rem; }
    .card-desc { color: #c4b5fd; line-height: 1.5; margin-bottom: 1rem; }
    .tags { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .tag {
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.875rem;
    }
    .tag-purple { background: rgba(168,85,247,0.3); color: #e9d5ff; }
    .tag-blue { background: rgba(59,130,246,0.3); color: #bfdbfe; }
    .tag-green { background: rgba(16,185,129,0.3); color: #a7f3d0; }
    .tag-red { background: rgba(239,68,68,0.3); color: #fecaca; }
    .footer { text-align: center; color: rgba(196,181,253,0.5); margin-top: 3rem; font-size: 0.875rem; }
    kbd { background: rgba(255,255,255,0.1); padding: 0.125rem 0.5rem; border-radius: 0.25rem; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🐾 Command Center</h1>
    <p class="subtitle">Your unified dashboard for AI news & email</p>
    
    <div class="cards">
      <a href="/ai-news" class="card">
        <div class="card-icon">🗞️</div>
        <div class="card-title">AI News</div>
        <p class="card-desc">Real-time AI news from Hacker News, Reddit, ArXiv & more. Prioritizes Claude, Agents & Productivity.</p>
        <div class="tags">
          <span class="tag tag-purple">🔥 Hot Articles</span>
          <span class="tag tag-blue">📚 Bookmarks</span>
          <span class="tag tag-green">☁️ Trending</span>
        </div>
      </a>
      
      <a href="/email" class="card">
        <div class="card-icon">📧</div>
        <div class="card-title">Email Command Center</div>
        <p class="card-desc">Unified inbox for all your Gmail accounts. Smart prioritization & quick actions.</p>
        <div class="tags">
          <span class="tag tag-red">7 accounts</span>
          <span class="tag tag-green">Real-time sync</span>
        </div>
      </a>
    </div>
    
    <p class="footer">Built with 💜 by Klawd</p>
  </div>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const url = req.url || '/';
  
  // Find matching route
  for (const [path, target] of Object.entries(routes)) {
    if (url.startsWith(path)) {
      // Keep the URL as-is since apps use basePath
      proxy.web(req, res, { target }, (err) => {
        console.error('Proxy error:', err.message);
        res.writeHead(502);
        res.end('Service unavailable');
      });
      return;
    }
  }
  
  // Landing page for root
  if (url === '/' || url === '') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(landingPage);
    return;
  }
  
  // 404 for unknown routes
  res.writeHead(404);
  res.end('Not found');
});

// Handle WebSocket upgrades for HMR
server.on('upgrade', (req, socket, head) => {
  const url = req.url || '/';
  for (const [path, target] of Object.entries(routes)) {
    if (url.startsWith(path)) {
      proxy.ws(req, socket, head, { target });
      return;
    }
  }
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log('🐾 Command Center Gateway running on http://localhost:' + PORT);
  console.log('Routes:');
  console.log('  / → Landing page');
  console.log('  /ai-news → http://localhost:3000');
  console.log('  /email → http://localhost:3001');
});
