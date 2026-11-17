import { describe, expect, it } from 'vitest';

import { stageAfterEdit, stageAfterResult, submitAction } from './preregister-state';

describe('사전 등록 폼 단계', () => {
  it('수신처가 성공을 돌려주면 완료, 연결 없음이면 연결 없음, 실패면 수신처 실패 단계가 된다', () => {
    expect(stageAfterResult('ok')).toBe('done');
    expect(stageAfterResult('offline')).toBe('offline');
    expect(stageAfterResult('failed')).toBe('failed');
    expect(stageAfterResult('invalid_email')).toBe('invalid');
  });

  it('형식이 틀린 이메일로 제출하면 수신처에 보내지 않고 형식 오류가 된다', () => {
    expect(submitAction('idle', 'tc008@')).toBe('invalid');
    expect(submitAction('idle', ' tc008@example.com ')).toBe('send');
  });

  it('등록하는 중이거나 완료한 뒤에는 제출을 눌러도 보내지 않는다', () => {
    expect(submitAction('loading', 'tc008@example.com')).toBe('ignore');
    expect(submitAction('done', 'tc008@example.com')).toBe('ignore');
    expect(submitAction('offline', 'tc008@example.com')).toBe('send');
  });

  it('칸을 고치면 형식 오류와 수신처 실패는 기본 화면으로 돌아가고 연결 없음은 남는다', () => {
    expect(stageAfterEdit('invalid')).toBe('idle');
    expect(stageAfterEdit('failed')).toBe('idle');
    expect(stageAfterEdit('offline')).toBe('offline');
  });
});
