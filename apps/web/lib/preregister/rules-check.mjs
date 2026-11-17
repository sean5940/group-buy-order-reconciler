/* global fetch, process, console */
// Firestore 에뮬레이터에 인증 없는 REST 요청을 보내 firestore.rules 가 사전 등록 문서를 막고 허용하는지 본다.
// 앱은 이 파일을 import 하지 않는다. 실행: firebase emulators:exec 안에서 `npm run test:rules`.
// Authorization 헤더는 보내지 않는다(Bearer owner 는 규칙을 건너뛴다).

const HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
const PROJECT = 'demo-gonggu-jangbu';
const COLLECTION_URL = `http://${HOST}/v1/projects/${PROJECT}/databases/(default)/documents/preregistrations`;
const DOCUMENT_BASE = `http://${HOST}/v1/`;

function body(fields) {
  const converted = {};
  for (const [key, value] of Object.entries(fields)) {
    converted[key] = { stringValue: value };
  }
  return JSON.stringify({ fields: converted });
}

async function send(method, url, payload) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: payload,
  });
  const text = await response.text();
  return { status: response.status, text };
}

const results = [];

function report(name, expected, actual) {
  const ok = expected === actual;
  results.push(ok);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: 기대 ${expected} / 실제 ${actual}`);
}

async function create(fields) {
  return send('POST', COLLECTION_URL, body(fields));
}

async function main() {
  const valid = await create({ email: 'user@example.com', source: 'pricing' });
  report('정상 생성', 200, valid.status);

  // 정상 생성이 200 이 아니면 규칙이 아직 모두 거부 상태라 아래 403 도 믿을 수 없다.
  const documentName = valid.status === 200 ? JSON.parse(valid.text).name : null;

  report('키 하나 더', 403, (await create({ email: 'user@example.com', source: 'pricing', extra: 'x' })).status);
  report('이메일 꼴 아님', 403, (await create({ email: 'tc008@', source: 'pricing' })).status);
  report('source 가 pricing 아님', 403, (await create({ email: 'user@example.com', source: 'home' })).status);
  report(
    '이메일 255자',
    403,
    (await create({ email: `${'a'.repeat(255 - '@b.co'.length)}@b.co`, source: 'pricing' })).status,
  );
  report('source 없음', 403, (await create({ email: 'user@example.com' })).status);
  report('목록 읽기', 403, (await send('GET', COLLECTION_URL)).status);

  if (documentName) {
    const documentUrl = `${DOCUMENT_BASE}${documentName}`;
    report('문서 읽기', 403, (await send('GET', documentUrl)).status);
    report('문서 수정', 403, (await send('PATCH', documentUrl, body({ email: 'other@example.com', source: 'pricing' }))).status);
    report('문서 삭제', 403, (await send('DELETE', documentUrl)).status);
  } else {
    report('문서 읽기', 403, 'skip(정상 생성 실패)');
    report('문서 수정', 403, 'skip(정상 생성 실패)');
    report('문서 삭제', 403, 'skip(정상 생성 실패)');
  }

  if (results.some((ok) => !ok)) {
    console.log('규칙 확인 실패');
    process.exit(1);
  }
  console.log('규칙 확인 통과');
}

main().catch((error) => {
  console.log(`에뮬레이터에 닿지 못했다: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
