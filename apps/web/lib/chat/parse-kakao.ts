// ADR-0001 6절 시그니처. 스텁이라 몸은 타입 기본값이다. 실제 해석은 TASK-1 이 채운다.

export type ChatFormat = 'mobile_txt' | 'unknown';

export interface ChatMessage {
  sender: string;
  /** 'YYYY-MM-DDTHH:mm' 로컬 시각 */
  sentAt: string;
  text: string;
  /** 1부터 센 줄 번호 */
  line: number;
}

export interface ParsedChat {
  format: ChatFormat;
  messages: ChatMessage[];
}

export function parseKakaoChat(text: string): ParsedChat {
  void text;
  return { format: 'unknown', messages: [] };
}
