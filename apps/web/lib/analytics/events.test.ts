import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseKakaoChat } from '@/lib/chat/parse-kakao';
import { buildOrderSheet } from '@/lib/orders/build-order-sheet';
import { parseProductTable } from '@/lib/products/parse-product-table';

import {
  ALLOWED_PARAM_VALUES,
  chatParsedEvent,
  countBucket,
  gtagArgs,
  peopleBucket,
  ratioBucket,
  unmatchedBucket,
  type AnalyticsEvent,
} from './events';

function fixture(name: string): string {
  return readFileSync(new URL(`../../test/fixtures/${name}`, import.meta.url), 'utf8');
}

function sampleSheet() {
  const products = parseProductTable(fixture('products.txt'));
  if (!products.ok) throw new Error('표본 상품표를 읽지 못했다');
  return buildOrderSheet(parseKakaoChat(fixture('chat-android.txt')), products.products);
}

const DOWNLOAD_EVENT: AnalyticsEvent = { name: 'order_sheet_download', params: { format: 'csv', people_bucket: '1-10' } };

describe('버킷', () => {
  it('행 수는 0 이면 0, 10 까지 1-10, 30 까지 11-30, 31 부터 31+ 로 나뉜다', () => {
    expect([0, 1, 10, 11, 30, 31].map(countBucket)).toEqual(['0', '1-10', '1-10', '11-30', '11-30', '31+']);
  });

  it('주문자 수는 10 까지 1-10, 30 까지 11-30, 31 부터 31+ 로 나뉜다', () => {
    expect([1, 10, 11, 30, 31].map(peopleBucket)).toEqual(['1-10', '1-10', '11-30', '11-30', '31+']);
  });

  it('주인 없는 입금 수는 0 이면 0, 3 까지 1-3, 10 까지 4-10, 11 부터 11+ 로 나뉜다', () => {
    expect([0, 1, 3, 4, 10, 11].map(unmatchedBucket)).toEqual(['0', '1-3', '1-3', '4-10', '4-10', '11+']);
  });

  it('비율은 정수 곱셈으로 경계를 가른다: 3÷10 은 30% 라 11-30 이고 1÷10 은 10% 라 1-10 이다', () => {
    expect(ratioBucket(3, 10)).toBe('11-30');
    expect(ratioBucket(1, 10)).toBe('1-10');
    expect(ratioBucket(31, 100)).toBe('31+');
  });

  it('확인 필요가 없거나 전체가 0 이면 비율은 0 이다', () => {
    expect(ratioBucket(0, 7)).toBe('0');
    expect(ratioBucket(0, 0)).toBe('0');
  });
});

describe('chatParsedEvent', () => {
  it('표본 대화는 mobile_txt, 주문 행 7개는 1-10, 확인 필요 3÷(7+3) 은 11-30 으로 담는다', () => {
    expect(chatParsedEvent('mobile_txt', sampleSheet())).toEqual({
      name: 'chat_parsed',
      params: { format: 'mobile_txt', orders_bucket: '1-10', needs_check_ratio_bucket: '11-30' },
    });
  });

  it('읽은 주문표가 없는 unknown 형식은 주문 0, 비율 0 으로 담는다', () => {
    expect(chatParsedEvent('unknown', null)).toEqual({
      name: 'chat_parsed',
      params: { format: 'unknown', orders_bucket: '0', needs_check_ratio_bucket: '0' },
    });
  });
});

describe('gtagArgs', () => {
  it('동의가 accept 가 아니면 보낼 항목이 없다', () => {
    expect(gtagArgs(DOWNLOAD_EVENT, null, 'G-TEST')).toBeNull();
    expect(gtagArgs(DOWNLOAD_EVENT, 'reject', 'G-TEST')).toBeNull();
  });

  it('측정 ID 가 비어 있으면 보낼 항목이 없다', () => {
    expect(gtagArgs(DOWNLOAD_EVENT, 'accept', '')).toBeNull();
  });

  it('매개변수 값이 허용 값 밖이면 보낼 항목이 없다', () => {
    const outside = { name: 'order_sheet_download', params: { format: 'csv', people_bucket: '김민지' } } as unknown as AnalyticsEvent;

    expect(gtagArgs(outside, 'accept', 'G-TEST')).toBeNull();
  });

  it('동의가 accept 이고 측정 ID 가 있고 값이 허용 값이면 event·이름·매개변수 항목을 낸다', () => {
    expect(gtagArgs(DOWNLOAD_EVENT, 'accept', 'G-TEST')).toEqual(['event', 'order_sheet_download', { format: 'csv', people_bucket: '1-10' }]);
  });
});

describe('ALLOWED_PARAM_VALUES', () => {
  it('이벤트마다 analytics-spec 1절의 고정 값과 같다', () => {
    expect(ALLOWED_PARAM_VALUES).toEqual({
      order_sheet_download: ['csv', '1-10', '11-30', '31+'],
      chat_parsed: ['mobile_txt', 'unknown', '0', '1-10', '11-30', '31+'],
      reconcile_complete: ['csv_file', 'pasted_table', '0', '1-3', '4-10', '11+'],
      bank_parse_failed: ['csv_file', 'pasted_table'],
      pricing_view: ['nav'],
      preregister_submit: [],
    });
  });
});
