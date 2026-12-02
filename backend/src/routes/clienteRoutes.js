import express from 'express';
import { listarClientes, buscarCliente, cadastrarCliente, atualizarCliente, excluirCliente} from '../controllers/clienteController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', listarClientes);
router.get('/:id', buscarCliente);
router.post('/', cadastrarCliente);
router.put('/:id', atualizarCliente);
router.delete('/:id', excluirCliente);

export default router;
