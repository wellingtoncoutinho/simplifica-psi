import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import {
  Compass,
  Calculator,
  CheckCircle2,
  Circle,
  AlertTriangle,
  ShieldCheck,
  Copy,
  Check,
  HelpCircle,
  Building2,
  UserCheck,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Percent,
  Award,
  MessageSquare,
  Send,
  Bot,
  User as UserIcon,
  Loader2,
  Trash2,
  Lock
} from 'lucide-react';
import { cn } from '../lib/utils';
import { generateGeminiContentWithFallback, getGeminiApiKey } from '../lib/gemini';

interface TaxCompass2027ViewProps {
  monthlyReceived: number;
  monthlyPredicted: number;
  monthlyExpenses: number;
  annualReceivedEstimate?: number;
}

interface ChecklistStep {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  actionTip?: string;
  copyValue?: string;
  copyLabel?: string;
  externalUrl?: string;
  externalLabel?: string;
  warningText?: string;
}

interface TaxChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const QUICK_AI_QUESTIONS = [
  'Com o meu faturamento simulado, preciso abrir o CNPJ Técnico 413-8?',
  'Como funciona na prática o desconto de 60% da Psicologia na nota fiscal?',
  'Qual a diferença entre o Receita Saúde e a nova NFS-e com CNPJ Técnico?',
  'Quando vale mais a pena sair do CPF (413-8) e abrir uma ME no Simples Nacional?',
  'Se eu atender online de casa, qual endereço coloco no cadastro 413-8?'
];

const CHECKLIST_STEPS: ChecklistStep[] = [
  {
    id: 'step_regime',
    title: '1. Verificar Enquadramento Anual (Limite de R$ 40.500/ano)',
    subtitle: 'Descubra se você é Nanoempreendedor isento ou contribuinte obrigatório',
    badge: 'Diagnóstico',
    description:
      'Pela Lei Complementar nº 214/2025 e Ato Conjunto RFB/CGIBS nº 6/2026, o psicólogo autônomo (CPF) que fatura até R$ 40.500,00 por ano (média de R$ 3.375,00/mês) é enquadrado como Nanoempreendedor e fica ISENTO de CBS/IBS e DISPENSADO do CNPJ Técnico até 2028. Acima desse valor no CPF, o cadastro é obrigatório a partir de 01/01/2027.',
    actionTip: 'Use o Termômetro e o Simulador acima para validar sua média mensal exata de atendimentos.'
  },
  {
    id: 'step_govbr',
    title: '2. Garantir Conta Gov.br Nível Prata ou Ouro',
    subtitle: 'Requisito de segurança para acessar o Portal e-CAC e Redesim',
    badge: 'Acesso Digital',
    description:
      'A inscrição no cadastro fiscal de Pessoa Física Contribuinte não exige contador obrigatório, mas requer autenticação Gov.br com selo Prata (via reconhecimento facial ou banco credenciado) ou Ouro (via Certificado Digital ou Biometria TSE).',
    externalUrl: 'https://www.gov.br/governodigital/pt-br/conta-gov-br',
    externalLabel: 'Conferir nível da conta Gov.br'
  },
  {
    id: 'step_crp',
    title: '3. Regularidade no CRP e Definição do Endereço Fiscal',
    subtitle: 'Dados exigidos no formulário de atividade econômica',
    badge: 'Documentação',
    description:
      'Tenha em mãos o seu número de inscrição ativo no Conselho Regional de Psicologia (CRP). Defina também a forma de atuação que será declarada: Atendimento Online / Domicílio Fiscal (sua residência, sem atendimento presencial no local) ou Consultório Físico fixo.',
    actionTip: 'Se você atende 100% online de casa, declare como endereço de correspondência/domicílio fiscal.'
  },
  {
    id: 'step_4138',
    title: '4. Solicitar Inscrição CNPJ Técnico (Natureza Jurídica 413-8)',
    subtitle: 'Cadastro PFAE — Pessoas Físicas Contribuintes da CBS e do IBS',
    badge: 'Ato COCAD nº 96/2026',
    description:
      'No Portal de Serviços da Receita Federal (e-CAC / Redesim), acesse a opção de inscrição para Pessoa Física com Atividade Econômica (PFAE) sob a Natureza Jurídica 413-8. Esse número não cria uma empresa (você continua sendo Pessoa Física), servindo apenas para emissão de NFS-e Nacional e apuração da CBS/IBS.',
    warningText: 'ALERTA ANTI-GOLPE: A emissão do CNPJ Técnico (413-8) na Receita Federal é 100% GRATUITA. Não pague boletos ou taxas de sites intermediários.'
  },
  {
    id: 'step_nbs',
    title: '5. Configurar Código NBS da Psicologia (Desconto de 60%)',
    subtitle: 'Garanta que sua alíquota caia para apenas 40% do imposto padrão',
    badge: 'Redução de 60%',
    description:
      'A Psicologia está no Anexo III da LC 214/2025 como Serviço de Saúde Humana. Porém, o desconto de 60% na CBS e no IBS NÃO é automático se você errar o código na nota fiscal! Você deve parametrizar o código NBS específico de Serviços de Psicologia na emissão da NFS-e.',
    copyValue: '1.2301.98.00',
    copyLabel: 'Copiar Código NBS Psicologia (1.2301.98.00)'
  },
  {
    id: 'step_receita_saude',
    title: '6. Alinhar Receita Saúde (IRPF) + Nota Fiscal Nacional',
    subtitle: 'Como ficam os recibos para os pacientes a partir de 2027',
    badge: 'Rotina Mensal',
    description:
      'O CNPJ Técnico apura apenas o imposto sobre consumo (CBS/IBS). Enquanto você atuar como Pessoa Física (CPF), a obrigação do Carnê-Leão e do Receita Saúde para dedução de Imposto de Renda dos seus pacientes continua existindo até a unificação completa pela Receita Federal.',
    actionTip: 'Na tabela da Gestão Financeira do Simplifica Psi, continue marcando o ícone de Nota Fiscal/Recibo emitido a cada sessão paga!'
  }
];

const FAQ_ITEMS = [
  {
    question: 'O CNPJ Técnico (413-8) me transforma em empresa (PJ)?',
    answer:
      'Não! Você continua sendo Pessoa Física autônoma (tributando Imposto de Renda pelo CPF/Carnê-Leão). O código 413-8 é apenas uma matrícula fiscal para que o sistema nacional consiga calcular a CBS e o IBS sobre os seus serviços com a redução de 60% da saúde.'
  },
  {
    question: 'O desconto da Psicologia é de 30% ou 60%?',
    answer:
      'É de 60%! Muita gente confunde porque outras profissões regulamentadas (como advogados, engenheiros e arquitetos) tiveram redução de apenas 30% (Art. 127 da LC 214/2025). Já a Psicologia entrou no Anexo III como Serviço de Saúde Humana (NBS 1.2301.98.00), garantindo 60% de desconto na alíquota da CBS e do IBS.'
  },
  {
    question: 'Já tenho CNPJ (ME / Simples Nacional). Preciso do CNPJ Técnico?',
    answer:
      'Não! Quem já possui uma empresa aberta (Microempresa/SLU no Simples Nacional) já tem um CNPJ empresarial completo e continua recolhendo seus impostos normalmente pela guia única do Simples Nacional (DAS).'
  },
  {
    question: 'Vale mais a pena ficar no CPF com CNPJ Técnico ou abrir uma PJ no Simples Nacional?',
    answer:
      'Depende do seu faturamento! Até R$ 3.375/mês (Nanoempreendedor), o CPF é muito vantajoso pois é isento de CBS/IBS e paga pouco IRPF. Porém, quando o faturamento passa de R$ 5.000 a R$ 6.000/mês, ficar no CPF obriga você a pagar Carnê-Leão (que chega a 27,5%) + INSS + a nova CBS (~4,5%). Nesse patamar, abrir uma ME no Simples Nacional usando o Fator R (Anexo III, alíquota inicial de 6% que já inclui tudo) costuma gerar uma economia de milhares de reais por ano.'
  }
];

