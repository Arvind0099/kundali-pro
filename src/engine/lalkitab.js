// Lal Kitab: house-based kundali (Aries fixed in house 1), pakka ghar, karmic debts (rin) and traditional upay
import { PLANETS, PLANET_IDS } from './constants.js';

const nm = (p) => PLANETS[p].en;
export const PAKKA_GHAR = { Su: [1], Mo: [4], Ma: [3, 8], Me: [7], Ju: [2], Ve: [7], Sa: [8], Ra: [12], Ke: [6] };

// "enemies of a planet sitting in that planet's houses" — the classical Lal Kitab list of nine debts
const RIN = [
  { key: 'pitri', name: 'Pitri Rin (ancestral debt)', hi: 'पितृ ऋण', planets: ['Ve', 'Me', 'Ra'], houses: [2, 5, 9, 12], effect: 'obstacles in progress, family disputes, problems despite effort', upay: 'Collect equal money from every family member and donate it on one day (or feed the needy); water a Peepal tree; respect elders.' },
  { key: 'swa', name: 'Swa Rin (self debt)', hi: 'स्व ऋण', planets: ['Ve', 'Sa', 'Ra', 'Ke'], houses: [5], effect: 'unexplained setbacks, legal or government troubles', upay: 'Perform a havan/yagya with contributions from all family members.' },
  { key: 'matri', name: 'Matri Rin (debt to mother)', hi: 'मातृ ऋण', planets: ['Ke'], houses: [4], effect: 'loss of peace, money spent on illness, issues with mother', upay: 'Take silver from all family members and float it in running water on one day; serve your mother.' },
  { key: 'stri', name: 'Stri Rin (debt to women/wife)', hi: 'स्त्री ऋण', planets: ['Su', 'Mo', 'Ra'], houses: [2, 7], effect: 'unhappiness in married life, sudden losses', upay: 'Feed 100 cows on one day with money collected from the family; respect women.' },
  { key: 'bhai', name: 'Bhai-Bandhu Rin (debt to relatives)', hi: 'भाई-बंधु ऋण', planets: ['Me', 'Ke'], houses: [1, 8], effect: 'loss through relatives and friends, lack of support', upay: 'Collect money from relatives and donate medicines or help someone\'s treatment on one day.' },
  { key: 'behen', name: 'Behen-Beti Rin (debt to sister/daughter)', hi: 'बहन-बेटी ऋण', planets: ['Mo'], houses: [3, 6], effect: 'financial setbacks, sadness around daughters/sisters', upay: 'Distribute sweets/yellow items to young girls; give gifts to sisters and daughters.' },
  { key: 'nirdayi', name: 'Nirdayi (Zalimana) Rin (debt of cruelty)', hi: 'निर्दयी ऋण', planets: ['Su', 'Mo', 'Ma'], houses: [10, 11], effect: 'disputes over property, loss of home peace', upay: 'Feed 100 labourers/workers on one day with family contributions.' },
  { key: 'ajanma', name: 'Ajanma Rin (debt of the unborn)', hi: 'अजन्मा ऋण', planets: ['Su', 'Ve', 'Ma'], houses: [12], effect: 'sudden obstacles, imprisonment-like confinements, failure at the last moment', upay: 'Collect one coconut from each family member and float them in a river on one day.' },
  { key: 'daivi', name: 'Daivi Rin (divine debt)', hi: 'दैवी ऋण', planets: ['Mo', 'Ma'], houses: [6], effect: 'obstacles from nowhere, problems with children\'s progress', upay: 'Feed 100 dogs on one day with family contributions; help widows.' },
];

const UPAY = {
  Su: ['Offer water to the rising Sun', 'Avoid accepting free gifts', 'Respect your father; donate wheat or jaggery on Sundays'],
  Mo: ['Keep a silver item with you', 'Serve your mother and take her blessings', 'Do not drink milk at night (Lal Kitab tradition); offer milk to Shiva'],
  Ma: ['Distribute sweets (batashe) at a Hanuman temple on Tuesdays', 'Keep good relations with brothers', 'Avoid anger and harsh speech'],
  Me: ['Feed green grass to cows', 'Keep relations good with sisters/aunts', 'Avoid wearing green if Mercury is weak'],
  Ju: ['Apply saffron/turmeric tilak', 'Respect teachers and elders', 'Donate chana dal on Thursdays'],
  Ve: ['Donate to cows; feed them on Fridays', 'Keep yourself and home clean and fragrant', 'Respect your spouse'],
  Sa: ['Feed crows and serve labourers', 'Avoid alcohol and non-vegetarian food', 'Offer mustard oil on Saturdays'],
  Ra: ['Keep a solid silver square with you', 'Float coconut in running water', 'Avoid blue clothes if Rahu is troubling'],
  Ke: ['Feed and care for dogs', 'Donate a black-and-white blanket', 'Wear a gold ornament in the ear (traditional Lal Kitab remedy)'],
};

export function lalKitab(k) {
  const house = (p) => k.planets[p].house;
  const chart = Array.from({ length: 12 }, (_, i) => PLANET_IDS.filter((p) => house(p) === i + 1));
  const pakka = PLANET_IDS.filter((p) => PAKKA_GHAR[p].includes(house(p)));
  const rins = RIN.map((r) => {
    const found = r.planets.filter((p) => r.houses.includes(house(p)));
    return { ...r, present: found.length > 0, by: found.map((p) => `${nm(p)} in house ${house(p)}`) };
  });
  const weak = PLANET_IDS.filter((p) => k.planets[p].dignity.key === 'debilitated' || k.planets[p].combust || (k.shadbala[p] && k.shadbala[p].ratio < 1) || [6, 8, 12].includes(house(p)));
  return {
    chart, pakka: pakka.map((p) => ({ planet: p, house: house(p) })),
    rins, present: rins.filter((r) => r.present).length,
    upay: weak.map((p) => ({ planet: p, house: house(p), items: UPAY[p] })),
  };
}
