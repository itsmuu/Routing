import { AppSection } from '../types/routing';

interface HeaderProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  teachingMode: boolean;
  onToggleTeachingMode: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'kurikulum', label: 'Kurikulum' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'lab-cli', label: 'Lab CLI' },
  { id: 'evaluasi', label: 'Evaluasi' }
];

export function Header({
  activeSection,
  onSelectSection,
  teachingMode,
  onToggleTeachingMode
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectSection('kurikulum')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          Ruang TKJ
        </button>

        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-4 sm:gap-7 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded ${
                  isActive
                    ? 'text-sky-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTeachingMode}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
              teachingMode
                ? 'bg-sky-700 text-white hover:bg-sky-800'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {teachingMode ? 'Keluar Proyektor' : 'Mode Proyektor'}
          </button>
        </div>
      </div>
    </header>
  );
}
