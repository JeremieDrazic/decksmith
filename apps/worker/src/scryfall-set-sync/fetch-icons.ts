import { fetchSetIcon, parseSetIcon, type SetIcon } from '@decksmith/scryfall';

/**
 * Downloads and parses each icon, one after the other (a few hundred small files on a first run,
 * close to none on a daily one: no need to hammer Scryfall's CDN in parallel). A failed download or
 * an unparseable file maps to `null` instead of failing the sync: the set then shows its code, and
 * the next run tries again.
 *
 * @param uris - Distinct icon URIs to fetch
 * @returns Each URI's parsed icon, or `null` when it could not be fetched or parsed
 */
export async function fetchIcons(uris: string[]): Promise<Map<string, SetIcon | null>> {
  const icons = new Map<string, SetIcon | null>();
  for (const uri of uris) {
    try {
      icons.set(uri, parseSetIcon(await fetchSetIcon(uri)));
    } catch (error) {
      console.warn(`[scryfall-set-sync] icon skipped: ${uri}`, error);
      icons.set(uri, null);
    }
  }
  return icons;
}
