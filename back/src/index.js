import 'dotenv/config';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { attachChat } from './chat.js';
import { findSchool, searchSchools } from './schools.js';
import { fetchTimetable } from './timetable.js';

export function createApp() {
  const app = express();
  // Railway 프록시 뒤에서 실제 접속 IP로 제한을 건다.
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors());

  app.get('/health', (_req, res) => res.json({ success: true }));

  // 한 학교 와이파이(IP 하나)에서 여러 명이 쓰므로 넉넉하게 둔다.
  app.use('/api', rateLimit({ windowMs: 60_000, limit: 300 }));

  app.get('/api/schools/search', (req, res) => {
    res.json({ success: true, data: searchSchools(req.query.q) });
  });

  app.get('/api/timetable', async (req, res) => {
    const school = findSchool(req.query.schoolId);
    const { grade, classNumber } = req.query;
    if (!school || !/^[1-3]$/.test(grade) || !/^\d{1,2}$/.test(classNumber)) {
      return res
        .status(400)
        .json({ success: false, message: '학교·학년·반을 확인해 주세요.' });
    }
    try {
      const timetable = await fetchTimetable({ school, grade, classNumber });
      return res.json({ success: true, data: { timetable } });
    } catch (error) {
      console.error('[timetable] NEIS 조회 실패:', error?.message || error);
      return res.status(502).json({
        success: false,
        message: '학교 시간표를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
      });
    }
  });

  return app;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const server = createServer(createApp());
  attachChat(server);
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => console.log(`listening on ${port}`));
}
