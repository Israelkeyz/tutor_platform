import { Menu, LogOut, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

export default function TopNavbar({ onMenuClick, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white border-b border-[var(--color-border)] flex items-center justify-between px-4 lg:px-6 shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-[var(--color-text-muted)]"
          onClick={onMenuClick}
        >
          <Menu size={22} />
        </button>
        <h1 className="text-lg font-semibold text-[var(--color-text)] truncate">
          {title || 'Dashboard'}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button className="p-2 rounded-lg hover:bg-gray-100 text-[var(--color-text-muted)] relative">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2">
          <Avatar
            user={user}
            size="sm"
            onClick={() => navigate('/dashboard/profile')}
          />
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-[var(--color-text)] leading-tight">
              {user?.full_name}
            </p>
            <p className="text-xs text-[var(--color-text-light)] capitalize">
              {user?.role}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="text-[var(--color-text-muted)]"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
