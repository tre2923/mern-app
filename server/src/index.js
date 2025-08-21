import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config();

const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;
const DATA_MODE = process.env.DATA_MODE || 'mongo'; // 'fake' or 'mongo'
const USE_IN_MEMORY = (process.env.MONGODB_URI ? false : true);

let mongoClient; // Will hold the connected MongoClient instance
let database; // Will hold the connected DB instance

// Simple in-process data for DATA_MODE=fake
const inMemorySteps = [
  { _id: 1, step: 1, value: 'A' },
  { _id: 2, step: 2, value: 'B' },
  { _id: 3, step: 3, value: 'C' },
];

async function startMongo() {
  if (!USE_IN_MEMORY) {
    const mongoUri = process.env.MONGODB_URI;
    mongoClient = new MongoClient(mongoUri);
    await mongoClient.connect();
    database = mongoClient.db(process.env.MONGODB_DB || 'app');
    return;
  }

  const memoryServer = await MongoMemoryServer.create();
  const mongoUri = memoryServer.getUri();
  mongoClient = new MongoClient(mongoUri);
  await mongoClient.connect();
  database = mongoClient.db('app');
}

async function seedData() {
  const steps = database.collection('steps');
  const count = await steps.countDocuments();
  if (count === 0) {
    await steps.insertMany([
      { _id: 1, step: 1, value: 'A' },
      { _id: 2, step: 2, value: 'B' },
      { _id: 3, step: 3, value: 'C' },
    ]);
  }
}

function createServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Get a specific step
  app.get('/api/step/:step', async (req, res) => {
    try {
      const stepNumber = Number(req.params.step);
      if (!Number.isFinite(stepNumber)) {
        res.status(400).json({ error: 'Invalid step parameter' });
        return;
      }

      if (DATA_MODE === 'fake') {
        const doc = inMemorySteps.find((s) => s.step === stepNumber);
        if (!doc) {
          res.status(404).json({ error: 'Step not found' });
          return;
        }
        res.json(doc);
        return;
      }

      const doc = await database.collection('steps').findOne({ step: stepNumber });
      if (!doc) {
        res.status(404).json({ error: 'Step not found' });
        return;
      }
      res.json(doc);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error handling /api/step/:step', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  // Optional: get all steps
  app.get('/api/steps', async (_req, res) => {
    try {
      if (DATA_MODE === 'fake') {
        const docs = [...inMemorySteps].sort((a, b) => a.step - b.step);
        res.json(docs);
        return;
      }
      const docs = await database.collection('steps').find({}).sort({ step: 1 }).toArray();
      res.json(docs);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error handling /api/steps', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  return app;
}

async function main() {
  if (DATA_MODE !== 'fake') {
    await startMongo();
    await seedData();
  }
  const app = createServer();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

main().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server', error);
  process.exit(1);
});

