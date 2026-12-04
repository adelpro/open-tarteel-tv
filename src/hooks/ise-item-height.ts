import { useWindowDimensions } from 'react-native';

export const useItemHeight = () => {
  const { width } = useWindowDimensions();
  const isVeryWide = width >= 2800;
  const isWide = width >= 2200 && width < 2800;
  const isMedium = width >= 1600 && width < 2200;
  // Fits title, single-line moshaf subtitle, CardTags row, and view/favorite stats row.
  const itemHeight = isVeryWide ? 184 : isWide ? 172 : isMedium ? 164 : 158;
  return { itemHeight };
};
