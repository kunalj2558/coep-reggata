import express, { Request, Response } from 'express';
import cors from 'cors';
import { z } from 'zod';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// In-memory data store for Regatta 99
const inMemoryData = {
  passes: [
    { passId: 'REG99-ML-1928', fullName: 'COEP Alumni Squad', category: 'Alumni', status: 'valid' },
    { passId: 'REG99-ML-1042', fullName: 'Tanmayee Joshi', category: 'Student', status: 'valid' }
  ],
  inquiries: [] as any[],
  volunteers: [] as any[],
};

// Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'online',
    event: '99th COEP Boat Club Regatta',
    theme: 'FORGED IN GLORY — A LEGACY BEYOND TIME',
    timestamp: new Date().toISOString()
  });
});

// Pass Verification API
app.get('/api/passes/verify/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const pass = inMemoryData.passes.find(p => p.passId.toLowerCase() === id.toLowerCase());
  if (pass) {
    res.json({ valid: true, pass });
  } else {
    res.status(404).json({ valid: false, message: 'Pass not found or revoked' });
  }
});

// Pass Creation API
const passSchema = z.object({
  fullName: z.string().min(2),
  affiliation: z.enum(['Student', 'Alumni', 'Faculty', 'Guest', 'VIP']),
  email: z.string().email(),
  phone: z.string().optional(),
  enclosure: z.string(),
});

app.post('/api/passes/issue', (req: Request, res: Response) => {
  const result = passSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.format() });
  }

  const passSerial = `REG99-ML-${Math.floor(1000 + Math.random() * 9000)}`;
  const newPass = {
    passId: passSerial,
    ...result.data,
    status: 'valid' as const,
    issuedAt: new Date().toISOString()
  };

  inMemoryData.passes.push(newPass as any);
  res.status(201).json({ success: true, pass: newPass });
});

// Corporate Inquiry API
const inquirySchema = z.object({
  name: z.string().min(2),
  company: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  tier: z.string(),
  message: z.string().optional()
});

app.post('/api/inquiries', (req: Request, res: Response) => {
  const result = inquirySchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.format() });
  }

  const newInq = { id: Date.now(), ...result.data, receivedAt: new Date().toISOString() };
  inMemoryData.inquiries.push(newInq);
  res.status(201).json({ success: true, inquiry: newInq });
});

// Start Server if run directly
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[Regatta 99 API] Running on port ${PORT}`);
  });
}

export default app;
