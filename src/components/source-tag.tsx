import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { LinkSource } from '../types';

type SourceTagProps = {
  source: LinkSource;
};

type SourceTagConfig = {
  label: string;
  backgroundColor: string;
};

const SOURCE_TAG: Record<LinkSource, SourceTagConfig> = {
  [LinkSource.MP3QURAN]: {
    label: LinkSource.MP3QURAN,
    backgroundColor: '#37474F',
  },
  [LinkSource.ITQAN]: {
    label: LinkSource.ITQAN,
    backgroundColor: '#004D40',
  },
  [LinkSource.QURANAI]: {
    label: LinkSource.QURANAI,
    backgroundColor: '#4527A0',
  },
  [LinkSource.QURAN_FOUNDATION]: {
    label: LinkSource.QURAN_FOUNDATION,
    backgroundColor: '#AD1457',
  },
  [LinkSource.MP3QURAN_V4]: {
    label: LinkSource.MP3QURAN_V4,
    backgroundColor: '#E65100',
  },
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    height: 20,
  },
  text: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});

const SourceTag = ({ source }: SourceTagProps) => {
  const { label, backgroundColor } = SOURCE_TAG[source];

  return (
    <View
      style={[styles.badge, { backgroundColor }]}
      accessibilityRole="text"
      accessibilityLabel={`Source ${label}`}
    >
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};

export default memo(SourceTag);
