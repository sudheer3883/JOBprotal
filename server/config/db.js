const dns = require('dns');
const mongoose = require('mongoose');

let cachedPromise = null;

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Caches connection promise for serverless environments (e.g. Vercel)
 * and uses public DNS servers for SRV resolution if needed.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  const uri = process.env.MONGO_URI || '';
  if (uri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // Ignore if environment disallows overriding DNS servers
    }
  }

  cachedPromise = mongoose
    .connect(uri)
    .then((conn) => {
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    })
    .catch((error) => {
      cachedPromise = null;
      console.error(`MongoDB Connection Error: ${error.message}`);
      if (!process.env.VERCEL) {
        process.exit(1);
      }
      throw error;
    });

  return cachedPromise;
};

module.exports = connectDB;
