import { getDb } from './_firebase.js';

/**
 * Endpoint serverless para:
 * 1. Servir a imagem PNG de um slide (GET /api/instagram-publish?mediaId=xxx) para a Meta Graph API baixar
 * 2. Descobrir automaticamente o Instagram Business Account ID a partir do Token da Meta (POST action=verify)
 * 3. Publicar Post Único ou Carrossel diretamente no @simplepsi.app via Meta Graph API (POST action=publish)
 */
export default async function handler(req: any, res: any) {
  const { db } = getDb();

  // 1. GET: Servir binário PNG temporário para os servidores da Meta Graph API
  if (req.method === 'GET') {
    const mediaId = req.query?.mediaId;
    if (!mediaId) {
      return res.status(400).send('Missing mediaId');
    }

    try {
      let data: any = null;
      if (typeof db.collection === 'function') {
        const snap = await db.collection('instagram_media_cache').doc(String(mediaId)).get();
        if (snap.exists) data = snap.data();
      }

      if (!data || !data.base64) {
        return res.status(404).send('Media not found');
      }

      const cleanBase64 = data.base64.replace(/^data:image\/\w+;base64,/, '');
      const imgBuffer = Buffer.from(cleanBase64, 'base64');

      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).send(imgBuffer);
    } catch (err: any) {
      return res.status(500).send('Error reading media: ' + err.message);
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

const DEFAULT_IG_TOKEN = 'IGAAZAZCcZB3PBLZABZAGE3NHhoOElvY0JLY2NlUVIyc0JaZAUVzWEp1TkotemhfXzl2NGdsZAFExTVdXdGlMTjRMSnhKVGtOZATlwNTVBd0Nid2F2Qi10X0NrUXVQNDZAaYkM2SE1zTE9fcklhYWhyWlpqdkJwcHdhMl9lcUNyMV9wSFhzSQZDZD';
const DEFAULT_IG_USER_ID = '17841448234409857';

  try {
    const { action, accessToken, igUserId, caption, imagesBase64, hostOrigin } = req.body || {};
    const token = (accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || DEFAULT_IG_TOKEN).trim();
    const isIgToken = token.startsWith('IG');
    const targetIgId = isIgToken ? 'me' : (igUserId || process.env.INSTAGRAM_ACCOUNT_ID || DEFAULT_IG_USER_ID).trim();
    // Tokens gerados pela "API do Instagram com Login do Instagram" começam com IG... e usam graph.instagram.com
    // Tokens do Business Suite / Facebook Login começam com EAA... e usam graph.facebook.com
    const graphBase = token.startsWith('IG')
      ? 'https://graph.instagram.com/v21.0'
      : 'https://graph.facebook.com/v21.0';

    if (!token) {
      return res.status(400).json({ error: 'Token de acesso da Meta não informado.' });
    }

    // ACTION: VERIFY & AUTO-DISCOVER IG ACCOUNT ID
    if (action === 'verify') {
      const meUrl = token.startsWith('IG')
        ? `${graphBase}/me?fields=id,user_id,username,name&access_token=${encodeURIComponent(token)}`
        : `${graphBase}/${targetIgId}?fields=id,username,name&access_token=${encodeURIComponent(token)}`;
      const igRes = await fetch(meUrl);
      const igData = await igRes.json();

      if (igData?.error) {
        return res.status(400).json({
          valid: false,
          error: igData.error.message
        });
      }

      return res.status(200).json({
        valid: true,
        igUserId: igData.user_id || igData.id || targetIgId,
        igUsername: igData.username || 'simplepsi.app'
      });
    }

    // ACTION: PUBLISH POST (SINGLE OR CAROUSEL)
    if (action === 'publish') {
      if (!targetIgId) {
        return res.status(400).json({
          error: 'ID da Conta do Instagram (IG User ID) não encontrado.'
        });
      }

      if (!Array.isArray(imagesBase64) || imagesBase64.length === 0) {
        return res.status(400).json({ error: 'Nenhuma imagem enviada para publicação.' });
      }

      const imageUrls: string[] = [];

      // Faz upload de cada slide PNG 1080x1350 no servidor (Node.js sem bloqueio de CORS) para gerar URL HTTPS pública para a Meta Graph API
      for (let i = 0; i < imagesBase64.length; i++) {
        const mediaId = `ig_${Date.now()}_${i}`;
        const cleanBase64 = imagesBase64[i].replace(/^data:image\/\w+;base64,/, '');
        const imgBuffer = Buffer.from(cleanBase64, 'base64');

        let publicUrl = '';

        // 1. Upload via litterbox.catbox.moe API direto do servidor Node em formato JPEG (entrega HTTP 200 OK com Content-Type: image/jpeg sem redirect HTML)
        try {
          const form = new FormData();
          form.append('reqtype', 'fileupload');
          form.append('time', '24h');
          const blob = new Blob([imgBuffer], { type: 'image/jpeg' });
          form.append('fileToUpload', blob, `${mediaId}.jpg`);
          const upRes = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', {
            method: 'POST',
            body: form
          });
          const upText = (await upRes.text()).trim();
          if (upText.startsWith('https://')) {
            publicUrl = upText;
          }
        } catch (e: any) {
          console.warn('Fallback image upload warning:', e.message);
        }

        // 2. Fallback para cache no Firestore servido pelo próprio /api/instagram-publish
        if (!publicUrl) {
          if (typeof db.collection === 'function') {
            await db.collection('instagram_media_cache').doc(mediaId).set({
              base64: imagesBase64[i],
              createdAt: new Date().toISOString()
            });
          }
          const origin =
            hostOrigin && !hostOrigin.includes('localhost') && !hostOrigin.includes('127.0.0.1')
              ? hostOrigin
              : 'https://simplifica-psi.vercel.app';
          publicUrl = `${origin}/api/instagram-publish?mediaId=${mediaId}`;
        }

        imageUrls.push(publicUrl);
      }

      // Caso 1: Card Único (1 imagem)
      if (imageUrls.length === 1) {
        const createRes = await fetch(`${graphBase}/${targetIgId}/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_url: imageUrls[0],
            caption: caption || '',
            access_token: token
          })
        });
        const createData = await createRes.json();
        if (!createRes.ok || !createData.id) {
          throw new Error(createData?.error?.message || 'Falha ao criar container de mídia na Meta.');
        }

        await new Promise(r => setTimeout(r, 3000));

        const publishRes = await fetch(`${graphBase}/${targetIgId}/media_publish`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            creation_id: createData.id,
            access_token: token
          })
        });
        const publishData = await publishRes.json();
        if (!publishRes.ok || !publishData.id) {
          throw new Error(publishData?.error?.message || 'Falha ao publicar mídia no Instagram.');
        }

        return res.status(200).json({
          success: true,
          instagramPostId: publishData.id
        });
      }

      // Caso 2: Carrossel (2+ imagens)
      const childIds: string[] = [];
      for (const imgUrl of imageUrls) {
        const itemRes = await fetch(`${graphBase}/${targetIgId}/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_url: imgUrl,
            is_carousel_item: true,
            access_token: token
          })
        });
        const itemData = await itemRes.json();
        if (!itemRes.ok || !itemData.id) {
          throw new Error(itemData?.error?.message || 'Falha ao criar item do carrossel na Meta.');
        }
        childIds.push(itemData.id);
      }

      await new Promise(r => setTimeout(r, 2500));

      const carouselRes = await fetch(`${graphBase}/${targetIgId}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          media_type: 'CAROUSEL',
          children: childIds.join(','),
          caption: caption || '',
          access_token: token
        })
      });
      const carouselData = await carouselRes.json();
      if (!carouselRes.ok || !carouselData.id) {
        throw new Error(carouselData?.error?.message || 'Falha ao montar container do carrossel.');
      }

      await new Promise(r => setTimeout(r, 3000));

      const publishRes = await fetch(`${graphBase}/${targetIgId}/media_publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creation_id: carouselData.id,
          access_token: token
        })
      });
      const publishData = await publishRes.json();
      if (!publishRes.ok || !publishData.id) {
        throw new Error(publishData?.error?.message || 'Falha ao publicar carrossel no Instagram.');
      }

      return res.status(200).json({
        success: true,
        instagramPostId: publishData.id
      });
    }

    return res.status(400).json({ error: 'Ação inválida.' });
  } catch (err: any) {
    console.error('[Instagram API Error]:', err);
    return res.status(500).json({ error: err.message || 'Erro interno ao comunicar com a Meta.' });
  }
}
