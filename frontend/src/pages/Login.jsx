import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../services/api';
import './Login.css';

function Login({ onLogin }) {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        setErro('');
        setCarregando(true);

        try {
            const resposta = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, senha })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(dados.mensagem || 'Erro ao realizar login.');
            }

            localStorage.setItem('token', dados.token);
            localStorage.setItem('usuario', JSON.stringify(dados.usuario));

            onLogin(dados.token);

            navigate('/inicio');

        } catch (error) {
            setErro(error.message);
        } finally {
            setCarregando(false);
        }
    };

    return (
        <main className="login-container">
            <section className="login-card">

                <div className="login-logo">
                    <span>✿</span>
                </div>

                <h1>Agenda Digital</h1>
                <p className="login-subtitle">
                    Organize seus atendimentos com facilidade.
                </p>

                <form onSubmit={handleLogin}>

                    <div className="form-group">
                        <label htmlFor="email">E-mail</label>

                        <input
                            id="email"
                            type="email"
                            placeholder="Digite seu e-mail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="senha">Senha</label>

                        <input
                            id="senha"
                            type="password"
                            placeholder="Digite sua senha"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            required
                        />
                    </div>

                    {erro && (
                        <p className="login-error">{erro}</p>
                    )}

                    <button type="submit" disabled={carregando}>
                        {carregando ? 'Entrando...' : 'Entrar'}
                    </button>

                </form>

                <p className="login-footer">
                    Sua rotina de atendimentos, mais organizada.
                </p>

            </section>
        </main>
    );
}

export default Login;
