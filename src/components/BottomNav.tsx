import { Link, useLocation } from 'react-router-dom';

const TABS = [
  { to: '/create', label: 'Створити', icon: 'add_circle' },
  { to: '/plans', label: 'Плани', icon: 'format_list_bulleted' },
  { to: '/calendar', label: 'Календар', icon: 'calendar_today' },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 bg-surface-container-lowest border-t border-outline-variant/20">
      <div className="max-w-md mx-auto flex items-center justify-around py-2">
        {TABS.map((tab) => {
          const active = location.pathname.startsWith(tab.to);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={
                active
                  ? 'flex flex-col items-center gap-0.5 px-6 py-2 rounded-full bg-gradient-to-br from-primary to-primary-container text-on-primary-container'
                  : 'flex flex-col items-center gap-0.5 px-6 py-2 rounded-full text-on-surface-variant'
              }
            >
              <span className="material-symbols-outlined">{tab.icon}</span>
              <span className="text-xs font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
