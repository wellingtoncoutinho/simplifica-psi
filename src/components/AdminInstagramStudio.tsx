import React, { useState, useEffect, useRef } from 'react';
import {
  Instagram,
  Sparkles,
  Calendar,
  CheckCircle2,
  XCircle,
  Download,
  Copy,
  Check,
  RefreshCw,
  Video,
  Image as ImageIcon,
  Layers,
  ChevronLeft,
  ChevronRight,
  Send,
  Sliders,
  Play,
  Pause,
  Plus,
  Trash2,
  Clock,
  Wand2,
  Eye,
  Settings2,
  Palette,
  FileText,
  BookmarkCheck
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { generateGeminiContentWithFallback } from '../lib/gemini';

export type PostFormat = 'single' | 'carousel' | 'reel';
export type PostCategory = 'feature' | 'pain_point' | 'tax_2027' | 'clinical_tip';
export type PostThemeStyle = 'cream_editorial' | 'espresso_dark' | 'sage_organic';
export type PostStatus = 'pending' | 'approved' | 'published' | 'rejected';
export type PublishApprovalMode = 'only_approved' | 'full_autopilot';
export type SlideLayoutVariant =
  | 'deck_card_preview'
  | 'ui_app_screenshot'
  | 'tax_comparison_widget'
  | 'whatsapp_flow_preview'
  | 'pricing_value_card';

export interface InstagramSlide {
  badge: string;
  headline: string;
  subheadline: string;
  layoutVariant?: SlideLayoutVariant;
  deckCardTag?: string;
  deckCardQuestion?: string;
  highlightBoxTitle?: string;
  highlightBoxItems?: string[];
  footerNote?: string;
}

export interface InstagramPostItem {
  id: string;
  title: string;
  category: PostCategory;
  format: PostFormat;
  themeStyle: PostThemeStyle;
  status: PostStatus;
  scheduledFor: string; // e.g. "Terça-feira • 12:00"
  slides: InstagramSlide[];
  renderedJpegs?: string[]; // Pre-rendered 1080x1350 JPEG data URLs for background Cron publishing
  caption: string;
  hashtags: string[];
  createdAt: string;
  publishedAt?: string;
}

const CATEGORY_LABELS: Record<PostCategory, { label: string; color: string; badgeBg: string }> = {
  feature: {
    label: 'Funcionalidade na Prática',
    color: 'text-[#8da693]',
    badgeBg: 'bg-[#8da693]/15 border-[#8da693]/30 text-[#8da693]'
  },
  tax_2027: {
    label: 'CNPJ Técnico & Tributário 2027',
    color: 'text-[#c58971]',
    badgeBg: 'bg-[#c58971]/15 border-[#c58971]/30 text-[#c58971]'
  },
  pain_point: {
    label: 'Dor de Gestão do Psicólogo',
    color: 'text-amber-400',
    badgeBg: 'bg-amber-500/15 border-amber-500/30 text-amber-300'
  },
  clinical_tip: {
    label: 'Manejo Clínico & Baralhos',
    color: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
  }
};

const THEME_CONFIGS: Record<
  PostThemeStyle,
  {
    name: string;
    bg: string;
    bgSecondary: string;
    textMain: string;
    textMuted: string;
    accent: string;
    accentSoft: string;
    cardBg: string;
    cardBorder: string;
  }
> = {
  cream_editorial: {
    name: 'Off-White Editorial',
    bg: '#F5F3EE',
    bgSecondary: '#EAE6DD',
    textMain: '#1E1B1A',
    textMuted: '#635C56',
    accent: '#4F6855',
    accentSoft: 'rgba(79, 104, 85, 0.12)',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(30, 27, 26, 0.08)'
  },
  espresso_dark: {
    name: 'Espresso Dark (Padrão App)',
    bg: '#181615',
    bgSecondary: '#231F1E',
    textMain: '#FAF8F5',
    textMuted: '#A8A19C',
    accent: '#8DA693',
    accentSoft: 'rgba(141, 166, 147, 0.15)',
    cardBg: '#231F1E',
    cardBorder: 'rgba(250, 248, 245, 0.1)'
  },
  sage_organic: {
    name: 'Verde Oliva Clínico',
    bg: '#36453B',
    bgSecondary: '#2A362E',
    textMain: '#FAF8F5',
    textMuted: '#CBD5CE',
    accent: '#E2B897',
    accentSoft: 'rgba(226, 184, 151, 0.16)',
    cardBg: '#2A362E',
    cardBorder: 'rgba(250, 248, 245, 0.12)'
  }
};

const INITIAL_CURATED_QUEUE: InstagramPostItem[] = [
  {
    id: 'post-baralho-planejamento',
    title: 'Carta #14 TCC: Como destravar paciente que responde "não sei"',
    category: 'clinical_tip',
    format: 'carousel',
    themeStyle: 'cream_editorial',
    status: 'pending',
    scheduledFor: 'Terça-feira • 12:00',
    createdAt: new Date().toISOString(),
    slides: [
      {
        badge: 'MANEJO CLÍNICO • 1 CARTA NA PRÁTICA',
        headline: 'Paciente que racionaliza tudo ou responde "não sei" a sessão inteira?',
        subheadline: 'Use 1 carta âncora no Planejamento de Sessão para externalizar a investigação sem parecer interrogatório.',
        layoutVariant: 'deck_card_preview',
        deckCardTag: 'CARTA #14 • BARALHO TCC (CRENÇAS CENTRAIS)',
        deckCardQuestion: '"Se esse pensamento automático for 100% verdade, o que isso diz sobre quem você é?"',
        highlightBoxTitle: 'COMO APLICAR NO SIMPLEPSI:',
        highlightBoxItems: [
          '• Favorita a Carta #14 antes da sessão no Planejamento do Paciente',
          '• Projete na tela ou use como pergunta-guia na escuta'
        ],
        footerNote: 'Arraste para ver o registro no prontuário →'
      },
      {
        badge: 'TELA DO SISTEMA • PLANEJAMENTO CLÍNICO',
        headline: 'Da carta escolhida direto para a evolução técnica da sessão.',
        subheadline: 'Sem precisar copiar de PDF solto ou perder anotações no bloco de notas.',
        layoutVariant: 'ui_app_screenshot',
        highlightBoxTitle: 'SIMPLEPSI • MÓDULO BARALHOS TERAPÊUTICOS',
        highlightBoxItems: [
          '1. Selecione de 1 a 3 cartas (TCC, ACT, DBT ou Esquemas) para o caso',
          '2. Adicione o objetivo clínico da sessão em 20 segundos',
          '3. Gere a evolução no padrão CFP vinculada ao plano terapêutico'
        ],
        footerNote: 'Disponível no módulo Baralhos Clínicos da SimplePsi'
      }
    ],
    caption: `Sabe aquela sessão em que o paciente chega travado, responde tudo no automático ou diz "não sei, nada aconteceu essa semana"?\n\nVocê não precisa abrir um baralho inteiro na sessão — muitas vezes, escolher UMA única carta cirúrgica antes do atendimento já muda a profundidade da escuta.\n\nUm exemplo clássico é a Carta #14 (Flecha Descendente - TCC) dentro do módulo de Baralhos da SimplePsi. Antes do paciente entrar no Meet ou no consultório, você fixa ela no Planejamento da Sessão e já tem a âncora pronta para investigar crenças centrais.\n\nVocê costuma separar perguntas-chave antes da sessão ou vai 100% na escuta livre? 👇`,
    hashtags: ['#psicologiaclinica', '#terapiacognitivocomportamental', '#psicologos', '#prontuarioeletronico', '#simplepsi', '#praticaclinica']
  },
  {
    id: 'post-cnpj-2027',
    title: 'Comparativo Real: CPF Carnê-Leão vs. CNPJ Fator R (2027)',
    category: 'tax_2027',
    format: 'single',
    themeStyle: 'espresso_dark',
    status: 'pending',
    scheduledFor: 'Quinta-feira • 12:00',
    createdAt: new Date().toISOString(),
    slides: [
      {
        badge: 'GESTÃO & TRIBUTÁRIO PARA PSICÓLOGOS',
        headline: 'Quando vale a pena sair do CPF e abrir CNPJ na Psicologia?',
        subheadline: 'A confusão sobre Fator R, Simples Nacional e Receita Saúde faz psicólogos pagarem até 27,5% de imposto sem necessidade.',
        layoutVariant: 'tax_comparison_widget',
        highlightBoxTitle: 'SIMULADOR • BÚSSOLA TRIBUTÁRIA SIMPLEPSI',
        highlightBoxItems: [
          '• Até R$ 4.800/mês: CPF + Livro Caixa bem deduzido costuma vencer',
          '• Acima de R$ 6.500/mês: CNPJ Anexo III com Fator R cai para ~6%',
          '• O sistema calcula automaticamente com base nas suas sessões'
        ],
        footerNote: 'Simule com seus números reais na Bússola Tributária 2027'
      }
    ],
    caption: `A parte contábil da psicologia ninguém ensina na faculdade — e é onde a maioria dos clínicos perde dinheiro em silêncio.\n\n"Continuo no CPF emitindo recibo pelo Receita Saúde ou já passou da hora de abrir um CNPJ?"\n\nNão existe resposta genérica: depende da sua faixa de faturamento mensal e das suas despesas dedutíveis de Livro Caixa (aluguel de sala, supervisão, CRP, plataforma).\n\nPor isso criamos a Bússola Tributária 2027 dentro da SimplePsi: ela lê o seu faturamento real da agenda e compara lado a lado quanto você paga hoje no Carnê-Leão vs. quanto pagaria no Simples Nacional (com Fator R).\n\nSalve esse post para consultar no fechamento do mês.`,
    hashtags: ['#psicologia', '#receitasaude', '#carneleao', '#cnpjpsicologo', '#gestaoclinica', '#simplepsi']
  },
  {
    id: 'post-valor-custo-beneficio',
    title: 'Quanto valem 10 horas livres de burocracia no seu mês?',
    category: 'feature',
    format: 'single',
    themeStyle: 'sage_organic',
    status: 'pending',
    scheduledFor: 'Sábado • 12:00',
    createdAt: new Date().toISOString(),
    slides: [
      {
        badge: 'CUSTO-BENEFÍCIO • ROTINA CLÍNICA',
        headline: 'Menos que meia sessão por mês para zerar sua pilha de prontuários.',
        subheadline: 'Prontuário CFP com IA, Baralhos Terapêuticos, Radar de Estudos, WhatsApp Automático e Bússola Tributária num só lugar.',
        layoutVariant: 'pricing_value_card',
        highlightBoxTitle: 'TUDO INCLUSO NA SUA CONTA:',
        highlightBoxItems: [
          '✓ Síntese de Prontuário CFP + Extensão Google Meet',
          '✓ Planejamento com Baralhos Clínicos (TCC, ACT, DBT)',
          '✓ Lembretes de WhatsApp + Bússola Tributária 2027'
        ],
        footerNote: 'Teste 7 dias grátis em simplepsi.com.br'
      }
    ],
    caption: `Se você cobra entre R$ 120 e R$ 200 por sessão, quanto custa perder 3 horas toda sexta-feira colocando prontuário atrasado, recibo e cobrança de WhatsApp em dia?\n\nA SimplePsi foi desenhada especificamente para a rotina do psicólogo clínico: com menos da metade do valor de UMA única sessão mensal (a partir de R$ 49,90/mês), você centraliza Agenda, Lembretes oficiais no WhatsApp, Síntese de Prontuário no padrão CFP, Baralhos Terapêuticos e Simulador Tributário.\n\nVocê pode testar todas as ferramentas gratuitamente por 7 dias em simplepsi.com.br.`,
    hashtags: ['#prontuariopsicologia', '#cfp', '#psicologoonline', '#rotinaclinica', '#simplepsi']
  }
];

const EDITORIAL_ROTATION_PLAYBOOK: Array<{
  angleName: string;
  category: PostCategory;
  format: PostFormat;
  themeStyle: PostThemeStyle;
  layoutVariant: SlideLayoutVariant;
  brief: string;
}> = [
  {
    angleName: '1 Carta Específica do Baralho (Sem entregar tudo)',
    category: 'clinical_tip',
    format: 'carousel',
    themeStyle: 'cream_editorial',
    layoutVariant: 'deck_card_preview',
    brief:
      'Foque em UMA única dificuldade clínica específica (ex: paciente que racionaliza tudo, paciente travado em autocrítica ou indecisão) e mostre APENAS 1 carta específica do Baralho Terapêutico da SimplePsi (ex: Carta #08 Desfusão Cognitiva ACT, Carta #14 Flecha Descendente TCC, ou Carta #21 Mente Sábia DBT). Não fale sobre todas as cartas: mostre a pergunta exata dessa 1 carta e como o psicólogo seleciona ela no Planejamento de Sessão da SimplePsi.'
  },
  {
    angleName: 'Mockup de Tela Real (Do Meet ao Prontuário CFP)',
    category: 'feature',
    format: 'single',
    themeStyle: 'espresso_dark',
    layoutVariant: 'ui_app_screenshot',
    brief:
      'Foque na dor de terminar os atendimentos às 20h com 6 evoluções atrasadas. Mostre um print/mockup visual da tela de Síntese de Prontuário + Extensão do Google Meet da SimplePsi: 3 tópicos anotados virando evolução técnica no padrão CFP em 15 segundos.'
  },
  {
    angleName: 'Comparativo Visual CPF vs CNPJ 2027 (Bússola Tributária)',
    category: 'tax_2027',
    format: 'carousel',
    themeStyle: 'espresso_dark',
    layoutVariant: 'tax_comparison_widget',
    brief:
      'Foque na dúvida real sobre abrir CNPJ ou continuar no CPF (Receita Saúde / Carnê-Leão). Mostre um comparativo numérico claro de uma clínica faturando R$ 7.500/mês (27,5% no CPF mal deduzido vs ~6% no Simples Nacional com Fator R) e como a Bússola Tributária 2027 da SimplePsi calcula isso automaticamente com os dados da agenda.'
  },
  {
    angleName: 'Dor de Cobrança & Faltas (Fluxo WhatsApp Automático)',
    category: 'pain_point',
    format: 'single',
    themeStyle: 'cream_editorial',
    layoutVariant: 'whatsapp_flow_preview',
    brief:
      'Foque no desconforto que todo psicólogo sente ao precisar cobrar sessão atrasada ou lidar com paciente que esquece o horário em cima da hora. Mostre como os Lembretes Automáticos de Confirmação (D-1 e D-0) da SimplePsi no WhatsApp tiram esse peso do terapeuta sem quebrar o vínculo clínico.'
  },
  {
    angleName: 'Custo-Benefício & Valor Real (Menos que 1 sessão/mês)',
    category: 'feature',
    format: 'single',
    themeStyle: 'sage_organic',
    layoutVariant: 'pricing_value_card',
    brief:
      'Post transparente de proposta de valor e preço: mostre quanto vale 8 horas livres no mês do psicólogo e compare com o investimento acessível da SimplePsi (Planos a partir de R$ 49,90/mês — menos que metade de uma única sessão clínica, já com Prontuário IA, Baralhos, Radar de Estudos e Bússola Tributária).'
  },
  {
    angleName: 'Radar de Estudos Científicos para Caso Difícil',
    category: 'clinical_tip',
    format: 'carousel',
    themeStyle: 'sage_organic',
    layoutVariant: 'ui_app_screenshot',
    brief:
      'Você pegou um caso clínico complexo e quer embasamento atualizado sem perder 3 horas no PubMed/SciELO? Mostre como o Radar de Estudos da SimplePsi busca artigos e protocolos clínicos aplicáveis à queixa do paciente em 1 clique.'
  }
];

const QUICK_IDEA_PRESETS = [
  '1 Carta específica do Baralho TCC/ACT para paciente travado (com preview da carta)',
  'Comparativo numérico: CPF Receita Saúde vs CNPJ Fator R (Bússola 2027)',
  'Valor & Planos SimplePsi: tudo incluso por menos que meia sessão (R$ 49,90)',
  'Mockup: Extensão Google Meet + Prontuário CFP pronto em 15 segundos',
  'Lembrete automático no WhatsApp: zero faltas sem desgaste no vínculo clínico',
  'Radar de Estudos: achar artigos científicos pro caso clínico em 1 clique'
];

const DEFAULT_IG_TOKEN = 'IGAAZAZCcZB3PBLZABZAGE3NHhoOElvY0JLY2NlUVIyc0JaZAUVzWEp1TkotemhfXzl2NGdsZAFExTVdXdGlMTjRMSnhKVGtOZATlwNTVBd0Nid2F2Qi10X0NrUXVQNDZAaYkM2SE1zTE9fcklhYWhyWlpqdkJwcHdhMl9lcUNyMV9wSFhzSQZDZD';
const DEFAULT_IG_ACCOUNT_ID = '17841448234409857';

export default function AdminInstagramStudio() {
  const [posts, setPosts] = useState<InstagramPostItem[]>(() => {
    try {
      const saved = localStorage.getItem('simplepsi_admin_ig_posts_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_CURATED_QUEUE;
  });

  const [selectedPostId, setSelectedPostId] = useState<string>(posts[0]?.id || '');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [statusFilter, setStatusFilter] = useState<'all' | PostStatus>('all');

  // Auto-pilot & Meta Graph API settings
  const [frequency, setFrequency] = useState<'every_other_day' | '3x_week' | 'manual'>('every_other_day');
  const [approvalMode, setApprovalMode] = useState<PublishApprovalMode>('only_approved');
  const [publishHourBRT, setPublishHourBRT] = useState<string>('12:00');
  const [metaConnected, setMetaConnected] = useState(true);
  const [showMetaSetup, setShowMetaSetup] = useState(false);
  const [metaAccessToken, setMetaAccessToken] = useState<string>(() => {
    const stored = localStorage.getItem('simplepsi_ig_access_token');
    if (stored && stored.startsWith('IG')) return stored;
    return import.meta.env.VITE_INSTAGRAM_ACCESS_TOKEN || DEFAULT_IG_TOKEN;
  });
  const [igAccountId, setIgAccountId] = useState<string>(() => {
    return localStorage.getItem('simplepsi_ig_account_id') || DEFAULT_IG_ACCOUNT_ID;
  });
  const [igUsername, setIgUsername] = useState<string>('simplepsi.app');
  const [metaScopes, setMetaScopes] = useState<string[]>([]);
  const [isVerifyingMeta, setIsVerifyingMeta] = useState(false);
  const [isPublishingLive, setIsPublishingLive] = useState(false);
  const [metaStatusMsg, setMetaStatusMsg] = useState<string>('');

  // Prompt creator
  const [customIdeaPrompt, setCustomIdeaPrompt] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PostCategory>('feature');
  const [selectedFormat, setSelectedFormat] = useState<PostFormat>('carousel');
  const [selectedTheme, setSelectedTheme] = useState<PostThemeStyle>('cream_editorial');
  const [isGenerating, setIsGenerating] = useState(false);

  // Export & Video state
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [isRecordingReel, setIsRecordingReel] = useState(false);
  const [reelProgress, setReelProgress] = useState(0);
  const [isPlayingReelPreview, setIsPlayingReelPreview] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedPost = posts.find(p => p.id === selectedPostId) || posts[0];

  // Persist to localStorage & Firestore
  useEffect(() => {
    try {
      localStorage.setItem('simplepsi_admin_ig_posts_v2', JSON.stringify(posts));
    } catch {}
  }, [posts]);

  useEffect(() => {
    const loadFromFirestore = async () => {
      try {
        const snap = await getDoc(doc(db, 'admin_settings', 'instagram_studio'));
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.posts) && data.posts.length > 0) {
            const normalized = data.posts.map((p: InstagramPostItem) =>
              p.id === 'post-reel-prontuario' && p.status === 'approved'
                ? { ...p, status: 'pending' as PostStatus }
                : p
            );
            setPosts(normalized);
            setSelectedPostId(normalized[0].id);
          }
          if (data.frequency) setFrequency(data.frequency);
          if (data.approvalMode) setApprovalMode(data.approvalMode);
          if (data.publishHourBRT) setPublishHourBRT(data.publishHourBRT);
          if (data.metaAccessToken) {
            setMetaAccessToken(data.metaAccessToken);
            localStorage.setItem('simplepsi_ig_access_token', data.metaAccessToken);
          }
          if (data.igAccountId) {
            setIgAccountId(data.igAccountId);
            localStorage.setItem('simplepsi_ig_account_id', data.igAccountId);
            setMetaConnected(true);
          }
        }
      } catch {}
    };
    loadFromFirestore();
  }, []);

  // Renderiza em background os JPEGs 1080x1350 de um post para que o Cron da Vercel consiga postar mesmo com o navegador fechado
  const renderPostSlidesToJpegs = (post: InstagramPostItem): string[] => {
    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = 1080;
      offscreen.height = 1350;
      return post.slides.map((slide, idx) => {
        drawPostToCanvas(offscreen, post, slide, idx, post.slides.length, 1);
        return offscreen.toDataURL('image/jpeg', 0.92);
      });
    } catch {
      return [];
    }
  };

  const saveToFirestore = async (
    updatedPosts: InstagramPostItem[],
    freq = frequency,
    token = metaAccessToken,
    igId = igAccountId,
    mode = approvalMode,
    hour = publishHourBRT
  ) => {
    try {
      // Garantir que posts pendentes ou aprovados tenham seus JPEGs pré-renderizados salvos para o Cron
      const postsWithSnapshots = updatedPosts.map(p => {
        if ((p.status === 'pending' || p.status === 'approved') && (!p.renderedJpegs || p.renderedJpegs.length !== p.slides.length)) {
          return { ...p, renderedJpegs: renderPostSlidesToJpegs(p) };
        }
        return p;
      });

      await setDoc(
        doc(db, 'admin_settings', 'instagram_studio'),
        {
          posts: postsWithSnapshots,
          frequency: freq,
          approvalMode: mode,
          publishHourBRT: hour,
          metaAccessToken: token,
          igAccountId: igId,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
    } catch {}
  };

  // Quando abrir o painel pela primeira vez, já garante que os posts da fila tenham seus JPEGs sincronizados no Firestore para o Cron
  useEffect(() => {
    const timer = setTimeout(() => {
      saveToFirestore(posts);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Verificar token diretamente na Graph API da Meta e descobrir o Instagram Business Account ID automaticamente
  const handleVerifyAndDiscoverMeta = async () => {
    const cleanToken = metaAccessToken.trim();
    if (!cleanToken) {
      setMetaStatusMsg('Cole o Token de Acesso do Usuário do Sistema da Meta.');
      return;
    }

    setIsVerifyingMeta(true);
    setMetaStatusMsg('');

    try {
      // Se for token direto da API do Instagram (começa com IG...), valida em graph.instagram.com
      if (cleanToken.startsWith('IG')) {
        const igRes = await fetch(
          `https://graph.instagram.com/v21.0/me?fields=id,user_id,username,name&access_token=${encodeURIComponent(cleanToken)}`
        );
        const igData = await igRes.json();
        if (igData?.error) {
          throw new Error(igData.error.message || 'Token do Instagram inválido.');
        }

        const resolvedId = igData.user_id || igData.id || igAccountId.trim() || '17841448234409857';
        const resolvedUser = igData.username || 'simplepsi.app';

        setIgAccountId(resolvedId);
        setIgUsername(resolvedUser);
        setMetaConnected(true);
        localStorage.setItem('simplepsi_ig_access_token', cleanToken);
        localStorage.setItem('simplepsi_ig_account_id', resolvedId);
        saveToFirestore(posts, frequency, cleanToken, resolvedId);
        setMetaStatusMsg(`✅ Conectado com sucesso à conta @${resolvedUser} (ID: ${resolvedId})!`);
        return;
      }

      // 1. Inspecionar permissões do token EAA... (Facebook/System User)
      const debugRes = await fetch(
        `https://graph.facebook.com/v21.0/debug_token?input_token=${encodeURIComponent(cleanToken)}&access_token=${encodeURIComponent(cleanToken)}`
      );
      const debugData = await debugRes.json();
      const scopes: string[] = debugData?.data?.scopes || [];
      setMetaScopes(scopes);

      // 2. Buscar páginas vinculadas com conta Instagram Business
      let foundIgId = igAccountId.trim();
      let foundUser = '';

      const pagesRes = await fetch(
        `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,instagram_business_account{id,username,name}&access_token=${encodeURIComponent(cleanToken)}`
      );
      const pagesData = await pagesRes.json();
      const pages = pagesData?.data || [];

      for (const p of pages) {
        if (p.instagram_business_account?.id) {
          foundIgId = p.instagram_business_account.id;
          foundUser = p.instagram_business_account.username || '';
          break;
        }
      }

      if (foundIgId && !foundUser) {
        const igRes = await fetch(
          `https://graph.facebook.com/v21.0/${foundIgId}?fields=id,username,name&access_token=${encodeURIComponent(cleanToken)}`
        );
        const igData = await igRes.json();
        if (igData?.username) foundUser = igData.username;
      }

      localStorage.setItem('simplepsi_ig_access_token', cleanToken);
      if (foundIgId) {
        setIgAccountId(foundIgId);
        localStorage.setItem('simplepsi_ig_account_id', foundIgId);
      }
      if (foundUser) setIgUsername(foundUser);

      const hasPublish = scopes.includes('instagram_content_publish');
      const hasBasic = scopes.includes('instagram_basic');

      if (foundIgId && hasPublish) {
        setMetaConnected(true);
        setMetaStatusMsg(`✅ Conectado com sucesso à conta @${foundUser || 'simplepsi.app'} (ID: ${foundIgId})!`);
        saveToFirestore(posts, frequency, cleanToken, foundIgId);
      } else if (!hasPublish || !hasBasic) {
        setMetaConnected(false);
        setMetaStatusMsg(
          `⚠️ Seu token da Meta é válido (App: Simple Psi), mas só tem permissão de WhatsApp (${scopes.join(', ')}). Adicione as permissões "instagram_basic", "instagram_content_publish" e "pages_show_list" no mesmo Usuário do Sistema.`
        );
      } else {
        setMetaConnected(Boolean(foundIgId));
        setMetaStatusMsg(
          foundIgId
            ? `✅ Conta localizada (ID: ${foundIgId}). Salvo!`
            : `⚠️ Permissões OK, mas nenhuma Página com Instagram vinculado retornou. Cole o ID da conta do Instagram manualmente abaixo ou atribua a Página ao Usuário do Sistema.`
        );
        saveToFirestore(posts, frequency, cleanToken, foundIgId);
      }
    } catch (err: any) {
      setMetaStatusMsg('Erro ao consultar Meta Graph API: ' + (err.message || String(err)));
    } finally {
      setIsVerifyingMeta(false);
    }
  };

  // Publicar o post selecionado ao vivo no @simplepsi.app
  const handlePublishToInstagramNow = async () => {
    if (!selectedPost) return;
    if (!metaAccessToken.trim() || !igAccountId.trim()) {
      setShowMetaSetup(true);
      setMetaStatusMsg('Configure o Token com permissão de Instagram e o ID da Conta antes de publicar.');
      return;
    }

    setIsPublishingLive(true);
    try {
      // Renderiza todos os slides do post em PNG 1080x1350 Base64
      const offscreen = document.createElement('canvas');
      offscreen.width = 1080;
      offscreen.height = 1350;

      const imagesBase64: string[] = [];
      for (let i = 0; i < selectedPost.slides.length; i++) {
        drawPostToCanvas(
          offscreen,
          selectedPost,
          selectedPost.slides[i],
          i,
          selectedPost.slides.length,
          1
        );
        // Meta Graph API EXIGE formato JPEG (image/jpeg) para publicação de fotos e carrosséis
        imagesBase64.push(offscreen.toDataURL('image/jpeg', 0.95));
      }

      const fullCaption = `${selectedPost.caption}\n\n${selectedPost.hashtags.join(' ')}`;

      const res = await fetch('/api/instagram-publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'publish',
          accessToken: metaAccessToken.trim(),
          igUserId: igAccountId.trim(),
          caption: fullCaption,
          imagesBase64,
          hostOrigin: window.location.origin
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha na publicação pela Graph API.');
      }

      handleUpdateStatus(selectedPost.id, 'published');
      alert(`🚀 Post publicado ao vivo no @simplepsi.app com sucesso! (ID Meta: ${data.instagramPostId})`);
    } catch (err: any) {
      alert('Erro ao publicar no Instagram: ' + (err.message || String(err)));
    } finally {
      setIsPublishingLive(false);
    }
  };

  // Reel preview animation loop
  useEffect(() => {
    if (!isPlayingReelPreview && selectedPost?.format !== 'reel') return;
    if (!isPlayingReelPreview) return;

    let frame = 0;
    const totalFrames = 180; // 6 seconds at 30fps
    const interval = setInterval(() => {
      frame = (frame + 1) % totalFrames;
      setReelProgress(frame / totalFrames);
    }, 33);

    return () => clearInterval(interval);
  }, [isPlayingReelPreview, selectedPost?.id, selectedPost?.format]);

  // Draw High-Res 1080x1350 Canvas for crisp PNG & WebM Video Export
  useEffect(() => {
    if (!selectedPost || !canvasRef.current) return;
    const slide = selectedPost.slides[activeSlideIndex] || selectedPost.slides[0];
    if (!slide) return;

    const animFactor = selectedPost.format === 'reel' && (isPlayingReelPreview || isRecordingReel)
      ? reelProgress
      : 1;

    drawPostToCanvas(
      canvasRef.current,
      selectedPost,
      slide,
      activeSlideIndex,
      selectedPost.slides.length,
      animFactor
    );
  }, [selectedPost, activeSlideIndex, reelProgress, isPlayingReelPreview, isRecordingReel]);

  const handleUpdateStatus = (postId: string, newStatus: PostStatus) => {
    const updated = posts.map(p => (p.id === postId ? { ...p, status: newStatus } : p));
    setPosts(updated);
    saveToFirestore(updated);
  };

  const handleDeletePost = (postId: string) => {
    const updated = posts.filter(p => p.id !== postId);
    setPosts(updated);
    if (selectedPostId === postId && updated.length > 0) {
      setSelectedPostId(updated[0].id);
      setActiveSlideIndex(0);
    }
    saveToFirestore(updated);
  };

  const handleCycleTheme = () => {
    if (!selectedPost) return;
    const order: PostThemeStyle[] = ['cream_editorial', 'espresso_dark', 'sage_organic'];
    const next = order[(order.indexOf(selectedPost.themeStyle) + 1) % order.length];
    const updated = posts.map(p => (p.id === selectedPost.id ? { ...p, themeStyle: next, renderedJpegs: undefined } : p));
    setPosts(updated);
    saveToFirestore(updated);
  };

  const handleGenerateNewPost = async (promptOverride?: string) => {
    const ideaText = (promptOverride ?? customIdeaPrompt).trim();
    setIsGenerating(true);

    try {
      // Escolhe um ângulo editorial rotativo diferente a cada geração para nunca repetir estrutura
      const rotationAngle =
        EDITORIAL_ROTATION_PLAYBOOK[posts.length % EDITORIAL_ROTATION_PLAYBOOK.length];

      const effectiveCategory = ideaText ? selectedCategory : rotationAngle.category;
      const effectiveFormat = ideaText ? selectedFormat : rotationAngle.format;
      const effectiveTheme = ideaText ? selectedTheme : rotationAngle.themeStyle;
      const effectiveLayout = rotationAngle.layoutVariant;

      const systemContext = `
Você é o estrategista editorial de conteúdo da SimplePsi (@simplepsi.app - plataforma de gestão clínica e prontuário inteligente para psicólogos no Brasil).
Seu objetivo é criar um post de Instagram altamente diversificado, específico e visualmente rico que NÃO pareça feito por IA genérica.

Regras de Ouro de Diversificação:
- NUNCA faça posts genéricos tentando falar de tudo ao mesmo tempo.
- Se for sobre o Baralho Terapêutico: escolha UMA ÚNICA carta específica (ex: Carta #14 Flecha Descendente TCC, Carta #07 Desfusão ACT, Carta #19 Evidências a Favor/Contra) para resolver UMA dor clínica específica na sessão. Preencha "deckCardTag" e "deckCardQuestion" com a pergunta literal da carta.
- Se for sobre Valor/Preço: fale abertamente do custo-benefício (Plano Consultório R$ 49,90/mês ou Ilimitado R$ 79,90/mês — menos que meia sessão para economizar 10h de burocracia no mês).
- Se for sobre CNPJ vs CPF 2027: traga números reais de comparação (Carnê-Leão 27,5% vs Simples Nacional Fator R 6%).
- Se for sobre Funcionalidade (Prontuário CFP, Google Meet, Radar de Estudos, WhatsApp): simule elementos reais da tela da plataforma nos itens.
- Sem clichês ("Mergulhe nessa jornada", "No mundo acelerado", "Desbloqueie", "Revolucione").

Direcionamento deste post:
"${ideaText || rotationAngle.brief}"
Layout visual do card: ${effectiveLayout}
Formato: ${effectiveFormat === 'carousel' ? 'Carrossel de 2 a 3 slides objetivos' : 'Post único (1 slide)'}

Retorne APENAS um JSON válido com a estrutura exata abaixo (sem markdown em volta):
{
  "title": "Título interno curto",
  "slides": [
    {
      "badge": "ETIQUETA CURTA EM CAIXA ALTA",
      "headline": "Pergunta de dor ou afirmação cirúrgica (máx 80 caracteres)",
      "subheadline": "Como a SimplePsi resolve isso na prática clínica (máx 135 caracteres)",
      "layoutVariant": "${effectiveLayout}",
      "deckCardTag": "CARTA #14 • TCC / CRENÇAS CENTRAIS (preencher se for carta ou dica clínica)",
      "deckCardQuestion": "Pergunta literal da carta ou destaque visual principal (máx 110 caracteres)",
      "highlightBoxTitle": "TÍTULO DO COMPONENTE / MOCKUP DE TELA:",
      "highlightBoxItems": [
        "1. Primeiro elemento visual / dado real / passo na tela",
        "2. Segundo elemento visual / dado real / passo na tela",
        "3. Terceiro elemento visual / resultado prático"
      ],
      "footerNote": "simplepsi.com.br • Feito para psicólogos clínicos"
    }
  ],
  "caption": "Legenda completa para o Instagram com quebras de linha naturais, tom humano de colega de profissão e chamada final.",
  "hashtags": ["#psicologiaclinica", "#simplepsi", "#psicologos", "#gestaoclinica"]
}
`;

      const response = await generateGeminiContentWithFallback('', {
        contents: [{ role: 'user', parts: [{ text: systemContext }] }]
      });

      const rawText = response?.text || '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Formato inesperado da IA.');

      const parsed = JSON.parse(jsonMatch[0]);
      const slides: InstagramSlide[] = Array.isArray(parsed.slides) && parsed.slides.length > 0
        ? parsed.slides.slice(0, effectiveFormat === 'carousel' ? 3 : 1).map((s: any) => ({
            ...s,
            layoutVariant: s.layoutVariant || effectiveLayout
          }))
        : [
            {
              badge: 'SIMPLEPSI • PRÁTICA CLÍNICA',
              headline: parsed.title || 'Organização clínica que devolve suas noites de descanso.',
              subheadline: 'Menos tempo preenchendo burocracia e mais presença real na escuta.',
              layoutVariant: effectiveLayout,
              highlightBoxTitle: 'NA PRÁTICA:',
              highlightBoxItems: [
                '• Planejamento de sessão estruturado',
                '• Prontuário alinhado ao CFP em segundos',
                '• Controle financeiro e tributário claro'
              ],
              footerNote: 'simplepsi.com.br'
            }
          ];

      const days = ['Terça-feira • 12:00', 'Quinta-feira • 12:00', 'Sábado • 12:00'];
      const nextSchedule = days[posts.length % days.length];

      const newPost: InstagramPostItem = {
        id: 'ig-' + Date.now(),
        title: parsed.title || ideaText || rotationAngle.angleName,
        category: effectiveCategory,
        format: effectiveFormat,
        themeStyle: effectiveTheme,
        status: 'pending',
        scheduledFor: nextSchedule,
        createdAt: new Date().toISOString(),
        slides,
        caption: parsed.caption || '',
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : ['#psicologiaclinica', '#simplepsi']
      };

      const updated = [newPost, ...posts];
      setPosts(updated);
      setSelectedPostId(newPost.id);
      setActiveSlideIndex(0);
      setCustomIdeaPrompt('');
      saveToFirestore(updated);
    } catch (err: any) {
      console.error('Erro ao gerar post:', err);
      alert('Não foi possível gerar com a IA agora: ' + (err.message || String(err)));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPNG = () => {
    if (!canvasRef.current || !selectedPost) return;
    setIsExportingImage(true);
    try {
      const slide = selectedPost.slides[activeSlideIndex] || selectedPost.slides[0];
      drawPostToCanvas(
        canvasRef.current,
        selectedPost,
        slide,
        activeSlideIndex,
        selectedPost.slides.length,
        1
      );
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `simplepsi-${selectedPost.id}-slide-${activeSlideIndex + 1}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsExportingImage(false);
    }
  };

  const handleExportVideoReel = async () => {
    if (!canvasRef.current || !selectedPost) return;
    const canvas = canvasRef.current;
    if (typeof (canvas as any).captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      alert('Seu navegador não suporta gravação direta de vídeo WebM. Use o botão Baixar Arte PNG.');
      return;
    }

    setIsRecordingReel(true);
    setIsPlayingReelPreview(false);

    try {
      const stream = (canvas as any).captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4500000 });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `simplepsi-reel-${selectedPost.id}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setIsRecordingReel(false);
        setReelProgress(1);
      };

      recorder.start();

      const slide = selectedPost.slides[activeSlideIndex] || selectedPost.slides[0];
      const totalFrames = 150; // 5 segundos a 30fps
      for (let f = 0; f <= totalFrames; f++) {
        const progress = f / totalFrames;
        setReelProgress(progress);
        drawPostToCanvas(canvas, selectedPost, slide, activeSlideIndex, selectedPost.slides.length, progress);
        await new Promise(r => setTimeout(r, 33));
      }

      recorder.stop();
    } catch (err) {
      console.error('Erro ao gravar vídeo:', err);
      setIsRecordingReel(false);
    }
  };

  const handleCopyCaption = () => {
    if (!selectedPost) return;
    const fullText = `${selectedPost.caption}\n\n${selectedPost.hashtags.join(' ')}`;
    navigator.clipboard.writeText(fullText);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const filteredPosts = posts.filter(p => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'approved') return p.status === 'approved' || p.status === 'published';
    return p.status === statusFilter;
  });

  const pendingCount = posts.filter(p => p.status === 'pending').length;
  const approvedCount = posts.filter(p => p.status === 'approved' || p.status === 'published').length;

  return (
    <div className="space-y-6">
      {/* Barra de Controle Compacta */}
      <div className="px-4 py-3 rounded-2xl bg-card border border-white/5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-primary/15 text-primary">
            <Instagram size={16} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-text-main">@simplepsi.app</h3>
            <span className="text-[11px] text-text-muted">
              {pendingCount} pendentes • {approvedCount} aprovados
            </span>
          </div>
        </div>

        {/* Controles rápidos de frequência, modo de aprovação e Meta Business */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-background/80 border border-white/10 flex items-center gap-2">
            <Clock size={13} className="text-primary" />
            <select
              value={frequency}
              onChange={e => {
                const val = e.target.value as any;
                setFrequency(val);
                saveToFirestore(posts, val, metaAccessToken, igAccountId, approvalMode, publishHourBRT);
              }}
              className="bg-transparent text-xs font-bold text-text-main focus:outline-none cursor-pointer"
            >
              <option value="every_other_day" className="bg-card">3x/Semana (Ter/Qui/Sáb • 12h)</option>
              <option value="3x_week" className="bg-card">2x/Semana (Ter/Qui • 12h)</option>
              <option value="manual" className="bg-card">Pausado (Só Manual)</option>
            </select>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-background/80 border border-white/10 flex items-center gap-2">
            <Sliders size={13} className="text-primary" />
            <select
              value={approvalMode}
              onChange={e => {
                const val = e.target.value as PublishApprovalMode;
                setApprovalMode(val);
                saveToFirestore(posts, frequency, metaAccessToken, igAccountId, val, publishHourBRT);
              }}
              className="bg-transparent text-xs font-bold text-text-main focus:outline-none cursor-pointer"
              title="Define se o Cron só publica os que você clicou em Aprovar ou se publica automaticamente o próximo da fila"
            >
              <option value="only_approved" className="bg-card">Modo: Só Postar se eu Aprovar</option>
              <option value="full_autopilot" className="bg-card">Modo: 100% Automático (Auto-Aprovar)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowMetaSetup(!showMetaSetup)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 ${
              metaConnected
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-background/80 border-white/10 text-text-muted hover:text-text-main'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${metaConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {metaConnected ? `Meta API: @${igUsername || 'simplepsi.app'}` : 'Conectar Meta Business'}
          </button>
        </div>
      </div>

      {/* Painel Expansível de Conexão Meta Business (App Simple Psi) */}
      {showMetaSetup && (
        <div className="p-4 rounded-2xl bg-card border border-primary/40 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                Conexão Meta Business Suite • App "Simple Psi" (ID: 963837646107759)
              </h4>
              <p className="text-[11px] text-text-muted mt-0.5">
                Seu token atual do WhatsApp já pertence ao Usuário do Sistema da Simple Psi. Basta liberar as permissões de Instagram nele.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowMetaSetup(false)}
              className="text-xs text-text-muted hover:text-text-main font-bold"
            >
              Fechar ✕
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Passo a passo rápido de 3 passos no Meta Business */}
            <div className="lg:col-span-5 p-3.5 rounded-xl bg-background/70 border border-white/5 space-y-2 text-xs">
              <span className="font-bold text-text-main block">Como liberar no seu Meta Business (2 min):</span>
              <ol className="space-y-1.5 text-[11px] text-text-muted list-decimal list-inside">
                <li>
                  Em <strong className="text-text-main">developers.facebook.com/apps/963837646107759</strong>, clique em <strong className="text-text-main">Adicionar Produto → Instagram Graph API</strong>.
                </li>
                <li>
                  Em <strong className="text-text-main">business.facebook.com/settings</strong> → <strong className="text-text-main">Usuários do Sistema</strong>, atribua a <strong className="text-text-main">Página do Facebook</strong> e a <strong className="text-text-main">Conta do Instagram @simplepsi.app</strong> a esse usuário.
                </li>
                <li>
                  Clique em <strong className="text-text-main">Gerar novo token</strong> marcando (além das 2 de WhatsApp):
                  <div className="flex flex-wrap gap-1 mt-1">
                    <code className="px-1.5 py-0.5 rounded bg-primary/15 text-primary text-[10px]">instagram_basic</code>
                    <code className="px-1.5 py-0.5 rounded bg-primary/15 text-primary text-[10px]">instagram_content_publish</code>
                    <code className="px-1.5 py-0.5 rounded bg-primary/15 text-primary text-[10px]">pages_show_list</code>
                    <code className="px-1.5 py-0.5 rounded bg-primary/15 text-primary text-[10px]">pages_read_engagement</code>
                  </div>
                </li>
              </ol>
            </div>

            {/* Campos de Token e Auto-Descoberta */}
            <div className="lg:col-span-7 space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-text-muted mb-1">
                  Access Token do Usuário do Sistema (Meta Graph API)
                </label>
                <input
                  type="password"
                  value={metaAccessToken}
                  onChange={e => setMetaAccessToken(e.target.value)}
                  placeholder="EAANsmvCEdG8B..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-white/10 text-xs text-text-main font-mono focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-7">
                  <label className="block text-[10px] font-bold uppercase text-text-muted mb-1">
                    Instagram Business Account ID (Descoberto automaticamente ou manual)
                  </label>
                  <input
                    type="text"
                    value={igAccountId}
                    onChange={e => setIgAccountId(e.target.value)}
                    placeholder="Ex: 17841400000000000"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-white/10 text-xs text-text-main font-mono focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-5">
                  <button
                    type="button"
                    onClick={handleVerifyAndDiscoverMeta}
                    disabled={isVerifyingMeta}
                    className="w-full py-2 px-3 rounded-xl bg-primary text-[#181615] font-black text-xs hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                  >
                    {isVerifyingMeta ? (
                      <>
                        <RefreshCw size={13} className="animate-spin" />
                        Verificando na Meta...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} />
                        Testar & Detectar @simplepsi.app
                      </>
                    )}
                  </button>
                </div>
              </div>

              {metaStatusMsg && (
                <div className="p-2.5 rounded-xl bg-background border border-white/10 text-[11px] text-text-main">
                  {metaStatusMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Criador Rápido */}
      <div className="bg-card border border-white/5 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
          <div className="lg:col-span-5">
            <input
              type="text"
              value={customIdeaPrompt}
              onChange={e => setCustomIdeaPrompt(e.target.value)}
              placeholder="Ex: Faz um post sobre o planejamento do baralho de TCC ou sobre a dúvida do CNPJ técnico..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-white/10 text-xs text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value as PostCategory)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-white/10 text-xs font-bold text-text-main focus:outline-none focus:border-primary"
            >
              <option value="feature">Funcionalidade do App</option>
              <option value="clinical_tip">Baralhos & Prática Clínica</option>
              <option value="tax_2027">CNPJ & Tributário 2027</option>
              <option value="pain_point">Dor de Gestão / Rotina</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={selectedFormat}
              onChange={e => setSelectedFormat(e.target.value as PostFormat)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-white/10 text-xs font-bold text-text-main focus:outline-none focus:border-primary"
            >
              <option value="carousel">Carrossel (2-3 telas)</option>
              <option value="single">Card Único (Feed)</option>
              <option value="reel">Vídeo Curto (Reels)</option>
            </select>
          </div>

          <div className="lg:col-span-3 flex gap-2">
            <button
              type="button"
              onClick={() => handleGenerateNewPost()}
              disabled={isGenerating}
              className="w-full px-4 py-2.5 rounded-xl bg-primary text-[#181615] font-black text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/15 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Montando Arte & Legenda...
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  {customIdeaPrompt.trim() ? 'Gerar Post Agora' : 'Gerar Sugestão Automática'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pílulas de ideias rápidas clicáveis */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted mr-1">
            Temas rápidos:
          </span>
          {QUICK_IDEA_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setCustomIdeaPrompt(preset);
                handleGenerateNewPost(preset);
              }}
              disabled={isGenerating}
              className="px-2.5 py-1 rounded-lg bg-background/70 hover:bg-primary/15 border border-white/5 hover:border-primary/30 text-[11px] text-text-muted hover:text-text-main transition-all"
            >
              + {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Principal: Fila à Esquerda + Preview Visual e Editor à Direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUNA ESQUERDA: FILA DE APROVAÇÃO (5 colunas) */}
        <div className="lg:col-span-5 bg-card border border-white/5 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div>
              <h4 className="text-sm font-bold text-text-main">Fila de Publicação</h4>
              <p className="text-[11px] text-text-muted">
                {pendingCount} aguardando sua aprovação • {approvedCount} agendados
              </p>
            </div>

            <div className="flex gap-1 bg-background p-1 rounded-xl border border-white/5">
              {(['all', 'pending', 'approved', 'rejected'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                    statusFilter === st ? 'bg-primary text-[#181615]' : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  {st === 'all'
                    ? 'Todos'
                    : st === 'pending'
                    ? 'Pendentes'
                    : st === 'approved'
                    ? 'Aprovados / Postados'
                    : 'Recusados'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredPosts.map(post => {
              const isSelected = post.id === selectedPost?.id;
              const catInfo = CATEGORY_LABELS[post.category] || CATEGORY_LABELS.feature;

              return (
                <div
                  key={post.id}
                  onClick={() => {
                    setSelectedPostId(post.id);
                    setActiveSlideIndex(0);
                    setIsPlayingReelPreview(post.format === 'reel');
                  }}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2.5 ${
                    isSelected
                      ? 'bg-primary/10 border-primary/50 shadow-md'
                      : 'bg-background/50 border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${catInfo.badgeBg}`}>
                      {catInfo.label}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-white/5 text-[10px] font-bold text-text-muted flex items-center gap-1">
                        {post.format === 'reel' ? (
                          <>
                            <Video size={10} /> Reels
                          </>
                        ) : post.format === 'carousel' ? (
                          <>
                            <Layers size={10} /> {post.slides.length} telas
                          </>
                        ) : (
                          <>
                            <ImageIcon size={10} /> Post
                          </>
                        )}
                      </span>

                      {post.status === 'published' && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500 text-[#181615] text-[10px] font-black">
                          ✓ Postado
                        </span>
                      )}
                      {post.status === 'approved' && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          Aprovado
                        </span>
                      )}
                      {post.status === 'pending' && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                          Para Avaliar
                        </span>
                      )}
                      {post.status === 'rejected' && (
                        <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 text-[10px] font-bold">
                          Recusado
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-text-main line-clamp-1">{post.title}</h5>
                    <p className="text-[11px] text-text-muted line-clamp-2 mt-0.5">
                      {post.slides[0]?.headline}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-white/5">
                    <span className="text-[10px] text-text-muted flex items-center gap-1">
                      <Calendar size={11} className="text-primary" />
                      {post.status === 'published' ? 'Publicado no Instagram' : post.scheduledFor}
                    </span>

                    <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(post.id, 'approved')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${
                          post.status === 'approved' || post.status === 'published'
                            ? 'bg-emerald-500 text-[#181615]'
                            : 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                        }`}
                      >
                        <CheckCircle2 size={11} />
                        {post.status === 'published' ? 'Postado' : 'Aprovar'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(post.id, 'rejected')}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${
                          post.status === 'rejected'
                            ? 'bg-red-500 text-white'
                            : 'bg-red-500/10 text-red-300 hover:bg-red-500/20'
                        }`}
                      >
                        <XCircle size={11} />
                        Recusar
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePost(post.id)}
                        className="p-1 rounded-lg text-text-muted hover:text-red-400 transition-colors"
                        title="Excluir da fila"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* COLUNA DIREITA: PREVIEW DO POST (1080x1350) + LEGENDA + EDIÇÃO (7 colunas) */}
        {selectedPost && (
          <div className="lg:col-span-7 bg-card border border-white/5 rounded-2xl p-5 space-y-5">
            {/* Barra de ferramentas superior do Post Selecionado */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
              <h4 className="text-sm font-bold text-text-main">{selectedPost.title}</h4>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCycleTheme}
                  className="px-3 py-1.5 rounded-xl bg-background border border-white/10 hover:border-primary text-xs font-bold text-text-main flex items-center gap-1.5 transition-all"
                >
                  <Palette size={13} className="text-primary" />
                  Cor: {THEME_CONFIGS[selectedPost.themeStyle].name}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPNG}
                  disabled={isExportingImage}
                  className="px-3 py-1.5 rounded-xl bg-background border border-white/10 hover:border-primary text-xs font-bold text-text-main flex items-center gap-1.5 transition-all"
                >
                  <Download size={13} className="text-primary" />
                  Baixar Arte PNG
                </button>

                <button
                  type="button"
                  onClick={handleExportVideoReel}
                  disabled={isRecordingReel}
                  className="px-3 py-1.5 rounded-xl bg-primary/15 border border-primary/40 hover:bg-primary/25 text-xs font-bold text-primary flex items-center gap-1.5 transition-all"
                >
                  <Video size={13} />
                  {isRecordingReel ? 'Gravando Vídeo (5s)...' : 'Gerar Vídeo Reels (.webm)'}
                </button>
                <button
                  type="button"
                  onClick={handlePublishToInstagramNow}
                  disabled={isPublishingLive}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 text-[#181615] hover:opacity-90 text-xs font-black flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/10"
                >
                  <Send size={13} />
                  {isPublishingLive ? 'Publicando na Meta...' : 'Postar Agora no Insta'}
                </button>
              </div>
            </div>

            {/* Área Central: Mockup do Celular/Feed + Editor Rápido de Texto */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* Preview Visual Renderizado em Canvas 1080x1350 */}
              <div className="md:col-span-6 flex flex-col items-center space-y-3">
                <div className="relative w-full max-w-[340px] aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black">
                  <canvas
                    ref={canvasRef}
                    width={1080}
                    height={1350}
                    className="w-full h-full object-contain"
                  />

                  {/* Controles sobrepostos se for Carrossel ou Reels */}
                  {selectedPost.slides.length > 1 && (
                    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                      <button
                        type="button"
                        onClick={() => setActiveSlideIndex(Math.max(0, activeSlideIndex - 1))}
                        disabled={activeSlideIndex === 0}
                        className="p-1 text-white disabled:opacity-30"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span className="text-[11px] font-bold text-white">
                        Slide {activeSlideIndex + 1} de {selectedPost.slides.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIndex(Math.min(selectedPost.slides.length - 1, activeSlideIndex + 1))
                        }
                        disabled={activeSlideIndex === selectedPost.slides.length - 1}
                        className="p-1 text-white disabled:opacity-30"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}

                  {selectedPost.format === 'reel' && (
                    <button
                      type="button"
                      onClick={() => setIsPlayingReelPreview(!isPlayingReelPreview)}
                      className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 border border-white/15"
                    >
                      {isPlayingReelPreview ? <Pause size={11} /> : <Play size={11} />}
                      {isPlayingReelPreview ? 'Pausar Animação' : 'Testar Animação Reels'}
                    </button>
                  )}
                </div>

                {/* Botões de Decisão Rápida embaixo da arte */}
                <div className="flex items-center gap-2 w-full max-w-[340px]">
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedPost.id, 'approved')}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                      selectedPost.status === 'approved' || selectedPost.status === 'published'
                        ? 'bg-emerald-500 text-[#181615] shadow-lg shadow-emerald-500/20'
                        : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
                    }`}
                  >
                    <CheckCircle2 size={15} />
                    {selectedPost.status === 'published'
                      ? 'Postado no Instagram'
                      : selectedPost.status === 'approved'
                      ? 'Aprovado p/ Postar'
                      : 'Aprovar Post'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedPost.id, 'rejected')}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                      selectedPost.status === 'rejected'
                        ? 'bg-red-500 text-white'
                        : 'bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20'
                    }`}
                  >
                    <XCircle size={15} />
                    Recusar
                  </button>
                </div>
              </div>

              {/* Editor Ao Vivo da Arte e da Legenda */}
              <div className="md:col-span-6 space-y-4">
                <div className="p-3.5 rounded-xl bg-background/70 border border-white/5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      Slide {activeSlideIndex + 1}
                    </span>

                    <div className="flex items-center gap-2">
                      <select
                        value={
                          selectedPost.slides[activeSlideIndex]?.layoutVariant ||
                          (selectedPost.category === 'clinical_tip'
                            ? 'deck_card_preview'
                            : selectedPost.category === 'tax_2027'
                            ? 'tax_comparison_widget'
                            : selectedPost.category === 'pain_point'
                            ? 'whatsapp_flow_preview'
                            : 'ui_app_screenshot')
                        }
                        onChange={e => {
                          const val = e.target.value as SlideLayoutVariant;
                          const updatedSlides = selectedPost.slides.map((s, idx) =>
                            idx === activeSlideIndex ? { ...s, layoutVariant: val } : s
                          );
                          const updated = posts.map(p =>
                            p.id === selectedPost.id
                              ? { ...p, slides: updatedSlides, renderedJpegs: undefined }
                              : p
                          );
                          setPosts(updated);
                        }}
                        className="px-2 py-1 rounded-lg bg-card border border-white/10 text-[10px] font-bold text-text-main focus:outline-none focus:border-primary"
                        title="Estilo visual do componente na arte"
                      >
                        <option value="ui_app_screenshot">Mockup: Tela do Sistema</option>
                        <option value="deck_card_preview">Mockup: 1 Carta do Baralho</option>
                        <option value="tax_comparison_widget">Mockup: Comparador CPF vs CNPJ</option>
                        <option value="pricing_value_card">Mockup: Custo-Benefício & Planos</option>
                      </select>

                      {selectedPost.format === 'carousel' && (
                      <button
                        type="button"
                        onClick={() => {
                          const newSlides = [
                            ...selectedPost.slides,
                            {
                              badge: 'PASSO PRÁTICO • SIMPLEPSI',
                              headline: 'Novo slide explicativo',
                              subheadline: 'Edite os textos abaixo e veja o resultado ao vivo no card.',
                              highlightBoxTitle: 'DESTAQUES:',
                              highlightBoxItems: ['• Ponto 1', '• Ponto 2'],
                              footerNote: 'simplepsi.com.br'
                            }
                          ];
                          const updated = posts.map(p =>
                            p.id === selectedPost.id ? { ...p, slides: newSlides } : p
                          );
                          setPosts(updated);
                          setActiveSlideIndex(newSlides.length - 1);
                          saveToFirestore(updated);
                        }}
                        className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
                      >
                        <Plus size={11} /> Adicionar Slide
                      </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-muted uppercase mb-1">
                      Título Principal da Arte
                    </label>
                    <textarea
                      rows={2}
                      value={selectedPost.slides[activeSlideIndex]?.headline || ''}
                      onChange={e => {
                        const val = e.target.value;
                        const updatedSlides = selectedPost.slides.map((s, idx) =>
                          idx === activeSlideIndex ? { ...s, headline: val } : s
                        );
                        const updated = posts.map(p =>
                          p.id === selectedPost.id ? { ...p, slides: updatedSlides, renderedJpegs: undefined } : p
                        );
                        setPosts(updated);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-card border border-white/10 text-xs text-text-main focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-muted uppercase mb-1">
                      Subtítulo / Explicação
                    </label>
                    <textarea
                      rows={2}
                      value={selectedPost.slides[activeSlideIndex]?.subheadline || ''}
                      onChange={e => {
                        const val = e.target.value;
                        const updatedSlides = selectedPost.slides.map((s, idx) =>
                          idx === activeSlideIndex ? { ...s, subheadline: val } : s
                        );
                        const updated = posts.map(p =>
                          p.id === selectedPost.id ? { ...p, slides: updatedSlides, renderedJpegs: undefined } : p
                        );
                        setPosts(updated);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-card border border-white/10 text-xs text-text-main focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-text-muted uppercase mb-1">
                      Tópicos do Card Interno (1 por linha)
                    </label>
                    <textarea
                      rows={3}
                      value={(selectedPost.slides[activeSlideIndex]?.highlightBoxItems || []).join('\n')}
                      onChange={e => {
                        const lines = e.target.value.split('\n');
                        const updatedSlides = selectedPost.slides.map((s, idx) =>
                          idx === activeSlideIndex ? { ...s, highlightBoxItems: lines } : s
                        );
                        const updated = posts.map(p =>
                          p.id === selectedPost.id ? { ...p, slides: updatedSlides, renderedJpegs: undefined } : p
                        );
                        setPosts(updated);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-card border border-white/10 text-xs text-text-main focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                {/* Legenda do Instagram */}
                <div className="p-3.5 rounded-xl bg-background/70 border border-white/5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-text-main flex items-center gap-1.5">
                      <FileText size={13} className="text-primary" />
                      Legenda Pronta & Hashtags
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCaption}
                      className="px-2.5 py-1 rounded-lg bg-card border border-white/10 hover:border-primary text-[11px] font-bold text-text-main flex items-center gap-1 transition-all"
                    >
                      {copiedCaption ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      {copiedCaption ? 'Copiada!' : 'Copiar Legenda'}
                    </button>
                  </div>

                  <textarea
                    rows={6}
                    value={selectedPost.caption}
                    onChange={e => {
                      const val = e.target.value;
                      const updated = posts.map(p =>
                        p.id === selectedPost.id ? { ...p, caption: val } : p
                      );
                      setPosts(updated);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-card border border-white/10 text-xs text-text-main leading-relaxed focus:outline-none focus:border-primary"
                  />

                  <div className="flex flex-wrap gap-1 pt-1">
                    {selectedPost.hashtags.map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Renderiza o Post Editorial da SimplePsi diretamente num Canvas 1080x1350
 * (Zero cara de IA genérica — tipografia limpa, grid editorial e card UI nativo da SimplePsi)
 */
function drawPostToCanvas(
  canvas: HTMLCanvasElement,
  post: InstagramPostItem,
  slide: InstagramSlide,
  slideIndex: number,
  totalSlides: number,
  animProgress = 1
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = 1080;
  const H = 1350;
  const theme = THEME_CONFIGS[post.themeStyle] || THEME_CONFIGS.cream_editorial;

  // Ease out cubic for smooth Reels entrance animation
  const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const pHeader = ease(Math.min(1, animProgress * 2.2));
  const pTitle = ease(Math.min(1, Math.max(0, (animProgress - 0.1) * 2.0)));
  const pCard = ease(Math.min(1, Math.max(0, (animProgress - 0.25) * 1.8)));

  // 1. Background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle organic glow in top-right and bottom-left
  const grad = ctx.createRadialGradient(W * 0.85, H * 0.12, 40, W * 0.85, H * 0.12, 520);
  grad.addColorStop(0, theme.accentSoft);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Editorial subtle grid frame border
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, 48, 48, W - 96, H - 96, 36);
  ctx.stroke();

  // 2. Top Brand Header
  ctx.save();
  ctx.globalAlpha = pHeader;
  const padX = 96;
  const topY = 118;

  // Brand dot + SimplePsi wordmark
  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.arc(padX + 14, topY - 8, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.textMain;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('SimplePsi', padX + 38, topY + 2);

  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 22px Outfit, sans-serif';
  ctx.fillText('•  Prática & Gestão Clínica', padX + 205, topY + 1);

  // Slide counter pill on top right
  if (totalSlides > 1) {
    const pillText = `${slideIndex + 1} / ${totalSlides}`;
    ctx.fillStyle = theme.accentSoft;
    roundRect(ctx, W - padX - 110, topY - 30, 110, 44, 22);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 22px Outfit, sans-serif';
    ctx.fillText(pillText, W - padX - 80, topY);
  }
  ctx.restore();

  // 3. Category Badge Pill
  ctx.save();
  ctx.globalAlpha = pTitle;
  const badgeY = 215 + (1 - pTitle) * 25;
  ctx.font = 'bold 21px Outfit, sans-serif';
  const badgeText = (slide.badge || 'SIMPLEPSI • PRÁTICA CLÍNICA').toUpperCase();
  const badgeWidth = Math.min(W - padX * 2, ctx.measureText(badgeText).width + 44);

  ctx.fillStyle = theme.accentSoft;
  roundRect(ctx, padX, badgeY, badgeWidth, 48, 14);
  ctx.fill();

  ctx.fillStyle = theme.accent;
  ctx.fillText(badgeText, padX + 22, badgeY + 31);

  // 4. Main Headline (Editorial Serif)
  ctx.fillStyle = theme.textMain;
  ctx.font = 'bold 62px Georgia, serif';
  const headlineEndY = wrapText(
    ctx,
    slide.headline || '',
    padX,
    badgeY + 125,
    W - padX * 2,
    76
  );

  // 5. Subheadline
  ctx.fillStyle = theme.textMuted;
  ctx.font = '400 32px Outfit, sans-serif';
  const subEndY = wrapText(
    ctx,
    slide.subheadline || '',
    padX,
    headlineEndY + 28,
    W - padX * 2,
    46
  );
  ctx.restore();

  // 6. Visual Widget / UI Mockup Area (Diversified by Category & LayoutVariant)
  ctx.save();
  ctx.globalAlpha = pCard;
  const cardY = Math.max(subEndY + 38, 635) + (1 - pCard) * 35;
  const cardW = W - padX * 2;
  const cardH = Math.min(475, H - cardY - 155);

  const variant: SlideLayoutVariant =
    slide.layoutVariant ||
    (post.category === 'clinical_tip'
      ? 'deck_card_preview'
      : post.category === 'tax_2027'
      ? 'tax_comparison_widget'
      : post.category === 'pain_point'
      ? 'whatsapp_flow_preview'
      : 'ui_app_screenshot');

  if (variant === 'deck_card_preview') {
    // MOCKUP DE CARTA DO BARALHO TERAPÊUTICO + ROTEIRO
    // 1. Sombra da carta inclinada/destacada
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    roundRect(ctx, padX + 8, cardY + 12, cardW, cardH, 30);
    ctx.fill();

    // 2. Corpo da Carta Terapêutica
    ctx.fillStyle = theme.cardBg;
    roundRect(ctx, padX, cardY, cardW, cardH, 30);
    ctx.fill();

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3;
    roundRect(ctx, padX, cardY, cardW, cardH, 30);
    ctx.stroke();

    // Moldura interna tracejada / editorial de carta de baralho
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 1.5;
    roundRect(ctx, padX + 22, cardY + 22, cardW - 44, cardH - 44, 20);
    ctx.stroke();

    // Topo da Carta: Tag da Carta + Selo SimplePsi Deck
    ctx.fillStyle = theme.accentSoft;
    roundRect(ctx, padX + 44, cardY + 44, 430, 42, 12);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 20px Outfit, sans-serif';
    ctx.fillText(
      (slide.deckCardTag || slide.highlightBoxTitle || 'CARTA #14 • BARALHO CLÍNICO TCC').toUpperCase(),
      padX + 62,
      cardY + 72
    );

    // Pergunta clínica em destaque no centro da carta (aspas serifadas)
    ctx.fillStyle = theme.textMain;
    ctx.font = 'italic bold 36px Georgia, serif';
    const questionText =
      slide.deckCardQuestion ||
      (slide.highlightBoxItems && slide.highlightBoxItems[0]) ||
      '"Se esse pensamento automático for 100% verdade, o que ele diz sobre você?"';
    const qEndY = wrapText(ctx, questionText, padX + 48, cardY + 142, cardW - 96, 48);

    // Divisor fino
    ctx.strokeStyle = theme.cardBorder;
    ctx.beginPath();
    ctx.moveTo(padX + 48, qEndY + 16);
    ctx.lineTo(padX + cardW - 48, qEndY + 16);
    ctx.stroke();

    // Aplicação na sessão (bullets abaixo da pergunta da carta)
    ctx.fillStyle = theme.textMuted;
    ctx.font = '500 25px Outfit, sans-serif';
    let itemY = qEndY + 56;
    const items = slide.highlightBoxItems || [];
    for (let i = 0; i < items.length; i++) {
      if (itemY > cardY + cardH - 36) break;
      itemY = wrapText(ctx, items[i], padX + 48, itemY, cardW - 96, 36) + 10;
    }
  } else if (variant === 'tax_comparison_widget') {
    // MOCKUP DA BÚSSOLA TRIBUTÁRIA 2027 (Comparativo Visual Lado a Lado / Barras)
    ctx.fillStyle = theme.cardBg;
    roundRect(ctx, padX, cardY, cardW, cardH, 28);
    ctx.fill();
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 2;
    roundRect(ctx, padX, cardY, cardW, cardH, 28);
    ctx.stroke();

    // Barra superior de janela do Simulador
    ctx.fillStyle = theme.accentSoft;
    roundRect(ctx, padX + 24, cardY + 24, cardW - 48, 52, 14);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 21px Outfit, sans-serif';
    ctx.fillText(
      (slide.highlightBoxTitle || 'SIMULADOR • BÚSSOLA TRIBUTÁRIA SIMPLEPSI').toUpperCase(),
      padX + 46,
      cardY + 57
    );

    // 2 Mini Cards Comparativos (CPF Carnê-Leão vs CNPJ Fator R)
    const boxW = (cardW - 72) / 2;
    const boxY = cardY + 96;
    const boxH = 128;

    // Box 1: CPF
    ctx.fillStyle = 'rgba(220, 80, 60, 0.10)';
    roundRect(ctx, padX + 24, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.fillStyle = '#E06C5A';
    ctx.font = 'bold 20px Outfit, sans-serif';
    ctx.fillText('CPF • CARNÊ-LEÃO', padX + 46, boxY + 38);
    ctx.fillStyle = theme.textMain;
    ctx.font = 'bold 38px Georgia, serif';
    ctx.fillText('Até 27,5%', padX + 46, boxY + 86);
    ctx.fillStyle = theme.textMuted;
    ctx.font = '400 18px Outfit, sans-serif';
    ctx.fillText('Sem Livro Caixa otimizado', padX + 46, boxY + 112);

    // Box 2: CNPJ Fator R
    ctx.fillStyle = theme.accentSoft;
    roundRect(ctx, padX + 48 + boxW, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 20px Outfit, sans-serif';
    ctx.fillText('CNPJ • ANEXO III (FATOR R)', padX + 70 + boxW, boxY + 38);
    ctx.fillStyle = theme.textMain;
    ctx.font = 'bold 38px Georgia, serif';
    ctx.fillText('A partir de 6%', padX + 70 + boxW, boxY + 86);
    ctx.fillStyle = theme.textMuted;
    ctx.font = '400 18px Outfit, sans-serif';
    ctx.fillText('Com pró-labore ≥ 28%', padX + 70 + boxW, boxY + 112);

    // Bullets explicativos embaixo dos boxes
    ctx.fillStyle = theme.textMain;
    ctx.font = '500 26px Outfit, sans-serif';
    let itemY = boxY + boxH + 46;
    const items = slide.highlightBoxItems || [];
    for (let i = 0; i < items.length; i++) {
      if (itemY > cardY + cardH - 28) break;
      itemY = wrapText(ctx, items[i], padX + 36, itemY, cardW - 72, 37) + 10;
    }
  } else if (variant === 'pricing_value_card') {
    // MOCKUP DE PROPOSTA DE VALOR & CUSTO-BENEFÍCIO
    ctx.fillStyle = theme.cardBg;
    roundRect(ctx, padX, cardY, cardW, cardH, 28);
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.5;
    roundRect(ctx, padX, cardY, cardW, cardH, 28);
    ctx.stroke();

    // Header badge com valor de investimento
    ctx.fillStyle = theme.accentSoft;
    roundRect(ctx, padX + 32, cardY + 28, cardW - 64, 92, 20);
    ctx.fill();

    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 21px Outfit, sans-serif';
    ctx.fillText('INVESTIMENTO MENOR QUE MEIA SESSÃO CLÍNICA', padX + 56, cardY + 62);

    ctx.fillStyle = theme.textMain;
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillText('A partir de R$ 49,90/mês  •  7 dias grátis', padX + 56, cardY + 102);

    ctx.fillStyle = theme.textMain;
    ctx.font = '500 27px Outfit, sans-serif';
    let itemY = cardY + 166;
    const items = slide.highlightBoxItems || [];
    for (let i = 0; i < items.length; i++) {
      if (itemY > cardY + cardH - 32) break;
      itemY = wrapText(ctx, items[i], padX + 46, itemY, cardW - 92, 39) + 12;
    }
  } else {
    // MOCKUP DE JANELA DO SISTEMA SIMPLEPSI (Print Estilizado com Barra de Janela macOS/SaaS)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    roundRect(ctx, padX + 6, cardY + 10, cardW, cardH, 26);
    ctx.fill();

    ctx.fillStyle = theme.cardBg;
    roundRect(ctx, padX, cardY, cardW, cardH, 26);
    ctx.fill();

    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 2;
    roundRect(ctx, padX, cardY, cardW, cardH, 26);
    ctx.stroke();

    // Barra de topo da janela do aplicativo (3 bolinhas + URL da feature)
    ctx.fillStyle = theme.bgSecondary;
    roundRect(ctx, padX + 2, cardY + 2, cardW - 4, 58, 24);
    ctx.fill();

    const dotColors = ['#E06C5A', '#E5C07B', '#8DA693'];
    dotColors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(padX + 34 + idx * 24, cardY + 31, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = theme.accent;
    ctx.font = 'bold 21px Outfit, sans-serif';
    ctx.fillText(
      (slide.highlightBoxTitle || 'TELA DO SISTEMA • SIMPLEPSI.COM.BR').toUpperCase(),
      padX + 118,
      cardY + 38
    );

    // Conteúdo dentro da janela do sistema (Cards internos com check/passo)
    let itemY = cardY + 104;
    const items = slide.highlightBoxItems || [];
    for (let i = 0; i < items.length; i++) {
      if (itemY > cardY + cardH - 42) break;

      // Mini pill background para cada linha da interface
      ctx.fillStyle = theme.accentSoft;
      roundRect(ctx, padX + 32, itemY - 30, cardW - 64, 78, 16);
      ctx.fill();

      ctx.fillStyle = theme.textMain;
      ctx.font = '500 26px Outfit, sans-serif';
      itemY = wrapText(ctx, items[i], padX + 54, itemY + 4, cardW - 108, 36) + 34;
    }
  }
  ctx.restore();

  // 7. Bottom Footer Bar
  const footerY = H - 102;
  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 24px Outfit, sans-serif';
  ctx.fillText(
    slide.footerNote || 'simplepsi.com.br  •  Feito para psicólogos clínicos',
    padX,
    footerY
  );

  ctx.fillStyle = theme.accent;
  ctx.font = 'bold 24px Outfit, sans-serif';
  const handleText = '@simplepsi.app';
  const handleW = ctx.measureText(handleText).width;
  ctx.fillText(handleText, W - padX - handleW, footerY);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}
