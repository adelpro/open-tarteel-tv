import React, { memo } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';

import { getTvTypeScale } from '../constants/tv-scale';
import { LinkSource } from '../types';

type SourceTagProps = {
  source: LinkSource;
};

type SourceTagConfig = {
  label: string;
  backgroundColor: string;
};

const SourceTag = ({ source }: SourceTagProps) => {
  const { width } = useWindowDimensions();
  const { caption } = getTvTypeScale(width);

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

  const { label, backgroundColor } = SOURCE_TAG[source];

  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        minHeight: 26,
        justifyContent: 'center',
        backgroundColor,
      }}
      accessibilityRole="text"
      accessibilityLabel={`Source ${label}`}
    >
      <Text style={{ color: '#fff', fontSize: caption, fontWeight: '600' }}>
        {label}
      </Text>
    </View>
  );
};

export default memo(SourceTag);
