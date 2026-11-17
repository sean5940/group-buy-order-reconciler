// ADR-0001 6절 시그니처. 동의 선택 한 칸만 브라우저 저장소에 두고, 이 폴더 밖에서는 저장소 낱말을 쓰지 않는다.
import { GA4_MEASUREMENT_ID, loadGa4 } from './ga4';

export type Consent = 'accept' | 'reject' | null;

export const CONSENT_STORAGE_KEY = 'gonggu-jangbu.consent';

/** 시험이 가짜 저장소를 넘길 수 있게 필요한 메서드만 적는다. */
export type ConsentStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** storage 를 생략하면 브라우저 저장소를 읽는다. 접근이 막혀 있으면 null 이다. */
export function readConsent(storage?: Pick<Storage, 'getItem'>): Consent {
  try {
    const value = (storage ?? window.localStorage).getItem(CONSENT_STORAGE_KEY);
    return value === 'accept' || value === 'reject' ? value : null;
  } catch {
    return null;
  }
}

export interface WriteConsentDeps {
  storage?: ConsentStorage;
  loadGa4?: (measurementId: string) => void;
  measurementId?: string;
}

/** accept 이면 loadGa4 를 부른다. 저장소 쓰기가 막혀도 던지지 않는다. */
export function writeConsent(value: 'accept' | 'reject', deps: WriteConsentDeps = {}): void {
  try {
    (deps.storage ?? window.localStorage).setItem(CONSENT_STORAGE_KEY, value);
  } catch {
    // 저장하지 못해도 이번 방문의 선택은 따른다.
  }
  if (value === 'accept') (deps.loadGa4 ?? loadGa4)(deps.measurementId ?? GA4_MEASUREMENT_ID);
}
