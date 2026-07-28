import { BreakdownOption } from '../store/types';

interface Props {
  option: BreakdownOption;
  selected: boolean;
  onSelect?: () => void;
  disabled?: boolean;
}

export default function BreakdownOptionCard({ option, selected, onSelect, disabled }: Props) {
  const distributionClasses =
    option.strategy === 'spread'
      ? 'bg-secondary-container text-on-secondary-container'
      : 'bg-primary-container text-on-primary-container';

  return (
    <label
      className={`flex items-center p-6 bg-surface-container-low rounded-lg border-2 transition-colors ${
        selected ? 'border-primary/20 bg-surface-container-lowest' : 'border-transparent'
      } ${disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
    >
      <input
        type="radio"
        name="breakdown-option"
        className="sr-only"
        checked={selected}
        onChange={onSelect}
        disabled={disabled}
      />
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-display font-bold text-lg text-on-surface">{option.label}</h3>
          <span className={`text-[10px] font-bold uppercase tracking-widest rounded-full px-2 py-0.5 ${distributionClasses}`}>
            {option.distributionLabel}
          </span>
          {option.isBestFit && (
            <span className="text-[10px] font-bold uppercase tracking-widest rounded-full px-2 py-0.5 bg-tertiary-container text-on-tertiary-container">
              Топ
            </span>
          )}
        </div>
        <p className="text-sm text-on-surface-variant mt-1">{option.description}</p>
        {selected && option.validationHint && (
          <p className="text-xs text-on-surface-variant mt-2 italic">{option.validationHint}</p>
        )}
      </div>
      <div
        className={`flex-shrink-0 ml-4 h-6 w-6 rounded-full border-2 flex items-center justify-center ${
          selected ? 'border-primary bg-primary' : 'border-outline-variant bg-transparent'
        }`}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-on-primary" />}
      </div>
    </label>
  );
}
