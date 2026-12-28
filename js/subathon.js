/* ===== Cinebruh · subathon: aba ativada pelo cartão SUBATHON no Trello (cronograma.json) ou site.json =====
   Overlays (timer e metas) só são montadas quando a aba está aberta e devem ser sempre versões SOMENTE LEITURA. */
const SB_CHANNEL = 'brunarodrigues';
const SB_SEEN_KEY = 'bru-sb-seen';
const SB_CHAT_KEY = 'bru-sb-chat';
const SB_PLAYER_PLAT_KEY = 'bru-sb-player-plat';
const SB_CHAT_PLAT_KEY = 'bru-sb-chat-plat';
const sbId = (cfg, tr) => `${(tr && tr.inicio) || cfg.inicio || ''}|${cfg.titulo || ''}`;
const sbGet = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
const sbPlat = k => sbGet(k) === 'kick' ? 'kick' : 'twitch';
const sbPlayerSrc = (plat, host) => plat === 'kick'
  ? `https://player.kick.com/${SB_CHANNEL}?autoplay=true`
  : (host ? `https://player.twitch.tv/?channel=${SB_CHANNEL}&parent=${host}&autoplay=true` : '');
const sbChatSrc = (plat, host) => {
  if(plat === 'kick') return `https://kick.com/popout/${SB_CHANNEL}/chat`;
  if(!host) return '';
  const dark = document.documentElement.getAttribute('data-theme') === 'dark' ? '&darkpopout' : '';
  return `https://www.twitch.tv/embed/${SB_CHANNEL}/chat?parent=${host}${dark}`;
};
const sbChatPopout = plat => plat === 'kick'
  ? `https://kick.com/popout/${SB_CHANNEL}/chat`
  : `https://www.twitch.tv/popout/${SB_CHANNEL}/chat?popout=`;
function sbIsSeen(cfg, tr){ return sbGet(SB_SEEN_KEY) === sbId(cfg, tr); }
function sbMarkSeen(cfg, tr){ try{ localStorage.setItem(SB_SEEN_KEY, sbId(cfg, tr)); }catch(e){} }

function sbData(){
  const cfg = (typeof SITE !== 'undefined' && SITE && SITE.subathon) || {};
  const tr = (typeof CRONO !== 'undefined' && CRONO && CRONO.subathon) || null;
  const raw = String(cfg.estado || 'auto').toLowerCase();
  const estado = raw === 'auto' ? ((tr && tr.estado) || 'off') : raw;
  return { estado, cfg, tr };
}

