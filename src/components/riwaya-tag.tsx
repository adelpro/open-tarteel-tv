import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { getTvTypeScale } from '../constants/tv-scale';
import { Riwaya } from '../types';

type RiwayaTagProps = {
  riwaya: Riwaya;
};

type RiwayaTagConfig = {
  labelKey: string;
  backgroundColor: string;
};

const RIWAYA_TAG: Record<Riwaya, RiwayaTagConfig> = {
  [Riwaya.HAFS_A_ASIM]: {
    labelKey: 'riwaya.hafs',
    backgroundColor: '#2E7D32',
  },
  [Riwaya.WARSH_AN_NAFI]: {
    labelKey: 'riwaya.warsh',
    backgroundColor: '#1565C0',
  },
  [Riwaya.QALUN_AN_NAFI]: {
    labelKey: 'riwaya.qalun',
    backgroundColor: '#6A1B9A',
  },
  [Riwaya.ALDURI_AN_ALKAISSAI]: {
    labelKey: 'riwaya.alduri',
    backgroundColor: '#EF6C00',
  },
  [Riwaya.KHALAF_AN_HAMZAH]: {
    labelKey: 'riwaya.khalaf',
    backgroundColor: '#00838F',
  },
  [Riwaya.AL_BAZZI_AN_IBN_KATHIR]: {
    labelKey: 'riwaya.alBazzi',
    backgroundColor: '#C62828',
  },
  [Riwaya.AL_SOOSI_AN_ABU_AMR]: {
    labelKey: 'riwaya.alSoosi',
    backgroundColor: '#4527A0',
  },
  [Riwaya.AL_DOORI_AN_ABU_AMR]: {
    labelKey: 'riwaya.alDooriAbuAmr',
    backgroundColor: '#AD1457',
  },
  [Riwaya.SHUABA_AN_ASIM]: {
    labelKey: 'riwaya.shuaba',
    backgroundColor: '#283593',
  },
  [Riwaya.IBN_ZAKWAN]: {
    labelKey: 'riwaya.ibnZakwan',
    backgroundColor: '#558B2F',
  },
  [Riwaya.HISHAM]: {
    labelKey: 'riwaya.hisham',
    backgroundColor: '#D84315',
  },
  [Riwaya.IBN_JAMMAZ]: {
    labelKey: 'riwaya.ibnJammaz',
    backgroundColor: '#4E342E',
  },
  [Riwaya.YAQOUB]: {
    labelKey: 'riwaya.yaqoub',
    backgroundColor: '#37474F',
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

const RiwayaTag = ({ riwaya }: RiwayaTagProps) => {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const { caption } = getTvTypeScale(width);
  const styles = useMemo(() => createStyles(caption), [caption]);

  const { labelKey, backgroundColor } = RIWAYA_TAG[riwaya];
  const label = t(labelKey);

  return (
    <View
      style={[styles.badge, { backgroundColor }]}
      accessibilityRole="text"
      accessibilityLabel={`Riwaya ${label}`}
    >
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};

export default memo(RiwayaTag);
