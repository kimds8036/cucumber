import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { Server } from 'socket.io';

export const MAX_TEXT = 60;
const RATE_COUNT = 5;
const RATE_MS = 10_000;
const REPORTS_TO_MUTE = 3;
const MUTE_MS = 30 * 60 * 1000;

const BAD_WORDS = [
  '씨발', '시발', '씨팔', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', 'ㅄ', '개새끼',
  '지랄', 'ㅈㄹ', '존나', 'ㅈㄴ', '닥쳐', '꺼져', '섹스', '야동', '자살해',
];
const PERSONAL_INFO =
  /(?:\d[\s.\-]*){7,}|https?:|www\.|\.(?:com|net|kr|gg|me|io)\b|@\w{3,}/i;

/** 보낼 수 없는 이유. 괜찮으면 null */
export function rejectReason(text) {
  if (PERSONAL_INFO.test(text)) return '연락처나 링크는 보낼 수 없어요.';
  // "씨.발"처럼 끼워 넣은 기호를 빼고 본다. 띄어쓰기를 빼면 "다시 발표"가 걸린다.
  const plain = text.toLowerCase().replace(/[^\s가-힣ㄱ-ㅎㅏ-ㅣa-z]/g, '');
  if (BAD_WORDS.some((word) => plain.includes(word))) {
    return '고운 말로 다시 적어 주세요.';
  }
  return null;
}

/**
 * 모두가 한 방에 모이는 채팅. 받은 말은 그 자리에서 접속자에게 넘기고 어디에도 저장하지 않는다.
 * shortcut: 제한·신고 상태가 이 프로세스 메모리에만 있다, 서버를 2대 이상으로 늘릴 때 Redis 어댑터로 옮긴다.
 */
export function attachChat(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: '*' },
    maxHttpBufferSize: 2048,
    serveClient: false,
  });

  // 켤 때마다 바뀌는 키라서 senderId로 기기를 되짚을 수 없다.
  const secret = randomBytes(32);
  const sentAt = new Map();
  const reports = new Map();
  const mutedUntil = new Map();

  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [id, times] of sentAt) {
      if (now - times.at(-1) > RATE_MS) sentAt.delete(id);
    }
    for (const [id, until] of mutedUntil) {
      if (until < now) mutedUntil.delete(id);
    }
    for (const [id, report] of reports) {
      if (now - report.at > MUTE_MS) reports.delete(id);
    }
  }, 60_000);
  cleanup.unref();
  httpServer.on('close', () => clearInterval(cleanup));

  io.use((socket, next) => {
    const { deviceId } = socket.handshake.auth;
    if (typeof deviceId !== 'string' || !/^[\w-]{8,64}$/.test(deviceId)) {
      return next(new Error('BAD_DEVICE'));
    }
    socket.data.senderId = createHmac('sha256', secret)
      .update(deviceId)
      .digest('hex')
      .slice(0, 16);
    return next();
  });

  io.on('connection', (socket) => {
    const { senderId } = socket.data;

    socket.on('send', (raw, ack) => {
      if (typeof ack !== 'function') return;
      const fail = (message) => ack({ ok: false, message });
      const text = typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : '';
      if (!text || text.length > MAX_TEXT) {
        fail(`1~${MAX_TEXT}자로 적어 주세요.`);
        return;
      }
      const now = Date.now();
      if (mutedUntil.get(senderId) > now) {
        fail('신고가 쌓여 잠시 말할 수 없어요.');
        return;
      }
      const recent = (sentAt.get(senderId) ?? []).filter((at) => now - at < RATE_MS);
      if (recent.length >= RATE_COUNT) {
        fail('조금 천천히 보내 주세요.');
        return;
      }
      const reason = rejectReason(text);
      if (reason) {
        fail(reason);
        return;
      }
      sentAt.set(senderId, [...recent, now]);
      io.emit('bubble', { id: randomUUID(), senderId, text });
      ack({ ok: true });
    });

    socket.on('report', (targetId) => {
      if (typeof targetId !== 'string' || !/^[0-9a-f]{16}$/.test(targetId)) return;
      if (targetId === senderId) return;
      const report = reports.get(targetId) ?? { by: new Set() };
      report.by.add(senderId);
      report.at = Date.now();
      reports.set(targetId, report);
      if (report.by.size >= REPORTS_TO_MUTE) {
        mutedUntil.set(targetId, Date.now() + MUTE_MS);
        reports.delete(targetId);
      }
    });
  });

  return io;
}
