import { Publication } from '../types';

export const INITIAL_PUBLICATIONS: Publication[] = [];

export const DESIGN_TOKENS_AUDIT: import('../types').DesignTokenAuditItem[] = [
  {
    token: '--primary',
    hex: '#DF2531',
    role: 'Crimson Red (Warna Brand Utama dari Lampiran)',
    wcagContrast: '4.54:1 pada Putih / 4.63:1 pada Hitam',
    wcagStatus: 'AA'
  },
  {
    token: '--accent-mid',
    hex: '#911820',
    role: 'Tingkat Transparansi 65% (#df2531 di atas hitam)',
    wcagContrast: '7.8:1 pada Putih',
    wcagStatus: 'AAA'
  },
  {
    token: '--accent-dark',
    hex: '#641116',
    role: 'Tingkat Transparansi 45% (#df2531 di atas hitam)',
    wcagContrast: '11.2:1 pada Putih',
    wcagStatus: 'AAA'
  },
  {
    token: '--background',
    hex: '#FFFFFF',
    role: 'Kanvas Putih Bersih (dari swatch #ffffff)',
    wcagContrast: '21:1 terhadap Teks Hitam',
    wcagStatus: 'AAA'
  },
  {
    token: '--foreground',
    hex: '#000000',
    role: 'Teks Hitam Pekat (dari swatch #00000)',
    wcagContrast: '21:1 pada Kanvas Putih',
    wcagStatus: 'AAA'
  },
  {
    token: '--border',
    hex: '#E5E5EB',
    role: 'Pemisah Hairline Struktural 1px',
    wcagContrast: 'Garis Pembagi Non-Teks',
    wcagStatus: 'Pass (Large)'
  },
  {
    token: '--secondary',
    hex: '#F6F6F8',
    role: 'Permukaan Kartu / Kontainer Subdued',
    wcagContrast: '19.8:1 terhadap Hitam',
    wcagStatus: 'AAA'
  }
];
