/** The call to action on a search page: go straight to what was asked for, without the landing page. */
export const intent = {
  fromSearch: typeof location !== 'undefined' && new URLSearchParams(location.search).has('start'),
};
if (intent.fromSearch) history.replaceState(history.state, '', location.pathname + location.hash);

/** Set just before the reload that installs a new version. */
export const UPDATED_KEY = 'nakshatra.updated';

function consume(key: string): boolean {
  try {
    const found = sessionStorage.getItem(key) !== null;
    sessionStorage.removeItem(key);
    return found;
  } catch {
    return false;
  }
}

/** Such a reload is not a new visit, so it gets no opening. */
export const justUpdated = consume(UPDATED_KEY);
