import { ArrowLeftRight, Plus, Send, Share2 } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { NAKSHATRA_SPAN } from '../astro/constants';
import { matchMoons, type Koota, type MoonProfile } from '../astro/match';
import { manglik, type Manglik } from '../astro/yogas';
import { BirthForm } from '../components/BirthForm';
import { Dialog } from '../components/Dialog';
import { Page } from '../components/Page';
import { ScoreRing } from '../components/ScoreRing';
import { Segmented } from '../components/Segmented';
import { useToast } from '../components/Toast';
import type { Names } from '../content/names';
import { inviteLink, readInvite, type Invite } from '../platform/invite';
import { shareOrigin, shareText } from '../platform/native';
import type { Profile } from '../state/model';
import { kundliOf, useActiveProfile, useI18n, useStore } from '../state/store';
import { newProfile } from '../state/profiles';

/** Stands for the person who sent an invite link; they have no saved profile here. */
const GUEST = 'invite';

interface Person {
  name: string;
  moon: MoonProfile;
  manglik: Manglik['level'];
  unknownTime: boolean;
}

function kootaValue(koota: Koota, value: string, names: Names): string {
  switch (koota.key) {
    case 'varna': return names.varna[value as keyof Names['varna']];
    case 'vashya': return names.vashya[value as keyof Names['vashya']];
    case 'tara': return names.nakshatras[Number(value)];
    case 'yoni': return names.yoni[value as keyof Names['yoni']];
    case 'maitri': return names.planets[value as keyof Names['planets']];
    case 'gana': return names.gana[value as keyof Names['gana']];
    case 'bhakoot': return names.signs[Number(value)];
    case 'nadi': return names.nadi[value as keyof Names['nadi']];
  }
}

const moonOf = (profile: Profile) => {
  const moon = kundliOf(profile).planets.moon;
  return { moonLongitude: moon.longitude, nakshatra: moon.nakshatra, sign: moon.sign };
};

const personOf = (profile: Profile): Person => ({
  name: profile.name,
  moon: moonOf(profile),
  manglik: manglik(kundliOf(profile)).level,
  unknownTime: profile.timeAccuracy === 'unknown',
});

const guestOf = ({ name, moonLongitude, manglik: level }: Invite): Person => ({
  name,
  moon: { moonLongitude, nakshatra: Math.floor(moonLongitude / NAKSHATRA_SPAN), sign: Math.floor(moonLongitude / 30) },
  manglik: level,
  unknownTime: false,
});

export function Match() {
  const [params] = useSearchParams();
  const code = params.get('invite');
  // Opening another invite starts the screen afresh.
  return <MatchScreen key={code ?? ''} invite={readInvite(code)} />;
}

