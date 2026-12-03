import React, { useMemo, useState } from 'react';
import { Check, Flame, Plus, Search, Sparkles, X } from 'lucide-react';
import {
  estimateCustomFood,
  FOOD_DATABASE,
  MEAL_CATEGORIES,
} from '../data/foodsAndReactions';
import { FoodItem, FoodQuality, LoggedMeal, MealCategory } from '../types';

interface AddMealModalProps {
  isOpen: boolean;
  defaultCategory: MealCategory;
  pigName: string;
  onClose: () => void;
  onAddMeal: (meal: Omit<LoggedMeal, 'id' | 'date' | 'timestamp'>) => void;
}

const PORTION_OPTIONS = [
  { mult: 0.5, label: '0.5x', desc: 'Meia porção' },
  { mult: 1, label: '1x', desc: 'Porção normal' },
  { mult: 1.5, label: '1.5x', desc: 'Caprichada' },
  { mult: 2, label: '2x', desc: 'Dobrada' },
];

const QUALITY_BADGE: Record<FoodQuality, { label: string; color: string; bg: string }> = {
  craque: { label: '💚 Craque', color: '#006437', bg: '#DCFCE7' },
  drible: { label: '⚽ Segue o Jogo', color: '#0369A1', bg: '#E0F2FE' },
  var: { label: '📺 Chama o VAR', color: '#C2410C', bg: '#FFEDD5' },
};

