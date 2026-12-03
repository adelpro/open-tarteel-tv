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

const styles = StyleSheet.create({
  rowLtr: {
    flexDirection: 'row',
    direction: 'ltr',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: 4,
  },
  rowRtl: {
    flexDirection: 'row',
    direction: 'rtl',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: 4,
  },
});

const SectionLetterFilter = ({
  letters,
  selectedLetter,
  onSelectLetter,
  isRTL,
  script,
}: SectionLetterFilterProps) => {
  const { t } = useTranslation();
  const visibleLetters = filterLettersByScript(letters, script);

  return (
    <SpatialNavigationScrollView horizontal offsetFromStart={20}>
      <SpatialNavigationView
        direction="horizontal"
        style={isRTL ? styles.rowRtl : styles.rowLtr}
      >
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
