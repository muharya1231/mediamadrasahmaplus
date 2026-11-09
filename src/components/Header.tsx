import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, BookOpen, Moon, Sun } from 'lucide-react';

export const Header: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => document.documentElement.classList.contains('dark'));

  const navLinks = [
    { label: 'Beranda', href: '/' },
    { label: 'Tentang', href: '/about' },
    { label: 'Karya Digital', href: '/karya' },
    { label: 'Arsip Majalah', href: '/majalah' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle('dark');
    setIsDarkMode(document.documentElement.classList.contains('dark'));
  };

  const themeToggle = () => (
    <button
      type="button"
      onClick={toggleDarkMode}
      className="p-2 text-[#555555] dark:text-[#A0A0A5] hover:text-[#DF2531] rounded-xs transition-colors"
      aria-label={isDarkMode ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
      title={isDarkMode ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
    >
      {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-md border-b border-[#E5E5EB] dark:border-[#242429] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-3 lg:gap-8">
        
        {/* Zone 1: Single text element wordmark in display font with #DF2531 mark */}
        <Link 
          to="/" 
          className="group flex items-center gap-2.5 sm:gap-3 shrink-0"
          aria-label="Media Madrasah — Beranda"
        >
          <img
            src="/logo.svg"
            alt=""
            aria-hidden="true"
            className="h-8 w-10 shrink-0 rounded-xs object-contain"
          />
          <span className="font-display text-lg lg:text-xl font-bold tracking-tight text-black dark:text-white whitespace-nowrap shrink-0 group-hover:text-[#DF2531] dark:group-hover:text-[#DF2531] transition-colors">
            Media Madrasah
          </span>
        </Link>

        {/* Zone 2: 4 concise single-line nav links (adaptive gap for tablet & desktop) */}
        <nav className="hidden md:flex items-center gap-3.5 lg:gap-6 xl:gap-8 text-xs lg:text-sm font-medium text-[#555555] dark:text-[#A0A0A5] shrink-0">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                to={link.href}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                  active 
                    ? 'text-[#DF2531] dark:text-[#DF2531] font-semibold' 
                    : 'hover:text-black dark:hover:text-white'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#DF2531]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (comfortable padding & fully visible on tablet) */}
        <div className="hidden sm:flex items-center gap-2 lg:gap-4 shrink-0">
          {themeToggle()}
          <Link
            to="/majalah"
            className="inline-flex items-center gap-1.5 lg:gap-2 px-3 lg:px-4 py-2 text-xs font-semibold tracking-wide text-white bg-[#DF2531] hover:bg-[#C01A25] rounded-xs transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>Baca Edisi Terbaru</span>
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-1">
          {themeToggle()}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-black dark:text-white hover:bg-[#F6F6F8] dark:hover:bg-[#161618] rounded-xs"
            aria-label="Buka Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#E5E5EB] dark:border-[#242429] bg-white dark:bg-black px-6 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block py-2 text-sm font-medium ${
                isActive(link.href)
                  ? 'text-[#DF2531] font-semibold'
                  : 'text-[#555555] dark:text-[#A0A0A5]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2">
            <Link
              to="/majalah"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#DF2531] rounded-xs"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Baca Edisi Terbaru</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
