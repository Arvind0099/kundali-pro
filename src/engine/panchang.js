// Panchang (five limbs) + Hindu calendar details at the moment of birth
import { norm, diff, sep, DAY, siderealLon, solarDay, riseSet, observer, moonPhaseSearch, solveMoment } from './astro.js';
import { NAKSHATRAS, NAK_LEN, TITHIS, TITHIS_HI, TITHI_LORDS, YOGAS_27, YOGAS_27_HI, INAUSPICIOUS_YOGAS, KARANAS_MOVABLE, KARANAS_HI, VARAS, MASAS, MASAS_HI, RITUS, CHALDEAN, SIGNS } from './constants.js';

export function karanaName(k) {
  if (k === 0) return 'Kimstughna';
  if (k >= 57) return ['Shakuni', 'Chatushpada', 'Naga'][k - 57];
  return KARANAS_MOVABLE[(k - 1) % 7];
}

const iso = (d) => (d ? d.getTime() : null);

export function computePanchang({ date, lat, lon, tz, sunLon, moonLon, ayanKind }) {
  const elong = norm(moonLon - sunLon);
  // ---- Tithi
  const ti = Math.floor(elong / 12);
  const paksha = ti < 15 ? 'Shukla' : 'Krishna';
  const tName = ti === 29 ? 'Amavasya' : TITHIS[ti % 15];
  const tNameHi = ti === 29 ? 'अमावस्या' : TITHIS_HI[ti % 15];
  const tEnd = moonPhaseSearch(((ti + 1) * 12) % 360, date, 3);
  const tStart = moonPhaseSearch(ti * 12, new Date(date.getTime() - 2 * DAY), 2.2);
  // ---- Nakshatra
  const moonFn = (d) => siderealLon('Mo', d, ayanKind);
  const ni = Math.floor(moonLon / NAK_LEN);
  const pada = Math.floor((moonLon % NAK_LEN) / (NAK_LEN / 4)) + 1;
  const nEnd = solveMoment(moonFn, ((ni + 1) * NAK_LEN) % 360, new Date(date.getTime() + ((ni + 1) * NAK_LEN - moonLon) / 13.2 * DAY), 13.2);
  const nStart = solveMoment(moonFn, ni * NAK_LEN, new Date(date.getTime() - (moonLon - ni * NAK_LEN) / 13.2 * DAY), 13.2);
  // ---- Yoga
  const sumFn = (d) => norm(siderealLon('Mo', d, ayanKind) + siderealLon('Su', d, ayanKind));
  const ysum = norm(sunLon + moonLon);
  const yi = Math.floor(ysum / NAK_LEN);
  const yEnd = solveMoment(sumFn, ((yi + 1) * NAK_LEN) % 360, new Date(date.getTime() + ((yi + 1) * NAK_LEN - ysum) / 14.2 * DAY), 14.2);
  // ---- Karana
  const ki = Math.floor(elong / 6);
  const kName = karanaName(ki);
  const kEnd = moonPhaseSearch(((ki + 1) * 6) % 360, date, 2);

  // ---- Local civil date
  const local = new Date(date.getTime() + tz * 3600000);
  const Y = local.getUTCFullYear(), M = local.getUTCMonth(), D = local.getUTCDate();
  const localMidnight = new Date(Date.UTC(Y, M, D) - tz * 3600000);
  const obs = observer(lat, lon);
  const sunrise = riseSet('Sun', obs, +1, localMidnight, 1);
  const sunset = riseSet('Sun', obs, -1, localMidnight, 1);
  const moonrise = riseSet('Moon', obs, +1, localMidnight, 1);
  const moonset = riseSet('Moon', obs, -1, localMidnight, 1);

  // ---- Vedic day (sunrise to sunrise)
  const sd = solarDay(date, lat, lon);
  let civilWd = new Date(Date.UTC(Y, M, D)).getUTCDay();
  let wd = civilWd;
  if (sd && sunrise && date < sunrise) wd = (civilWd + 6) % 7;
  const vara = VARAS[wd];

  // ---- Day/night portions: Rahu kaal etc. for the vedic day
  let kaal = null, hora = null, isDay = true, abhijit = null;
  if (sd) {
    const dayLen = sd.sunset - sd.sunrise;
    const nightLen = sd.nextSunrise - sd.sunset;
    isDay = date < sd.sunset;
    const seg = (n) => ({ start: sd.sunrise.getTime() + ((n - 1) * dayLen) / 8, end: sd.sunrise.getTime() + (n * dayLen) / 8 });
    const RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], GULI = [7, 6, 5, 4, 3, 2, 1];
    kaal = { rahu: seg(RAHU[wd]), yamaganda: seg(YAMA[wd]), gulika: seg(GULI[wd]) };
    const mid = sd.sunrise.getTime() + dayLen / 2;
    abhijit = { start: mid - dayLen / 30, end: mid + dayLen / 30 };
    let h;
    if (isDay) h = Math.floor((date - sd.sunrise) / (dayLen / 12));
    else h = 12 + Math.floor((date - sd.sunset) / (nightLen / 12));
    const startIdx = CHALDEAN.indexOf(vara.lord);
    hora = { index: h + 1, lord: CHALDEAN[(startIdx + h) % 7] };
  }

  // ---- Lunar month (Amanta), Adhik check
  let prevNM = moonPhaseSearch(0, new Date(date.getTime() - 31 * DAY), 31);
  if (prevNM && prevNM > date) prevNM = moonPhaseSearch(0, new Date(date.getTime() - 60 * DAY), 31);
  let nextNM = prevNM ? moonPhaseSearch(0, new Date(prevNM.getTime() + DAY), 31) : null;
  if (nextNM && nextNM < date) { prevNM = nextNM; nextNM = moonPhaseSearch(0, new Date(prevNM.getTime() + DAY), 31); }
  let masa = null;
  if (prevNM && nextNM) {
    const s1 = Math.floor(siderealLon('Su', prevNM, ayanKind) / 30);
    const s2 = Math.floor(siderealLon('Su', nextNM, ayanKind) / 30);
    const mi = (s1 + 1) % 12;
    const adhik = s1 === s2;
    const pm = paksha === 'Krishna' ? (mi + 1) % 12 : mi;
    masa = { amanta: MASAS[mi], amantaHi: MASAS_HI[mi], purnimanta: MASAS[pm], purnimantaHi: MASAS_HI[pm], index: mi, adhik };
  }
  const gMonth = M + 1;
  const vikram = masa ? (gMonth <= 4 && masa.index >= 8 ? Y + 56 : Y + 57) : Y + 57;
  const shaka = vikram - 135;
  const ritu = masa ? RITUS[Math.floor(masa.index / 2)] : null;
  const sunSign = Math.floor(sunLon / 30);
  const ayana = sunSign >= 9 || sunSign <= 2 ? 'Uttarayana' : 'Dakshinayana';

  const nk = NAKSHATRAS[ni];
  return {
    tithi: { index: ti + 1, name: tName, hi: tNameHi, paksha, lord: TITHI_LORDS[ti % 15], progress: (elong % 12) / 12, start: iso(tStart), end: iso(tEnd), elongation: elong },
    nakshatra: { index: ni + 1, name: nk.en, hi: nk.hi, pada, lord: nk.lord, deity: nk.deity, progress: (moonLon % NAK_LEN) / NAK_LEN, start: iso(nStart), end: iso(nEnd) },
    yoga: { index: yi + 1, name: YOGAS_27[yi], hi: YOGAS_27_HI[yi], auspicious: !INAUSPICIOUS_YOGAS.includes(yi), progress: (ysum % NAK_LEN) / NAK_LEN, end: iso(yEnd) },
    karana: { index: ki + 1, name: kName, hi: KARANAS_HI[kName], end: iso(kEnd), vishti: kName.startsWith('Vishti') },
    vara: { ...vara, index: wd, civil: VARAS[civilWd].en },
    sunrise: iso(sunrise), sunset: iso(sunset), moonrise: iso(moonrise), moonset: iso(moonset),
    vedicDay: sd ? { sunrise: iso(sd.sunrise), sunset: iso(sd.sunset), nextSunrise: iso(sd.nextSunrise) } : null,
    isDayBirth: isDay, kaal, abhijit, hora,
    masa, vikramSamvat: vikram, shakaSamvat: shaka, kaliYuga: shaka + 3179,
    ritu, ayana, sunSign: SIGNS[sunSign].sa, moonSign: SIGNS[Math.floor(moonLon / 30)].sa,
    moonPhase: { elongation: elong, illumination: (1 - Math.cos((elong * Math.PI) / 180)) / 2 },
    prevNewMoon: iso(prevNM), nextNewMoon: iso(nextNM),
  };
}

export { sep, diff };
