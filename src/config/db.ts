import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB(): Promise<boolean> {
  if (isConnected) {
    return true;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('⚠️ WARNING: MONGODB_URI is not defined in environment variables.');
    console.warn('The API server will run with mock state / in-memory-like response handles where database operations are queried.');
    return false;
  }

  try {
    // Add custom timeouts to prevent hanging on incorrect credentials during initial setups
    await mongoose.connect(uri, {
      connectTimeoutMS: 8000,
      socketTimeoutMS: 45000,
    });
    isConnected = true;
    console.log('✅ Connected to MongoDB Atlas successfully.');
    return true;
  } catch (error) {
    console.error('❌ MongoDB Connection Failure:', error instanceof Error ? error.message : error);
    console.warn('Continuing execution in sandbox fallback mode to prevent developer server from crashing.');
    return false;
  }
}

export function getDBStatus(): { connected: boolean; hasURI: boolean } {
  return {
    connected: isConnected && mongoose.connection.readyState === 1,
    hasURI: !!process.env.MONGODB_URI,
  };
}
