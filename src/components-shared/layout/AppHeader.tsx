'use client';
import { useState, useEffect } from 'react';
import UserMenu from './UserMenu';

export default function AppHeader() {
  const [orgName, setOrgName] = useState('Personal Organization');
  const [role, setRole] = useState('OWNER');
  const [user, setUser] = useState({ name: 'Luiz', email: 'luiz@luiz.com' });
  const [theme, setTheme] = useState('dark');
  const [language, setLanguage] = useState('PT');

  useEffect(() => {
    // Load user data from /me endpoint
    fetch('/me', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser({
            name: data.user.name || 'User',
            email: data.user.email || ''
          });
        }
      })
      .catch(() => {});

    // Load organizations
    fetch('/api/orgs', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.items && data.items.length > 0) {
          const currentOrg = data.items.find((org: any) => org.isCurrent) || data.items[0];
          setOrgName(currentOrg.name);
          setRole(currentOrg.role);
        }
      })
      .catch(() => {});
  }, []);

  async function handleLogout() {
    try {
      await fetch('/logout', { method: 'POST', credentials: 'include' });
    } catch (error) {
      console.error('Logout error:', error);
    }
    if (typeof window !== 'undefined') {
      window.location.href = '/ui/login.html';
    }
  }

  function toggleTheme() {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }

  function toggleLanguage() {
    const newLang = language === 'PT' ? 'EN' : 'PT';
    setLanguage(newLang);
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-3 px-3">
        {/* ESQUERDA: menu + logo */}
        <div className="flex items-center gap-2">
          <button className="p-2 rounded hover:bg-muted" aria-label="Open menu">
            <span className="material-symbols-outlined align-middle">menu</span>
          </button>
          <a href="/dashboard/" className="flex items-center gap-2 font-medium">
            <span className="inline-block h-6 w-6 rounded-xl bg-gradient-to-br from-blue-200 to-blue-500" />
            TinyManager
          </a>
        </div>

        {/* CENTRO: navegação/breadcrumbs (opcional) */}
        <nav className="mx-2 hidden flex-1 items-center gap-2 md:flex">
          {/* coloque atalhos se existirem; manter vazio não quebra */}
        </nav>

        {/* DIREITA: tudo daqui para frente deve ficar à direita */}
        <div className="ml-auto flex items-center gap-2">
          {/* org selector existente */}
          <div className="hidden sm:block">
            <button className="rounded-full border px-3 py-1 text-sm">{orgName}</button>
          </div>

          {/* role badge */}
          <span className="rounded-full border px-2 py-1 text-xs">{role}</span>

          {/* dark mode */}
          <button 
            className="p-2 rounded hover:bg-muted" 
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            <span className="material-symbols-outlined">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {/* idioma */}
          <div className="hidden sm:block">
            <button 
              className="rounded-full border px-2 py-1 text-sm"
              onClick={toggleLanguage}
            >
              {language}
            </button>
          </div>

          {/* User menu (CONTÉM o Logout) — fica no extremo direito */}
          <UserMenu name={user.name} email={user.email} onLogout={handleLogout} />
        </div>
      </div>
    </header>
  );
}
