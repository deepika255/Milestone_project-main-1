import mongoose from 'mongoose';

/** Connect to the MongoDB database configured in MONGODB_URI. */
export async function connectDatabase() {
  const connection = await mongoose.connect(process.env.MONGODB_URI);
  console.log(`MongoDB connected: ${connection.connection.host}`);
}
