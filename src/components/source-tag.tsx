import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { getTvTypeScale } from '../constants/tv-scale';
import { LinkSource } from '../types';
import { getSourceLabelKey } from '../utils/source-label';

type SourceTagProps = {
  source: LinkSource;
};

type SourceTagConfig = {
  labelKey: string;
  backgroundColor: string;
};

const SOURCE_TAG: Record<LinkSource, SourceTagConfig> = {
  [LinkSource.MP3QURAN]: {
    labelKey: getSourceLabelKey(LinkSource.MP3QURAN),
    backgroundColor: '#37474F',
  },
  [LinkSource.ITQAN]: {
    labelKey: getSourceLabelKey(LinkSource.ITQAN),
    backgroundColor: '#004D40',
  },
  [LinkSource.QURANAI]: {
    labelKey: getSourceLabelKey(LinkSource.QURANAI),
    backgroundColor: '#4527A0',
  },
  [LinkSource.QURAN_FOUNDATION]: {
    labelKey: getSourceLabelKey(LinkSource.QURAN_FOUNDATION),
    backgroundColor: '#AD1457',
  },
  [LinkSource.MP3QURAN_V4]: {
    labelKey: getSourceLabelKey(LinkSource.MP3QURAN_V4),
    backgroundColor: '#E65100',
  },
};

function createStyles(caption: number) {
  return StyleSheet.create({
    badge: {
      paddingHorizontal: 10,
      paddingVertical: 0,
      borderRadius: 6,
      height: 28,
      minHeight: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: {
      color: '#fff',
      fontSize: caption,
      fontWeight: '600',
    },
  });
}

const SourceTag = ({ source }: SourceTagProps) => {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const { caption } = getTvTypeScale(width);
  const styles = useMemo(() => createStyles(caption), [caption]);

  const { labelKey, backgroundColor } = SOURCE_TAG[source];
  const label = t(labelKey);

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
