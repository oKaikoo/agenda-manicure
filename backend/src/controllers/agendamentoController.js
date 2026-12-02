import pool from '../config/database.js';

const listarAgendamentos = async (req, res) => {
    try {
        const { data, status, cliente_id } = req.query;

        let sql = `
            SELECT
                a.*,
                c.nome AS cliente_nome,
                c.telefone AS cliente_telefone
            FROM agendamentos a
            INNER JOIN clientes c ON a.cliente_id = c.id
            WHERE a.usuario_id = ?
        `;

        const valores = [req.usuario.id];

        if (data) {
            sql += ' AND a.data = ?';
            valores.push(data);
        }

        if (status) {
            sql += ' AND a.status = ?';
            valores.push(status);
        }

        if (cliente_id) {
            sql += ' AND a.cliente_id = ?';
            valores.push(cliente_id);
        }

        sql += ' ORDER BY a.data ASC, a.horario ASC';

        const [agendamentos] = await pool.query(sql, valores);

        return res.status(200).json(agendamentos);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao listar agendamentos.'
        });
    }
};


const buscarAgendamento = async (req, res) => {
    try {
        const { id } = req.params;

        const [agendamentos] = await pool.query(
            `SELECT
                a.*,
                c.nome AS cliente_nome,
                c.telefone AS cliente_telefone
             FROM agendamentos a
             INNER JOIN clientes c ON a.cliente_id = c.id
             WHERE a.id = ? AND a.usuario_id = ?`,
            [id, req.usuario.id]
        );

        if (agendamentos.length === 0) {
            return res.status(404).json({
                mensagem: 'Agendamento não encontrado.'
            });
        }

        return res.status(200).json(agendamentos[0]);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao buscar agendamento.'
        });
    }
};


const verificarConflito = async (
    data,
    horario,
    duracao,
    usuarioId,
    agendamentoId = null
) => {
    let sql = `
        SELECT id
        FROM agendamentos
        WHERE usuario_id = ?
        AND data = ?
        AND status <> 'cancelado'
        AND TIME(horario) < ADDTIME(?, SEC_TO_TIME(? * 60))
        AND ADDTIME(horario, SEC_TO_TIME(duracao_minutos * 60)) > ?
    `;

    const valores = [
        usuarioId,
        data,
        horario,
        duracao,
        horario
    ];

    if (agendamentoId !== null) {
        sql += ' AND id <> ?';
        valores.push(agendamentoId);
    }

    const [conflitos] = await pool.query(sql, valores);

    return conflitos.length > 0;
};


const cadastrarAgendamento = async (req, res) => {
    try {
        const {
            cliente_id,
            servico,
            data,
            horario,
            duracao_minutos,
            endereco,
            observacoes
        } = req.body;

        if (
            !cliente_id ||
            !servico ||
            !data ||
            !horario ||
            !duracao_minutos ||
            !endereco
        ) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        const duracao = Number(duracao_minutos);

        if (!Number.isInteger(duracao) || duracao <= 0) {
            return res.status(400).json({
                mensagem: 'A duração deve ser um número inteiro maior que zero.'
            });
        }

        const [clientes] = await pool.query(
            'SELECT id FROM clientes WHERE id = ?',
            [cliente_id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        const conflito = await verificarConflito(
            data,
            horario,
            duracao,
            req.usuario.id
        );

        if (conflito) {
            return res.status(409).json({
                mensagem: 'Já existe um agendamento nesse horário.'
            });
        }

        const [resultado] = await pool.query(
            `INSERT INTO agendamentos
            (cliente_id, usuario_id, servico, data, horario,
             duracao_minutos, endereco, observacoes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                cliente_id,
                req.usuario.id,
                servico,
                data,
                horario,
                duracao,
                endereco,
                observacoes || null
            ]
        );

        return res.status(201).json({
            mensagem: 'Agendamento cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao cadastrar agendamento.'
        });
    }
};


const atualizarAgendamento = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            cliente_id,
            servico,
            data,
            horario,
            duracao_minutos,
            endereco,
            observacoes
        } = req.body;

        if (
            !cliente_id ||
            !servico ||
            !data ||
            !horario ||
            !duracao_minutos ||
            !endereco
        ) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        const duracao = Number(duracao_minutos);

        if (!Number.isInteger(duracao) || duracao <= 0) {
            return res.status(400).json({
                mensagem: 'A duração deve ser um número inteiro maior que zero.'
            });
        }

        const [agendamentos] = await pool.query(
            `SELECT id, status FROM agendamentos
             WHERE id = ? AND usuario_id = ?`,
            [id, req.usuario.id]
        );

        if (agendamentos.length === 0) {
            return res.status(404).json({
                mensagem: 'Agendamento não encontrado.'
            });
        }

        if (agendamentos[0].status === 'cancelado') {
            return res.status(400).json({
                mensagem: 'Não é possível editar um agendamento cancelado.'
            });
        }

        const [clientes] = await pool.query(
            'SELECT id FROM clientes WHERE id = ?',
            [cliente_id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        const conflito = await verificarConflito(
            data,
            horario,
            duracao,
            req.usuario.id,
            id
        );

        if (conflito) {
            return res.status(409).json({
                mensagem: 'Já existe outro agendamento nesse horário.'
            });
        }

        await pool.query(
            `UPDATE agendamentos
             SET cliente_id = ?,
                 servico = ?,
                 data = ?,
                 horario = ?,
                 duracao_minutos = ?,
                 endereco = ?,
                 observacoes = ?
             WHERE id = ? AND usuario_id = ?`,
            [
                cliente_id,
                servico,
                data,
                horario,
                duracao,
                endereco,
                observacoes || null,
                id,
                req.usuario.id
            ]
        );

        return res.status(200).json({
            mensagem: 'Agendamento atualizado com sucesso!'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao atualizar agendamento.'
        });
    }
};


const atualizarStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const statusPermitidos = [
            'agendado',
            'concluido',
            'cancelado'
        ];

        if (!statusPermitidos.includes(status)) {
            return res.status(400).json({
                mensagem: 'Status inválido.'
            });
        }

        const [resultado] = await pool.query(
            `UPDATE agendamentos
             SET status = ?
             WHERE id = ? AND usuario_id = ?`,
            [status, id, req.usuario.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Agendamento não encontrado.'
            });
        }

        return res.status(200).json({
            mensagem: 'Status atualizado com sucesso!'
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            mensagem: 'Erro ao atualizar status.'
        });
    }
};


export {
    listarAgendamentos,
    buscarAgendamento,
    cadastrarAgendamento,
    atualizarAgendamento,
    atualizarStatus
};
