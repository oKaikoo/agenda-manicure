import pool from '../config/database.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const register = async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if(!nome || !email || !senha) {
            return res.status(400).jason({ message: 'Preencha todos os campos.' });
        }

        const [usuarioExistente] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);

        if(usuarioExistente.length > 0) {
            return res.status(409).json({ message: 'Este e-mail já está cadastrado.' });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        await pool.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', [nome, email, senhaHash]);

        return res.status(201).json({ message: 'Usuário cadastrado com sucesso!' });
    
    } catch(error) {
        console.error(error);

        return res.status(500).json({ message: 'Erro ao cadastrar usuário.' });
    } 
};

const login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        if(!email || !senha) {
            return res.status(400).json({ message: 'Informe o email e a senha.' });
        }

        const [usuario] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);

        if(usuario.length === 0) {
            return res.status(404).json({ message: 'Usuário não encontrado.' });
        }

        const senhaValida = await bcrypt.compare(senha, usuario[0].senha);

        if(!senhaValida) {
            return res.status(401).json({ message: 'E-mail ou senha incorretos.' });
        }

        const token = jwt.sign({ id: usuario[0].id, email: usuario[0].email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

        return res.status(200).json({
            message: 'Login realizado com sucesso!',
            token,
            usuario: {
                id: usuario[0].id,
                nome: usuario[0].nome,
                email: usuario[0].email
            }
        });
    
    } catch(error) {
        console.error(error);

        return res.status(500).json({ message: 'Erro ao realizar login.' });
    }
};

export {
    register,
    login
};