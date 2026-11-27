/** ISO 3166-1 alpha-2 codes for countries represented by ports in the game. */
export const COUNTRY_CODES: Readonly<Record<string, string>> = {
  Netherlands: 'nl',
  Belgium: 'be',
  Germany: 'de',
  'United States': 'us',
  'New Zealand': 'nz',
  China: 'cn',
  Singapore: 'sg',
  'United Arab Emirates': 'ae',
  Egypt: 'eg',
  Sweden: 'se',
};

export function getCountryCode(country: string): string | undefined {
  return Object.hasOwn(COUNTRY_CODES, country) ? COUNTRY_CODES[country] : undefined;
}
