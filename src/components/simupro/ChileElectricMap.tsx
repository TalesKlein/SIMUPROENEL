import React, { useState } from 'react';
import { MapPin, Zap, Info } from 'lucide-react';
import type { PricingData, ProposalPricing } from './PricingView';

interface TrunkLine {
  id: string;
  name: string;
  region: string;
  voltage: string;
  coordinates: { x: number; y: number };
  substations: string[];
}

// Troncales reales del Sistema Eléctrico Nacional (SEN) de Chile
const TRUNK_LINES: TrunkLine[] = [
  {
    id: 'arica',
    name: 'Troncal Arica',
    region: 'XV - Arica y Parinacota',
    voltage: '220 kV',
    coordinates: { x: 420, y: 80 },
    substations: ['SE Arica 220kV', 'SE Parinacota 110kV']
  },
  {
    id: 'iquique',
    name: 'Troncal Tarapacá',
    region: 'I - Tarapacá',
    voltage: '220 kV',
    coordinates: { x: 410, y: 140 },
    substations: ['SE Iquique 220kV', 'SE Pozo Almonte 220kV']
  },
  {
    id: 'antofagasta',
    name: 'Troncal Antofagasta',
    region: 'II - Antofagasta',
    voltage: '500 kV',
    coordinates: { x: 400, y: 200 },
    substations: ['SE Mejillones 500kV', 'SE Antofagasta 220kV', 'SE Capricornio 500kV']
  },
  {
    id: 'atacama',
    name: 'Troncal Atacama',
    region: 'III - Atacama',
    voltage: '220 kV',
    coordinates: { x: 390, y: 260 },
    substations: ['SE Copiapó 220kV', 'SE Diego de Almagro 220kV']
  },
  {
    id: 'coquimbo',
    name: 'Troncal Coquimbo',
    region: 'IV - Coquimbo',
    voltage: '220 kV',
    coordinates: { x: 380, y: 320 },
    substations: ['SE La Serena 220kV', 'SE Pan de Azúcar 220kV']
  },
  {
    id: 'valparaiso',
    name: 'Troncal Valparaíso',
    region: 'V - Valparaíso',
    voltage: '500 kV',
    coordinates: { x: 370, y: 380 },
    substations: ['SE Quillota 500kV', 'SE Polpaico 500kV']
  },
  {
    id: 'santiago-central',
    name: 'Troncal Central RM',
    region: 'RM - Metropolitana',
    voltage: '500 kV',
    coordinates: { x: 360, y: 420 },
    substations: ['SE Alto Jahuel 500kV', 'SE Cerro Navia 500kV', 'SE Chena 500kV']
  },
  {
    id: 'santiago-oriente',
    name: 'Troncal Oriente',
    region: 'RM - Las Condes',
    voltage: '220 kV',
    coordinates: { x: 380, y: 430 },
    substations: ['SE Las Condes 110kV', 'SE Lo Barnechea 110kV']
  },
  {
    id: 'rancagua',
    name: 'Troncal O\'Higgins',
    region: 'VI - O\'Higgins',
    voltage: '220 kV',
    coordinates: { x: 350, y: 460 },
    substations: ['SE Rancagua 220kV', 'SE Itahue 220kV']
  },
  {
    id: 'maule',
    name: 'Troncal Maule',
    region: 'VII - Maule',
    voltage: '220 kV',
    coordinates: { x: 340, y: 520 },
    substations: ['SE Ancoa 500kV', 'SE Constitución 220kV']
  },
  {
    id: 'biobio',
    name: 'Troncal Biobío',
    region: 'VIII - Biobío',
    voltage: '500 kV',
    coordinates: { x: 330, y: 580 },
    substations: ['SE Charrúa 500kV', 'SE Coronel 220kV']
  },
  {
    id: 'araucania',
    name: 'Troncal Araucanía',
    region: 'IX - Araucanía',
    voltage: '220 kV',
    coordinates: { x: 320, y: 640 },
    substations: ['SE Temuco 220kV', 'SE Cautín 110kV']
  },
  {
    id: 'los-rios',
    name: 'Troncal Los Ríos',
    region: 'XIV - Los Ríos',
    voltage: '220 kV',
    coordinates: { x: 310, y: 700 },
    substations: ['SE Valdivia 220kV', 'SE Panguipulli 220kV']
  },
  {
    id: 'los-lagos',
    name: 'Troncal Los Lagos',
    region: 'X - Los Lagos',
    voltage: '220 kV',
    coordinates: { x: 300, y: 760 },
    substations: ['SE Puerto Montt 220kV', 'SE Osorno 110kV']
  },
  {
    id: 'aysen',
    name: 'Troncal Aysén',
    region: 'XI - Aysén',
    voltage: '110 kV',
    coordinates: { x: 290, y: 840 },
    substations: ['SE Coyhaique 110kV', 'SE Aysén 66kV']
  },
  {
    id: 'magallanes',
    name: 'Troncal Magallanes',
    region: 'XII - Magallanes',
    voltage: '110 kV',
    coordinates: { x: 320, y: 940 },
    substations: ['SE Punta Arenas 110kV', 'SE Cabo Negro 66kV']
  }
];

