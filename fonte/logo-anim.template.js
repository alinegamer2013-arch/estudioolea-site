/* Abertura animada da logo do Estúdio Olea.
 * Gerado por fonte/monta-logo.py a partir da logo original: não edite os dados à mão.
 *
 * O mapa (MAPA) guarda, para cada ponto da logo, a tinta (canal vermelho) e o
 * momento em que ele aparece (canal verde, de 0 a 1): primeiro "Estúdio", letra
 * por letra; depois o infinito, desenhado como um traço; depois "lea".
 * As azeitonas são desenhadas à parte, para poderem olhar e piscar.
 */
window.LogoOlea = (() => {
  const MAPA = '__MAPA__';
  const AZ = ['__AZ0__', '__AZ1__'];
  const D = __DADOS__;

  // Linha do tempo, em milissegundos.
  const T = {
    escrita: [0, 3300],   // Estúdio, infinito e lea
    surge: [3050, 3500],  // as azeitonas aparecem
    olha: [3650, 3950],   // o brilho vai para o centro: olham para quem vê
    pisca: [4150, 4450],  // a azeitona da direita dá a piscadinha
    volta: [4650, 5000],  // o brilho volta ao lugar da logo
    fim: 5000,
  };

  const carregar = (src) => new Promise((ok, erro) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = erro;
    i.src = src;
  });

  const lim = (x) => Math.max(0, Math.min(1, x));
  const trecho = (t, [a, b]) => lim((t - a) / (b - a));
  const suave = (x) => x * x * (3 - 2 * x);
  const mola = (x) => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

  // A escrita não anda em ritmo único: o infinito leva mais tempo que as letras.
  const ritmo = (x) => {
    const pts = [[0, 0], [0.28, 0.30], [0.72, 0.72], [1, 1]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      if (x <= x1) return y0 + (y1 - y0) * ((x - x0) / (x1 - x0));
    }
    return 1;
  };

  async function iniciar(canvas, { aoTerminar } = {}) {
    const [mapa, ...azImgs] = await Promise.all([carregar(MAPA), ...AZ.map(carregar)]);
    const W = D.w, H = D.h;

    // Lê o mapa uma vez.
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = H;
    const tc = tmp.getContext('2d', { willReadFrequently: true });
    tc.drawImage(mapa, 0, 0);
    const px = tc.getImageData(0, 0, W, H).data;
    const idx = [], tinta = [], quando = [];
    for (let i = 0, p = 0; i < px.length; i += 4, p++) {
      if (px[i] > 0) { idx.push(p); tinta.push(px[i] / 255); quando.push(px[i + 1] / 255); }
    }
    const camada = document.createElement('canvas');
    camada.width = W; camada.height = H;
    const cc = camada.getContext('2d');
    const img = cc.createImageData(W, H);

    const ctx = canvas.getContext('2d');
    let cor = [86, 88, 53], fundo = '#fbf3e4';
    const lerCores = () => {
      const cs = getComputedStyle(canvas);
      fundo = getComputedStyle(document.body).backgroundColor || fundo;
      const m = cs.color.match(/\d+/g);
      if (m) cor = m.slice(0, 3).map(Number);
      // Azeitonas na cor da tinta.
      azCor = azImgs.map((im) => {
        const c = document.createElement('canvas');
        c.width = im.width; c.height = im.height;
        const x = c.getContext('2d');
        x.drawImage(im, 0, 0);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = `rgb(${cor})`;
        x.fillRect(0, 0, c.width, c.height);
        return c;
      });
    };
    let azCor = [];
    lerCores();

    let ultimoP = -1;
    function pintarEscrita(p) {
      if (p === ultimoP) return;
      ultimoP = p;
      const d = img.data, w = 0.012;
      for (let k = 0; k < idx.length; k++) {
        const o = idx[k] * 4;
        d[o] = cor[0]; d[o + 1] = cor[1]; d[o + 2] = cor[2];
        d[o + 3] = 255 * tinta[k] * lim((p - quando[k]) / w);
      }
      cc.putImageData(img, 0, 0);
    }

    function ajustar() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(Math.min(W, r.width * dpr));
      canvas.height = Math.round(canvas.width * H / W);
    }

    function azeitona(i, t) {
      const o = D.olives[i], b = D.bodies[i], az = azCor[i];
      if (!az) return;
      const surge = mola(trecho(t, [T.surge[0] + i * 90, T.surge[1] + i * 90]));
      if (surge <= 0) return;
      // Piscadinha: só a da direita fecha e abre.
      let fecha = 1;
      if (i === 1) {
        const k = trecho(t, T.pisca);
        fecha = 1 - 0.92 * Math.sin(Math.PI * k);
      }
      // Brilho: do lugar da logo para o centro e de volta.
      const olhar = suave(trecho(t, T.olha)) * (1 - suave(trecho(t, T.volta)));
      const cx = o.body.cx, cy = o.body.cy;
      const sx = o.shine.cx + (cx - o.shine.cx) * olhar;
      const sy = o.shine.cy + (cy - 3 - o.shine.cy) * olhar;
      // Olhando para frente, o brilho fica mais redondo, como uma pupila.
      const crX = 1 + 0.12 * olhar, crY = 1 + 0.55 * olhar;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(surge, surge * fecha);
      ctx.translate(-cx, -cy);
      ctx.drawImage(az, b.x, b.y);
      if (fecha > 0.35) {
        ctx.fillStyle = fundo;
        ctx.beginPath();
        ctx.ellipse(sx, sy, o.shine.rx * crX, o.shine.ry * crY,
          o.shine.ang * Math.PI / 180, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function desenhar(t) {
      const p = ritmo(trecho(t, T.escrita));
      pintarEscrita(p);
      const s = canvas.width / W;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(camada, 0, 0);
      azeitona(0, t);
      azeitona(1, t);
    }

    let inicio = 0, quadro = 0, tAtual = 0, terminou = false;
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function passo(agora) {
      if (!inicio) inicio = agora;
      tAtual = agora - inicio;
      desenhar(Math.min(tAtual, T.fim));
      if (tAtual < T.fim) quadro = requestAnimationFrame(passo);
      else acabar();
    }
    function acabar() {
      if (terminou) return;
      terminou = true;
      cancelAnimationFrame(quadro);
      desenhar(T.fim);
      aoTerminar && aoTerminar();
    }

    ajustar();
    const ro = new ResizeObserver(() => { ajustar(); ultimoP = -1; desenhar(Math.min(tAtual, T.fim)); });
    ro.observe(canvas);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { lerCores(); ultimoP = -1; desenhar(Math.min(tAtual, T.fim)); });
    new MutationObserver(() => { lerCores(); ultimoP = -1; desenhar(Math.min(tAtual, T.fim)); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const api = {
      tocar() {
        terminou = false; inicio = 0; tAtual = 0; ultimoP = -1;
        cancelAnimationFrame(quadro);
        if (parado) { tAtual = T.fim; acabar(); return; }
        quadro = requestAnimationFrame(passo);
      },
      pular() { tAtual = T.fim; acabar(); },
    };
    api.tocar();
    return api;
  }

  return { iniciar, duracao: T.fim };
})();
