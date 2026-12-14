import React from 'react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';
import { MaterialIcon } from './MaterialIcon';

const NAV_ITEMS: Array<{
  id: PageId;
  labelEn: string;
  labelNe: string;
  mobileShortEn: string;
  mobileShortNe: string;
  icon: string;
}> = [
  { id: 'home', labelEn: 'Home', labelNe: 'गृहपृष्ठ', mobileShortEn: 'Home', mobileShortNe: 'गृह', icon: 'home' },
  {
    id: 'book',
    labelEn: 'Book a Ride',
    labelNe: 'गाडी बुक',
    mobileShortEn: 'Book',
    mobileShortNe: 'बुक',
    icon: 'electric_rickshaw',
  },
  {
    id: 'bookings',
    labelEn: 'My Bookings',
    labelNe: 'बुकिङहरू',
    mobileShortEn: 'Bookings',
    mobileShortNe: 'बुकिङ',
    icon: 'receipt_long',
  },
  { id: 'driver', labelEn: 'Driver', labelNe: 'चालक', mobileShortEn: 'Driver', mobileShortNe: 'चालक', icon: 'badge' },
  { id: 'help', labelEn: 'Help', labelNe: 'सहयोग', mobileShortEn: 'Help', mobileShortNe: 'सहयोग', icon: 'support_agent' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { activePage, navigate, lang, cycleLang, pendingDriverRequests, driverProfile } = useApp();
  const pendingCount = driverProfile ? pendingDriverRequests.length : 0;

  const langButtonText =
    lang === 'both' ? 'नेपाली / EN' : lang === 'ne' ? 'नेपाली मात्र' : 'English Only';

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {/* TopNavBar: Single-row 3-zone header */}
      <header className="bg-surface-container-lowest border-b border-outline-variant/60 sticky top-0 z-30">
        <div className="flex justify-between items-center gap-8 w-full max-w-7xl mx-auto px-4 md:px-8 py-3">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-[18px] md:text-[20px] font-bold text-primary tracking-tight leading-tight flex items-center gap-2 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg text-left cursor-pointer"
          >
            <MaterialIcon name="electric_rickshaw" filled className="text-primary text-[24px]" />
            <span>
              {lang === 'ne'
                ? 'ग्रामीण यातायात सेवा'
                : lang === 'en'
                  ? 'Gram Auto Sewa'
                  : 'Gram Auto Sewa • ग्रामीण यातायात सेवा'}
            </span>
          </button>

          <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              const label = lang === 'ne' ? item.labelNe : item.labelEn;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-[16px] leading-[22px] whitespace-nowrap shrink-0 px-2 py-1 rounded-lg transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer ${
                    isActive
                      ? 'text-primary font-bold border-b-2 border-primary rounded-b-none pb-1'
                      : 'text-on-surface-variant font-semibold hover:text-primary hover:bg-surface-container-low'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={cycleLang}
            aria-label="Switch language mode"
            className="shrink-0 px-3 py-2 min-h-[44px] rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container text-[14px] font-semibold text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <MaterialIcon name="translate" className="text-[18px]" />
            <span>{langButtonText}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full pb-20 md:pb-6">{children}</main>

      <footer className="bg-surface-container-low border-t border-outline-variant w-full mt-auto pb-20 md:pb-0">
        <div className="flex flex-col md:flex-row justify-between items-center w-full max-w-7xl mx-auto px-4 md:px-8 py-8 gap-4">
          <p className="text-[17px] font-bold text-primary text-center md:text-left">
            © 2025 Gram Auto Sewa • ग्रामीण यातायात सेवा
          </p>
          <nav aria-label="Footer Navigation" className="flex flex-wrap justify-center items-center gap-x-5 gap-y-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              const footerLabel =
                item.id === 'driver'
                  ? lang === 'ne'
                    ? 'चालक ड्यासबोर्ड'
                    : 'Driver Dashboard'
                  : item.id === 'help'
                    ? lang === 'ne'
                      ? 'सम्पर्क र सहयोग'
                      : 'Contact & Help'
                    : lang === 'ne'
                      ? item.labelNe
                      : item.labelEn;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-[16px] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded px-1 py-0.5 cursor-pointer ${
                    isActive
                      ? 'text-primary font-bold'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {footerLabel}
                </button>
              );
            })}
          </nav>
        </div>
      </footer>

      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant"
      >
        <div className="grid grid-cols-5 items-center h-16">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            const caption = lang === 'ne' ? item.mobileShortNe : item.mobileShortEn;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center min-h-[48px] h-full px-1 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary cursor-pointer ${
                  isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  <MaterialIcon name={item.icon} filled={isActive} className="text-[22px]" />
                  {item.id === 'driver' && pendingCount > 0 && (
                    <span className="absolute -top-1 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {pendingCount}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] leading-tight mt-0.5 whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {caption}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
