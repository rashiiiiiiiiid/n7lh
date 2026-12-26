// دالة Netlify: تجمع أرقامك. المفاتيح تنحط في Environment Variables، لا تكتبها هنا
const json = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(r.status); return r.json(); };

exports.handler = async () => {
  const e = process.env;
  // الأرقام اليدوية: عدلها أنت
  const s = { followers: { Kick: '269', Twitch: '4.2K', X: '95', Snapchat: null, Instagram: null, TikTok: null }, subs: null, live: null };

  const jobs = [
    // تويتش (خدمة خارجية مجانية DecAPI)
    (async () => {
      const r = await fetch('https://decapi.me/twitch/followcount/n7ih');
      const t = (await r.text()).trim();
      if (r.ok && /^\d+$/.test(t)) s.followers.Twitch = t;
    })(),
    // كيك الرسمي: المشتركين والبث المباشر
    (async () => {
      if (!e.KICK_CLIENT_ID) return;
      const k = await json('https://id.kick.com/oauth/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'client_credentials', client_id: e.KICK_CLIENT_ID, client_secret: e.KICK_CLIENT_SECRET }) });
      const c = (await json('https://api.kick.com/public/v1/channels?slug=n7lh', { headers: { Authorization: 'Bearer ' + k.access_token } })).data[0];
      s.subs = c.active_subscribers_count ?? null;
      if (c.stream?.is_live) s.live = { title: c.stream_title, viewers: c.stream.viewer_count, category: c.category?.name };
    })(),
    // تويتر (مدفوع، اختياري)
    (async () => {
      if (!e.X_BEARER_TOKEN) return;
      const x = await json('https://api.x.com/2/users/by/username/N7iH_?user.fields=public_metrics', { headers: { Authorization: 'Bearer ' + e.X_BEARER_TOKEN } });
      s.followers.X = String(x.data.public_metrics.followers_count);
    })()
  ];
  await Promise.allSettled(jobs);
  // تخزين مؤقت ساعة
  return { statusCode: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' }, body: JSON.stringify(s) };
};
