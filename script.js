/* ==============================================
   CICLO CARDÍACO — JAVASCRIPT PRINCIPAL
   Responsável por:
   - Cursor personalizado
   - Navegação e header com scroll
   - Animações de entrada (Intersection Observer)
   - Contador animado das estatísticas
   - Partículas decorativas
   - Sistema de fases interativo
   - Quiz com 10 perguntas
   ============================================== */


/* ==============================================
   1. DADOS — FASES DO CICLO CARDÍACO
   Objeto central com todas as informações
   das 5 fases para renderização dinâmica
   ============================================== */
const FASES = [
  {
    numero: "01",
    nome: "Enchimento Ventricular Passivo",
    descricao: "Tanto os átrios quanto os ventrículos estão em diástole. As válvulas atrioventriculares se abrem porque a pressão nos átrios é ligeiramente maior do que nos ventrículos vazios.",
    mecanismo: "<strong>Fluxo:</strong> Cerca de 70–80% do enchimento ventricular ocorre aqui, de forma passiva, apenas pela gravidade e gradiente de pressão. Nenhuma contração ativa ocorre nesta fase.",
    estado: ["diastole"],          // Que estado geral: sístole ou diástole
    metricas: [
      { valor: "85",  unidade: "mL",    label: "Vol. ventricular" },
      { valor: "80",  unidade: "mmHg",  label: "Press. aórtica"  },
      { valor: "—",   unidade: "",      label: "Débito sistólico" }
    ],
    valvulas: [
      { nome: "Mitral",       estado: "aberta"  },
      { nome: "Tricúspide",   estado: "aberta"  },
      { nome: "Aórtica",      estado: "fechada" },
      { nome: "Pulmonar",     estado: "fechada" }
    ],
    bulha: {
      tem: false,
      texto: "Nenhuma bulha cardíaca é gerada nesta fase — todas as câmaras estão relaxadas."
    }
  },
  {
    numero: "02",
    nome: "Sístole Atrial",
    descricao: "O nó sinoatrial dispara, causando a despolarização e contração dos átrios. O átrio se contrai para expelir os 20–30% restantes de sangue para dentro dos ventrículos.",
    mecanismo: "<strong>Volume Diastólico Final (VDF):</strong> Ao final desta fase, o ventrículo contém 120 mL de sangue — o máximo do ciclo. Este é o VDF de um adulto em repouso.",
    estado: ["sistole"],
    metricas: [
      { valor: "120", unidade: "mL",   label: "VDF (máximo)"    },
      { valor: "80",  unidade: "mmHg", label: "Press. aórtica"  },
      { valor: "—",   unidade: "",     label: "Débito sistólico" }
    ],
    valvulas: [
      { nome: "Mitral",      estado: "aberta"  },
      { nome: "Tricúspide",  estado: "aberta"  },
      { nome: "Aórtica",     estado: "fechada" },
      { nome: "Pulmonar",    estado: "fechada" }
    ],
    bulha: {
      tem: false,
      texto: "A contração atrial não gera bulha audível em condições normais. O nó sinoatrial dispara nesta fase."
    }
  },
  {
    numero: "03",
    nome: "Contração Ventricular Isovolumétrica",
    descricao: "É o início da sístole ventricular. A pressão nos ventrículos sobe e supera a dos átrios, forçando o fechamento das válvulas atrioventriculares.",
    mecanismo: "<strong>Por que 'Isovolumétrica'?</strong> As válvulas semilunares (Aórtica e Pulmonar) ainda estão fechadas. O ventrículo contrai como uma câmara fechada — a pressão sobe, mas o volume de sangue não muda.",
    estado: ["sistole"],
    metricas: [
      { valor: "120", unidade: "mL",   label: "Volume fixo"     },
      { valor: "80",  unidade: "mmHg", label: "Press. aórtica"  },
      { valor: "↑",   unidade: "",     label: "Press. subindo"  }
    ],
    valvulas: [
      { nome: "Mitral",      estado: "fechada" },
      { nome: "Tricúspide",  estado: "fechada" },
      { nome: "Aórtica",     estado: "fechada" },
      { nome: "Pulmonar",    estado: "fechada" }
    ],
    bulha: {
      tem: true,
      texto: "🔴 Primeira Bulha (B1) — \"TUM\": gerada pelo fechamento das válvulas Mitral e Tricúspide. Marca o início da sístole ventricular."
    }
  },
  {
    numero: "04",
    nome: "Ejeção Ventricular",
    descricao: "Quando a pressão ventricular excede a pressão na Aorta (80 mmHg) e na Artéria Pulmonar (10 mmHg), as válvulas semilunares abrem e o sangue é ejetado com força.",
    mecanismo: "<strong>Débito Sistólico:</strong> O volume que sai é de 70 mL. <strong>Volume Sistólico Final (VSF):</strong> Nem todo o sangue sai — sobram cerca de 50 mL no ventrículo, chamados de volume residual.",
    estado: ["sistole"],
    metricas: [
      { valor: "70",  unidade: "mL",   label: "Débito sistólico" },
      { valor: "120", unidade: "mmHg", label: "Press. aórtica"   },
      { valor: "50",  unidade: "mL",   label: "VSF (residual)"   }
    ],
    valvulas: [
      { nome: "Mitral",      estado: "fechada" },
      { nome: "Tricúspide",  estado: "fechada" },
      { nome: "Aórtica",     estado: "aberta"  },
      { nome: "Pulmonar",    estado: "aberta"  }
    ],
    bulha: {
      tem: false,
      texto: "Nenhuma bulha é gerada durante a ejeção. O sangue flui livremente pelas válvulas semilunares abertas."
    }
  },
  {
    numero: "05",
    nome: "Relaxamento Ventricular Isovolumétrico",
    descricao: "Início da diástole ventricular. A pressão nos ventrículos cai abaixo da pressão nas grandes artérias. O sangue tenta retornar, o que fecha as válvulas semilunares.",
    mecanismo: "<strong>Estado final:</strong> Todas as quatro válvulas estão fechadas novamente. O ventrículo relaxa e a pressão cai drasticamente, preparando o ciclo para reiniciar com o enchimento passivo.",
    estado: ["diastole"],
    metricas: [
      { valor: "50",  unidade: "mL",   label: "Vol. residual"   },
      { valor: "80",  unidade: "mmHg", label: "Press. aórtica"  },
      { valor: "↓",   unidade: "",     label: "Press. caindo"   }
    ],
    valvulas: [
      { nome: "Mitral",      estado: "fechada" },
      { nome: "Tricúspide",  estado: "fechada" },
      { nome: "Aórtica",     estado: "fechada" },
      { nome: "Pulmonar",    estado: "fechada" }
    ],
    bulha: {
      tem: true,
      texto: "🔵 Segunda Bulha (B2) — \"DUP\": gerada pelo fechamento das válvulas Aórtica e Pulmonar. Marca o fim da sístole e o início da diástole."
    }
  }
];