interface ChileElectricMapProps {
  onTrunkSelect?: (trunk: TrunkLine) => void;
  selectedTrunk?: string;
}

export function ChileElectricMap({ onTrunkSelect, selectedTrunk }: ChileElectricMapProps) {
  const [hoveredTrunk, setHoveredTrunk] = useState<string | null>(null);

  const handleTrunkClick = (trunk: TrunkLine) => {
    if (onTrunkSelect) {
      onTrunkSelect(trunk);
    }
  };

  const getTrunkColor = (voltage: string) => {
    if (voltage.includes('500')) return '#dc2626'; // Rojo para 500kV
    if (voltage.includes('220')) return '#2563eb'; // Azul para 220kV
    return '#059669'; // Verde para 110kV y menores
  };

  const getTrunkSize = (voltage: string) => {
    if (voltage.includes('500')) return 16; // Más grande para 500kV
    if (voltage.includes('220')) return 12; // Mediano para 220kV
    return 10; // Pequeño para 110kV
  };

  return (
    <div className="relative w-full h-full min-h-[800px] bg-gradient-to-br from-blue-50 via-white to-cyan-50 rounded-lg">
      <svg viewBox="0 0 600 1000" className="w-full h-full">
        {/* Mapa de Chile - Silueta mejorada */}
        <defs>
          {/* Gradientes */}
          <linearGradient id="chilegradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#bfdbfe" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.4" />
          </linearGradient>
          
          {/* Sombra */}
          <filter id="shadow">
            <feDropShadow dx="2" dy="4" stdDeviation="4" floodOpacity="0.15"/>
          </filter>

          {/* Patrón de líneas de transmisión */}
          <pattern id="transmission-lines" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <line x1="0" y1="10" x2="20" y2="10" stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2,2" />
          </pattern>
        </defs>

        {/* Contorno de Chile con regiones */}
        <g filter="url(#shadow)">
          {/* Zona Norte */}
          <path
            d="M 420 60 L 425 70 L 422 90 L 418 110 L 415 130 L 412 150 L 408 170 L 405 190 L 402 210 L 398 230 L 395 250 L 392 270 L 388 290 L 385 310 L 382 330 L 378 350 L 375 370"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          
          {/* Zona Centro */}
          <path
            d="M 375 370 L 372 380 L 368 395 L 365 410 L 362 425 L 358 440 L 355 455 L 352 470 L 348 490 L 345 510 L 342 530 L 338 550 L 335 570 L 332 590"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          
          {/* Zona Sur */}
          <path
            d="M 332 590 L 328 610 L 325 630 L 322 650 L 318 670 L 315 690 L 312 710 L 308 730 L 305 750 L 302 770 L 298 790 L 295 810 L 292 830 L 288 850 L 285 870"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Zona Austral */}
          <path
            d="M 285 870 L 288 890 L 292 910 L 298 925 L 305 935 L 315 945 L 325 950 L 320 965 L 318 980"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Borde Este (Cordillera) */}
          <path
            d="M 425 70 L 430 85 L 432 105 L 435 125 L 438 145 L 440 165 L 442 185 L 445 205 L 447 225 L 448 245 L 450 265 L 452 285 L 453 305 L 455 325 L 456 345 L 458 365 L 460 385 L 462 405 L 463 425 L 464 445 L 465 465 L 466 485 L 467 505 L 468 525 L 469 545 L 470 565 L 471 585 L 472 605 L 473 625 L 474 645 L 475 665 L 476 685 L 477 705 L 478 725 L 479 745 L 480 765 L 481 785 L 482 805 L 483 825 L 484 845 L 485 865 L 486 885 L 487 905 L 488 920 L 485 935 L 480 948 L 475 960 L 470 970 L 465 978"
            fill="none"
            stroke="#0284c7"
            strokeWidth="3"
            strokeDasharray="5,2"
            opacity="0.4"
          />
        </g>

        {/* Líneas de transmisión (conectando troncales) */}
        <g opacity="0.2">
          {TRUNK_LINES.map((trunk, index) => {
            if (index < TRUNK_LINES.length - 1) {
              const nextTrunk = TRUNK_LINES[index + 1];
              return (
                <line
                  key={`line-${trunk.id}`}
                  x1={trunk.coordinates.x}
                  y1={trunk.coordinates.y}
                  x2={nextTrunk.coordinates.x}
                  y2={nextTrunk.coordinates.y}
                  stroke={getTrunkColor(trunk.voltage)}
                  strokeWidth="2"
                  strokeDasharray="4,4"
                />
              );
            }
            return null;
          })}
        </g>

        {/* Puntos de troncales */}
        {TRUNK_LINES.map((trunk) => {
          const isHovered = hoveredTrunk === trunk.id;
          const isSelected = selectedTrunk === trunk.id;
          const size = getTrunkSize(trunk.voltage);
          const color = getTrunkColor(trunk.voltage);

          return (
            <g key={trunk.id}>
              {/* Efecto de pulso para troncales seleccionadas */}
              {(isHovered || isSelected) && (
                <circle
                  cx={trunk.coordinates.x}
                  cy={trunk.coordinates.y}
                  r={size + 8}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  opacity="0.4"
                >
                  <animate
                    attributeName="r"
                    from={size + 4}
                    to={size + 16}
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.6"
                    to="0"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}

              {/* Punto de troncal */}
              <circle
                cx={trunk.coordinates.x}
                cy={trunk.coordinates.y}
                r={size}
                fill={isSelected ? color : 'white'}
                stroke={color}
                strokeWidth="3"
                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                filter="url(#shadow)"
                opacity={isHovered || isSelected ? 1 : 0.9}
                onMouseEnter={() => setHoveredTrunk(trunk.id)}
                onMouseLeave={() => setHoveredTrunk(null)}
                onClick={() => handleTrunkClick(trunk)}
              />

              {/* Icono de rayo en el centro */}
              {size >= 12 && (
                <text
                  x={trunk.coordinates.x}
                  y={trunk.coordinates.y + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="10"
                  fill={isSelected ? 'white' : color}
                  style={{ pointerEvents: 'none' }}
                >
                  ⚡
                </text>
              )}

              {/* Etiqueta de región */}
              {(isHovered || isSelected) && (
                <g>
                  <rect
                    x={trunk.coordinates.x + 20}
                    y={trunk.coordinates.y - 45}
                    width="220"
                    height="80"
                    fill="white"
                    stroke={color}
                    strokeWidth="2"
                    rx="8"
                    filter="url(#shadow)"
                  />
                  
                  <text
                    x={trunk.coordinates.x + 30}
                    y={trunk.coordinates.y - 28}
                    fontSize="12"
                    fontWeight="bold"
                    fill="#1f2937"
                  >
                    {trunk.name}
                  </text>
                  
                  <text
                    x={trunk.coordinates.x + 30}
                    y={trunk.coordinates.y - 12}
                    fontSize="10"
                    fill="#6b7280"
                  >
                    {trunk.region}
                  </text>
                  
                  <text
                    x={trunk.coordinates.x + 30}
                    y={trunk.coordinates.y + 2}
                    fontSize="10"
                    fontWeight="bold"
                    fill={color}
                  >
                    ⚡ {trunk.voltage}
                  </text>
                  
                  <text
                    x={trunk.coordinates.x + 30}
                    y={trunk.coordinates.y + 16}
                    fontSize="9"
                    fill="#6b7280"
                  >
                    {trunk.substations.length} subestacion{trunk.substations.length > 1 ? 'es' : ''}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Título del mapa */}
        <g>
          <rect x="10" y="10" width="280" height="60" fill="white" stroke="#0284c7" strokeWidth="2" rx="8" filter="url(#shadow)" />
          <text x="20" y="35" fontSize="16" fontWeight="bold" fill="#0f172a">
            Sistema Eléctrico Nacional
          </text>
          <text x="20" y="55" fontSize="11" fill="#64748b">
            Troncales del Coordinador Eléctrico
          </text>
        </g>
      </svg>

      {/* Leyenda */}
      <div className="absolute bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg border-2 border-gray-200">
        <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-blue-600" />
          Leyenda de Voltajes
        </h4>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-600 border-2 border-white"></div>
            <span>500 kV - Transmisión Troncal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-600 border-2 border-white"></div>
            <span>220 kV - Subtransmisión</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-green-600 border-2 border-white"></div>
            <span>110 kV - Distribución</span>
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
            <Info className="w-4 h-4 text-blue-600" />
            <span>Haz clic en los puntos para más info</span>
          </div>
        </div>
      </div>
    </div>
  );
}