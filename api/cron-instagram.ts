import { getDb } from './_firebase.js';
import { GoogleGenAI } from '@google/genai';

const DEFAULT_IG_TOKEN =
  'IGAAZAZCcZB3PBLZABZAGE3NHhoOElvY0JLY2NlUVIyc0JaZAUVzWEp1TkotemhfXzl2NGdsZAFExTVdXdGlMTjRMSnhKVGtOZATlwNTVBd0Nid2F2Qi10X0NrUXVQNDZAaYkM2SE1zTE9fcklhYWhyWlpqdkJwcHdhMl9lcUNyMV9wSFhzSQZDZD';
const DEFAULT_IG_USER_ID = '17841448234409857';

const ROTATING_THEMES = [
  {
    category: 'clinical_tip',
    format: 'carousel',
    themeStyle: 'cream_editorial',
    layoutVariant: 'deck_card_preview',
    prompt:
      'Foque em UMA única dificuldade clínica específica na sessão (ex: paciente que racionaliza tudo, autocrítica rígida ou esquiva experiencial) e apresente APENAS 1 carta específica do Baralho Terapêutico da SimplePsi (ex: Carta #14 Flecha Descendente TCC, Carta #08 Desfusão Cognitiva ACT, ou Carta #21 Mente Sábia DBT). Mostre a pergunta literal da carta em "deckCardQuestion" e como usar ela no Planejamento de Sessão da SimplePsi.'
  },
  {
    category: 'feature',
    format: 'single',
    themeStyle: 'espresso_dark',
    layoutVariant: 'ui_app_screenshot',
    prompt:
      'Foque na dor de terminar o dia com 6 prontuários atrasados. Mostre um print/mockup visual da tela de Síntese de Prontuário + Extensão do Google Meet da SimplePsi: 3 tópicos anotados virando evolução técnica no padrão CFP em 15 segundos.'
  },
  {
    category: 'tax_2027',
    format: 'carousel',
    themeStyle: 'espresso_dark',
    layoutVariant: 'tax_comparison_widget',
    prompt:
      'Foque na dúvida real sobre abrir CNPJ ou continuar no CPF (Receita Saúde / Carnê-Leão). Mostre um comparativo numérico claro (Até 27,5% no CPF mal deduzido vs ~6% no Simples Nacional com Fator R) e como a Bússola Tributária 2027 da SimplePsi calcula isso automaticamente com os dados da agenda.'
  },
  {
    category: 'pain_point',
    format: 'single',
    themeStyle: 'cream_editorial',
    layoutVariant: 'ui_app_screenshot',
    prompt:
      'Foque no desconforto de cobrar paciente inadimplente ou lidar com faltas em cima da hora. Mostre como os Lembretes Automáticos de Confirmação no WhatsApp (D-1 e D-0) da SimplePsi tiram esse peso do psicólogo sem desgastar o vínculo terapêutico.'
  },
  {
    category: 'feature',
    format: 'single',
    themeStyle: 'sage_organic',
    layoutVariant: 'pricing_value_card',
    prompt:
      'Post transparente de proposta de valor e custo-benefício: mostre quanto valem 10 horas livres de burocracia no mês do psicólogo e compare com o investimento acessível da SimplePsi (Planos a partir de R$ 49,90/mês — menos que meia sessão clínica, com Prontuário CFP, Baralhos, Radar de Estudos e Bússola Tributária).'
  },
  {
    category: 'clinical_tip',
    format: 'carousel',
    themeStyle: 'sage_organic',
    layoutVariant: 'ui_app_screenshot',
    prompt:
      'Pegou um caso clínico desafiador e quer embasamento atualizado sem perder horas buscando artigo? Mostre como o Radar de Estudos Científicos da SimplePsi encontra referências e diretrizes clínicas aplicáveis à queixa do paciente em 1 clique.'
  }
];

async function uploadBase64ToPublicJpeg(base64Data: string, mediaId: string): Promise<string> {
  const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, '');
  const imgBuffer = Buffer.from(cleanBase64, 'base64');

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
  if (!upText.startsWith('https://')) {
    throw new Error('Falha ao hospedar JPEG temporário para a Meta.');
  }
  return upText;
}

