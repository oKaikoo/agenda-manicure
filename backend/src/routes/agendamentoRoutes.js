import express from 'express';
import { listarAgendamentos, buscarAgendamento, cadastrarAgendamento, atualizarAgendamento, atualizarStatus } from '../controllers/agendamentoController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', listarAgendamentos);
router.get('/:id', buscarAgendamento);
router.post('/', cadastrarAgendamento);
router.put('/:id', atualizarAgendamento);
router.patch('/:id/status', atualizarStatus);

export default router;
