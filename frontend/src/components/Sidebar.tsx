'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Database, MessageSquare, HardDrive, Sun, Moon } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const isLight = document.documentElement.classList.contains('light');
    const storedTheme = localStorage.getItem('theme');

    if (storedTheme === 'light' || (storedTheme !== 'dark' && isLight)) {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      setTheme('light');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      setTheme('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'dark') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
      setTheme('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setTheme('dark');
    }
  };

  const navItems = [
    {
      name: 'Knowledge Base',
      href: '/documents',
      icon: Database,
      description: 'Manage files & embeddings',
    },
    {
      name: 'AI Playground',
      href: '/chat',
      icon: MessageSquare,
      description: 'RAG conversation & retrieval',
    },
  ];

  return (
    <aside className="w-64 border-r border-border bg-card flex flex-col justify-between h-screen text-foreground select-none">
      <div>
        {/* Sidebar Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-border gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-900/40">
            N
          </div>
          <div>
            <h1 className="font-semibold text-sm text-foreground tracking-wide leading-none">
              Neo Rag
            </h1>
            <span className="text-[10px] text-muted-foreground font-medium">
              v1.0
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-start gap-3.5 px-3 py-3 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-primary/10 border-l-2 border-primary text-foreground font-medium'
                    : 'hover:bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mt-0.5 transition-colors ${
                    isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                  }`}
                />
                <div className="flex flex-col">
                  <span className="text-sm leading-normal">{item.name}</span>
                  <span className="text-[11px] text-muted-foreground font-normal leading-normal">
                    {item.description}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Info & Theme Switcher */}
      <div className="p-4 border-t border-border bg-card">
        {/* Theme Switcher Button */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 bg-secondary hover:bg-border/60 border border-border text-muted-foreground hover:text-foreground rounded-lg text-xs font-semibold transition-all mb-3 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-blue-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            Theme Mode
          </span>
          <span className="text-[10px] text-muted-foreground font-mono capitalize">
            {theme}
          </span>
        </button>

        {/* Database status */}
        <div className="flex items-center gap-3 p-2 rounded-md bg-secondary border border-border">
          <HardDrive className="w-5 h-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-[11px] text-muted-foreground font-semibold">
              DATABASE STATUS
            </span>
            <span className="text-[10px] text-green-500 flex items-center gap-1.5 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse"></span>
              ChromaDB Connected
            </span>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-3.5 text-center text-[9px] text-muted-foreground/50 tracking-wider font-medium uppercase">
          Developed by Nimesh Venugopal
        </div>
      </div>
    </aside>
  );
}
