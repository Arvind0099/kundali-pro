// Chart context helpers shared by yoga/dosha analysis
import { SIGNS, ASPECTS, PLANET_IDS, PLANETS } from './constants.js';
import { norm } from './astro.js';

export function buildContext(P, lagnaSign) {
  const signs = Object.fromEntries(PLANET_IDS.map((p) => [p, P[p].sign]));
  const houseFromSign = (sign, ref) => ((sign - ref + 12) % 12) + 1;
  const C = {
    P, lagnaSign, signs,
    moonSign: signs.Mo,
    waxing: norm(P.Mo.lon - P.Su.lon) < 180,
    house: (p) => houseFromSign(signs[p], lagnaSign),
    houseFrom: (p, refSign) => houseFromSign(signs[p], refSign),
    signOfHouse: (h) => (lagnaSign + h - 1) % 12,
    lordOf: (h) => SIGNS[(lagnaSign + h - 1) % 12].lord,
    housesRuled: (p) => [...Array(12).keys()].map((i) => i + 1).filter((h) => SIGNS[(lagnaSign + h - 1) % 12].lord === p),
    inSign: (sign, exclude = []) => PLANET_IDS.filter((p) => signs[p] === sign && !exclude.includes(p)),
    occupants: (h, exclude = []) => PLANET_IDS.filter((p) => houseFromSign(signs[p], lagnaSign) === h && !exclude.includes(p)),
    aspectsSign: (p, sign) => ASPECTS[p].some((n) => (signs[p] + n - 1) % 12 === sign),
    conj: (a, b) => signs[a] === signs[b],
  };
  C.aspects = (a, b) => C.aspectsSign(a, signs[b]);
  C.mutualAspect = (a, b) => C.aspects(a, b) && C.aspects(b, a);
  C.exchange = (a, b) => a !== b && SIGNS[signs[a]].lord === b && SIGNS[signs[b]].lord === a;
  C.relation = (a, b) => {
    if (a === b) return 'same planet';
    if (C.conj(a, b)) return 'conjunction';
    if (C.exchange(a, b)) return 'exchange (Parivartana)';
    if (C.mutualAspect(a, b)) return 'mutual aspect';
    return null;
  };
  C.isBenefic = (p) => ['Ju', 'Ve'].includes(p) || (p === 'Me' && !C.inSign(signs.Me).some((q) => ['Su', 'Ma', 'Sa', 'Ra', 'Ke'].includes(q))) || (p === 'Mo' && C.waxing);
  C.isMalefic = (p) => !C.isBenefic(p);
  C.isKendra = (h) => [1, 4, 7, 10].includes(h);
  C.isTrikona = (h) => [1, 5, 9].includes(h);
  C.isDusthana = (h) => [6, 8, 12].includes(h);
  C.strongDignity = (p) => ['exalted', 'own', 'moolatrikona'].includes(P[p].dignity.key);
  C.weak = (p) => P[p].dignity.key === 'debilitated' || P[p].combust || C.isDusthana(C.house(p));
  C.name = (p) => PLANETS[p].en;
  C.aspectingHouse = (h) => PLANET_IDS.filter((p) => C.aspectsSign(p, C.signOfHouse(h)));
  return C;
}
