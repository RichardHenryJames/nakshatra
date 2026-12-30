import { ChevronRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { MORE_LINKS } from '../components/Layout';
import { Page } from '../components/Page';
import { PlayBadge } from '../components/PlayBadge';
import { useI18n } from '../state/store';

export function More() {
  const { t } = useI18n();
  return (
    <Page title={t.nav.more}>
      <ul className="list card stagger">
        {MORE_LINKS.map(({ to, key, icon: Icon }, i) => (
          <li key={to} style={{ '--i': i } as CSSProperties}>
            <Link to={to} className="list-item">
              <span className="list-icon" aria-hidden><Icon /></span>
              <span className="grow">{t.nav[key]}</span>
              <ChevronRight aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <div className="center"><PlayBadge /></div>
    </Page>
  );
}
