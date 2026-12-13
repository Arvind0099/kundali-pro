// Shodashavarga (16 divisional charts) per Brihat Parashara Hora Shastra
const movable = (s) => s % 3 === 0;
const fixed = (s) => s % 3 === 1;
const odd = (s) => s % 2 === 0; // index 0 = Aries = odd sign
const element = (s) => s % 4; // 0 fire,1 earth,2 air,3 water

export function vargaSign(lon, d) {
  const s = Math.floor(lon / 30) % 12;
  const deg = lon - Math.floor(lon / 30) * 30;
  const part = (n) => Math.min(Math.floor(deg / (30 / n)), n - 1);
  switch (d) {
    case 1: return s;
    case 2: { const h = deg < 15 ? 0 : 1; return odd(s) ? (h === 0 ? 4 : 3) : (h === 0 ? 3 : 4); }
    case 3: return (s + 4 * part(3)) % 12;
    case 4: return (s + 3 * part(4)) % 12;
    case 7: return (s + (odd(s) ? 0 : 6) + part(7)) % 12;
    case 9: return Math.floor(lon / (10 / 3)) % 12;
    case 10: return (s + (odd(s) ? 0 : 8) + part(10)) % 12;
    case 12: return (s + part(12)) % 12;
    case 16: return ((movable(s) ? 0 : fixed(s) ? 4 : 8) + part(16)) % 12;
    case 20: return ((movable(s) ? 0 : fixed(s) ? 8 : 4) + part(20)) % 12;
    case 24: return ((odd(s) ? 4 : 3) + part(24)) % 12;
    case 27: return ([0, 3, 6, 9][element(s)] + part(27)) % 12;
    case 30: {
      if (odd(s)) { if (deg < 5) return 0; if (deg < 10) return 10; if (deg < 18) return 8; if (deg < 25) return 2; return 6; }
      if (deg < 5) return 1; if (deg < 12) return 5; if (deg < 20) return 11; if (deg < 25) return 9; return 7;
    }
    case 40: return ((odd(s) ? 0 : 6) + part(40)) % 12;
    case 45: return ((movable(s) ? 0 : fixed(s) ? 4 : 8) + part(45)) % 12;
    case 60: return (s + part(60)) % 12;
    default: return s;
  }
}

/** Degree within the varga sign (continuous projection), useful for D9/D10 details */
export function vargaDegree(lon, d) {
  const deg = lon % 30;
  const span = 30 / d;
  return ((deg % span) / span) * 30;
}

export const SHASHTIAMSHA_DEITIES = ['Ghora', 'Rakshasa', 'Deva', 'Kubera', 'Yaksha', 'Kinnara', 'Bhrashta', 'Kulaghna', 'Garala', 'Vahni', 'Maya', 'Purishaka', 'Apampati', 'Marut', 'Kaala', 'Sarpa', 'Amrita', 'Indu', 'Mridu', 'Komala', 'Heramba', 'Brahma', 'Vishnu', 'Maheshwara', 'Deva', 'Ardra', 'Kalinasha', 'Kshitishwara', 'Kamalakara', 'Gulika', 'Mrityu', 'Kaala', 'Davagni', 'Ghora', 'Yama', 'Kantaka', 'Sudha', 'Amrita', 'Poornachandra', 'Vishadagdha', 'Kulanasha', 'Vamshakshaya', 'Utpata', 'Kaala', 'Saumya', 'Komala', 'Sheetala', 'Karaladamshtra', 'Chandramukhi', 'Praveena', 'Kalagni', 'Dandayudha', 'Nirmala', 'Saumya', 'Kroora', 'Atisheetala', 'Amrita', 'Payodhi', 'Bhramana', 'Chandrarekha'];
export const SHASHTIAMSHA_BENEFIC = new Set([2, 3, 4, 5, 16, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 36, 37, 38, 44, 45, 46, 48, 49, 52, 53, 55, 56, 57, 59]);

export function d60Deity(lon) {
  const s = Math.floor(lon / 30);
  let idx = Math.floor((lon % 30) * 2);
  if (s % 2 === 1) idx = 59 - idx; // even signs reverse
  return { name: SHASHTIAMSHA_DEITIES[idx], benefic: SHASHTIAMSHA_BENEFIC.has(idx) };
}
