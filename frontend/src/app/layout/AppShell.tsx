import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";

import { useI18n } from "i18n/useI18n";

export function AppShell() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigation = [
    { to: "/", label: t("nav.dashboard") },
    { to: "/projects/import", label: t("nav.import") },
    { to: "/history", label: t("nav.history") },
    { to: "/settings", label: t("nav.operation") },
  ];
  const pageTitle = navigation.find((item) => item.to === pathname)?.label ?? t("shell.projectTitle");

  return (
    <div className="forge-shell min-h-dvh">
      <a className="forge-skip-link forge-button forge-button-primary" href="#forge-main">
        {t("shell.skipNavigation")}
      </a>
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 pt-4 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="forge-logo-mark h-12 w-12 font-['IBM_Plex_Mono'] text-base font-bold">
            F
          </div>
          <div>
            <p className="forge-eyebrow text-xs uppercase tracking-[0.34em]">Tailwind CSS</p>
            <p className="font-['Space_Grotesk'] text-xl font-bold">Forge</p>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={isMobileMenuOpen}
          aria-controls="forge-shell-navigation"
          aria-label={isMobileMenuOpen ? t("shell.closeMenu") : t("shell.openMenu")}
          onClick={() => setIsMobileMenuOpen((current) => !current)}
          className="forge-button forge-button-secondary"
        >
          {isMobileMenuOpen ? t("shell.closeMenu") : t("shell.openMenu")}
        </button>
      </div>
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-start gap-4 px-4 py-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8 lg:px-6 lg:py-6">
        <aside
          id="forge-shell-navigation"
          className={`${isMobileMenuOpen ? "block" : "hidden"} forge-sidebar rounded-[32px] p-6 lg:sticky lg:top-6 lg:block lg:self-start`}
        >
          <div className="hidden items-center gap-4 lg:flex">
            <div className="forge-logo-mark h-14 w-14 font-['IBM_Plex_Mono'] text-lg font-bold">
              F
            </div>
            <div>
              <p className="forge-eyebrow text-xs uppercase tracking-[0.34em]">Tailwind CSS</p>
              <p className="font-['Space_Grotesk'] text-2xl font-bold">Forge</p>
            </div>
          </div>

          <nav className="space-y-1 lg:mt-8" aria-label={t("shell.navigation")}>
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `forge-nav-link group flex items-center justify-between ${
                    isActive
                      ? "forge-nav-link-active"
                      : "forge-nav-link-idle"
                  }`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

        </aside>

        <main id="forge-main" tabIndex={-1} className="min-w-0 space-y-5">
          <header className="border-b border-(--forge-border) pb-4 pt-2 sm:pb-5">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{pageTitle}</h1>
          </header>
          <Outlet key={pathname} />
        </main>
      </div>
    </div>
  );
}
