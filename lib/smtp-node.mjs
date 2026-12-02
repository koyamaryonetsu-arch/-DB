// SMTP のつなぎ方（Node 用: Vercel）。Cloudflare に移す時は cloudflare:sockets の connect() / startTls() で同じ形のものを作る
import net from 'node:net';
import tls from 'node:tls';

export function nodeSmtpConn(host, port, opts) {
  opts = opts || {};
  let sock = net.connect({ host, port: Number(port) || 587 });
  sock.setTimeout(opts.timeoutMs || 30000);
  let buf = '', waiters = [], ended = false, err = null;
  const pump = () => {
    while (waiters.length) {
      const i = buf.indexOf('\n');
      if (i === -1) { if (ended || err) waiters.shift().resolve(null); else break; continue; }
      const line = buf.slice(0, i).replace(/\r$/, ''); buf = buf.slice(i + 1); waiters.shift().resolve(line);
    }
  };
  const attach = (s) => {
    s.setEncoding('utf8');
    s.on('data', (d) => { buf += d; pump(); });
    s.on('end', () => { ended = true; pump(); });
    s.on('error', (e) => { err = e; ended = true; waiters.splice(0).forEach((w) => w.reject(e)); });
    s.on('timeout', () => { const e = new Error('SMTP: 返事が来ません（時間切れ）'); err = e; s.destroy(e); });
  };
  attach(sock);
  return {
    readLine: () => new Promise((resolve, reject) => { if (err && !buf) return reject(err); waiters.push({ resolve, reject }); pump(); }),
    write: (s) => new Promise((resolve, reject) => sock.write(s, 'utf8', (e) => (e ? reject(e) : resolve()))),
    startTls: () => new Promise((resolve, reject) => {
      const raw = sock; raw.removeAllListeners('data'); raw.removeAllListeners('end'); raw.removeAllListeners('error'); raw.removeAllListeners('timeout');
      const t = tls.connect(Object.assign({ socket: raw, rejectUnauthorized: opts.rejectUnauthorized !== false }, net.isIP(host) ? {} : { servername: host }), () => resolve());
      t.setTimeout(opts.timeoutMs || 30000);
      t.once('error', reject);
      sock = t; buf = ''; ended = false; attach(t);
    }),
    close: () => { try { sock.end(); } catch (e) {} }
  };
}
