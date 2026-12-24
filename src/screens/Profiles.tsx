import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Art } from '../components/Art';
import { BirthForm } from '../components/BirthForm';
import { ConfirmDialog, Dialog } from '../components/Dialog';
import { Page } from '../components/Page';
import { useToast } from '../components/Toast';
import { formatCalendarDate, placeName } from '../i18n/format';
import type { Profile } from '../state/model';
import { kundliOf, useActiveProfile, useI18n, useStore } from '../state/store';
import { newProfile } from '../state/profiles';

export function Profiles() {
  const { data, dispatch } = useStore();
  const { t, lang, names } = useI18n();
  const toast = useToast();
  const active = useActiveProfile();
  const [editing, setEditing] = useState<Profile | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Profile | null>(null);
  const chart = active && kundliOf(active);

  return (
    <Page title={t.profiles.title} subtitle={t.profiles.hint}
      action={<button type="button" className="btn btn-primary" onClick={() => setEditing('new')}><Plus aria-hidden />{t.profiles.add}</button>}>
      {active && chart && (
        <section className="card identity">
          <span className="avatar avatar-lg" aria-hidden>{[...active.name][0]?.toUpperCase()}</span>
          <div className="grow">
            <h2>{active.name}</h2>
            <dl className="identity-facts">
              <div><dt>{t.kundli.moonSign}</dt><dd>{names.signs[chart.planets.moon.sign]}</dd></div>
              <div><dt>{t.kundli.nakshatra}</dt><dd>{names.nakshatras[chart.planets.moon.nakshatra]}</dd></div>
              {!chart.useMoonChart && <div><dt>{t.kundli.lagna}</dt><dd>{names.signs[chart.ascendant.sign]}</dd></div>}
            </dl>
          </div>
          <Art name="planets/moon" className="thumb thumb-lg identity-art" />
        </section>
      )}
      <ul className="list card">
        {data.profiles.map((profile) => (
          <li key={profile.id} className="list-item">
            <span className="avatar" aria-hidden>{[...profile.name][0]?.toUpperCase()}</span>
            <span className="grow">
              <strong>{profile.name}</strong>
              <small>{t.form.relations[profile.relation]} · {formatCalendarDate(profile.date, lang)} · {placeName(profile.place, lang)}</small>
            </span>
            {profile.id === active?.id
              ? <span className="badge">{t.profiles.active}</span>
              : <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'setActive', id: profile.id })}>{t.profiles.view}</button>}
            <button type="button" className="icon-btn" onClick={() => setEditing(profile)} aria-label={`${t.common.edit} ${profile.name}`}><Pencil aria-hidden /></button>
            <button type="button" className="icon-btn" onClick={() => setDeleting(profile)} aria-label={`${t.common.delete} ${profile.name}`}><Trash2 aria-hidden /></button>
          </li>
        ))}
      </ul>

      <Dialog open={editing !== null} onClose={() => setEditing(null)}
        title={editing === 'new' ? t.profiles.newTitle : t.profiles.editTitle}>
        {editing !== null && (
          <BirthForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? undefined : editing}
            showRelation defaultRelation="family" submitLabel={t.common.save} onCancel={() => setEditing(null)}
            onSubmit={(details) => {
              if (editing === 'new') dispatch({ type: 'addProfile', profile: newProfile(details) });
              else dispatch({ type: 'updateProfile', profile: { ...details, id: editing.id } });
              toast(t.updated);
              setEditing(null);
            }} />
        )}
      </Dialog>

      <ConfirmDialog open={deleting !== null} title={t.profiles.deleteTitle}
        message={deleting ? t.profiles.deleteConfirm(deleting.name) : ''} confirmLabel={t.common.delete}
        onClose={() => setDeleting(null)} onConfirm={() => deleting && dispatch({ type: 'deleteProfile', id: deleting.id })} />
    </Page>
  );
}
