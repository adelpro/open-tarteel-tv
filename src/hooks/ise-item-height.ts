import { useWindowDimensions } from 'react-native';

export const useItemHeight = () => {
  const { width } = useWindowDimensions();
  const isVeryWide = width >= 2800;
  const isWide = width >= 2200 && width < 2800;
  const isMedium = width >= 1600 && width < 2200;
  // Fits title, single-line moshaf subtitle, and the compact CardTags row.
  const itemHeight = isVeryWide ? 168 : isWide ? 156 : isMedium ? 148 : 140;
  return { itemHeight };
};
