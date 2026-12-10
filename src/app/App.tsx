import type { CSSProperties } from 'react';
import { brand } from '../config/brand';
import AppRouter from './router';

export default function App() {
  const brandStyle = {
    '--color-ink': brand.colors.ink,
    '--color-paper': brand.colors.paper,
    '--color-cocoa': brand.colors.cocoa,
    '--color-berry': brand.colors.berry,
    '--color-sage': brand.colors.sage,
  } as CSSProperties;
  return <div style={brandStyle}><AppRouter /></div>;
}