// Tutoriais do SKL Caixa: passo a passo de cada tarefa, em linguagem simples.
// Cada item: ic (ícone), t (título), p (passos; pode ter <b>), d (dica, opcional),
// fazer (botão "Fazer agora": { acao, p?, f?, m?, rotulo }), admin (só para administrador),
// palavras (outras palavras que a pessoa pode procurar).
window.TUTORIAIS = [
  {
    grupo: "O dia a dia",
    itens: [
      {
        ic: "➕", t: "Anotar dinheiro que entrou",
        palavras: "receber recebi cliente pagou serviço conserto venda entrada",
        p: [
          "Na tela <b>Início</b>, toque no botão verde <b>Entrou dinheiro</b>.",
          "Em <b>Quanto?</b>, escreva o valor. Pode ser do jeito que você fala: <b>500</b>, <b>89,90</b> ou <b>1.250</b>.",
          "Em <b>Do que foi?</b>, escreva o serviço (ex.: <b>Troca de tela iPhone 11</b>) ou toque numa das sugestões embaixo do campo.",
          "Deixe marcado <b>Sim, recebi</b>. Se quiser, toque em como o cliente pagou (Dinheiro, Pix, Cartão...).",
          "Se quiser, escreva o nome do cliente. Se ele ainda não existe, o sistema cadastra sozinho.",
          "Toque em <b>Salvar entrada</b>. Pronto!",
        ],
        d: "Errou logo depois de salvar? Toque em <b>Desfazer</b> no aviso que aparece embaixo da tela.",
        fazer: { acao: "entrada", rotulo: "Anotar uma entrada agora" },
      },
      {
        ic: "➖", t: "Anotar dinheiro que saiu (paguei algo)",
        palavras: "paguei pagar fornecedor compra peça despesa gasto conta luz aluguel saída",
        p: [
          "Na tela <b>Início</b>, toque no botão vermelho <b>Saiu dinheiro</b>.",
          "Em <b>Quanto?</b>, escreva o valor.",
          "Em <b>Pagou o quê?</b>, escreva o que foi (ex.: <b>Tela do Galaxy A54</b>, <b>Conta de luz</b>) ou toque numa sugestão.",
          "Deixe marcado <b>Sim, paguei</b> e, se quiser, toque em como pagou.",
          "Se quiser, escreva o nome do fornecedor ou da pessoa.",
          "Toque em <b>Salvar saída</b>.",
        ],
        fazer: { acao: "saida", rotulo: "Anotar uma saída agora" },
      },
      {
        ic: "📅", t: "Anotar algo que aconteceu em outro dia",
        palavras: "ontem data dia anterior esqueci de anotar",
        p: [
          "Comece a anotação normalmente (<b>Entrou dinheiro</b> ou <b>Saiu dinheiro</b>).",
          "Perto do fim, onde aparece <b>Dia: Hoje</b>, toque em <b>Mudar dia</b>.",
          "Escolha o dia certo no calendário e salve.",
        ],
      },
      {
        ic: "📝", t: "Guardar um detalhe a mais na anotação",
        palavras: "observação anotação detalhe imei defeito garantia",
        p: [
          "Na anotação, toque em <b>+ Anotação (se quiser)</b>, logo antes do botão de salvar.",
          "Escreva o que quiser lembrar depois (ex.: <b>garantia de 90 dias</b>, <b>IMEI</b>, defeito).",
        ],
      },
    ],
  },
  {
    grupo: "Quem deve e contas a pagar",
    itens: [
      {
        ic: "⏱", t: "Cliente vai pagar depois (fiado)",
        palavras: "fiado depois deve devendo combinou prazo a receber pendente",
        p: [
          "Toque em <b>Entrou dinheiro</b> e escreva o valor e o serviço.",
          "Em <b>Já recebeu?</b>, toque em <b>Vai pagar depois</b>.",
          "Em <b>Combinou para quando?</b>, toque num prazo (Amanhã, Em 7 dias...) ou em <b>Escolher dia</b>. Pode deixar <b>Sem data</b>.",
          "Escreva o nome do cliente (e o WhatsApp dele, se quiser cobrar depois pelo sistema).",
          "Toque em <b>Salvar entrada</b>. O valor vai para a aba <b>A receber</b>, e não conta como dinheiro no caixa até ele pagar.",
        ],
        fazer: { acao: "ir", p: "pendentes", f: "receber", rotulo: "Ver quem está devendo" },
      },
      {
        ic: "✅", t: "O cliente pagou o que devia (tudo ou uma parte)",
        palavras: "recebeu pagou parte parcela metade quitou baixa",
        p: [
          "Toque em <b>A receber</b>, no menu.",
          "Ache o cliente e toque em <b>Recebeu</b>.",
          "Se ele pagou tudo, só toque em <b>Confirmar</b>.",
          "Se pagou só uma parte, apague o valor, escreva quanto ele pagou e toque em <b>Confirmar</b>. O que falta continua em <b>A receber</b>.",
        ],
        d: "Quem está atrasado aparece em vermelho, primeiro da lista.",
        fazer: { acao: "ir", p: "pendentes", f: "receber", rotulo: "Abrir A receber" },
      },
      {
        ic: "💬", t: "Cobrar um cliente pelo WhatsApp",
        palavras: "cobrar cobrança whatsapp lembrar mensagem",
        p: [
          "Toque em <b>A receber</b>, no menu.",
          "No cliente, toque em <b>Cobrar</b>. O WhatsApp abre com uma mensagem educada já escrita, com o valor.",
          "Confira a mensagem e envie pelo próprio WhatsApp.",
        ],
        d: "O botão <b>Cobrar</b> só aparece se o cliente tiver telefone cadastrado. Para colocar, veja o tutorial <b>Clientes e fornecedores</b>.",
      },
      {
        ic: "🧾", t: "Conta que eu vou pagar depois",
        palavras: "a pagar boleto fornecedor prazo depois conta",
        p: [
          "Toque em <b>Saiu dinheiro</b> e escreva o valor e o que é.",
          "Em <b>Já pagou?</b>, toque em <b>Vou pagar depois</b> e escolha a data combinada.",
          "Salve. A conta fica em <b>A receber → A pagar</b>.",
          "Quando pagar, abra <b>A receber</b>, toque em <b>A pagar</b>, depois em <b>Pagou</b> e em <b>Confirmar</b>.",
        ],
        fazer: { acao: "ir", p: "pendentes", f: "pagar", rotulo: "Ver contas a pagar" },
      },
    ],
  },
  {
    grupo: "Consertar um erro",
    itens: [
      {
        ic: "✎", t: "Corrigir uma anotação errada",
        palavras: "corrigir editar mudar valor errado trocar",
        p: [
          "Ache a anotação na tela <b>Início</b> (Últimas anotações) ou em <b>Movimentos</b>.",
          "Toque nela para abrir.",
          "Toque em <b>✎ Corrigir</b>, arrume o que estiver errado e toque em <b>Salvar correção</b>.",
        ],
      },
      {
        ic: "🗑", t: "Apagar uma anotação e recuperar depois",
        palavras: "apagar excluir lixeira recuperar voltar desfazer",
        p: [
          "Toque na anotação para abrir e depois em <b>🗑 Apagar</b>.",
          "Ela vai para a <b>Lixeira</b> e fica lá por 60 dias.",
          "Para recuperar: toque em <b>Mais</b> → <b>Lixeira</b> → <b>Voltar</b> na anotação.",
        ],
        fazer: { acao: "mais", m: "lixeira", rotulo: "Abrir a lixeira" },
      },
    ],
  },
  {
    grupo: "Ver como está o caixa",
    itens: [
      {
        ic: "≡", t: "Ver tudo que entrou e saiu no mês",
        palavras: "movimentos extrato mês relatório total sobrou procurar buscar",
        p: [
          "Toque em <b>Movimentos</b>, no menu.",
          "Use as setas <b>‹</b> e <b>›</b> para trocar de mês.",
          "Em cima aparecem o total que <b>Entrou</b>, que <b>Saiu</b> e quanto <b>Sobrou</b>.",
          "Toque em <b>Entradas</b>, <b>Saídas</b> ou <b>A receber / pagar</b> para ver só um tipo.",
          "Para achar algo, escreva no campo <b>Procurar</b> (serviço, cliente ou valor).",
        ],
        fazer: { acao: "ir", p: "movimentos", rotulo: "Abrir Movimentos" },
      },
      {
        ic: "📊", t: "Comparar os meses",
        palavras: "gráfico meses ano comparar resumo",
        p: [
          "Toque em <b>Mais</b>, no menu.",
          "Desça a tela até <b>Últimos 12 meses</b>: o gráfico mostra o que entrou (verde) e saiu (vermelho) em cada mês, e a tabela mostra quanto sobrou.",
        ],
      },
      {
        ic: "⬇", t: "Baixar planilha (para o contador ou o Excel)",
        palavras: "planilha excel contador exportar baixar csv",
        p: [
          "Toque em <b>Mais</b> → <b>Baixar planilha</b>.",
          "Escolha o período: este mês, mês passado, este ano ou tudo.",
          "No celular, escolha onde mandar (WhatsApp, e-mail...). No computador, o arquivo vai para a pasta Downloads.",
        ],
        fazer: { acao: "mais", m: "planilha", rotulo: "Baixar uma planilha" },
      },
    ],
  },
  {
    grupo: "Clientes e fornecedores",
    itens: [
      {
        ic: "☺", t: "Clientes e fornecedores",
        palavras: "pessoas cliente fornecedor cadastro telefone whatsapp histórico",
        p: [
          "Toque em <b>Pessoas</b>, no menu. Em cima escolha <b>Clientes</b> ou <b>Fornecedores</b>.",
          "Quem você escreve numa anotação já aparece aqui sozinho. Para cadastrar à parte, toque em <b>+ Novo</b>.",
          "Toque numa pessoa para ver tudo que ela já pagou, quanto deve, e os botões <b>WhatsApp</b> e <b>Ligar</b>.",
          "Para colocar ou trocar o telefone, toque em <b>✎ Editar</b>.",
        ],
        fazer: { acao: "ir", p: "pessoas", rotulo: "Abrir Pessoas" },
      },
    ],
  },
  {
    grupo: "Celular, senha e acesso",
    itens: [
      {
        ic: "📲", t: "Colocar o sistema na tela do celular",
        palavras: "instalar aplicativo app ícone atalho tela inicial",
        p: [
          "Toque em <b>Mais</b> → <b>Colocar na tela do celular</b> e siga o que aparecer.",
          "No Android (Chrome): três pontinhos <b>⋮</b> → <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.",
          "No iPhone (Safari): botão <b>Compartilhar</b> → <b>Adicionar à Tela de Início</b>.",
          "Depois é só abrir pelo ícone, como qualquer aplicativo.",
        ],
        fazer: { acao: "mais", m: "instalar", rotulo: "Colocar na tela agora" },
      },
      {
        ic: "🔑", t: "Trocar minha senha",
        palavras: "senha trocar mudar segurança",
        p: [
          "Toque em <b>Mais</b> → <b>Trocar minha senha</b>.",
          "Escreva a senha nova (pelo menos 6 letras ou números), repita e salve.",
          "Na próxima vez, entre com a senha nova.",
        ],
        fazer: { acao: "mais", m: "senha", rotulo: "Trocar minha senha" },
      },
      {
        ic: "🔒", t: "Esqueci a senha",
        palavras: "esqueci senha não consigo entrar bloqueado",
        p: [
          "Peça para o administrador do sistema: em <b>Mais</b> → <b>Usuários</b>, ele toca em <b>Senha</b> ao lado do seu nome e cria uma nova.",
          "Se o administrador for você, fale com a SKL pelo WhatsApp (botão no fim desta página).",
        ],
      },
      {
        ic: "👥", t: "Cadastrar um funcionário", admin: true,
        palavras: "usuário funcionário cadastrar acesso novo login",
        p: [
          "Toque em <b>Mais</b> → <b>Usuários</b> → <b>+ Novo usuário</b>.",
          "Escreva o nome da pessoa, o <b>usuário</b> para entrar (curto, sem espaço nem acento, ex.: <b>joao</b>) e uma senha.",
          "Escolha o tipo: <b>Funcionário</b> anota e vê o caixa. <b>Administrador</b> também cadastra usuários.",
          "Toque em <b>Cadastrar</b> e passe o usuário e a senha para a pessoa.",
          "Se a pessoa sair da loja, toque em <b>Desativar</b> ao lado do nome dela.",
        ],
        fazer: { acao: "mais", m: "usuarios", rotulo: "Abrir Usuários" },
      },
      {
        ic: "🟢", t: "A bolinha verde lá em cima",
        palavras: "bolinha verde vermelha internet conexão offline",
        p: [
          "<b>Verde</b>: está conectado, tudo que você anota é guardado na hora.",
          "<b>Vermelha</b>: sem internet. Espere voltar a internet antes de anotar.",
          "O que você anota no celular aparece no computador (e o contrário) sozinho, em poucos segundos.",
        ],
      },
    ],
  },
];
