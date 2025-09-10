import express from 'express';
import {
  listHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital
} from '../controllers/hospitalController.js';
import { hospitalFlexibleUploader } from '../middleware/upload.js';

const router = express.Router();

// Basic CRUD routes
router.get('/all', listHospitals);
router.get('/:id', getHospitalById);
router.post('/create', hospitalFlexibleUploader.any(), createHospital);
router.put('/update/:id', hospitalFlexibleUploader.any(), updateHospital);
router.delete('/delete/:id', deleteHospital);

export default router;