async function publishSlidesToMeta(
  imagesBase64: string[],
  caption: string,
  token: string,
  igUserId: string
): Promise<string> {
  const isIgToken = token.startsWith('IG');
  const graphBase = isIgToken
    ? 'https://graph.instagram.com/v21.0'
    : 'https://graph.facebook.com/v21.0';
  const targetId = isIgToken ? 'me' : igUserId;

  const imageUrls: string[] = [];
  for (let i = 0; i < imagesBase64.length; i++) {
    const url = await uploadBase64ToPublicJpeg(imagesBase64[i], `cron_ig_${Date.now()}_${i}`);
    imageUrls.push(url);
  }

  if (imageUrls.length === 1) {
    const createRes = await fetch(`${graphBase}/${targetId}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: imageUrls[0],
        caption,
        access_token: token
      })
    });
    const createData: any = await createRes.json();
    if (!createRes.ok || !createData.id) {
      throw new Error(createData?.error?.message || 'Erro ao criar container na Meta.');
    }

    await new Promise(r => setTimeout(r, 3000));

    const pubRes = await fetch(`${graphBase}/${targetId}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: createData.id,
        access_token: token
      })
    });
    const pubData: any = await pubRes.json();
    if (!pubRes.ok || !pubData.id) {
      throw new Error(pubData?.error?.message || 'Erro ao publicar post único na Meta.');
    }
    return pubData.id;
  }

  // Carrossel
  const childIds: string[] = [];
  for (const imgUrl of imageUrls) {
    const itemRes = await fetch(`${graphBase}/${targetId}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: imgUrl,
        is_carousel_item: true,
        access_token: token
      })
    });
    const itemData: any = await itemRes.json();
    if (!itemRes.ok || !itemData.id) {
      throw new Error(itemData?.error?.message || 'Erro ao criar slide do carrossel na Meta.');
    }
    childIds.push(itemData.id);
  }

  await new Promise(r => setTimeout(r, 2500));

  const carouselRes = await fetch(`${graphBase}/${targetId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      caption,
      access_token: token
    })
  });
  const carouselData: any = await carouselRes.json();
  if (!carouselRes.ok || !carouselData.id) {
    throw new Error(carouselData?.error?.message || 'Erro ao criar container do carrossel.');
  }

  await new Promise(r => setTimeout(r, 3000));

  const pubRes = await fetch(`${graphBase}/${targetId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creation_id: carouselData.id,
      access_token: token
    })
  });
  const pubData: any = await pubRes.json();
  if (!pubRes.ok || !pubData.id) {
    throw new Error(pubData?.error?.message || 'Erro ao publicar carrossel na Meta.');
  }
  return pubData.id;
}

async function generateNewQueuePostWithGemini(indexSeed: number) {
  const geminiKey = process.env.VITE_GEMINI_API_KEY || '';
  if (!geminiKey) return null;

  const template = ROTATING_THEMES[indexSeed % ROTATING_THEMES.length];
  const ai = new GoogleGenAI({ apiKey: geminiKey });

  const prompt = `
Você é o estrategista editorial da SimplePsi (@simplepsi.app).
${template.prompt}
Diretrizes:
- Zero clichês de IA ("mergulhe", "jornada", "revolucione").
- NUNCA tente falar de tudo no mesmo post: foque cirurgicamente em UMA dor e UMA solução visual.
- Tom de psicólogo para psicólogo, técnico, direto e elegante.
Retorne APENAS um JSON válido:
{
  "title": "Título interno curto",
  "slides": [
    {
      "badge": "ETIQUETA EM CAIXA ALTA",
      "headline": "Pergunta de dor ou afirmação forte (máx 80 caracteres)",
      "subheadline": "Como a SimplePsi resolve na prática (máx 135 caracteres)",
      "layoutVariant": "${template.layoutVariant}",
      "deckCardTag": "CARTA #14 • TCC / CRENÇAS CENTRAIS",
      "deckCardQuestion": "Pergunta literal da carta ou destaque principal (máx 110 caracteres)",
      "highlightBoxTitle": "TÍTULO DO MOCKUP / TELA DO SISTEMA:",
      "highlightBoxItems": [
        "1. Primeiro ponto prático ou elemento da tela",
        "2. Segundo ponto prático ou elemento da tela",
        "3. Terceiro ponto prático ou conclusão"
      ],
      "footerNote": "simplepsi.com.br • Feito para psicólogos clínicos"
    }
  ],
  "caption": "Legenda completa com parágrafos naturais e pergunta final.",
  "hashtags": ["#psicologiaclinica", "#simplepsi", "#psicologos", "#gestaoclinica"]
}
`;

  const res = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: [{ role: 'user', parts: [{ text: prompt }] }]
  });

  const rawText = res?.text || '';
  const match = rawText.match(/\{[\s\S]*\}/);
  if (!match) return null;
  const parsed = JSON.parse(match[0]);

  const scheduleLabels = ['Terça-feira • 12:00', 'Quinta-feira • 12:00', 'Sábado • 12:00'];

  return {
    id: `ig-auto-${Date.now()}-${indexSeed}`,
    title: parsed.title || 'Novo Post SimplePsi',
    category: template.category,
    format: template.format,
    themeStyle: template.themeStyle,
    status: 'pending',
    scheduledFor: scheduleLabels[indexSeed % scheduleLabels.length],
    createdAt: new Date().toISOString(),
    slides: Array.isArray(parsed.slides) && parsed.slides.length > 0 ? parsed.slides : [],
    caption: parsed.caption || '',
    hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : ['#psicologiaclinica', '#simplepsi']
  };
}

export default async function handler(req: any, res: any) {
  try {
    const { db } = getDb();
    if (typeof db.collection !== 'function') {
      return res.status(500).json({ error: 'Firestore Admin não inicializado.' });
    }

    const docRef = db.collection('admin_settings').doc('instagram_studio');
    const snap = await docRef.get();
    const data = snap.exists ? snap.data() : {};

    const frequency = data?.frequency || 'every_other_day';
    const approvalMode = data?.approvalMode || 'only_approved';
    const token = (data?.metaAccessToken || process.env.INSTAGRAM_ACCESS_TOKEN || DEFAULT_IG_TOKEN).trim();
    const igAccountId = (data?.igAccountId || process.env.INSTAGRAM_ACCOUNT_ID || DEFAULT_IG_USER_ID).trim();
    let posts: any[] = Array.isArray(data?.posts) ? data.posts : [];

    // Verificar dia da semana em Brasília (America/Sao_Paulo)
    // 2 = Terça, 4 = Quinta, 6 = Sábado
    const now = new Date();
    const brWeekday = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'short'
    }).format(now); // 'Tue', 'Thu', 'Sat', etc.

    const forceRun = req.query?.force === 'true';

    const isPublishDay =
      forceRun ||
      (frequency === 'every_other_day' && ['Tue', 'Thu', 'Sat'].includes(brWeekday)) ||
      (frequency === '3x_week' && ['Tue', 'Thu'].includes(brWeekday));

    let publishedPostId: string | null = null;
    let publishedTitle: string | null = null;

    if (frequency !== 'manual' && isPublishDay) {
      // Selecionar próximo post elegível
      const candidate = posts.find(p => {
        if (approvalMode === 'only_approved') {
          return p.status === 'approved' && Array.isArray(p.renderedJpegs) && p.renderedJpegs.length > 0;
        }
        // full_autopilot: publica 'approved' primeiro, ou 'pending' se não foi recusado
        return (
          (p.status === 'approved' || p.status === 'pending') &&
          Array.isArray(p.renderedJpegs) &&
          p.renderedJpegs.length > 0
        );
      });

      if (candidate) {
        const fullCaption = `${candidate.caption}\n\n${(candidate.hashtags || []).join(' ')}`;
        publishedPostId = await publishSlidesToMeta(
          candidate.renderedJpegs,
          fullCaption,
          token,
          igAccountId
        );
        publishedTitle = candidate.title;

        posts = posts.map(p =>
          p.id === candidate.id
            ? {
                ...p,
                status: 'published',
                publishedAt: new Date().toISOString(),
                instagramPostId: publishedPostId
              }
            : p
        );
      }
    }

    // Auto-abastecer a fila se houver menos de 4 posts pendentes/aprovados para a semana
    const activeQueueCount = posts.filter(p => p.status === 'pending' || p.status === 'approved').length;
    const generatedTitles: string[] = [];

    if (activeQueueCount < 4) {
      const needed = Math.min(2, 4 - activeQueueCount);
      for (let i = 0; i < needed; i++) {
        try {
          const newPost = await generateNewQueuePostWithGemini(posts.length + i);
          if (newPost && newPost.slides.length > 0) {
            posts.push(newPost);
            generatedTitles.push(newPost.title);
          }
        } catch (genErr: any) {
          console.warn('[Cron Instagram] Erro ao auto-gerar post:', genErr.message);
        }
      }
    }

    await docRef.set(
      {
        posts,
        lastCronRunAt: new Date().toISOString()
      },
      { merge: true }
    );

    return res.status(200).json({
      success: true,
      brWeekday,
      isPublishDay,
      approvalMode,
      publishedPostId,
      publishedTitle,
      replenishedPosts: generatedTitles
    });
  } catch (err: any) {
    console.error('[Cron Instagram Error]:', err);
    return res.status(500).json({ error: err.message || 'Erro no cron do Instagram.' });
  }
}
