import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

type IconProps = {
  color?: string;
  size?: number;
};

export const CompletedIcon = ({ color = '#16A34A', size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <Path d="m22 4-10 10.01-3-3" />
  </Svg>
);

export const InProgressIcon = ({ color = '#2563EB', size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 2v4" />
    <Path d="m16.2 7.8 2.9-2.9" />
    <Path d="M18 12h4" />
    <Path d="m16.2 16.2 2.9 2.9" />
    <Path d="M12 18v4" />
    <Path d="m4.9 19.1 2.9-2.9" />
    <Path d="M2 12h4" />
    <Path d="m4.9 4.9 2.9 2.9" />
  </Svg>
);

export const TodoIcon = ({ color = '#EA580C', size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <Path d="M9 12h6" />
    <Path d="M12 9v6" />
  </Svg>
);
