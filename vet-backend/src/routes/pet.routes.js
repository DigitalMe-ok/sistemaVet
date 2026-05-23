import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { handleUpload } from '../middlewares/upload.middleware.js';
import { petValidator } from '../validators/entities.validators.js';
import { getPets, getPetById, createPet, updatePet, deletePet } from '../controllers/pet.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', getPets);
router.get('/:id', getPetById);
router.post('/', handleUpload, petValidator, validate, createPet);
router.put('/:id', handleUpload, validate, updatePet);
router.delete('/:id', deletePet);

export default router;
