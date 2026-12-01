import { useWindowDimensions } from 'react-native';

export const useItemHeight = () => {
  const { width } = useWindowDimensions();
  const isVeryWide = width >= 2800;
  const isWide = width >= 2200 && width < 2800;
  const isMedium = width >= 1600 && width < 2200;
  // Room for 15px tag text plus real padding, and a footer that keeps the
  // recent badge clear of the metadata line.
  const itemHeight = isVeryWide ? 172 : isWide ? 160 : isMedium ? 152 : 144;
  return { itemHeight };
};