/* ==============================================
   2. DADOS — PERGUNTAS DO QUIZ
   10 perguntas sobre o ciclo cardíaco,
   cada uma com 4 opções e explicação detalhada
   ============================================== */
const PERGUNTAS = [
  {
    pergunta: "Qual é o Volume Diastólico Final (VDF) de um adulto em repouso?",
    opcoes: ["70 mL", "120 mL", "50 mL", "100 mL"],
    correta: 1,  // Índice da resposta correta (0 = primeira opção)
    explicacao: "O VDF é de 120 mL — é o volume máximo de sangue no ventrículo, atingido ao final da sístole atrial (fase 2)."
  },
  {
    pergunta: "O que torna a Contração Ventricular Isovolumétrica 'isovolumétrica'?",
    opcoes: [
      "O volume de sangue não muda pois todas as válvulas estão fechadas",
      "A pressão no ventrículo não muda durante a contração",
      "Apenas as válvulas semilunares estão abertas",
      "O átrio e o ventrículo contraem ao mesmo tempo"
    ],
    correta: 0,
    explicacao: "'Isovolumétrica' significa volume constante. Como todas as 4 válvulas estão fechadas nesta fase, o ventrículo contrai como câmara fechada — a pressão sobe mas o volume não muda."
  },
  {
    pergunta: "Qual válvula está entre o átrio esquerdo e o ventrículo esquerdo?",
    opcoes: ["Válvula Aórtica", "Válvula Pulmonar", "Válvula Mitral", "Válvula Tricúspide"],
    correta: 2,
    explicacao: "A válvula Mitral (ou bicúspide) fica entre o átrio esquerdo e o ventrículo esquerdo. A Tricúspide fica no lado direito."
  },
  {
    pergunta: "Qual bulha cardíaca é gerada pelo fechamento das válvulas semilunares?",
    opcoes: ["Primeira Bulha (B1)", "Segunda Bulha (B2)", "Terceira Bulha (B3)", "Nenhuma bulha"],
    correta: 1,
    explicacao: "A Segunda Bulha (B2) — som 'DUP' — é gerada pelo fechamento das válvulas Aórtica e Pulmonar (semilunares) no início da diástole ventricular."
  },
  {
    pergunta: "Que percentual do enchimento ventricular ocorre de forma passiva na fase 1?",
    opcoes: ["20–30%", "50%", "70–80%", "100%"],
    correta: 2,
    explicacao: "Na fase de Enchimento Ventricular Passivo, 70–80% do volume ventricular se completa apenas por gravidade e gradiente de pressão, sem contração ativa."
  },
  {
    pergunta: "Qual é o Débito Sistólico normal em um adulto em repouso?",
    opcoes: ["50 mL", "70 mL", "120 mL", "100 mL"],
    correta: 1,
    explicacao: "O Débito Sistólico é de 70 mL — é o volume ejetado a cada batimento. VDF (120 mL) - VSF (50 mL) = Débito Sistólico (70 mL)."
  },
  {
    pergunta: "Que pressão a aorta deve ter para que a válvula aórtica abra?",
    opcoes: [
      "A pressão ventricular deve ser menor que 80 mmHg",
      "A pressão ventricular deve exceder 80 mmHg",
      "A pressão deve ser igual a 10 mmHg",
      "A pressão da aorta não influencia a abertura"
    ],
    correta: 1,
    explicacao: "A válvula aórtica só abre quando a pressão do ventrículo esquerdo supera a pressão diastólica da aorta (80 mmHg). A pulmonar abre ao superar 10 mmHg."
  },
  {
    pergunta: "Em qual fase do ciclo cardíaco o nó sinoatrial dispara?",
    opcoes: [
      "Fase 1 — Enchimento Passivo",
      "Fase 2 — Sístole Atrial",
      "Fase 3 — Contração Isovolumétrica",
      "Fase 4 — Ejeção Ventricular"
    ],
    correta: 1,
    explicacao: "O nó sinoatrial dispara na Fase 2 (Sístole Atrial), gerando o impulso elétrico que causa a despolarização e contração dos átrios."
  },
  {
    pergunta: "Qual é o Volume Sistólico Final (VSF)?",
    opcoes: ["70 mL", "100 mL", "120 mL", "50 mL"],
    correta: 3,
    explicacao: "O VSF é de 50 mL — é o volume residual que permanece no ventrículo após a ejeção. Nem todo o sangue é expulso a cada batimento."
  },
  {
    pergunta: "Durante o Relaxamento Ventricular Isovolumétrico, qual é o estado das quatro válvulas?",
    opcoes: [
      "Todas abertas",
      "AV abertas, semilunares fechadas",
      "Todas fechadas",
      "AV fechadas, semilunares abertas"
    ],
    correta: 2,
    explicacao: "No Relaxamento Isovolumétrico, todas as 4 válvulas estão fechadas. As semilunares acabaram de fechar (gerando B2) e as AV ainda não abriram para o próximo ciclo."
  }
];


