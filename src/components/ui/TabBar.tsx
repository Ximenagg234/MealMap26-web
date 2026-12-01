type TabBarProps<T extends string> = {
  label: string;
  tabs: readonly T[];
  selected: T;
  onSelect: (tab: T) => void;
};

// Cada pestaña tiene un id propio para que el panel se asocie con aria-labelledby
export const tabId = (name: string) => `tab-${name.replaceAll(' ', '-')}`;

// Barra de pestañas; el panel que controla debe tener id="panel" y role="tabpanel"
export function TabBar<T extends string>({
  label,
  tabs,
  selected,
  onSelect,
}: TabBarProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-2 overflow-x-auto"
    >
      {tabs.map((name) => (
        <button
          key={name}
          type="button"
          role="tab"
          id={tabId(name)}
          aria-selected={selected === name}
          aria-controls="panel"
          className={`min-h-11 shrink-0 rounded-full px-5 font-semibold transition duration-200 ${
            selected === name
              ? 'bg-primary text-on-primary'
              : 'border border-border bg-card hover:bg-soft'
          }`}
          onClick={() => onSelect(name)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
