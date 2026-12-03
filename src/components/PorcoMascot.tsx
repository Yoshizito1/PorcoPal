import React, { useState } from 'react';
import { PigAccessory, PigMood } from '../types';
import { MOOD_META } from '../data/foodsAndReactions';

interface PorcoMascotProps {
  pigName: string;
  mood: PigMood;
  quote: string;
  accessory: PigAccessory;
  isEating: boolean;
  lastMealEmoji?: string;
  onPoke: () => void;
  onChangeAccessory: (acc: PigAccessory) => void;
}

const ACCESSORIES: { id: PigAccessory; label: string; icon: string }[] = [
  { id: 'none', label: 'Clássico', icon: '🐷' },
  { id: 'headband', label: 'Faixa Avanti', icon: '🎽' },
  { id: 'crown', label: 'Rei da América', icon: '👑' },
  { id: 'shades', label: 'Óculos de Craque', icon: '🕶️' },
];

export const PorcoMascot: React.FC<PorcoMascotProps> = ({
  pigName,
  mood,
  quote,
  accessory,
  isEating,
  lastMealEmoji,
  onPoke,
  onChangeAccessory,
}) => {
  const [isPoked, setIsPoked] = useState(false);
  const [particles, setParticles] = useState<{ id: number; x: number; icon: string }[]>([]);

  const meta = MOOD_META[mood];

  const handleMascotClick = () => {
    setIsPoked(true);
    onPoke();

    const icons =
      mood === 'campeao'
        ? ['🏆', '💚', '⭐', '🐷']
        : mood === 'estufado'
        ? ['🍖', '😅', '🐷', '💨']
        : ['💚', '⚽', '🐷', '✨'];

    const newParticles = Array.from({ length: 4 }).map((_, idx) => ({
      id: Date.now() + idx,
      x: 25 + Math.random() * 50,
      icon: icons[idx % icons.length],
    }));

    setParticles((prev) => [...prev.slice(-8), ...newParticles]);
    setTimeout(() => setIsPoked(false), 520);
  };

  const isChubby = mood === 'prorrogacao' || mood === 'estufado';
  const isSuperStuffed = mood === 'estufado';

  return (
    <div className="mascot-card" style={{ background: meta.bgGradient }}>
      {/* Topo do card com status do mascote */}
      <div className="mascot-top-bar">
        <span
          className="mood-pill"
          style={{
            backgroundColor: `${meta.badgeColor}18`,
            color: meta.badgeColor,
            borderColor: `${meta.badgeColor}35`,
          }}
        >
          {meta.badge}
        </span>
        <span className="mascot-tap-hint">Toque no {pigName} 👆</span>
      </div>

      {/* Palco ilustrado estilo BitePal com colinas verdes do gramado */}
      <div
        className={`mascot-stage ${isPoked ? 'mascot-poked' : ''} ${
          isEating ? 'mascot-eating' : ''
        }`}
        onClick={handleMascotClick}
        role="button"
        tabIndex={0}
        aria-label={`Interagir com ${pigName}, seu porquinho palmeirense`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleMascotClick();
        }}
      >
        {/* Partículas flutuantes ao tocar ou comer */}
        <div className="mascot-particles" aria-hidden="true">
          {particles.map((p) => (
            <span key={p.id} className="floating-particle" style={{ left: `${p.x}%` }}>
              {p.icon}
            </span>
          ))}
          {isEating && (
            <span className="floating-meal-burst" style={{ left: '50%' }}>
              {lastMealEmoji || '🍽️'} +💚
            </span>
          )}
        </div>

        <svg
          viewBox="0 0 320 250"
          className="porco-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="jerseyGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#007A43" />
              <stop offset="100%" stopColor="#00522C" />
            </linearGradient>
            <linearGradient id="pigSkin" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFD0DC" />
              <stop offset="100%" stopColor="#FFAEC3" />
            </linearGradient>
            <linearGradient id="goldCup" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE066" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Nuvens suaves de fundo estilo BitePal */}
          <g opacity="0.65">
            <path
              d="M36 62 C36 52, 50 48, 58 55 C65 46, 82 48, 86 58 C95 58, 98 70, 88 72 L38 72 C28 72, 28 62, 36 62 Z"
              fill="#FFFFFF"
            />
            <path
              d="M236 50 C236 41, 249 38, 256 44 C262 37, 277 39, 280 47 C288 47, 290 57, 282 59 L238 59 C230 59, 230 50, 236 50 Z"
              fill="#FFFFFF"
            />
          </g>

          {/* Colinas verdes / Gramado do Allianz no fundo */}
          <path
            d="M0 198 Q85 172 165 192 T320 186 L320 250 L0 250 Z"
            fill="#86EFAC"
            opacity="0.55"
          />
          <path
            d="M0 212 Q110 190 210 208 T320 204 L320 250 L0 250 Z"
            fill="#4ADE80"
            opacity="0.45"
          />
          {/* Linhas de cal do gramado */}
          <ellipse
            cx="160"
            cy="228"
            rx="92"
            ry="13"
            fill="#15803D"
            opacity="0.18"
          />

          {/* Grupo principal animado com respiração suave */}
          <g className="porco-character-group">
            {/* Rabinho enrolado de porco abanando! */}
            <path
              className="porco-tail"
              d="M214 182 C236 176, 242 158, 228 154 C218 151, 218 166, 232 167 C244 168, 248 154, 242 146"
              fill="none"
              stroke="#FF99B4"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              className="porco-tail"
              d="M214 182 C236 176, 242 158, 228 154 C218 151, 218 166, 232 167 C244 168, 248 154, 242 146"
              fill="none"
              stroke="#182B20"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* Perninhas e Chuteiras Alviverdes */}
            <g>
              {/* Perna esquerda */}
              <rect
                x="120"
                y="202"
                width="24"
                height="24"
                rx="10"
                fill="url(#pigSkin)"
                stroke="#182B20"
                strokeWidth="5"
              />
              {/* Meião branco com listra verde */}
              <rect x="122" y="210" width="20" height="9" fill="#FFFFFF" />
              <line x1="122" y1="214" x2="142" y2="214" stroke="#006437" strokeWidth="3" />
              {/* Chuteira */}
              <ellipse
                cx="129"
                cy="226"
                rx="16"
                ry="8"
                fill="#182B20"
              />
              <path d="M122 225 L134 225" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

              {/* Perna direita */}
              <rect
                x="176"
                y="202"
                width="24"
                height="24"
                rx="10"
                fill="url(#pigSkin)"
                stroke="#182B20"
                strokeWidth="5"
              />
              <rect x="178" y="210" width="20" height="9" fill="#FFFFFF" />
              <line x1="178" y1="214" x2="198" y2="214" stroke="#006437" strokeWidth="3" />
              <ellipse
                cx="191"
                cy="226"
                rx="16"
                ry="8"
                fill="#182B20"
              />
              <path d="M186 225 L198 225" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            </g>

            {/* Calção Branco do Palmeiras */}
            <path
              d="M110 192 L210 192 L205 211 L166 211 L160 203 L154 211 L115 211 Z"
              fill="#FFFFFF"
              stroke="#182B20"
              strokeWidth="5"
              strokeLinejoin="round"
            />

            {/* Tronco + Camisa do Verdão (expande na barriga se estufado!) */}
            <ellipse
              cx="160"
              cy="170"
              rx={isSuperStuffed ? 66 : isChubby ? 58 : 50}
              ry={isSuperStuffed ? 44 : 39}
              fill="url(#jerseyGreen)"
              stroke="#182B20"
              strokeWidth="5.5"
            />

            {/* Detalhe de losangos sutis na camisa */}
            <path
              d="M135 156 L145 146 L155 156 L145 166 Z M165 156 L175 146 L185 156 L175 166 Z"
              fill="#008C4E"
              opacity="0.35"
            />

            {/* Se estiver estufado, barriguinha rosa simpática aparecendo embaixo da camisa curta */}
            {isSuperStuffed && (
              <g>
                <path
                  d="M108 184 Q160 214 212 184 Q198 206 160 207 Q122 206 108 184 Z"
                  fill="url(#pigSkin)"
                  stroke="#182B20"
                  strokeWidth="4.5"
                />
                {/* Umbiguinho fofo */}
                <circle cx="160" cy="196" r="3" fill="#E06D8B" />
              </g>
            )}

            {/* Gola V Alviverde Branca */}
            <path
              d="M138 136 L160 154 L182 136"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Escudo Estilizado "P" Alviverde no peito + Estrela Vermelha/Dourada */}
            <g transform="translate(178, 161)">
              <polygon
                points="0,-16 2,-12 6,-12 3,-9 4,-5 0,-8 -4,-5 -3,-9 -6,-12 -2,-12"
                fill="#FACC15"
              />
              <circle cx="0" cy="0" r="10.5" fill="#FFFFFF" stroke="#182B20" strokeWidth="2.8" />
              <circle cx="0" cy="0" r="8" fill="#006437" />
              <text
                x="0"
                y="3.8"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10.5"
                fontWeight="900"
                fontFamily="Fredoka, sans-serif"
              >
                P
              </text>
            </g>

            {/* Número 10 do outro lado do peito */}
            <text
              x="141"
              y="167"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="13"
              fontWeight="800"
              fontFamily="Fredoka, sans-serif"
              opacity="0.92"
            >
              10
            </text>

            {/* Braços dinâmicos conforme o humor! */}
            {mood === 'campeao' || mood === 'craque' ? (
              <>
                {/* Braços erguidos comemorando gol/título! */}
                <path
                  d="M112 158 C88 140, 82 114, 96 104 C106 98, 116 112, 120 138"
                  fill="url(#pigSkin)"
                  stroke="#182B20"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M208 158 C232 140, 238 114, 224 104 C214 98, 204 112, 200 138"
                  fill="url(#pigSkin)"
                  stroke="#182B20"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                {/* Mangas verdes com punho branco */}
                <path d="M105 148 L122 142" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
                <path d="M215 148 L198 142" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
              </>
            ) : mood === 'faminto' ? (
              <>
                {/* Braços segurando a barriga roncando */}
                <path
                  d="M112 156 C96 168, 114 188, 138 182"
                  fill="url(#pigSkin)"
                  stroke="#182B20"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M208 156 C224 168, 206 188, 182 182"
                  fill="url(#pigSkin)"
                  stroke="#182B20"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                {/* Ondinhas de ronco na barriga */}
                <path
                  className="rumble-wave"
                  d="M92 172 Q84 178 92 184 M228 172 Q236 178 228 184"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                {/* Braço esquerdo na cintura, direito acenando feliz */}
                <path
                  d="M112 156 C92 164, 94 186, 112 186"
                  fill="url(#pigSkin)"
                  stroke="#182B20"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  className="porco-wave-arm"
                  d="M208 156 C230 146, 238 126, 224 118 C214 113, 206 128, 204 146"
                  fill="url(#pigSkin)"
                  stroke="#182B20"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Taça dourada na mão quando é CAMPEÃO! */}
            {mood === 'campeao' && (
              <g transform="translate(238, 86) rotate(10)">
                <g className="trophy-float">
                  <path
                    d="M-14 0 L14 0 L10 20 C8 28, -8 28, -10 20 Z"
                    fill="url(#goldCup)"
                    stroke="#182B20"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M-14 4 C-22 4, -22 16, -11 16 M14 4 C22 4, 22 16, 11 16"
                    fill="none"
                    stroke="#182B20"
                    strokeWidth="3.2"
                  />
                  <rect x="-4" y="25" width="8" height="8" fill="#F59E0B" stroke="#182B20" strokeWidth="3" />
                  <rect x="-11" y="33" width="22" height="6" rx="2" fill="#182B20" />
                  {/* Fitas verdes na taça */}
                  <path d="M-14 4 L-22 20" stroke="#008548" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M14 4 L22 18" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
                </g>
              </g>
            )}

            {/* Bola de futebol no pé quando está aquecendo ou craque */}
            {(mood === 'aquecendo' || mood === 'craque') && (
              <g transform="translate(92, 214)">
                <circle cx="0" cy="0" r="15" fill="#FFFFFF" stroke="#182B20" strokeWidth="4" />
                <polygon points="0,-7 6,-2 4,5 -4,5 -6,-2" fill="#006437" />
                <line x1="0" y1="-7" x2="0" y2="-14" stroke="#182B20" strokeWidth="2.5" />
                <line x1="6" y1="-2" x2="13" y2="-5" stroke="#182B20" strokeWidth="2.5" />
                <line x1="-6" y1="-2" x2="-13" y2="-5" stroke="#182B20" strokeWidth="2.5" />
                <line x1="4" y1="5" x2="9" y2="12" stroke="#182B20" strokeWidth="2.5" />
                <line x1="-4" y1="5" x2="-9" y2="12" stroke="#182B20" strokeWidth="2.5" />
              </g>
            )}

            {/* CABEÇA DO PORQUINHO (Estilo super expressivo BitePal!) */}
            <g className="porco-head">
              {/* Orelha esquerda */}
              <path
                className="ear-left"
                d="M104 72 C82 34, 122 26, 138 56 Z"
                fill="url(#pigSkin)"
                stroke="#182B20"
                strokeWidth="5.5"
                strokeLinejoin="round"
              />
              <path d="M108 64 C98 44, 118 40, 128 56 Z" fill="#FF85A1" />

              {/* Orelha direita */}
              <path
                className="ear-right"
                d="M216 72 C238 34, 198 26, 182 56 Z"
                fill="url(#pigSkin)"
                stroke="#182B20"
                strokeWidth="5.5"
                strokeLinejoin="round"
              />
              <path d="M212 64 C222 44, 202 40, 192 56 Z" fill="#FF85A1" />

              {/* Rosto redondo gordinho */}
              <ellipse
                cx="160"
                cy="96"
                rx={isSuperStuffed ? 66 : 61}
                ry="52"
                fill="url(#pigSkin)"
                stroke="#182B20"
                strokeWidth="5.5"
              />

              {/* Bochechas rosadas fofas */}
              <ellipse
                cx="114"
                cy="108"
                rx={isSuperStuffed ? 15 : 11}
                ry="7.5"
                fill="#FF7597"
                opacity="0.65"
              />
              <ellipse
                cx="206"
                cy="108"
                rx={isSuperStuffed ? 15 : 11}
                ry="7.5"
                fill="#FF7597"
                opacity="0.65"
              />

              {/* ACESSÓRIO: Faixa Avanti na testa */}
              {accessory === 'headband' && (
                <g>
                  <path
                    d="M102 72 Q160 56 218 72 L215 85 Q160 70 105 85 Z"
                    fill="#FFFFFF"
                    stroke="#182B20"
                    strokeWidth="4"
                  />
                  <path
                    d="M104 78 Q160 63 216 78"
                    fill="none"
                    stroke="#006437"
                    strokeWidth="4.5"
                  />
                  <text
                    x="160"
                    y="77"
                    textAnchor="middle"
                    fill="#006437"
                    fontSize="8.5"
                    fontWeight="900"
                    fontFamily="Fredoka, sans-serif"
                  >
                    AVANTI
                  </text>
                </g>
              )}

              {/* ACESSÓRIO: Coroa Rei da América */}
              {accessory === 'crown' && (
                <g transform="translate(160, 36)">
                  <path
                    d="M-28 16 L-32 -6 L-14 6 L0 -12 L14 6 L32 -6 L28 16 Z"
                    fill="url(#goldCup)"
                    stroke="#182B20"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  <circle cx="0" cy="5" r="4" fill="#008548" />
                  <circle cx="-16" cy="8" r="3" fill="#EF4444" />
                  <circle cx="16" cy="8" r="3" fill="#008548" />
                </g>
              )}

              {/* OLHOS EXPRESSIVOS CONFORME O HUMOR (Estilo BitePal!) */}
              {mood === 'campeao' ? (
                /* Olhos de Coração / Estrela Verde apaixonado pela meta (igual ao highlight do BitePal!) */
                <g>
                  <path
                    d="M132 88 C132 80, 120 78, 120 87 C120 95, 132 102, 132 102 C132 102, 144 95, 144 87 C144 78, 132 80, 132 88 Z"
                    fill="#00A859"
                    stroke="#182B20"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M188 88 C188 80, 176 78, 176 87 C176 95, 188 102, 188 102 C188 102, 200 95, 200 87 C200 78, 188 80, 188 88 Z"
                    fill="#00A859"
                    stroke="#182B20"
                    strokeWidth="3.5"
                  />
                  <circle cx="127" cy="85" r="2.5" fill="#FFFFFF" />
                  <circle cx="183" cy="85" r="2.5" fill="#FFFFFF" />
                </g>
              ) : mood === 'aquecendo' ? (
                /* Piscadinha marota clássica da foto de perfil do BitePal! */
                <g>
                  <circle
                    cx="131"
                    cy="89"
                    r="13.5"
                    fill="#FFFFFF"
                    stroke="#182B20"
                    strokeWidth="4.5"
                  />
                  <circle cx="134" cy="89" r="7" fill="#182B20" />
                  <circle cx="137" cy="85" r="2.8" fill="#FFFFFF" />
                  {/* Olho direito piscando */}
                  <path
                    d="M176 92 Q189 79 201 92"
                    fill="none"
                    stroke="#182B20"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                  />
                </g>
              ) : mood === 'faminto' ? (
                /* Olhinhos pidões enormes brilhando */
                <g>
                  <circle cx="131" cy="89" r="14.5" fill="#FFFFFF" stroke="#182B20" strokeWidth="4.5" />
                  <circle cx="133" cy="90" r="8.5" fill="#182B20" />
                  <circle cx="136" cy="86" r="3.8" fill="#FFFFFF" />
                  <circle cx="129" cy="94" r="1.8" fill="#FFFFFF" />

                  <circle cx="189" cy="89" r="14.5" fill="#FFFFFF" stroke="#182B20" strokeWidth="4.5" />
                  <circle cx="187" cy="90" r="8.5" fill="#182B20" />
                  <circle cx="190" cy="86" r="3.8" fill="#FFFFFF" />
                  <circle cx="183" cy="94" r="1.8" fill="#FFFFFF" />
                  {/* Sobrancelhas caidinhas de fome */}
                  <path d="M116 73 L138 69" stroke="#182B20" strokeWidth="4" strokeLinecap="round" />
                  <path d="M204 73 L182 69" stroke="#182B20" strokeWidth="4" strokeLinecap="round" />
                </g>
              ) : mood === 'estufado' ? (
                /* Olhinhos fechados de quem comeu até capotar feliz (^ ^) */
                <g>
                  <path
                    d="M119 91 Q131 78 143 91"
                    fill="none"
                    stroke="#182B20"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M177 91 Q189 78 201 91"
                    fill="none"
                    stroke="#182B20"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                /* Craque ou Prorrogação: Dois olhos vivos animados com piscar natural */
                <g className="porco-blink">
                  <circle cx="131" cy="89" r="13.5" fill="#FFFFFF" stroke="#182B20" strokeWidth="4.5" />
                  <circle cx="134" cy="89" r="7" fill="#182B20" />
                  <circle cx="137" cy="85" r="2.8" fill="#FFFFFF" />

                  <circle cx="189" cy="89" r="13.5" fill="#FFFFFF" stroke="#182B20" strokeWidth="4.5" />
                  <circle cx="186" cy="89" r="7" fill="#182B20" />
                  <circle cx="189" cy="85" r="2.8" fill="#FFFFFF" />
                </g>
              )}

              {/* Gotinha de suor engraçada quando está na prorrogação ou estufado */}
              {(mood === 'prorrogacao' || mood === 'estufado') && (
                <path
                  d="M214 66 C214 66, 222 77, 222 82 C222 87, 214 90, 210 86 C206 82, 210 74, 214 66 Z"
                  fill="#60A5FA"
                  stroke="#182B20"
                  strokeWidth="3"
                />
              )}

              {/* ACESSÓRIO: Óculos escuros estilo Craque */}
              {accessory === 'shades' && (
                <g>
                  <rect
                    x="112"
                    y="78"
                    width="38"
                    height="22"
                    rx="7"
                    fill="#111827"
                    stroke="#00A859"
                    strokeWidth="3.5"
                  />
                  <rect
                    x="170"
                    y="78"
                    width="38"
                    height="22"
                    rx="7"
                    fill="#111827"
                    stroke="#00A859"
                    strokeWidth="3.5"
                  />
                  <line x1="150" y1="87" x2="170" y2="87" stroke="#00A859" strokeWidth="4" />
                  <line x1="118" y1="83" x2="128" y2="95" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.55" />
                  <line x1="176" y1="83" x2="186" y2="95" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.55" />
                </g>
              )}

              {/* FOCINHO DE PORQUINHO ICÔNICO */}
              <ellipse
                cx="160"
                cy="104"
                rx="22"
                ry="15"
                fill="#FF85A1"
                stroke="#182B20"
                strokeWidth="4.5"
              />
              <ellipse cx="152" cy="104" rx="4.2" ry="6.8" fill="#182B20" />
              <ellipse cx="168" cy="104" rx="4.2" ry="6.8" fill="#182B20" />

              {/* BOCA EXPRESSIVA CONFORME O HUMOR (Estilo BitePal!) */}
              {isEating ? (
                <ellipse
                  className="chewing-mouth"
                  cx="160"
                  cy="128"
                  rx="14"
                  ry="11"
                  fill="#182B20"
                />
              ) : mood === 'faminto' ? (
                /* Boquinha ondulada com fome */
                <path
                  d="M146 129 Q160 121 174 129"
                  fill="none"
                  stroke="#182B20"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              ) : mood === 'prorrogacao' ? (
                /* Sorriso nervoso sapeca */
                <path
                  d="M143 126 Q152 132 160 126 Q168 120 177 127"
                  fill="none"
                  stroke="#182B20"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              ) : mood === 'estufado' ? (
                /* Suspiro satisfeito de bucho cheio */
                <g>
                  <path
                    d="M145 126 Q160 136 175 126"
                    fill="none"
                    stroke="#182B20"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M166 130 Q173 139 164 140"
                    fill="#FF5C8A"
                    stroke="#182B20"
                    strokeWidth="2.5"
                  />
                </g>
              ) : (
                /* Sorrisão largo aberto estilo BitePal com dentinho simpático e língua! */
                <g>
                  <path
                    d="M138 122 Q160 148 182 122 Z"
                    fill="#182B20"
                    stroke="#182B20"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  {/* Dentinho branco fofo igual ao mascote do BitePal */}
                  <rect x="151" y="122" width="8" height="6" rx="1.5" fill="#FFFFFF" />
                  {/* Língua rosa */}
                  <path
                    d="M148 134 Q160 127 172 134 Q160 143 148 134 Z"
                    fill="#FF6B8B"
                  />
                </g>
              )}
            </g>
          </g>
        </svg>
      </div>

      {/* Balão de Fala do Porquinho com resenha palmeirense */}
      <div className="speech-bubble" key={quote}>
        <div className="speech-speaker">{pigName} diz:</div>
        <p className="speech-text">“{quote}”</p>
      </div>

      {/* Vestiário Rápido: pílulas de estilo do Porquinho */}
      <div className="accessory-strip" aria-label="Estilo do mascote">
        {ACCESSORIES.map((item) => {
          const active = accessory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`accessory-chip ${active ? 'active' : ''}`}
              onClick={() => onChangeAccessory(item.id)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
