import pool from '../config/database.js';

const listarClientes = async (req, res) => {
    try {
        const [clientes] = await pool.query(
            'SELECT * FROM clientes ORDER BY nome ASC'
        );

        return res.status(200).json(clientes);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao listar clientes.'
        });
    }
};

const buscarCliente = async (req, res) => {
    try {
        const { id } = req.params;

        const [clientes] = await pool.query(
            'SELECT * FROM clientes WHERE id = ?',
            [id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        return res.status(200).json(clientes[0]);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao buscar cliente.'
        });
    }
};

const cadastrarCliente = async (req, res) => {
    try {
        const { nome, telefone, endereco } = req.body;

        if (!nome || !telefone) {
            return res.status(400).json({
                mensagem: 'Nome e telefone são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            `INSERT INTO clientes (nome, telefone, endereco)
             VALUES (?, ?, ?)`,
            [nome, telefone, endereco || null]
        );

        return res.status(201).json({
            mensagem: 'Cliente cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao cadastrar cliente.'
        });
    }
};

const atualizarCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, telefone, endereco } = req.body;

        if (!nome || !telefone) {
            return res.status(400).json({
                mensagem: 'Nome e telefone são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            `UPDATE clientes
             SET nome = ?, telefone = ?, endereco = ?
             WHERE id = ?`,
            [nome, telefone, endereco || null, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        return res.status(200).json({
            mensagem: 'Cliente atualizado com sucesso!'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao atualizar cliente.'
        });
    }
};

const excluirCliente = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await pool.query(
            'DELETE FROM clientes WHERE id = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        return res.status(200).json({
            mensagem: 'Cliente excluído com sucesso!'
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensagem: 'Erro ao excluir cliente. Verifique se existem agendamentos vinculados.'
        });
    }
};

export {
    listarClientes,
    buscarCliente,
    cadastrarCliente,
    atualizarCliente,
    excluirCliente
};
