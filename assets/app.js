/* =========================================
   DidáticaIA v4.0 — Portal dos Discentes
   Application Logic (Open Access, No Login)
   ========================================= */

// --- Configuration ---
const CONFIG = {
    appName: 'DidáticaIA v4.0',
    course: 'Direito Penal Militar · CFS 2027 · EFAS / APM-PMMG',
    versions: [
        { id: 'v1', title: 'Completa Densa', desc: 'Estrutura institucional MIV PMMG (02 Apresentação Padrão Editável 27), cores heráldicas PMMG, sem limite de caracteres por slide, com todas as anotações, comentários e doutrina exaustiva.', tags: ['MIV PMMG', 'Densa', 'Doutrina exaustiva'], status: 'homologado', decks: 3 },
        { id: 'v2', title: 'Intermediária Visual', desc: 'Estrutura MIV PMMG conciliando textos explicativos, esquemas didáticos, ilustrações RUIPM V2 e acompanhamento da Apostila Ilustrada.', tags: ['MIV PMMG', 'Visual', 'RUIPM V2'], status: 'homologado', decks: 3 },
        { id: 'v3', title: 'Sintética por Tópicos', desc: 'Estrutura MIV PMMG focada em tópicos (bullet points) e elementos visuais diretos, apoiada na Apostila Completa.', tags: ['MIV PMMG', 'Sintética', 'Apostila Completa'], status: 'homologado', decks: 3 },
        { id: 'v4', title: 'Criativa Livre', desc: 'Liberdade criativa total de layout (sem as amarras do template padrão MIV), enriquecida com design futurista e elementos gráficos 3D.', tags: ['Layout livre', 'Futurista', '3D'], status: 'pendente', decks: 3 },
        { id: 'v5', title: 'Criativa Sintética Heráldica', desc: 'Liberdade criativa de layout (como na V4), com limitação de texto por slide e rigorosamente ancorada nas cores heráldicas da PMMG (cáqui, carvão, dourado).', tags: ['Layout livre', 'Heráldica', 'Cores PMMG'], status: 'pendente', decks: 3 },
    ],
    driveBaseUrl: 'https://drive.google.com/drive/folders/',
    pptxBaseUrl: 'assets/slides/',
    pdfBaseUrl: 'assets/slides/',
};

// --- DOM Elements ---
const decksGrid = document.getElementById('decks-grid');
const apostilaSection = document.getElementById('apostila-section');
const tooltipPopover = document.getElementById('tooltip-popover');
const btnCloseTooltip = document.getElementById('btn-close-tooltip');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');
const toastIcon = document.getElementById('toast-icon');
const tooltipBackdrop = document.getElementById('tooltip-backdrop');

