// Vercel serverless entry point – re-exports the Express app from server.ts
// All /api/* requests are routed here by vercel.json
export { app as default } from '../server.ts';
