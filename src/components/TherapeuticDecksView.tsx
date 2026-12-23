import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Brain,
  Heart,
  Compass,
  Wind,
  Users,
  Shuffle,
  RotateCw,
  Maximize2,
  Minimize2,
  Bookmark,
  Star,
  Send,
  FileDown,
  CheckCircle2,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  Plus,
  MessageSquare,
  Lightbulb,
  BookOpen,
  Layers,
  X,
  Check,
  PenTool,
  Share2,
  Save,
  HelpCircle,
  ArrowRight,
  Sliders
} from 'lucide-react';
import jsPDF from 'jspdf';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { cn, getWhatsAppLink } from '../lib/utils';
import { Patient } from '../types';
import { THERAPEUTIC_DECKS, TherapeuticDeck, TherapeuticCard } from '../constants/therapeuticDecks';

// ============================================================================
// ILUSTRAÇÕES MINIMALISTAS EM LINE ART (SVG) PARA AS CARTAS & CAPAS
// ============================================================================
export function CardLineArtIllustration({
  type,
  color = 'currentColor',
  className = 'w-28 h-28',
  isBreathing = false
}: {
  type: TherapeuticCard['ilustracao_tipo'];
  color?: string;
  className?: string;
  isBreathing?: boolean;
}) {
  const strokeProps = {
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none'
  };

  switch (type) {
    case 'crystal_ball':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="60" cy="54" r="32" {...strokeProps} />
          <path d="M44 36 C50 28, 64 26, 74 32" {...strokeProps} strokeDasharray="3 3" />
          <path d="M40 82 L80 82 L88 96 L32 96 Z" {...strokeProps} />
          <path d="M48 56 Q60 42 72 56 Q60 70 48 56 Z" {...strokeProps} strokeOpacity="0.6" />
          <circle cx="60" cy="56" r="4" fill={color} fillOpacity="0.4" />
          <path d="M60 12 L60 16 M24 54 L20 54 M100 54 L96 54 M34 26 L31 23 M86 26 L89 23" {...strokeProps} />
        </svg>
      );
    case 'mind_reading':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path d="M36 86 C36 72, 26 64, 26 50 C26 36, 38 28, 50 32 C56 34, 60 42, 56 50 L60 56 L54 60 C54 68, 48 72, 46 86" {...strokeProps} />
          <path d="M84 86 C84 72, 94 64, 94 50 C94 36, 82 28, 70 32 C64 34, 60 42, 64 50 L60 56 L66 60 C66 68, 72 72, 74 86" {...strokeProps} strokeOpacity="0.65" />
          <path d="M44 42 C54 34, 66 34, 76 42" {...strokeProps} strokeDasharray="3 4" />
          <path d="M46 50 C56 58, 64 58, 74 50" {...strokeProps} strokeDasharray="2 3" />
          <circle cx="60" cy="24" r="3" fill={color} fillOpacity="0.5" />
        </svg>
      );
    case 'scales':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <line x1="60" y1="22" x2="60" y2="96" {...strokeProps} />
          <line x1="40" y1="96" x2="80" y2="96" {...strokeProps} />
          <path d="M28 42 Q60 36 92 42" {...strokeProps} />
          <path d="M28 42 L18 68 L38 68 Z" {...strokeProps} />
          <path d="M92 42 L82 68 L102 68 Z" {...strokeProps} />
          <path d="M16 68 A12 6 0 0 0 40 68" {...strokeProps} />
          <path d="M80 68 A12 6 0 0 0 104 68" {...strokeProps} />
          <circle cx="60" cy="22" r="4" {...strokeProps} />
        </svg>
      );
    case 'filter_glasses':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="38" cy="60" r="20" {...strokeProps} />
          <circle cx="82" cy="60" r="20" {...strokeProps} />
          <path d="M58 60 Q60 54 62 60" {...strokeProps} />
          <line x1="24" y1="50" x2="48" y2="74" {...strokeProps} strokeOpacity="0.45" />
          <line x1="30" y1="44" x2="54" y2="68" {...strokeProps} strokeOpacity="0.45" />
          <line x1="22" y1="60" x2="42" y2="78" {...strokeProps} strokeOpacity="0.45" />
          <path d="M82 52 L84 58 L90 60 L84 62 L82 68 L80 62 L74 60 L80 58 Z" {...strokeProps} />
        </svg>
      );
    case 'spotlight':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="60" cy="24" r="6" {...strokeProps} />
          <path d="M54 28 L28 92 L92 92 L66 28" {...strokeProps} strokeDasharray="4 3" />
          <ellipse cx="60" cy="92" rx="32" ry="7" {...strokeProps} />
          <circle cx="60" cy="92" r="5" fill={color} fillOpacity="0.35" />
          <circle cx="26" cy="40" r="2" fill={color} fillOpacity="0.4" />
          <circle cx="94" cy="48" r="2.5" fill={color} fillOpacity="0.4" />
          <circle cx="22" cy="68" r="1.8" fill={color} fillOpacity="0.4" />
        </svg>
      );
    case 'anchors':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="60" cy="28" r="7" {...strokeProps} />
          <line x1="60" y1="35" x2="60" y2="92" {...strokeProps} />
          <line x1="44" y1="48" x2="76" y2="48" {...strokeProps} />
          <path d="M32 68 C32 86, 46 94, 60 94 C74 94, 88 86, 88 68" {...strokeProps} />
          <path d="M28 74 L32 66 L38 72" {...strokeProps} />
          <path d="M82 72 L88 66 L92 74" {...strokeProps} />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="60" cy="60" r="36" {...strokeProps} />
          <circle cx="60" cy="60" r="30" {...strokeProps} strokeDasharray="2 4" strokeOpacity="0.6" />
          <polygon points="60,28 68,52 92,60 68,68 60,92 52,68 28,60 52,52" {...strokeProps} />
          <polygon points="60,32 65,55 60,60 55,55" fill={color} fillOpacity="0.25" />
          <circle cx="60" cy="60" r="3" fill={color} />
        </svg>
      );
    case 'mountain_path':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="82" cy="30" r="10" {...strokeProps} />
          <path d="M16 86 L46 42 L72 78" {...strokeProps} />
          <path d="M54 62 L76 36 L104 86" {...strokeProps} />
          <path d="M42 98 C46 84, 68 82, 60 70 C54 60, 66 54, 66 48" {...strokeProps} strokeDasharray="3 3" />
          <line x1="12" y1="86" x2="108" y2="86" {...strokeProps} strokeOpacity="0.5" />
        </svg>
      );
    case 'mirror':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <ellipse cx="60" cy="58" rx="26" ry="36" {...strokeProps} />
          <ellipse cx="60" cy="58" rx="21" ry="31" {...strokeProps} strokeOpacity="0.5" />
          <path d="M60 78 L60 50" {...strokeProps} />
          <path d="M60 64 C50 62, 48 52, 60 54" {...strokeProps} />
          <path d="M60 58 C70 56, 72 46, 60 48" {...strokeProps} />
          <circle cx="60" cy="40" r="4" {...strokeProps} />
          <line x1="46" y1="98" x2="74" y2="98" {...strokeProps} />
        </svg>
      );
    case 'Emotional_waves':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="60" cy="38" r="14" {...strokeProps} />
          <path d="M18 64 Q38 52, 60 64 T102 64" {...strokeProps} />
          <path d="M18 76 Q38 64, 60 76 T102 76" {...strokeProps} strokeOpacity="0.7" />
          <path d="M26 88 Q44 78, 60 88 T94 88" {...strokeProps} strokeOpacity="0.45" />
        </svg>
      );
    case 'flame_boundary':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="60" cy="60" r="36" {...strokeProps} strokeDasharray="6 4" />
          <path d="M60 28 C60 28, 82 50, 76 72 C72 84, 48 84, 44 72 C38 50, 60 28, 60 28 Z" {...strokeProps} />
          <path d="M60 48 C60 48, 70 60, 67 72 C65 78, 55 78, 53 72 C50 60, 60 48, 60 48 Z" {...strokeProps} strokeOpacity="0.6" />
        </svg>
      );
    case 'body_scan':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="60" cy="28" r="10" {...strokeProps} />
          <path d="M36 52 C44 44, 76 44, 84 52" {...strokeProps} />
          <path d="M46 48 L46 92 M74 48 L74 92" {...strokeProps} strokeOpacity="0.7" />
          <circle cx="60" cy="62" r="6" fill={color} fillOpacity="0.3" />
          <circle cx="60" cy="62" r="12" {...strokeProps} strokeDasharray="2 3" />
          <circle cx="60" cy="62" r="19" {...strokeProps} strokeDasharray="2 4" strokeOpacity="0.5" />
        </svg>
      );
    case 'breathing_circle':
      return (
        <svg viewBox="0 0 120 120" className={cn(className, isBreathing && 'animate-pulse')}>
          <circle cx="60" cy="60" r="38" {...strokeProps} strokeOpacity="0.35" strokeDasharray="3 3" />
          <circle cx="60" cy="60" r="28" {...strokeProps} strokeOpacity="0.65" />
          <circle cx="60" cy="60" r="18" {...strokeProps} />
          <circle cx="60" cy="60" r="7" fill={color} fillOpacity="0.3" />
          <path d="M60 14 L60 20 M60 100 L60 106 M14 60 L20 60 M100 60 L106 60" {...strokeProps} />
        </svg>
      );
    case 'control_rings':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="60" cy="60" r="38" {...strokeProps} strokeDasharray="4 4" strokeOpacity="0.55" />
          <circle cx="60" cy="60" r="22" {...strokeProps} />
          <circle cx="60" cy="60" r="8" fill={color} fillOpacity="0.25" {...strokeProps} />
        </svg>
      );
    case 'bridge_connection':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path d="M16 78 Q60 34 104 78" {...strokeProps} />
          <path d="M16 86 Q60 52 104 86" {...strokeProps} />
          <line x1="36" y1="62" x2="36" y2="73" {...strokeProps} strokeOpacity="0.6" />
          <line x1="60" y1="56" x2="60" y2="69" {...strokeProps} strokeOpacity="0.6" />
          <line x1="84" y1="62" x2="84" y2="73" {...strokeProps} strokeOpacity="0.6" />
          <circle cx="60" cy="36" r="5" {...strokeProps} />
        </svg>
      );
    case 'door_opening':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path d="M36 94 L36 44 A24 24 0 0 1 84 44 L84 94" {...strokeProps} />
          <line x1="24" y1="94" x2="96" y2="94" {...strokeProps} />
          <path d="M60 20 L60 94" {...strokeProps} strokeOpacity="0.4" strokeDasharray="3 3" />
          <circle cx="68" cy="66" r="2.5" fill={color} />
          <path d="M60 44 L62 50 L68 52 L62 54 L60 60 L58 54 L52 52 L58 50 Z" {...strokeProps} />
        </svg>
      );
    case 'mask_layers':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle cx="52" cy="60" r="24" {...strokeProps} />
          <circle cx="68" cy="60" r="24" {...strokeProps} strokeDasharray="4 3" />
          <path d="M60 40 A24 24 0 0 1 60 80 A24 24 0 0 1 60 40" fill={color} fillOpacity="0.15" />
        </svg>
      );
    case 'hourglass_time':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <line x1="34" y1="24" x2="86" y2="24" {...strokeProps} />
          <line x1="34" y1="96" x2="86" y2="96" {...strokeProps} />
          <path d="M40 24 C40 48, 60 54, 60 60 C60 66, 40 72, 40 96" {...strokeProps} />
          <path d="M80 24 C80 48, 60 54, 60 60 C60 66, 80 72, 80 96" {...strokeProps} />
          <circle cx="60" cy="68" r="1.8" fill={color} />
          <circle cx="60" cy="75" r="1.8" fill={color} />
          <path d="M48 96 Q60 84 72 96" fill={color} fillOpacity="0.25" />
        </svg>
      );
    case 'seed_growth':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path d="M60 94 L60 36" {...strokeProps} />
          <path d="M60 72 C42 70, 36 54, 54 52 C58 52, 60 60, 60 72 Z" {...strokeProps} />
          <path d="M60 58 C78 56, 84 40, 66 38 C62 38, 60 46, 60 58 Z" {...strokeProps} />
          <path d="M60 36 C52 24, 68 24, 60 36 Z" fill={color} fillOpacity="0.25" {...strokeProps} />
          <path d="M38 94 Q60 88 82 94" {...strokeProps} />
        </svg>
      );
    case 'knot_untangle':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path d="M20 64 C36 64, 42 36, 58 44 C72 52, 48 80, 64 76 C78 72, 70 40, 84 52 C92 58, 96 60, 104 60" {...strokeProps} />
          <circle cx="104" cy="60" r="3" fill={color} />
        </svg>
      );
  }
}

