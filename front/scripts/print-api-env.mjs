/** 지금 설정으로 빌드하면 앱이 어느 서버에 붙는지 보여 준다. 스토어 빌드에 주소가 없으면 여기서 멈춘다. */
import path from 'path';
import { fileURLToPath } from 'url';
import { load } from '@expo/env';
import { resolveApiBaseUrl, resolveAppEnv } from '../config/apiEnv.js';

load(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));

console.log('APP_ENV:', resolveAppEnv());
console.log('서버 주소:', resolveApiBaseUrl());
