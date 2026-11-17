// 사전 등록 폼(UX-02 알림 받기 묶음)의 단계 판정. 화면은 preregister-form.tsx 에 있다.
import { isValidEmail, type PreregisterResult } from '@/lib/preregister/submit';

/** idle 은 기본 화면, invalid 는 형식 오류, failed 는 수신처 실패, offline 은 연결 없음이다. */
export type PreregisterStage = 'idle' | 'loading' | 'invalid' | 'failed' | 'offline' | 'done';

/** 제출을 눌렀을 때 할 일. 등록하는 중이거나 끝난 뒤면 무시하고, 형식이 틀리면 수신처에 보내지 않는다. */
export function submitAction(stage: PreregisterStage, email: string): 'ignore' | 'invalid' | 'send' {
  if (stage === 'loading' || stage === 'done') return 'ignore';
  return isValidEmail(email.trim()) ? 'send' : 'invalid';
}

export function stageAfterResult(result: PreregisterResult): PreregisterStage {
  switch (result) {
    case 'ok':
      return 'done';
    case 'invalid_email':
      return 'invalid';
    case 'offline':
      return 'offline';
    case 'failed':
      return 'failed';
  }
}

/** 칸을 고치면 형식 오류와 수신처 실패 문구만 지운다. 연결 없음은 칸을 고쳐도 연결이 돌아오지 않아 남긴다. */
export function stageAfterEdit(stage: PreregisterStage): PreregisterStage {
  return stage === 'invalid' || stage === 'failed' ? 'idle' : stage;
}
