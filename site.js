{
  // ---------- Conteúdo em listas ----------
  const recursos = [
    ['Bíblia completa', 'Os 73 livros, com busca, filtro por Testamento, marca-texto, anotações e imagens de versículos para compartilhar.'],
    ['Oração do dia', 'Uma oração para cada dia, com o versículo que a acompanha.'],
    ['Santo Terço guiado', 'Os mistérios do dia, as contas que se colorem e a oração passando linha a linha.'],
    ['Mãe que ora', 'Orações da mãe, reflexões, artigos e histórias de mulheres santas.'],
    ['Para este momento', 'Cartões que mudam com a hora do dia, as datas da Igreja e a fase da sua maternidade.'],
    ['Estudo bíblico', 'Planos de leitura com o dia de hoje e uma comemoração a cada dia concluído.'],
    ['Minha semana com Deus', 'Um diário que se preenche sozinho com o que você reza e lê.'],
    ['Lembretes de oração', 'Manhã, Ângelus, Hora da Misericórdia e noite, cada um abrindo a oração certa.'],
    ['Palavra para Mim', 'Um capítulo sorteado para você, e um widget na tela do Android.'],
    ['Modo noturno', 'Leitura confortável à noite, para as madrugadas com o bebê.'],
  ];
  const fases = [
    'O salão do Chefão Morcego', 'O labirinto do morcego', 'A casa e o desafio final',
    'A floresta dos pequeninos', 'A jornada do lobo', 'O vale do fogo',
    'A floresta dos pássaros', 'O lago da ponte', 'O castelo da princesa',
  ];
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  document.getElementById('recursos').innerHTML =
    recursos.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('');
  document.getElementById('fases').innerHTML =
    fases.map((f) => `<li>${esc(f)}</li>`).join('') + '<li class="breve">A próxima fase está sendo desenhada</li>';

  // ---------- Cena em pixel art do jogo (desenho original) ----------
  const cores = {
    w: '#2b63a8', W: '#4f8fd4', g: '#4f9a3c', G: '#3c7d2e', s: '#e2c27a', S: '#c9a45c',
    t: '#1f5a2a', T: '#2f7a37', b: '#6b4423', c: '#a0662b', y: '#ffd23f', k: '#f2c391',
    r: '#d2453a', h: '#5a3a1e', d: '#c98b4b', D: '#8a5a2b', n: '#1b1b2b', p: '#ff7aa8', e: '#ffffff',
  };
  function cena() {
    const L = 32, A = 18, m = [];
    for (let y = 0; y < A; y++) {
      m.push([]);
      for (let x = 0; x < L; x++) {
        const dx = (x - 16) / 13.5, dy = (y - 10) / 7.2;
        const r = dx * dx + dy * dy + 0.08 * Math.sin(x * 1.7 + y * 0.9);
        m[y].push(r < 0.82 ? ((x + y) % 5 === 0 ? 'G' : 'g') : r < 1 ? 's' : ((x * 7 + y * 3) % 11 === 0 ? 'W' : 'w'));
      }
    }
    const p = (x, y, c) => { if (m[y] && m[y][x] !== undefined) m[y][x] = c; };
    // caminho de areia
    for (let x = 6; x < 27; x++) p(x, Math.round(11 + 2 * Math.sin(x / 3.2)), 's');
    for (let y = 6; y < 12; y++) p(22, y, 's');
    // árvores
    for (const [x, y] of [[7, 6], [10, 5], [5, 9], [26, 9], [24, 13], [9, 14], [19, 4]]) {
      p(x, y, 'T'); p(x + 1, y, 't'); p(x, y + 1, 't'); p(x + 1, y + 1, 't'); p(x, y + 2, 'b');
    }
    // flores
    for (const [x, y] of [[13, 6], [17, 15], [27, 12], [6, 12]]) p(x, y, 'p');
    // baú
    p(22, 5, 'c'); p(23, 5, 'c'); p(22, 4, 'D'); p(23, 4, 'D'); p(22, 5, 'y');
    // herói de coroa
    const heroi = ['y.y', 'hhh', 'kkk', 'rrr', 'r.r'];
    heroi.forEach((l, j) => [...l].forEach((c, i) => c !== '.' && p(14 + i, 7 + j, c)));
    p(14, 9, 'n'); p(16, 9, 'n');
    // cachorro
    const cao = ['d..', 'ddd', 'D.D'];
    cao.forEach((l, j) => [...l].forEach((c, i) => c !== '.' && p(17 + i, 10 + j, c)));
    // corações no alto
    for (const x of [1, 3, 5]) { p(x, 1, 'r'); p(x, 2, 'r'); }
    p(7, 1, 'y');
    let s = '';
    m.forEach((l, y) => l.forEach((c, x) => { s += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${cores[c]}"/>`; }));
    return s;
  }
  const desenho = cena();
  document.querySelectorAll('[data-cena]').forEach((svg) => {
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.innerHTML = desenho;
  });

  // ---------- Logo animada ----------
  const abertura = document.getElementById('abertura');
  let logo = null;
  const pronta = () => abertura.classList.add('pronta');
  const tocarLogo = () => {
    abertura.classList.remove('pronta');
    if (logo) { logo.tocar(); return; }
    window.LogoOlea.iniciar(document.getElementById('logo'), { aoTerminar: pronta })
      .then((api) => { logo = api; })
      .catch(pronta);
  };
  const pular = () => { if (logo) logo.pular(); else pronta(); };
  document.getElementById('pular').addEventListener('click', (e) => { e.stopPropagation(); pular(); });
  abertura.addEventListener('click', (e) => { if (!abertura.classList.contains('pronta') && !e.target.closest('a')) pular(); });

  // ---------- Navegação pelas páginas (endereço com #) ----------
  let vistaAtual = '';
  function mostrar() {
    const id = decodeURIComponent(location.hash.slice(1)) || 'inicio';
    const alvo = document.getElementById(id) || document.getElementById('inicio');
    const vista = alvo.closest('[data-view]');
    const nome = vista.dataset.view;
    const mudou = nome !== vistaAtual;
    document.querySelectorAll('[data-view]').forEach((v) => v.classList.toggle('ativa', v === vista));
    document.body.classList.toggle('em-casa', nome === 'inicio');
    document.querySelectorAll('nav a').forEach((a) => {
      const h = a.getAttribute('href').slice(1);
      if (h === id || (h === 'inicio' && nome === 'inicio' && id === 'inicio')) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (alvo === vista) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (nome === 'inicio') tocarLogo();
    } else {
      if (mudou && nome === 'inicio') tocarLogo();
      requestAnimationFrame(() => alvo.scrollIntoView({ behavior: mudou ? 'instant' : 'smooth' }));
    }
    const titulos = { inicio: 'Estúdio Olea', 'biblia-para-maes': 'Bíblia para Mães · Estúdio Olea', 'lenda-dos-desafios': 'A Lenda dos Desafios · Estúdio Olea' };
    document.title = titulos[nome];
    vistaAtual = nome;
  }
  // Voltar ao início sempre toca a abertura de novo, mesmo já estando nela.
  document.querySelectorAll('[data-casa]').forEach((a) => a.addEventListener('click', (e) => {
    if (location.hash === '#inicio' || location.hash === '') { e.preventDefault(); history.replaceState(null, '', '#inicio'); vistaAtual = ''; mostrar(); }
  }));
  addEventListener('hashchange', mostrar);
  mostrar();

  // O logo pequeno do cabeçalho aparece no início depois de descer a página.
  const marcarRolagem = () => document.body.classList.toggle('rolou', scrollY > innerHeight * 0.5);
  addEventListener('scroll', marcarRolagem, { passive: true });
  marcarRolagem();
}
