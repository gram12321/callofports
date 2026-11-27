import { Image } from 'react-native';
import { getCountryCode } from './countryCodes';

type CountryFlagProps = {
  country: string;
  width?: number;
  height?: number;
};

/** Loads the flag image for a country's ISO code from FlagCDN. */
export function CountryFlag({ country, width = 18, height = 12 }: CountryFlagProps) {
  const code = getCountryCode(country);
  if (!code) return null;

  return (
    <Image
      source={{ uri: `https://flagcdn.com/w40/${code}.png` }}
      style={{ width, height }}
      resizeMode="contain"
      accessible
      accessibilityLabel={`${country} flag`}
    />
  );
}