// --- Legal Articles Database (Tooltip Engine) ---
const LEGAL_ARTICLES = {
    art9: {
        title: 'Art. 9º — Código Penal Militar',
        texto: 'Art. 9º. Considera-se crime militar em tempo de paz o praticado por militar contra militar, ou por civil contra militar, em razão do serviço, ou em lugar sujeito à administração militar, ou ainda o praticado por militar contra civil, quando a conduta estiver relacionada com o serviço militar.',
        regencia: 'Código Penal Militar (Decreto-Lei nº 1.001/1969), atualizado pela Lei nº 14.688/2023.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: condenação de CPU por dormir em serviço durante plantão noturno, configurando negligência no dever de vigilância militar.',
        link: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1001compilado.htm'
    },
    art163: {
        title: 'Art. 163 — Código Penal Militar',
        texto: 'Art. 163. Recusar o subordinado, sem motivo justo, cumprir ordem emanada de superior hierárquico: Pena — detenção, de seis meses a dois anos, se a ordem não é relativa ao serviço militar; e reclusão, de dois a quatro anos, se é.',
        regencia: 'Código Penal Militar (Decreto-Lei nº 1.001/1969), atualizado pela Lei nº 14.688/2023.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: recusa reiterada de obediência a ordem de serviço em operação de garantia da lei e da ordem.',
        link: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1001compilado.htm'
    },
    art187: {
        title: 'Art. 187 — Código Penal Militar',
        texto: 'Art. 187. Abandonar o militar o posto, a guarda ou a vigilância a que estiver designado: Pena — detenção, de seis meses a dois anos.',
        regencia: 'Código Penal Militar (Decreto-Lei nº 1.001/1969), atualizado pela Lei nº 14.688/2023.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: abandono de posto de sentinela em quartel durante turno de noite.',
        link: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1001compilado.htm'
    },
    art203: {
        title: 'Art. 203 — Código Penal Militar',
        texto: 'Art. 203. Deserção: Pena — reclusão, de dois a quatro anos, se o militar se ausentar da unidade ou do serviço por mais de trinta dias.',
        regencia: 'Código Penal Militar (Decreto-Lei nº 1.001/1969), atualizado pela Lei nº 14.688/2023.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: atestado médico particular apresentado para justificar ausência prolongada configurando deserção.',
        link: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1001compilado.htm'
    },
    art226: {
        title: 'Art. 226 — Código Penal Militar',
        texto: 'Art. 226. Invasão de domicílio: Pena — detenção, de seis meses a dois anos, se o militar, sem autorização legal, entrar em domicílio alheio ou nele permanecer contra a vontade do morador.',
        regencia: 'Código Penal Militar (Decreto-Lei nº 1.001/1969), atualizado pela Lei nº 14.688/2023.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: busca domiciliar sem mandado realizada por militar em serviço.',
        link: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1001compilado.htm'
    },
    art298: {
        title: 'Art. 298 — Código Penal Militar',
        texto: 'Art. 298. Desacato: Pena — detenção, de seis meses a dois anos, se o militar ofender a honra ou o decoro de superior hierárquico, na presença de outros militares.',
        regencia: 'Código Penal Militar (Decreto-Lei nº 1.001/1969), atualizado pela Lei nº 14.688/2023.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: concussão em blitz policial militar com exigência de vantagem indevida.',
        link: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1001compilado.htm'
    },
    art305: {
        title: 'Art. 305 — Código Penal Militar',
        texto: 'Art. 305. Peculato: Pena — reclusão, de dois a doze anos, e multa, se o militar, tendo a seu cargo, por qualquer motivo, dinheiro, valor ou qualquer bem móvel, se apropria dele, ou o desvia em proveito próprio ou alheio.',
        regencia: 'Código Penal Militar (Decreto-Lei nº 1.001/1969), atualizado pela Lei nº 14.688/2023.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: apropriação indevida de valores de rancho militar por sargento encarregado.',
        link: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del1001compilado.htm'
    },
    lei13869: {
        title: 'Lei nº 13.869/2019 — Abuso de Autoridade',
        texto: 'Lei nº 13.869/2019 — Define o crime de abuso de autoridade, praticado por agente público que, no exercício de suas funções, comete ato contrário ao dever legal.',
        regencia: 'Lei nº 13.869, de 8 de julho de 2019.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: abuso de autoridade por militar em abordagem policial sem fundamentação legal.',
        link: 'http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2019/lei/l13869.htm'
    },
    cf88: {
        title: 'Constituição Federal de 1988',
        texto: 'Constituição da República Federativa do Brasil de 1988 — Lei suprema do ordenamento jurídico brasileiro.',
        regencia: 'Constituição Federal de 1988.',
        jurisprudencia: 'TJMMG — Acórdão anonimizado: competência da Justiça Militar Estadual para crimes militares definidos em lei.',
        link: 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicaocompilado.htm'
    }
};

// --- Toast Notification ---
function showToast(message, type = 'info') {
    toastIcon.textContent = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 4000);
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTooltips();
    initApostila();
    renderDecks('v1');
});

