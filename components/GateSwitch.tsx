interface GateSwitchProps {
  enabled: boolean;
  onToggle: () => void;
}

/** Turns the 5-second countdown page on or off for a link. */
export default function GateSwitch({ enabled, onToggle }: GateSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label="5-second countdown page"
      onClick={onToggle}
      title={enabled ? 'Click to turn OFF the 5-second countdown page' : 'Click to turn ON the 5-second countdown page'}
      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        enabled ? 'bg-emerald-500' : 'bg-slate-700'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
          enabled ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}