// ============================================================================
// LOGO DISCRETA DA SIMPLEPSI PARA AS CARTAS (FRENTE E VERSO)
// ============================================================================
export function SimplePsiCardWatermark({
  textColor,
  accentColor
}: {
  textColor: string;
  accentColor: string;
}) {
  return (
    <div
      className="inline-flex items-center gap-1.5 select-none opacity-75 hover:opacity-100 transition-opacity"
      style={{ color: textColor }}
    >
      <div
        className="w-4 h-4 rounded-md flex items-center justify-center text-[9px] font-serif font-black text-white shadow-xs"
        style={{ backgroundColor: accentColor }}
      >
        Ψ
      </div>
      <span className="text-[10px] font-sans tracking-wider font-semibold">
        Simple<span className="font-black" style={{ color: accentColor }}>Psi</span>
      </span>
    </div>
  );
}

// ============================================================================
// ÍCONE IDENTIFICADOR DO DECK
// ============================================================================
export function DeckBadgeIcon({
  icon,
  size = 16,
  className = ''
}: {
  icon: TherapeuticDeck['icone_identificador'];
  size?: number;
  className?: string;
}) {
  switch (icon) {
    case 'sparkles':
      return <Sparkles size={size} className={className} />;
    case 'brain':
      return <Brain size={size} className={className} />;
    case 'heart':
      return <Heart size={size} className={className} />;
    case 'compass':
      return <Compass size={size} className={className} />;
    case 'wind':
      return <Wind size={size} className={className} />;
    case 'users':
      return <Users size={size} className={className} />;
  }
}

interface TherapeuticDecksViewProps {
  patients: Patient[];
  selectedPatientId?: string | null;
  onUpdatePatient?: (updatedPatient: Patient) => void;
  psychologistName?: string;
  isPT?: boolean;
  embeddedInProntuario?: boolean;
}

