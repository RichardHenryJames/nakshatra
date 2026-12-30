import {
  CalendarDays, CalendarHeart, Clock3, Ellipsis, Hash, Heart, Info, Orbit, Settings2, Sparkles, Sun, SunMoon, Telescope, Users,
  WalletCards, ChevronsUpDown, Check, Plus,
} from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { adsScreen } from '../platform/ads';
import { attachSwipe } from '../platform/swipe';
import { useActiveProfile, useI18n, useStore } from '../state/store';
import { Dialog } from './Dialog';
import { Logo } from './Logo';

const TABS = [
  { to: '/', key: 'today', icon: Sun },
  { to: '/kundli', key: 'kundli', icon: Orbit },
  { to: '/ask', key: 'ask', icon: Sparkles },
  { to: '/match', key: 'match', icon: Heart },
  { to: '/more', key: 'more', icon: Ellipsis },
] as const;

const EXPLORE = [
  { to: '/rashifal', key: 'rashifal', icon: SunMoon },
  { to: '/sky', key: 'sky', icon: Telescope },
  { to: '/panchang', key: 'panchang', icon: CalendarDays },
  { to: '/calendar', key: 'calendar', icon: CalendarHeart },
  { to: '/muhurat', key: 'muhurat', icon: Clock3 },
  { to: '/tarot', key: 'tarot', icon: WalletCards },
  { to: '/numerology', key: 'numerology', icon: Hash },
] as const;

const ACCOUNT = [
  { to: '/profiles', key: 'profiles', icon: Users },
  { to: '/settings', key: 'settings', icon: Settings2 },
  { to: '/about', key: 'about', icon: Info },
] as const;

export const MORE_LINKS = [...EXPLORE, ...ACCOUNT];

/** Tabs sit side by side; every other screen opens from them, one step further on. */
const depth = (path: string) => {
  const tab = TABS.findIndex((t) => t.to === path);
  return tab >= 0 ? tab : TABS.length;
};

/** Which way the next screen should slide in: forwards, or back the way the person came. */
function useDirection(pathname: string) {
  const [trail, setTrail] = useState<{ path: string; nav?: 'forward' | 'back' }>({ path: pathname });
  if (trail.path !== pathname) setTrail({ path: pathname, nav: depth(pathname) < depth(trail.path) ? 'back' : 'forward' });
  return trail.nav;
}

/** A shadow under the top bar once content has scrolled beneath it. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 4);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);
  return scrolled;
}

function ProfileSwitcher() {
  const { data, dispatch } = useStore();
  const { t } = useI18n();
  const profile = useActiveProfile();
  const [open, setOpen] = useState(false);
  if (!profile) return null;

  return (
    <>
      <button type="button" className="profile-chip" onClick={() => setOpen(true)} aria-label={`${t.profiles.switch}: ${profile.name}`}>
        <span className="avatar" aria-hidden>{[...profile.name][0]?.toUpperCase()}</span>
        <span className="profile-name">{profile.name}</span>
        <ChevronsUpDown aria-hidden />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t.profiles.switch}>
        <ul className="list">
          {data.profiles.map((p) => (
            <li key={p.id}>
              <button type="button" className="list-item" aria-pressed={p.id === profile.id}
                onClick={() => { dispatch({ type: 'setActive', id: p.id }); setOpen(false); }}>
                <span className="avatar" aria-hidden>{[...p.name][0]?.toUpperCase()}</span>
                <span className="grow">{p.name}<small>{t.form.relations[p.relation]}</small></span>
                {p.id === profile.id && <Check aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
        <Link to="/profiles" className="btn btn-ghost" onClick={() => setOpen(false)}><Plus aria-hidden />{t.profiles.add}</Link>
      </Dialog>
    </>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const inMore = pathname === '/more' || MORE_LINKS.some((e) => e.to === pathname);
  // Screens reached from the Today tiles (match, sky…) light up their own tab, or "More".
  const activeTab = inMore ? 4 : TABS.findIndex((tab) => tab.to === pathname);
  const direction = useDirection(pathname);
  const scrolled = useScrolled();
  const navigate = useNavigate();
  const main = useRef<HTMLElement>(null);

  useEffect(() => adsScreen(pathname), [pathname]);

  useEffect(() => {
    const index = TABS.findIndex((tab) => tab.to === pathname);
    if (index < 0 || !main.current) return;
    return attachSwipe(main.current, { index, count: TABS.length, onSwipe: (next) => navigate(TABS[next].to, { replace: true }) });
  }, [pathname, navigate]);

  const link = ({ to, key, icon: Icon }: (typeof TABS)[number] | (typeof MORE_LINKS)[number]) => (
    <NavLink key={to} to={to} end={to === '/'} replace>
      <Icon aria-hidden />{t.nav[key]}
    </NavLink>
  );

  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        {t.common.skip}
      </a>
      <aside className="sidebar">
        <div className="brand"><Logo size={34} /><span>{t.appName}</span></div>
        <nav aria-label={t.nav.main}>
          {TABS.slice(0, 4).map(link)}
          <hr />
          {EXPLORE.map(link)}
          <hr />
          {ACCOUNT.map(link)}
        </nav>
        <ProfileSwitcher />
      </aside>
      <header className="topbar" data-scrolled={scrolled || undefined}>
        <div className="brand"><Logo size={30} /><span>{t.appName}</span></div>
        <ProfileSwitcher />
      </header>
      <main id="main" ref={main} tabIndex={-1} data-nav={direction} className={pathname === '/ask' ? 'main main-chat' : 'main'}>
        {children}
      </main>
      <nav className="tabbar" aria-label={t.nav.main}>
        <span className="tab-indicator" aria-hidden
          style={{ transform: `translateX(${Math.max(0, activeTab) * 100}%)`, opacity: activeTab < 0 || activeTab === 2 ? 0 : 1 } as CSSProperties}>
          {/* Re-made on every move so it stretches as it glides. */}
          <span key={activeTab} />
        </span>
        {TABS.map(({ to, key, icon: Icon }, i) => (
          <NavLink key={to} to={to} end={to === '/'} replace
            className={`${i === activeTab ? 'active' : ''}${key === 'ask' ? ' tab-ask' : ''}`}>
            <Icon aria-hidden />
            <span>{t.nav[key]}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
