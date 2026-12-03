import React from 'react';
import { Award, Flame, ShieldCheck, TrendingUp, Tv } from 'lucide-react';
import { computePigMood } from '../data/foodsAndReactions';
import { DaySummary, UserProfile } from '../types';

interface StatsAndHistoryTabProps {
  history: Record<string, DaySummary>;
  profile: UserProfile;
  streak: number;
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

function getLast7Days(): { date: string; label: string; dayNum: string }[] {
  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const result: { date: string; label: string; dayNum: string }[] = [];
  const base = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    result.push({
      date: `${yyyy}-${mm}-${dd}`,
      label: i === 0 ? 'Hoje' : days[d.getDay()],
      dayNum: dd,
    });
  }
  return result;
}

export const StatsAndHistoryTab: React.FC<StatsAndHistoryTabProps> = ({
  history,
  profile,
  streak,
  selectedDate,
  onSelectDate,
}) => {
  const last7 = getLast7Days();

  const bars = last7.map((d) => {
    const dayData = history[d.date];
    const totalCal = dayData
      ? dayData.meals.reduce((acc, m) => acc + m.calories, 0)
      : 0;
    const mood = computePigMood(totalCal, profile.calorieGoal);
    return { ...d, totalCal, mood, mealsCount: dayData?.meals.length || 0 };
  });

  const maxCal = Math.max(
    profile.calorieGoal * 1.25,
    ...bars.map((b) => b.totalCal),
    1000
  );

  // Totais da semana
  const allWeekMeals = last7.flatMap((d) => history[d.date]?.meals || []);
  const craqueCount = allWeekMeals.filter((m) => m.quality === 'craque').length;
  const varCount = allWeekMeals.filter((m) => m.quality === 'var').length;
  const activeDays = bars.filter((b) => b.totalCal > 0);
  const avgCalories = activeDays.length
    ? Math.round(
        activeDays.reduce((sum, b) => sum + b.totalCal, 0) / activeDays.length
      )
    : 0;
  const championDays = bars.filter((b) => b.mood === 'campeao').length;

  return (
    <div className="tab-page">
      <div className="section-header-card verdao-banner">
        <div>
          <span className="eyebrow-tag">TABELA DO CAMPEONATO</span>
          <h2>Campanha da Semana 🏆</h2>
          <p>
            Regularidade ganha pontos corridos! Clique em qualquer dia para ver a
            súmula.
          </p>
        </div>
      </div>

      {/* Cards de resumo estilo BitePal */}
      <div className="stats-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon orange">
            <Flame size={20} />
          </div>
          <div>
            <strong>{streak} {streak === 1 ? 'dia' : 'dias'}</strong>
            <span>Ofensiva Alviverde</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon gold">
            <Award size={20} />
          </div>
          <div>
            <strong>{championDays} {championDays === 1 ? 'taça' : 'taças'}</strong>
            <span>Metas cravadas (7d)</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon green">
            <ShieldCheck size={20} />
          </div>
          <div>
            <strong>{craqueCount} pratos</strong>
            <span>Nível Craque 💚</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon red">
            <Tv size={20} />
          </div>
          <div>
            <strong>{varCount} lances</strong>
            <span>Chamaram o VAR 📺</span>
          </div>
        </div>
      </div>

      {/* Gráfico de Barras dos Últimos 7 Dias */}
      <div className="surface-card">
        <div className="card-title-row">
          <h3>Últimos 7 Jogos (kcal)</h3>
          <span className="goal-pill-hint">Meta: {profile.calorieGoal} kcal</span>
        </div>

        <div className="week-chart-wrap">
          {/* Linha tracejada da meta */}
          <div
            className="goal-dashed-line"
            style={{
              bottom: `${Math.min(92, (profile.calorieGoal / maxCal) * 100)}%`,
            }}
          >
            <span>Meta</span>
          </div>

          <div className="week-bars-grid">
            {bars.map((b) => {
              const heightPct =
                b.totalCal > 0
                  ? Math.max(10, Math.min(100, (b.totalCal / maxCal) * 100))
                  : 4;
              const barColor =
                b.totalCal === 0
                  ? '#E2E8F0'
                  : b.mood === 'campeao'
                  ? '#10B981'
                  : b.mood === 'prorrogacao'
                  ? '#F59E0B'
                  : b.mood === 'estufado'
                  ? '#EF4444'
                  : '#008548';

              const isSelected = b.date === selectedDate;

              return (
                <button
                  key={b.date}
                  type="button"
                  className={`day-bar-col ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelectDate(b.date)}
                >
                  <span className="bar-top-val">
                    {b.totalCal > 0 ? b.totalCal : '—'}
                  </span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        height: `${heightPct}%`,
                        background: barColor,
                      }}
                    />
                  </div>
                  <span className="bar-day-lbl">{b.label}</span>
                  <span className="bar-date-num">{b.dayNum}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Resenha Tática do Porquinho sobre sua semana */}
      <div className="surface-card coach-review-card">
        <div className="coach-header">
          <TrendingUp size={20} color="#006437" />
          <h3>Análise da Comissão Técnica ({profile.pigName})</h3>
        </div>
        <p className="coach-body">
          {activeDays.length === 0
            ? `Ainda não entramos em campo nessa semana, ${profile.userName}! Comece registrando sua próxima refeição pra gente buscar a liderança!`
            : avgCalories <= profile.calorieGoal * 1.08 && avgCalories >= profile.calorieGoal * 0.75
            ? `Média de ${avgCalories} kcal nos dias ativos! Campanha digna de líder isolado do Brasileirão, ${profile.userName}! Você somou ${craqueCount} escolhas limpas de camisa 10. Avanti!`
            : avgCalories > profile.calorieGoal * 1.08
            ? `Sua média ficou em ${avgCalories} kcal (meta de ${profile.calorieGoal} kcal). Teve resenha boa e ${varCount} lances no VAR, mas campeonato é longo — ajusta a marcação no jantar que o título vem!`
            : `Média de ${avgCalories} kcal até aqui. Cuidado pra não jogar com o tanque vazio, craque! Capricha nas proteínas pra manter o fôlego nos 90 minutos!`}
        </p>
      </div>
    </div>
  );
};
