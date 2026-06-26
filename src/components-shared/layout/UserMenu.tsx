'use client';
import { useState } from 'react';
import { LogOut, User, Settings } from 'lucide-react';

type Props = {
  name?: string;
  email?: string;
  onLogout?: () => void;
};

export default function UserMenu({ name = 'User', email, onLogout }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 rounded-full border px-3 py-1 hover:bg-muted"
      >
        <span className="hidden sm:block text-sm">{name}</span>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-200 to-blue-500 text-white">
          {name?.[0]?.toUpperCase() ?? 'U'}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border bg-background shadow-lg"
        >
          <div className="px-3 py-2 text-sm">
            <div className="font-medium">{name}</div>
            {email && <div className="text-muted-foreground truncate">{email}</div>}
          </div>
          <div className="border-t" />
          <button
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
          >
            <User className="h-4 w-4" /> Profile
          </button>
          <button
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
          >
            <Settings className="h-4 w-4" /> Settings
          </button>
          <div className="border-t" />
          <button
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
            onClick={() => onLogout?.()}
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
