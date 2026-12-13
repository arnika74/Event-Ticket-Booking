import 'dotenv/config';
import { createApp } from './app';
import { connectDatabase } from './config/db';

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');

  await connectDatabase(uri);
  console.log('Database connected');

  const port = Number(process.env.PORT) || 5000;
  createApp().listen(port, () => console.log(`Server running on port ${port}`));
}

start().catch((error) => {
  console.error('Failed to start:', error.message);
  process.exit(1);
});