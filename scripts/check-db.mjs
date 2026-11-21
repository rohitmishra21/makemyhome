// Verifies MONGODB_URI in .env.local can reach MongoDB Atlas.
// Usage: npm run check:db
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is empty. Fill it in .env.local (see .env.example).");
  process.exit(1);
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const { databaseName } = mongoose.connection.db;
  await mongoose.connection.db.admin().ping();
  console.log(`Connected to MongoDB. Database: "${databaseName}"`);
} catch (error) {
  console.error("Could not connect to MongoDB:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
