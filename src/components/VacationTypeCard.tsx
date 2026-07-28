import { useState } from 'react';
import { VacationType } from '../store/types';

interface Props {
  type: VacationType;
  selected: boolean;
  onSelect: () => void;
}

export default function VacationTypeCard({ type, selected, onSelect }: Props) {
  const [flipped, setFlipped] = useState(false);

  function handleFrontClick() {
    onSelect();
  }

  function handleInfoClick(e: React.MouseEvent) {
    e.stopPropagation();
    setFlipped(true);
  }

  function handleBackClick() {
    setFlipped(false);
  }

  const borderStyle = selected
    ? '2px solid rgba(61,97,138,0.4)'
    : '2px solid transparent';

  return (
    <div
      style={{
        perspective: '600px',
        minHeight: '180px',
        position: 'relative',
      }}
    >
      <div
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 0.45s',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          position: 'relative',
          width: '100%',
          height: '100%',
          minHeight: '180px',
        }}
      >
        {/* Front */}
        <button
          onClick={handleFrontClick}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            border: borderStyle,
            boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.08)' : 'none',
          }}
          className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-1 p-4 rounded-lg bg-surface-container-lowest transition-all duration-200"
        >
          <button onClick={handleInfoClick} className="absolute top-2 right-2 flex items-center justify-center" style={{ background: 'none', border: 'none', padding: '4px' }}>
            <span className="material-symbols-outlined text-on-surface-variant/40" style={{ fontSize: '16px' }}>info</span>
          </button>
          <span className={`material-symbols-outlined text-4xl text-primary ${selected && type.id === 'deep' ? 'fill' : ''}`}>
            {type.icon}
          </span>
          <span className="font-display font-semibold text-sm text-on-surface text-center leading-snug">{type.label}</span>
          <span className="text-xs text-primary/70 font-medium text-center">{type.period}</span>
          <span className="text-xs text-on-surface-variant text-center leading-snug">{type.symptoms}</span>
        </button>

        {/* Back */}
        <button
          onClick={handleBackClick}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            border: borderStyle,
            boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.08)' : 'none',
          }}
          className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-0 p-4 rounded-lg bg-surface-container-lowest"
        >
          <span className="font-display font-bold text-sm text-primary text-center leading-tight mb-1.5">{type.label}</span>
          <span className="text-xs text-on-surface-variant text-center leading-snug">{type.description}</span>
          <span className="text-xs text-on-surface-variant/60 mt-1.5">↩ назад</span>
        </button>
      </div>
    </div>
  );
}