function formatBRL(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value || 0);
}

/**
 * Cálculo progressivo aproximado do IRPF Mensal (Carnê-Leão)
 */
function calculateMonthlyIRPF(taxableBase: number): { tax: number; effectiveRate: number; bracketLabel: string } {
  if (taxableBase <= 2259.20) {
    return { tax: 0, effectiveRate: 0, bracketLabel: 'Isento (0%)' };
  } else if (taxableBase <= 2826.65) {
    const tax = Math.max(0, taxableBase * 0.075 - 169.44);
    return { tax, effectiveRate: (tax / taxableBase) * 100, bracketLabel: 'Faixa 7,5%' };
  } else if (taxableBase <= 3751.05) {
    const tax = Math.max(0, taxableBase * 0.15 - 381.44);
    return { tax, effectiveRate: (tax / taxableBase) * 100, bracketLabel: 'Faixa 15%' };
  } else if (taxableBase <= 4664.68) {
    const tax = Math.max(0, taxableBase * 0.225 - 662.77);
    return { tax, effectiveRate: (tax / taxableBase) * 100, bracketLabel: 'Faixa 22,5%' };
  } else {
    const tax = Math.max(0, taxableBase * 0.275 - 896.00);
    return { tax, effectiveRate: (tax / taxableBase) * 100, bracketLabel: 'Teto 27,5%' };
  }
}

