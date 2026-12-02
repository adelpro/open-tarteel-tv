import React from 'react';
import { StyleSheet } from 'react-native';

import { useTranslation } from 'react-i18next';
import { SpatialNavigationView } from 'react-tv-space-navigation';

import FilterChip from './filter-chip';

type SectionLetterFilterProps = {
  letters: string[];
  selectedLetter: string;
  onSelectLetter: (letter: string) => void;
  isRTL: boolean;
};

const styles = StyleSheet.create({
  rowLtr: {
    flexDirection: 'row',
    direction: 'ltr',
    alignItems: 'center',
    justifyContent: 'flex-start',
    flexWrap: 'wrap',
    marginVertical: 4,
  },
  rowRtl: {
    flexDirection: 'row',
    direction: 'rtl',
    alignItems: 'center',
    justifyContent: 'flex-start',
    flexWrap: 'wrap',
    marginVertical: 4,
  },
});

const SectionLetterFilter = ({
  letters,
  selectedLetter,
  onSelectLetter,
  isRTL,
}: SectionLetterFilterProps) => {
  const { t } = useTranslation();

  return (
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
      {letters.map((letter) => (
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
  );
};

export default SectionLetterFilter;
