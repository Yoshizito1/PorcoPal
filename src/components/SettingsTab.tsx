import React, { useState } from 'react';
import { Check, Download, RotateCcw, Sliders, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface SettingsTabProps {
  profile: UserProfile;
  onSaveProfile: (next: UserProfile) => void;
  onResetToday: () => void;
  onLoadDemoMeals: (preset: 'campeao' | 'estufado') => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

const GOAL_PRESETS = [
  {
    label: '⚡ Secar / Definição',
    cal: 1750,
    p: 140,
    c: 165,
    f: 55,
  },
  {
    label: '⚽ Manter Titular',
    cal: 2050,
    p: 145,
    c: 225,
    f: 65,
  },
  {
    label: '💪 Ganhar Massa Forte',
    cal: 2550,
    p: 175,
    c: 295,
    f: 75,
  },
];

export const SettingsTab: React.FC<SettingsTabProps> = ({
  profile,
  onSaveProfile,
  onResetToday,
  onLoadDemoMeals,
  canInstallPwa,
  onInstallPwa,
}) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [savedToast, setSavedToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...form,
      userName: form.userName.trim() || 'Palestrino',
      pigName: form.pigName.trim() || 'Gobatto',
      calorieGoal: Math.max(800, Number(form.calorieGoal) || 2000),
      proteinGoal: Math.max(30, Number(form.proteinGoal) || 140),
      carbsGoal: Math.max(50, Number(form.carbsGoal) || 220),
      fatGoal: Math.max(20, Number(form.fatGoal) || 65),
      waterGoal: Math.max(4, Number(form.waterGoal) || 8),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  return (
    <div className="tab-page">
      <div className="section-header-card verdao-banner">
        <div>
          <span className="eyebrow-tag">VESTIÁRIO & TÁTICA</span>
          <h2>Ajustes do Time ⚙️</h2>
          <p>Personalize o nome do seu porquinho, sua meta calórica e teste reações!</p>
        </div>
      </div>

      {/* Instalar como App na tela inicial */}
      <div className="surface-card install-banner-card">
        <div>
          <strong>📱 Instalar PorcoPal no Celular / PC</strong>
          <p>
            {canInstallPwa
              ? 'Adicione um ícone na tela inicial para abrir em tela cheia igual app nativo!'
              : 'No iPhone (Safari), toque em Compartilhar → "Adicionar à Tela de Início". No Chrome, use o menu Instalar App.'}
          </p>
        </div>
        {canInstallPwa && (
          <button type="button" className="btn-primary compact" onClick={onInstallPwa}>
            <Download size={16} />
            Instalar
          </button>
        )}
      </div>

      <form className="surface-card settings-form" onSubmit={handleSubmit}>
        <div className="card-title-row">
          <h3>
            <Sliders size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Identidade & Metas Diárias
          </h3>
        </div>

        <div className="two-col-inputs">
          <label>
            Seu Apelido de Torcedor
            <input
              type="text"
              value={form.userName}
              onChange={(e) => setForm({ ...form, userName: e.target.value })}
              placeholder="Ex: Palestrino"
            />
          </label>
          <label>
            Nome do Porquinho 🐷
            <input
              type="text"
              value={form.pigName}
              onChange={(e) => setForm({ ...form, pigName: e.target.value })}
              placeholder="Ex: Gobatto"
            />
          </label>
        </div>

        <div className="preset-label">Planos Táticos Rápidos:</div>
        <div className="presets-row">
          {GOAL_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`preset-chip ${
                form.calorieGoal === preset.cal ? 'active' : ''
              }`}
              onClick={() =>
                setForm({
                  ...form,
                  calorieGoal: preset.cal,
                  proteinGoal: preset.p,
                  carbsGoal: preset.c,
                  fatGoal: preset.f,
                })
              }
            >
              <strong>{preset.label}</strong>
              <span>{preset.cal} kcal</span>
            </button>
          ))}
        </div>

        <div className="custom-macros-grid">
          <label>
            Meta Calorias (kcal)
            <input
              type="number"
              min="800"
              max="6000"
              value={form.calorieGoal}
              onChange={(e) =>
                setForm({ ...form, calorieGoal: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Proteína (g)
            <input
              type="number"
              min="30"
              max="400"
              value={form.proteinGoal}
              onChange={(e) =>
                setForm({ ...form, proteinGoal: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Carboidratos (g)
            <input
              type="number"
              min="30"
              max="600"
              value={form.carbsGoal}
              onChange={(e) =>
                setForm({ ...form, carbsGoal: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Gorduras (g)
            <input
              type="number"
              min="20"
              max="250"
              value={form.fatGoal}
              onChange={(e) =>
                setForm({ ...form, fatGoal: Number(e.target.value) })
              }
            />
          </label>
        </div>

        <label className="water-goal-input">
          Meta de Água Diária (copos de 250ml)
          <input
            type="number"
            min="4"
            max="20"
            value={form.waterGoal}
            onChange={(e) =>
              setForm({ ...form, waterGoal: Number(e.target.value) })
            }
          />
        </label>

        <button type="submit" className="btn-primary full-width">
          <Check size={18} />
          {savedToast ? 'Plano Tático Salvo! Avanti!' : 'Salvar Alterações'}
        </button>
      </form>

      {/* Simulador divertido para ver o Porquinho reagir na hora! */}
      <div className="surface-card demo-box">
        <div className="card-title-row">
          <h3>
            <Sparkles size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Testar Reações do {profile.pigName}
          </h3>
        </div>
        <p className="demo-sub">
          Quer ver como o porquinho comemora a taça ou fica estufado pós-churrasco?
        </p>
        <div className="demo-btns-row">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onLoadDemoMeals('campeao')}
          >
            🏆 Simular Dia Campeão
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onLoadDemoMeals('estufado')}
          >
            🍖 Simular Churrasco (Furar Meta)
          </button>
          <button
            type="button"
            className="btn-danger-outline"
            onClick={onResetToday}
          >
            <RotateCcw size={15} />
            Zerar Refeições de Hoje
          </button>
        </div>
      </div>
    </div>
  );
};
