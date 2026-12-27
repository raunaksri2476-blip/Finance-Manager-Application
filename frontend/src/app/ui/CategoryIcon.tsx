import React from 'react';
import {
  Baby, Briefcase, Car, Coffee, Coins, Dumbbell, Film, Fuel, Gift, GraduationCap, HeartPulse, Home, Landmark,
  Laptop, PawPrint, Phone, Plane, Receipt, ShoppingBag, ShoppingCart, Sparkles, Tag, TrendingUp, Utensils, Wifi, Wrench
} from 'lucide-react';

export const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Tag, Utensils, Coffee, ShoppingBag, ShoppingCart, Receipt, Home, Car, Fuel, Plane, Film, HeartPulse, Dumbbell, GraduationCap,
  Phone, Wifi, Gift, Baby, PawPrint, Wrench, Sparkles, Briefcase, Laptop, TrendingUp, Landmark, Coins
};

/** Checked for contrast and color blindness on the dark card surface. */
export const CATEGORY_COLORS = ['#7C6FF0', '#0FA47A', '#D9822B', '#3B8FE0', '#D6539A', '#8E9A2F', '#C4553F', '#2BA3A8', '#7E8696'];

const SIZES = { sm: 'h-7 w-7 rounded-lg', md: 'h-10 w-10 rounded-xl' };

export const CategoryIcon: React.FC<{ icon?: string; color?: string; size?: 'sm' | 'md' }> = ({
  icon = 'Tag', color = '#7E8696', size = 'md'
}) => {
  const Icon = CATEGORY_ICONS[icon] || Tag;
  return (
    <span
      aria-hidden="true"
      className={`grid flex-shrink-0 place-items-center ${SIZES[size]}`}
      style={{ background: `${color}24`, color: `color-mix(in srgb, ${color} 72%, white)` }}
    >
      <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-[18px] w-[18px]'} strokeWidth={1.8} />
    </span>
  );
};
