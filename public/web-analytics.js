// Manual Cloudflare Web Analytics for reviewed, public AIIO entry routes.
// The public site identifier is not an API credential.
(() => {
  const { origin, pathname, search, hash } = window.location;
  const publicPaths = new Set([
    '/', '/construction', '/construction/pilot', '/delivery', '/digest',
    '/downloads', '/evidence', '/historical-analog', '/methods', '/overview',
    '/pressure', '/project-scenario', '/research', '/scenario', '/status'
  ]);
  if (origin !== 'https://aiio.brunochikeka.com' ||
      !publicPaths.has(pathname.replace(/\/$/, '') || '/') ||
      search || hash || navigator.globalPrivacyControl === true ||
      navigator.doNotTrack === '1' || window.doNotTrack === '1' ||
      document.querySelector('script[data-cf-beacon]')) return;
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon', JSON.stringify({
    token: '4ab501027c194a8495af2ab024175231',
    spa: false
  }));
  document.body.appendChild(beacon);
})();
