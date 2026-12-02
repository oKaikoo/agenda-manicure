import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../services/api';
import './Inicio.css';

function Inicio() {
    const [agendamentos, setAgendamentos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const navigate = useNavigate();

    useEffect(() => {
        const buscarAgendamentos = async () => {
            try {
                const token = localStorage.getItem('token');

                const resposta = await fetch(`${API_URL}/agendamentos`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const dados = await resposta.json();

                if (!resposta.ok) {
                    throw new Error(
                        dados.mensagem || 'Erro ao carregar agendamentos.'
                    );
                }

                setAgendamentos(dados);

            } catch (error) {
                setErro(error.message);
            } finally {
                setCarregando(false);
            }
        };

        buscarAgendamentos();
    }, []);

    const sair = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        navigate('/');
    };

    const hoje = new Date().toLocaleDateString('en-CA');

    const agendamentosHoje = agendamentos.filter((item) => {
        const data = typeof item.data === 'string'
            ? item.data.slice(0, 10)
            : '';

        return data === hoje && item.status !== 'cancelado';
    });

    const proximosAgendamentos = [...agendamentos]
        .filter((item) => {
            const data = typeof item.data === 'string'
                ? item.data.slice(0, 10)
                : '';

            return data >= hoje && item.status === 'agendado';
        })
        .sort((a, b) => {
            const dataA = `${a.data} ${a.horario}`;
            const dataB = `${b.data} ${b.horario}`;

            return dataA.localeCompare(dataB);
        })
        .slice(0, 5);

    const formatarData = (data) => {
        if (typeof data !== 'string') return '';

        const [ano, mes, dia] = data.slice(0, 10).split('-');

        return `${dia}/${mes}/${ano}`;
    };

    return (
        <main className="inicio-container">

            <aside className="sidebar">
                <div className="sidebar-logo">
                    ✿ Agenda Digital
                </div>

                <nav className="sidebar-menu">
                    <button className="active">
                        Visão geral
                    </button>

                    <button onClick={() => navigate('/clientes')}>
                        Clientes
                    </button>

                    <button onClick={() => navigate('/agendamentos')}>
                        Agendamentos
                    </button>

                    <button className="sidebar-logout" onClick={sair}>
                        Sair
                    </button>
                </nav>
            </aside>

            <section className="main-content">

                <header className="dashboard-header">
                    <div>
                        <h1>Olá, {usuario?.nome}!</h1>
                        <p>Acompanhe seus atendimentos.</p>
                    </div>

                    <div className="dashboard-date">
                        {new Date().toLocaleDateString('pt-BR')}
                    </div>
                </header>

                <section className="dashboard-cards">

                    <article className="dashboard-card">
                        <p>Atendimentos de hoje</p>
                        <h2>
                            {carregando ? '...' : agendamentosHoje.length}
                        </h2>
                    </article>

                    <article className="dashboard-card">
                        <p>Próximos agendamentos</p>
                        <h2>
                            {carregando ? '...' : proximosAgendamentos.length}
                        </h2>
                    </article>

                    <article className="dashboard-card">
                        <p>Total de clientes atendidas</p>
                        <h2>
                            {new Set(
                                agendamentos
                                    .filter(item => item.status === 'concluido')
                                    .map(item => item.cliente_id)
                            ).size}
                        </h2>
                    </article>

                </section>

                <section className="dashboard-section">
                    <h2>Próximos atendimentos</h2>

                    {carregando && (
                        <p className="dashboard-message">
                            Carregando agendamentos...
                        </p>
                    )}

                    {erro && (
                        <p className="dashboard-error">{erro}</p>
                    )}

                    {!carregando && !erro && proximosAgendamentos.length === 0 && (
                        <p className="dashboard-message">
                            Nenhum agendamento futuro encontrado.
                        </p>
                    )}

                    {!carregando && proximosAgendamentos.map((item) => (
                        <article className="appointment-item" key={item.id}>

                            <div className="appointment-info">
                                <strong>{item.cliente_nome}</strong>

                                <span>{item.servico}</span>

                                <br />

                                <span>{formatarData(item.data)}</span>

                                <br />

                                <span>{item.endereco}</span>

                                <br />

                                <span className="appointment-status">
                                    {item.status}
                                </span>
                            </div>

                            <div className="appointment-time">
                                {String(item.horario).slice(0, 5)}
                            </div>

                        </article>
                    ))}
                </section>

            </section>
        </main>
    );
}

export default Inicio;
