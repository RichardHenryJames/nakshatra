import { ChevronDown, FileDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { houseFrom, type Kundli as KundliData, type PlanetInfo } from '../astro/chart';
import { PLANETS } from '../astro/constants';
import { currentDasha, vimshottari } from '../astro/dasha';
import { NAME_SYLLABLES } from '../astro/naming';
import { saturnStatus } from '../astro/transits';
import { zonedDate, zonedToUtc } from '../astro/time';
import { findYogas, hasKaalSarp, manglik } from '../astro/yogas';
import type { ChartPlanet } from '../components/chartLayout';
import { KundliChart } from '../components/KundliChart';
import { Page } from '../components/Page';
import { PlanetArt } from '../components/Art';
import { Segmented } from '../components/Segmented';
import { useToast } from '../components/Toast';
import { formatClock, formatDate, formatDegree, formatMonth, placeName } from '../i18n/format';
import type { Profile } from '../state/model';
import { kundliOf, useI18n, useStore } from '../state/store';
import { useNow } from '../state/useNow';

type Tab = 'chart' | 'planets' | 'dasha' | 'insights';

function ChartTab({ kundli }: { kundli: KundliData }) {
  const { data, dispatch } = useStore();
  const { t, names, lang } = useI18n();
  const [division, setDivision] = useState<'d1' | 'd9'>('d1');
  const style = data.settings.chartStyle;

  const signOf = (p: PlanetInfo) => (division === 'd1' ? p.sign : p.navamsaSign);
  const firstSign = division === 'd1' ? kundli.houseSign
    : kundli.useMoonChart ? kundli.planets.moon.navamsaSign : kundli.ascendant.navamsaSign;
  const planetsBySign: ChartPlanet[][] = Array.from({ length: 12 }, () => []);
  for (const planet of PLANETS) {
    const info = kundli.planets[planet];
    planetsBySign[signOf(info)].push({ label: names.planetShort[planet], retrograde: info.retrograde && planet !== 'rahu' && planet !== 'ketu' });
  }
  const description = Array.from({ length: 12 }, (_, i) => {
    const sign = (firstSign + i) % 12;
    const planets = PLANETS.filter((p) => signOf(kundli.planets[p]) === sign).map((p) => names.planets[p]);
    return `${t.kundli.house(i + 1)} ${names.signs[sign]}: ${planets.join(', ') || t.kundli.empty}`;
  }).join('; ');

  return (
    <div className="grid">
      <section className="card">
        <Segmented label={t.settings.chartStyle} hideLabel value={style}
          onChange={(chartStyle) => dispatch({ type: 'settings', patch: { chartStyle } })}
          options={[{ value: 'north', label: t.kundli.north }, { value: 'south', label: t.kundli.south }]} />
        <Segmented label={t.kundli.title} hideLabel value={division} onChange={setDivision}
          options={[{ value: 'd1', label: t.kundli.d1 }, { value: 'd9', label: t.kundli.d9 }]} />
        <KundliChart firstSign={firstSign} planetsBySign={planetsBySign} style={style} ascLabel={t.kundli.asc}
          title={division === 'd1' ? t.kundli.d1 : t.kundli.d9} description={description} />
      </section>
      <section className="card">
        <h2>{t.kundli.chartLabel}</h2>
        <dl className="facts">
          {!kundli.useMoonChart && (
            <div><dt>{t.kundli.lagna}</dt><dd>{names.signs[kundli.ascendant.sign]} {formatDegree(kundli.ascendant.degree)}</dd></div>
          )}
          <div><dt>{t.kundli.moonSign}</dt><dd>{names.signs[kundli.planets.moon.sign]}</dd></div>
          <div>
            <dt>{t.kundli.nakshatra}</dt>
            <dd>{names.nakshatras[kundli.planets.moon.nakshatra]}, {t.kundli.pada} {kundli.planets.moon.pada}</dd>
          </div>
          <div>
            <dt>{t.kundli.nameLetters}</dt>
            <dd>{NAME_SYLLABLES[kundli.planets.moon.nakshatra][lang][kundli.planets.moon.pada - 1]}</dd>
          </div>
          <div><dt>{t.kundli.ayanamsa}</dt><dd>{formatDegree(kundli.ayanamsa)}</dd></div>
        </dl>
      </section>
    </div>
  );
}

function PlanetsTab({ kundli }: { kundli: KundliData }) {
  const { t, names } = useI18n();
  return (
    <section className="card table-card">
      <table className="planets">
        <thead>
          <tr>
            <th scope="col">{t.kundli.table.planet}</th>
            <th scope="col">{t.kundli.table.sign}</th>
            <th scope="col">{t.kundli.table.nakshatra}</th>
            <th scope="col">{t.kundli.table.house}</th>
          </tr>
        </thead>
        <tbody>
          {!kundli.useMoonChart && (
            <tr>
              <th scope="row">{t.kundli.lagna}</th>
              <td>{names.signs[kundli.ascendant.sign]}<small>{formatDegree(kundli.ascendant.degree)}</small></td>
              <td>{names.nakshatras[kundli.ascendant.nakshatra]}<small>{t.kundli.pada} {kundli.ascendant.pada}</small></td>
              <td>1</td>
            </tr>
          )}
          {PLANETS.map((planet) => {
            const p = kundli.planets[planet];
            return (
              <tr key={planet}>
                <th scope="row">
                  <span className="planet-cell">
                    <PlanetArt planet={planet} />
                    <span>
                      {names.planets[planet]}
                      <small>
                        {names.dignity[p.dignity]}
                        {p.retrograde && planet !== 'rahu' && planet !== 'ketu' ? ` · ${t.kundli.retrograde}` : ''}
                        {p.combust ? ` · ${t.kundli.combust}` : ''}
                      </small>
                    </span>
                  </span>
                </th>
                <td>{names.signs[p.sign]}<small>{formatDegree(p.degree)}</small></td>
                <td>{names.nakshatras[p.nakshatra]}<small>{t.kundli.pada} {p.pada}</small></td>
                <td>{p.house}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function DashaTab({ kundli, tz }: { kundli: KundliData; tz: string }) {
  const { t, names, content, lang } = useI18n();
  const dashas = useMemo(() => vimshottari(kundli.planets.moon.longitude, kundli.utc), [kundli]);
  const current = currentDasha(dashas, useNow());
  const range = (start: number, end: number) => `${formatDate(start, lang, tz)} – ${formatDate(end, lang, tz)}`;

  return (
    <section className="card">
      {kundli.useMoonChart && <p className="notice">{t.kundli.dashaUnknown}</p>}
      <ul className="dasha-list">
        {dashas.map((maha) => {
          const isCurrent = current?.maha.start === maha.start;
          return (
            <li key={maha.start} className={isCurrent ? 'current' : ''}>
              <details open={isCurrent}>
                <summary>
                  <ChevronDown aria-hidden />
                  <PlanetArt planet={maha.lord} />
                  <span className="grow">
                    <strong>{names.planets[maha.lord]}</strong>
                    {isCurrent && <span className="badge">{t.kundli.current}</span>}
                    <small>{range(maha.start, maha.end)}</small>
                  </span>
                </summary>
                <p className="muted">{content.dashaTheme[maha.lord]}</p>
                <ul aria-label={t.kundli.age}>
                  {maha.antardashas.map((antar) => {
                    const now = isCurrent && current?.antar.start === antar.start;
                    return (
                      <li key={antar.start} className={now ? 'current' : ''}>
                        <span>{names.planets[maha.lord]} – {names.planets[antar.lord]}{now && <span className="badge">{t.kundli.current}</span>}</span>
                        <small>{range(antar.start, antar.end)}</small>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function InsightsTab({ kundli, tz }: { kundli: KundliData; tz: string }) {
  const { t, names, content, lang } = useI18n();
  const moon = kundli.planets.moon;
  const yogas = findYogas(kundli);
  const mangal = manglik(kundli);
  const today = zonedDate(useNow(), tz);
  const saturn = useMemo(() => saturnStatus(moon.sign, zonedToUtc(today, '12:00', tz)), [moon.sign, today, tz]);
  const mars = kundli.planets.mars.sign;

  return (
    <div className="grid">
      {!kundli.useMoonChart && (
        <section className="card">
          <h2>{t.kundli.personality}</h2>
          <p className="big">{names.signs[kundli.ascendant.sign]}</p>
          <p>{content.lagna[kundli.ascendant.sign]}</p>
        </section>
      )}
      <section className="card">
        <h2>{t.kundli.emotions}</h2>
        <p className="big">{names.signs[moon.sign]}</p>
        <p>{content.moonSign[moon.sign]}</p>
      </section>
      <section className="card">
        <h2>{t.kundli.star}</h2>
        <p className="big">{names.nakshatras[moon.nakshatra]} · {t.kundli.pada} {moon.pada}</p>
        <p>{content.nakshatra[moon.nakshatra]}</p>
      </section>
      <section className="card">
        <h2>{t.kundli.yogas}</h2>
        {yogas.length === 0 && <p className="muted">{t.kundli.noYogas}</p>}
        <ul className="bullets">
          {yogas.map((y) => <li key={y}><strong>{content.yogas[y].name}</strong>: {content.yogas[y].text}</li>)}
        </ul>
      </section>
      <section className="card span-2">
        <h2>{t.kundli.doshas}</h2>
        <h3>{t.kundli.manglik}</h3>
        <p>{content.manglik[mangal.level]}</p>
        {mangal.cancellations.length > 0 && (
          <ul className="bullets">{mangal.cancellations.map((c) => <li key={c}>{content.manglik.cancellations[c]}</li>)}</ul>
        )}
        {mangal.level !== 'none' && (
          <p className="muted small">
            {names.planets.mars}: {!kundli.useMoonChart && `${t.kundli.lagna} → ${t.kundli.house(houseFrom(mars, kundli.ascendant.sign))}, `}
            {names.planets.moon} → {t.kundli.house(houseFrom(mars, moon.sign))}
          </p>
        )}
        <h3>{t.kundli.kaalSarp}</h3>
        <p>{hasKaalSarp(kundli) ? content.kaalSarp.yes : content.kaalSarp.no}</p>
        <h3>{t.kundli.sadeSati}</h3>
        <p>{content.saturn[saturn.phase ?? 'none']}</p>
        {saturn.sadeSati && (
          <p className="muted small">
            {formatMonth(saturn.sadeSati.start, lang, tz)} – {formatMonth(saturn.sadeSati.end, lang, tz)}
          </p>
        )}
      </section>
    </div>
  );
}

export function Kundli({ profile }: { profile: Profile }) {
  const i18n = useI18n();
  const { t, lang } = i18n;
  const { data } = useStore();
  const toast = useToast();
  const [making, setMaking] = useState(false);
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab: Tab = requested === 'planets' || requested === 'dasha' || requested === 'insights' ? requested : 'chart';
  const kundli = kundliOf(profile);
  const born = [
    formatDate(kundli.utc, lang, profile.place.tz), profile.timeAccuracy !== 'unknown' && formatClock(profile.time, lang),
    placeName(profile.place, lang),
  ].filter(Boolean).join(' · ');

  const downloadPdf = async () => {
    setMaking(true);
    try {
      const [{ kundliReport }, { renderKundliPdf }, { shareFile }] = await Promise.all([
        import('./kundliReport'), import('../platform/kundliPdf'), import('../platform/shareCard'),
      ]);
      const report = kundliReport(profile, kundli, data.settings.chartStyle, i18n, Date.now());
      const outcome = await shareFile(await renderKundliPdf(report), report.file, report.title, report.message);
      if (outcome === 'saved') toast(t.kundli.pdfSaved);
      else if (outcome === 'failed') toast(t.kundli.pdfFailed);
    } catch {
      toast(t.kundli.pdfFailed);
    } finally {
      setMaking(false);
    }
  };

  return (
    <Page title={t.kundli.title} subtitle={`${profile.name} · ${born}`}
      action={(
        <button type="button" className="btn btn-ghost" onClick={downloadPdf} disabled={making} aria-label={t.kundli.pdfLabel}>
          {making ? <span className="loader" aria-hidden /> : <FileDown aria-hidden />}{t.kundli.pdf}
        </button>
      )}>
      {kundli.useMoonChart && <p className="notice">{t.kundli.unknownNotice}</p>}
      {kundli.timeAccuracy === 'approx' && <p className="notice">{t.kundli.approxNotice}</p>}
      {(kundli.moonSignUncertain || kundli.moonNakshatraUncertain) && <p className="notice">{t.kundli.moonUncertain}</p>}
      <Segmented label={t.kundli.title} hideLabel value={tab}
        onChange={(next) => setParams({ tab: next }, { replace: true })}
        options={(['chart', 'planets', 'dasha', 'insights'] as const).map((value) => ({ value, label: t.kundli.tabs[value] }))} />
      {tab === 'chart' && <ChartTab kundli={kundli} />}
      {tab === 'planets' && <PlanetsTab kundli={kundli} />}
      {tab === 'dasha' && <DashaTab kundli={kundli} tz={profile.place.tz} />}
      {tab === 'insights' && <InsightsTab kundli={kundli} tz={profile.place.tz} />}
    </Page>
  );
}
