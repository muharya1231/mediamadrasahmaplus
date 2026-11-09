import { createApp } from './app';

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '0.0.0.0';

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port.');
}

createApp().listen(port, host, () => {
  console.info(`Media Madrasah web/API server listening on http://${host}:${port}`);
});