function sbMoney(v){
  return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function sbMount(){
  const { estado, cfg } = sbData();
  if(estado !== 'ativo') return;
  const host = location.hostname;
  const pl = document.getElementById('sb-live');
  if(pl && !pl.dataset.on && host){
    const plat = sbPlat(SB_PLAYER_PLAT_KEY);
    const src = sbPlayerSrc(plat, host);
    if(src){
      pl.innerHTML = `<iframe src="${src}" title="Subathon da Bruna na ${plat === 'kick' ? 'Kick' : 'Twitch'}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      pl.dataset.on = '1';
    }
  }
  const ch = document.getElementById('sb-chat');
  if(ch && !ch.dataset.on && host){
    const plat = sbPlat(SB_CHAT_PLAT_KEY);
    const src = sbChatSrc(plat, host);
    if(src){
      ch.innerHTML = `<iframe src="${src}" title="Chat da ${plat === 'kick' ? 'Kick' : 'Twitch'}"></iframe>`;
      ch.dataset.on = '1';
    }
  }
  const tm = document.getElementById('sb-ov-timer');
  if(tm && !tm.dataset.on && cfg.overlayTimer){
    tm.innerHTML = `<iframe src="${escUrl(cfg.overlayTimer)}" title="Cronômetro da Subathon (somente leitura)"></iframe>`;
    tm.dataset.on = '1';
  }
  const mt = document.getElementById('sb-ov-metas');
  if(mt && !mt.dataset.on && cfg.overlayMetas){
    mt.innerHTML = `<iframe src="${escUrl(cfg.overlayMetas)}" title="Metas da Subathon (somente leitura)"></iframe>`;
    mt.dataset.on = '1';
  }
}

function sbSetCinema(on){
  document.body.classList.toggle('sb-cinema', on);
  const b = document.getElementById('sb-cinema');
  if(b){ b.classList.toggle('active', on); b.querySelector('span').textContent = on ? 'Sair do cinema' : 'Cinema'; }
}
function sbSetChat(on){
  const w = document.getElementById('sb-wrap'); if(!w) return;
  w.classList.toggle('no-chat', !on);
  const b = document.getElementById('sb-chatbtn');
  if(b){ b.classList.toggle('active', !on); b.querySelector('span').textContent = on ? 'Esconder chat' : 'Mostrar chat'; }
  try{ localStorage.setItem(SB_CHAT_KEY, on ? '1' : '0'); }catch(e){}
}

function sbUnmount(){
  ['sb-live', 'sb-chat', 'sb-ov-timer', 'sb-ov-metas'].forEach(id => {
    const el = document.getElementById(id);
    if(el){ el.innerHTML = ''; delete el.dataset.on; }
  });
  sbSetCinema(false);
  if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
}

function renderHomeSubathonBanner(estado, cfg, tr){
  const box = document.getElementById('home-subathon');
  if(!box) return;
  if(estado !== 'ativo' && estado !== 'breve'){ box.innerHTML = ''; return; }
  const live = estado === 'ativo';
  const inicio = (tr && tr.inicio) || cfg.inicio || '';
  box.innerHTML = `<a class="sb-banner${live ? ' live' : ''}" href="#/subathon" data-nav="subathon">
    <span class="sb-dot">${live ? '⏱️ EM ANDAMENTO' : '⏳ EM BREVE'}</span>
    <b>${esc(cfg.titulo || 'Subathon da Bruh')}</b>
    <span>${live ? 'Acompanhe a live, a tabela de tempos e as regras →' : (inicio ? `Começa: ${esc(inicio)} · veja a tabela de tempos e regras →` : 'Veja a tabela de tempos e regras →')}</span>
  </a>`;
}

function renderSubathon(){
  const box = document.getElementById('subathon-box');
  if(!box) return;
  const { estado, cfg, tr } = sbData();
  if(currentPage === 'subathon' && estado === 'ativo') sbMarkSeen(cfg, tr);
  if(typeof setNavVisible === 'function') setNavVisible('subathon', estado !== 'off', estado === 'ativo' && !sbIsSeen(cfg, tr));
  renderHomeSubathonBanner(estado, cfg, tr);

  const titulo = cfg.titulo || 'Subathon da Bruh';
  const subtitulo = cfg.subtitulo || '';
  const inicio = (tr && tr.inicio) || cfg.inicio || '';
  const obs = (tr && tr.obs) || '';
  const resumo = (tr && tr.resumo) || cfg.resumo || '';
  const rates = cfg.quantoVale || [];
  const trMetas = (tr && Array.isArray(tr.metas) && tr.metas.length) ? tr.metas : null;
  const cfgMetas = Array.isArray(cfg.metas) ? cfg.metas : [];
  const regras = cfg.regras || [];

  if(estado === 'off'){
    box.innerHTML = `<div class="band">
      <div class="band-head"><h2>${esc(titulo)}</h2><span class="kicker">Fora de temporada</span></div>
      <div class="soon">
        <p>Nenhuma Subathon está acontecendo no momento. Fica de olho no Discord e no Cronograma pra saber quando a próxima for anunciada! 💜</p>
        <div class="cta-row" style="margin-top:4px">
          <a class="cta" href="#/inicio" data-nav="inicio">Voltar pro início</a>
          <a class="cta alt" href="#/cronograma" data-nav="cronograma">Ver cronograma</a>
        </div>
      </div>
    </div>`;
    return;
  }

  const badge = estado === 'ativo' ? '⏱️ Em andamento' : estado === 'breve' ? '⏳ Em breve' : '✅ Encerrada';
  const hasOv = estado === 'ativo' && (cfg.overlayTimer || cfg.overlayMetas);
  const onlyTimer = estado === 'ativo' && cfg.overlayTimer && !cfg.overlayMetas;

  let metasHTML = '';
  if(trMetas){
    const feitas = trMetas.filter(m => m.feita).length;
    const pct = Math.round((feitas / trMetas.length) * 100);
    metasHTML = `<h3 class="mk-h">Metas da Subathon <span class="cm-count">${feitas}/${trMetas.length}</span></h3>
      <div class="sb-prog" aria-label="${feitas} de ${trMetas.length} metas batidas"><i style="width:${pct}%"></i></div>
      <div class="sb-goals">${trMetas.map(m => `<div class="sb-goal${m.feita ? ' done' : ''}">
        <span class="sb-gck">${m.feita ? '✅' : '🎯'}</span>
        <span class="sb-gtx">${esc(m.texto)}</span>
      </div>`).join('')}</div>`;
  } else if(cfgMetas.length){
    metasHTML = `<h3 class="mk-h">Metas da Subathon <span class="cm-count">${cfgMetas.length}</span></h3>
      <div class="sb-goals">${cfgMetas.map(m => `<div class="sb-goal">
        <span class="sb-gamt">${esc(sbMoney(m.valor))}</span>
        <span class="sb-gtx">${esc(m.titulo)}</span>
        ${m.horas ? `<span class="sb-gbon">+${esc(m.horas)}h</span>` : ''}
      </div>`).join('')}</div>`;
  }

  const infoItems = [
    inicio ? `<div><span>📅 ${estado === 'breve' ? 'Início previsto' : 'Começou em'}</span><b>${esc(inicio)}</b></div>` : '',
    obs ? `<div><span>ℹ️ Aviso</span><b>${esc(obs)}</b></div>` : '',
  ].filter(Boolean).join('');

  const plPlat = sbPlat(SB_PLAYER_PLAT_KEY), chPlat = sbPlat(SB_CHAT_PLAT_KEY);
  const chNome = chPlat === 'kick' ? 'Kick' : 'Twitch';
  const canFs = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const chatOn = sbGet(SB_CHAT_KEY) !== '0';

  box.innerHTML = `<div class="band">
    <div class="band-head"><h2>${esc(titulo)}</h2><span class="kicker">${badge}</span></div>
    ${subtitulo ? `<p class="band-sub">${esc(subtitulo)}</p>` : ''}
    ${!onlyTimer && inicio ? `<div class="setup-note">📅 <span><b>${estado === 'breve' ? 'Início previsto:' : 'Começou em:'}</b> ${esc(inicio)}</span></div>` : ''}
    ${!onlyTimer && obs ? `<div class="setup-note">ℹ️ <span>${esc(obs)}</span></div>` : ''}
    ${resumo && estado === 'encerrado' ? `<div class="mk-card" style="margin-bottom:var(--s5)"><h4>Resumo do evento</h4><p style="white-space:pre-line">${esc(resumo)}</p></div>` : ''}

    ${estado === 'ativo' ? `<div class="sb-wrap${chatOn ? '' : ' no-chat'}" id="sb-wrap">
      <div class="sb-stage">
        <div class="sb-live" id="sb-live"></div>
        <aside class="sb-chat" id="sb-chat" aria-label="Chat da ${chNome}"></aside>
      </div>
      <div class="sb-bar live-bar">
        <div class="live-grp">
          <div class="sb-sw-grp">
            <span class="hx-bar-lbl">Player</span>
            <div class="ol-chatsw" role="group" aria-label="Escolher player da live">
              <button class="ol-btn${plPlat === 'twitch' ? ' active' : ''}" type="button" data-sb-player="twitch">Twitch</button>
              <button class="ol-btn${plPlat === 'kick' ? ' active' : ''}" type="button" data-sb-player="kick">Kick</button>
            </div>
          </div>
          <div class="sb-sw-grp">
            <span class="hx-bar-lbl">Chat</span>
            <div class="ol-chatsw" role="group" aria-label="Escolher chat">
              <button class="ol-btn${chPlat === 'twitch' ? ' active' : ''}" type="button" data-sb-chat="twitch">Twitch</button>
              <button class="ol-btn${chPlat === 'kick' ? ' active' : ''}" type="button" data-sb-chat="kick">Kick</button>
            </div>
          </div>
        </div>
        <div class="live-grp live-grp-end">
          <button class="ol-btn" type="button" id="sb-cinema" title="Esconde o menu do site"><b>🎞️</b><span>Cinema</span></button>
          ${canFs ? `<button class="ol-btn" type="button" id="sb-fs" title="Live e chat em tela cheia"><b>⛶</b><span>Tela cheia</span></button>` : ''}
          <button class="ol-btn${chatOn ? '' : ' active'}" type="button" id="sb-chatbtn"><b>💬</b><span>${chatOn ? 'Esconder chat' : 'Mostrar chat'}</span></button>
          <a class="ol-btn" id="sb-chatpop" href="${sbChatPopout(chPlat)}" target="_blank" rel="noopener" title="Abre o chat da ${chNome} numa janela separada"><b>↗</b><span>Chat</span></a>
        </div>
      </div>
    </div>` : ''}

    ${hasOv ? `<h3 class="mk-h">Cronômetro ao vivo</h3>
    ${onlyTimer ? `<div class="sb-timer-card">
      <div class="sb-frame sb-frame-timer" id="sb-ov-timer"></div>
      <div class="sb-timer-info">
        <span class="mk-kicker">Sincronizado com a live</span>
        ${infoItems || '<div><span>⏱️ Status</span><b>Tempo restante atualizado automaticamente</b></div>'}
      </div>
    </div>` : `<div class="sb-widgets">
      ${cfg.overlayTimer ? `<div class="sb-frame sb-frame-timer" id="sb-ov-timer"></div>` : ''}
      ${cfg.overlayMetas ? `<div class="sb-frame sb-frame-metas" id="sb-ov-metas"></div>` : ''}
    </div>`}` : ''}

    ${rates.length ? `<h3 class="mk-h">Quanto tempo cada apoio soma</h3>
    <div class="sb-rates">${rates.map(r => `<div class="sb-rate">
      <span class="sb-ric">${esc(r.icone || '⏱️')}</span>
      <b>${esc(r.tempo)}</b>
      <span>${esc(r.acao)}</span>
    </div>`).join('')}</div>` : ''}

    ${metasHTML}

    <div class="cta-row">
      <a class="cta" href="https://twitch.tv/${SB_CHANNEL}" target="_blank" rel="noopener">💜 Assistir na Twitch</a>
      <a class="cta alt" href="#/apoiar" data-nav="apoiar">💸 Apoiar / LivePix</a>
      <a class="cta alt" href="#/patrocinar" data-nav="patrocinar">🎬 Pedir um react</a>
    </div>

    ${regras.length ? `<h3 class="mk-h">Regras</h3>
    <details class="cm-rules" open>
      <summary>Como funciona a Subathon <em>${regras.length} itens</em></summary>
      <ol>${regras.map(r => `<li>${esc(r)}</li>`).join('')}</ol>
    </details>` : ''}
  </div>`;

  if(currentPage === 'subathon') sbMount();
}

document.getElementById('subathon-box').addEventListener('click', e => {
  const host = location.hostname;
  if(e.target.closest('#sb-cinema')){ sbSetCinema(!document.body.classList.contains('sb-cinema')); return; }
  if(e.target.closest('#sb-chatbtn')){ const w = document.getElementById('sb-wrap'); if(w) sbSetChat(w.classList.contains('no-chat')); return; }
  if(e.target.closest('#sb-fs')){
    const w = document.getElementById('sb-wrap');
    if(document.fullscreenElement) document.exitFullscreen();
    else if(w && (w.requestFullscreen || w.webkitRequestFullscreen)) (w.requestFullscreen || w.webkitRequestFullscreen).call(w);
    return;
  }
  const plBtn = e.target.closest('[data-sb-player]');
  if(plBtn){
    const plat = plBtn.dataset.sbPlayer === 'kick' ? 'kick' : 'twitch';
    try{ localStorage.setItem(SB_PLAYER_PLAT_KEY, plat); }catch(err){}
    document.querySelectorAll('[data-sb-player]').forEach(b => b.classList.toggle('active', b.dataset.sbPlayer === plat));
    const pl = document.getElementById('sb-live');
    if(pl && pl.dataset.on){
      const src = sbPlayerSrc(plat, host);
      if(src) pl.innerHTML = `<iframe src="${src}" title="Subathon da Bruna na ${plat === 'kick' ? 'Kick' : 'Twitch'}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    }
    return;
  }
  const chBtn = e.target.closest('[data-sb-chat]');
  if(chBtn){
    const plat = chBtn.dataset.sbChat === 'kick' ? 'kick' : 'twitch';
    try{ localStorage.setItem(SB_CHAT_PLAT_KEY, plat); }catch(err){}
    document.querySelectorAll('[data-sb-chat]').forEach(b => b.classList.toggle('active', b.dataset.sbChat === plat));
    const ch = document.getElementById('sb-chat');
    if(ch){
      ch.setAttribute('aria-label', plat === 'kick' ? 'Chat da Kick' : 'Chat da Twitch');
      if(ch.dataset.on){
        const src = sbChatSrc(plat, host);
        if(src) ch.innerHTML = `<iframe src="${src}" title="Chat da ${plat === 'kick' ? 'Kick' : 'Twitch'}"></iframe>`;
      }
    }
    const pop = document.getElementById('sb-chatpop');
    if(pop){
      pop.href = sbChatPopout(plat);
      pop.title = `Abre o chat da ${plat === 'kick' ? 'Kick' : 'Twitch'} numa janela separada`;
    }
  }
});

/* trocou o tema: recarrega o chat da Twitch da Subathon no tema certo */
new MutationObserver(()=>{
  const ch = document.getElementById('sb-chat');
  if(ch && ch.dataset.on && sbPlat(SB_CHAT_PLAT_KEY) === 'twitch' && location.hostname){
    ch.innerHTML = `<iframe src="${sbChatSrc('twitch', location.hostname)}" title="Chat da Twitch"></iframe>`;
  }
}).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});

document.addEventListener('keydown', e => { if(e.key === 'Escape' && document.body.classList.contains('sb-cinema') && !document.fullscreenElement) sbSetCinema(false); });

onRoute.subathon = () => { if(typeof SITE !== 'undefined' && SITE) renderSubathon(); sbMount(); };
onLeave.push(sbUnmount);
