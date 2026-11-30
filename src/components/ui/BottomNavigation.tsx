import React from 'react';
import { motion } from 'motion/react';
import { Home, LayoutGrid, ShoppingCart, Tag } from 'lucide-react';
import { MOTION_EASE } from '../../design/motion';
import { ScreenId } from '../../types/menu';

interface BottomNavigationProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  cartCount: number;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeScreen,
  onNavigate,
  cartCount,
}) => {
  const navItems: {
    id: ScreenId;
    label: string;
    icon: React.FC<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: 'home', label: 'الرئيسية', icon: Home },
    { id: 'categories', label: 'الأقسام', icon: LayoutGrid },
    { id: 'offers', label: 'العروض', icon: Tag },
    { id: 'cart', label: 'الطلب', icon: ShoppingCart },
  ];

  const isTabActive = (id: ScreenId) => {
    if (id === 'categories' && activeScreen === 'products') return true;
    return activeScreen === id;
  };

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed bottom-nav-safe inset-x-3 sm:inset-x-8 z-40 max-w-5xl mx-auto bg-[#FFFDF9]/97 backdrop-blur-md border border-[#003F2D]/12 rounded-3xl shadow-[0_14px_34px_rgba(0,40,28,0.2)] overflow-hidden"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-4 h-16 sm:h-[68px] px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isTabActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[48px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] rounded-xl cursor-pointer ${
                active ? 'text-[#C24100]' : 'text-[#526A5F] hover:text-[#003F2D]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="bottom-nav-active-bar"
                  transition={{ duration: 0.2, ease: MOTION_EASE }}
                  className="absolute bottom-0 w-8 h-[3px] rounded-t-full bg-[#FF5A00]"
                />
              )}

              <div className="relative flex items-center justify-center">
                <Icon
                  className="w-5 h-5"
                  strokeWidth={active ? 2.4 : 1.9}
                />
                {item.id === 'cart' && cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.72 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                    className="absolute -top-1.5 -left-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D04200] text-white text-[10px] font-display font-bold flex items-center justify-center tabular-nums"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </div>

              <span
                className={`text-[11px] mt-1 whitespace-nowrap ${
                  active ? 'font-bold text-[#C24100]' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
