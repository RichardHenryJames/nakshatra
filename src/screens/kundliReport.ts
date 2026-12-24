/** Gathers what the kundli screen shows into the pages of the PDF. */
import type { Kundli } from '../astro/chart';
import { PLANETS, type Planet } from '../astro/constants';
import { currentDasha, vimshottari } from '../astro/dasha';
import { NAME_SYLLABLES } from '../astro/naming';
import { saturnStatus } from '../astro/transits';
import { findYogas, hasKaalSarp, manglik } from '../astro/yogas';
import { formatClock, formatDate, formatDegree, formatMonth, placeName } from '../i18n/format';
import type { KundliReport, ReportBlock, ReportChart } from '../platform/kundliPdf';
import { shareOrigin } from '../platform/native';
import type { Profile } from '../state/model';
import type { useI18n } from '../state/store';

export function kundliReport(
  profile: Profile, kundli: Kundli, chartStyle: 'north' | 'south', { t, names, content, lang }: ReturnType<typeof useI18n>, now: number,
): KundliReport {
  const tz = profile.place.tz;
  const date = (utc: number) => formatDate(utc, lang, tz);
  const moon = kundli.planets.moon;
  const lagna = kundli.useMoonChart ? null : kundli.ascendant;
  const sentence = lang === 'hi' ? '।' : '.';
  const retrograde = (planet: Planet) => kundli.planets[planet].retrograde && planet !== 'rahu' && planet !== 'ketu';

  const chart = (title: string, firstSign: number, signOf: (p: Planet) => number): ReportChart => {
    const planetsBySign: ReportChart['planetsBySign'] = Array.from({ length: 12 }, () => []);
    for (const planet of PLANETS) planetsBySign[signOf(planet)].push({ label: names.planetShort[planet], retrograde: retrograde(planet) });
    return { title, firstSign, planetsBySign };
  };

  const dashas = vimshottari(moon.longitude, kundli.utc);
  const current = currentDasha(dashas, now);
  const saturn = saturnStatus(moon.sign, now);
  const mangal = manglik(kundli);
  const yogas = findYogas(kundli);

  const blocks: ReportBlock[] = [
    ...(kundli.useMoonChart ? [{ text: t.kundli.unknownNotice, muted: true }] : []),
    ...(kundli.timeAccuracy === 'approx' ? [{ text: t.kundli.approxNotice, muted: true }] : []),
    {
      facts: [
        ...(lagna ? [[t.kundli.lagna, `${names.signs[lagna.sign]} ${formatDegree(lagna.degree)}`] as [string, string]] : []),
        [t.kundli.moonSign, names.signs[moon.sign]],
        [t.kundli.nakshatra, `${names.nakshatras[moon.nakshatra]}, ${t.kundli.pada} ${moon.pada}`],
        [t.kundli.nameLetters, NAME_SYLLABLES[moon.nakshatra][lang][moon.pada - 1]],
        [t.kundli.ayanamsa, formatDegree(kundli.ayanamsa)],
      ],
    },
    {
      style: chartStyle,
      ascLabel: t.kundli.asc,
      charts: [
        chart(t.kundli.d1, kundli.houseSign, (p) => kundli.planets[p].sign),
        chart(t.kundli.d9, lagna ? lagna.navamsaSign : moon.navamsaSign, (p) => kundli.planets[p].navamsaSign),
      ],
    },
    {
      head: [t.kundli.table.planet, t.kundli.table.sign, t.kundli.table.degree, t.kundli.table.nakshatra, t.kundli.table.house],
      widths: [2.4, 2, 1.3, 2.8, 0.9],
      rows: [
        ...(lagna ? [[t.kundli.lagna, names.signs[lagna.sign], formatDegree(lagna.degree),
          `${names.nakshatras[lagna.nakshatra]} · ${lagna.pada}`, '1']] : []),
        ...PLANETS.map((planet) => {
          const p = kundli.planets[planet];
          const notes = [retrograde(planet) && t.kundli.retrograde, p.combust && t.kundli.combust].filter(Boolean).join(', ');
          return [notes ? `${names.planets[planet]} (${notes})` : names.planets[planet], names.signs[p.sign], formatDegree(p.degree),
            `${names.nakshatras[p.nakshatra]} · ${p.pada}`, String(p.house)];
        }),
      ],
    },
    { heading: t.kundli.tabs.dasha },
    ...(kundli.useMoonChart ? [{ text: t.kundli.dashaUnknown, muted: true }] : []),
    {
      head: [t.kundli.mahadasha, t.kundli.from, t.kundli.to],
      widths: [2, 1.5, 1.5],
      rows: dashas.map((d) => [names.planets[d.lord], date(d.start), date(d.end)]),
      highlight: dashas.findIndex((d) => d.start === current?.maha.start),
    },
  ];
  if (current) {
    blocks.push({ heading: t.kundli.antar(names.planets[current.maha.lord]) }, {
      head: [t.kundli.age, t.kundli.from, t.kundli.to],
      widths: [2, 1.5, 1.5],
      rows: current.maha.antardashas.map((a) => [`${names.planets[current.maha.lord]} – ${names.planets[a.lord]}`, date(a.start), date(a.end)]),
      highlight: current.maha.antardashas.findIndex((a) => a.start === current.antar.start),
    });
  }
  blocks.push(
    { heading: t.kundli.doshas },
    { text: `${t.kundli.manglik}: ${content.manglik[mangal.level]}` },
    ...mangal.cancellations.map((c) => ({ text: `• ${content.manglik.cancellations[c]}`, muted: true })),
    { text: `${t.kundli.kaalSarp}: ${hasKaalSarp(kundli) ? content.kaalSarp.yes : content.kaalSarp.no}` },
    { text: `${t.kundli.sadeSati}: ${content.saturn[saturn.phase ?? 'none']}` },
    ...(saturn.sadeSati ? [{ text: `${formatMonth(saturn.sadeSati.start, lang, tz)} – ${formatMonth(saturn.sadeSati.end, lang, tz)}`, muted: true }] : []),
    { heading: t.kundli.yogas },
    ...(yogas.length ? yogas.map((y) => ({ text: `${content.yogas[y].name}: ${content.yogas[y].text}` })) : [{ text: t.kundli.noYogas }]),
    ...(lagna ? [{ heading: t.kundli.personality }, { text: `${names.signs[lagna.sign]}${sentence} ${content.lagna[lagna.sign]}` }] : []),
    { heading: t.kundli.star },
    { text: `${names.nakshatras[moon.nakshatra]}${sentence} ${content.nakshatra[moon.nakshatra]}` },
  );

  const where = [placeName(profile.place, lang), profile.place.region].filter(Boolean).join(', ');
  const coordinates = `${Math.abs(profile.place.lat).toFixed(2)}°${profile.place.lat >= 0 ? 'N' : 'S'} ${Math.abs(profile.place.lon).toFixed(2)}°${profile.place.lon >= 0 ? 'E' : 'W'}`;
  const host = new URL(shareOrigin()).host;
  const safeName = profile.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

  return {
    file: `nakshatra-kundli${safeName ? `-${safeName}` : ''}.pdf`,
    brand: t.appName,
    title: t.kundli.pdfTitle,
    name: profile.name,
    born: [date(kundli.utc), kundli.useMoonChart ? t.kundli.timeUnknown : formatClock(profile.time, lang), where, coordinates].join(' · '),
    blocks,
    // The address is printed once the site has its own short domain.
    footer: /localhost|azurestaticapps\.net/.test(host) ? t.kundli.pdfFooter : `${t.kundli.pdfFooter} ${host}`,
    message: `${t.kundli.pdfMessage(profile.name)}\n${shareOrigin()}/`,
  };
}
