import React from 'react';
import { ScreenId } from '../types/menu';
import { BottomNavigation } from './ui';

interface BottomNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  cartCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = (props) => {
  return <BottomNavigation {...props} />;
};
