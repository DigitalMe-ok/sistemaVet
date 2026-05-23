import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { ownerValidator } from '../validators/entities.validators.js';
import { getOwners, getOwnerById, createOwner, updateOwner, deleteOwner } from '../controllers/owner.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', getOwners);
router.get('/:id', getOwnerById);
router.post('/', ownerValidator, validate, createOwner);
router.put('/:id', ownerValidator, validate, updateOwner);
router.delete('/:id', deleteOwner);

export default router;
