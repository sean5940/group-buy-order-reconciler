// ADR-0002 6절. 클립보드에만 쓰고 네트워크에는 닿지 않는다.

/** 복사에 성공하면 true, 거부당했거나 클립보드가 없으면 false 다. 던지지 않는다. */
export async function copyText(text: string, deps?: { clipboard?: Pick<Clipboard, 'writeText'> }): Promise<boolean> {
  const clipboard: Pick<Clipboard, 'writeText'> | undefined = deps?.clipboard ?? navigator.clipboard;
  if (!clipboard) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