export function TaxCompass2027View({
  monthlyReceived,
  monthlyPredicted,
  monthlyExpenses
}: TaxCompass2027ViewProps) {
  const detectedBaseRevenue = useMemo(() => {
    const candidate = Math.max(monthlyReceived, monthlyPredicted);
    return candidate > 0 ? Math.round(candidate) : 5000;
  }, [monthlyReceived, monthlyPredicted]);

  const detectedBaseExpenses = useMemo(() => {
    return monthlyExpenses > 0 ? Math.round(monthlyExpenses) : 800;
  }, [monthlyExpenses]);

  const [userProfileMode, setUserProfileMode] = useState<'cpf_autonomo' | 'pj_simples'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('simplepsi_tax2027_profile');
      if (saved === 'cpf_autonomo' || saved === 'pj_simples') return saved;
    }
    return 'cpf_autonomo';
  });

  // Estados do Simulador (suporta tanto slider quanto digitação de valor exato)
  const [simRevenue, setSimRevenue] = useState<number>(detectedBaseRevenue);
  const [simRevenueInput, setSimRevenueInput] = useState<string>(String(detectedBaseRevenue));

  const [simDeductibleExpenses, setSimDeductibleExpenses] = useState<number>(detectedBaseExpenses);
  const [simExpensesInput, setSimExpensesInput] = useState<string>(String(detectedBaseExpenses));

  const [cbsFullRate, setCbsFullRate] = useState<number>(11.2);
  const [effectiveHealthRateInput, setEffectiveHealthRateInput] = useState<string>((11.2 * 0.4).toFixed(2));
  const [includeTransitionFullIVA, setIncludeTransitionFullIVA] = useState<boolean>(false);

  // Handlers sincronizados entre input numérico exato e barra deslizante
  const handleRevenueSliderChange = (val: number) => {
    setSimRevenue(val);
    setSimRevenueInput(String(val));
  };

  const handleRevenueInputChange = (raw: string) => {
    setSimRevenueInput(raw);
    const cleaned = raw.replace(',', '.');
    const parsed = parseFloat(cleaned);
    if (!isNaN(parsed) && parsed >= 0) {
      setSimRevenue(parsed);
    } else if (raw.trim() === '') {
      setSimRevenue(0);
    }
  };

  const handleExpensesSliderChange = (val: number) => {
    setSimDeductibleExpenses(val);
    setSimExpensesInput(String(val));
  };

  const handleExpensesInputChange = (raw: string) => {
    setSimExpensesInput(raw);
    const cleaned = raw.replace(',', '.');
    const parsed = parseFloat(cleaned);
    if (!isNaN(parsed) && parsed >= 0) {
      setSimDeductibleExpenses(parsed);
    } else if (raw.trim() === '') {
      setSimDeductibleExpenses(0);
    }
  };

  const handleCbsSliderChange = (fullRateVal: number) => {
    setCbsFullRate(fullRateVal);
    setEffectiveHealthRateInput((fullRateVal * 0.4).toFixed(2));
  };

  const handleEffectiveHealthRateInputChange = (raw: string) => {
    setEffectiveHealthRateInput(raw);
    const cleaned = raw.replace(',', '.');
    const parsed = parseFloat(cleaned);
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 30) {
      // Se o usuário digitou a alíquota efetiva (que é 40% da padrão), a padrão é parsed / 0.4
      setCbsFullRate(parsed / 0.4);
    }
  };

  // Estado do Checklist
  const [completedSteps, setCompletedSteps] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('simplepsi_tax2027_checklist');
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // ============================================================================
  // ESTADO DO CHAT DE IA ESPECIALISTA EM REFORMA TRIBUTÁRIA & CNPJ TÉCNICO
  // ============================================================================
  const [chatMessages, setChatMessages] = useState<TaxChatMessage[]>([
    {
      id: 'welcome-tax-ai',
      role: 'assistant',
      content:
        'Olá! Sou o **Consultor Fiscal IA 2027** do Simplifica Psi. Estou programado **exclusivamente** para tirar suas dúvidas sobre o novo **CNPJ Técnico (413-8)**, a **Reforma Tributária para Psicólogos**, o **desconto de 60% da Saúde (NBS 1.2301.98.00)**, o limite de **Nanoempreendedor (R$ 40.500/ano)**, **Carnê-Leão/Receita Saúde** e **Simples Nacional (Fator R)**.\n\nQual é a sua dúvida?',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isAiLoading]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('simplepsi_tax2027_profile', userProfileMode);
    }
  }, [userProfileMode]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('simplepsi_tax2027_checklist', JSON.stringify(completedSteps));
    }
  }, [completedSteps]);

  const toggleStep = (id: string) => {
    setCompletedSteps(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedCode(value);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  // ============================================================================
  // CÁLCULOS TRIBUTÁRIOS 2027
  // ============================================================================
  const NANO_ANNUAL_LIMIT = 40500;

  const calculations = useMemo(() => {
    const annualRevenue = simRevenue * 12;
    const isNanoExempt = annualRevenue <= NANO_ANNUAL_LIMIT;
    const nanoProgressPct = Math.min(100, Math.round((annualRevenue / NANO_ANNUAL_LIMIT) * 100));

    const referenceConsumptionRate = includeTransitionFullIVA ? 26.5 : cbsFullRate;
    const healthEffectiveConsumptionRate = referenceConsumptionRate * 0.4;

    // 1. CENÁRIO PESSOA FÍSICA (CPF + CNPJ TÉCNICO 413-8)
    const cbsIbsMonthlyTax = isNanoExempt ? 0 : (simRevenue * healthEffectiveConsumptionRate) / 100;
    const carneLeaoBase = Math.max(0, simRevenue - Math.min(simRevenue * 0.8, simDeductibleExpenses));
    const irpfResult = calculateMonthlyIRPF(carneLeaoBase);
    const inssAutonomo = simRevenue > 0 ? 180 : 0;

    const totalTaxCPF = cbsIbsMonthlyTax + irpfResult.tax + inssAutonomo;
    const netIncomeCPF = Math.max(0, simRevenue - totalTaxCPF - simDeductibleExpenses);
    const effectiveTotalRateCPF = simRevenue > 0 ? (totalTaxCPF / simRevenue) * 100 : 0;

    // 2. CENÁRIO PESSOA JURÍDICA (SIMPLES NACIONAL - ANEXO III COM FATOR R >= 28%)
    const simplesAnexo3Rate = annualRevenue <= 180000 ? 6.0 : annualRevenue <= 360000 ? 8.2 : 10.5;
    const dasMonthlyTax = (simRevenue * simplesAnexo3Rate) / 100;

    const proLabore = simRevenue > 0 ? Math.max(1621, simRevenue * 0.28) : 0;
    const inssProLabore = proLabore * 0.11;
    const irpfProLabore = calculateMonthlyIRPF(Math.max(0, proLabore - inssProLabore)).tax;

    const totalTaxPJ = dasMonthlyTax + inssProLabore + irpfProLabore;
    const netIncomePJ = Math.max(0, simRevenue - totalTaxPJ - simDeductibleExpenses);
    const effectiveTotalRatePJ = simRevenue > 0 ? (totalTaxPJ / simRevenue) * 100 : 0;

    const monthlySavingsWithPJ = totalTaxCPF - totalTaxPJ;
    const annualSavingsWithPJ = monthlySavingsWithPJ * 12;

    return {
      annualRevenue,
      isNanoExempt,
      nanoProgressPct,
      referenceConsumptionRate,
      healthEffectiveConsumptionRate,
      cbsIbsMonthlyTax,
      carneLeaoBase,
      irpfResult,
      inssAutonomo,
      totalTaxCPF,
      netIncomeCPF,
      effectiveTotalRateCPF,
      simplesAnexo3Rate,
      dasMonthlyTax,
      proLabore,
      inssProLabore,
      irpfProLabore,
      totalTaxPJ,
      netIncomePJ,
      effectiveTotalRatePJ,
      monthlySavingsWithPJ,
      annualSavingsWithPJ
    };
  }, [simRevenue, simDeductibleExpenses, cbsFullRate, includeTransitionFullIVA]);

  // Motor local de resposta imediata caso a API externa sofra picos de latência ou para resposta instantânea
  const buildLocalFiscalFallbackAnswer = (qRaw: string): string => {
    const q = qRaw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // Guardrail local: verificar se a pergunta tem relação com o tema fiscal/psicologia/simulador
    const isFiscalRelated =
      /(2026|2027|2028|2029|2033|transicao|pos-transicao|cbs|ibs|iva|cnpj|413-8|4138|pfae|cpf|pj|simples|fator r|anexo|aliquota|60%|30%|desconto|reducao|imposto|tribut|faturamento|receita|carne|leao|inss|nbs|1\.2301|nota|nf|recibo|nanoempreendedor|40\.500|40500|3\.375|3375|isento|isencao|psicolog|consultorio|contador|mei|gov\.br|ecac|redesim|simula|pagar|custo|despesa)/.test(
        q
      );

    if (!isFiscalRelated) {
      return 'Neste chat eu respondo **exclusivamente** dúvidas sobre o **CNPJ Técnico (413-8)**, a **Reforma Tributária para Psicólogos (CBS/IBS)**, o **desconto de 60% da Saúde**, **Carnê-Leão/Receita Saúde** e **Simples Nacional**. Como posso ajudar com seu planejamento fiscal para 2027?';
    }

    if (q.includes('transicao') || (q.includes('2027') && q.includes('pos'))) {
      return `### O que é o "Início em 2027" vs. "Pós-Transição (2033)"?

A Reforma Tributária (Lei Complementar nº 214/2025) não troca todos os impostos de uma vez só; ela tem um **cronograma gradual de transição de 7 anos**:

1. **Início em 2027 (Vigência da CBS Federal — ~4,48% para Psicologia):**
   * A partir de **1º de janeiro de 2027**, entra em vigor definitivo apenas a **CBS** (tributo federal que substitui o PIS e a Cofins).
   * A alíquota padrão cheia da CBS é estimada em **~11,2%**. Como a Psicologia tem **60% de redução** como Serviço de Saúde (Anexo III, código NBS \`1.2301.98.00\`), você paga apenas 40% disso: cerca de **4,48%** sobre o faturamento bruto (caso fature acima do limite de isenção de R$ 40.500/ano).
   * Em 2027 e 2028, o imposto municipal (**ISS**) ainda continua no modelo antigo.

2. **Pós-Transição Completa (2029 a 2033 — CBS + IBS — ~10,60% para Psicologia):**
   * Entre **2029 e 2032**, o antigo ISS municipal vai diminuindo gradualmente enquanto o novo **IBS** (estadual/municipal) vai subindo.
   * Em **2033**, a transição termina: o ISS é 100% extinto e ficam apenas a **CBS + IBS** (o chamado IVA Dual).
   * Somando CBS + IBS, a alíquota padrão cheia do Brasil é estimada em **~26,5%**. Aplicando o **desconto de 60% da Psicologia**, a alíquota efetiva final completa fica em torno de **10,60%** (${formatBRL((simRevenue * 10.6) / 100)}/mês para o seu faturamento simulado de **${formatBRL(simRevenue)}**).`;
    }

    if (q.includes('60%') || q.includes('30%') || q.includes('nbs') || q.includes('desconto') || q.includes('reducao')) {
      return `### Como funciona o Desconto de 60% da Psicologia?

* **Por que é 60% e não 30%?** Outras profissões regulamentadas (como advogados, engenheiros e contadores) entraram na redução de 30% (Art. 127 da LC 214/2025). Porém, a **Psicologia foi classificada como Serviço de Saúde Humana** no **Anexo III da LC 214/2025**.
* **Como o cálculo é feito:** Você paga apenas **40% da alíquota padrão** (100% - 60% de desconto). Em 2027, se a CBS padrão for **${cbsFullRate.toFixed(1)}%**, sua alíquota cai para **${calculations.healthEffectiveConsumptionRate.toFixed(2)}%**.
* **Requisito Obrigatório:** Para ter o desconto reconhecido automaticamente na nota fiscal (NFS-e), você precisa usar o código NBS oficial da Psicologia: **\`1.2301.98.00\`**.`;
    }

    if (q.includes('receita saude') || q.includes('carne') || q.includes('nota fiscal') || q.includes('nf')) {
      return `### Receita Saúde vs. Nota Fiscal com CNPJ Técnico (413-8)

* **Receita Saúde & Carnê-Leão:** Servem para o **Imposto de Renda da Pessoa Física (IRPF)** — tanto para você apurar seu IR mensal quanto para o seu paciente deduzir a terapia no IR dele.
* **CNPJ Técnico (413-8) & NFS-e Nacional:** Servem para apurar os novos impostos sobre **consumo** da Reforma Tributária (**CBS e IBS**) a partir de 2027.
* **Importante:** Se você fatura **até R$ 3.375/mês (R$ 40.500/ano)** como pessoa física, você é **Nanoempreendedor**: fica **dispensado** do CNPJ Técnico e da NFS-e da Reforma Tributária, continuando apenas com o Receita Saúde normal!`;
    }

    if (q.includes('simples') || q.includes('pj') || q.includes('fator r') || q.includes('vale a pena') || q.includes('compensa')) {
      return `### Comparativo para o seu Faturamento Simulado (${formatBRL(simRevenue)}/mês)

Analisando os números que você colocou no simulador acima:

* **Cenário 1 — No CPF com CNPJ Técnico (413-8):**
  * CBS/IBS 2027: **${calculations.isNanoExempt ? 'R$ 0,00 (Isento Nanoempreendedor)' : formatBRL(calculations.cbsIbsMonthlyTax)}**
  * IRPF Carnê-Leão (após despesas de ${formatBRL(simDeductibleExpenses)}): **${formatBRL(calculations.irpfResult.tax)}**
  * INSS Autônomo: **${formatBRL(calculations.inssAutonomo)}**
  * **Total no CPF:** **${formatBRL(calculations.totalTaxCPF)}/mês** (Sobra líquida: **${formatBRL(calculations.netIncomeCPF)}**)

* **Cenário 2 — Abrindo PJ no Simples Nacional (Anexo III c/ Fator R 28%):**
  * Guia DAS (${calculations.simplesAnexo3Rate.toFixed(1)}%): **${formatBRL(calculations.dasMonthlyTax)}**
  * INSS + IRPF sobre Pró-Labore (${formatBRL(calculations.proLabore)}): **${formatBRL(calculations.inssProLabore + calculations.irpfProLabore)}**
  * **Total na PJ:** **${formatBRL(calculations.totalTaxPJ)}/mês** (Sobra líquida: **${formatBRL(calculations.netIncomePJ)}**)

**Conclusão:** ${
        calculations.monthlySavingsWithPJ > 250
          ? `Para esse faturamento, migrar para uma **PJ no Simples Nacional (Anexo III)** gera uma economia tributária de cerca de **${formatBRL(calculations.monthlySavingsWithPJ)}/mês** (**${formatBRL(calculations.annualSavingsWithPJ)}/ano**)!`
          : `Para esse faturamento atual, **permanecer como Pessoa Física no CPF** ainda é muito econômico (especialmente ${calculations.isNanoExempt ? 'estando na faixa isenta de Nanoempreendedor até R$ 3.375/mês' : 'considerando o custo mensal de um contador para manter uma PJ'}).`
      }`;
    }

    return `### Análise do seu Cenário Fiscal 2027 (${formatBRL(simRevenue)}/mês)

Com base na **Lei Complementar nº 214/2025** e no **Ato COCAD nº 96/2026**:

1. **Você precisa do CNPJ Técnico (413-8)?**
   * Com faturamento simulado de **${formatBRL(simRevenue)}/mês** (**${formatBRL(calculations.annualRevenue)}/ano**), você está **${
      calculations.isNanoExempt
        ? 'ABAIXO do limite de R$ 40.500/ano (Nanoempreendedor). Portanto, você está ISENTO de CBS/IBS e DISPENSADO de abrir o CNPJ Técnico 413-8!'
        : 'ACIMA do limite de R$ 40.500/ano. Se continuar atuando como Pessoa Física (CPF) em 2027, a inscrição gratuita no CNPJ Técnico (natureza jurídica 413-8) será obrigatória.'
    }**
2. **Qual será sua alíquota de CBS em 2027?**
   * Graças à **redução de 60% da Saúde** (Código NBS \`1.2301.98.00\`), sua alíquota efetiva é de **${calculations.healthEffectiveConsumptionRate.toFixed(2)}%** (${
      calculations.isNanoExempt ? 'R$ 0,00 por ser isento' : `${formatBRL(calculations.cbsIbsMonthlyTax)}/mês`
    }).
3. **Total estimado de tributos:**
   * No **CPF (413-8 + Carnê-Leão + INSS)**: **${formatBRL(calculations.totalTaxCPF)}/mês**
   * Na **PJ (Simples Nacional Anexo III)**: **${formatBRL(calculations.totalTaxPJ)}/mês**`;
  };

  // Função para enviar pergunta ao Consultor Fiscal IA 2027 (Restrito ao tema)
  const handleSendAiQuestion = async (questionText?: string) => {
    const textToSend = (questionText ?? chatInput).trim();
    if (!textToSend || isAiLoading) return;

    const userMsg: TaxChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!questionText) setChatInput('');
    setIsAiLoading(true);

    try {
      const historyContext = chatMessages
        .slice(-4)
        .map(m => `${m.role === 'user' ? 'Psicólogo(a)' : 'Consultor Fiscal IA'}: ${m.content}`)
        .join('\n\n');

      const systemPrompt = `Você é o Consultor Fiscal IA 2027 integrado à página "Bússola Fiscal 2027 (CNPJ Técnico)" da plataforma Simplifica Psi.

REGRA DE ESCOPO ESTRITA E INVIOLÁVEL (GUARDRAIL):
- Você SÓ pode responder perguntas relacionadas a:
  1. CNPJ Técnico para psicólogos e profissionais autônomos (Natureza Jurídica 413-8 - Pessoas físicas contribuintes da CBS e do IBS, Ato COCAD nº 96/2026, cadastro PFAE).
  2. Reforma Tributária no Brasil aplicada a psicólogos e serviços de saúde (Lei Complementar nº 214/2025, CBS, IBS, transição 2026-2033: explique que em 2027 entra apenas a CBS Federal ~11,2% que com 60% de desconto da saúde fica ~4,48%, enquanto "Pós-Transição" em 2033 soma CBS + IBS extinguindo o ISS, ficando ~26,5% padrão e ~10,6% com os 60% de redução da psicologia).
  3. Limite de isenção de Nanoempreendedor (R$ 40.500,00/ano ou R$ 3.375,00/mês, Ato Conjunto RFB/CGIBS nº 6/2026).
  4. Alíquota de psicologia e Redução de 60% para Serviços de Saúde Humana (Anexo III da LC 214/2025, Código NBS 1.2301.98.00).
  5. Comparação e cálculos tributários para psicólogos entre atuar como Pessoa Física (CPF + Carnê-Leão + Receita Saúde + INSS + CNPJ Técnico 413-8) vs. Pessoa Jurídica (Microempresa/SLU no Simples Nacional, Anexo III, Anexo V, Fator R de 28%, pró-labore, emissão de NFS-e).
- Se o usuário perguntar sobre QUALQUER OUTRO ASSUNTO fora desse escopo, recuse educadamente em 1 frase dizendo que neste chat você responde exclusivamente dúvidas sobre o CNPJ Técnico (413-8), Reforma Tributária e tributação para psicólogos.

CONTEXTO ATUAL DA SIMULAÇÃO DO PSICÓLOGO NA TELA:
- Modalidade selecionada: ${userProfileMode === 'cpf_autonomo' ? 'Atende como Pessoa Física (CPF)' : 'Já possui CNPJ (PJ / Simples Nacional)'}
- Faturamento Mensal Bruto simulado: ${formatBRL(simRevenue)}/mês (${formatBRL(calculations.annualRevenue)}/ano)
- Despesas dedutíveis de consultório: ${formatBRL(simDeductibleExpenses)}/mês
- Enquadramento Nanoempreendedor (até R$ 40.500/ano): ${calculations.isNanoExempt ? 'ISENTO de CBS/IBS e DISPENSADO do CNPJ Técnico 413-8' : 'ACIMA DO LIMITE (Contribuinte obrigatório de CBS/IBS a partir de 01/01/2027)'}
- Alíquota efetiva da CBS/IBS com desconto de 60% da saúde: ${calculations.healthEffectiveConsumptionRate.toFixed(2)}% (${formatBRL(calculations.cbsIbsMonthlyTax)}/mês)
- Total estimado de impostos no CPF (CBS + Carnê-Leão + INSS): ${formatBRL(calculations.totalTaxCPF)}/mês (Sobra líquida: ${formatBRL(calculations.netIncomeCPF)})
- Total estimado de impostos na PJ Simples Nacional Anexo III (DAS + INSS/IR Pró-labore 28%): ${formatBRL(calculations.totalTaxPJ)}/mês (Sobra líquida: ${formatBRL(calculations.netIncomePJ)})

DIRETRIZES DE RESPOSTA:
- Seja direto, didático e conciso (máximo 2 a 3 parágrafos curtos ou tópicos objetivos).

HISTÓRICO RECENTE:
${historyContext}

PERGUNTA ATUAL DO PSICÓLOGO(A):
${textToSend}`;

      const response = await Promise.race([
        generateGeminiContentWithFallback(getGeminiApiKey(), {
          model: 'gemini-3.5-flash-lite',
          contents: systemPrompt
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('CHAT_FAST_FALLBACK')), 6500)
        )
      ]);

      const replyText =
        response?.text?.trim() || buildLocalFiscalFallbackAnswer(textToSend);

      setChatMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: replyText,
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (error) {
      // Fallback instantâneo com motor especialista local caso a API do Google esteja com fila/503
      const fallbackReply = buildLocalFiscalFallbackAnswer(textToSend);
      setChatMessages(prev => [
        ...prev,
        {
          id: `ai-fallback-${Date.now()}`,
          role: 'assistant',
          content: fallbackReply,
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const checklistProgress = Math.round((completedSteps.length / CHECKLIST_STEPS.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* HEADER BANNER COMPACTO E PROPORCIONAL */}
      <div className="glass-card p-6 md:p-7 rounded-[28px] border border-border-ui bg-card shadow-sm">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          {/* Bloco Esquerdo: Título e Resumo Direto */}
          <div className="space-y-2.5 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold uppercase tracking-wider">
                <Compass size={13} className="shrink-0" />
                <span>Reforma Tributária 2027</span>
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-muted border border-border-ui text-text-muted text-[11px] font-semibold">
                LC 214/2025 • Código 413-8
              </span>
            </div>

            <h3 className="text-xl md:text-2xl font-bold text-text-main tracking-tight">
              Bússola Fiscal: CNPJ Técnico & Psicologia
            </h3>

            <p className="text-xs md:text-sm text-text-muted leading-relaxed">
              Veja se você está <strong className="text-text-main">isento</strong> do cadastro <strong className="text-text-main">413-8</strong>, simule seus impostos com os <strong className="text-green-600 dark:text-green-400">60% de desconto da Saúde</strong> e siga o passo a passo oficial.
            </p>
          </div>

          {/* Bloco Direito: Controles Alinhados e Proporcionais (Sem quebra de texto) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {/* Seletor de Perfil */}
            <div className="p-1.5 bg-surface-muted rounded-2xl border border-border-ui flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setUserProfileMode('cpf_autonomo')}
                className={cn(
                  'px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap',
                  userProfileMode === 'cpf_autonomo'
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-text-muted hover:text-text-main'
                )}
              >
                <UserCheck size={15} className="shrink-0" />
                <span>Atendo no CPF</span>
              </button>
              <button
                type="button"
                onClick={() => setUserProfileMode('pj_simples')}
                className={cn(
                  'px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap',
                  userProfileMode === 'pj_simples'
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-text-muted hover:text-text-main'
                )}
              >
                <Building2 size={15} className="shrink-0" />
                <span>Já sou PJ</span>
              </button>
            </div>

            {/* Badge Copiável Código NBS */}
            <button
              type="button"
              onClick={() => handleCopy('1.2301.98.00')}
              className="px-4 py-2.5 rounded-2xl bg-green-500/10 hover:bg-green-500/15 border border-green-500/25 text-green-600 dark:text-green-400 transition-all flex items-center justify-between gap-3 whitespace-nowrap"
              title="Clique para copiar o Código NBS oficial de Psicologia (-60%)"
            >
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-8 h-8 rounded-xl bg-green-500/15 flex items-center justify-center shrink-0">
                  <Award size={16} className="shrink-0" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider opacity-80">
                    Código NBS Saúde (-60%)
                  </span>
                  <strong className="text-xs font-mono font-bold">
                    {copiedCode === '1.2301.98.00' ? 'Copiado!' : '1.2301.98.00'}
                  </strong>
                </div>
              </div>
              <div className="p-1.5 rounded-lg bg-green-500/15 shrink-0">
                {copiedCode === '1.2301.98.00' ? <Check size={14} /> : <Copy size={14} />}
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 1. TERMÔMETRO DE ENQUADRAMENTO AUTOMÁTICO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 md:p-8 rounded-[32px] border border-white/5 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                Diagnóstico Automático • Limite Nanoempreendedor
              </span>
              <h4 className="text-xl font-bold text-text-main mt-1">
                Você precisa abrir o CNPJ Técnico (413-8) em 2027?
              </h4>
            </div>
            {(monthlyReceived > 0 || monthlyPredicted > 0) && (
              <button
                onClick={() => {
                  handleRevenueSliderChange(detectedBaseRevenue);
                  handleExpensesSliderChange(detectedBaseExpenses);
                }}
                className="text-[10px] font-bold uppercase tracking-widest px-3.5 py-2 rounded-xl bg-surface-muted hover:bg-primary/10 text-text-muted hover:text-primary border border-border-ui transition-all self-start sm:self-auto"
              >
                Puxar da Minha Agenda ({formatBRL(detectedBaseRevenue)}/mês)
              </button>
            )}
          </div>

          {/* Barra do Limite de Isenção R$ 40.500/ano */}
          <div className="space-y-3 bg-surface-muted/60 p-5 rounded-2xl border border-border-ui">
            <div className="flex justify-between items-end text-xs">
              <div>
                <span className="text-text-muted font-medium">Faturamento Anual Projetado: </span>
                <strong className="text-base font-mono text-text-main">{formatBRL(calculations.annualRevenue)}/ano</strong>
                <span className="text-text-muted ml-2">({formatBRL(simRevenue)}/mês)</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
                  Teto de Isenção (Nanoempreendedor): R$ 40.500/ano
                </span>
              </div>
            </div>

            <div className="h-3.5 w-full bg-card rounded-full overflow-hidden border border-border-ui p-0.5">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500',
                  calculations.isNanoExempt
                    ? 'bg-green-500'
                    : simRevenue <= 5500
                    ? 'bg-amber-500'
                    : 'bg-primary'
                )}
                style={{ width: `${calculations.nanoProgressPct}%` }}
              />
            </div>

            <div className="flex justify-between text-[10px] font-mono text-text-muted">
              <span>R$ 0</span>
              <span className="text-green-500 font-bold">Até R$ 3.375/mês (Isento de CNPJ Técnico)</span>
              <span>Acima de R$ 3.375/mês (Contribuinte CBS/IBS)</span>
            </div>
          </div>

          {/* Card de Veredito personalizado */}
          {userProfileMode === 'pj_simples' ? (
            <div className="p-5 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                <Building2 size={20} />
              </div>
              <div className="space-y-1.5">
                <h5 className="text-sm font-bold text-text-main">
                  Você já atua como Pessoa Jurídica (CNPJ Empresarial)
                </h5>
                <p className="text-xs text-text-muted leading-relaxed">
                  Como você já possui um CNPJ próprio (ex: Microempresa ou SLU no Simples Nacional), <strong className="text-text-main">você NÃO precisa tirar o CNPJ Técnico (413-8)</strong>. Seus tributos continuam unificados na guia DAS. Apenas certifique-se com seu contador de manter o <strong className="text-text-main">Fator R em 28%</strong> (Anexo III, a partir de 6%) e o código NBS <code className="text-blue-400 font-bold">1.2301.98.00</code> nas suas notas fiscais.
                </p>
              </div>
            </div>
          ) : calculations.isNanoExempt ? (
            <div className="p-5 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 text-green-500 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck size={20} />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-green-500/20 text-green-500 text-[10px] font-bold uppercase tracking-widest">
                    Isento • Nanoempreendedor
                  </span>
                  <h5 className="text-sm font-bold text-text-main">
                    Dispensado do CNPJ Técnico e Isento de CBS/IBS!
                  </h5>
                </div>
                <p className="text-xs text-text-muted leading-relaxed">
                  Com faturamento de <strong className="text-text-main">{formatBRL(simRevenue)}/mês</strong> ({formatBRL(calculations.annualRevenue)}/ano), você fica abaixo do limite legal de <strong className="text-text-main">R$ 40.500,00/ano</strong>. Pelo Ato Conjunto RFB/CGIBS nº 6/2026, você é considerado <strong className="text-green-500">Nanoempreendedor</strong>: não paga a nova CBS/IBS e não precisa abrir o CNPJ Técnico 413-8. Basta continuar emitindo seus recibos pelo <strong className="text-text-main">Receita Saúde</strong>.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle size={20} />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-500 text-[10px] font-bold uppercase tracking-widest">
                    Obrigatório no CPF em 2027
                  </span>
                  <h5 className="text-sm font-bold text-text-main">
                    Inscrição no CNPJ Técnico (413-8) Necessária
                  </h5>
                </div>
                <p className="text-xs text-text-muted leading-relaxed">
                  Seu faturamento anual projetado (<strong className="text-text-main">{formatBRL(calculations.annualRevenue)}</strong>) supera o teto de R$ 40.500/ano. Se você continuar atendendo como Pessoa Física (CPF) em 2027, precisará fazer a inscrição gratuita <strong className="text-text-main">413-8 (PFAE)</strong> na Receita Federal e recolher a CBS com redução de 60% (<strong className="text-amber-500">{calculations.healthEffectiveConsumptionRate.toFixed(2)}%</strong> = {formatBRL(calculations.cbsIbsMonthlyTax)}/mês).
                  {calculations.monthlySavingsWithPJ > 250 && (
                    <span className="block mt-2 text-primary font-semibold">
                      💡 Dica Financeira: Nesse faturamento, abrir uma PJ no Simples Nacional (Anexo III) economizaria cerca de {formatBRL(calculations.monthlySavingsWithPJ)}/mês ({formatBRL(calculations.annualSavingsWithPJ)}/ano) em relação a ficar no CPF! Veja na calculadora abaixo.
                    </span>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* CARD RESUMO DA ALÍQUOTA DA PSICOLOGIA */}
        <div className="glass-card p-6 md:p-8 rounded-[32px] border border-white/5 flex flex-col justify-between space-y-6 bg-gradient-to-b from-green-500/5 to-transparent">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-green-500/15 text-green-500 flex items-center justify-center">
              <Percent size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-green-500">
                Benefício Fiscal da Saúde
              </span>
              <h4 className="text-xl font-bold text-text-main mt-1">
                Como funciona a Redução de 60%
              </h4>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              A Psicologia foi enquadrada no <strong className="text-text-main">Anexo III da LC 214/2025</strong>. Isso significa que sobre a alíquota padrão da Reforma Tributária aplica-se um desconto direto de 60%:
            </p>

            <div className="space-y-2.5 pt-2">
              <div className="flex justify-between items-center p-3 rounded-xl bg-surface-muted border border-border-ui text-xs">
                <span className="text-text-muted">Alíquota Padrão ({includeTransitionFullIVA ? '2033 Completa' : 'CBS 2027'}):</span>
                <span className="font-mono font-bold text-text-muted line-through">
                  {calculations.referenceConsumptionRate.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-xs">
                <span className="text-green-500 font-bold">Desconto Saúde (Psicologia):</span>
                <span className="font-mono font-bold text-green-500">-60%</span>
              </div>
              <div className="flex justify-between items-center p-3.5 rounded-xl bg-primary/10 border border-primary/20 text-sm">
                <span className="text-text-main font-bold">Alíquota Efetiva Final:</span>
                <span className="font-mono font-bold text-primary text-base">
                  {calculations.healthEffectiveConsumptionRate.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-text-muted bg-surface-muted p-3.5 rounded-xl border border-border-ui">
            <strong className="text-text-main">Atenção:</strong> A redução de 60% vale para o imposto sobre consumo (CBS/IBS). No CPF, o Imposto de Renda (Carnê-Leão) continua sendo cobrado à parte.
          </div>
        </div>
      </div>

      {/* 2. SIMULADOR E CALCULADORA COMPARATIVA 2027 (COM DIGITAÇÃO EXATA + BARRINHA) */}
      <div className="glass-card p-6 md:p-8 rounded-[32px] border border-white/5 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-ui pb-6">
          <div>
            <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
              <Calculator size={16} />
              Simulador Tributário Interativo
            </div>
            <h4 className="text-2xl font-bold text-text-main mt-1">
              Quanto vou pagar por mês em 2027? (CPF 413-8 vs. CNPJ Simples Nacional)
            </h4>
            <p className="text-xs text-text-muted mt-1">
              Digite o valor exato nos campos abaixo ou arraste a barra para simular o cálculo detalhado.
            </p>
          </div>

          {/* Toggle 2027 vs 2033 */}
          <div className="flex items-center gap-2 bg-surface-muted p-1.5 rounded-2xl border border-border-ui self-start">
            <button
              onClick={() => setIncludeTransitionFullIVA(false)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all',
                !includeTransitionFullIVA
                  ? 'bg-card text-primary shadow-sm border border-border-ui'
                  : 'text-text-muted hover:text-text-main'
              )}
            >
              Ano 2027 (Início CBS ~4,48%)
            </button>
            <button
              onClick={() => setIncludeTransitionFullIVA(true)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all',
                includeTransitionFullIVA
                  ? 'bg-card text-primary shadow-sm border border-border-ui'
                  : 'text-text-muted hover:text-text-main'
              )}
            >
              Pós-Transição (CBS + IBS ~10,6%)
            </button>
          </div>
        </div>

        {/* Inputs Exatos + Sliders de Entrada */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Faturamento Bruto Mensal */}
          <div className="p-5 rounded-2xl bg-surface-muted/70 border border-border-ui space-y-3.5">
            <div className="flex justify-between items-center gap-3">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
                Faturamento Mensal Bruto
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold font-mono text-primary pointer-events-none">
                  R$
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={simRevenueInput}
                  onChange={e => handleRevenueInputChange(e.target.value)}
                  onBlur={() => setSimRevenueInput(String(simRevenue))}
                  placeholder="0,00"
                  className="w-36 pl-9 pr-3 py-1.5 rounded-xl bg-card border border-primary/30 focus:border-primary text-right font-mono font-bold text-base text-primary outline-none shadow-sm transition-all"
                  title="Digite o valor exato do seu faturamento mensal"
                />
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={30000}
              step={50}
              value={Math.min(30000, simRevenue)}
              onChange={e => handleRevenueSliderChange(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-text-muted font-mono">
              <span>R$ 0</span>
              <button
                type="button"
                onClick={() => handleRevenueSliderChange(3375)}
                className="text-green-500 hover:underline font-bold"
                title="Clique para testar exatamente no limite de isenção"
              >
                Isenção: R$ 3.375
              </button>
              <span>R$ 30.000+</span>
            </div>
          </div>

          {/* Card 2: Despesas Dedutíveis (Livro Caixa) */}
          <div className="p-5 rounded-2xl bg-surface-muted/70 border border-border-ui space-y-3.5">
            <div className="flex justify-between items-center gap-3">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
                Despesas do Consultório (Mês)
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold font-mono text-text-muted pointer-events-none">
                  R$
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={simExpensesInput}
                  onChange={e => handleExpensesInputChange(e.target.value)}
                  onBlur={() => setSimExpensesInput(String(simDeductibleExpenses))}
                  placeholder="0,00"
                  className="w-36 pl-9 pr-3 py-1.5 rounded-xl bg-card border border-border-ui focus:border-primary text-right font-mono font-bold text-base text-text-main outline-none shadow-sm transition-all"
                  title="Digite o valor exato das suas despesas mensais"
                />
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={15000}
              step={50}
              value={Math.min(15000, simDeductibleExpenses)}
              onChange={e => handleExpensesSliderChange(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
            <p className="text-[10px] text-text-muted">
              Aluguel de sala, sublocação, CRP, luz, internet e software dedutíveis no Livro Caixa (Carnê-Leão).
            </p>
          </div>

          {/* Card 3: Ajuste fino da Alíquota Base CBS */}
          <div className="p-5 rounded-2xl bg-surface-muted/70 border border-border-ui space-y-3.5">
            <div className="flex justify-between items-center gap-3">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
                Alíquota Efetiva Saúde (-60%)
              </label>
              {!includeTransitionFullIVA ? (
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step="0.01"
                    value={effectiveHealthRateInput}
                    onChange={e => handleEffectiveHealthRateInputChange(e.target.value)}
                    onBlur={() =>
                      setEffectiveHealthRateInput(calculations.healthEffectiveConsumptionRate.toFixed(2))
                    }
                    className="w-28 pl-3 pr-7 py-1.5 rounded-xl bg-card border border-green-500/30 focus:border-green-500 text-right font-mono font-bold text-base text-green-500 outline-none shadow-sm transition-all"
                    title="Digite a alíquota efetiva com redução de 60%"
                  />
                  <span className="absolute right-3 text-xs font-bold font-mono text-green-500 pointer-events-none">
                    %
                  </span>
                </div>
              ) : (
                <span className="text-lg font-bold font-mono text-green-500">
                  {calculations.healthEffectiveConsumptionRate.toFixed(2)}%
                </span>
              )}
            </div>
            {!includeTransitionFullIVA ? (
              <>
                <input
                  type="range"
                  min={8.5}
                  max={12.5}
                  step={0.1}
                  value={Math.min(12.5, Math.max(8.5, cbsFullRate))}
                  onChange={e => handleCbsSliderChange(Number(e.target.value))}
                  className="w-full accent-green-500 cursor-pointer"
                />
                <p className="text-[10px] text-text-muted">
                  Base CBS estimada pelo Senado/TCU: <strong className="text-text-main">{cbsFullRate.toFixed(1)}%</strong> → Com desconto de 60% da Psicologia cai para <strong className="text-green-500">{calculations.healthEffectiveConsumptionRate.toFixed(2)}%</strong>.
                </p>
              </>
            ) : (
              <p className="text-xs text-text-muted pt-2">
                Simulando cenário de transição concluída (CBS Federal + IBS Municipal/Estadual = 26,5% padrão → <strong className="text-green-500">10,60%</strong> para Psicologia).
              </p>
            )}
          </div>
        </div>

        {/* Cards Comparativos Lado a Lado */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Coluna 1: Pessoa Física (CPF + CNPJ Técnico 413-8) */}
          <div
            className={cn(
              'p-6 rounded-[28px] border space-y-5 relative transition-all',
              calculations.monthlySavingsWithPJ <= 0
                ? 'bg-green-500/5 border-green-500/30 shadow-lg'
                : 'bg-surface-muted/40 border-border-ui'
            )}
          >
            {calculations.monthlySavingsWithPJ <= 0 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/20 text-green-500 text-[10px] font-bold uppercase tracking-widest">
                <Sparkles size={12} />
                Mais Econômico para o seu Faturamento Atual
              </div>
            )}

            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
                  Cenário 1 • Autônomo Pessoa Física
                </span>
                <h5 className="text-xl font-bold text-text-main mt-0.5">
                  CPF + CNPJ Técnico (413-8)
                </h5>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                  Total de Impostos
                </span>
                <span className="text-2xl font-bold font-mono text-amber-500">
                  {formatBRL(calculations.totalTaxCPF)}
                </span>
                <span className="text-[10px] text-text-muted block font-mono">
                  ({calculations.effectiveTotalRateCPF.toFixed(1)}% do bruto)
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs border-t border-b border-border-ui py-4">
              <div className="flex justify-between items-center">
                <span className="text-text-muted flex items-center gap-1.5">
                  <span>1. Nova CBS/IBS 2027 ({calculations.isNanoExempt ? 'Isento Nanoempreendedor' : `${calculations.healthEffectiveConsumptionRate.toFixed(2)}% c/ redução 60%`}):</span>
                </span>
                <span className={cn('font-mono font-bold', calculations.isNanoExempt ? 'text-green-500' : 'text-text-main')}>
                  {calculations.isNanoExempt ? 'R$ 0,00 (ISENTO)' : formatBRL(calculations.cbsIbsMonthlyTax)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-text-muted">
                  2. IRPF Carnê-Leão ({calculations.irpfResult.bracketLabel} s/ base de {formatBRL(calculations.carneLeaoBase)}):
                </span>
                <span className="font-mono font-bold text-text-main">
                  {formatBRL(calculations.irpfResult.tax)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-text-muted">
                  3. INSS Autônomo (Plano Simplificado 11% s/ mínimo):
                </span>
                <span className="font-mono font-bold text-text-main">
                  {formatBRL(calculations.inssAutonomo)}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-1">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                  Sobra Líquida no Bolso (Após Impostos e Despesas)
                </span>
                <span className="text-2xl font-bold font-mono text-text-main">
                  {formatBRL(calculations.netIncomeCPF)}
                </span>
              </div>
              <div className="text-right text-[11px] text-text-muted max-w-[190px]">
                {calculations.isNanoExempt
                  ? 'Sem custo de contador e isento de CNPJ Técnico!'
                  : 'Requer emissão de NFS-e pelo CNPJ Técnico 413-8 + Carnê-Leão.'}
              </div>
            </div>
          </div>

          {/* Coluna 2: Pessoa Jurídica (Simples Nacional Anexo III via Fator R) */}
          <div
            className={cn(
              'p-6 rounded-[28px] border space-y-5 relative transition-all',
              calculations.monthlySavingsWithPJ > 0
                ? 'bg-primary/5 border-primary/30 shadow-lg'
                : 'bg-surface-muted/40 border-border-ui'
            )}
          >
            {calculations.monthlySavingsWithPJ > 0 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-widest">
                <Sparkles size={12} />
                Economia de {formatBRL(calculations.monthlySavingsWithPJ)}/mês ({formatBRL(calculations.annualSavingsWithPJ)}/ano)
              </div>
            )}

            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
                  Cenário 2 • Empresa (ME / SLU)
                </span>
                <h5 className="text-xl font-bold text-text-main mt-0.5">
                  CNPJ Simples Nacional (Anexo III)
                </h5>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                  Total de Impostos
                </span>
                <span className="text-2xl font-bold font-mono text-primary">
                  {formatBRL(calculations.totalTaxPJ)}
                </span>
                <span className="text-[10px] text-text-muted block font-mono">
                  ({calculations.effectiveTotalRatePJ.toFixed(1)}% do bruto)
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs border-t border-b border-border-ui py-4">
              <div className="flex justify-between items-center">
                <span className="text-text-muted">
                  1. Guia Única DAS Simples Nacional (Anexo III - {calculations.simplesAnexo3Rate.toFixed(1)}%):
                </span>
                <span className="font-mono font-bold text-text-main">
                  {formatBRL(calculations.dasMonthlyTax)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-text-muted">
                  2. INSS sobre Pró-Labore Fator R 28% ({formatBRL(calculations.proLabore)}):
                </span>
                <span className="font-mono font-bold text-text-main">
                  {formatBRL(calculations.inssProLabore)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-text-muted">
                  3. IRPF retido sobre o Pró-Labore:
                </span>
                <span className="font-mono font-bold text-text-main">
                  {formatBRL(calculations.irpfProLabore)}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-1">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                  Sobra Líquida no Bolso (Após Impostos e Despesas)
                </span>
                <span className="text-2xl font-bold font-mono text-text-main">
                  {formatBRL(calculations.netIncomePJ)}
                </span>
              </div>
              <div className="text-right text-[11px] text-text-muted max-w-[200px]">
                O lucro distribuído acima do pró-labore é isento de Carnê-Leão. (Considere ~R$ 250-350/mês de contabilidade).
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BATE-PAPO COM IA ESPECIALISTA EM CNPJ TÉCNICO & REFORMA TRIBUTÁRIA */}
      <div className="glass-card rounded-[32px] border border-primary/25 overflow-hidden shadow-xl">
        <div className="p-6 md:p-8 border-b border-border-ui bg-gradient-to-r from-primary/10 via-card to-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/25 shrink-0">
              <Bot size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-xl font-bold text-text-main">
                  Consultor Fiscal IA 2027 (Tira-Dúvidas Exclusivo)
                </h4>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30 text-[10px] font-bold uppercase tracking-widest">
                  <Lock size={10} />
                  Foco Exclusivo: CNPJ Técnico & Tributação Psi
                </span>
              </div>
              <p className="text-xs text-text-muted mt-1">
                Pergunte qualquer detalhe sobre o código 413-8, redução de 60%, Receita Saúde ou peça para a IA analisar os números da sua simulação acima.
              </p>
            </div>
          </div>

          {chatMessages.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setChatMessages([
                  {
                    id: 'welcome-tax-ai',
                    role: 'assistant',
                    content:
                      'Conversa reiniciada! Pode mandar sua dúvida sobre o **CNPJ Técnico (413-8)**, **Reforma Tributária 2027**, **Redução de 60% da Psicologia** ou **Simples Nacional**.',
                    timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                  }
                ])
              }
              className="text-[10px] font-bold uppercase tracking-widest px-3.5 py-2 rounded-xl bg-surface-muted hover:bg-red-500/10 text-text-muted hover:text-red-500 border border-border-ui transition-all flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Trash2 size={13} />
              Limpar Chat
            </button>
          )}
        </div>

        {/* Sugestões rápidas de perguntas */}
        <div className="px-6 py-3.5 bg-surface-muted/50 border-b border-border-ui flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary shrink-0 flex items-center gap-1">
            <Sparkles size={12} />
            Perguntas Rápidas:
          </span>
          {QUICK_AI_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isAiLoading}
              onClick={() => handleSendAiQuestion(q)}
              className="px-3 py-1.5 rounded-xl bg-card hover:bg-primary/10 text-text-muted hover:text-primary border border-border-ui hover:border-primary/30 text-xs font-medium whitespace-nowrap transition-all shrink-0 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Histórico de Mensagens */}
        <div
          ref={chatScrollRef}
          className="p-6 space-y-4 max-h-[420px] overflow-y-auto bg-background/40"
        >
          {chatMessages.map(msg => (
            <div
              key={msg.id}
              className={cn(
                'flex items-start gap-3',
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0 mt-1">
                  <Bot size={16} />
                </div>
              )}

              <div
                className={cn(
                  'max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 text-xs leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-tr-sm shadow-md shadow-primary/15'
                    : 'bg-surface-muted border border-border-ui text-text-main rounded-tl-sm'
                )}
              >
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 text-xs text-text-main">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
                <span
                  className={cn(
                    'block text-[9px] mt-1.5 text-right opacity-70',
                    msg.role === 'user' ? 'text-white' : 'text-text-muted'
                  )}
                >
                  {msg.timestamp}
                </span>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-surface-muted border border-border-ui text-text-muted flex items-center justify-center shrink-0 mt-1">
                  <UserIcon size={16} />
                </div>
              )}
            </div>
          ))}

          {isAiLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-surface-muted border border-border-ui rounded-2xl rounded-tl-sm px-4 py-3 text-xs text-text-muted flex items-center gap-2">
                <Loader2 size={14} className="animate-spin text-primary" />
                <span>Consultando regras da LC 214/2025 e calculando cenário...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input de Envio */}
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSendAiQuestion();
          }}
          className="p-4 bg-card border-t border-border-ui flex items-center gap-3"
        >
          <div className="relative flex-1">
            <MessageSquare
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
            />
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              disabled={isAiLoading}
              placeholder="Tire sua dúvida sobre CNPJ Técnico (413-8), redução de 60%, Carnê-Leão ou Simples Nacional..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-surface-muted border border-border-ui focus:border-primary text-xs text-text-main outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={!chatInput.trim() || isAiLoading}
            className="px-5 py-3 rounded-2xl bg-primary hover:bg-primary/90 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-all shadow-md shadow-primary/20 shrink-0"
          >
            {isAiLoading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            <span className="hidden sm:inline">Perguntar</span>
          </button>
        </form>
      </div>

      {/* 4. CHECKLIST PASSO A PASSO INTERATIVO */}
      <div className="glass-card p-6 md:p-8 rounded-[32px] border border-white/5 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
              Guia Prático Passo a Passo
            </span>
            <h4 className="text-2xl font-bold text-text-main mt-1">
              Checklist de Adequação ao CNPJ Técnico (413-8)
            </h4>
            <p className="text-xs text-text-muted mt-1">
              Marque as etapas conforme for concluindo. Seu progresso fica salvo automaticamente neste navegador.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-surface-muted px-5 py-3 rounded-2xl border border-border-ui">
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted block">
                Progresso da Adequação
              </span>
              <span className="text-lg font-bold font-mono text-primary">
                {completedSteps.length} de {CHECKLIST_STEPS.length} concluídos ({checklistProgress}%)
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center font-bold font-mono text-sm">
              {checklistProgress}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {CHECKLIST_STEPS.map(step => {
            const isDone = completedSteps.includes(step.id);
            return (
              <div
                key={step.id}
                onClick={() => toggleStep(step.id)}
                className={cn(
                  'p-5 md:p-6 rounded-2xl border transition-all cursor-pointer flex flex-col md:flex-row items-start md:items-center justify-between gap-4',
                  isDone
                    ? 'bg-green-500/5 border-green-500/25'
                    : 'bg-surface-muted/40 hover:bg-surface-muted border-border-ui'
                )}
              >
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      toggleStep(step.id);
                    }}
                    className={cn(
                      'mt-0.5 w-7 h-7 rounded-xl flex items-center justify-center transition-all shrink-0',
                      isDone
                        ? 'bg-green-500 text-white shadow-md shadow-green-500/20'
                        : 'bg-card border border-border-ui text-text-muted hover:border-primary'
                    )}
                  >
                    {isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </button>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-widest',
                          isDone
                            ? 'bg-green-500/20 text-green-500'
                            : 'bg-primary/15 text-primary'
                        )}
                      >
                        {step.badge}
                      </span>
                      <h5
                        className={cn(
                          'text-base font-bold transition-colors',
                          isDone ? 'line-through text-text-muted' : 'text-text-main'
                        )}
                      >
                        {step.title}
                      </h5>
                    </div>

                    <p className="text-xs font-semibold text-text-muted">
                      {step.subtitle}
                    </p>

                    <p className="text-xs text-text-muted leading-relaxed">
                      {step.description}
                    </p>

                    {step.warningText && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-semibold flex items-center gap-2 mt-2">
                        <AlertTriangle size={16} className="shrink-0" />
                        <span>{step.warningText}</span>
                      </div>
                    )}

                    {step.actionTip && (
                      <div className="text-[11px] text-primary font-medium flex items-center gap-1.5 pt-1">
                        <Sparkles size={13} />
                        <span>{step.actionTip}</span>
                      </div>
                    )}
                  </div>
                </div>

                {(step.copyValue || step.externalUrl) && (
                  <div
                    className="flex items-center gap-2 shrink-0 self-end md:self-center"
                    onClick={e => e.stopPropagation()}
                  >
                    {step.copyValue && (
                      <button
                        type="button"
                        onClick={() => handleCopy(step.copyValue!)}
                        className="px-4 py-2.5 rounded-xl bg-primary/15 hover:bg-primary/25 text-primary border border-primary/25 text-xs font-bold flex items-center gap-2 transition-all"
                      >
                        {copiedCode === step.copyValue ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedCode === step.copyValue ? 'Código Copiado!' : step.copyLabel}</span>
                      </button>
                    )}

                    {step.externalUrl && (
                      <a
                        href={step.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-card hover:bg-surface-muted text-text-main border border-border-ui text-xs font-bold flex items-center gap-2 transition-all"
                      >
                        <span>{step.externalLabel}</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. PERGUNTAS FREQUENTES (MITOS VS VERDADES) */}
      <div className="glass-card p-6 md:p-8 rounded-[32px] border border-white/5 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <HelpCircle size={20} />
          </div>
          <div>
            <h4 className="text-xl font-bold text-text-main">
              Dúvidas Frequentes: Mitos vs. Verdades sobre o CNPJ Técnico
            </h4>
            <p className="text-xs text-text-muted">
              Respostas diretas baseadas na Lei Complementar nº 214/2025 para você não ficar perdido.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-border-ui bg-surface-muted/40 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-surface-muted transition-colors"
                >
                  <span className="text-sm font-bold text-text-main">{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp size={18} className="text-primary shrink-0" />
                  ) : (
                    <ChevronDown size={18} className="text-text-muted shrink-0" />
                  )}
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-5 pb-5 text-xs text-text-muted leading-relaxed border-t border-border-ui/60 pt-3"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
