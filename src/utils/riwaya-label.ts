import { Riwaya } from '../types';

const RIWAYA_LABEL_KEYS: Record<Riwaya, string> = {
  [Riwaya.HAFS_A_ASIM]: 'riwaya.hafs',
  [Riwaya.WARSH_AN_NAFI]: 'riwaya.warsh',
  [Riwaya.QALUN_AN_NAFI]: 'riwaya.qalun',
  [Riwaya.ALDURI_AN_ALKAISSAI]: 'riwaya.alduri',
  [Riwaya.KHALAF_AN_HAMZAH]: 'riwaya.khalaf',
  [Riwaya.AL_BAZZI_AN_IBN_KATHIR]: 'riwaya.alBazzi',
  [Riwaya.AL_SOOSI_AN_ABU_AMR]: 'riwaya.alSoosi',
  [Riwaya.AL_DOORI_AN_ABU_AMR]: 'riwaya.alDooriAbuAmr',
  [Riwaya.SHUABA_AN_ASIM]: 'riwaya.shuaba',
  [Riwaya.IBN_ZAKWAN]: 'riwaya.ibnZakwan',
  [Riwaya.HISHAM]: 'riwaya.hisham',
  [Riwaya.IBN_JAMMAZ]: 'riwaya.ibnJammaz',
  [Riwaya.YAQOUB]: 'riwaya.yaqoub',
};

/** Translation key for a Riwaya value. */
export function getRiwayaLabelKey(riwaya: Riwaya): string {
  return RIWAYA_LABEL_KEYS[riwaya];
}
