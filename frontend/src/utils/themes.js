export const THEME_PRESETS = [
  {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    subtitle: 'ดำคาร์บอน · ทองอำพัน · แดง Crimson (ค่าเริ่มต้น)',
    swatches: ['#09090B', '#FBBF24', '#E11D48']
  },
  {
    id: 'cyber-cyan',
    name: 'Cyber Neon',
    subtitle: 'น้ำเงินเข้ม · ฟ้าไซเบอร์ · ชมพูนีออน',
    swatches: ['#060A14', '#00D4FF', '#EC4899']
  },
  {
    id: 'emerald-matrix',
    name: 'Venom Emerald',
    subtitle: 'ดำมรกต · เขียวเอเมอรัลด์ · ไลม์',
    swatches: ['#050C0A', '#10B981', '#84CC16']
  },
  {
    id: 'royal-violet',
    name: 'Royal Violet',
    subtitle: 'ม่วงอวกาศ · ไวโอเล็ต · ชมพูฟูเชีย',
    swatches: ['#0A0614', '#A855F7', '#EC4899']
  },
  {
    id: 'crimson-inferno',
    name: 'Crimson Inferno',
    subtitle: 'ดำเพลิง · แดงคริมสัน · ส้มไฟ',
    swatches: ['#0D0607', '#F43F5E', '#F97316']
  },
  {
    id: 'rose-gold-noir',
    name: 'Rose Gold Noir',
    subtitle: 'ชมพู · ดำ · ทอง · ขาว (เข้ากับโลโก้ใหม่)',
    swatches: ['#F472B6', '#09070B', '#FBBF24', '#FFFFFF']
  }
];

export function applyTheme(themeId) {
  const valid = THEME_PRESETS.some((t) => t.id === themeId) ? themeId : 'obsidian-gold';
  document.documentElement.setAttribute('data-theme', valid);
}