export const AddMealModal: React.FC<AddMealModalProps> = ({
  isOpen,
  defaultCategory,
  pigName,
  onClose,
  onAddMeal,
}) => {
  const [category, setCategory] = useState<MealCategory>(defaultCategory);
  const [search, setSearch] = useState('');
  const [qualityFilter, setQualityFilter] = useState<'all' | FoodQuality>('all');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [portionMult, setPortionMult] = useState<number>(1);

  // Modo manual/personalizado
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCal, setCustomCal] = useState('420');
  const [customProt, setCustomProt] = useState('25');
  const [customCarb, setCustomCarb] = useState('45');
  const [customFat, setCustomFat] = useState('14');
  const [customQuality, setCustomQuality] = useState<FoodQuality>('drible');
  const [customComment, setCustomComment] = useState(
    'Anotado na súmula do jogo! Seguimos firmes!'
  );
  const [customEmoji, setCustomEmoji] = useState('🍽️');

  React.useEffect(() => {
    if (isOpen) {
      setCategory(defaultCategory);
      setSearch('');
      setSelectedFood(null);
      setPortionMult(1);
      setShowCustomForm(false);
    }
  }, [isOpen, defaultCategory]);

  const filteredFoods = useMemo(() => {
    const q = search.toLowerCase().trim();
    return FOOD_DATABASE.filter((item) => {
      if (qualityFilter !== 'all' && item.quality !== qualityFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.includes(q))
      );
    });
  }, [search, qualityFilter]);

  if (!isOpen) return null;

  const handleConfirmSelected = () => {
    if (!selectedFood) return;
    onAddMeal({
      category,
      name: selectedFood.name,
      emoji: selectedFood.emoji,
      portionMultiplier: portionMult,
      portionLabel: `${portionMult}x (${selectedFood.portionLabel})`,
      calories: Math.round(selectedFood.calories * portionMult),
      protein: Math.round(selectedFood.protein * portionMult),
      carbs: Math.round(selectedFood.carbs * portionMult),
      fat: Math.round(selectedFood.fat * portionMult),
      quality: selectedFood.quality,
      reactionQuote: selectedFood.porcoComment,
    });
    onClose();
  };

  const handleOpenCustomFromSearch = () => {
    const seedText = search.trim() || 'Prato Personalizado';
    const est = estimateCustomFood(seedText, category);
    setCustomName(seedText);
    setCustomCal(String(est.calories));
    setCustomProt(String(est.protein));
    setCustomCarb(String(est.carbs));
    setCustomFat(String(est.fat));
    setCustomQuality(est.quality);
    setCustomComment(est.porcoComment);
    setCustomEmoji(est.emoji);
    setShowCustomForm(true);
  };

  const handleConfirmCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    onAddMeal({
      category,
      name: customName.trim(),
      emoji: customEmoji,
      portionMultiplier: 1,
      portionLabel: '1 porção personalizada',
      calories: Math.max(0, Number(customCal) || 0),
      protein: Math.max(0, Number(customProt) || 0),
      carbs: Math.max(0, Number(customCarb) || 0),
      fat: Math.max(0, Number(customFat) || 0),
      quality: customQuality,
      reactionQuote: customComment,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Registrar refeição"
      >
        <div className="modal-handle" />

        <div className="modal-header">
          <div>
            <h2 className="modal-title">Lançar no Placar 🍽️</h2>
            <p className="modal-subtitle">
              Escolha o prato e veja a reação do {pigName}!
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        {/* Seletor de período da refeição */}
        <div className="category-pills">
          {(Object.keys(MEAL_CATEGORIES) as MealCategory[]).map((catKey) => {
            const info = MEAL_CATEGORIES[catKey];
            const active = category === catKey;
            return (
              <button
                key={catKey}
                type="button"
                className={`category-pill ${active ? 'active' : ''}`}
                onClick={() => setCategory(catKey)}
              >
                <span>{info.emoji}</span>
                <span>{info.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Se um prato do catálogo foi selecionado: tela de ajuste de porção */}
        {selectedFood ? (
          <div className="portion-panel">
            <div className="selected-food-hero">
              <span className="selected-food-emoji">{selectedFood.emoji}</span>
              <div className="selected-food-meta">
                <span
                  className="mini-quality-tag"
                  style={{
                    color: QUALITY_BADGE[selectedFood.quality].color,
                    background: QUALITY_BADGE[selectedFood.quality].bg,
                  }}
                >
                  {QUALITY_BADGE[selectedFood.quality].label}
                </span>
                <h3>{selectedFood.name}</h3>
                <p>{selectedFood.portionLabel}</p>
              </div>
            </div>

            <div className="portion-selector-label">Tamanho da fome:</div>
            <div className="portion-grid">
              {PORTION_OPTIONS.map((opt) => (
                <button
                  key={opt.mult}
                  type="button"
                  className={`portion-btn ${portionMult === opt.mult ? 'active' : ''}`}
                  onClick={() => setPortionMult(opt.mult)}
                >
                  <strong>{opt.label}</strong>
                  <span>{opt.desc}</span>
                </button>
              ))}
            </div>

            <div className="macro-preview-row">
              <div className="macro-preview-box highlight">
                <Flame size={16} />
                <strong>{Math.round(selectedFood.calories * portionMult)}</strong>
                <span>kcal</span>
              </div>
              <div className="macro-preview-box">
                <strong>{Math.round(selectedFood.protein * portionMult)}g</strong>
                <span>Proteína</span>
              </div>
              <div className="macro-preview-box">
                <strong>{Math.round(selectedFood.carbs * portionMult)}g</strong>
                <span>Carbo</span>
              </div>
              <div className="macro-preview-box">
                <strong>{Math.round(selectedFood.fat * portionMult)}g</strong>
                <span>Gordura</span>
              </div>
            </div>

            <div className="porco-preview-comment">
              <span>🐷</span>
              <p>“{selectedFood.porcoComment}”</p>
            </div>

            <div className="modal-actions-row">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedFood(null)}
              >
                Voltar
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleConfirmSelected}
              >
                <Check size={18} />
                Alimentar {pigName}
              </button>
            </div>
          </div>
        ) : showCustomForm ? (
          /* Formulário de prato personalizado com estimativa automática */
          <form className="custom-food-form" onSubmit={handleConfirmCustom}>
            <div className="custom-form-row">
              <label>
                Nome do prato
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomName(val);
                    const est = estimateCustomFood(val, category);
                    setCustomEmoji(est.emoji);
                    setCustomQuality(est.quality);
                    setCustomComment(est.porcoComment);
                  }}
                  placeholder="Ex: Parmegiana de frango"
                  required
                />
              </label>
            </div>

            <div className="custom-macros-grid">
              <label>
                Calorias (kcal)
                <input
                  type="number"
                  min="0"
                  max="5000"
                  value={customCal}
                  onChange={(e) => setCustomCal(e.target.value)}
                />
              </label>
              <label>
                Proteína (g)
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={customProt}
                  onChange={(e) => setCustomProt(e.target.value)}
                />
              </label>
              <label>
                Carbo (g)
                <input
                  type="number"
                  min="0"
                  max="500"
                  value={customCarb}
                  onChange={(e) => setCustomCarb(e.target.value)}
                />
              </label>
              <label>
                Gordura (g)
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={customFat}
                  onChange={(e) => setCustomFat(e.target.value)}
                />
              </label>
            </div>

            <div className="porco-preview-comment">
              <span>🐷</span>
              <p>“{customComment}”</p>
            </div>

            <div className="modal-actions-row">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowCustomForm(false)}
              >
                Voltar à lista
              </button>
              <button type="submit" className="btn-primary">
                <Check size={18} />
                Registrar Prato
              </button>
            </div>
          </form>
        ) : (
          /* Busca rápida + Catálogo brasileiro */
          <>
            <div className="search-input-wrap">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Buscar prato (ex: arroz, ovo, pizza, açaí...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => setSearch('')}
                >
                  Limpar
                </button>
              )}
            </div>

            <div className="filter-chips-row">
              <button
                type="button"
                className={`filter-chip ${qualityFilter === 'all' ? 'active' : ''}`}
                onClick={() => setQualityFilter('all')}
              >
                Todos
              </button>
              <button
                type="button"
                className={`filter-chip ${qualityFilter === 'craque' ? 'active' : ''}`}
                onClick={() => setQualityFilter('craque')}
              >
                💚 Craques
              </button>
              <button
                type="button"
                className={`filter-chip ${qualityFilter === 'drible' ? 'active' : ''}`}
                onClick={() => setQualityFilter('drible')}
              >
                ⚽ Dia a Dia
              </button>
              <button
                type="button"
                className={`filter-chip ${qualityFilter === 'var' ? 'active' : ''}`}
                onClick={() => setQualityFilter('var')}
              >
                📺 Dia de Jogo / VAR
              </button>
            </div>

            <div className="food-list-scroll">
              {filteredFoods.map((food) => {
                const qBadge = QUALITY_BADGE[food.quality];
                return (
                  <button
                    key={food.id}
                    type="button"
                    className="food-list-item"
                    onClick={() => {
                      setSelectedFood(food);
                      setPortionMult(1);
                    }}
                  >
                    <span className="food-item-emoji">{food.emoji}</span>
                    <div className="food-item-info">
                      <div className="food-item-title-row">
                        <strong>{food.name}</strong>
                      </div>
                      <span className="food-item-sub">
                        {food.portionLabel} • P: {food.protein}g | C: {food.carbs}g
                      </span>
                    </div>
                    <div className="food-item-right">
                      <span className="food-item-kcal">{food.calories} kcal</span>
                      <span
                        className="food-item-qdot"
                        style={{ color: qBadge.color, background: qBadge.bg }}
                      >
                        {food.quality === 'craque'
                          ? 'Craque'
                          : food.quality === 'drible'
                          ? 'Normal'
                          : 'VAR'}
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Botão inteligente de criar prato personalizado */}
              <button
                type="button"
                className="custom-food-cta"
                onClick={handleOpenCustomFromSearch}
              >
                <div className="custom-cta-icon">
                  {search.trim() ? <Sparkles size={18} /> : <Plus size={18} />}
                </div>
                <div className="custom-cta-text">
                  <strong>
                    {search.trim()
                      ? `Estimar "${search.trim()}" automaticamente`
                      : 'Adicionar outro prato personalizado'}
                  </strong>
                  <span>Digite qualquer refeição e ajuste calorias se quiser</span>
                </div>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
