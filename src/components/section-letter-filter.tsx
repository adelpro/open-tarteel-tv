import React from 'react';
import { StyleSheet } from 'react-native';

import { useTranslation } from 'react-i18next';
import {
  SpatialNavigationScrollView,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import FilterChip from './filter-chip';
import { filterLettersByScript } from '../utils/letter-script';

type SectionLetterFilterProps = {
  letters: string[];
  selectedLetter: string;
  onSelectLetter: (letter: string) => void;
  isRTL: boolean;
  script: 'ar' | 'en';
};

const SectionLetterFilter = ({
  letters,
  selectedLetter,
  onSelectLetter,
  isRTL,
  script,
}: SectionLetterFilterProps) => {
  const { t } = useTranslation();
  const visibleLetters = filterLettersByScript(letters, script);

  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      direction: isRTL ? 'rtl' : 'ltr',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingVertical: 4,
    },
  });

  return (
    <SpatialNavigationScrollView horizontal offsetFromStart={20}>
      <SpatialNavigationView direction="horizontal" style={styles.row}>
        <FilterChip
          key="all"
          label={t('filter_all')}
          selected={selectedLetter === 'all'}
          onPress={() => onSelectLetter('all')}
        />
        {visibleLetters.map((letter) => (
          <FilterChip
            key={letter}
            label={letter}
            selected={selectedLetter === letter}
            onPress={() =>
              onSelectLetter(selectedLetter === letter ? 'all' : letter)
            }
          />
        ))}
      </SpatialNavigationView>
    </SpatialNavigationScrollView>
  );
};

export default SectionLetterFilter;