function MatchScreen({ invite }: { invite: Invite | null }) {
  const { data, dispatch } = useStore();
  const { t, names, content } = useI18n();
  const toast = useToast();
  const active = useActiveProfile();
  const other = data.profiles.find((p) => p.id !== active?.id);
  const mine = active?.id ?? '';
  const [brideId, setBrideId] = useState(invite ? (invite.role === 'bride' ? GUEST : mine) : mine);
  const [groomId, setGroomId] = useState(invite ? (invite.role === 'groom' ? GUEST : mine) : other?.id ?? '');
  const [adding, setAdding] = useState<'bride' | 'groom' | null>(null);
  const [inviting, setInviting] = useState(false);
  const [myRole, setMyRole] = useState<'bride' | 'groom'>('bride');

  const person = (id: string): Person | undefined => {
    if (id === GUEST) return invite ? guestOf(invite) : undefined;
    const profile = data.profiles.find((p) => p.id === id);
    return profile && personOf(profile);
  };
  const bride = person(brideId);
  const groom = person(groomId);
  const ready = bride && groom && brideId !== groomId;

  const picker = (role: 'bride' | 'groom', value: string, onChange: (id: string) => void) => (
    <div className="field">
      <label htmlFor={`match-${role}`}>{t.match[role]} <small>{role === 'bride' ? t.match.brideHint : t.match.groomHint}</small></label>
      <select id={`match-${role}`} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t.match.choose}</option>
        {invite && <option value={GUEST}>{t.match.invitedBy(invite.name)}</option>}
        {data.profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <button type="button" className="link-btn" onClick={() => setAdding(role)}><Plus aria-hidden />{t.match.addPerson}</button>
    </div>
  );

  const result = ready ? matchMoons(bride.moon, groom.moon) : null;
  const manglikLevels = ready ? [bride.manglik, groom.manglik] : [];
  const manglikCount = manglikLevels.filter((level) => level === 'mild' || level === 'strong').length;
  const manglikText = manglikLevels.includes('unknown') ? t.match.manglikUnknown
    : manglikCount === 2 ? t.match.manglikBoth : manglikCount === 1 ? t.match.manglikOne : t.match.manglikNone;
  const verdict = result && content.verdicts[result.verdict];

  const share = async () => {
    if (!result || !ready || !verdict) return;
    const text = `${t.match.shareText(bride.name, groom.name, result.total, verdict.title)}\n${shareOrigin()}/kundli-matching/`;
    if (await shareText(t.appName, text) === 'copied') toast(t.common.copied);
  };

  const openInvite = () => {
    setMyRole(groomId === mine ? 'groom' : 'bride');
    setInviting(true);
  };

  const sendInvite = async () => {
    if (!active) return;
    const me = personOf(active);
    const link = inviteLink(shareOrigin(), {
      name: active.name, moonLongitude: me.moon.moonLongitude, manglik: me.manglik, role: myRole,
    });
    const outcome = await shareText(t.appName, `${t.match.inviteText(active.name.split(' ')[0])}\n${link}`);
    if (outcome === 'copied') toast(t.common.copied);
    if (outcome !== 'failed') setInviting(false);
  };

  return (
    <Page title={t.match.title} subtitle={t.match.subtitle}>
      <section className="card match-pick">
        {picker('bride', brideId, setBrideId)}
        <button type="button" className="icon-btn swap" aria-label={t.match.swap}
          onClick={() => { setBrideId(groomId); setGroomId(brideId); }}><ArrowLeftRight aria-hidden /></button>
        {picker('groom', groomId, setGroomId)}
      </section>

      <button type="button" className="btn btn-ghost btn-block" onClick={openInvite}><Send aria-hidden />{t.match.invite}</button>

      {!result && <p className="muted center">{t.match.pickTwo}</p>}

      {result && ready && verdict && (
        <div className="grid" aria-live="polite">
          <section className="card hero span-2">
            <ScoreRing value={result.total} max={36} label={t.match.score} />
            <div className="grow">
              <p className="eyebrow">{bride.name} · {groom.name}</p>
              <h2>{verdict.title}</h2>
              <p>{verdict.text}</p>
              {(bride.unknownTime || groom.unknownTime) && <p className="notice">{t.match.unknownTime}</p>}
              <button type="button" className="btn btn-ghost" onClick={share}><Share2 aria-hidden />{t.common.share}</button>
            </div>
          </section>

          <section className="card span-2">
            <h2>{t.match.kootas}</h2>
            <ul className="kootas">
              {result.kootas.map((koota) => (
                <li key={koota.key}>
                  <div className="area-head">
                    <span><strong>{content.kootas[koota.key].name}</strong> <small>{content.kootas[koota.key].meaning}</small></span>
                    <strong>{koota.score}/{koota.max}</strong>
                  </div>
                  <div className="meter" aria-hidden>
                    <span className={`fill ${koota.score === 0 ? 'low' : koota.score < koota.max / 2 ? 'mid' : 'good'}`}
                      style={{ width: `${(koota.score / koota.max) * 100}%` }} />
                  </div>
                  <p className="muted small">{kootaValue(koota, koota.bride, names)} · {kootaValue(koota, koota.groom, names)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2>{t.match.doshas}</h2>
            {!result.nadiDosha && !result.bhakootDosha && !result.ganaDosha
              ? <p>{t.match.noDoshas}</p>
              : (
                <ul className="bullets">
                  {result.nadiDosha && <li>{t.match.nadi}</li>}
                  {result.bhakootDosha && <li>{t.match.bhakoot}</li>}
                  {result.ganaDosha && <li>{t.match.gana}</li>}
                </ul>
              )}
            {result.cancellations.map((c) => <p key={c} className="muted small">{content.cancellations[c]}</p>)}
          </section>

          <section className="card">
            <h2>{t.match.manglikTitle}</h2>
            <p>{manglikText}</p>
          </section>
        </div>
      )}

      <Dialog open={inviting} onClose={() => setInviting(false)} title={t.match.invite}>
        {active && <p>{t.match.inviteHint(active.name.split(' ')[0])}</p>}
        <Segmented label={t.match.iAm} value={myRole} onChange={setMyRole}
          options={[{ value: 'bride', label: t.match.sides.bride }, { value: 'groom', label: t.match.sides.groom }]} />
        <p className="muted small">{t.match.invitePrivacy}</p>
        <button type="button" className="btn btn-primary btn-block" onClick={() => void sendInvite()}>
          <Share2 aria-hidden />{t.match.inviteSend}
        </button>
      </Dialog>

      <Dialog open={adding !== null} onClose={() => setAdding(null)} title={t.profiles.newTitle}>
        <BirthForm showRelation defaultRelation="partner" submitLabel={t.common.save} onCancel={() => setAdding(null)}
          onSubmit={(details) => {
            const profile = newProfile(details);
            dispatch({ type: 'addProfile', profile });
            if (adding === 'bride') setBrideId(profile.id);
            else setGroomId(profile.id);
            setAdding(null);
          }} />
      </Dialog>
    </Page>
  );
}
