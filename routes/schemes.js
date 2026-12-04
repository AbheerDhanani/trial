import express from 'express';
import { loadAllSchemes, loadSchemeById, loadBeneficiaryStats } from '../services/schemeLoader.js';

const router = express.Router();

router.get('/schemes', (req, res) => {
  const schemes = loadAllSchemes();
  res.json({
    count: schemes.length,
    schemes,
  });
});

router.get('/schemes/:id', (req, res) => {
  const scheme = loadSchemeById(req.params.id);
  if (!scheme || scheme.is_active === false) {
    return res.status(404).json({ error: 'Scheme not found' });
  }
  return res.json({ scheme });
});

router.get('/stats', (req, res) => {
  const stats = loadBeneficiaryStats();
  res.json(stats || { schemes: {} });
});

export default router;
