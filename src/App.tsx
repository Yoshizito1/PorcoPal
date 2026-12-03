import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Home,
  Plus,
  Settings,
  Trash2,
  Utensils,
} from 'lucide-react';
import {
  computePigMood,
  FOOD_DATABASE,
  MEAL_CATEGORIES,
  MOOD_META,
} from './data/foodsAndReactions';
import {
  DaySummary,
  LoggedMeal,
  MealCategory,
  PigAccessory,
  UserProfile,
} from './types';
import { PorcoMascot } from './components/PorcoMascot';
import { AddMealModal } from './components/AddMealModal';
import { StatsAndHistoryTab } from './components/StatsAndHistoryTab';
import { SettingsTab } from './components/SettingsTab';

const STORAGE_PROFILE_KEY = 'porcopal_profile_v1';
const STORAGE_HISTORY_KEY = 'porcopal_history_v1';

function toDateKey(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getDefaultCategoryByHour(): MealCategory {
  const h = new Date().getHours();
  if (h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 18) return 'snack';
  return 'dinner';
}

const DEFAULT_PROFILE: UserProfile = {
  userName: 'Palestrino',
  pigName: 'Gobatto',
  calorieGoal: 2000,
  proteinGoal: 140,
  carbsGoal: 220,
  fatGoal: 65,
  waterGoal: 8,
  accessory: 'headband',
};

function buildInitialHistory(): Record<string, DaySummary> {
  const now = new Date();
  const d1 = new Date(now);
  d1.setDate(now.getDate() - 1);
  const d2 = new Date(now);
  d2.setDate(now.getDate() - 2);

  const key1 = toDateKey(d1);
  const key2 = toDateKey(d2);

  return {
    [key2]: {
      date: key2,
      waterGlasses: 8,
      meals: [
        {
          id: 'seed-1',
          date: key2,
          timestamp: d2.getTime(),
          category: 'breakfast',
          name: 'Ovos Mexidos + Pão na Chapa',
          emoji: '🍳',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: 410,
          protein: 21,
          carbs: 38,
          fat: 18,
          quality: 'craque',
          reactionQuote: 'Dupla de zaga sólida pra começar o dia!',
        },
        {
          id: 'seed-2',
          date: key2,
          timestamp: d2.getTime() + 3600000,
          category: 'lunch',
          name: 'PF Alviverde: Arroz, Feijão, Frango e Salada',
          emoji: '🍛',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: 520,
          protein: 42,
          carbs: 58,
          fat: 11,
          quality: 'craque',
          reactionQuote: 'O 4-3-3 que nunca falha!',
        },
        {
          id: 'seed-3',
          date: key2,
          timestamp: d2.getTime() + 7200000,
          category: 'snack',
          name: 'Iogurte Natural + Frutas e Aveia',
          emoji: '🥣',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: 230,
          protein: 13,
          carbs: 32,
          fat: 5,
          quality: 'craque',
          reactionQuote: 'Padrão Academia de Futebol!',
        },
        {
          id: 'seed-4',
          date: key2,
          timestamp: d2.getTime() + 10800000,
          category: 'dinner',
          name: 'Pizza da Palestra (2 Fatias)',
          emoji: '🍕',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: 620,
          protein: 24,
          carbs: 68,
          fat: 28,
          quality: 'var',
          reactionQuote: 'Pizza na Caraíbas pós-jogo coube certinho na meta!',
        },
      ],
    },
    [key1]: {
      date: key1,
      waterGlasses: 7,
      meals: [
        {
          id: 'seed-5',
          date: key1,
          timestamp: d1.getTime(),
          category: 'breakfast',
          name: 'Tapioca com Frango e Requeijão',
          emoji: '🌮',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: 310,
          protein: 22,
          carbs: 36,
          fat: 8,
          quality: 'craque',
          reactionQuote: 'Escalação titular!',
        },
        {
          id: 'seed-6',
          date: key1,
          timestamp: d1.getTime() + 3600000,
          category: 'lunch',
          name: 'Arroz, Feijão e Bife Acebolado',
          emoji: '🥩',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: 640,
          protein: 40,
          carbs: 58,
          fat: 26,
          quality: 'drible',
          reactionQuote: 'Sustância forte pra ganhar dividida!',
        },
        {
          id: 'seed-7',
          date: key1,
          timestamp: d1.getTime() + 7200000,
          category: 'snack',
          name: 'Açaí na Tigela com Banana e Granola',
          emoji: '🍧',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: 440,
          protein: 6,
          carbs: 78,
          fat: 11,
          quality: 'drible',
          reactionQuote: 'Energia pra 2 tempos e pênaltis!',
        },
        {
          id: 'seed-8',
          date: key1,
          timestamp: d1.getTime() + 10800000,
          category: 'dinner',
          name: 'Peixe Grelhado com Legumes',
          emoji: '🐟',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: 410,
          protein: 38,
          carbs: 18,
          fat: 20,
          quality: 'craque',
          reactionQuote: 'Jantar fino pra dormir líder!',
        },
      ],
    },
  };
}

const QUICK_PICKS = ['pao-na-chapa-cafe', 'pf-frango', 'whey-shake', 'pizza-calabresa-mussarela'];

export function App() {
  const todayKey = toDateKey(new Date());

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
      return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [history, setHistory] = useState<Record<string, DaySummary>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      return raw ? JSON.parse(raw) : buildInitialHistory();
    } catch {
      return buildInitialHistory();
    }
  });

  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [activeTab, setActiveTab] = useState<'home' | 'stats' | 'settings'>('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<MealCategory>(
    getDefaultCategoryByHour()
  );

  // Estado interativo do Mascote
  const [customSpeech, setCustomSpeech] = useState<string | null>(null);
  const [isEating, setIsEating] = useState(false);
  const [lastEmoji, setLastEmoji] = useState<string>('🍽️');
  const pokeIndexRef = useRef(0);

  // PWA Install Prompt
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  const currentDay: DaySummary = history[selectedDate] || {
    date: selectedDate,
    meals: [],
    waterGlasses: 0,
  };

  const totals = useMemo(() => {
    return currentDay.meals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: acc.protein + m.protein,
        carbs: acc.carbs + m.carbs,
        fat: acc.fat + m.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [currentDay.meals]);

  const mood = useMemo(
    () => computePigMood(totals.calories, profile.calorieGoal),
    [totals.calories, profile.calorieGoal]
  );

  // Calcula ofensiva (streak de dias seguidos com registro)
  const streak = useMemo(() => {
    let count = 0;
    const base = new Date();
    for (let i = 0; i < 60; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      const key = toDateKey(d);
      const hasMeals = (history[key]?.meals.length || 0) > 0;
      if (hasMeals) {
        count++;
      } else if (i > 0) {
        break;
      }
    }
    return count;
  }, [history]);

  const activeQuote = useMemo(() => {
    if (customSpeech) return customSpeech;
    const quotes = MOOD_META[mood].quotes;
    const idx = currentDay.meals.length % quotes.length;
    return quotes[idx];
  }, [customSpeech, mood, currentDay.meals.length]);

  const triggerCampeaoConfetti = () => {
    try {
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.55 },
        colors: ['#006437', '#10B981', '#FFFFFF', '#FACC15'],
      });
    } catch {
      // fallback safe
    }
  };

  const handleAddMeal = (mealInput: Omit<LoggedMeal, 'id' | 'date' | 'timestamp'>) => {
    const prevMood = computePigMood(totals.calories, profile.calorieGoal);
    const nextCalories = totals.calories + mealInput.calories;
    const nextMood = computePigMood(nextCalories, profile.calorieGoal);

    const newMeal: LoggedMeal = {
      ...mealInput,
      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: selectedDate,
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      const existing = prev[selectedDate] || {
        date: selectedDate,
        meals: [],
        waterGlasses: 0,
      };
      return {
        ...prev,
        [selectedDate]: {
          ...existing,
          meals: [newMeal, ...existing.meals],
        },
      };
    });

    // Animação de mastigação + reação personalizada do prato!
    setLastEmoji(mealInput.emoji);
    setIsEating(true);
    setCustomSpeech(mealInput.reactionQuote);
    setTimeout(() => setIsEating(false), 2000);

    // Se acabou de entrar na faixa Campeão, solta confete alviverde!
    if (prevMood !== 'campeao' && nextMood === 'campeao') {
      setTimeout(triggerCampeaoConfetti, 250);
    }
  };

  const handleQuickAddFood = (foodId: string) => {
    const found = FOOD_DATABASE.find((f) => f.id === foodId);
    if (!found) return;
    handleAddMeal({
      category: getDefaultCategoryByHour(),
      name: found.name,
      emoji: found.emoji,
      portionMultiplier: 1,
      portionLabel: `1x (${found.portionLabel})`,
      calories: found.calories,
      protein: found.protein,
      carbs: found.carbs,
      fat: found.fat,
      quality: found.quality,
      reactionQuote: found.porcoComment,
    });
  };

  const handleDeleteMeal = (mealId: string) => {
    setHistory((prev) => {
      const existing = prev[selectedDate];
      if (!existing) return prev;
      return {
        ...prev,
        [selectedDate]: {
          ...existing,
          meals: existing.meals.filter((m) => m.id !== mealId),
        },
      };
    });
    setCustomSpeech('Lance anulado pelo VAR! Placar atualizado na hora!');
  };

  const handleToggleWater = (targetGlasses: number) => {
    setHistory((prev) => {
      const existing = prev[selectedDate] || {
        date: selectedDate,
        meals: [],
        waterGlasses: 0,
      };
      const nextVal =
        existing.waterGlasses === targetGlasses ? targetGlasses - 1 : targetGlasses;
      if (nextVal === profile.waterGoal && existing.waterGlasses < profile.waterGoal) {
        setCustomSpeech(
          'HIDRATAÇÃO 100%! Preparo físico em dia pra correr os dois tempos sem câimbra! 💧💚'
        );
      }
      return {
        ...prev,
        [selectedDate]: {
          ...existing,
          waterGlasses: Math.max(0, nextVal),
        },
      };
    });
  };

  const handlePokeMascot = () => {
    const list = MOOD_META[mood].pokeQuotes;
    const nextQuote = list[pokeIndexRef.current % list.length];
    pokeIndexRef.current += 1;
    setCustomSpeech(nextQuote);
  };

  const handleChangeAccessory = (accessory: PigAccessory) => {
    setProfile((prev) => ({ ...prev, accessory }));
    const msgMap: Record<PigAccessory, string> = {
      none: 'Visual clássico raiz! Pronto pro jogo!',
      headband: 'Faixa AVANTI na testa! Hoje ninguém tira nossa concentração!',
      crown: 'Coroa de Rei da América! Respeita a tradição alviverde! 👑🐷',
      shades: 'Juliete de craque ativada! Estilo puro na chegada do ônibus! 🕶️💚',
    };
    setCustomSpeech(msgMap[accessory]);
  };

  const shiftSelectedDate = (deltaDays: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    const nextKey = toDateKey(dt);
    if (nextKey > todayKey) return;
    setSelectedDate(nextKey);
    setCustomSpeech(null);
  };

  const formatDisplayDate = (dateStr: string) => {
    if (dateStr === todayKey) return 'Hoje';
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    if (dateStr === toDateKey(yest)) return 'Ontem';
    const [, m, d] = dateStr.split('-');
    return `${d}/${m}`;
  };

  const handleLoadDemoMeals = (preset: 'campeao' | 'estufado') => {
    setSelectedDate(todayKey);
    setActiveTab('home');

    if (preset === 'campeao') {
      const demoMeals: LoggedMeal[] = [
        {
          id: `demo-1-${Date.now()}`,
          date: todayKey,
          timestamp: Date.now() - 20000,
          category: 'breakfast',
          name: 'Tapioca com Frango + Café',
          emoji: '🌮',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: Math.round(profile.calorieGoal * 0.22),
          protein: 28,
          carbs: 42,
          fat: 9,
          quality: 'craque',
          reactionQuote: 'Manhã de campeão!',
        },
        {
          id: `demo-2-${Date.now()}`,
          date: todayKey,
          timestamp: Date.now() - 10000,
          category: 'lunch',
          name: 'PF Alviverde: Arroz, Feijão, Frango e Salada',
          emoji: '🍛',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: Math.round(profile.calorieGoal * 0.42),
          protein: 52,
          carbs: 78,
          fat: 18,
          quality: 'craque',
          reactionQuote: 'Almoço padrão Academia!',
        },
        {
          id: `demo-3-${Date.now()}`,
          date: todayKey,
          timestamp: Date.now(),
          category: 'dinner',
          name: 'Salmão Grelhado com Legumes + Fruta',
          emoji: '🐟',
          portionMultiplier: 1,
          portionLabel: '1x porção',
          calories: Math.round(profile.calorieGoal * 0.34),
          protein: 48,
          carbs: 44,
          fat: 20,
          quality: 'craque',
          reactionQuote: 'APITA O ÁRBITRO! Meta cravada na gaveta!',
        },
      ];
      setHistory((prev) => ({
        ...prev,
        [todayKey]: { date: todayKey, meals: demoMeals, waterGlasses: profile.waterGoal },
      }));
      setCustomSpeech(
        'APITA O ÁRBITRO! FIM DE PAPO! Meta batida com perfeição! Levanta a taça comigo! 🏆🐷💚'
      );
      setTimeout(triggerCampeaoConfetti, 200);
    } else {
      const demoMeals: LoggedMeal[] = [
        {
          id: `demo-4-${Date.now()}`,
          date: todayKey,
          timestamp: Date.now() - 20000,
          category: 'lunch',
          name: 'Feijoada Completa de Sábado',
          emoji: '🫘',
          portionMultiplier: 1.5,
          portionLabel: '1.5x caprichada',
          calories: Math.round(profile.calorieGoal * 0.68),
          protein: 62,
          carbs: 110,
          fat: 65,
          quality: 'var',
          reactionQuote: 'Pesadão!',
        },
        {
          id: `demo-5-${Date.now()}`,
          date: todayKey,
          timestamp: Date.now() - 10000,
          category: 'dinner',
          name: 'Churrasco Dia de Jogo + Pizza na Palestra',
          emoji: '🔥',
          portionMultiplier: 1.5,
          portionLabel: '1.5x rodízio',
          calories: Math.round(profile.calorieGoal * 0.72),
          protein: 74,
          carbs: 98,
          fat: 72,
          quality: 'var',
          reactionQuote: 'Bucho cheio nível título da Libertadores!',
        },
      ];
      setHistory((prev) => ({
        ...prev,
        [todayKey]: { date: todayKey, meals: demoMeals, waterGlasses: 4 },
      }));
      setCustomSpeech(
        'NOSSA SENHORA! Comeu igual elenco inteiro no churrasco do título! O botão da camisa 10 pediu arrego! 😂🐷'
      );
    }
  };

  const handleResetToday = () => {
    setHistory((prev) => ({
      ...prev,
      [todayKey]: { date: todayKey, meals: [], waterGlasses: 0 },
    }));
    setSelectedDate(todayKey);
    setActiveTab('home');
    setCustomSpeech('Placar de hoje zerado! Bola no centro do campo pra começar de novo!');
  };

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  // Cálculos do anel de calorias
  const calRatio = Math.min(1.35, totals.calories / Math.max(1, profile.calorieGoal));
  const ringPct = Math.min(100, Math.round((totals.calories / Math.max(1, profile.calorieGoal)) * 100));
  const remainingCal = profile.calorieGoal - totals.calories;
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset =
    ringCircumference - (Math.min(1, calRatio) * ringCircumference);

  const ringStrokeColor =
    mood === 'estufado'
      ? '#EF4444'
      : mood === 'prorrogacao'
      ? '#F59E0B'
      : mood === 'campeao'
      ? '#10B981'
      : '#008548';

  return (
    <div className="app-shell">
      {/* TOPO ESTILO BITEPAL */}
      <header className="top-bar">
        <div className="brand-lockup" onClick={() => setActiveTab('home')}>
          <img src="/porco-icon.svg" alt="PorcoPal" className="brand-avatar" />
          <div>
            <span className="brand-title">PorcoPal</span>
            <span className="brand-tag">Nutrição Alviverde</span>
          </div>
        </div>

        <div className="top-right-badges">
          <div className="date-switcher">
            <button
              type="button"
              onClick={() => shiftSelectedDate(-1)}
              aria-label="Dia anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <span>{formatDisplayDate(selectedDate)}</span>
            <button
              type="button"
              onClick={() => shiftSelectedDate(1)}
              disabled={selectedDate >= todayKey}
              aria-label="Próximo dia"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="streak-pill" title="Ofensiva de dias seguidos">
            <Flame size={15} fill="#F97316" color="#EA580C" />
            <span>{streak}</span>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="main-scroll">
        {activeTab === 'home' && (
          <div className="home-content">
            {/* MASCOTE INTERATIVO EM DESTAQUE (CORAÇÃO DO BITEPAL) */}
            <PorcoMascot
              pigName={profile.pigName}
              mood={mood}
              quote={activeQuote}
              accessory={profile.accessory}
              isEating={isEating}
              lastMealEmoji={lastEmoji}
              onPoke={handlePokeMascot}
              onChangeAccessory={handleChangeAccessory}
            />

            {/* ATALHOS DE 1 TOQUE PARA ALIMENTAR O PORQUINHO NA HORA */}
            <div className="quick-feed-strip">
              <div className="quick-feed-header">
                <span>⚡ Passe Rápido (1 toque):</span>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => {
                    setModalCategory(getDefaultCategoryByHour());
                    setIsModalOpen(true);
                  }}
                >
                  Ver cardápio completo →
                </button>
              </div>
              <div className="quick-chips-scroll">
                {QUICK_PICKS.map((id) => {
                  const item = FOOD_DATABASE.find((f) => f.id === id);
                  if (!item) return null;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="quick-food-chip"
                      onClick={() => handleQuickAddFood(item.id)}
                    >
                      <span className="q-emoji">{item.emoji}</span>
                      <span className="q-name">{item.name.split(':')[0].split('+')[0].trim()}</span>
                      <span className="q-cal">+{item.calories}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PLACAR DO JOGO: ANEL DE CALORIAS + MACROS */}
            <section className="surface-card scoreboard-card">
              <div className="scoreboard-top">
                <div className="ring-container">
                  <svg width="112" height="112" viewBox="0 0 112 112">
                    <circle
                      cx="56"
                      cy="56"
                      r={ringRadius}
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="10"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r={ringRadius}
                      fill="none"
                      stroke={ringStrokeColor}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={strokeDashoffset}
                      transform="rotate(-90 56 56)"
                      style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s' }}
                    />
                  </svg>
                  <div className="ring-center-label">
                    <strong>{totals.calories}</strong>
                    <span>de {profile.calorieGoal}</span>
                  </div>
                </div>

                <div className="scoreboard-stats">
                  <div className="remaining-headline">
                    {remainingCal >= 0 ? (
                      <>
                        <span className="rem-tag">Faltam p/ meta</span>
                        <h3>{remainingCal} kcal</h3>
                      </>
                    ) : (
                      <>
                        <span className="rem-tag over">Acima da meta</span>
                        <h3 className="over-text">+{Math.abs(remainingCal)} kcal</h3>
                      </>
                    )}
                    <span className="pct-sub">{ringPct}% do plano tático diário</span>
                  </div>

                  {/* Barras de Macros */}
                  <div className="macros-bars">
                    <div className="macro-row">
                      <div className="macro-lbl">
                        <span>Proteína</span>
                        <strong>
                          {totals.protein}g / {profile.proteinGoal}g
                        </strong>
                      </div>
                      <div className="macro-bar-bg">
                        <div
                          className="macro-bar-fill prot"
                          style={{
                            width: `${Math.min(
                              100,
                              (totals.protein / Math.max(1, profile.proteinGoal)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="macro-row">
                      <div className="macro-lbl">
                        <span>Carboidratos</span>
                        <strong>
                          {totals.carbs}g / {profile.carbsGoal}g
                        </strong>
                      </div>
                      <div className="macro-bar-bg">
                        <div
                          className="macro-bar-fill carb"
                          style={{
                            width: `${Math.min(
                              100,
                              (totals.carbs / Math.max(1, profile.carbsGoal)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="macro-row">
                      <div className="macro-lbl">
                        <span>Gorduras</span>
                        <strong>
                          {totals.fat}g / {profile.fatGoal}g
                        </strong>
                      </div>
                      <div className="macro-bar-bg">
                        <div
                          className="macro-bar-fill fat"
                          style={{
                            width: `${Math.min(
                              100,
                              (totals.fat / Math.max(1, profile.fatGoal)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* HIDRATAÇÃO RÁPIDA ESTILO BITEPAL */}
            <section className="surface-card water-card">
              <div className="water-header">
                <div className="water-title">
                  <Droplets size={18} color="#0284C7" />
                  <strong>Hidratação no Intervalo</strong>
                </div>
                <span className="water-count">
                  {currentDay.waterGlasses} / {profile.waterGoal} copos (
                  {currentDay.waterGlasses * 250}ml)
                </span>
              </div>

              <div className="water-glasses-row">
                {Array.from({ length: profile.waterGoal }).map((_, i) => {
                  const glassNum = i + 1;
                  const filled = glassNum <= currentDay.waterGlasses;
                  return (
                    <button
                      key={glassNum}
                      type="button"
                      className={`water-cup-btn ${filled ? 'filled' : ''}`}
                      onClick={() => handleToggleWater(glassNum)}
                      aria-label={`${glassNum} copos de água`}
                    >
                      💧
                    </button>
                  );
                })}
              </div>
            </section>

            {/* SÚMULA DO DIA: REFEIÇÕES REGISTRADAS */}
            <section className="meals-section">
              <div className="section-row-header">
                <h3>Súmula de {formatDisplayDate(selectedDate)}</h3>
                <button
                  type="button"
                  className="add-inline-btn"
                  onClick={() => {
                    setModalCategory(getDefaultCategoryByHour());
                    setIsModalOpen(true);
                  }}
                >
                  <Plus size={15} />
                  Adicionar
                </button>
              </div>

              {currentDay.meals.length === 0 ? (
                <div className="empty-meals-card">
                  <Utensils size={28} color="#008548" />
                  <strong>Nenhuma refeição na súmula ainda!</strong>
                  <p>
                    Toque no botão verde <b>+ Comer</b> abaixo ou use um passe rápido
                    acima pra alimentar o {profile.pigName}.
                  </p>
                </div>
              ) : (
                <div className="logged-meals-list">
                  {currentDay.meals.map((meal) => {
                    const cat = MEAL_CATEGORIES[meal.category];
                    return (
                      <article key={meal.id} className="logged-meal-card">
                        <div className="meal-card-main">
                          <span className="meal-big-emoji">{meal.emoji}</span>
                          <div className="meal-card-body">
                            <div className="meal-cat-line">
                              <span className="meal-cat-tag">
                                {cat.emoji} {cat.shortLabel}
                              </span>
                              <span className={`quality-dot-pill ${meal.quality}`}>
                                {meal.quality === 'craque'
                                  ? '💚 Craque'
                                  : meal.quality === 'drible'
                                  ? '⚽ Normal'
                                  : '📺 VAR'}
                              </span>
                            </div>
                            <h4>{meal.name}</h4>
                            <span className="meal-macros-line">
                              P: {meal.protein}g • C: {meal.carbs}g • G: {meal.fat}g
                            </span>
                          </div>
                          <div className="meal-card-kcal">
                            <strong>{meal.calories}</strong>
                            <span>kcal</span>
                            <button
                              type="button"
                              className="delete-meal-btn"
                              onClick={() => handleDeleteMeal(meal.id)}
                              title="Remover refeição"
                              aria-label={`Remover ${meal.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <div className="meal-porco-note">
                          🐷 <em>“{meal.reactionQuote}”</em>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'stats' && (
          <StatsAndHistoryTab
            history={history}
            profile={profile}
            streak={streak}
            selectedDate={selectedDate}
            onSelectDate={(d) => {
              setSelectedDate(d);
              setActiveTab('home');
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            profile={profile}
            onSaveProfile={(next) => setProfile(next)}
            onResetToday={handleResetToday}
            onLoadDemoMeals={handleLoadDemoMeals}
            canInstallPwa={Boolean(deferredPrompt)}
            onInstallPwa={handleInstallPwa}
          />
        )}
      </main>

      {/* BARRA DE NAVEGAÇÃO INFERIOR MOBILE-FIRST COM BOTÃO CENTRAL "+ COMER" */}
      <nav className="bottom-nav" aria-label="Navegação principal">
        <button
          type="button"
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          <Home size={21} />
          <span>Campo</span>
        </button>

        <button
          type="button"
          className="fab-eat-btn"
          onClick={() => {
            setModalCategory(getDefaultCategoryByHour());
            setIsModalOpen(true);
          }}
        >
          <Plus size={24} strokeWidth={2.8} />
          <span>Comer</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          <BarChart3 size={21} />
          <span>Campanha</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={21} />
          <span>Vestiário</span>
        </button>
      </nav>

      {/* MODAL DE REGISTRO DE REFEIÇÃO */}
      <AddMealModal
        isOpen={isModalOpen}
        defaultCategory={modalCategory}
        pigName={profile.pigName}
        onClose={() => setIsModalOpen(false)}
        onAddMeal={handleAddMeal}
      />
    </div>
  );
}
export default App;
