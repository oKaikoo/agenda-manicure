import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../services/api";
import "./Clientes.css";

function Clientes() {
  const navigate = useNavigate();

  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [pesquisa, setPesquisa] = useState("");

  const [editando, setEditando] = useState(null);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [salvando, setSalvando] = useState(false);

  const token = localStorage.getItem("token");

  const carregarClientes = useCallback(async () => {
    try {
      const resposta = await fetch(`${API_URL}/clientes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Erro ao carregar clientes.");
      }

      setClientes(Array.isArray(dados) ? dados : dados.clientes || []);
      setErro("");
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }, [token]);

  useEffect(() => {
    Promise.resolve().then(() => carregarClientes());
  }, [carregarClientes]);

  function limparFormulario() {
    setNome("");
    setTelefone("");
    setEndereco("");
    setEditando(null);
  }

  function prepararEdicao(cliente) {
    setEditando(cliente.id);
    setNome(cliente.nome);
    setTelefone(cliente.telefone);
    setEndereco(cliente.endereco || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvarCliente(event) {
    event.preventDefault();

    try {
      setSalvando(true);
      setErro("");

      const metodo = editando ? "PUT" : "POST";
      const url = editando
        ? `${API_URL}/clientes/${editando}`
        : `${API_URL}/clientes`;

      const resposta = await fetch(url, {
        method: metodo,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome,
          telefone,
          endereco,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Erro ao salvar cliente.");
      }

      limparFormulario();
      await carregarClientes();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  async function excluirCliente(id) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir esta cliente?",
    );

    if (!confirmar) return;

    try {
      setErro("");

      const resposta = await fetch(`${API_URL}/clientes/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Erro ao excluir cliente.");
      }

      await carregarClientes();
    } catch (error) {
      setErro(error.message);
    }
  }

  function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/");
  }

  const clientesFiltradas = clientes.filter((cliente) => {
    const termo = pesquisa.toLowerCase();

    return (
      cliente.nome.toLowerCase().includes(termo) ||
      cliente.telefone.includes(termo)
    );
  });

  return (
    <div className="clientes-layout">
      <aside className="clientes-sidebar">
        <div className="clientes-logo">
          <span>✿</span>
          <h2>Agenda Digital</h2>
          <p>Manicure</p>
        </div>

        <nav className="clientes-menu">
          <button onClick={() => navigate("/inicio")}>Visão geral</button>

          <button className="ativo">Clientes</button>

          <button onClick={() => navigate("/agendamentos")}>
            Agendamentos
          </button>
        </nav>

        <button className="clientes-sair" onClick={sair}>
          Sair
        </button>
      </aside>

      <main className="clientes-conteudo">
        <header className="clientes-cabecalho">
          <div>
            <p className="clientes-subtitulo">CADASTROS</p>
            <h1>Clientes</h1>
            <p>Gerencie as informações das suas clientes.</p>
          </div>

          <span className="clientes-total">
            {clientes.length} {clientes.length === 1 ? "cliente" : "clientes"}
          </span>
        </header>

        {erro && <div className="clientes-erro">{erro}</div>}

        <section className="clientes-formulario">
          <div className="clientes-titulo-form">
            <h2>{editando ? "Editar cliente" : "Nova cliente"}</h2>
            <p>Preencha os dados abaixo.</p>
          </div>

          <form onSubmit={salvarCliente}>
            <div className="clientes-campos">
              <label>
                Nome
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Nome da cliente"
                  required
                />
              </label>

              <label>
                Telefone
                <input
                  type="tel"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(21) 99999-9999"
                  required
                />
              </label>

              <label className="campo-endereco">
                Endereço
                <input
                  type="text"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, número, bairro..."
                />
              </label>
            </div>

            <div className="clientes-acoes-form">
              {editando && (
                <button
                  type="button"
                  className="botao-cancelar"
                  onClick={limparFormulario}
                >
                  Cancelar
                </button>
              )}

              <button
                type="submit"
                className="botao-salvar"
                disabled={salvando}
              >
                {salvando
                  ? "Salvando..."
                  : editando
                    ? "Salvar alterações"
                    : "Cadastrar cliente"}
              </button>
            </div>
          </form>
        </section>

        <section className="clientes-lista">
          <div className="clientes-lista-cabecalho">
            <div>
              <h2>Suas clientes</h2>
              <p>Lista de clientes cadastradas.</p>
            </div>

            <input
              className="clientes-pesquisa"
              type="search"
              placeholder="Buscar cliente..."
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
            />
          </div>

          {carregando ? (
            <p className="clientes-vazio">Carregando clientes...</p>
          ) : clientesFiltradas.length === 0 ? (
            <p className="clientes-vazio">Nenhuma cliente encontrada.</p>
          ) : (
            <div className="clientes-tabela-container">
              <table className="clientes-tabela">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Telefone</th>
                    <th>Endereço</th>
                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {clientesFiltradas.map((cliente) => (
                    <tr key={cliente.id}>
                      <td>{cliente.nome}</td>
                      <td>{cliente.telefone}</td>
                      <td>{cliente.endereco || "Não informado"}</td>
                      <td>
                        <div className="clientes-botoes">
                          <button
                            className="botao-editar"
                            onClick={() => prepararEdicao(cliente)}
                          >
                            Editar
                          </button>

                          <button
                            className="botao-excluir"
                            onClick={() => excluirCliente(cliente.id)}
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Clientes;
