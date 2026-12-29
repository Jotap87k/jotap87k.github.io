// Serviço opcional em um Worker separado do site estático.
// Configure SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET e SPOTIFY_REFRESH_TOKEN
// como segredos no servidor. Escopo necessário: user-read-currently-playing.
// Em settings.js, nowPlaying recebe a URL pública deste Worker.
let token, expires = 0, cached = null, refreshAt = 0;

async function currentTrack(env) {
  if (Date.now() < refreshAt) return cached;
  if (!token || Date.now() >= expires) {
    const credentials = btoa(env.SPOTIFY_CLIENT_ID + ':' + env.SPOTIFY_CLIENT_SECRET);
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { Authorization: 'Basic ' + credentials },
      body: new URLSearchParams({grant_type:'refresh_token', refresh_token:env.SPOTIFY_REFRESH_TOKEN})
    });
    if (!response.ok) throw Error('Spotify authentication');
    const auth = await response.json();
    token = auth.access_token;
    expires = Date.now() + (auth.expires_in - 60) * 1000;
  }
  const response = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
    headers: { Authorization: 'Bearer ' + token }
  });
  if (!response.ok) throw Error('Spotify unavailable');
  const data = response.status === 204 ? null : await response.json();
  const item = data?.item;
  cached = data?.is_playing && item?.type === 'track' ? {
    title: item.name, artist: item.artists.map(a => a.name).join(', '), url: item.external_urls.spotify
  } : null;
  refreshAt = Date.now() + 30000;
  return cached;
}

export default {
  async fetch(request, env) {
    const headers = {'Access-Control-Allow-Origin': env.SITE_ORIGIN || 'https://jotap87k.github.io'};
    if (request.method !== 'GET') return new Response(null,{status:405});
    try {
      return Response.json(await currentTrack(env),{headers});
    } catch {
      return Response.json(null,{status:503,headers});
    }
  }
};