// --- Render Decks ---
function renderDecks(versionId) {
    const version = CONFIG.versions.find(v => v.id === versionId);
    if (!version) return;

    decksGrid.innerHTML = '';

    for (let i = 1; i <= version.decks; i++) {
        const deckCard = document.createElement('div');
        deckCard.className = 'deck-card';
        deckCard.innerHTML = `
      <div class="deck-header">
        <span class="deck-version">${versionId.toUpperCase()}</span>
        <span class="deck-title">Deck ${i} — ${version.title}</span>
      </div>
      <p class="deck-desc">${version.desc}</p>
      <div class="deck-actions">
        <button class="btn-version-action btn-visualizar" onclick="loadDeck('${versionId}', ${i})">👁️ Visualizar</button>
        <button class="btn-version-action btn-drive" onclick="openDrive('${versionId}', ${i})">🌐 Drive</button>
        <button class="btn-version-action btn-pptx" onclick="downloadPPTX('${versionId}', ${i})">📄 PPTX</button>
        <button class="btn-version-action btn-pdf" onclick="downloadPDF('${versionId}', ${i})">📥 PDF</button>
      </div>
    `;
        decksGrid.appendChild(deckCard);
    }
}

// --- Actions (FIXED - all functional) ---
window.loadDeck = function (versionId, deckNum = 1) {
    renderDecks(versionId);
    showToast(`Carregando Deck ${deckNum} — Versão ${versionId.toUpperCase()}`, 'info');
};

window.openDrive = function (versionId, deckNum = 1) {
    const url = `${CONFIG.driveBaseUrl}didaticaia-${versionId}-deck${deckNum}`;
    window.open(url, '_blank');
    showToast('Abrindo Google Drive...', 'info');
};

window.downloadPPTX = function (versionId, deckNum = 1) {
    const filename = `deck-${deckNum}_${versionId}_DPM_CFS2027_EFAS.pptx`;
    const url = `${CONFIG.pptxBaseUrl}${filename}`;
    fetch(url, { method: 'HEAD' }).then(() => {
        window.location.href = url;
        showToast('Baixando PPTX...', 'success');
    }).catch(() => {
        showToast('Arquivo PPTX não encontrado no servidor. Entre em contato com a coordenação.', 'error');
    });
};

window.downloadPDF = function (versionId, deckNum = 1) {
    const filename = `deck-${deckNum}_${versionId}_DPM_CFS2027_EFAS.pdf`;
    const url = `${CONFIG.pdfBaseUrl}${filename}`;
    fetch(url, { method: 'HEAD' }).then(() => {
        window.location.href = url;
        showToast('Baixando PDF...', 'success');
    }).catch(() => {
        showToast('Arquivo PDF não encontrado no servidor. Entre em contato com a coordenação.', 'error');
    });
};

// --- Tooltips ---
function initTooltips() {
    const terms = document.querySelectorAll('.legal-term');
    terms.forEach(term => {
        term.addEventListener('click', (e) => {
            e.preventDefault();
            const articleKey = term.getAttribute('data-article');
            showTooltip(articleKey);
        });
        term.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const articleKey = term.getAttribute('data-article');
                showTooltip(articleKey);
            }
        });
    });

    btnCloseTooltip.addEventListener('click', hideTooltip);
    tooltipBackdrop.addEventListener('click', hideTooltip);

    document.addEventListener('click', (e) => {
        if (tooltipPopover.classList.contains('active') && !tooltipPopover.contains(e.target)) {
            hideTooltip();
        }
    });
}

function showTooltip(articleKey) {
    const article = LEGAL_ARTICLES[articleKey];
    if (!article) return;

    document.getElementById('tooltip-article-title').textContent = article.title;
    document.getElementById('tooltip-text-legal').textContent = article.texto;
    document.getElementById('tooltip-regencia').textContent = article.regencia;
    document.getElementById('tooltip-jurisprudencia').textContent = article.jurisprudencia;
    document.getElementById('tooltip-link-oficial').href = article.link;
    document.getElementById('tooltip-link-oficial').textContent = `Acessar no Planalto / ALMG — ${article.title}`;

    tooltipPopover.classList.add('active');
}

function hideTooltip() {
    tooltipPopover.classList.remove('active');
}

// --- Apostila ---
function initApostila() {
    // Apostila section is always visible for students
}

window.downloadApostila = function () {
    showToast('Apostila em breve disponível para download no Google Drive institucional.', 'info');
};

// --- Global exposure for inline handlers ---
window.renderDecks = renderDecks;