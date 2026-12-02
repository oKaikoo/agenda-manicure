import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../services/api";
import "./Agendamentos.css";

function Agendamentos() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [agendamentos, setAgendamentos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [filtroData, setFiltroData] = useState(dataLocal());

  const [editando, setEditando] = useState(null);
  const [clienteId, setClienteId] = useState("");
  const [servico, setServico] = useState("");
  const [data, setData] = useState(dataLocal());
  const [horario, setHorario] = useState("");
  const [duracao, setDuracao] = useState("60");
  const [endereco, setEndereco] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [salvando, setSalvando] = useState(false);

  const [mesExibido, setMesExibido] = useState(() => {
    const hoje = new Date();
    return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  });

  function dataLocal() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  }

  function formatarDataISO(ano, mes, dia) {
    return `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
  }

  function mudarMes(direcao) {
    setMesExibido((mesAtual) => {
      return new Date(mesAtual.getFullYear(), mesAtual.getMonth() + direcao, 1);
    });
  }

  function selecionarDia(dia) {
    const dataSelecionada = formatarDataISO(
      mesExibido.getFullYear(),
      mesExibido.getMonth(),
      dia,
    );

    setFiltroData(dataSelecionada);
  }

  function nomeMes(data) {
    return data.toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
    });
  }

  const carregarAgendamentos = useCallback(async () => {
    try {
      const resposta = await fetch(`${API_URL}/agendamentos`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Erro ao carregar agendamentos.");
      }

      setAgendamentos(Array.isArray(dados) ? dados : dados.agendamentos || []);
    } catch (error) {
      setErro(error.message);
    }
  }, [token]);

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
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }, [token]);

  useEffect(() => {
    Promise.resolve().then(() => {
      carregarClientes();
      carregarAgendamentos();
    });
  }, [carregarClientes, carregarAgendamentos]);

  function limparFormulario() {
    setClienteId("");
    setServico("");
    setData(dataLocal());
    setHorario("");
    setDuracao("60");
    setEndereco("");
    setObservacoes("");
    setEditando(null);
  }

  function prepararEdicao(agendamento) {
    setEditando(agendamento.id);
    setClienteId(String(agendamento.cliente_id));
    setServico(agendamento.servico);
    setData(agendamento.data.slice(0, 10));
    setHorario(agendamento.horario.slice(0, 5));
    setDuracao(String(agendamento.duracao_minutos));
    setEndereco(agendamento.endereco);
    setObservacoes(agendamento.observacoes || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function salvarAgendamento(event) {
    event.preventDefault();

    try {
      setSalvando(true);
      setErro("");

      const metodo = editando ? "PUT" : "POST";
      const url = editando
        ? `${API_URL}/agendamentos/${editando}`
        : `${API_URL}/agendamentos`;

      const resposta = await fetch(url, {
        method: metodo,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cliente_id: Number(clienteId),
          servico,
          data,
          horario,
          duracao_minutos: Number(duracao),
          endereco,
          observacoes,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Erro ao salvar agendamento.");
      }

      limparFormulario();
      setFiltroData(data);
      await carregarAgendamentos();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  async function alterarStatus(id, status) {
    const mensagem =
      status === "concluido"
        ? "Deseja marcar este atendimento como concluído?"
        : "Deseja cancelar este agendamento?";

    if (!window.confirm(mensagem)) return;

    try {
      setErro("");

      const resposta = await fetch(`${API_URL}/agendamentos/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Erro ao atualizar status.");
      }

      await carregarAgendamentos();
    } catch (error) {
      setErro(error.message);
    }
  }

  function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    navigate("/");
  }

  const agendamentosDoDia = agendamentos
    .filter((item) => item.data.slice(0, 10) === filtroData)
    .sort((a, b) => a.horario.localeCompare(b.horario));

  function formatarData(valor) {
    const [ano, mes, dia] = valor.slice(0, 10).split("-");
    return `${dia}/${mes}/${ano}`;
  }

  function nomeStatus(status) {
    const nomes = {
      agendado: "Agendado",
      concluido: "Concluído",
      cancelado: "Cancelado",
    };

    return nomes[status] || status;
  }

  const anoAtual = mesExibido.getFullYear();
  const mesAtual = mesExibido.getMonth();

  const primeiroDiaSemana = new Date(anoAtual, mesAtual, 1).getDay();

  const quantidadeDias = new Date(anoAtual, mesAtual + 1, 0).getDate();

  const espacosIniciais = (primeiroDiaSemana + 6) % 7;

  const diasCalendario = [
    ...Array(espacosIniciais).fill(null),
    ...Array.from({ length: quantidadeDias }, (_, index) => index + 1),
  ];

  function temAgendamentoNoDia(dia) {
    const data = formatarDataISO(anoAtual, mesAtual, dia);

    return agendamentos.some((item) => {
      return item.data.slice(0, 10) === data && item.status !== "cancelado";
    });
  }

  return (
    <div className="agendamentos-layout">
      <aside className="agendamentos-sidebar">
        <div className="agendamentos-logo">
          <span>✿</span>
          <h2>Agenda Digital</h2>
          <p>Manicure</p>
        </div>

        <nav className="agendamentos-menu">
          <button onClick={() => navigate("/inicio")}>Visão geral</button>

          <button onClick={() => navigate("/clientes")}>Clientes</button>

          <button className="ativo">Agendamentos</button>
        </nav>

        <button className="agendamentos-sair" onClick={sair}>
          Sair
        </button>
      </aside>

      <main className="agendamentos-conteudo">
        <header className="agendamentos-cabecalho">
          <div>
            <p className="agendamentos-subtitulo">ORGANIZAÇÃO</p>
            <h1>Agendamentos</h1>
            <p>Organize os atendimentos das suas clientes.</p>
          </div>
        </header>

        {erro && <div className="agendamentos-erro">{erro}</div>}

        <section className="agendamentos-formulario">
          <div className="agendamentos-titulo-form">
            <h2>{editando ? "Editar agendamento" : "Novo agendamento"}</h2>
            <p>Preencha as informações do atendimento.</p>
          </div>

          <form onSubmit={salvarAgendamento}>
            <div className="agendamentos-campos">
              <label>
                Cliente
                <select
                  value={clienteId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setClienteId(id);

                    const cliente = clientes.find(
                      (item) => String(item.id) === id,
                    );

                    if (cliente?.endereco) {
                      setEndereco(cliente.endereco);
                    }
                  }}
                  required
                >
                  <option value="">Selecione uma cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nome}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Serviço
                <input
                  type="text"
                  value={servico}
                  onChange={(e) => setServico(e.target.value)}
                  placeholder="Ex.: Manicure e pedicure"
                  required
                />
              </label>

              <label>
                Data
                <input
                  type="date"
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  required
                />
              </label>

              <label>
                Horário
                <input
                  type="time"
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  required
                />
              </label>

              <label>
                Duração
                <select
                  value={duracao}
                  onChange={(e) => setDuracao(e.target.value)}
                  required
                >
                  <option value="30">30 minutos</option>
                  <option value="60">1 hora</option>
                  <option value="90">1 hora e 30 minutos</option>
                  <option value="120">2 horas</option>
                  <option value="150">2 horas e 30 minutos</option>
                  <option value="180">3 horas</option>
                </select>
              </label>

              <label className="agendamento-endereco">
                Endereço do atendimento
                <input
                  type="text"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua, número, bairro..."
                  required
                />
              </label>

              <label className="agendamento-observacoes">
                Observações
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Detalhes importantes sobre o atendimento..."
                  rows="3"
                />
              </label>
            </div>

            <div className="agendamentos-acoes-form">
              {editando && (
                <button
                  type="button"
                  className="agendamento-botao-cancelar"
                  onClick={limparFormulario}
                >
                  Descartar edição
                </button>
              )}

              <button
                type="submit"
                className="agendamento-botao-salvar"
                disabled={salvando || clientes.length === 0}
              >
                {salvando
                  ? "Salvando..."
                  : editando
                    ? "Salvar alterações"
                    : "Cadastrar agendamento"}
              </button>
            </div>
          </form>

          {clientes.length === 0 && !carregando && (
            <p className="agendamentos-aviso">
              Cadastre uma cliente antes de criar um agendamento.
            </p>
          )}
        </section>

        <section className="calendario-container">
          <div className="calendario-cabecalho">
            <div>
              <h2>Calendário</h2>
              <p>Selecione um dia para consultar os atendimentos.</p>
            </div>

            <div className="calendario-navegacao">
              <button type="button" onClick={() => mudarMes(-1)}>
                ‹
              </button>
              <h3>{nomeMes(mesExibido)}</h3>
              <button type="button" onClick={() => mudarMes(1)}>
                ›
              </button>
            </div>
          </div>

          <div className="calendario-grade">
            {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((dia) => (
              <div className="calendario-dia-semana" key={dia}>
                {dia}
              </div>
            ))}

            {diasCalendario.map((dia, index) => {
              if (dia === null) {
                return (
                  <div
                    className="calendario-dia vazio"
                    key={`vazio-${index}`}
                  />
                );
              }

              const dataDoDia = formatarDataISO(anoAtual, mesAtual, dia);
              const selecionado = filtroData === dataDoDia;
              const possuiAgendamento = temAgendamentoNoDia(dia);

              return (
                <button
                  type="button"
                  key={dia}
                  className={`calendario-dia ${selecionado ? "selecionado" : ""}`}
                  onClick={() => selecionarDia(dia)}
                >
                  <span>{dia}</span>

                  {possuiAgendamento && (
                    <span className="calendario-indicador" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="calendario-legenda">
            <span className="calendario-indicador" />
            Dia com atendimento agendado
          </div>
        </section>

        <section className="agendamentos-lista">
          <div className="agendamentos-lista-cabecalho">
            <div>
              <h2>Agenda do dia</h2>
              <p>Atendimentos de {formatarData(filtroData)}.</p>
            </div>

          </div>

          {carregando ? (
            <p className="agendamentos-vazio">Carregando agendamentos...</p>
          ) : agendamentosDoDia.length === 0 ? (
            <p className="agendamentos-vazio">
              Nenhum atendimento encontrado para {formatarData(filtroData)}.
            </p>
          ) : (
            <div className="agendamentos-tabela-container">
              <table className="agendamentos-tabela">
                <thead>
                  <tr>
                    <th>Horário</th>
                    <th>Cliente</th>
                    <th>Serviço</th>
                    <th>Duração</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {agendamentosDoDia.map((item) => (
                    <tr key={item.id}>
                      <td>{item.horario.slice(0, 5)}</td>
                      <td>{item.cliente_nome}</td>
                      <td>{item.servico}</td>
                      <td>{item.duracao_minutos} min</td>
                      <td>
                        <span
                          className={`status-agendamento status-${item.status}`}
                        >
                          {nomeStatus(item.status)}
                        </span>
                      </td>
                      <td>
                        <div className="agendamentos-botoes">
                          {item.status === "agendado" && (
                            <>
                              <button
                                className="agendamento-editar"
                                onClick={() => prepararEdicao(item)}
                              >
                                Editar
                              </button>

                              <button
                                className="agendamento-concluir"
                                onClick={() =>
                                  alterarStatus(item.id, "concluido")
                                }
                              >
                                Concluir
                              </button>

                              <button
                                className="agendamento-cancelar"
                                onClick={() =>
                                  alterarStatus(item.id, "cancelado")
                                }
                              >
                                Cancelar
                              </button>
                            </>
                          )}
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

export default Agendamentos;