/* ==============================================
   3. CURSOR PERSONALIZADO
   Segue o mouse com efeito de lag suave
   ============================================== */

/**
 * Inicializa o cursor personalizado.
 * Usa dois elementos: anel externo (lento) e ponto central (rápido).
 */
function initCursor() {
  // Pega os elementos do cursor no HTML
  const cursor    = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursor-dot');

  // Posição atual e posição alvo (para suavização)
  let mouseX = 0, mouseY = 0;    // Posição do mouse
  let curX   = 0, curY   = 0;    // Posição atual do anel (suavizada)

  // Atualiza posição do mouse e do ponto central (imediato)
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Ponto segue imediatamente
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top  = mouseY + 'px';
  });

  // Loop de animação — anel segue com lerp (interpolação linear)
  function animateCursor() {
    // Fator de suavização: 0.12 = bem suave; 1 = sem atraso
    curX += (mouseX - curX) * 0.12;
    curY += (mouseY - curY) * 0.12;

    cursor.style.left = curX + 'px';
    cursor.style.top  = curY + 'px';

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Efeito hover: expande o anel ao passar em elementos interativos
  const interativos = 'a, button, .valve-card, .tnode, .quiz-option, .phase-nav';
  document.querySelectorAll(interativos).forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
  });

  // Também escuta novos elementos adicionados dinamicamente (quiz, fases)
  document.addEventListener('mouseenter', (e) => {
    if (e.target.matches && e.target.matches(interativos)) {
      cursor.classList.add('hovered');
    }
  }, true);

  document.addEventListener('mouseleave', (e) => {
    if (e.target.matches && e.target.matches(interativos)) {
      cursor.classList.remove('hovered');
    }
  }, true);
}


