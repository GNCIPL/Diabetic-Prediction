import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectToDatabase(): Promise<void> {
  const uri = env.mongoUri;
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    // Add options here if needed
  });
}
