import 'dotenv/config';
import mongoose from 'mongoose';

export function useTestDatabase() {
  jest.setTimeout(30000);

  beforeAll(async () => {
    const uri = process.env.TEST_MONGODB_URI;
    // Safety check: the database is wiped after the tests
    if (!uri?.includes('_test')) throw new Error('TEST_MONGODB_URI must point to a _test database');
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    await mongoose.connection.syncIndexes();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
}
