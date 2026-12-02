import express from 'express';
import pool from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import { authMiddleware } from './middlewares/authMiddleware.js';
import clienteRoutes from './routes/clienteRoutes.js';
import agendamentoRoutes from './routes/agendamentoRoutes.js';
import cors from 'cors';

const app = express();

app.use(express.json());
app.use(cors());
app.use('/auth', authRoutes);
app.use('/clientes', clienteRoutes);
app.use('/agendamentos', agendamentoRoutes);

app.get('/teste-banco', async (req, res) => {
    try {
        const [resultado] = await pool.query('SELECT 1 + 1 AS resultado');

        res.json({
            mensagem: 'Conexão com o banco funcionando!',
            resultado: resultado[0].resultado
        });
    } catch(error) {
        console.error(error);
        res.status(500).json({ mensagem: 'Erro ao se conectar com o banco de dados.' });
    }
});

app.get('/perfil', authMiddleware, (req, res) => {
    res.json({
        message: 'Acesso autorizado!',
        usuario: req.usuario
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});