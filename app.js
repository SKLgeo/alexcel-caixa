// SKL Caixa — telas. Feito para quem não tem costume com sistema: poucas telas, botões grandes, palavras do dia a dia.
(function () {
  "use strict";
  const CFG = window.SKL_CAIXA;
  const D = window.Dados;
  const PREF = "sklcx-" + (CFG.slug || "geral") + "-";
  const $ = (id) => document.getElementById(id);
  const conteudo = $("conteudo");

  // ---------------------------------------------------------------- marca
  (function aplicarMarca() {
    const c = CFG.cores || {};
    const r = document.documentElement.style;
    if (c.marca) r.setProperty("--marca", c.marca);
    if (c.marca2) r.setProperty("--marca2", c.marca2);
    if (c.fundo) r.setProperty("--fundo", c.fundo);
    document.title = (CFG.nome || "Caixa") + " · Caixa";
  })();

  // ---------------------------------------------------------------- utilidades
  const h = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const dinheiro = (v) => BRL.format(Number(v) || 0);
  const sem = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const FORMAS = [["dinheiro", "Dinheiro"], ["pix", "PIX"], ["cartao_credito", "Cartão de crédito"], ["cartao_debito", "Cartão de débito"], ["transferencia", "Transferência"], ["outro", "Outro"]];
  const nomeForma = (f) => (FORMAS.find((x) => x[0] === f) || [null, ""])[1];

  function isoLocal(d) { const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); }
  const hoje = () => isoLocal(new Date());
  const somaDias = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return isoLocal(d); };
  const dataObj = (iso) => new Date(iso + "T12:00:00");
  const dataCurta = (iso) => iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) : "";
  const dataBR = (iso) => iso ? dataCurta(iso) + "/" + iso.slice(0, 4) : "";
  function diaPorExtenso(iso) {
    if (iso === hoje()) return "Hoje";
    if (iso === somaDias(hoje(), -1)) return "Ontem";
    const d = dataObj(iso);
    return SEMANA[d.getDay()].replace(/^./, (c) => c.toUpperCase()) + ", " + dataCurta(iso);
  }
  const diasEntre = (a, b) => Math.round((dataObj(b) - dataObj(a)) / 864e5);
  const mesDe = (iso) => iso.slice(0, 7);
  const primeiroDia = (ym) => ym + "-01";
  function ultimoDia(ym) { const [a, m] = ym.split("-").map(Number); return isoLocal(new Date(a, m, 0, 12)); }
  function somaMes(ym, n) { const [a, m] = ym.split("-").map(Number); const d = new Date(a, m - 1 + n, 1, 12); return isoLocal(d).slice(0, 7); }
  const nomeMes = (ym) => MESES[Number(ym.slice(5, 7)) - 1].replace(/^./, (c) => c.toUpperCase()) + " " + ym.slice(0, 4);

  function lerValor(s) {
    s = String(s || "").replace(/[^\d.,]/g, "");
    if (!s) return null;
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    else if (!/^\d+\.\d{1,2}$/.test(s)) s = s.replace(/\./g, "");
    const v = Number(s);
    return isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null;
  }
  const valorParaCampo = (v) => (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const soNumeros = (t) => String(t || "").replace(/\D/g, "");
  function linkWhats(tel, texto) {
    let n = soNumeros(tel);
    if (!n) return null;
    if (n.length <= 11) n = "55" + n;
    return "https://wa.me/" + n + (texto ? "?text=" + encodeURIComponent(texto) : "");
  }
  function primeiroNome(n) { return String(n || "").trim().split(/\s+/)[0] || ""; }

  // ---------------------------------------------------------------- aviso (toast)
  let avisoTimer = null;
  function avisar(texto, opc = {}) {
    const el = $("aviso");
    el.className = "aviso" + (opc.tipo ? " " + opc.tipo : "");
    el.innerHTML = `<span>${h(texto)}</span>` + (opc.acao ? `<button type="button">${h(opc.acao)}</button>` : "");
    el.hidden = false;
    if (opc.acao) el.querySelector("button").onclick = () => { el.hidden = true; opc.aoAcao && opc.aoAcao(); };
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => { el.hidden = true; }, opc.acao ? 7000 : 3500);
  }
  const avisarErro = (e) => avisar((e && e.message) || String(e), { tipo: "ruim" });

  // ---------------------------------------------------------------- folhas (janelas)
  // Uma entrada no histórico enquanto houver janela aberta: o "voltar" do celular fecha a janela de cima.
  const folhasAbertas = [];
  let ignorarPop = false;
  function garantirEntradaFolha() { if (!(history.state && history.state.folha)) history.pushState({ folha: true }, ""); }
  function folha({ titulo, corpo, classe, aoAbrir, cor }) {
    const dlg = document.createElement("dialog");
    dlg.className = "folha" + (classe ? " " + classe : "");
    dlg.innerHTML = `<div class="folha-topo ${cor || ""}"><h2>${h(titulo)}</h2><button type="button" class="folha-x" aria-label="Fechar">✕</button></div>
      <div class="folha-corpo">${corpo}</div>`;
    document.body.appendChild(dlg);
    dlg.querySelector(".folha-x").onclick = () => fecharFolha(dlg);
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); fecharFolha(dlg); });
    dlg.addEventListener("mousedown", (e) => { dlg._fora = e.target === dlg; });
    dlg.addEventListener("click", (e) => { if (e.target === dlg && dlg._fora) fecharFolha(dlg); });
    dlg.showModal();
    folhasAbertas.push(dlg);
    garantirEntradaFolha();
    if (aoAbrir) aoAbrir(dlg);
    return dlg;
  }
  function fecharFolha(dlg, porVoltar) {
    const i = folhasAbertas.indexOf(dlg);
    if (i < 0) return;
    folhasAbertas.splice(i, 1);
    dlg.close();
    dlg.remove();
    if (dlg._aoFechar) dlg._aoFechar();
    if (!porVoltar) {
      // espera um instante: se outra janela abrir logo em seguida, a entrada do histórico continua valendo
      setTimeout(() => { if (!folhasAbertas.length && history.state && history.state.folha) { ignorarPop = true; history.back(); } }, 0);
    }
  }
  window.addEventListener("popstate", () => {
    if (ignorarPop) { ignorarPop = false; return; }
    if (folhasAbertas.length) {
      fecharFolha(folhasAbertas[folhasAbertas.length - 1], true);
      if (folhasAbertas.length) history.pushState({ folha: true }, "");
      return;
    }
    if (E.pagina !== "inicio") ir("inicio", true);
  });

  function confirmar(texto, { sim = "Sim", nao = "Não", perigo = false, titulo = "Confirmar" } = {}) {
    return new Promise((ok) => {
      let resp = false;
      const dlg = folha({
        titulo, classe: "pequena",
        corpo: `<p class="confirma-texto">${h(texto)}</p>
          <div class="botoes-linha"><button class="botao" data-r="nao">${h(nao)}</button>
          <button class="botao ${perigo ? "perigo" : "primario"}" data-r="sim">${h(sim)}</button></div>`,
      });
      dlg._aoFechar = () => ok(resp);
      dlg.querySelector('[data-r="sim"]').onclick = () => { resp = true; fecharFolha(dlg); };
      dlg.querySelector('[data-r="nao"]').onclick = () => fecharFolha(dlg);
    });
  }

  // ---------------------------------------------------------------- estado
  const E = {
    pagina: "inicio", mes: hoje().slice(0, 7), filtro: "tudo", busca: "", pendAba: "receber", pessoasAba: "cliente", pessoasBusca: "",
    contatos: [], porId: new Map(), usadas: [], admin: false, cache: new Map(),
  };
  const nomeContato = (id) => (id && E.porId.get(id) ? E.porId.get(id).nome : "");

  async function carregarContatos() {
    E.contatos = await D.contatos();
    E.porId = new Map(E.contatos.map((c) => [c.id, c]));
  }
  async function carregarUsadas() { E.usadas = await D.descricoesUsadas().catch(() => []); }

  function sugestoes(tipo) {
    const base = (tipo === "entrada" ? CFG.servicos : CFG.compras) || [];
    const conta = new Map();
    for (const m of E.usadas) {
      if (m.tipo !== tipo) continue;
      const k = sem(m.descricao);
      if (!conta.has(k)) conta.set(k, { t: m.descricao.trim(), n: 0 });
      conta.get(k).n++;
    }
    const aprendidas = [...conta.values()].filter((x) => x.n >= 2).sort((a, b) => b.n - a.n).map((x) => x.t);
    const out = [];
    const vistos = new Set();
    for (const t of [...base, ...aprendidas.slice(0, 6)]) {
      const k = sem(t);
      if (vistos.has(k)) continue;
      vistos.add(k); out.push(t);
      if (out.length >= 16) break;
    }
    return out;
  }

  // ---------------------------------------------------------------- navegação
  const PAGINAS = { inicio: paginaInicio, movimentos: paginaMovimentos, pendentes: paginaPendentes, pessoas: paginaPessoas, mais: paginaMais, tutoriais: paginaTutoriais };
  function ir(p, semHistorico) {
    if (!PAGINAS[p]) p = "inicio";
    const mudou = E.pagina !== p;
    E.pagina = p;
    document.querySelectorAll("#menu button").forEach((b) => b.classList.toggle("ativo", b.dataset.ir === (p === "tutoriais" ? "mais" : p)));
    if (mudou && !semHistorico && p !== "inicio") history.pushState({ pagina: p }, "");
    desenhar(true);
  }
  $("menu").addEventListener("click", (e) => { const b = e.target.closest("button[data-ir]"); if (b) ir(b.dataset.ir); });
  $("topoAjuda").addEventListener("click", () => ir("tutoriais"));

  let desenhando = 0;
  async function desenhar(rolarTopo) {
    // na leitura dos tutoriais, a atualização automática não redesenha a tela (fecharia o que a pessoa está lendo)
    if (!rolarTopo && E.pagina === "tutoriais" && $("listaTuto")) { atualizarSeloPendentes(); return; }
    const vez = ++desenhando;
    try {
      const html = await PAGINAS[E.pagina]();
      if (vez !== desenhando) return;
      conteudo.innerHTML = html;
      if (rolarTopo) window.scrollTo(0, 0);
      const pos = PAGINAS[E.pagina].depois;
      if (pos) pos();
    } catch (e) {
      if (vez !== desenhando) return;
      conteudo.innerHTML = `<div class="cartao vazio"><p>${h(e.message || e)}</p><button class="botao" data-acao="recarregar">Tentar de novo</button></div>`;
    }
    atualizarSeloPendentes();
  }

  // cliques dentro do conteúdo (botões com data-acao)
  conteudo.addEventListener("click", (e) => {
    const el = e.target.closest("[data-acao]");
    if (!el) return;
    const a = el.dataset.acao;
    const id = el.dataset.id;
    if (a === "entrada" || a === "saida") abrirMovimento({ tipo: a });
    else if (a === "ver") verMovimento(id);
    else if (a === "ir") { if (el.dataset.f) E.pendAba = el.dataset.f; ir(el.dataset.p); }
    else if (a === "recarregar") desenhar();
    else if (a === "mesAnterior") { E.mes = somaMes(E.mes, -1); desenhar(); }
    else if (a === "mesSeguinte") { E.mes = somaMes(E.mes, 1); desenhar(); }
    else if (a === "filtro") { E.filtro = el.dataset.f; desenhar(); }
    else if (a === "pendAba") { E.pendAba = el.dataset.f; desenhar(); }
    else if (a === "pessoasAba") { E.pessoasAba = el.dataset.f; E.pessoasBusca = ""; desenhar(); }
    else if (a === "baixar") abrirBaixa(id);
    else if (a === "cobrar") cobrar(id);
    else if (a === "pessoa") verPessoa(id);
    else if (a === "novaPessoa") editarPessoa({ tipo: E.pessoasAba });
    else if (a === "planilhaMes") baixarPlanilha(primeiroDia(E.mes), ultimoDia(E.mes), "movimentos-" + E.mes);
    else if (a === "mais") acaoMais(el.dataset.m);
  });
  conteudo.addEventListener("input", (e) => {
    if (e.target.id === "buscaMov") { E.busca = e.target.value; filtrarListaMov(); }
    if (e.target.id === "buscaPessoas") { E.pessoasBusca = e.target.value; filtrarListaPessoas(); }
  });

  // ---------------------------------------------------------------- pedaços de tela
  function itemMov(m, { mostrarData = true } = {}) {
    E.cache.set(m.id, m);
    const pend = !m.pago;
    const atrasado = pend && m.vencimento && m.vencimento < hoje();
    const cls = m.tipo === "entrada" ? "ent" : "sai";
    const icone = pend ? "⏱" : (m.tipo === "entrada" ? "↓" : "↑");
    const partes = [];
    const nc = nomeContato(m.contato_id);
    if (nc) partes.push(h(nc));
    if (!pend && m.forma) partes.push(h(nomeForma(m.forma)));
    if (mostrarData) partes.push(diaPorExtenso(m.data));
    let selo = "";
    if (pend) {
      const rot = m.tipo === "entrada" ? "A receber" : "A pagar";
      selo = `<span class="selo-p ${atrasado ? "atrasado" : ""}">${rot}${m.vencimento ? (atrasado ? " · atrasado" : " · " + dataCurta(m.vencimento)) : ""}</span>`;
    }
    return `<button class="item ${cls} ${pend ? "pend" : ""}" data-acao="ver" data-id="${m.id}" data-busca="${h(sem(m.descricao + " " + nc + " " + valorParaCampo(m.valor)))}">
      <span class="item-ic">${icone}</span>
      <span class="item-meio"><b>${h(m.descricao)}</b><small>${partes.join(" · ")}</small>${selo}</span>
      <span class="item-valor">${m.tipo === "entrada" ? "+" : "−"} ${dinheiro(m.valor)}</span>
    </button>`;
  }
  const vazio = (t) => `<div class="vazio-linha">${h(t)}</div>`;

  function somar(lista) {
    let ent = 0, sai = 0;
    for (const m of lista) { if (!m.pago) continue; if (m.tipo === "entrada") ent += Number(m.valor); else sai += Number(m.valor); }
    return { ent, sai, sobra: ent - sai };
  }

  // ---------------------------------------------------------------- INÍCIO
  async function paginaInicio() {
    const ym = hoje().slice(0, 7);
    const [doMes, pend, rec] = await Promise.all([D.movimentosEntre(primeiroDia(ym), ultimoDia(ym)), D.pendentes(), D.recentes(6)]);
    E.ultPendentes = pend;
    const tMes = somar(doMes);
    const tHoje = somar(doMes.filter((m) => m.data === hoje()));
    const aRec = pend.filter((m) => m.tipo === "entrada");
    const aPag = pend.filter((m) => m.tipo === "saida");
    const atrasRec = aRec.filter((m) => m.vencimento && m.vencimento < hoje());
    const soma = (l) => l.reduce((s, m) => s + Number(m.valor), 0);
    const hora = new Date().getHours();
    const saud = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
    const nome = primeiroNome(D.empresa().meu_nome);
    const d = new Date();
    return `
      <section class="saudacao"><h1>${saud}${nome ? ", " + h(nome) : ""}!</h1>
        <p>${SEMANA[d.getDay()].replace(/^./, (c) => c.toUpperCase())}, ${d.getDate()} de ${MESES[d.getMonth()]}</p></section>

      <section class="acoes-grandes">
        <button class="acao-grande entrada" data-acao="entrada"><span class="sinal">+</span><span><b>Entrou dinheiro</b><small>Recebi de um cliente</small></span></button>
        <button class="acao-grande saida" data-acao="saida"><span class="sinal">−</span><span><b>Saiu dinheiro</b><small>Paguei algo ou alguém</small></span></button>
      </section>

      <section class="grade-numeros">
        <div class="cartao numeros">
          <h3>Hoje</h3>
          <div class="linha-num"><span>Entrou</span><b class="ent">${dinheiro(tHoje.ent)}</b></div>
          <div class="linha-num"><span>Saiu</span><b class="sai">${dinheiro(tHoje.sai)}</b></div>
        </div>
        <div class="cartao numeros destaque">
          <h3>${h(MESES[Number(ym.slice(5)) - 1].replace(/^./, (c) => c.toUpperCase()))}</h3>
          <div class="linha-num"><span>Entrou</span><b class="ent">${dinheiro(tMes.ent)}</b></div>
          <div class="linha-num"><span>Saiu</span><b class="sai">${dinheiro(tMes.sai)}</b></div>
          <div class="linha-num total"><span>Sobrou</span><b class="${tMes.sobra < 0 ? "sai" : "marca"}">${dinheiro(tMes.sobra)}</b></div>
        </div>
      </section>

      <section class="grade-numeros">
        <button class="cartao pendencia" data-acao="ir" data-p="pendentes" data-f="receber">
          <h3>A receber</h3>
          <b class="grande">${dinheiro(soma(aRec))}</b>
          <small>${aRec.length ? aRec.length + (aRec.length === 1 ? " valor combinado" : " valores combinados") : "Ninguém devendo"}${atrasRec.length ? ` · <em>${atrasRec.length} atrasado${atrasRec.length > 1 ? "s" : ""}</em>` : ""}</small>
        </button>
        <button class="cartao pendencia pagar" data-acao="ir" data-p="pendentes" data-f="pagar" ${aPag.length ? "" : "hidden"}>
          <h3>A pagar</h3>
          <b class="grande">${dinheiro(soma(aPag))}</b>
          <small>${aPag.length} conta${aPag.length > 1 ? "s" : ""} para pagar</small>
        </button>
      </section>

      <section class="cartao">
        <div class="cartao-cab"><h3>Últimas anotações</h3><button class="link" data-acao="ir" data-p="movimentos">Ver tudo</button></div>
        <div class="lista">${rec.length ? rec.map((m) => itemMov(m)).join("") : vazio("Nada anotado ainda. Toque em “Entrou dinheiro” para começar.")}</div>
      </section>

      <button class="cartao ajuda-atalho" data-acao="ir" data-p="tutoriais"><span class="ic">📖</span>
        <span><b>Esqueceu como faz alguma coisa?</b><small>Veja os tutoriais com o passo a passo</small></span><span class="seta">›</span></button>`;
  }

  // ---------------------------------------------------------------- MOVIMENTOS
  async function paginaMovimentos() {
    const lista = await D.movimentosEntre(primeiroDia(E.mes), ultimoDia(E.mes));
    const t = somar(lista);
    const f = E.filtro;
    const filtrada = lista.filter((m) => f === "tudo" || (f === "entradas" && m.tipo === "entrada" && m.pago) ||
      (f === "saidas" && m.tipo === "saida" && m.pago) || (f === "pendentes" && !m.pago));
    const porDia = new Map();
    for (const m of filtrada) { if (!porDia.has(m.data)) porDia.set(m.data, []); porDia.get(m.data).push(m); }
    const blocos = [...porDia.entries()].map(([dia, ms]) => {
      const s = somar(ms);
      return `<div class="dia" data-dia><div class="dia-cab"><b>${diaPorExtenso(dia)}</b>
        <span>${s.ent ? `<i class="ent">+${dinheiro(s.ent)}</i>` : ""}${s.sai ? ` <i class="sai">−${dinheiro(s.sai)}</i>` : ""}</span></div>
        <div class="lista">${ms.map((m) => itemMov(m, { mostrarData: false })).join("")}</div></div>`;
    }).join("");
    const chip = (k, t2) => `<button class="chip ${E.filtro === k ? "on" : ""}" data-acao="filtro" data-f="${k}">${t2}</button>`;
    const futuro = E.mes >= hoje().slice(0, 7);
    return `
      <div class="mes-nav">
        <button class="botao-icone" data-acao="mesAnterior" aria-label="Mês anterior">‹</button>
        <h2>${nomeMes(E.mes)}</h2>
        <button class="botao-icone" data-acao="mesSeguinte" aria-label="Próximo mês" ${futuro ? "disabled" : ""}>›</button>
      </div>
      <div class="totais">
        <div><span>Entrou</span><b class="ent">${dinheiro(t.ent)}</b></div>
        <div><span>Saiu</span><b class="sai">${dinheiro(t.sai)}</b></div>
        <div><span>Sobrou</span><b class="${t.sobra < 0 ? "sai" : "marca"}">${dinheiro(t.sobra)}</b></div>
      </div>
      <div class="chips rolar">${chip("tudo", "Tudo")}${chip("entradas", "Entradas")}${chip("saidas", "Saídas")}${chip("pendentes", "A receber / pagar")}</div>
      <div class="busca"><input id="buscaMov" type="search" placeholder="Procurar (serviço, cliente, valor...)" value="${h(E.busca)}"></div>
      <div id="listaMov">${blocos || `<div class="cartao">${vazio("Nada neste mês.")}</div>`}</div>
      <p id="semResultado" class="vazio-linha" hidden>Nada encontrado.</p>
      <div class="pe-pagina"><button class="botao" data-acao="planilhaMes">⬇ Baixar planilha deste mês</button></div>`;
  }
  paginaMovimentos.depois = filtrarListaMov;
  function filtrarListaMov() {
    const q = sem(E.busca);
    let algum = false;
    document.querySelectorAll("#listaMov .dia").forEach((dia) => {
      let vis = 0;
      dia.querySelectorAll(".item").forEach((it) => { const ok = !q || it.dataset.busca.includes(q); it.hidden = !ok; if (ok) vis++; });
      dia.hidden = !vis; if (vis) algum = true;
    });
    const s = $("semResultado");
    if (s) s.hidden = algum || !q;
  }

  // ---------------------------------------------------------------- A RECEBER / A PAGAR
  async function paginaPendentes() {
    const pend = await D.pendentes();
    E.ultPendentes = pend;
    const tipo = E.pendAba === "receber" ? "entrada" : "saida";
    const lista = pend.filter((m) => m.tipo === tipo);
    const hj = hoje();
    const atras = lista.filter((m) => m.vencimento && m.vencimento < hj);
    const prox = lista.filter((m) => m.vencimento && m.vencimento >= hj);
    const semData = lista.filter((m) => !m.vencimento);
    const total = lista.reduce((s, m) => s + Number(m.valor), 0);
    const card = (m) => {
      E.cache.set(m.id, m);
      const c = E.porId.get(m.contato_id);
      let quando = "Sem data combinada";
      if (m.vencimento) {
        const d = diasEntre(hj, m.vencimento);
        quando = d < 0 ? `Atrasado ${-d} dia${d < -1 ? "s" : ""} (era ${dataCurta(m.vencimento)})` : d === 0 ? "Vence hoje" : d === 1 ? "Vence amanhã" : `Vence ${dataCurta(m.vencimento)} (em ${d} dias)`;
      }
      return `<div class="pend-card ${m.vencimento && m.vencimento < hj ? "atrasado" : ""}">
        <button class="pend-info" data-acao="ver" data-id="${m.id}">
          <b>${h(c ? c.nome : "Sem nome")}</b><span>${h(m.descricao)}</span><small>${quando}</small>
        </button>
        <div class="pend-dir"><b class="pend-valor">${dinheiro(m.valor)}</b>
          <div class="pend-botoes">
            ${tipo === "entrada" && c && c.telefone ? `<button class="botao pequeno" data-acao="cobrar" data-id="${m.id}">Cobrar</button>` : ""}
            <button class="botao pequeno primario" data-acao="baixar" data-id="${m.id}">${tipo === "entrada" ? "Recebeu" : "Pagou"}</button>
          </div></div>
      </div>`;
    };
    const grupo = (t, l) => l.length ? `<h3 class="grupo-titulo">${t}</h3>${l.map(card).join("")}` : "";
    const aba = (k, t) => `<button class="${E.pendAba === k ? "on" : ""}" data-acao="pendAba" data-f="${k}">${t}</button>`;
    return `
      <div class="abas">${aba("receber", "A receber")}${aba("pagar", "A pagar")}</div>
      <div class="cartao total-pend"><span>${tipo === "entrada" ? "Total que falta receber" : "Total que falta pagar"}</span><b>${dinheiro(total)}</b></div>
      ${lista.length ? grupo("Atrasados", atras) + grupo("Próximos", prox) + grupo("Sem data", semData)
        : `<div class="cartao">${vazio(tipo === "entrada" ? "Ninguém devendo. 👍" : "Nenhuma conta para pagar.")}</div>`}
      <p class="dica">Para anotar um valor ${tipo === "entrada" ? "a receber" : "a pagar"}, toque em <b>${tipo === "entrada" ? "Entrou dinheiro" : "Saiu dinheiro"}</b> e escolha <b>${tipo === "entrada" ? "Vai pagar depois" : "Vou pagar depois"}</b>.</p>`;
  }
  function atualizarSeloPendentes() {
    const l = (E.ultPendentes || []).filter((m) => m.tipo === "entrada" && m.vencimento && m.vencimento < hoje());
    const s = $("selPendentes");
    s.hidden = !l.length;
    s.textContent = l.length > 9 ? "9+" : String(l.length);
  }

  // ---------------------------------------------------------------- PESSOAS
  async function paginaPessoas() {
    if (!E.ultPendentes) E.ultPendentes = await D.pendentes();
    const deve = new Map();
    for (const m of E.ultPendentes) if (m.contato_id) deve.set(m.contato_id, (deve.get(m.contato_id) || 0) + Number(m.valor));
    const lista = E.contatos.filter((c) => c.tipo === E.pessoasAba);
    const aba = (k, t) => `<button class="${E.pessoasAba === k ? "on" : ""}" data-acao="pessoasAba" data-f="${k}">${t}</button>`;
    const itens = lista.map((c) => {
      const dv = deve.get(c.id);
      return `<button class="pessoa" data-acao="pessoa" data-id="${c.id}" data-busca="${h(sem(c.nome + " " + (c.telefone || "")))}">
        <span class="avatar">${h((c.nome || "?").trim().charAt(0).toUpperCase())}</span>
        <span class="item-meio"><b>${h(c.nome)}</b><small>${h(c.telefone || "Sem telefone")}</small>
        ${dv ? `<span class="selo-p ${c.tipo === "cliente" ? "" : "pagar"}">${c.tipo === "cliente" ? "Deve" : "A pagar"} ${dinheiro(dv)}</span>` : ""}</span>
      </button>`;
    }).join("");
    return `
      <div class="abas">${aba("cliente", "Clientes")}${aba("fornecedor", "Fornecedores")}</div>
      <div class="busca-linha"><input id="buscaPessoas" type="search" placeholder="Procurar pelo nome ou telefone" value="${h(E.pessoasBusca)}">
        <button class="botao primario" data-acao="novaPessoa">+ Novo</button></div>
      <div class="cartao"><div class="lista" id="listaPessoas">${itens || vazio(E.pessoasAba === "cliente"
        ? "Nenhum cliente ainda. Eles aparecem aqui sozinhos quando você escreve o nome ao anotar uma entrada."
        : "Nenhum fornecedor ainda. Eles aparecem aqui sozinhos quando você escreve o nome ao anotar uma saída.")}</div>
        <p id="semPessoa" class="vazio-linha" hidden>Ninguém com esse nome.</p></div>`;
  }
  paginaPessoas.depois = filtrarListaPessoas;
  function filtrarListaPessoas() {
    const q = sem(E.pessoasBusca);
    let n = 0;
    document.querySelectorAll("#listaPessoas .pessoa").forEach((p) => { const ok = !q || p.dataset.busca.includes(q); p.hidden = !ok; if (ok) n++; });
    const s = $("semPessoa");
    if (s) s.hidden = !q || n > 0;
  }

  // ---------------------------------------------------------------- MAIS
  async function paginaMais() {
    const meses = await D.resumoMeses(12);
    const max = Math.max(1, ...meses.map((m) => Math.max(Number(m.entradas), Number(m.saidas))));
    const barras = meses.map((m) => {
      const ym = String(m.mes).slice(0, 7);
      const e = Number(m.entradas), s = Number(m.saidas);
      return `<div class="barra-mes" title="${nomeMes(ym)}: entrou ${dinheiro(e)}, saiu ${dinheiro(s)}">
        <div class="barras"><i class="ent" style="height:${(e / max) * 100}%"></i><i class="sai" style="height:${(s / max) * 100}%"></i></div>
        <small>${MESES[Number(ym.slice(5)) - 1].slice(0, 3)}</small></div>`;
    }).join("");
    const linhas = [...meses].reverse().filter((m) => Number(m.entradas) || Number(m.saidas)).map((m) => {
      const e = Number(m.entradas), s = Number(m.saidas);
      return `<tr><td>${nomeMes(String(m.mes).slice(0, 7))}</td><td class="ent">${dinheiro(e)}</td><td class="sai">${dinheiro(s)}</td><td class="${e - s < 0 ? "sai" : "marca"}">${dinheiro(e - s)}</td></tr>`;
    }).join("");
    const item = (m, ic, t, sub, extra = "") => `<button class="mais-item ${extra}" data-acao="mais" data-m="${m}"><span class="ic">${ic}</span><span><b>${t}</b><small>${sub}</small></span><span class="seta">›</span></button>`;
    return `
      <section class="cartao menu-mais">
        ${item("tutoriais", "📖", "Tutoriais", "Passo a passo de cada coisa do sistema", "destaque")}
        ${E.admin ? item("usuarios", "👥", "Usuários", "Quem pode entrar no sistema") : ""}
        ${item("senha", "🔑", "Trocar minha senha", "Escolha uma senha nova")}
        ${item("planilha", "⬇", "Baixar planilha", "Para abrir no Excel")}
        ${item("lixeira", "🗑", "Lixeira", "Anotações apagadas nos últimos 60 dias")}
        ${item("instalar", "📲", "Colocar na tela do celular", "Abrir como aplicativo")}
        ${item("sair", "⎋", "Sair", "Desconectar deste aparelho", "perigo")}
      </section>
      <section class="cartao">
        <h3>Últimos 12 meses</h3>
        <div class="legenda"><span><i class="ent"></i>Entrou</span><span><i class="sai"></i>Saiu</span></div>
        <div class="grafico">${barras}</div>
        <div class="tabela-rolar"><table class="tabela"><thead><tr><th>Mês</th><th>Entrou</th><th>Saiu</th><th>Sobrou</th></tr></thead><tbody>${linhas}</tbody></table></div>
      </section>
      <p class="rodape-skl">${h(CFG.nome)} · versão ${h(CFG.versao || "")}<br>Sistema desenvolvido por <b>SKL Soluções Digitais</b></p>`;
  }
  function acaoMais(m) {
    if (m === "tutoriais") ir("tutoriais");
    else if (m === "usuarios") abrirUsuarios();
    else if (m === "senha") trocarSenha();
    else if (m === "planilha") escolherPlanilha();
    else if (m === "lixeira") abrirLixeira();
    else if (m === "instalar") instalarApp();
    else if (m === "sair") sair();
  }

  // ---------------------------------------------------------------- TUTORIAIS
  async function paginaTutoriais() {
    const grupos = (window.TUTORIAIS || []).map((g) => {
      const itens = g.itens.filter((t) => !t.admin || E.admin).map((t) => {
        const f = t.fazer;
        const botao = f ? `<button class="botao primario" data-acao="${f.acao}"${f.p ? ` data-p="${f.p}"` : ""}${f.f ? ` data-f="${f.f}"` : ""}${f.m ? ` data-m="${f.m}"` : ""}>${h(f.rotulo)} ›</button>` : "";
        const busca = sem([t.t, t.palavras || "", t.p.join(" ").replace(/<[^>]+>/g, "")].join(" "));
        return `<details class="tuto" data-busca="${h(busca)}"><summary><span class="ic">${t.ic}</span><b>${h(t.t)}</b><span class="seta">›</span></summary>
          <ol class="passos">${t.p.map((x) => `<li>${x}</li>`).join("")}</ol>
          ${t.d ? `<p class="dica">💡 ${t.d}</p>` : ""}${botao}</details>`;
      }).join("");
      return itens ? `<section class="tuto-grupo"><h3>${h(g.grupo)}</h3><div class="cartao">${itens}</div></section>` : "";
    }).join("");
    return `
      <section class="saudacao"><h1>📖 Tutoriais</h1><p>Toque no assunto para ver o passo a passo.</p></section>
      <div class="busca"><input id="buscaTuto" type="search" placeholder="O que você quer fazer? (ex.: fiado, senha, planilha)" autocomplete="off"></div>
      <div id="listaTuto">${grupos}</div>
      <p id="tutoNada" class="vazio-linha" hidden>Nada encontrado. Tente outra palavra.</p>
      <section class="cartao tuto-skl">
        <b>Ainda com dúvida?</b><small>Fale com a SKL Soluções Digitais pelo WhatsApp.</small>
        <a class="botao whats" href="https://wa.me/5566992737646?text=${encodeURIComponent("Olá! Preciso de ajuda com o sistema do caixa (" + CFG.nome + ").")}" target="_blank" rel="noopener">WhatsApp da SKL</a>
      </section>`;
  }
  paginaTutoriais.depois = () => {
    const campo = $("buscaTuto");
    if (!campo) return;
    campo.addEventListener("input", () => {
      const q = sem(campo.value.trim());
      let algum = false;
      document.querySelectorAll("#listaTuto .tuto-grupo").forEach((g) => {
        let vis = 0;
        g.querySelectorAll(".tuto").forEach((t) => {
          const ok = !q || q.split(/\s+/).every((p) => t.dataset.busca.includes(p));
          t.hidden = !ok; if (ok) vis++;
          if (q && ok && vis <= 2) t.open = true; else if (!q) t.open = false;
        });
        g.hidden = !vis; if (vis) algum = true;
      });
      $("tutoNada").hidden = algum;
    });
    // abrir um tutorial fecha os outros (fica mais fácil de ler no celular)
    document.querySelectorAll("#listaTuto .tuto").forEach((d) => d.addEventListener("toggle", () => {
      if (d.open && !campo.value.trim()) document.querySelectorAll("#listaTuto .tuto[open]").forEach((o) => { if (o !== d) o.open = false; });
    }));
  };

  // ---------------------------------------------------------------- ANOTAR (entrada / saída)
  function abrirMovimento({ tipo, mov, contato }) {
    const editando = !!mov;
    tipo = mov ? mov.tipo : tipo;
    const ent = tipo === "entrada";
    const st = {
      tipo, pago: mov ? mov.pago : true, forma: mov ? mov.forma : null,
      data: mov ? mov.data : hoje(), vencimento: mov ? mov.vencimento : null,
      contato_id: mov ? mov.contato_id : (contato ? contato.id : null),
    };
    const nomeIni = st.contato_id ? nomeContato(st.contato_id) : "";
    const chipsDesc = sugestoes(tipo).map((t) => `<button type="button" class="chip" data-desc="${h(t)}">${h(t)}</button>`).join("");
    const chipsForma = FORMAS.map(([k, t]) => `<button type="button" class="chip ${st.forma === k ? "on" : ""}" data-forma="${k}">${t}</button>`).join("");
    const venc = [["", "Sem data"], ["1", "Amanhã"], ["7", "Em 7 dias"], ["15", "Em 15 dias"], ["30", "Em 30 dias"], ["outra", "Escolher dia"]]
      .map(([k, t]) => `<button type="button" class="chip" data-venc="${k}">${t}</button>`).join("");
    const dlg = folha({
      titulo: editando ? "Corrigir anotação" : ent ? "Entrou dinheiro" : "Saiu dinheiro",
      cor: ent ? "ent" : "sai", classe: "form-mov",
      corpo: `<form class="form" novalidate>
        <label class="campo valor-campo"><span>Quanto?</span>
          <div class="valor-linha"><i>R$</i><input name="valor" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${mov ? valorParaCampo(mov.valor) : ""}"></div>
        </label>

        <label class="campo"><span>${ent ? "Do que foi?" : "Pagou o quê?"}</span>
          <input name="descricao" maxlength="200" autocomplete="off" placeholder="${ent ? "ex.: Troca de tela iPhone 11" : "ex.: Tela do Galaxy A54"}" value="${h(mov ? mov.descricao : "")}">
        </label>
        <div class="chips rolar" data-grupo="desc">${chipsDesc}</div>

        <div class="campo"><span>${ent ? "Já recebeu?" : "Já pagou?"}</span>
          <div class="seg" data-grupo="pago">
            <button type="button" data-pago="1">${ent ? "Sim, recebi" : "Sim, paguei"}</button>
            <button type="button" data-pago="0">${ent ? "Vai pagar depois" : "Vou pagar depois"}</button>
          </div>
        </div>

        <div data-so="pago">
          <div class="campo"><span>Como ${ent ? "pagou" : "pagou"}? <em>(se quiser)</em></span>
            <div class="chips" data-grupo="forma">${chipsForma}</div></div>
        </div>
        <div data-so="pendente" hidden>
          <div class="campo"><span>Combinou para quando?</span><div class="chips" data-grupo="venc">${venc}</div>
            <input type="date" name="vencimento" value="${st.vencimento || ""}" hidden>
            <small class="venc-texto"></small></div>
        </div>

        <div class="campo"><span>${ent ? "Cliente" : "Fornecedor ou pessoa"} <em>(se quiser)</em></span>
          <div class="contato-caixa">
            <input name="contato" autocomplete="off" placeholder="Escreva o nome" value="${h(nomeIni)}">
            <div class="sugestoes" hidden></div>
          </div>
          <small class="contato-nota"></small>
          <input name="telefone" class="tel-novo" inputmode="tel" autocomplete="off" placeholder="Telefone / WhatsApp (se quiser)" hidden>
        </div>

        <div class="linha-data"><span>Dia: <b class="data-texto"></b></span><button type="button" class="link" data-mudar-data>Mudar dia</button>
          <input type="date" name="data" value="${st.data}" max="${hoje()}" hidden></div>

        <details class="anotacao" ${mov && mov.observacao ? "open" : ""}><summary>+ Anotação (se quiser)</summary>
          <textarea name="observacao" rows="2" maxlength="1000" placeholder="Algum detalhe para lembrar depois">${h(mov ? mov.observacao || "" : "")}</textarea></details>

        <p class="erro" hidden></p>
        <button class="botao-grande ${ent ? "ent" : "sai"}" type="submit">${editando ? "Salvar correção" : ent ? "Salvar entrada" : "Salvar saída"}</button>
      </form>`,
    });
    const f = dlg.querySelector("form");
    const q = (s) => dlg.querySelector(s);
    const erro = q(".erro");

    function desenharEstado() {
      dlg.querySelectorAll("[data-pago]").forEach((b) => b.classList.toggle("on", (b.dataset.pago === "1") === st.pago));
      q('[data-so="pago"]').hidden = !st.pago;
      q('[data-so="pendente"]').hidden = st.pago;
      dlg.querySelectorAll("[data-forma]").forEach((b) => b.classList.toggle("on", b.dataset.forma === st.forma));
      q(".data-texto").textContent = (st.data === hoje() ? "Hoje, " : "") + dataBR(st.data);
      const vt = q(".venc-texto");
      vt.textContent = st.vencimento ? "Combinado para " + (st.vencimento === somaDias(hoje(), 1) ? "amanhã, " + dataBR(st.vencimento) : diaPorExtenso(st.vencimento).toLowerCase() + (/\d/.test(diaPorExtenso(st.vencimento)) ? "/" + st.vencimento.slice(0, 4) : "")) : "Sem data combinada";
      dlg.querySelectorAll("[data-venc]").forEach((b) => {
        const k = b.dataset.venc;
        const on = k === "" ? !st.vencimento : k === "outra" ? false : st.vencimento === somaDias(hoje(), Number(k));
        b.classList.toggle("on", on);
      });
    }
    desenharEstado();

    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || !dlg.contains(b)) return;
      if (b.dataset.desc !== undefined) {
        const inp = f.descricao;
        inp.value = b.dataset.desc + " ";
        inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
      } else if (b.dataset.pago !== undefined) { st.pago = b.dataset.pago === "1"; desenharEstado(); }
      else if (b.dataset.forma) { st.forma = st.forma === b.dataset.forma ? null : b.dataset.forma; desenharEstado(); }
      else if (b.dataset.venc !== undefined) {
        const k = b.dataset.venc;
        if (k === "outra") { f.vencimento.hidden = false; f.vencimento.min = hoje(); try { f.vencimento.showPicker(); } catch { f.vencimento.focus(); } }
        else { st.vencimento = k ? somaDias(hoje(), Number(k)) : null; f.vencimento.hidden = true; }
        desenharEstado();
      } else if (b.hasAttribute("data-mudar-data")) {
        f.data.hidden = false; try { f.data.showPicker(); } catch { f.data.focus(); }
      } else if (b.dataset.contato) {
        st.contato_id = b.dataset.contato;
        f.contato.value = nomeContato(st.contato_id);
        q(".sugestoes").hidden = true;
        atualizarNotaContato();
      }
    });
    f.vencimento.addEventListener("change", () => { st.vencimento = f.vencimento.value || null; desenharEstado(); });
    f.data.addEventListener("change", () => { if (f.data.value) st.data = f.data.value; desenharEstado(); });
    f.valor.addEventListener("blur", () => { const v = lerValor(f.valor.value); if (v) f.valor.value = valorParaCampo(v); });

    // cliente / fornecedor: sugere quem já existe; nome novo é cadastrado sozinho ao salvar
    const tipoContato = ent ? "cliente" : "fornecedor";
    function atualizarNotaContato() {
      const nome = f.contato.value.trim();
      const nota = q(".contato-nota");
      const tel = q(".tel-novo");
      if (!nome) { st.contato_id = null; nota.textContent = ""; tel.hidden = true; return; }
      if (st.contato_id && sem(nomeContato(st.contato_id)) !== sem(nome)) st.contato_id = null;
      if (!st.contato_id) {
        const igual = E.contatos.find((c) => sem(c.nome) === sem(nome) && c.tipo === tipoContato) || E.contatos.find((c) => sem(c.nome) === sem(nome));
        if (igual) st.contato_id = igual.id;
      }
      if (st.contato_id) { const c = E.porId.get(st.contato_id); nota.textContent = "✓ " + (c.tipo === "cliente" ? "Cliente" : "Fornecedor") + " já cadastrado" + (c.telefone ? " · " + c.telefone : ""); nota.className = "contato-nota ok"; tel.hidden = true; }
      else { nota.textContent = "Novo " + tipoContato + ": será cadastrado ao salvar."; nota.className = "contato-nota novo"; tel.hidden = false; }
    }
    f.contato.addEventListener("input", () => {
      st.contato_id = null;
      const t = sem(f.contato.value);
      const box = q(".sugestoes");
      if (!t) { box.hidden = true; atualizarNotaContato(); return; }
      const achados = E.contatos.filter((c) => sem(c.nome).includes(t))
        .sort((a, b) => (a.tipo === tipoContato ? 0 : 1) - (b.tipo === tipoContato ? 0 : 1) || (sem(a.nome).startsWith(t) ? 0 : 1) - (sem(b.nome).startsWith(t) ? 0 : 1)).slice(0, 6);
      box.innerHTML = achados.map((c) => `<button type="button" data-contato="${c.id}"><b>${h(c.nome)}</b><small>${c.tipo === "cliente" ? "Cliente" : "Fornecedor"}${c.telefone ? " · " + h(c.telefone) : ""}</small></button>`).join("");
      box.hidden = !achados.length;
      atualizarNotaContato();
    });
    f.contato.addEventListener("blur", () => setTimeout(() => { q(".sugestoes").hidden = true; atualizarNotaContato(); }, 200));
    atualizarNotaContato();

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      erro.hidden = true;
      const valor = lerValor(f.valor.value);
      const descricao = f.descricao.value.trim();
      if (!valor) { erro.textContent = "Escreva quanto foi (ex.: 500 ou 89,90)."; erro.hidden = false; f.valor.focus(); return; }
      if (!descricao) { erro.textContent = ent ? "Escreva do que foi (ex.: Troca de tela)." : "Escreva o que foi pago."; erro.hidden = false; f.descricao.focus(); return; }
      const botao = f.querySelector('[type="submit"]');
      botao.disabled = true; botao.textContent = "Salvando...";
      try {
        const nome = f.contato.value.trim();
        let contato_id = st.contato_id;
        if (nome && !contato_id) {
          contato_id = await D.salvarContato({ tipo: tipoContato, nome, telefone: f.telefone.value.trim() });
        }
        const dados = {
          id: mov ? mov.id : null, tipo, valor, descricao, pago: st.pago,
          forma: st.pago ? st.forma : (mov ? mov.forma : null),
          data: st.data, vencimento: st.pago ? null : st.vencimento, contato_id: contato_id || null,
          observacao: f.observacao.value.trim(),
        };
        const id = await D.salvarMovimento(dados);
        fecharFolha(dlg);
        await recarregar(true);
        const rot = st.pago ? (ent ? "Entrada" : "Saída") : (ent ? "A receber" : "A pagar");
        avisar(editando ? "Correção salva." : `Anotado! ${rot} de ${dinheiro(valor)}.`, {
          tipo: "bom", acao: editando ? null : "Desfazer",
          aoAcao: async () => { try { await D.excluirMovimento(id); await recarregar(); avisar("Desfeito."); } catch (er) { avisarErro(er); } },
        });
      } catch (er) {
        erro.textContent = er.message; erro.hidden = false;
        botao.disabled = false; botao.textContent = editando ? "Salvar correção" : ent ? "Salvar entrada" : "Salvar saída";
      }
    });
    if (!editando) setTimeout(() => f.valor.focus(), 120);
  }

  // ---------------------------------------------------------------- VER uma anotação
  async function acharMov(id, fresco) {
    if (!fresco && E.cache.has(id)) return E.cache.get(id);
    const lista = await D.movimentosEntre("1900-01-01", "2999-12-31");
    return lista.find((x) => x.id === id) || (await D.lixeira()).find((x) => x.id === id);
  }
  async function verMovimento(id) {
    let m;
    try { m = await acharMov(id); } catch (e) { avisarErro(e); return; }
    if (!m) { avisar("Essa anotação não existe mais."); return; }
    const ent = m.tipo === "entrada";
    const c = E.porId.get(m.contato_id);
    const pend = !m.pago;
    const situ = pend ? (ent ? "A receber" : "A pagar") : (ent ? "Recebido" : "Pago");
    const linha = (k, v) => v ? `<div class="det-linha"><span>${k}</span><b>${v}</b></div>` : "";
    const dlg = folha({
      titulo: ent ? "Entrada" : "Saída", cor: ent ? "ent" : "sai",
      corpo: `<div class="det-valor ${ent ? "ent" : "sai"}">${ent ? "+" : "−"} ${dinheiro(m.valor)}</div>
        <p class="det-desc">${h(m.descricao)}</p>
        <div class="det">
          ${linha("Situação", `<span class="selo-p ${pend ? (m.vencimento && m.vencimento < hoje() ? "atrasado" : "") : "ok"}">${situ}</span>`)}
          ${linha(ent ? "Cliente" : "Fornecedor", c ? `<button class="link" data-p="${c.id}">${h(c.nome)}</button>` : "")}
          ${linha("Como pagou", !pend ? h(nomeForma(m.forma)) : "")}
          ${linha(pend ? "Anotado em" : "Dia", dataBR(m.data))}
          ${linha("Combinado para", pend && m.vencimento ? dataBR(m.vencimento) : "")}
          ${linha("Anotação", h(m.observacao || ""))}
          ${m.origem_id ? `<p class="dica">Parte recebida de um valor que estava em aberto.</p>` : ""}
        </div>
        ${m.excluido_em ? `<p class="erro">Esta anotação está na lixeira.</p>` : `<div class="det-botoes">
          ${pend ? `<button class="botao-grande primario" data-b="baixar">${ent ? "✓ Recebeu" : "✓ Pagou"}</button>` : ""}
          ${pend && ent && c && c.telefone ? `<button class="botao" data-b="cobrar">Cobrar no WhatsApp</button>` : ""}
          <div class="botoes-linha"><button class="botao" data-b="editar">✎ Corrigir</button><button class="botao perigo" data-b="apagar">🗑 Apagar</button></div>
        </div>`}`,
    });
    dlg.addEventListener("click", async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.p) { fecharFolha(dlg); verPessoa(b.dataset.p); }
      else if (b.dataset.b === "baixar") { fecharFolha(dlg); abrirBaixa(m.id); }
      else if (b.dataset.b === "cobrar") cobrar(m.id);
      else if (b.dataset.b === "editar") { fecharFolha(dlg); abrirMovimento({ mov: m }); }
      else if (b.dataset.b === "apagar") {
        if (!(await confirmar(`Apagar "${m.descricao}" de ${dinheiro(m.valor)}?`, { sim: "Apagar", perigo: true, titulo: "Apagar anotação" }))) return;
        try {
          await D.excluirMovimento(m.id);
          fecharFolha(dlg);
          await recarregar();
          avisar("Apagado. Fica na lixeira por 60 dias.", { acao: "Desfazer", aoAcao: async () => { await D.restaurarMovimento(m.id); await recarregar(); avisar("Voltou."); } });
        } catch (er) { avisarErro(er); }
      }
    });
  }

  // ---------------------------------------------------------------- RECEBER / PAGAR um pendente
  async function abrirBaixa(id) {
    let m;
    try { m = await acharMov(id); } catch (e) { avisarErro(e); return; }
    if (m && m.pago) m = await acharMov(id, true).catch(() => m);
    if (!m || m.pago) { avisar("Isso já foi pago."); recarregar(); return; }
    const ent = m.tipo === "entrada";
    const c = E.porId.get(m.contato_id);
    const st = { forma: m.forma || null, data: hoje() };
    const chipsForma = FORMAS.map(([k, t]) => `<button type="button" class="chip ${st.forma === k ? "on" : ""}" data-forma="${k}">${t}</button>`).join("");
    const dlg = folha({
      titulo: ent ? "Recebeu" : "Pagou", cor: ent ? "ent" : "sai",
      corpo: `<form class="form" novalidate>
        <p class="baixa-info"><b>${h(m.descricao)}</b>${c ? "<br>" + h(c.nome) : ""}<br>Valor em aberto: <b>${dinheiro(m.valor)}</b></p>
        <label class="campo valor-campo"><span>${ent ? "Quanto recebeu?" : "Quanto pagou?"}</span>
          <div class="valor-linha"><i>R$</i><input name="valor" inputmode="decimal" autocomplete="off" value="${valorParaCampo(m.valor)}"></div></label>
        <p class="dica">Se ${ent ? "recebeu" : "pagou"} só uma parte, escreva o valor. O resto continua ${ent ? "em “A receber”" : "em “A pagar”"}.</p>
        <div class="campo"><span>Como ${ent ? "recebeu" : "pagou"}? <em>(se quiser)</em></span><div class="chips">${chipsForma}</div></div>
        <div class="linha-data"><span>Dia: <b class="data-texto">Hoje, ${dataBR(st.data)}</b></span><button type="button" class="link" data-mudar-data>Mudar dia</button>
          <input type="date" name="data" value="${st.data}" max="${hoje()}" hidden></div>
        <p class="erro" hidden></p>
        <button class="botao-grande primario" type="submit">Confirmar</button>
      </form>`,
    });
    const f = dlg.querySelector("form");
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.forma) { st.forma = st.forma === b.dataset.forma ? null : b.dataset.forma; dlg.querySelectorAll("[data-forma]").forEach((x) => x.classList.toggle("on", x.dataset.forma === st.forma)); }
      if (b.hasAttribute("data-mudar-data")) { f.data.hidden = false; try { f.data.showPicker(); } catch { f.data.focus(); } }
    });
    f.data.addEventListener("change", () => { if (f.data.value) { st.data = f.data.value; dlg.querySelector(".data-texto").textContent = (st.data === hoje() ? "Hoje, " : "") + dataBR(st.data); } });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = lerValor(f.valor.value);
      const er = dlg.querySelector(".erro");
      if (!v || v > Number(m.valor)) { er.textContent = `Escreva um valor até ${dinheiro(m.valor)}.`; er.hidden = false; return; }
      const bt = f.querySelector('[type="submit"]'); bt.disabled = true; bt.textContent = "Salvando...";
      try {
        await D.baixar(m.id, v, st.data, st.forma);
        fecharFolha(dlg);
        await recarregar();
        const falta = Math.round((Number(m.valor) - v) * 100) / 100;
        avisar(falta > 0 ? `Anotado ${dinheiro(v)}. Ainda falta ${dinheiro(falta)}.` : (ent ? "Recebido! " : "Pago! ") + dinheiro(v), { tipo: "bom" });
      } catch (x) { er.textContent = x.message; er.hidden = false; bt.disabled = false; bt.textContent = "Confirmar"; }
    });
  }

  async function cobrar(id) {
    const m = await acharMov(id).catch(() => null);
    if (!m) return;
    const c = E.porId.get(m.contato_id);
    if (!c || !c.telefone) { avisar("Cadastre o telefone do cliente para cobrar pelo WhatsApp."); return; }
    const texto = `Olá, ${primeiroNome(c.nome)}! Tudo bem? Passando para lembrar do valor de ${dinheiro(m.valor)} referente a ${m.descricao}` +
      `${m.vencimento ? `, combinado para ${dataBR(m.vencimento)}` : ""}. Qualquer dúvida estou à disposição. ${CFG.nome}`;
    const url = linkWhats(c.telefone, texto);
    if (url) window.open(url, "_blank", "noopener");
  }

  // ---------------------------------------------------------------- PESSOA (cliente / fornecedor)
  async function verPessoa(id) {
    const c = E.porId.get(id);
    if (!c) { avisar("Cadastro não encontrado."); return; }
    let movs = [];
    try { movs = await D.doContato(id); } catch (e) { avisarErro(e); }
    const cli = c.tipo === "cliente";
    const pagos = movs.filter((m) => m.pago);
    const pend = movs.filter((m) => !m.pago);
    const somaT = (l, t) => l.filter((m) => m.tipo === t).reduce((s, m) => s + Number(m.valor), 0);
    const wa = linkWhats(c.telefone);
    const dlg = folha({
      titulo: cli ? "Cliente" : "Fornecedor",
      corpo: `<div class="pessoa-cab"><span class="avatar grande">${h(c.nome.charAt(0).toUpperCase())}</span>
          <div><h3>${h(c.nome)}</h3><small>${h(c.telefone || "Sem telefone")}</small></div></div>
        ${c.observacao ? `<p class="dica">${h(c.observacao)}</p>` : ""}
        <div class="botoes-linha">
          ${wa ? `<a class="botao whats" href="${wa}" target="_blank" rel="noopener">WhatsApp</a><a class="botao" href="tel:${soNumeros(c.telefone)}">Ligar</a>` : ""}
          <button class="botao" data-b="editar">✎ Editar</button>
        </div>
        <div class="totais pequeno">
          <div><span>${cli ? "Já pagou" : "Já pago a ele"}</span><b class="${cli ? "ent" : "sai"}">${dinheiro(somaT(pagos, cli ? "entrada" : "saida"))}</b></div>
          <div><span>${cli ? "Deve" : "Falta pagar"}</span><b class="${pend.length ? "aviso-cor" : ""}">${dinheiro(pend.reduce((s, m) => s + Number(m.valor), 0))}</b></div>
        </div>
        <button class="botao-grande ${cli ? "ent" : "sai"}" data-b="anotar">${cli ? "+ Anotar entrada deste cliente" : "+ Anotar saída para este fornecedor"}</button>
        <h3 class="grupo-titulo">Histórico</h3>
        <div class="lista">${movs.length ? movs.map((m) => itemMov(m)).join("") : vazio("Nada anotado ainda.")}</div>
        <div class="pe-pagina"><button class="link perigo" data-b="apagar">Apagar cadastro</button></div>`,
    });
    dlg.addEventListener("click", async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.acao === "ver") { verMovimento(b.dataset.id); return; }
      if (b.dataset.b === "editar") { fecharFolha(dlg); editarPessoa(c); }
      if (b.dataset.b === "anotar") { fecharFolha(dlg); abrirMovimento({ tipo: cli ? "entrada" : "saida", contato: c }); }
      if (b.dataset.b === "apagar") {
        if (!(await confirmar(`Apagar o cadastro de ${c.nome}? As anotações antigas continuam guardadas.`, { sim: "Apagar", perigo: true }))) return;
        try { await D.excluirContato(c.id); fecharFolha(dlg); await recarregar(); avisar("Cadastro apagado."); } catch (er) { avisarErro(er); }
      }
    });
  }

  function editarPessoa(c) {
    const novo = !c.id;
    const dlg = folha({
      titulo: novo ? (c.tipo === "fornecedor" ? "Novo fornecedor" : "Novo cliente") : "Editar cadastro",
      corpo: `<form class="form" novalidate>
        <div class="seg" data-grupo="tipo"><button type="button" data-tipo="cliente">Cliente</button><button type="button" data-tipo="fornecedor">Fornecedor</button></div>
        <label class="campo"><span>Nome</span><input name="nome" maxlength="120" value="${h(c.nome || "")}" autocomplete="off"></label>
        <label class="campo"><span>Telefone / WhatsApp <em>(se quiser)</em></span><input name="telefone" inputmode="tel" maxlength="30" value="${h(c.telefone || "")}" placeholder="(66) 99999-9999"></label>
        <label class="campo"><span>Anotação <em>(se quiser)</em></span><textarea name="observacao" rows="2" maxlength="1000">${h(c.observacao || "")}</textarea></label>
        <p class="erro" hidden></p>
        <button class="botao-grande primario" type="submit">Salvar</button></form>`,
    });
    let tipo = c.tipo || "cliente";
    const f = dlg.querySelector("form");
    const marcar = () => dlg.querySelectorAll("[data-tipo]").forEach((b) => b.classList.toggle("on", b.dataset.tipo === tipo));
    marcar();
    dlg.querySelector('[data-grupo="tipo"]').addEventListener("click", (e) => { const b = e.target.closest("[data-tipo]"); if (b) { tipo = b.dataset.tipo; marcar(); } });
    f.telefone.addEventListener("input", () => { f.telefone.value = mascaraTel(f.telefone.value); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const er = dlg.querySelector(".erro");
      if (!f.nome.value.trim()) { er.textContent = "Escreva o nome."; er.hidden = false; return; }
      try {
        const id = await D.salvarContato({ id: c.id || null, tipo, nome: f.nome.value.trim(), telefone: f.telefone.value.trim(), observacao: f.observacao.value.trim() });
        fecharFolha(dlg);
        E.pessoasAba = tipo;
        await recarregar();
        avisar("Cadastro salvo.", { tipo: "bom" });
        if (!novo) verPessoa(id);
      } catch (x) { er.textContent = x.message; er.hidden = false; }
    });
    setTimeout(() => f.nome.focus(), 120);
  }
  function mascaraTel(v) {
    const n = soNumeros(v).slice(0, 11);
    if (n.length <= 2) return n;
    if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
    if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
    return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  }
  document.addEventListener("input", (e) => { if (e.target.classList && e.target.classList.contains("tel-novo")) e.target.value = mascaraTel(e.target.value); });

  // ---------------------------------------------------------------- USUÁRIOS (administrador)
  async function abrirUsuarios() {
    const dlg = folha({ titulo: "Usuários", corpo: `<div class="carregando">Carregando...</div>` });
    async function desenharLista() {
      try {
        const lista = await D.usuarios();
        const corpo = dlg.querySelector(".folha-corpo");
        corpo.innerHTML = `<p class="dica">Cada pessoa entra com o próprio usuário e senha.</p>
          <div class="lista">${lista.map((u) => `<div class="usuario ${u.ativo ? "" : "inativo"}">
            <span class="avatar">${h((u.nome || u.login || "?").charAt(0).toUpperCase())}</span>
            <span class="item-meio"><b>${h(u.nome || u.login)}${u.eu ? " (você)" : ""}</b>
              <small>Usuário: ${h(u.login || "—")} · ${u.papel === "administrador" ? "Administrador" : "Funcionário"}${u.ativo ? "" : " · desativado"}</small></span>
            ${u.eu ? "" : `<span class="usuario-botoes">
              <button class="botao pequeno" data-u="senha" data-id="${u.usuario_id}" data-n="${h(u.nome || u.login)}">Senha</button>
              <button class="botao pequeno" data-u="papel" data-id="${u.usuario_id}" data-papel="${u.papel}">${u.papel === "administrador" ? "Tornar funcionário" : "Tornar administrador"}</button>
              <button class="botao pequeno ${u.ativo ? "perigo" : ""}" data-u="ativo" data-id="${u.usuario_id}" data-ativo="${u.ativo ? 1 : 0}">${u.ativo ? "Desativar" : "Ativar"}</button></span>`}
          </div>`).join("") || vazio("Nenhum usuário além de você.")}</div>
          <button class="botao-grande primario" data-u="novo">+ Novo usuário</button>
          <p class="dica"><b>Administrador</b>: vê tudo e cadastra usuários. <b>Funcionário</b>: anota entradas e saídas, vê o caixa, mas não mexe nos usuários.</p>`;
      } catch (e) { dlg.querySelector(".folha-corpo").innerHTML = `<p class="erro">${h(e.message)}</p>`; }
    }
    dlg.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-u]");
      if (!b) return;
      const u = b.dataset.u;
      try {
        if (u === "novo") novoUsuario(desenharLista);
        else if (u === "senha") senhaDeOutro(b.dataset.id, b.dataset.n);
        else if (u === "papel") {
          const novo = b.dataset.papel === "administrador" ? "operador" : "administrador";
          await D.equipe("atualizar", { usuario_id: b.dataset.id, papel: novo }); await desenharLista(); avisar("Alterado.", { tipo: "bom" });
        } else if (u === "ativo") {
          const ativar = b.dataset.ativo !== "1";
          if (!ativar && !(await confirmar("Desativar este usuário? Ele não vai mais conseguir entrar.", { sim: "Desativar", perigo: true }))) return;
          await D.equipe("atualizar", { usuario_id: b.dataset.id, ativo: ativar }); await desenharLista(); avisar(ativar ? "Usuário ativado." : "Usuário desativado.");
        }
      } catch (er) { avisarErro(er); }
    });
    desenharLista();
  }
  function paraLogin(nome) { return sem(nome).split(/\s+/)[0].replace(/[^a-z0-9._-]/g, "").slice(0, 40); }
  function novoUsuario(depois) {
    const dlg = folha({
      titulo: "Novo usuário",
      corpo: `<form class="form" novalidate>
        <label class="campo"><span>Nome da pessoa</span><input name="nome" maxlength="120" autocomplete="off"></label>
        <label class="campo"><span>Usuário para entrar <em>(sem espaço nem acento)</em></span><input name="login" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40" autocomplete="off"></label>
        <label class="campo"><span>Senha <em>(pelo menos 6 letras ou números)</em></span><input name="senha" autocomplete="new-password" maxlength="72"></label>
        <div class="campo"><span>Tipo de acesso</span><div class="seg"><button type="button" data-papel="operador" class="on">Funcionário</button><button type="button" data-papel="administrador">Administrador</button></div></div>
        <p class="erro" hidden></p>
        <button class="botao-grande primario" type="submit">Cadastrar</button>
        <p class="dica">Depois de entrar, a pessoa pode trocar a senha em Mais → Trocar minha senha.</p></form>`,
    });
    const f = dlg.querySelector("form");
    let papel = "operador";
    let loginMexido = false;
    f.nome.addEventListener("input", () => { if (!loginMexido) f.login.value = paraLogin(f.nome.value); });
    f.login.addEventListener("input", () => { loginMexido = true; f.login.value = f.login.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""); });
    dlg.querySelector(".seg").addEventListener("click", (e) => { const b = e.target.closest("[data-papel]"); if (!b) return; papel = b.dataset.papel; dlg.querySelectorAll("[data-papel]").forEach((x) => x.classList.toggle("on", x === b)); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const er = dlg.querySelector(".erro"); er.hidden = true;
      const bt = f.querySelector('[type="submit"]');
      try {
        if (!f.nome.value.trim()) throw new Error("Escreva o nome da pessoa.");
        if (f.login.value.length < 2) throw new Error("Escreva o usuário (ex.: joao).");
        if (f.senha.value.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
        bt.disabled = true; bt.textContent = "Cadastrando...";
        await D.equipe("criar", { nome: f.nome.value.trim(), login: f.login.value, senha: f.senha.value, papel });
        fecharFolha(dlg);
        avisar(`Pronto! ${primeiroNome(f.nome.value)} entra com o usuário “${f.login.value}”.`, { tipo: "bom" });
        depois && depois();
      } catch (x) { er.textContent = x.message; er.hidden = false; bt.disabled = false; bt.textContent = "Cadastrar"; }
    });
    setTimeout(() => f.nome.focus(), 120);
  }
  function senhaDeOutro(id, nome) {
    const dlg = folha({
      titulo: "Trocar senha", classe: "pequena",
      corpo: `<form class="form" novalidate><p>Nova senha para <b>${h(nome)}</b>:</p>
        <label class="campo"><input name="senha" autocomplete="new-password" maxlength="72" placeholder="Pelo menos 6 caracteres"></label>
        <p class="erro" hidden></p><button class="botao-grande primario" type="submit">Salvar senha</button></form>`,
    });
    const f = dlg.querySelector("form");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const er = dlg.querySelector(".erro");
      if (f.senha.value.length < 6) { er.textContent = "A senha precisa ter pelo menos 6 caracteres."; er.hidden = false; return; }
      try { await D.equipe("senha", { usuario_id: id, senha: f.senha.value }); fecharFolha(dlg); avisar("Senha trocada.", { tipo: "bom" }); }
      catch (x) { er.textContent = x.message; er.hidden = false; }
    });
  }
  function trocarSenha() {
    const dlg = folha({
      titulo: "Trocar minha senha", classe: "pequena",
      corpo: `<form class="form" novalidate>
        <label class="campo"><span>Senha nova</span><input name="s1" type="password" autocomplete="new-password" maxlength="72"></label>
        <label class="campo"><span>Repita a senha nova</span><input name="s2" type="password" autocomplete="new-password" maxlength="72"></label>
        <p class="erro" hidden></p><button class="botao-grande primario" type="submit">Salvar</button></form>`,
    });
    const f = dlg.querySelector("form");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const er = dlg.querySelector(".erro");
      try {
        if (f.s1.value.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
        if (f.s1.value !== f.s2.value) throw new Error("As duas senhas não estão iguais.");
        await D.trocarMinhaSenha(f.s1.value);
        fecharFolha(dlg); avisar("Senha trocada! Use a nova na próxima vez.", { tipo: "bom" });
      } catch (x) { er.textContent = x.message; er.hidden = false; }
    });
  }

  // ---------------------------------------------------------------- LIXEIRA
  async function abrirLixeira() {
    const dlg = folha({ titulo: "Lixeira", corpo: `<div class="carregando">Carregando...</div>` });
    async function desenharL() {
      const l = await D.lixeira();
      dlg.querySelector(".folha-corpo").innerHTML = `<p class="dica">Anotações apagadas nos últimos 60 dias. Toque em “Voltar” para recuperar.</p>
        <div class="lista">${l.map((m) => `<div class="item-lixo">${itemMov(m).replace('data-acao="ver"', "disabled")}
          <button class="botao pequeno" data-r="${m.id}">Voltar</button></div>`).join("") || vazio("A lixeira está vazia.")}</div>`;
    }
    dlg.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-r]");
      if (!b) return;
      try { await D.restaurarMovimento(b.dataset.r); await desenharL(); recarregar(); avisar("Anotação recuperada.", { tipo: "bom" }); } catch (er) { avisarErro(er); }
    });
    desenharL().catch((er) => avisarErro(er));
  }

  // ---------------------------------------------------------------- PLANILHA
  function escolherPlanilha() {
    const ym = hoje().slice(0, 7);
    const ano = hoje().slice(0, 4);
    const ant = somaMes(ym, -1);
    const dlg = folha({
      titulo: "Baixar planilha", classe: "pequena",
      corpo: `<p class="dica">Abre no Excel ou no Google Planilhas.</p>
        <div class="lista-botoes">
          <button class="botao" data-de="${primeiroDia(ym)}" data-ate="${ultimoDia(ym)}" data-n="${ym}">Este mês (${nomeMes(ym)})</button>
          <button class="botao" data-de="${primeiroDia(ant)}" data-ate="${ultimoDia(ant)}" data-n="${ant}">Mês passado (${nomeMes(ant)})</button>
          <button class="botao" data-de="${ano}-01-01" data-ate="${ano}-12-31" data-n="${ano}">Este ano (${ano})</button>
          <button class="botao" data-de="1900-01-01" data-ate="2999-12-31" data-n="tudo">Tudo</button>
        </div>`,
    });
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-de]");
      if (!b) return;
      fecharFolha(dlg);
      baixarPlanilha(b.dataset.de, b.dataset.ate, "movimentos-" + b.dataset.n);
    });
  }
  async function baixarPlanilha(de, ate, nome) {
    try {
      const l = (await D.movimentosEntre(de, ate)).slice().sort((a, b) => a.data.localeCompare(b.data));
      const cel = (v) => { const s = String(v == null ? "" : v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
      const num = (v) => (Number(v) || 0).toFixed(2).replace(".", ",");
      const linhas = [["Dia", "Tipo", "Situação", "Descrição", "Cliente / Fornecedor", "Como pagou", "Entrada (R$)", "Saída (R$)", "Combinado para", "Anotação"].join(";")];
      for (const m of l) {
        linhas.push([dataBR(m.data), m.tipo === "entrada" ? "Entrada" : "Saída", m.pago ? (m.tipo === "entrada" ? "Recebido" : "Pago") : (m.tipo === "entrada" ? "A receber" : "A pagar"),
          m.descricao, nomeContato(m.contato_id), nomeForma(m.forma), m.tipo === "entrada" ? num(m.valor) : "", m.tipo === "saida" ? num(m.valor) : "",
          dataBR(m.vencimento), m.observacao || ""].map(cel).join(";"));
      }
      const blob = new Blob(["﻿" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const arq = `${CFG.slug || "caixa"}-${nome}.csv`;
      const toque = matchMedia("(pointer: coarse)").matches;
      if (toque && navigator.canShare) {
        const file = new File([blob], arq, { type: "text/csv" });
        if (navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: arq }); return; } catch (e) { if (e.name === "AbortError") return; } }
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = arq; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      avisar(`Planilha baixada (${l.length} anotações).`, { tipo: "bom" });
    } catch (e) { avisarErro(e); }
  }

  // ---------------------------------------------------------------- INSTALAR
  let pedidoInstalar = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pedidoInstalar = e; });
  async function instalarApp() {
    if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) { avisar("Você já está usando como aplicativo. 👍"); return; }
    if (pedidoInstalar) { pedidoInstalar.prompt(); const r = await pedidoInstalar.userChoice.catch(() => null); pedidoInstalar = null; if (r && r.outcome === "accepted") avisar("Pronto! Procure o ícone na tela do celular.", { tipo: "bom" }); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    folha({
      titulo: "Colocar na tela do celular",
      corpo: ios
        ? `<ol class="passos"><li>Abra este endereço no <b>Safari</b>.</li><li>Toque no botão <b>Compartilhar</b> (quadrado com seta para cima).</li><li>Toque em <b>Adicionar à Tela de Início</b> e depois em <b>Adicionar</b>.</li></ol>`
        : `<ol class="passos"><li>Abra este endereço no <b>Chrome</b>.</li><li>Toque nos <b>três pontinhos</b> (⋮) no canto de cima.</li><li>Toque em <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.</li></ol>
           <p class="dica">No computador, o Chrome e o Edge mostram um botão de instalar na barra de endereço.</p>`,
    });
  }

  // ---------------------------------------------------------------- recarregar / tempo real
  let timerRec = null;
  async function recarregar(contatosTambem = true) {
    try { if (contatosTambem) await carregarContatos(); } catch { /* */ }
    carregarUsadas();
    E.ultPendentes = null;
    await desenhar();
  }
  const digitando = () => { const a = document.activeElement; return a && conteudo.contains(a) && /INPUT|TEXTAREA/.test(a.tagName); };
  function agendarRecarga() { clearTimeout(timerRec); timerRec = setTimeout(() => { if (document.hidden) return; if (digitando()) { agendarRecarga(); return; } recarregar(); }, 700); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && $("telaApp").hidden === false) agendarRecarga(); });
  setInterval(() => { if (!document.hidden && !$("telaApp").hidden && !folhasAbertas.length && !digitando()) recarregar(false); }, 90000);
  function marcarConexao() { const c = $("conexao"); c.classList.toggle("off", !navigator.onLine); c.title = navigator.onLine ? "Conectado" : "Sem internet"; }
  window.addEventListener("online", () => { marcarConexao(); agendarRecarga(); });
  window.addEventListener("offline", marcarConexao);

  // ---------------------------------------------------------------- entrar / sair
  function mostrar(id) { ["telaAbrindo", "telaEntrar", "telaSemAcesso", "telaApp"].forEach((t) => { $(t).hidden = t !== id; }); }
  async function abrirSistema() {
    const emp = await D.escolherEmpresa();
    if (!emp) { $("semAcessoTexto").textContent = "Este usuário não tem acesso a este caixa. Fale com o administrador."; mostrar("telaSemAcesso"); return; }
    if (!emp.ativo) { $("semAcessoTexto").textContent = "O acesso a este caixa está suspenso. Fale com a SKL Soluções Digitais."; mostrar("telaSemAcesso"); return; }
    E.admin = emp.papel === "administrador";
    $("topoNome").textContent = emp.meu_nome || "";
    await carregarContatos();
    carregarUsadas();
    mostrar("telaApp");
    marcarConexao();
    D.aoMudar(() => agendarRecarga());
    history.replaceState({ pagina: "inicio" }, "");
    ir("inicio", true);
  }
  async function sair() {
    if (!(await confirmar("Sair do sistema neste aparelho?", { sim: "Sair" }))) return;
    await D.sair();
    $("entrarSenha").value = "";
    mostrar("telaEntrar");
  }
  $("semAcessoSair").onclick = async () => { await D.sair(); mostrar("telaEntrar"); };
  $("entrarOlho").onclick = () => {
    const s = $("entrarSenha"); const ver = s.type === "password";
    s.type = ver ? "text" : "password"; $("entrarOlho").textContent = ver ? "Ocultar" : "Mostrar";
  };
  $("formEntrar").addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = $("entrarUsuario").value.trim();
    const s = $("entrarSenha").value;
    const er = $("entrarErro");
    er.hidden = true;
    if (!u || !s) { er.textContent = "Escreva o usuário e a senha."; er.hidden = false; return; }
    const bt = $("entrarBotao"); bt.disabled = true; bt.textContent = "Entrando...";
    try {
      await D.entrar(u, s);
      localStorage.setItem(PREF + "ultimo-usuario", u);
      await abrirSistema();
    } catch (x) { er.textContent = x.message; er.hidden = false; }
    bt.disabled = false; bt.textContent = "Entrar";
  });

  (async function iniciar() {
    $("entrarUsuario").value = localStorage.getItem(PREF + "ultimo-usuario") || "";
    if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
    let tentativa = 0;
    for (;;) {
      try {
        const u = await D.sessao();
        if (!u) { mostrar("telaEntrar"); setTimeout(() => ($("entrarUsuario").value ? $("entrarSenha") : $("entrarUsuario")).focus(), 50); return; }
        await abrirSistema();
        return;
      } catch (e) {
        // sem internet ao abrir: não desconecta, tenta de novo
        tentativa++;
        if (tentativa === 1) { mostrar("telaAbrindo"); avisar("Sem conexão. Tentando de novo...", { tipo: "ruim" }); }
        await new Promise((r) => setTimeout(r, Math.min(30000, 3000 * tentativa)));
      }
    }
  })();
})();
