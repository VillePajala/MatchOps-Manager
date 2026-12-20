/** The home town is the one thing saved on the device (owner decision 2026-12-19); everything else lives in the URL. */
const HOME_KEY = "turnauskalenteri:koti";

export function saveHome(home: string | undefined) {
  try {
    if (home) localStorage.setItem(HOME_KEY, home);
    else localStorage.removeItem(HOME_KEY);
  } catch {
    // storage blocked (private mode): the URL still works
  }
}

export function loadHome(): string | null {
  try {
    return localStorage.getItem(HOME_KEY);
  } catch {
    return null;
  }
}
