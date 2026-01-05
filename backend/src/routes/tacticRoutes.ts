// backend/src/routes/tacticRoutes.ts
import express from 'express';
import { TacticController } from '../controllers/tacticController';

const router = express.Router();
const tacticController = new TacticController();

router.post('/', tacticController.createTactic.bind(tacticController));
router.get('/', tacticController.getTactics.bind(tacticController));
router.get('/:id', tacticController.getTactic.bind(tacticController));
router.put('/:id', tacticController.updateTactic.bind(tacticController));
router.delete('/:id', tacticController.deleteTactic.bind(tacticController));
router.post('/analyze', tacticController.analyzeNaturalLanguage.bind(tacticController));
router.get('/:id/suggestions', tacticController.getSuggestions.bind(tacticController));

export { router as tacticRoutes };