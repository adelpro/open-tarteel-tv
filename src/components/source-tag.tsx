import React, { memo } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { getTvTypeScale } from '../constants/tv-scale';
import { LinkSource } from '../types';
import { getSourceLabelKey } from '../utils/source-label';

type SourceTagProps = {
  source: LinkSource;
};

type SourceTagConfig = {
  label: string;
  backgroundColor: string;
};

const SourceTag = ({ source }: SourceTagProps) => {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const { caption } = getTvTypeScale(width);

  const SOURCE_TAG: Record<LinkSource, SourceTagConfig> = {
    [LinkSource.MP3QURAN]: {
      label: getSourceLabelKey(LinkSource.MP3QURAN),
      backgroundColor: '#37474F',
    },
    [LinkSource.ITQAN]: {
      label: getSourceLabelKey(LinkSource.ITQAN),
      backgroundColor: '#004D40',
    },
    [LinkSource.QURANAI]: {
      label: getSourceLabelKey(LinkSource.QURANAI),
      backgroundColor: '#4527A0',
    },
    [LinkSource.QURAN_FOUNDATION]: {
      label: getSourceLabelKey(LinkSource.QURAN_FOUNDATION),
      backgroundColor: '#AD1457',
    },
    [LinkSource.MP3QURAN_V4]: {
      label: getSourceLabelKey(LinkSource.MP3QURAN_V4),
      backgroundColor: '#E65100',
    },
  };

  const { label, backgroundColor } = SOURCE_TAG[source];

  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 0,
        borderRadius: 6,
        height: 28,
        minHeight: 28,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor,
      }}
      accessibilityRole="text"
      accessibilityLabel={`Source ${label}`}
    >
      <Text style={{ color: '#fff', fontSize: caption, fontWeight: '600' }}>
        {t(label)}
      </Text>
    </View>
  );
};

export default memo(SourceTag);
