// ADR-0002 6절 스텁. 클립보드만 쓰고 네트워크에는 닿지 않는다. 몸은 TASK-1/TASK-2 가 채운다.

export function copyText(_text: string, _deps?: { clipboard?: Pick<Clipboard, 'writeText'> }): Promise<boolean> {
  return Promise.resolve(false);
}