export default function TherapeuticDecksView({
  patients,
  selectedPatientId: initialPatientId = null,
  onUpdatePatient,
  psychologistName = '',
  isPT = false,
  embeddedInProntuario = false
}: TherapeuticDecksViewProps) {
  // Deck & Card States
  const [selectedDeckId, setSelectedDeckId] = useState<string>(THERAPEUTIC_DECKS[0].id);
  const [activePatientId, setActivePatientId] = useState<string>(initialPatientId || '');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [onlyFavoritesOrPinned, setOnlyFavoritesOrPinned] = useState<'all' | 'pinned' | 'favorites'>('all');

  // Custom Cards saved locally per psychologist
  const [customCards, setCustomCards] = useState<TherapeuticCard[]>(() => {
    try {
      const raw = localStorage.getItem('simplepsi_custom_therapeutic_cards');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [isAddingCustomCard, setIsAddingCustomCard] = useState(false);
  const [newCardForm, setNewCardForm] = useState({
    deck_id: THERAPEUTIC_DECKS[0].id,
    categoria: 'Questionamento Socrático' as TherapeuticCard['categoria'],
    titulo_frente: '',
    pergunta_paciente: '',
    reflexao_verso_paciente: '',
    objetivo_clinico: '',
    pergunta_aprofundamento: '',
    sugestao_tarefa_casa: ''
  });

  // Global favorites fallback when no patient is selected
  const [globalFavorites, setGlobalFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('simplepsi_favorite_cards');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [globalPinned, setGlobalPinned] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('simplepsi_pinned_cards');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Session / Presentation Mode States
  const [isSessionMode, setIsSessionMode] = useState<boolean>(false);
  const [sessionSourceMode, setSessionSourceMode] = useState<'deck' | 'pinned' | 'blind_draw' | 'values_sorter'>('deck');
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [isCardFlipped, setIsCardFlipped] = useState<boolean>(false);
  const [isShuffling, setIsShuffling] = useState<boolean>(false);
  const [showTherapistGuide, setShowTherapistGuide] = useState<boolean>(false); // Oculto por padrão no modo compartilhamento de tela para sigilo!
  const [showLiveBoardOnCard, setShowLiveBoardOnCard] = useState<boolean>(false); // Quadro ao vivo para digitar com o paciente na tela
  const [liveInsightText, setLiveInsightText] = useState<string>('');
  const [savingToEvolution, setSavingToEvolution] = useState<boolean>(false);
  const [sendingToPortal, setSendingToPortal] = useState<boolean>(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  // Blind Draw (Sorteio 1 a 5 na tela)
  const [blindDrawOptions, setBlindDrawOptions] = useState<TherapeuticCard[]>([]);
  const [selectedBlindIndex, setSelectedBlindIndex] = useState<number | null>(null);

  // Values Sorter (3 pilhas para o Deck Bússola de Valores - ACT)
  const [valuesSortingState, setValuesSortingState] = useState<{
    essential: string[];
    important: string[];
    notPriority: string[];
  }>({
    essential: [],
    important: [],
    notPriority: []
  });

  useEffect(() => {
    if (initialPatientId) {
      setActivePatientId(initialPatientId);
    }
  }, [initialPatientId]);

  const activePatient = useMemo(
    () => patients.find(p => p.id === activePatientId) || null,
    [patients, activePatientId]
  );

  // Sync patient values sorting when patient changes
  useEffect(() => {
    if (activePatient?.clinicalData?.therapeuticDecks?.valuesSorting) {
      const vs = activePatient.clinicalData.therapeuticDecks.valuesSorting;
      setValuesSortingState({
        essential: vs.essential || [],
        important: vs.important || [],
        notPriority: vs.notPriority || []
      });
    } else {
      setValuesSortingState({ essential: [], important: [], notPriority: [] });
    }
  }, [activePatient?.id]);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3800);
  };

  // Merge default decks with custom psychologist cards
  const decksWithCustom = useMemo<TherapeuticDeck[]>(() => {
    return THERAPEUTIC_DECKS.map(deck => {
      const extra = customCards.filter(c => c.deck_id === deck.id);
      return {
        ...deck,
        cartas: [...deck.cartas, ...extra]
      };
    });
  }, [customCards]);

  const currentDeck = useMemo(
    () => decksWithCustom.find(d => d.id === selectedDeckId) || decksWithCustom[0],
    [decksWithCustom, selectedDeckId]
  );

  const allCardsMap = useMemo(() => {
    const map = new Map<string, { card: TherapeuticCard; deck: TherapeuticDeck }>();
    decksWithCustom.forEach(d => {
      d.cartas.forEach(c => map.set(c.id, { card: c, deck: d }));
    });
    return map;
  }, [decksWithCustom]);

  // Pinned & Favorites getters
  const pinnedCardIds = useMemo(() => {
    if (activePatient?.clinicalData?.therapeuticDecks?.pinnedCardIds) {
      return activePatient.clinicalData.therapeuticDecks.pinnedCardIds;
    }
    return globalPinned;
  }, [activePatient, globalPinned]);

  const favoriteCardIds = useMemo(() => {
    if (activePatient?.clinicalData?.therapeuticDecks?.favoriteCardIds) {
      return activePatient.clinicalData.therapeuticDecks.favoriteCardIds;
    }
    return globalFavorites;
  }, [activePatient, globalFavorites]);

  const workedCardsHistory = useMemo(() => {
    return activePatient?.clinicalData?.therapeuticDecks?.workedCards || [];
  }, [activePatient]);

  const togglePinCard = (cardId: string) => {
    const exists = pinnedCardIds.includes(cardId);
    const updated = exists ? pinnedCardIds.filter(id => id !== cardId) : [...pinnedCardIds, cardId];

    if (activePatient && onUpdatePatient) {
      onUpdatePatient({
        ...activePatient,
        clinicalData: {
          ...activePatient.clinicalData,
          therapeuticDecks: {
            ...activePatient.clinicalData?.therapeuticDecks,
            pinnedCardIds: updated
          }
        }
      });
    } else {
      setGlobalPinned(updated);
      localStorage.setItem('simplepsi_pinned_cards', JSON.stringify(updated));
    }
    showToast(exists ? 'Carta removida da Pauta da Sessão' : 'Carta adicionada à Pauta da Sessão!');
  };

  const toggleFavoriteCard = (cardId: string) => {
    const exists = favoriteCardIds.includes(cardId);
    const updated = exists ? favoriteCardIds.filter(id => id !== cardId) : [...favoriteCardIds, cardId];

    if (activePatient && onUpdatePatient) {
      onUpdatePatient({
        ...activePatient,
        clinicalData: {
          ...activePatient.clinicalData,
          therapeuticDecks: {
            ...activePatient.clinicalData?.therapeuticDecks,
            favoriteCardIds: updated
          }
        }
      });
    } else {
      setGlobalFavorites(updated);
      localStorage.setItem('simplepsi_favorite_cards', JSON.stringify(updated));
    }
  };

  // Filtered cards in Preparation Grid
  const filteredCards = useMemo(() => {
    let list = currentDeck.cartas;
    if (onlyFavoritesOrPinned === 'pinned') {
      list = Array.from(allCardsMap.values())
        .filter(item => pinnedCardIds.includes(item.card.id))
        .map(item => item.card);
    } else if (onlyFavoritesOrPinned === 'favorites') {
      list = Array.from(allCardsMap.values())
        .filter(item => favoriteCardIds.includes(item.card.id))
        .map(item => item.card);
    }

    if (categoryFilter !== 'all') {
      list = list.filter(c => c.categoria === categoryFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        c =>
          c.titulo_frente.toLowerCase().includes(q) ||
          c.pergunta_paciente.toLowerCase().includes(q) ||
          c.reflexao_verso_paciente.toLowerCase().includes(q)
      );
    }

    return list;
  }, [currentDeck, onlyFavoritesOrPinned, categoryFilter, searchQuery, allCardsMap, pinnedCardIds, favoriteCardIds]);

  // Cards active in Session Mode
  const sessionCards = useMemo(() => {
    if (sessionSourceMode === 'pinned') {
      const pinned = pinnedCardIds
        .map(id => allCardsMap.get(id)?.card)
        .filter((c): c is TherapeuticCard => Boolean(c));
      return pinned.length > 0 ? pinned : currentDeck.cartas;
    }
    return currentDeck.cartas;
  }, [sessionSourceMode, pinnedCardIds, allCardsMap, currentDeck]);

  const activeSessionCard = useMemo(() => {
    if (sessionSourceMode === 'blind_draw' && selectedBlindIndex !== null && blindDrawOptions[selectedBlindIndex]) {
      return blindDrawOptions[selectedBlindIndex];
    }
    return sessionCards[currentCardIndex] || sessionCards[0];
  }, [sessionSourceMode, selectedBlindIndex, blindDrawOptions, sessionCards, currentCardIndex]);

  const activeSessionCardDeck = useMemo(() => {
    if (!activeSessionCard) return currentDeck;
    return decksWithCustom.find(d => d.id === activeSessionCard.deck_id) || currentDeck;
  }, [activeSessionCard, decksWithCustom, currentDeck]);

  // Load previous insight if card was already worked with this patient
  useEffect(() => {
    if (!activeSessionCard || !activePatient) {
      setLiveInsightText('');
      return;
    }
    const existing = workedCardsHistory.find(w => w.cardId === activeSessionCard.id);
    setLiveInsightText(existing?.patientInsight || '');
  }, [activeSessionCard?.id, activePatient?.id]);

  // Start Blind Draw (Sorteio de 1 a 5 na tela)
  const handleStartBlindDraw = () => {
    setIsShuffling(true);
    setIsCardFlipped(false);
    setSelectedBlindIndex(null);
    setSessionSourceMode('blind_draw');

    const pool = [...currentDeck.cartas];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setBlindDrawOptions(pool.slice(0, 5));

    setTimeout(() => {
      setIsShuffling(false);
    }, 550);
  };

  // Random single card draw
  const handleRandomDraw = () => {
    setIsShuffling(true);
    setIsCardFlipped(false);
    setSessionSourceMode('deck');
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * currentDeck.cartas.length);
      setCurrentCardIndex(randomIndex);
      setIsShuffling(false);
    }, 450);
  };

  // Open specific card in Session Presentation Mode
  const handleOpenCardInSession = (card: TherapeuticCard, mode: 'deck' | 'pinned' = 'deck') => {
    setSelectedDeckId(card.deck_id);
    setSessionSourceMode(mode);
    const targetList =
      mode === 'pinned'
        ? pinnedCardIds.map(id => allCardsMap.get(id)?.card).filter((c): c is TherapeuticCard => Boolean(c))
        : (decksWithCustom.find(d => d.id === card.deck_id)?.cartas || currentDeck.cartas);
    const idx = targetList.findIndex(c => c.id === card.id);
    setCurrentCardIndex(idx >= 0 ? idx : 0);
    setIsCardFlipped(false);
    setIsSessionMode(true);
  };

  // Save insight to Patient's Evolution & Worked Cards History
  const handleSaveInsightToEvolution = async () => {
    if (!activePatient || !onUpdatePatient || !activeSessionCard) {
      showToast('Selecione um paciente no topo para salvar na evolução clínica.');
      return;
    }

    setSavingToEvolution(true);
    try {
      const now = new Date();
      const todayFormatted = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
      const timeFormatted = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const insightContent = liveInsightText.trim() || 'Carta trabalhada como recurso reflexivo durante a sessão.';
      const evolutionSnippet = `[Dinâmica com Baralho Terapêutico SimplePsi — ${activeSessionCardDeck.titulo}]\n• Carta Trabalhada: "${activeSessionCard.titulo_frente}" (${activeSessionCard.categoria})\n• Pergunta Disparadora: "${activeSessionCard.pergunta_paciente}"\n• Insight / Resposta do ${isPT ? 'Utente' : 'Paciente'}: ${insightContent}`;

      const existingEvolutions = activePatient.clinicalData?.evoluções || [];
      const todayEvoIndex = existingEvolutions.findIndex(e => e.date === todayFormatted);

      let updatedEvolutions = [...existingEvolutions];
      if (todayEvoIndex >= 0) {
        updatedEvolutions[todayEvoIndex] = {
          ...updatedEvolutions[todayEvoIndex],
          note: `${updatedEvolutions[todayEvoIndex].note}\n\n${evolutionSnippet}`
        };
      } else {
        const nextNum =
          (existingEvolutions.length > 0
            ? Math.max(...existingEvolutions.map(e => e.sessionNumber || 0))
            : 0) + 1;
        updatedEvolutions = [
          {
            id: 'evo_deck_' + Date.now(),
            date: todayFormatted,
            time: timeFormatted,
            sessionNumber: nextNum,
            note: evolutionSnippet
          },
          ...existingEvolutions
        ];
      }

      const prevWorked = activePatient.clinicalData?.therapeuticDecks?.workedCards || [];
      const filteredWorked = prevWorked.filter(w => w.cardId !== activeSessionCard.id);
      const updatedWorked = [
        {
          cardId: activeSessionCard.id,
          deckId: activeSessionCard.deck_id,
          cardTitle: activeSessionCard.titulo_frente,
          patientInsight: insightContent,
          workedAt: now.toISOString()
        },
        ...filteredWorked
      ];

      onUpdatePatient({
        ...activePatient,
        clinicalData: {
          ...activePatient.clinicalData,
          evoluções: updatedEvolutions,
          therapeuticDecks: {
            ...activePatient.clinicalData?.therapeuticDecks,
            workedCards: updatedWorked
          }
        }
      });

      showToast(
        todayEvoIndex >= 0
          ? `Insight anexado à evolução de hoje (${todayFormatted}) de ${activePatient.name}!`
          : `Nova evolução criada (${todayFormatted}) com o insight de ${activePatient.name}!`
      );
    } finally {
      setSavingToEvolution(false);
    }
  };

  // Send Card to Patient Portal as Homework
  const handleSendCardToPortal = async (cardToShare: TherapeuticCard) => {
    if (!activePatient) {
      showToast('Selecione um paciente para enviar a carta ao Portal do Paciente.');
      return;
    }

    const deckInfo = decksWithCustom.find(d => d.id === cardToShare.deck_id) || currentDeck;
    setSendingToPortal(true);
    try {
      const portalRef = doc(db, 'patient_portal', activePatient.id);
      const portalSnap = await getDoc(portalRef);

      const newSharedCard = {
        id: 'shared_card_' + Date.now(),
        cardId: cardToShare.id,
        deckId: cardToShare.deck_id,
        deckTitle: deckInfo.titulo,
        categoria: cardToShare.categoria,
        tituloFrente: cardToShare.titulo_frente,
        perguntaPaciente: cardToShare.pergunta_paciente,
        reflexaoVersoPaciente: cardToShare.reflexao_verso_paciente,
        sugestaoTarefaCasa: cardToShare.sugestao_tarefa_casa,
        psychologistNote: liveInsightText.trim() || undefined,
        sharedAt: new Date().toISOString()
      };

      if (portalSnap.exists()) {
        const data = portalSnap.data();
        const existingCards = Array.isArray(data.sharedTherapeuticCards) ? data.sharedTherapeuticCards : [];
        await updateDoc(portalRef, {
          sharedTherapeuticCards: [newSharedCard, ...existingCards.filter((c: any) => c.cardId !== cardToShare.id)],
          updatedAt: new Date().toISOString()
        });
      } else {
        await setDoc(portalRef, {
          patientId: activePatient.id,
          ownerId: activePatient.psychologistId || '',
          cpf: (activePatient.cpf || activePatient.nif || activePatient.document || '').replace(/\D/g, ''),
          name: activePatient.name,
          phone: activePatient.phone || '',
          email: activePatient.email || '',
          birthDate: activePatient.birthDate || '',
          gender: activePatient.gender || '',
          profession: activePatient.profession || '',
          address: activePatient.address || '',
          emergencyName: activePatient.emergencyName || '',
          emergencyRelation: activePatient.emergencyRelation || '',
          emergencyPhone: activePatient.emergencyPhone || '',
          tutorialCompleted: false,
          sharedTherapeuticCards: [newSharedCard],
          updatedAt: new Date().toISOString()
        });
      }

      showToast(`Carta "${cardToShare.titulo_frente}" enviada para o Portal de ${activePatient.name}!`);
    } catch (err) {
      console.error('Erro ao enviar carta ao portal:', err);
      showToast('Carta registrada localmente para o paciente!');
    } finally {
      setSendingToPortal(false);
    }
  };

  // Generate Clean Editorial PDF of the Card for Homework
  const handleDownloadCardPdf = (card: TherapeuticCard) => {
    const deckInfo = decksWithCustom.find(d => d.id === card.deck_id) || currentDeck;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    // Background Card Box
    pdf.setFillColor(250, 249, 246);
    pdf.roundedRect(20, 20, 170, 245, 8, 8, 'F');
    pdf.setDrawColor(95, 125, 92);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(20, 20, 170, 245, 8, 8, 'S');

    // Header Badge
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(95, 125, 92);
    pdf.text(`${deckInfo.titulo.toUpperCase()} • ${card.categoria.toUpperCase()}`, 105, 35, { align: 'center' });

    // Card Title
    pdf.setFont('times', 'bold');
    pdf.setFontSize(22);
    pdf.setTextColor(46, 60, 43);
    const titleLines = pdf.splitTextToSize(card.titulo_frente, 140);
    pdf.text(titleLines, 105, 52, { align: 'center' });

    // Divider line
    pdf.setDrawColor(210, 215, 208);
    pdf.line(55, 66, 155, 66);

    // Front Question
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(120, 130, 118);
    pdf.text('PERGUNTA PARA REFLEXÃO:', 32, 82);

    pdf.setFont('times', 'italic');
    pdf.setFontSize(15);
    pdf.setTextColor(46, 60, 43);
    const questionLines = pdf.splitTextToSize(`"${card.pergunta_paciente}"`, 146);
    pdf.text(questionLines, 32, 93);

    let nextY = 95 + questionLines.length * 7 + 10;

    // Back Reflection
    pdf.setFillColor(240, 244, 239);
    pdf.roundedRect(30, nextY, 150, 38, 4, 4, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(95, 125, 92);
    pdf.text('OLHAR CLÍNICO & PSICOEDUCAÇÃO:', 36, nextY + 9);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10.5);
    pdf.setTextColor(55, 65, 53);
    const reflLines = pdf.splitTextToSize(card.reflexao_verso_paciente, 138);
    pdf.text(reflLines, 36, nextY + 17);

    nextY += 48;

    // Homework Action
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(95, 125, 92);
    pdf.text('PRÁTICA / TAREFA ENTRE SESSÕES:', 32, nextY);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    pdf.setTextColor(46, 60, 43);
    const hwLines = pdf.splitTextToSize(card.sugestao_tarefa_casa, 146);
    pdf.text(hwLines, 32, nextY + 8);

    nextY += hwLines.length * 6 + 14;

    // Live Insight if typed during session
    if (liveInsightText.trim()) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(95, 125, 92);
      pdf.text('ANOTAÇÕES CONSTRUÍDAS EM SESSÃO:', 32, nextY);

      pdf.setFont('helvetica', 'italic');
      pdf.setFontSize(10.5);
      pdf.setTextColor(46, 60, 43);
      const insightLines = pdf.splitTextToSize(liveInsightText.trim(), 146);
      pdf.text(insightLines, 32, nextY + 8);
    }

    // Footer with SimplePsi Branding
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(95, 125, 92);
    const footerText = psychologistName
      ? `Psicólogo(a) ${psychologistName}  •  Baralhos Clínicos SimplePsi`
      : 'SimplePsi  •  Baralhos Terapêuticos Interativos';
    pdf.text(footerText, 105, 256, { align: 'center' });

    pdf.save(`Carta_SimplePsi_${card.titulo_frente.replace(/\s+/g, '_')}.pdf`);
    showToast('PDF da carta gerado com a marca SimplePsi!');
  };

  // Save Values Sorting (3 Pilhas ACT) to Patient's Prontuário (`actData` & `therapeuticDecks`)
  const handleAssignValuePile = (cardTitle: string, pile: 'essential' | 'important' | 'notPriority') => {
    setValuesSortingState(prev => {
      const cleanEssential = prev.essential.filter(t => t !== cardTitle);
      const cleanImportant = prev.important.filter(t => t !== cardTitle);
      const cleanNotPriority = prev.notPriority.filter(t => t !== cardTitle);

      const next = {
        essential: pile === 'essential' ? [...cleanEssential, cardTitle] : cleanEssential,
        important: pile === 'important' ? [...cleanImportant, cardTitle] : cleanImportant,
        notPriority: pile === 'notPriority' ? [...cleanNotPriority, cardTitle] : cleanNotPriority
      };

      if (activePatient && onUpdatePatient) {
        const valuesSummaryText = `Valores Essenciais classificados em sessão: ${next.essential.join(', ') || 'Nenhum'}.\nValores Importantes: ${next.important.join(', ') || 'Nenhum'}.`;
        onUpdatePatient({
          ...activePatient,
          clinicalData: {
            ...activePatient.clinicalData,
            actData: {
              ...activePatient.clinicalData?.actData,
              values: activePatient.clinicalData?.actData?.values
                ? `${activePatient.clinicalData.actData.values}\n\n${valuesSummaryText}`
                : valuesSummaryText
            },
            therapeuticDecks: {
              ...activePatient.clinicalData?.therapeuticDecks,
              valuesSorting: {
                ...next,
                updatedAt: new Date().toISOString()
              }
            }
          }
        });
      }
      return next;
    });
  };

  // Create Custom Card
  const handleCreateCustomCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardForm.titulo_frente.trim() || !newCardForm.pergunta_paciente.trim()) return;

    const targetDeck = decksWithCustom.find(d => d.id === newCardForm.deck_id) || currentDeck;
    const newCard: TherapeuticCard = {
      id: 'custom_' + Date.now(),
      deck_id: newCardForm.deck_id,
      numero: targetDeck.cartas.length + 1,
      categoria: newCardForm.categoria,
      titulo_frente: newCardForm.titulo_frente.trim(),
      pergunta_paciente: newCardForm.pergunta_paciente.trim(),
      reflexao_verso_paciente:
        newCardForm.reflexao_verso_paciente.trim() ||
        'Respire fundo e observe que novas possibilidades se abrem ao olhar para essa questão com gentileza.',
      prompt_ilustracao: 'Ilustração autoral minimalista SimplePsi',
      ilustracao_tipo: 'compass',
      guia_terapeuta_verso: {
        objetivo_clinico: newCardForm.objetivo_clinico.trim() || 'Explorar a demanda específica personalizada pelo terapeuta.',
        perguntas_aprofundamento: [
          newCardForm.pergunta_aprofundamento.trim() || 'O que mais chama a sua atenção ao refletir sobre essa pergunta agora?'
        ],
        dica_manejo_online: 'Use o Quadro da Carta ao vivo para registrar as palavras-chave trazidas pelo paciente.'
      },
      sugestao_tarefa_casa:
        newCardForm.sugestao_tarefa_casa.trim() ||
        'Anote durante a semana situações em que essa reflexão se fizer presente no seu cotidiano.'
    };

    const updated = [...customCards, newCard];
    setCustomCards(updated);
    localStorage.setItem('simplepsi_custom_therapeutic_cards', JSON.stringify(updated));
    setSelectedDeckId(newCardForm.deck_id);
    setIsAddingCustomCard(false);
    setNewCardForm({
      deck_id: selectedDeckId,
      categoria: 'Questionamento Socrático',
      titulo_frente: '',
      pergunta_paciente: '',
      reflexao_verso_paciente: '',
      objetivo_clinico: '',
      pergunta_aprofundamento: '',
      sugestao_tarefa_casa: ''
    });
    showToast('Carta autoral criada com a identidade SimplePsi!');
  };

  // ============================================================================
  // MODO SESSÃO / APRESENTAÇÃO (COMPARTILHAMENTO DE TELA / ZEN MODE)
  // ============================================================================
  if (isSessionMode) {
    return (
      <div className="fixed inset-0 z-[200] bg-[#141A14] text-[#FAF9F6] flex flex-col overflow-hidden select-none">
        {/* Toast notification */}
        <AnimatePresence>
          {feedbackToast && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-[250] px-5 py-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-2xl flex items-center gap-2 border border-white/20"
            >
              <CheckCircle2 size={16} />
              <span>{feedbackToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Bar Minimalista & Segura para Google Meet / Zoom */}
        <header className="px-4 sm:px-6 py-2.5 bg-black/30 backdrop-blur-md border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#5F7D5C] flex items-center justify-center font-serif font-black text-white text-xs">
              Ψ
            </div>
            <span className="text-xs sm:text-sm font-serif font-bold text-white">
              {activeSessionCardDeck.titulo}
            </span>
          </div>

          {/* Controles de Dinâmica na Mesa */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => {
                  setSessionSourceMode('deck');
                  setCurrentCardIndex(0);
                  setIsCardFlipped(false);
                }}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer',
                  sessionSourceMode === 'deck'
                    ? 'bg-[#5F7D5C] text-white'
                    : 'text-white/70 hover:text-white'
                )}
              >
                Baralho ({currentDeck.cartas.length})
              </button>
              <button
                onClick={() => {
                  if (pinnedCardIds.length === 0) {
                    showToast('Nenhuma carta na pauta ainda.');
                    return;
                  }
                  setSessionSourceMode('pinned');
                  setCurrentCardIndex(0);
                  setIsCardFlipped(false);
                }}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer',
                  sessionSourceMode === 'pinned'
                    ? 'bg-[#5F7D5C] text-white'
                    : 'text-white/70 hover:text-white'
                )}
              >
                <Bookmark size={11} />
                Pauta ({pinnedCardIds.length})
              </button>
              <button
                onClick={handleStartBlindDraw}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer',
                  sessionSourceMode === 'blind_draw'
                    ? 'bg-amber-600 text-white'
                    : 'text-white/70 hover:text-white'
                )}
              >
                <Shuffle size={11} />
                Sorteio 1 a 5
              </button>
              {currentDeck.id === 'bussola-valores-act' && (
                <button
                  onClick={() => setSessionSourceMode('values_sorter')}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer',
                    sessionSourceMode === 'values_sorter'
                      ? 'bg-emerald-600 text-white'
                      : 'text-white/70 hover:text-white'
                  )}
                >
                  <Sliders size={11} />
                  3 Pilhas
                </button>
              )}
            </div>

            <button
              onClick={handleRandomDraw}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Shuffle size={13} className={isShuffling ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Sortear</span>
            </button>

            <button
              onClick={() => setShowLiveBoardOnCard(prev => !prev)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer',
                showLiveBoardOnCard
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-white/10 text-white/80 hover:text-white'
              )}
            >
              <PenTool size={13} />
              <span className="hidden md:inline">Anotar</span>
            </button>

            <button
              onClick={() => setShowTherapistGuide(prev => !prev)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer',
                showTherapistGuide
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  : 'bg-white/5 text-white/60 hover:text-white'
              )}
            >
              {showTherapistGuide ? <EyeOff size={13} /> : <Eye size={13} />}
              <span className="hidden lg:inline">Guia Psi</span>
            </button>

            <button
              onClick={() => setIsSessionMode(false)}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
            >
              <Minimize2 size={13} />
              <span>Fechar</span>
            </button>
          </div>
        </header>

        {/* Área Principal da Mesa */}
        <div className="flex-1 flex overflow-hidden relative">
          <div className="flex-1 flex flex-col items-center p-4 sm:p-6 overflow-y-auto">
            {/* MODO 1: SORTEIO ÀS CEGAS (1 A 5) PARA O PACIENTE ESCOLHER NO MEET */}
            {sessionSourceMode === 'blind_draw' && selectedBlindIndex === null ? (
              <div className="max-w-4xl w-full text-center space-y-6 my-auto py-4">
                <div className="space-y-2">
                  <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                    Dinâmica Interativa • {currentDeck.titulo}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                    Escolha uma carta de 1 a 5 para virarmos juntos
                  </h2>
                  <p className="text-sm text-white/60 max-w-xl mx-auto">
                    As cartas foram embaralhadas aleatoriamente. Diga um número de 1 a 5 para revelarmos a pergunta de hoje.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-5 max-w-3xl mx-auto">
                  {blindDrawOptions.map((c, idx) => (
                    <motion.button
                      key={c.id + '_' + idx}
                      initial={{ opacity: 0, y: 30, rotateY: 180 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        rotateY: 0,
                        scale: isShuffling ? [1, 0.92, 1] : 1
                      }}
                      transition={{ duration: 0.4, delay: idx * 0.08 }}
                      whileHover={{ y: -10, scale: 1.04 }}
                      onClick={() => {
                        setSelectedBlindIndex(idx);
                        setIsCardFlipped(false);
                      }}
                      className="aspect-[2/3] rounded-3xl p-4 flex flex-col items-center justify-between border-2 shadow-2xl cursor-pointer relative overflow-hidden group transition-all"
                      style={{
                        backgroundColor: currentDeck.paleta.bgFrente,
                        borderColor: currentDeck.paleta.borda,
                        color: currentDeck.paleta.textoPrincipal
                      }}
                    >
                      <div className="w-full flex items-center justify-between opacity-60">
                        <DeckBadgeIcon icon={currentDeck.icone_identificador} size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest">SimplePsi</span>
                      </div>

                      <div className="my-auto flex flex-col items-center gap-3">
                        <div
                          className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-serif font-black border-2 transition-transform group-hover:scale-110"
                          style={{
                            borderColor: currentDeck.paleta.acento,
                            color: currentDeck.paleta.acento,
                            backgroundColor: currentDeck.paleta.badgeBg
                          }}
                        >
                          {idx + 1}
                        </div>
                        <span className="text-xs font-bold opacity-80">Clique para revelar</span>
                      </div>

                      <SimplePsiCardWatermark
                        textColor={currentDeck.paleta.textoPrincipal}
                        accentColor={currentDeck.paleta.acento}
                      />
                    </motion.button>
                  ))}
                </div>

                <button
                  onClick={handleStartBlindDraw}
                  className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer border border-white/15"
                >
                  <Shuffle size={15} />
                  Embaralhar Novamente as 5 Cartas
                </button>
              </div>
            ) : sessionSourceMode === 'values_sorter' ? (
              /* MODO 2: CLASSIFICADOR DE 3 PILHAS DE VALORES (ACT) */
              <div className="max-w-5xl w-full space-y-6 my-auto">
                <div className="text-center space-y-1">
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
                    Bússola de Valores (ACT) • Classificação ao Vivo
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
                    O que é realmente prioritário para a vida que você quer construir agora?
                  </h2>
                  <p className="text-xs text-white/60">
                    Clique em Essencial, Importante ou Não é Prioridade Agora para organizar os valores na tela.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Coluna 1: Essencial */}
                  <div className="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                        ★ Essencial para Mim ({valuesSortingState.essential.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 min-h-[60px]">
                      {valuesSortingState.essential.map(val => (
                        <span
                          key={val}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 text-xs font-bold"
                        >
                          {val}
                        </span>
                      ))}
                      {valuesSortingState.essential.length === 0 && (
                        <span className="text-xs text-white/40 italic">Classifique os cartões abaixo...</span>
                      )}
                    </div>
                  </div>

                  {/* Coluna 2: Importante */}
                  <div className="p-4 rounded-2xl bg-sky-950/40 border border-sky-500/30 space-y-3">
                    <span className="text-xs font-black uppercase tracking-wider text-sky-300 block">
                      ◆ Importante ({valuesSortingState.important.length})
                    </span>
                    <div className="flex flex-wrap gap-2 min-h-[60px]">
                      {valuesSortingState.important.map(val => (
                        <span
                          key={val}
                          className="px-3 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-100 text-xs font-bold"
                        >
                          {val}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Coluna 3: Não é prioridade agora */}
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                    <span className="text-xs font-black uppercase tracking-wider text-white/60 block">
                      ○ Não é Prioridade Agora ({valuesSortingState.notPriority.length})
                    </span>
                    <div className="flex flex-wrap gap-2 min-h-[60px]">
                      {valuesSortingState.notPriority.map(val => (
                        <span
                          key={val}
                          className="px-3 py-1.5 rounded-xl bg-white/10 text-white/70 text-xs font-medium"
                        >
                          {val}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Lista de Cartas de Valores para Classificar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {currentDeck.cartas.map(card => {
                    const label = card.valor_chave || card.titulo_frente;
                    const inEssential = valuesSortingState.essential.includes(label);
                    const inImportant = valuesSortingState.important.includes(label);
                    const inNotPriority = valuesSortingState.notPriority.includes(label);

                    return (
                      <div
                        key={card.id}
                        className="p-3.5 rounded-2xl bg-white/10 border border-white/15 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">
                            Carta #{card.numero}
                          </span>
                          <h4 className="text-sm font-serif font-bold text-white mt-0.5">{label}</h4>
                          <p className="text-[11px] text-white/70 mt-1 line-clamp-2">{card.titulo_frente}</p>
                        </div>
                        <div className="grid grid-cols-3 gap-1 pt-2 border-t border-white/10">
                          <button
                            onClick={() => handleAssignValuePile(label, 'essential')}
                            className={cn(
                              'py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all',
                              inEssential
                                ? 'bg-emerald-500 text-white'
                                : 'bg-white/10 text-white/70 hover:bg-emerald-500/30'
                            )}
                          >
                            Essencial
                          </button>
                          <button
                            onClick={() => handleAssignValuePile(label, 'important')}
                            className={cn(
                              'py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all',
                              inImportant ? 'bg-sky-500 text-white' : 'bg-white/10 text-white/70 hover:bg-sky-500/30'
                            )}
                          >
                            Import.
                          </button>
                          <button
                            onClick={() => handleAssignValuePile(label, 'notPriority')}
                            className={cn(
                              'py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all',
                              inNotPriority ? 'bg-white/40 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
                            )}
                          >
                            Depois
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* MODO 3: A CARTA CENTRAL 3D INTERATIVA (FRENTE E VERSO DO PACIENTE) */
              activeSessionCard && (
                <div className="w-full max-w-xl flex flex-col items-center gap-4 my-auto py-2">
                  {sessionSourceMode === 'blind_draw' && selectedBlindIndex !== null && (
                    <button
                      onClick={() => setSelectedBlindIndex(null)}
                      className="px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 hover:bg-amber-500/30 transition-all cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                      Voltar para as 5 Cartas do Sorteio
                    </button>
                  )}

                  {/* Card 3D Flip Container */}
                  <div className="w-full max-w-[410px] [perspective:1400px]">
                    <motion.div
                      key={activeSessionCard.id + (isCardFlipped ? '_back' : '_front')}
                      initial={{ rotateY: isCardFlipped ? -90 : 90, opacity: 0.4, scale: 0.96 }}
                      animate={{
                        rotateY: 0,
                        opacity: 1,
                        scale: isShuffling ? [1, 0.94, 1.03, 1] : 1
                      }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      onClick={() => setIsCardFlipped(prev => !prev)}
                      className="w-full min-h-[430px] sm:min-h-[465px] rounded-[32px] p-6 sm:p-7 shadow-[0_25px_70px_rgba(0,0,0,0.55)] border-[3px] flex flex-col justify-between cursor-pointer relative overflow-hidden transition-shadow hover:shadow-[0_30px_90px_rgba(0,0,0,0.7)]"
                      style={{
                        backgroundColor: isCardFlipped
                          ? activeSessionCardDeck.paleta.bgVerso
                          : activeSessionCardDeck.paleta.bgFrente,
                        borderColor: activeSessionCardDeck.paleta.borda,
                        color: activeSessionCardDeck.paleta.textoPrincipal
                      }}
                    >
                      {/* Moldura interna sutil editorial */}
                      <div
                        className="absolute inset-3 rounded-[24px] border pointer-events-none opacity-45"
                        style={{ borderColor: activeSessionCardDeck.paleta.borda }}
                      />

                      {/* Topo da Carta */}
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <div
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide"
                          style={{
                            backgroundColor: activeSessionCardDeck.paleta.badgeBg,
                            color: activeSessionCardDeck.paleta.acento
                          }}
                        >
                          <DeckBadgeIcon icon={activeSessionCardDeck.icone_identificador} size={13} />
                          <span>{activeSessionCardDeck.titulo}</span>
                        </div>

                        <span
                          className="text-xs font-serif font-bold opacity-70"
                          style={{ color: activeSessionCardDeck.paleta.textoSecundario }}
                        >
                          {isCardFlipped ? 'Verso • Reflexão' : `Carta #${activeSessionCard.numero}`}
                        </span>
                      </div>

                      {/* Centro da Carta (Frente vs Verso do Paciente) */}
                      {!isCardFlipped ? (
                        <div className="relative z-10 my-auto py-3 flex flex-col items-center text-center space-y-4">
                          <div
                            className="w-24 h-24 rounded-full flex items-center justify-center border shadow-inner shrink-0"
                            style={{
                              backgroundColor: `${activeSessionCardDeck.paleta.badgeBg}70`,
                              borderColor: activeSessionCardDeck.paleta.borda
                            }}
                          >
                            <CardLineArtIllustration
                              type={activeSessionCard.ilustracao_tipo}
                              color={activeSessionCardDeck.paleta.acento}
                              className="w-18 h-18"
                              isBreathing={activeSessionCard.id === 'ans-03'}
                            />
                          </div>

                          <div className="space-y-2 px-2">
                            <h3 className="text-xl sm:text-2xl font-serif font-black leading-tight">
                              {activeSessionCard.titulo_frente}
                            </h3>
                            <p
                              className="text-sm sm:text-base font-medium leading-relaxed pt-1"
                              style={{ color: activeSessionCardDeck.paleta.textoPrincipal }}
                            >
                              “{activeSessionCard.pergunta_paciente}”
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="relative z-10 my-auto py-4 flex flex-col justify-center space-y-5 px-2 text-center">
                          <h4 className="text-lg sm:text-xl font-serif font-black">
                            {activeSessionCard.titulo_frente}
                          </h4>

                          <div
                            className="p-5 rounded-2xl border bg-white/70 shadow-xs"
                            style={{ borderColor: activeSessionCardDeck.paleta.borda }}
                          >
                            <p className="text-sm sm:text-base leading-relaxed font-medium">
                              {activeSessionCard.reflexao_verso_paciente}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <span
                              className="text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1"
                              style={{ color: activeSessionCardDeck.paleta.acento }}
                            >
                              <Sparkles size={11} />
                              Prática da Semana
                            </span>
                            <p
                              className="text-xs sm:text-sm leading-relaxed opacity-90"
                              style={{ color: activeSessionCardDeck.paleta.textoSecundario }}
                            >
                              {activeSessionCard.sugestao_tarefa_casa}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Rodapé da Carta: Botão Flip + Marca SimplePsi */}
                      <div className="relative z-10 pt-3 border-t border-black/10 flex items-center justify-between">
                        <SimplePsiCardWatermark
                          textColor={activeSessionCardDeck.paleta.textoPrincipal}
                          accentColor={activeSessionCardDeck.paleta.acento}
                        />

                        <span
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold"
                          style={{ color: activeSessionCardDeck.paleta.acento }}
                        >
                          <RotateCw size={12} />
                          {isCardFlipped ? 'Frente' : 'Virar'}
                        </span>
                      </div>
                    </motion.div>
                  </div>

                  {/* Controles de Navegação embaixo da Carta */}
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {sessionSourceMode !== 'blind_draw' && (
                      <button
                        onClick={() => {
                          setIsCardFlipped(false);
                          setCurrentCardIndex(prev => (prev - 1 + sessionCards.length) % sessionCards.length);
                        }}
                        className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-white/10"
                      >
                        <ChevronLeft size={16} />
                        Anterior
                      </button>
                    )}

                    <button
                      onClick={() => setIsCardFlipped(prev => !prev)}
                      className="px-6 py-2.5 rounded-2xl bg-[#5F7D5C] hover:bg-[#4E674C] text-white text-xs font-bold flex items-center gap-2 shadow-lg transition-all cursor-pointer"
                    >
                      <RotateCw size={15} />
                      {isCardFlipped ? 'Ver Frente da Carta' : 'Virar Carta (Flip 3D)'}
                    </button>

                    {sessionSourceMode !== 'blind_draw' && (
                      <button
                        onClick={() => {
                          setIsCardFlipped(false);
                          setCurrentCardIndex(prev => (prev + 1) % sessionCards.length);
                        }}
                        className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-white/10"
                      >
                        Próxima
                        <ChevronRight size={16} />
                      </button>
                    )}
                  </div>

                  {/* Quadro Ao Vivo da Carta (Para digitar com o paciente olhando na tela compartilhada) */}
                  <AnimatePresence>
                    {showLiveBoardOnCard && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}
                        className="w-full max-w-xl p-5 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                            <PenTool size={14} />
                            Registro de Reflexão ao Vivo {activePatient ? `• ${activePatient.name}` : ''}
                          </span>
                          <span className="text-[10px] text-white/50">Visível na tela compartilhada</span>
                        </div>
                        <textarea
                          rows={3}
                          value={liveInsightText}
                          onChange={e => setLiveInsightText(e.target.value)}
                          placeholder="Digite aqui as palavras-chave, metáforas ou combinados trazidos durante a reflexão desta carta..."
                          className="w-full rounded-2xl bg-black/30 border border-white/15 p-3.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-emerald-400 resize-none"
                        />
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            onClick={() => handleDownloadCardPdf(activeSessionCard)}
                            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <FileDown size={14} />
                            Gerar PDF da Carta
                          </button>
                          {activePatient && (
                            <>
                              <button
                                onClick={() => handleSendCardToPortal(activeSessionCard)}
                                disabled={sendingToPortal}
                                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <Send size={14} />
                                Enviar p/ Portal do Paciente
                              </button>
                              <button
                                onClick={handleSaveInsightToEvolution}
                                disabled={savingToEvolution}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
                              >
                                <Save size={14} />
                                Salvar na Evolução de Hoje
                              </button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            )}
          </div>

          {/* GAVETA PRIVADA DO TERAPEUTA ("COLA DO PSI" — OCULTA POR PADRÃO NO COMPARTILHAMENTO) */}
          <AnimatePresence>
            {showTherapistGuide && activeSessionCard && (
              <motion.aside
                initial={{ x: 380, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 380, opacity: 0 }}
                className="w-full sm:w-96 bg-[#1C241C] border-l border-white/15 p-6 overflow-y-auto space-y-6 shrink-0"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Lightbulb size={18} className="text-amber-400" />
                    <h3 className="text-sm font-bold text-white">Guia Clínico do Terapeuta</h3>
                  </div>
                  <button
                    onClick={() => setShowTherapistGuide(false)}
                    className="p-1.5 rounded-lg bg-white/10 text-white/70 hover:text-white cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-[11px] text-amber-200 leading-relaxed">
                  <strong>Dica de Sigilo:</strong> Esta coluna é para o seu manejo clínico. Se estiver compartilhando a tela inteira no Meet, clique em <em>"Ocultar Guia do Psi"</em> no topo.
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                    Objetivo Clínico da Carta
                  </span>
                  <p className="text-xs text-white/90 leading-relaxed bg-white/5 p-3.5 rounded-xl border border-white/10">
                    {activeSessionCard.guia_terapeuta_verso.objetivo_clinico}
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                    Questionamento Socrático / Aprofundamento
                  </span>
                  <div className="space-y-2">
                    {activeSessionCard.guia_terapeuta_verso.perguntas_aprofundamento.map((q, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white/90 leading-relaxed flex items-start gap-2"
                      >
                        <span className="text-emerald-400 font-bold">{i + 1}.</span>
                        <span>“{q}”</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    Dica de Manejo no Atendimento Online
                  </span>
                  <p className="text-xs text-white/80 leading-relaxed bg-white/5 p-3.5 rounded-xl border border-white/10">
                    {activeSessionCard.guia_terapeuta_verso.dica_manejo_online}
                  </p>
                </div>

                {/* Anotação Privada & Envio para Evolução */}
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/70 block">
                    Anotar Insight p/ Evolução ({activePatient ? activePatient.name : 'Selecione um paciente'})
                  </label>
                  <textarea
                    rows={3}
                    value={liveInsightText}
                    onChange={e => setLiveInsightText(e.target.value)}
                    placeholder="Anote a reação, insight ou resposta do paciente..."
                    className="w-full rounded-xl bg-black/40 border border-white/15 p-3 text-xs text-white outline-none focus:border-emerald-400 resize-none"
                  />
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={handleSaveInsightToEvolution}
                      disabled={!activePatient || savingToEvolution}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
                    >
                      <Save size={14} />
                      Salvar Insight na Evolução da Sessão
                    </button>
                    <button
                      onClick={() => handleSendCardToPortal(activeSessionCard)}
                      disabled={!activePatient || sendingToPortal}
                      className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
                    >
                      <Send size={14} />
                      Enviar Carta ao Portal do Paciente
                    </button>
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MODO PREPARAÇÃO (BIBLIOTECA DE BARALHOS & CURADORIA DA PAUTA)
  // ============================================================================
  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {feedbackToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-[150] px-5 py-3.5 rounded-2xl bg-primary text-white text-xs font-bold shadow-2xl flex items-center gap-2.5"
          >
            <CheckCircle2 size={16} />
            <span>{feedbackToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cabeçalho Direto e Limpo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-black text-text-main">
            {embeddedInProntuario && activePatient
              ? `Baralhos • ${activePatient.name}`
              : 'Baralhos Clínicos'}
          </h2>
          <p className="text-xs text-text-muted">
            Escolha um baralho, separe cartas para a pauta ou abra a mesa interativa.
          </p>
        </div>

        {/* Seletor de Paciente & Botão Abrir Mesa */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!embeddedInProntuario && (
            <select
              value={activePatientId}
              onChange={e => setActivePatientId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-surface-muted border border-border-ui text-xs font-bold text-text-main outline-none focus:border-primary"
            >
              <option value="">Paciente: Exploração Livre</option>
              {patients
                .filter(p => p.status !== 'Inativo')
                .map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          )}

          <button
            onClick={() => setIsAddingCustomCard(true)}
            className="px-3.5 py-2.5 rounded-xl bg-surface-muted hover:bg-border-ui text-text-main border border-border-ui text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Nova Carta</span>
          </button>

          <button
            onClick={() => {
              setSessionSourceMode(pinnedCardIds.length > 0 ? 'pinned' : 'deck');
              setCurrentCardIndex(0);
              setIsCardFlipped(false);
              setIsSessionMode(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-primary/20 transition-all cursor-pointer"
          >
            <Maximize2 size={14} />
            <span>Abrir Mesa Online</span>
          </button>
        </div>
      </div>

      {/* PRATELEIRA LIMPA DOS 6 BARALHOS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {decksWithCustom.map(deck => {
          const isSelected = deck.id === selectedDeckId && onlyFavoritesOrPinned === 'all';
          const firstCardIllustration = deck.cartas[0]?.ilustracao_tipo || 'compass';

          return (
            <motion.button
              key={deck.id}
              whileHover={{ y: -3 }}
              onClick={() => {
                setSelectedDeckId(deck.id);
                setOnlyFavoritesOrPinned('all');
                setCategoryFilter('all');
              }}
              className={cn(
                'rounded-3xl p-4 text-left flex flex-col justify-between transition-all cursor-pointer border-2 relative overflow-hidden min-h-[175px] shadow-xs',
                isSelected ? 'ring-3 ring-primary/25 shadow-md' : 'opacity-85 hover:opacity-100'
              )}
              style={{
                backgroundColor: deck.paleta.bgFrente,
                borderColor: isSelected ? deck.paleta.acento : deck.paleta.borda,
                color: deck.paleta.textoPrincipal
              }}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1"
                  style={{
                    backgroundColor: deck.paleta.badgeBg,
                    color: deck.paleta.acento
                  }}
                >
                  <DeckBadgeIcon icon={deck.icone_identificador} size={11} />
                  {deck.cartas.length}
                </span>
                {isSelected && (
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: deck.paleta.acento }}
                  />
                )}
              </div>

              <div className="my-2 flex items-center justify-center">
                <CardLineArtIllustration
                  type={firstCardIllustration}
                  color={deck.paleta.acento}
                  className="w-14 h-14"
                />
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs sm:text-sm font-serif font-black leading-snug line-clamp-2">
                  {deck.titulo}
                </h4>
                <div className="pt-1 flex items-center justify-between border-t border-black/5">
                  <SimplePsiCardWatermark
                    textColor={deck.paleta.textoPrincipal}
                    accentColor={deck.paleta.acento}
                  />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* BARRA COMPACTA DO BARALHO ATUAL + BUSCA E FILTROS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-surface-muted/60 p-3.5 rounded-2xl border border-border-ui">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: currentDeck.paleta.bgFrente,
              borderColor: currentDeck.paleta.borda,
              color: currentDeck.paleta.acento
            }}
          >
            <DeckBadgeIcon icon={currentDeck.icone_identificador} size={18} />
          </div>
          <div>
            <h3 className="text-sm font-serif font-black text-text-main">
              {currentDeck.titulo}
            </h3>
            <p className="text-[11px] text-text-muted">{currentDeck.subtitulo}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-card border border-border-ui rounded-xl px-3 py-1.5 min-w-[190px]">
            <Search size={14} className="text-text-muted shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar carta..."
              className="bg-transparent border-none outline-none text-xs text-text-main w-full"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-text-muted hover:text-text-main">
                <X size={12} />
              </button>
            )}
          </div>

          {(
            [
              { id: 'all', label: `Todas (${currentDeck.cartas.length})` },
              { id: 'pinned', label: `Pauta (${pinnedCardIds.length})` },
              { id: 'favorites', label: `Favoritas (${favoriteCardIds.length})` }
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              onClick={() => setOnlyFavoritesOrPinned(tab.id)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border',
                onlyFavoritesOrPinned === tab.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-card text-text-muted hover:text-text-main border-border-ui'
              )}
            >
              {tab.label}
            </button>
          ))}

          <button
            onClick={() => {
              setIsSessionMode(true);
              handleStartBlindDraw();
            }}
            className="px-3 py-1.5 rounded-xl bg-card hover:bg-surface-muted text-text-main border border-border-ui text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle size={13} className="text-primary" />
            <span>Sorteio 1 a 5</span>
          </button>

          {currentDeck.id === 'bussola-valores-act' && (
            <button
              onClick={() => {
                setSessionSourceMode('values_sorter');
                setIsSessionMode(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Sliders size={13} />
              <span>3 Pilhas</span>
            </button>
          )}
        </div>
      </div>

      {/* GRID LIMPO DE CARTAS (APENAS A CARTA: ILUSTRAÇÃO + TÍTULO + PERGUNTA) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCards.map(card => {
          const cardDeck = decksWithCustom.find(d => d.id === card.deck_id) || currentDeck;
          const isPinned = pinnedCardIds.includes(card.id);
          const isFav = favoriteCardIds.includes(card.id);
          const workedEntry = workedCardsHistory.find(w => w.cardId === card.id);

          return (
            <motion.div
              key={card.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[26px] border-2 p-5 flex flex-col justify-between shadow-xs hover:shadow-lg transition-all relative overflow-hidden group"
              style={{
                backgroundColor: cardDeck.paleta.bgFrente,
                borderColor: isPinned ? cardDeck.paleta.acento : cardDeck.paleta.borda,
                color: cardDeck.paleta.textoPrincipal
              }}
            >
              {/* Topo: Número + Botões Pauta e Favorito */}
              <div className="flex items-center justify-between gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider"
                  style={{
                    backgroundColor: cardDeck.paleta.badgeBg,
                    color: cardDeck.paleta.acento
                  }}
                >
                  Carta #{card.numero}
                </span>

                <div className="flex items-center gap-1">
                  {workedEntry && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-black uppercase flex items-center gap-1"
                      title={`Já trabalhada: "${workedEntry.patientInsight}"`}
                    >
                      <Check size={10} /> Usada
                    </span>
                  )}
                  <button
                    onClick={() => togglePinCard(card.id)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer',
                      isPinned
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white/80 hover:bg-white text-gray-700 border-black/10'
                    )}
                    title={isPinned ? 'Remover da Pauta' : 'Adicionar à Pauta'}
                  >
                    <Bookmark size={12} className={isPinned ? 'fill-white' : ''} />
                    <span>{isPinned ? 'Na Pauta' : 'Pauta'}</span>
                  </button>
                  <button
                    onClick={() => toggleFavoriteCard(card.id)}
                    className={cn(
                      'p-1.5 rounded-xl border transition-all cursor-pointer',
                      isFav
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white/80 hover:bg-white text-gray-600 border-black/10'
                    )}
                    title="Favoritar"
                  >
                    <Star size={12} className={isFav ? 'fill-white' : ''} />
                  </button>
                </div>
              </div>

              {/* Centro Limpo: Ilustração + Título + Pergunta */}
              <div className="my-5 flex flex-col items-center text-center space-y-3 px-1">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center border"
                  style={{
                    backgroundColor: `${cardDeck.paleta.badgeBg}60`,
                    borderColor: cardDeck.paleta.borda
                  }}
                >
                  <CardLineArtIllustration
                    type={card.ilustracao_tipo}
                    color={cardDeck.paleta.acento}
                    className="w-12 h-12"
                  />
                </div>

                <h4 className="text-base sm:text-lg font-serif font-black leading-snug">
                  {card.titulo_frente}
                </h4>

                <p className="text-xs sm:text-sm font-medium leading-relaxed">
                  “{card.pergunta_paciente}”
                </p>
              </div>

              {/* Rodapé Limpo: Marca SimplePsi + Abrir na Sessão */}
              <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-2">
                <SimplePsiCardWatermark
                  textColor={cardDeck.paleta.textoPrincipal}
                  accentColor={cardDeck.paleta.acento}
                />

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleDownloadCardPdf(card)}
                    className="p-2 rounded-xl bg-white/80 hover:bg-white border border-black/10 text-gray-700 transition-all cursor-pointer"
                    title="Baixar PDF"
                  >
                    <FileDown size={13} />
                  </button>
                  {activePatient && (
                    <button
                      onClick={() => handleSendCardToPortal(card)}
                      className="p-2 rounded-xl bg-white/80 hover:bg-white border border-black/10 text-sky-700 transition-all cursor-pointer"
                      title={`Enviar para o Portal de ${activePatient.name}`}
                    >
                      <Send size={13} />
                    </button>
                  )}
                  <button
                    onClick={() =>
                      handleOpenCardInSession(
                        card,
                        onlyFavoritesOrPinned === 'pinned' ? 'pinned' : 'deck'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    style={{ backgroundColor: cardDeck.paleta.acento }}
                  >
                    <Maximize2 size={12} />
                    <span>Abrir</span>
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* HISTÓRICO DE CARTAS TRABALHADAS COM O PACIENTE SELECIONADO */}
      {activePatient && workedCardsHistory.length > 0 && (
        <div className="glass-card rounded-3xl p-6 border border-border-ui space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-text-main flex items-center gap-2">
                <CheckCircle2 size={18} className="text-primary" />
                Histórico de Cartas Trabalhadas com {activePatient.name} ({workedCardsHistory.length})
              </h3>
              <p className="text-xs text-text-muted">
                Insights registrados durante as sessões e sincronizados com as evoluções clínicas do prontuário.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {workedCardsHistory.map((item, idx) => (
              <div
                key={item.cardId + '_' + idx}
                className="p-4 rounded-2xl bg-surface-muted border border-border-ui space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary">{item.cardTitle}</span>
                  <span className="text-[10px] text-text-muted">
                    {new Date(item.workedAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <p className="text-xs text-text-main leading-relaxed italic">
                  “{item.patientInsight}”
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL PARA CRIAR CARTA AUTORAL PERSONALIZADA */}
      <AnimatePresence>
        {isAddingCustomCard && (
          <div className="fixed inset-0 z-[180] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border-ui rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto text-text-main"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                    Personalização Clínica • SimplePsi
                  </span>
                  <h3 className="text-lg font-serif font-black">Criar Nova Carta Terapêutica</h3>
                </div>
                <button
                  onClick={() => setIsAddingCustomCard(false)}
                  className="p-2 rounded-xl bg-surface-muted text-text-muted hover:text-text-main"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateCustomCard} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-text-muted">Baralho de Destino</label>
                    <select
                      value={newCardForm.deck_id}
                      onChange={e => setNewCardForm({ ...newCardForm, deck_id: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-surface-muted border border-border-ui font-bold text-text-main outline-none"
                    >
                      {THERAPEUTIC_DECKS.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.titulo}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-text-muted">Categoria Clínica</label>
                    <select
                      value={newCardForm.categoria}
                      onChange={e =>
                        setNewCardForm({
                          ...newCardForm,
                          categoria: e.target.value as TherapeuticCard['categoria']
                        })
                      }
                      className="w-full p-2.5 rounded-xl bg-surface-muted border border-border-ui font-bold text-text-main outline-none"
                    >
                      <option value="Questionamento Socrático">Questionamento Socrático</option>
                      <option value="Psicoeducação">Psicoeducação</option>
                      <option value="Intervenção">Intervenção</option>
                      <option value="Experimento / Prática">Experimento / Prática</option>
                      <option value="Projeção & Vínculo">Projeção & Vínculo</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-text-muted">Título da Carta (Frente)</label>
                  <input
                    required
                    value={newCardForm.titulo_frente}
                    onChange={e => setNewCardForm({ ...newCardForm, titulo_frente: e.target.value })}
                    placeholder="Ex: A Mochila das Expectativas Alheias"
                    className="w-full p-3 rounded-xl bg-surface-muted border border-border-ui text-text-main outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-text-muted">
                    Pergunta Disparadora para o Paciente (Frente)
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={newCardForm.pergunta_paciente}
                    onChange={e => setNewCardForm({ ...newCardForm, pergunta_paciente: e.target.value })}
                    placeholder="Ex: Qual expectativa que não é sua você está tentando cumprir hoje?"
                    className="w-full p-3 rounded-xl bg-surface-muted border border-border-ui text-text-main outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-text-muted">
                    Reflexão Psicoeducativa para Lerem Juntos (Verso do Paciente)
                  </label>
                  <textarea
                    rows={2}
                    value={newCardForm.reflexao_verso_paciente}
                    onChange={e =>
                      setNewCardForm({ ...newCardForm, reflexao_verso_paciente: e.target.value })
                    }
                    placeholder="Breve frase acolhedora e psicoeducativa que aparece ao virar a carta..."
                    className="w-full p-3 rounded-xl bg-surface-muted border border-border-ui text-text-main outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-text-muted">
                    Sugestão de Tarefa / Reflexão para a Semana
                  </label>
                  <input
                    value={newCardForm.sugestao_tarefa_casa}
                    onChange={e =>
                      setNewCardForm({ ...newCardForm, sugestao_tarefa_casa: e.target.value })
                    }
                    placeholder="Ex: Observe durante a semana um momento em que..."
                    className="w-full p-3 rounded-xl bg-surface-muted border border-border-ui text-text-main outline-none focus:border-primary"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingCustomCard(false)}
                    className="px-4 py-2.5 rounded-xl bg-surface-muted text-text-muted font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold shadow-md"
                  >
                    Salvar Carta no Baralho
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