/* ==============================================
   4. HEADER — COMPORTAMENTO NO SCROLL
   ============================================== */

/**
 * Adiciona a classe 'scrolled' ao header quando
 * o usuário rola a página para baixo.
 */
function initHeader() {
  const header = document.getElementById('site-header');

  window.addEventListener('scroll', () => {
    // Adiciona classe se scrollou mais de 20px
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true }); // passive: true melhora performance no scroll

  // Menu mobile (hamburguer)
  const hamburger = document.getElementById('hamburger');
  const mainNav   = document.getElementById('main-nav');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mainNav.classList.toggle('open');
  });

  // Fecha menu ao clicar em um link
  mainNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mainNav.classList.remove('open');
    });
  });
}


/* ==============================================
   5. PARTÍCULAS DECORATIVAS DO HERO
   Cria partículas flutuantes no fundo do hero
   ============================================== */

/**
 * Gera partículas CSS animadas aleatoriamente
 * dentro do container do hero.
 */
function initParticles() {
  const container = document.getElementById('hero-particles');
  if (!container) return;

  // Número de partículas
  const QTD = 20;

  // Cores baseadas na paleta
  const CORES = ['#e8d5d5', '#c8d8e8', '#d4b8b8', '#a8bfd4', '#8b3a3a'];

  for (let i = 0; i < QTD; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    // Tamanho aleatório entre 4 e 16px
    const size = 4 + Math.random() * 12;

    // Posição horizontal aleatória
    const left = Math.random() * 100;

    // Posição vertical inicial aleatória
    const top = 20 + Math.random() * 70;

    // Cor aleatória da paleta
    const cor = CORES[Math.floor(Math.random() * CORES.length)];

    // Delay e duração aleatórios para variedade
    const delay    = Math.random() * 6;
    const duracao  = 6 + Math.random() * 6;

    // Aplica os estilos na partícula
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      top: ${top}%;
      background: ${cor};
      animation-delay: ${delay}s;
      animation-duration: ${duracao}s;
    `;

    container.appendChild(p);
  }
}


/* ==============================================
   6. CONTADOR ANIMADO (HERO STATS)
   Anima os números do hero de 0 até o valor final
   ============================================== */

/**
 * Anima um número de 0 até o valor target.
 * @param {HTMLElement} el  - Elemento que exibe o número
 * @param {number}      target - Valor final
 * @param {number}      duracao - Duração em ms
 */
function animarContador(el, target, duracao = 1500) {
  const inicio = performance.now();

  function atualizar(timestamp) {
    // Progresso de 0 a 1
    const progresso = Math.min((timestamp - inicio) / duracao, 1);

    // Easing: ease-out (desacelera no final)
    const easedProgress = 1 - Math.pow(1 - progresso, 3);

    // Valor atual arredondado
    const valorAtual = Math.round(easedProgress * target);
    el.textContent = valorAtual;

    // Continua animando até chegar ao valor final
    if (progresso < 1) {
      requestAnimationFrame(atualizar);
    }
  }

  requestAnimationFrame(atualizar);
}

/**
 * Inicializa os contadores do hero quando ficam visíveis.
 */
function initContadores() {
  const stats = document.querySelectorAll('.stat-number');

  // Usa Intersection Observer para disparar só quando visível
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target);
        animarContador(entry.target, target);
        observer.unobserve(entry.target); // Anima só uma vez
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(stat => observer.observe(stat));
}


/* ==============================================
   7. ANIMAÇÕES DE SCROLL (REVEAL)
   Elementos entram com fade-up ao aparecer na tela
   ============================================== */

/**
 * Adiciona a classe 'reveal' em elementos que devem
 * aparecer com animação ao fazer scroll.
 */
function initReveal() {
  // Seleciona todos os elementos que devem ser revelados
  const revelaveis = [
    '.intro-text',
    '.intro-visual',
    '.valve-card',
    '.bulha-card',
    '.phase-detail-panel',
    '.section-header'
  ];

  // Adiciona a classe reveal e delay escalonado
  revelaveis.forEach(seletor => {
    document.querySelectorAll(seletor).forEach((el, i) => {
      el.classList.add('reveal');

      // Delay escalonado para grupos (ex: cards de válvulas)
      if (i % 4 === 1) el.classList.add('reveal-delay-1');
      if (i % 4 === 2) el.classList.add('reveal-delay-2');
      if (i % 4 === 3) el.classList.add('reveal-delay-3');
    });
  });

  // Intersection Observer para ativar revelação
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,      // Dispara quando 10% do elemento está visível
    rootMargin: '0px 0px -40px 0px'  // Margem negativa no fundo
  });

  // Observa todos os elementos com classe reveal
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}


/* ==============================================
   8. SISTEMA DE FASES
   Gerencia a exibição interativa das 5 fases
   ============================================== */

// Índice da fase atual (começa na fase 0)
let faseAtual = 0;

/**
 * Renderiza o conteúdo da fase no painel de detalhes.
 * @param {number} indice - Índice da fase (0 a 4)
 */
function renderizarFase(indice) {
  const fase = FASES[indice];
  const painel = document.getElementById('phase-detail-inner');

  // Limpa o painel com animação de saída
  painel.style.opacity = '0';
  painel.style.transform = 'translateY(8px)';

  // Aguarda a animação de saída e renderiza novo conteúdo
  setTimeout(() => {

    // Gera o HTML das métricas
    const metricasHTML = fase.metricas.map(m => `
      <div class="pd-metric">
        <span class="pd-metric-value">${m.valor}</span>
        <span class="pd-metric-unit">${m.unidade}</span>
        <span class="pd-metric-label">${m.label}</span>
      </div>
    `).join('');

    // Gera o HTML das válvulas
    const valvulasHTML = fase.valvulas.map(v => `
      <div class="pd-valve-row">
        <span class="pd-valve-name">${v.nome}</span>
        <span class="pd-valve-state ${v.estado}">${v.estado.charAt(0).toUpperCase() + v.estado.slice(1)}</span>
      </div>
    `).join('');

    // Gera os badges de estado (sístole/diástole)
    const estadoHTML = fase.estado.map(e => `
      <span class="pd-estado-badge ${e}">${e.charAt(0).toUpperCase() + e.slice(1)}</span>
    `).join('');

    // Monta o HTML completo do painel
    painel.innerHTML = `
      <div class="pd-left">
        <div class="pd-num">${fase.numero}</div>
        <h3 class="pd-name">${fase.nome}</h3>
        <p class="pd-desc">${fase.descricao}</p>
        <div class="pd-mechanism">${fase.mecanismo}</div>
        <div class="pd-metrics">${metricasHTML}</div>
      </div>

      <div class="pd-right">
        <p class="pd-valves-title">Estado das Válvulas</p>
        <div class="pd-valves-list">${valvulasHTML}</div>

        <div class="pd-bulha ${fase.bulha.tem ? 'tem-bulha' : 'sem-bulha'}">
          ${fase.bulha.texto}
        </div>

        <div class="pd-estado">${estadoHTML}</div>
      </div>
    `;

    // Animação de entrada
    painel.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    painel.style.opacity    = '1';
    painel.style.transform  = 'translateY(0)';

  }, 200); // Delay de 200ms para a animação de saída
}

/**
 * Ativa uma fase específica na timeline e no painel.
 * @param {number} indice - Índice da fase (0 a 4)
 */
function ativarFase(indice) {
  // Atualiza o índice atual
  faseAtual = indice;

  // Atualiza os nodes da timeline
  const nodes = document.querySelectorAll('.tnode');
  nodes.forEach((node, i) => {
    node.classList.remove('active', 'visited');

    if (i === indice)    node.classList.add('active');
    if (i < indice)      node.classList.add('visited');
  });

  // Atualiza a barra de progresso da timeline
  const progresso = document.getElementById('timeline-progress');
  if (progresso) {
    // Calcula percentual com base no índice
    const pct = (indice / (FASES.length - 1)) * 100;
    progresso.style.width = pct + '%';
  }

  // Renderiza o conteúdo do painel
  renderizarFase(indice);

  // Atualiza os botões prev/next
  const btnPrev = document.getElementById('phase-prev');
  const btnNext = document.getElementById('phase-next');

  if (btnPrev) btnPrev.disabled = (indice === 0);
  if (btnNext) btnNext.disabled = (indice === FASES.length - 1);
}

/**
 * Inicializa a seção de fases e seus eventos.
 */
function initFases() {
  // Evento de clique nos nodes da timeline
  document.querySelectorAll('.tnode').forEach((node, i) => {
    node.addEventListener('click', () => ativarFase(i));
  });

  // Botão anterior
  const btnPrev = document.getElementById('phase-prev');
  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      if (faseAtual > 0) ativarFase(faseAtual - 1);
    });
  }

  // Botão próximo
  const btnNext = document.getElementById('phase-next');
  if (btnNext) {
    btnNext.addEventListener('click', () => {
      if (faseAtual < FASES.length - 1) ativarFase(faseAtual + 1);
    });
  }

  // Suporte a teclado (setas esquerda/direita) quando na seção
  document.addEventListener('keydown', (e) => {
    // Verifica se a seção de fases está visível no viewport
    const secao = document.getElementById('fases');
    if (!secao) return;

    const rect = secao.getBoundingClientRect();
    const visivel = rect.top < window.innerHeight && rect.bottom > 0;

    if (!visivel) return;

    if (e.key === 'ArrowLeft'  && faseAtual > 0)               ativarFase(faseAtual - 1);
    if (e.key === 'ArrowRight' && faseAtual < FASES.length - 1) ativarFase(faseAtual + 1);
  });

  // Renderiza a fase inicial (fase 0)
  ativarFase(0);
}


/* ==============================================
   9. QUIZ INTERATIVO
   Sistema completo de quiz com 10 perguntas,
   feedback imediato e resultado final com GIF
   ============================================== */

// Estado do quiz
let quizEstado = {
  perguntaAtual: 0,    // Índice da pergunta atual
  pontuacao: 0,        // Quantidade de acertos
  respondeu: false,    // Se o usuário já respondeu esta pergunta
  questoesMisturadas: [] // Perguntas embaralhadas
};

/**
 * Embaralha um array (algoritmo Fisher-Yates).
 * @param {Array} arr - Array a embaralhar
 * @returns {Array} Array embaralhado
 */
function embaralhar(arr) {
  const copia = [...arr]; // Não modifica o original
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * Atualiza a barra de progresso do quiz.
 */
function atualizarProgressoQuiz() {
  const { perguntaAtual } = quizEstado;
  const total = quizEstado.questoesMisturadas.length;

  // Preenche a barra proporcionalmente
  const fill  = document.getElementById('quiz-progress-fill');
  const label = document.getElementById('quiz-progress-label');

  if (fill)  fill.style.width  = ((perguntaAtual / total) * 100) + '%';
  if (label) label.textContent = `Pergunta ${perguntaAtual + 1} de ${total}`;
}

/**
 * Renderiza uma pergunta do quiz.
 * @param {number} indice - Índice da pergunta
 */
function renderizarPergunta(indice) {
  const questao  = quizEstado.questoesMisturadas[indice];
  const qArea    = document.getElementById('quiz-question-area');
  const qOpcoes  = document.getElementById('quiz-options');
  const feedback = document.getElementById('quiz-feedback');
  const btnNext  = document.getElementById('quiz-next-btn');

  if (!qArea || !qOpcoes) return;

  // Reseta o estado de "respondeu"
  quizEstado.respondeu = false;

  // Esconde feedback e botão de próxima
  feedback.style.display = 'none';
  btnNext.style.display  = 'none';

  // Renderiza a pergunta
  qArea.innerHTML = `
    <p class="q-number">Pergunta ${indice + 1}</p>
    <p class="q-text">${questao.pergunta}</p>
  `;

  // Renderiza as opções
  qOpcoes.innerHTML = questao.opcoes.map((opcao, i) => `
    <button class="quiz-option" data-indice="${i}">
      ${opcao}
    </button>
  `).join('');

  // Adiciona evento de clique nas opções
  qOpcoes.querySelectorAll('.quiz-option').forEach(btn => {
    btn.addEventListener('click', () => responder(parseInt(btn.dataset.indice)));

    // Cursor hover para os botões gerados dinamicamente
    btn.addEventListener('mouseenter', () => {
      document.getElementById('cursor')?.classList.add('hovered');
    });
    btn.addEventListener('mouseleave', () => {
      document.getElementById('cursor')?.classList.remove('hovered');
    });
  });

  // Atualiza a barra de progresso
  atualizarProgressoQuiz();
}

/**
 * Processa a resposta do usuário.
 * @param {number} indiceResposta - Índice da opção escolhida
 */
function responder(indiceResposta) {
  // Evita resposta dupla
  if (quizEstado.respondeu) return;
  quizEstado.respondeu = true;

  const questao    = quizEstado.questoesMisturadas[quizEstado.perguntaAtual];
  const acertou    = indiceResposta === questao.correta;
  const opcoes     = document.querySelectorAll('.quiz-option');
  const feedback   = document.getElementById('quiz-feedback');
  const btnNext    = document.getElementById('quiz-next-btn');
  const ehUltima   = quizEstado.perguntaAtual === quizEstado.questoesMisturadas.length - 1;

  // Adiciona pontuação se acertou
  if (acertou) quizEstado.pontuacao++;

  // Desabilita todos os botões e marca correto/incorreto
  opcoes.forEach((btn, i) => {
    btn.disabled = true;
    if (i === questao.correta)                    btn.classList.add('correct');
    if (i === indiceResposta && !acertou)         btn.classList.add('incorrect');
  });

  // Mostra o feedback com a explicação
  feedback.style.display = 'block';
  feedback.className     = `quiz-feedback ${acertou ? 'feedback-correct' : 'feedback-incorrect'}`;
  feedback.innerHTML     = `
    <strong>${acertou ? '✓ Correto!' : '✗ Incorreto'}</strong> — ${questao.explicacao}
  `;

  // Atualiza o botão de próxima pergunta
  btnNext.style.display  = 'block';
  btnNext.textContent    = ehUltima ? 'Ver resultado →' : 'Próxima pergunta →';

  // Evento de clique no botão de próxima/resultado
  btnNext.onclick = ehUltima ? mostrarResultado : proximaPergunta;
}

/**
 * Avança para a próxima pergunta.
 */
function proximaPergunta() {
  quizEstado.perguntaAtual++;
  renderizarPergunta(quizEstado.perguntaAtual);
}

/**
 * Exibe a tela de resultado final.
 */
function mostrarResultado() {
  const quizContainer = document.getElementById('quiz-container');
  const quizResult    = document.getElementById('quiz-result');
  const score         = quizEstado.pontuacao;
  const total         = quizEstado.questoesMisturadas.length;

  // Esconde o quiz e mostra o resultado
  quizContainer.style.display = 'none';
  quizResult.style.display    = 'block';

  // Define a pontuação
  document.getElementById('result-score').textContent = score;

  // Define título, mensagem e GIF conforme a pontuação
  const gifEl   = document.getElementById('result-gif');
  const titleEl = document.getElementById('result-title');
  const msgEl   = document.getElementById('result-msg');

  if (score === total) {
    // Pontuação perfeita
    titleEl.textContent = 'Perfeito! Excelente!';
    msgEl.textContent   = 'Você acertou todas as perguntas! Domínio completo do ciclo cardíaco.';
    gifEl.src = 'https://media.giphy.com/media/26u4cqiYI30juCOGY/giphy.gif';
    gifEl.alt = 'Celebração de pontuação perfeita';

  } else if (score >= 7) {
    // Boa pontuação
    titleEl.textContent = 'Muito bem!';
    msgEl.textContent   = `Você acertou ${score} de ${total} perguntas. Ótimo desempenho!`;
    gifEl.src = 'https://media.giphy.com/media/26u4cqiYI30juCOGY/giphy.gif';
    gifEl.alt = 'Boa pontuação';

  } else if (score >= 5) {
    // Pontuação mediana
    titleEl.textContent = 'Bom esforço!';
    msgEl.textContent   = `Você acertou ${score} de ${total} perguntas. Revise as fases e tente novamente!`;
    gifEl.src = 'https://media.giphy.com/media/26u4cqiYI30juCOGY/giphy.gifg';
    gifEl.alt = 'Pontuação mediana';

  } else {
    // Pontuação baixa
    titleEl.textContent = 'Continue estudando!';
    msgEl.textContent   = `Você acertou ${score} de ${total} perguntas. Revise o conteúdo e tente novamente!`;
    gifEl.src = 'https://media.giphy.com/media/26u4cqiYI30juCOGY/giphy.gif';
    gifEl.alt = 'Continue estudando';
  }

  // Atualiza a barra de progresso para 100%
  const fill = document.getElementById('quiz-progress-fill');
  if (fill) fill.style.width = '100%';
}

/**
 * Reinicia o quiz do zero.
 */
function reiniciarQuiz() {
  // Reseta o estado
  quizEstado.perguntaAtual = 0;
  quizEstado.pontuacao     = 0;
  quizEstado.respondeu     = false;
  quizEstado.questoesMisturadas = embaralhar(PERGUNTAS); // Re-embaralha

  // Esconde resultado e mostra o quiz
  document.getElementById('quiz-result').style.display    = 'none';
  document.getElementById('quiz-container').style.display = 'block';

  // Renderiza a primeira pergunta
  renderizarPergunta(0);
}

/**
 * Inicializa o quiz.
 */
function initQuiz() {
  // Embaralha as perguntas no início
  quizEstado.questoesMisturadas = embaralhar(PERGUNTAS);

  // Renderiza a primeira pergunta
  renderizarPergunta(0);

  // Botão de refazer
  const btnRetry = document.getElementById('quiz-retry-btn');
  if (btnRetry) {
    btnRetry.addEventListener('click', reiniciarQuiz);

    btnRetry.addEventListener('mouseenter', () => {
      document.getElementById('cursor')?.classList.add('hovered');
    });
    btnRetry.addEventListener('mouseleave', () => {
      document.getElementById('cursor')?.classList.remove('hovered');
    });
  }
}


/* ==============================================
   10. SMOOTH SCROLL PARA ÂNCORAS
   Melhora a navegação pelos links do menu
   ============================================== */

/**
 * Inicializa o scroll suave para links âncora internos.
 */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();

      const alvo = document.querySelector(link.getAttribute('href'));
      if (!alvo) return;

      // Calcula o offset do header fixo (64px)
      const headerAltura  = 64;
      const posicaoAlvo   = alvo.getBoundingClientRect().top + window.scrollY - headerAltura;

      window.scrollTo({
        top: posicaoAlvo,
        behavior: 'smooth'
      });
    });
  });
}


/* ==============================================
   11. CARDS DE VÁLVULAS — EFEITO HOVER 3D
   Inclinação suave ao mover o mouse sobre os cards
   ============================================== */

/**
 * Adiciona efeito de perspectiva 3D nos cards de válvulas.
 */
function initValveCards() {
  document.querySelectorAll('.valve-card').forEach(card => {

    card.addEventListener('mousemove', (e) => {
      const rect    = card.getBoundingClientRect();

      // Posição relativa do mouse dentro do card (0 a 1)
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top)  / rect.height;

      // Converte para graus de rotação (-8 a +8)
      const rotX =  (y - 0.5) * -10;
      const rotY =  (x - 0.5) *  10;

      card.style.transform    = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
      card.style.transition   = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.4s ease';
    });
  });
}


/* ==============================================
   12. ACTIVE LINK NA NAVEGAÇÃO (SCROLL SPY)
   Destaca o link do menu correspondente
   à seção visível na tela
   ============================================== */

/**
 * Observa as seções e atualiza o link ativo no menu.
 */
function initScrollSpy() {
  const secoes = document.querySelectorAll('section[id]');
  const links  = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Remove active de todos
        links.forEach(l => l.style.color = '');

        // Ativa o link correspondente à seção
        const linkAtivo = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (linkAtivo) linkAtivo.style.color = 'var(--marsala)';
      }
    });
  }, {
    threshold: 0.4,    // 40% da seção visível para ativar
    rootMargin: '-64px 0px 0px 0px'  // Compensa o header fixo
  });

  secoes.forEach(s => observer.observe(s));
}


/* ==============================================
   13. INICIALIZAÇÃO PRINCIPAL
   Aguarda o DOM estar pronto e inicializa
   todos os módulos na ordem correta
   ============================================== */

/**
 * Ponto de entrada principal — executa quando
 * o DOM estiver completamente carregado.
 */
document.addEventListener('DOMContentLoaded', () => {

  // 1. Cursor personalizado (primeiro para UX imediata)
  initCursor();

  // 2. Comportamento do header
  initHeader();

  // 3. Smooth scroll nas âncoras
  initSmoothScroll();

  // 4. Partículas do hero
  initParticles();

  // 5. Contadores animados das estatísticas
  initContadores();

  // 6. Animações de revelação no scroll
  initReveal();

  // 7. Sistema de fases interativo
  initFases();

  // 8. Cards de válvulas com efeito 3D
  initValveCards();

  // 9. Quiz interativo
  initQuiz();

  // 10. Scroll spy na navegação
  initScrollSpy();

  // Log de confirmação no console (pode remover em produção)
  console.log('🫀 Ciclo Cardíaco — Aplicação iniciada com sucesso!');
});
