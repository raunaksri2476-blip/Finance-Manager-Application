import React, { ReactNode, useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useIsDemo } from '../../context/DemoModeContext';

interface DesktopLayoutProps {
  children: ReactNode;
  pageTitle?: string;
  breadcrumbGroup?: string;
  subHeader?: ReactNode;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export const DesktopLayout: React.FC<DesktopLayoutProps> = ({
  children,
  pageTitle,
  breadcrumbGroup,
  subHeader,
  searchQuery,
  onSearchChange
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vynqro_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const isDemo = useIsDemo();

  useEffect(() => {
    try {
      localStorage.setItem('vynqro_sidebar_collapsed', String(isCollapsed));
    } catch {}
  }, [isCollapsed]);

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F4F5F7] flex overflow-hidden font-sans">
      {/* Left Navigation Sidebar */}
      <Sidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Top Header */}
        <Navbar
          pageTitle={pageTitle}
          breadcrumbGroup={breadcrumbGroup}
          onOpenMobileMenu={() => setIsMobileOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />

        {/* Optional Sub-Header (e.g. Compact Horizontal Account/Wealth Ticker) */}
        {subHeader}

        {/* Content Area */}
        <main className={`flex-1 px-4 sm:px-6 lg:px-7 py-6 space-y-6 max-w-[1440px] w-full mx-auto ${isDemo ? 'pb-28' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
};
