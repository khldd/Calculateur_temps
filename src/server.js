import express from 'express';
import dotenv from 'dotenv';
import { computeAuditTime } from './computeAuditTime.js';

dotenv.config();
const app = express();
app.use(express.json());

app.post('/audit-time', async (req, res) => {
  const { standard, employees, productScopes, processingSteps } = req.body;

  if (!standard || typeof employees !== 'number' || !Array.isArray(productScopes) || !Array.isArray(processingSteps)) {
    return res.status(400).json({
      error: 'Provide: standard (string), employees (number), productScopes (string[]), processingSteps (string[])'
    });
  }

  try {
    const result = await computeAuditTime({ standard, employees, productScopes, processingSteps });
    res.json({ auditDuration: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err.message || err) });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on port ${process.env.PORT || 3000}`);
});
