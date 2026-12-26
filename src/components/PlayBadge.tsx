import { isNative } from '../platform/native';
import { PLAY_BADGE, playUrl } from '../seo/links';
import { useI18n } from '../state/store';

/** Google's badge for the Android app, shown on the website only. */
export function PlayBadge() {
  const { lang } = useI18n();
  if (isNative) return null;
  const badge = PLAY_BADGE[lang];
  return (
    <a className="play-badge" href={playUrl(lang)} target="_blank" rel="noopener">
      <img src={`${import.meta.env.BASE_URL}${badge.file}`} alt={badge.alt} width={badge.width} height={badge.height} />
    </a>
  );
}
