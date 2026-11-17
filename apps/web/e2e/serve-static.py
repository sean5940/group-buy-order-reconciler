"""인수 시험용 정적 서버. 사용법: python3 e2e/serve-static.py <포트> <디렉터리>

`python3 -m http.server` 와 같은 처리기(SimpleHTTPRequestHandler)를 쓰고 접속 대기열만 넓힌다.
기본 대기열 5 는 브라우저가 JS 청크를 한꺼번에 받을 때 넘쳐 연결이 끊긴다(동시 요청 240건 중 138건 실패 실측).
"""

import functools
import http.server
import sys


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


def main() -> None:
    port = int(sys.argv[1])
    directory = sys.argv[2]
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=directory)
    with Server(("127.0.0.1", port), handler) as server:
        server.serve_forever()


if __name__ == "__main__":
    main()
