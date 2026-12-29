// 開くときのパスワード（ベーシック認証）
// Vercelの環境変数 BASIC_AUTH_PASSWORD を設定すると、サイト全体（画面・AIの中継）にパスワードがかかる
// BASIC_AUTH_USER は任意（未設定ならユーザー名は makes）。BASIC_AUTH_PASSWORD が未設定ならパスワードなしで開ける
export const config = { matcher: '/:path*' };

export default function middleware(request) {
  const pass = process.env.BASIC_AUTH_PASSWORD;
  if (!pass) return;
  const user = process.env.BASIC_AUTH_USER || 'makes';

  const auth = request.headers.get('authorization') || '';
  const [scheme, encoded] = auth.split(' ');
  if (scheme === 'Basic' && encoded) {
    let decoded = '';
    try { decoded = atob(encoded); } catch (e) { decoded = ''; }
    const i = decoded.indexOf(':');
    if (i > -1 && decoded.slice(0, i) === user && decoded.slice(i + 1) === pass) return;
  }
  return new Response('このページを開くには、ユーザー名とパスワードが必要です。', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="makes-demo", charset="UTF-8"',
      'content-type': 'text/plain; charset=utf-8'
    }
  });
}
