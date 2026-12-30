export default {
  async fetch(request, env, ctx) {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }
    try {
      const update = await request.json();
      const chat = update?.message?.chat || update?.channel_post?.chat;
      const incomingChatId = chat?.id !== undefined ? String(chat.id) : '';
      const expectedChatId = env.TELEGRAM_CHAT_ID !== undefined ? String(env.TELEGRAM_CHAT_ID) : '';

      if (incomingChatId && expectedChatId && incomingChatId === expectedChatId) {
        const ghUrl = 'https://api.github.com/repos/mhjyny44-cmyk/youtube-auto-v2/actions/workflows/auto-video.yml/dispatches';
        await fetch(ghUrl, {
          method: 'POST',
          headers: {
            'Accept': 'application/vnd.github+json',
            'Authorization': `Bearer ${env.GH_PAT}`,
            'User-Agent': 'Cloudflare-Worker-Telegram-Webhook',
          },
          body: JSON.stringify({ ref: 'main' }),
        });
      }
      return new Response('OK', { status: 200 });
    } catch (err) {
      return new Response('OK', { status: 200 });
    }
  },
};
