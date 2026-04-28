const STORAGE_KEY = "portal-cct-mvp-state-v1";
const COMPANY_VIEW_KEY = "portal-cct-mvp-company-view";
const THEME_KEY = "portal-cct-mvp-theme";
const AUTH_API_ROOT = "/api/auth";
const MEDIADOR_API_ROOT = "/api/mediador";
const SHARED_STATE_API_ROOT = "/api/state";
const MEDIADOR_CLIENT_TIMEOUT_MS = 120000;
const MEDIADOR_TERM_STOP_WORDS = new Set([
  "AGROPECUARIA",
  "CALCADOS",
  "CIA",
  "COMERCIO",
  "COMERCIAL",
  "COMPONENTES",
  "DA",
  "DAS",
  "DE",
  "DO",
  "DOS",
  "DISTRIBUIDORA",
  "E",
  "EIRELI",
  "EMPRESA",
  "EMPRESARIAL",
  "FILIAL",
  "GRUPO",
  "HOLDING",
  "INDUSTRIA",
  "INDUSTRIAL",
  "LTDA",
  "ME",
  "MEI",
  "PARTICIPACOES",
  "S",
  "SA",
  "SERVICO",
  "SERVICOS",
  "SOCIEDADE",
  "SUL",
  "TRANSPORTES",
]);

const UNION_MATCH_STOP_WORDS = new Set([
  "A",
  "AO",
  "AS",
  "COM",
  "CONFEDERACAO",
  "DA",
  "DAS",
  "DE",
  "DO",
  "DOS",
  "E",
  "EMPREGADOS",
  "ESTADO",
  "FEDERACAO",
  "IND",
  "INDUSTRIA",
  "INDUSTRIAS",
  "NA",
  "NAS",
  "NO",
  "NOS",
  "OUTROS",
  "PARA",
  "REGIAO",
  "SIND",
  "SINDICATO",
  "SUL",
  "TRAB",
  "TRABALHADORES",
]);

const COMPANY_UNION_DEFAULTS = {
  "04567890000111": {
    employerUnion: "SINDICATO DA HOTEL., REST. BARES E SIMIL. DA REG. HORT. E PLAN. DAS ARAUCARIAS",
    employeeUnion: "SINDICATO TRABALHADORESNOCOM.HOTELEIROSI GRAMADO",
  },
};

const KIND_META = {
  CCT: { label: "Convencao Coletiva", icon: "bi-file-earmark-text" },
  ACT: { label: "Acordo Coletivo", icon: "bi-file-earmark-break" },
  SENTENCA: { label: "Sentenca Normativa", icon: "bi-bank" },
  OUTRO: { label: "Documento", icon: "bi-journal-text" },
};

const seedState = {
  companies: [
    {
      id: 1,
      name: "BLEY-S COMERCIO DE TINTAS LTDA",
      cnpj: "72228794000156",
      note: "Cliente ativo com um instrumento vigente.",
      instrumentIds: [1],
      createdAt: "2026-02-15T09:00:00",
      updatedAt: "2026-03-18T14:20:00",
    },
    {
      id: 2,
      name: "AGROPECUARIA ARRAIAL LTDA",
      cnpj: "02929390000104",
      note: "Sem instrumentos vinculados no momento.",
      instrumentIds: [],
      createdAt: "2026-02-21T11:30:00",
      updatedAt: "2026-03-17T08:45:00",
    },
    {
      id: 3,
      name: "CALCADOS ROLANTE LTDA",
      cnpj: "12345678000190",
      note: "Empresa com duas convencoes em dia.",
      instrumentIds: [3, 6],
      createdAt: "2026-01-12T08:10:00",
      updatedAt: "2026-03-19T10:15:00",
    },
    {
      id: 4,
      name: "COMERCIO GRAMADO SUL LTDA",
      cnpj: "04567890000111",
      note: "Possui instrumento expirado e precisa revisao.",
      employerUnion: "SINDICATO DA HOTEL., REST. BARES E SIMIL. DA REG. HORT. E PLAN. DAS ARAUCARIAS",
      employeeUnion: "SINDICATO TRABALHADORESNOCOM.HOTELEIROSI GRAMADO",
      instrumentIds: [2],
      createdAt: "2026-01-28T13:25:00",
      updatedAt: "2026-03-10T16:30:00",
    },
    {
      id: 5,
      name: "METALSINOS COMPONENTES LTDA",
      cnpj: "53455460000170",
      note: "Em renovacao com sindicato.",
      instrumentIds: [4],
      createdAt: "2026-02-02T15:40:00",
      updatedAt: "2026-03-06T17:00:00",
    },
    {
      id: 6,
      name: "TRES COROAS PARTICIPACOES LTDA",
      cnpj: "12434921000141",
      note: "Cobertura de calcados com vigencia anual.",
      instrumentIds: [5],
      createdAt: "2026-02-27T09:50:00",
      updatedAt: "2026-03-18T11:45:00",
    },
  ],
  instruments: [
    {
      id: 1,
      name: "CCT COMERCIO TAQUARA",
      kind: "CCT",
      startDate: "2026-01-01",
      endDate: "2026-12-31",
      note: "Cobertura do comercio regional.",
      createdAt: "2026-01-05T09:00:00",
      updatedAt: "2026-03-15T11:10:00",
    },
    {
      id: 2,
      name: "CCT COMERCIO GRAMADO",
      kind: "CCT",
      startDate: "2025-01-01",
      endDate: "2025-12-31",
      note: "Instrumento expirado aguardando renovacao.",
      createdAt: "2025-01-05T09:00:00",
      updatedAt: "2025-12-31T18:00:00",
    },
    {
      id: 3,
      name: "CCT CALCADOS ROLANTE",
      kind: "CCT",
      startDate: "2026-02-01",
      endDate: "2026-12-31",
      note: "Convencao principal da cadeia de calcados.",
      createdAt: "2026-02-11T08:00:00",
      updatedAt: "2026-03-08T10:20:00",
    },
    {
      id: 4,
      name: "CCT METALURGICOS DE SAPIRANGA",
      kind: "CCT",
      startDate: "2026-01-10",
      endDate: "2026-11-30",
      note: "Negociacao fechada com sindicato local.",
      createdAt: "2026-02-18T10:30:00",
      updatedAt: "2026-03-07T14:15:00",
    },
    {
      id: 5,
      name: "CCT DO CALCADO DE TRES COROAS",
      kind: "CCT",
      startDate: "2026-01-15",
      endDate: "2026-10-31",
      note: "Instrumento com vencimento no quarto trimestre.",
      createdAt: "2026-03-03T08:45:00",
      updatedAt: "2026-03-12T15:30:00",
    },
    {
      id: 6,
      name: "ACT SUPORTE OPERACIONAL BIASON",
      kind: "ACT",
      startDate: "2026-03-01",
      endDate: "2026-09-30",
      note: "Acordo coletivo piloto para equipe de suporte.",
      createdAt: "2026-03-15T09:20:00",
      updatedAt: "2026-03-19T17:45:00",
    },
  ],
  activity: [
    {
      id: 1,
      type: "cadastro",
      description: "Empresa BLEY-S COMERCIO DE TINTAS LTDA cadastrada.",
      timestamp: "2026-02-15T09:00:00",
    },
    {
      id: 2,
      type: "cadastro",
      description: "Instrumento CCT COMERCIO TAQUARA cadastrado.",
      timestamp: "2026-01-05T09:00:00",
    },
    {
      id: 3,
      type: "vinculo",
      description: "CCT COMERCIO TAQUARA vinculado a BLEY-S COMERCIO DE TINTAS LTDA.",
      timestamp: "2026-03-18T14:20:00",
    },
    {
      id: 4,
      type: "edicao",
      description: "Notas da empresa AGROPECUARIA ARRAIAL LTDA atualizadas.",
      timestamp: "2026-03-17T08:45:00",
    },
    {
      id: 5,
      type: "cadastro",
      description: "Instrumento ACT SUPORTE OPERACIONAL BIASON cadastrado.",
      timestamp: "2026-03-15T09:20:00",
    },
  ],
};

const uiState = {
  companyQuery: "",
  detailInstrumentQuery: "",
  instrumentQuery: "",
  companyView: localStorage.getItem(COMPANY_VIEW_KEY) || "grid",
  responsibleFilter: "",
  activeFilter: "all",
  theme: localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light",
};

const mediadorState = {
  companyId: 0,
  results: [],
  loading: false,
  error: "",
  message: "",
  lastQuery: null,
};

const authState = {
  ready: false,
  authenticated: false,
  user: null,
  loading: false,
  error: "",
};

let appState = loadState();
let stateReady = false;
let sharedStateEnabled = false;
let sharedStateSaveQueue = Promise.resolve();
let lastRenderedRouteKey = "";

const dom = {
  dashboardView: document.querySelector("#dashboard-view"),
  companyView: document.querySelector("#company-view"),
  instrumentsView: document.querySelector("#instruments-view"),
  pendingView: document.querySelector("#pending-view"),
  unionsView: document.querySelector("#unions-view"),
  historyView: document.querySelector("#history-view"),
  environmentLabel: document.querySelector("#app-environment-label"),
  themeToggle: document.querySelector("#theme-toggle"),
  logoutButton: document.querySelector("#logout-button"),
  userBadge: document.querySelector("#app-user-badge"),
  userName: document.querySelector("#app-user-name"),
  userEmail: document.querySelector("#app-user-email"),
  fabAddCompany: document.querySelector("#fab-add-company"),
  companyModal: document.querySelector("#company-modal"),
  instrumentModal: document.querySelector("#instrument-modal"),
  mediadorModal: document.querySelector("#mediador-modal"),
  companyForm: document.querySelector("#company-form"),
  instrumentForm: document.querySelector("#instrument-form"),
  mediadorForm: document.querySelector("#mediador-form"),
  companyModalTitle: document.querySelector("#company-modal-title"),
  instrumentModalTitle: document.querySelector("#instrument-modal-title"),
  mediadorContext: document.querySelector("#mediador-context"),
  mediadorFeedback: document.querySelector("#mediador-feedback"),
  mediadorResults: document.querySelector("#mediador-results"),
  mediadorSubmit: document.querySelector("#mediador-submit"),
  employerUnionList: document.querySelector("#employer-unions-list"),
  employeeUnionList: document.querySelector("#employee-unions-list"),
};

void init();

async function init() {
  applyTheme(uiState.theme);
  updateEnvironmentLabel();

  if (!location.hash) {
    location.hash = "#/";
  }

  dom.fabAddCompany.addEventListener("click", () => openCompanyModal());
  if (dom.themeToggle) {
    dom.themeToggle.addEventListener("click", toggleTheme);
  }
  dom.companyForm.addEventListener("submit", handleCompanySubmit);
  dom.instrumentForm.addEventListener("submit", handleInstrumentSubmit);
  dom.mediadorForm.addEventListener("submit", handleMediadorSubmit);
  document.body.addEventListener("click", handleBodyClick);
  document.body.addEventListener("submit", handleBodySubmit);
  document.body.addEventListener("input", handleBodyInput);
  document.body.addEventListener("change", handleBodyInput);
  window.addEventListener("hashchange", renderApp);

  await restoreSession();
  if (authState.authenticated) {
    appState = await loadSharedAwareState();
    stateReady = true;
  }
  updateEnvironmentLabel();
  updateAuthChrome();
  renderApp();
}

function applyTheme(theme) {
  const nextTheme = theme === "dark" ? "dark" : "light";
  uiState.theme = nextTheme;
  document.documentElement.setAttribute("data-theme", nextTheme);
  localStorage.setItem(THEME_KEY, nextTheme);

  if (!dom.themeToggle) {
    return;
  }

  const darkMode = nextTheme === "dark";
  dom.themeToggle.setAttribute("aria-pressed", darkMode ? "true" : "false");
  dom.themeToggle.setAttribute("aria-label", darkMode ? "Ativar modo claro" : "Ativar modo escuro");
  dom.themeToggle.setAttribute("title", darkMode ? "Ativar modo claro" : "Ativar modo escuro");
  dom.themeToggle.innerHTML = darkMode
    ? '<i class="bi bi-sun-fill" aria-hidden="true"></i>'
    : '<i class="bi bi-moon-stars-fill" aria-hidden="true"></i>';
}

function toggleTheme() {
  applyTheme(uiState.theme === "dark" ? "light" : "dark");
}

function loadState() {
  if (window.location.protocol !== "file:") {
    return hydrateState(clone(seedState));
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return hydrateState(clone(seedState));
  }

  try {
    const parsed = JSON.parse(saved);
    if (parsed && Array.isArray(parsed.companies) && Array.isArray(parsed.instruments) && Array.isArray(parsed.activity)) {
      return hydrateState(parsed);
    }
  } catch (error) {
    console.error("Erro ao carregar estado salvo:", error);
  }

  return hydrateState(clone(seedState));
}

async function authFetch(url, options = {}) {
  return fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.headers || {}),
    },
  });
}

async function restoreSession() {
  authState.loading = true;
  authState.error = "";

  if (window.location.protocol === "file:") {
    authState.ready = true;
    authState.authenticated = false;
    authState.user = null;
    authState.loading = false;
    return;
  }

  try {
    const response = await authFetch(AUTH_API_ROOT + "/session", { method: "GET", cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      authState.authenticated = false;
      authState.user = null;
      authState.ready = true;
      return;
    }

    authState.authenticated = Boolean(payload.authenticated);
    authState.user = payload.user || null;
    authState.ready = true;
  } catch (error) {
    authState.error = "Nao foi possivel validar a sessao atual.";
    authState.authenticated = false;
    authState.user = null;
    authState.ready = true;
  } finally {
    authState.loading = false;
  }
}

async function loadSharedAwareState() {
  const localState = loadState();

  if (window.location.protocol === "file:") {
    return localState;
  }

  try {
    const response = await authFetch(SHARED_STATE_API_ROOT, {
      method: "GET",
      cache: "no-store",
    });

    if (response.status === 401) {
      authState.authenticated = false;
      authState.user = null;
      updateAuthChrome();
      renderApp();
      return localState;
    }

    if (!response.ok) {
      return localState;
    }

    const payload = await response.json().catch(() => ({}));
    const remoteState = payload && typeof payload === "object" && "state" in payload ? payload.state : payload;
    sharedStateEnabled = true;

    if (isValidStatePayload(remoteState)) {
      return hydrateState(remoteState);
    }

    await persistSharedState(localState);
    return localState;
  } catch (error) {
    console.warn("Nao foi possivel carregar o estado compartilhado. Usando armazenamento local.", error);
    return localState;
  }
}

function isValidStatePayload(value) {
  return Boolean(
    value &&
      Array.isArray(value.companies) &&
      Array.isArray(value.instruments) &&
      Array.isArray(value.activity)
  );
}

function saveState() {
  if (window.location.protocol === "file:") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  }

  if (sharedStateEnabled && window.location.protocol !== "file:") {
    const snapshot = clone(appState);
    sharedStateSaveQueue = sharedStateSaveQueue
      .catch(() => {})
      .then(() => persistSharedState(snapshot))
      .catch((error) => {
        console.error("Falha ao salvar o estado compartilhado:", error);
      });
  }
}

async function persistSharedState(state) {
  const response = await authFetch(SHARED_STATE_API_ROOT, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(state),
  });

  if (!response.ok) {
    let detail = "";
    try {
      const payload = await response.json();
      detail = payload.detail || payload.error || "";
    } catch (error) {
      detail = "";
    }
    throw new Error(detail || "Falha ao persistir o estado compartilhado.");
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function toUpperText(value) {
  return String(value || "").trim().toLocaleUpperCase("pt-BR");
}

function uppercaseTextInput(input) {
  const start = input.selectionStart;
  const end = input.selectionEnd;
  input.value = input.value.toLocaleUpperCase("pt-BR");
  if (typeof start === "number" && typeof end === "number" && input.setSelectionRange) {
    input.setSelectionRange(start, end);
  }
}

function hydrateState(state) {
  return {
    ...state,
    companies: (state.companies || []).map(hydrateCompany),
    instruments: (state.instruments || []).map(hydrateInstrument),
    activity: state.activity || [],
  };
}

function hydrateCompany(company) {
  const documentNumber = digitsOnly(company.documentNumber || company.cnpj || "").slice(0, 14);
  const documentType = inferDocumentType(company.documentType || "", documentNumber);
  const defaults = documentType === "CNPJ" ? COMPANY_UNION_DEFAULTS[documentNumber] || {} : {};

  return {
    ...company,
    documentType,
    documentNumber,
    cnpj: documentNumber,
    name: toUpperText(company.name),
    note: toUpperText(company.note),
    baseCity: toUpperText(company.baseCity),
    baseUf: toUpperText(company.baseUf),
    responsible: toUpperText(company.responsible),
    isActive: company.isActive !== false,
    employerUnion: toUpperText(company.employerUnion || defaults.employerUnion || ""),
    employerUnionCnpj: digitsOnly(company.employerUnionCnpj || defaults.employerUnionCnpj || "").slice(0, 14),
    employeeUnion: toUpperText(company.employeeUnion || defaults.employeeUnion || ""),
    employeeUnionCnpj: digitsOnly(company.employeeUnionCnpj || defaults.employeeUnionCnpj || "").slice(0, 14),
    unionRegistrySource: String(company.unionRegistrySource || ""),
    unionRegistrySourcePath: String(company.unionRegistrySourcePath || ""),
    unionRegistryConfidence: String(company.unionRegistryConfidence || ""),
    unionRegistryYear: String(company.unionRegistryYear || ""),
    unionRegistryRequestNumber: String(company.unionRegistryRequestNumber || ""),
    unionRegistryRegistrationNumber: String(company.unionRegistryRegistrationNumber || ""),
    unionRegistryMatchedFolder: String(company.unionRegistryMatchedFolder || ""),
    unionRegistryUpdatedAt: String(company.unionRegistryUpdatedAt || ""),
    instrumentIds: Array.isArray(company.instrumentIds) ? company.instrumentIds : [],
  };
}

function hydrateInstrument(instrument) {
  return {
    ...instrument,
    name: toUpperText(instrument.name),
    note: toUpperText(instrument.note),
  };
}

function handleBodyClick(event) {
  const actionElement = event.target.closest("[data-action]");

  if (!actionElement) {
    return;
  }

  const action = actionElement.dataset.action;

  if (action === "open-company-modal") {
    openCompanyModal(Number(actionElement.dataset.id || 0));
    return;
  }

  if (action === "open-instrument-modal") {
    openInstrumentModal(Number(actionElement.dataset.id || 0));
    return;
  }

  if (action === "open-mediador-modal") {
    openMediadorModal(Number(actionElement.dataset.companyId || 0));
    return;
  }

  if (action === "toggle-company-view") {
    uiState.companyView = actionElement.dataset.view;
    localStorage.setItem(COMPANY_VIEW_KEY, uiState.companyView);
    updateDashboardCompanyResults();
    return;
  }

  if (action === "delete-company") {
    deleteCompany(Number(actionElement.dataset.id));
    return;
  }

  if (action === "delete-instrument") {
    deleteInstrument(Number(actionElement.dataset.id));
    return;
  }

  if (action === "link-instrument") {
    linkInstrument(Number(actionElement.dataset.companyId), Number(actionElement.dataset.instrumentId));
    return;
  }

  if (action === "unlink-instrument") {
    unlinkInstrument(Number(actionElement.dataset.companyId), Number(actionElement.dataset.instrumentId));
    return;
  }

  if (action === "import-mediador-result") {
    importMediatorResult(Number(actionElement.dataset.index));
    return;
  }

  if (action === "replace-expired-with-mediador-result") {
    importMediatorResult(Number(actionElement.dataset.index), { replaceExpiredLinks: true });
    return;
  }

  if (action === "clear-expired-links") {
    clearExpiredLinks(Number(actionElement.dataset.companyId), { confirmFirst: true });
    return;
  }

  if (action === "filter-company-by-union") {
    uiState.companyQuery = actionElement.dataset.unionName || "";
    location.hash = "#/";
    renderApp();
    return;
  }

  if (action === "filter-company-by-responsible") {
    uiState.responsibleFilter = actionElement.dataset.responsible || "";
    uiState.companyQuery = "";
    uiState.activeFilter = "all";
    location.hash = "#/";
    renderApp();
    requestAnimationFrame(() => {
      const filter = document.querySelector("#company-responsible-filter");
      if (filter) {
        filter.value = uiState.responsibleFilter;
      }
      const results = document.querySelector("#dashboard-company-results");
      if (results) {
        results.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    return;
  }

  if (action === "focus-instrument") {
    location.hash = "#/instrumentos/" + Number(actionElement.dataset.id);
    return;
  }

  if (action === "logout") {
    void logout();
  }
}

function handleBodySubmit(event) {
  if (event.target && event.target.id === "login-form") {
    event.preventDefault();
    void submitLogin(event.target);
  }
}

function handleBodyInput(event) {
  const { id } = event.target;

  if (id === "company-search") {
    uiState.companyQuery = event.target.value;
    updateDashboardCompanyResults();
  }

  if (id === "company-responsible-filter") {
    uiState.responsibleFilter = event.target.value;
    updateDashboardCompanyResults();
  }

  if (id === "company-active-filter") {
    uiState.activeFilter = event.target.value || "all";
    updateDashboardCompanyResults();
  }

  if (id === "detail-instrument-search") {
    uiState.detailInstrumentQuery = event.target.value;
    renderAppAndRestoreField(id, uiState.detailInstrumentQuery);
  }

  if (id === "instrument-search") {
    uiState.instrumentQuery = event.target.value;
    renderAppAndRestoreField(id, uiState.instrumentQuery);
  }

  if (
    id === "company-form-name" ||
    id === "company-form-note" ||
    id === "company-form-responsible" ||
    id === "company-form-base-city" ||
    id === "company-form-employer-union" ||
    id === "company-form-employee-union" ||
    id === "instrument-form-name" ||
    id === "instrument-form-note"
  ) {
    uppercaseTextInput(event.target);
  }

  if (
    id === "company-form-cnpj" ||
    id === "company-form-employer-union-cnpj" ||
    id === "company-form-employee-union-cnpj"
  ) {
    if (id === "company-form-cnpj") {
      const documentType = document.querySelector("#company-form-document-type").value || "CNPJ";
      event.target.value = formatCompanyDocumentInput(event.target.value, documentType);
    } else {
      event.target.value = formatCnpjInput(event.target.value);
    }
  }

  if (id === "mediador-form-cnpj") {
    const documentType = document.querySelector("#mediador-form-document-type").value || "CNPJ";
    event.target.value = formatCompanyDocumentInput(event.target.value, documentType);
  }

  if (id === "company-form-document-type") {
    syncDocumentInput("#company-form-cnpj", event.target.value);
  }

  if (id === "mediador-form-document-type") {
    syncDocumentInput("#mediador-form-cnpj", event.target.value);
  }
}

function renderAppAndRestoreField(fieldId, value) {
  renderApp();

  requestAnimationFrame(() => {
    const field = document.querySelector("#" + fieldId);
    if (!field) {
      return;
    }

    field.focus();

    if (typeof field.setSelectionRange === "function") {
      const cursor = String(value || "").length;
      field.setSelectionRange(cursor, cursor);
    }
  });
}

function renderDashboardCompanyResults() {
  const filteredCompanies = getFilteredCompanies();
  return `
    ${filteredCompanies.length === 0 ? renderEmptyState("Nenhuma empresa encontrada", "Ajuste sua busca ou cadastre uma nova empresa.", "bi-search") : ""}
    ${filteredCompanies.length > 0 && uiState.companyView === "grid" ? renderCompanyGrid(filteredCompanies) : ""}
    ${filteredCompanies.length > 0 && uiState.companyView === "table" ? renderCompanyTable(filteredCompanies) : ""}
  `;
}

function updateDashboardCompanyResults() {
  if (getRoute().name !== "dashboard") {
    renderApp();
    return;
  }

  const results = document.querySelector("#dashboard-company-results");
  if (results) {
    results.innerHTML = renderDashboardCompanyResults();
  } else {
    renderApp();
    return;
  }

  document.querySelectorAll("[data-action='toggle-company-view']").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === uiState.companyView);
  });
}

function handleCompanySubmit(event) {
  event.preventDefault();

  const id = Number(document.querySelector("#company-form-id").value || 0);
  const name = toUpperText(document.querySelector("#company-form-name").value);
  const documentType = document.querySelector("#company-form-document-type").value || "CNPJ";
  const documentNumber = digitsOnly(document.querySelector("#company-form-cnpj").value);
  const note = toUpperText(document.querySelector("#company-form-note").value);
  const responsible = toUpperText(document.querySelector("#company-form-responsible").value);
  const isActive = (document.querySelector("#company-form-active-status").value || "active") !== "inactive";
  const baseCity = toUpperText(document.querySelector("#company-form-base-city").value);
  const baseUf = toUpperText(document.querySelector("#company-form-base-uf").value);
  const employerUnion = toUpperText(document.querySelector("#company-form-employer-union").value);
  const employerUnionCnpj = digitsOnly(document.querySelector("#company-form-employer-union-cnpj").value);
  const employeeUnion = toUpperText(document.querySelector("#company-form-employee-union").value);
  const employeeUnionCnpj = digitsOnly(document.querySelector("#company-form-employee-union-cnpj").value);

  if (!name || !isValidCompanyDocument(documentType, documentNumber)) {
    alert("Preencha um nome e um documento principal valido para o tipo selecionado.");
    return;
  }

  if (employerUnionCnpj && employerUnionCnpj.length !== 14) {
    alert("Informe um CNPJ patronal valido com 14 digitos.");
    return;
  }

  if (employeeUnionCnpj && employeeUnionCnpj.length !== 14) {
    alert("Informe um CNPJ do sindicato dos empregados valido com 14 digitos.");
    return;
  }

  if (employerUnionCnpj && employeeUnionCnpj && employerUnionCnpj === employeeUnionCnpj) {
    alert("Os CNPJs patronal e laboral precisam ser diferentes.");
    return;
  }

  const duplicate = appState.companies.find((company) => (
    getCompanyDocumentType(company) === documentType &&
    getCompanyDocumentValue(company) === documentNumber &&
    company.id !== id
  ));
  if (duplicate) {
    alert("Ja existe uma empresa cadastrada com esse documento.");
    return;
  }

  if (id) {
    const company = getCompanyById(id);
    company.name = name;
    company.documentType = documentType;
    company.documentNumber = documentNumber;
    company.cnpj = documentNumber;
    company.note = note;
    company.responsible = responsible;
    company.isActive = isActive;
    company.baseCity = baseCity;
    company.baseUf = baseUf;
    company.employerUnion = employerUnion;
    company.employerUnionCnpj = employerUnionCnpj;
    company.employeeUnion = employeeUnion;
    company.employeeUnionCnpj = employeeUnionCnpj;
    company.updatedAt = new Date().toISOString();
    logActivity("edicao", "Empresa " + name + " atualizada.");
  } else {
    const newCompany = {
      id: nextId(appState.companies),
      name,
      documentType,
      documentNumber,
      cnpj: documentNumber,
      note,
      responsible,
      isActive,
      baseCity,
      baseUf,
      employerUnion,
      employerUnionCnpj,
      employeeUnion,
      employeeUnionCnpj,
      instrumentIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    appState.companies.push(newCompany);
    logActivity("cadastro", "Empresa " + name + " cadastrada.");
    location.hash = "#/empresa/" + newCompany.id;
  }

  saveState();
  bootstrap.Modal.getOrCreateInstance(dom.companyModal).hide();
  renderApp();
}

function handleInstrumentSubmit(event) {
  event.preventDefault();

  const id = Number(document.querySelector("#instrument-form-id").value || 0);
  const name = toUpperText(document.querySelector("#instrument-form-name").value);
  const kind = document.querySelector("#instrument-form-kind").value;
  const startDate = document.querySelector("#instrument-form-start").value;
  const endDate = document.querySelector("#instrument-form-end").value;
  const note = toUpperText(document.querySelector("#instrument-form-note").value);

  if (!name || !startDate || !endDate) {
    alert("Preencha nome e datas do instrumento.");
    return;
  }

  if (new Date(startDate) > new Date(endDate)) {
    alert("A data final precisa ser igual ou posterior a data inicial.");
    return;
  }

  if (id) {
    const instrument = getInstrumentById(id);
    instrument.name = name;
    instrument.kind = kind;
    instrument.startDate = startDate;
    instrument.endDate = endDate;
    instrument.note = note;
    instrument.updatedAt = new Date().toISOString();
    logActivity("edicao", "Instrumento " + name + " atualizado.");
  } else {
    const newInstrument = {
      id: nextId(appState.instruments),
      name,
      kind,
      startDate,
      endDate,
      note,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    appState.instruments.push(newInstrument);
    logActivity("cadastro", "Instrumento " + name + " cadastrado.");
    location.hash = "#/instrumentos/" + newInstrument.id;
  }

  saveState();
  bootstrap.Modal.getOrCreateInstance(dom.instrumentModal).hide();
  renderApp();
}

async function handleMediadorSubmit(event) {
  event.preventDefault();

  const companyId = Number(document.querySelector("#mediador-form-company-id").value || 0);
  const linkedCompany = companyId ? getCompanyById(companyId) : null;
  const companyDocumentType = document.querySelector("#mediador-form-document-type").value || "CNPJ";
  const payload = {
    companyId,
    companyDocumentType,
    companyDocument: digitsOnly(document.querySelector("#mediador-form-cnpj").value),
    companyName: document.querySelector("#mediador-form-name").value.trim(),
    cityTerm: document.querySelector("#mediador-form-city").value.trim(),
    uf: document.querySelector("#mediador-form-uf").value,
    vigencia: document.querySelector("#mediador-form-vigencia").value,
    type: document.querySelector("#mediador-form-type").value,
    employerUnionCnpj: linkedCompany ? digitsOnly(linkedCompany.employerUnionCnpj || "") : "",
    employeeUnionCnpj: linkedCompany ? digitsOnly(linkedCompany.employeeUnionCnpj || "") : "",
  };

  if (!payload.companyDocument && !payload.companyName && !payload.cityTerm && !payload.uf) {
    mediadorState.error = "Informe ao menos documento, razao social, Municipio / termo local ou UF para consultar o Mediador.";
    mediadorState.results = [];
    mediadorState.message = "";
    renderMediadorResults();
    return;
  }

  if (window.location.protocol === "file:") {
    mediadorState.error = "Abra o Portal CCT pelo servidor local para habilitar a busca no Mediador.";
    mediadorState.results = [];
    mediadorState.message = "";
    renderMediadorResults();
    return;
  }

  mediadorState.loading = true;
  mediadorState.error = "";
  mediadorState.message = "";
  mediadorState.results = [];
  mediadorState.lastQuery = payload;
  renderMediadorResults();

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), MEDIADOR_CLIENT_TIMEOUT_MS);

  try {
    const response = await authFetch(MEDIADOR_API_ROOT + "/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.detail || data.error || "Falha ao consultar o Mediador.");
    }

    mediadorState.companyId = payload.companyId;
    mediadorState.results = decorateMediadorResults(Array.isArray(data.results) ? data.results : [], linkedCompany);
    mediadorState.message = buildMediatorResultsMessage(data.message || "", linkedCompany, mediadorState.results);
  } catch (error) {
    mediadorState.error =
      error.name === "AbortError"
        ? "O Mediador demorou demais para responder. Tente buscar por municipio-base + UF ou abra o portal oficial."
        : error.message || "Falha ao consultar o Mediador.";
  } finally {
    window.clearTimeout(timeoutId);
    mediadorState.loading = false;
    renderMediadorResults();
  }
}

async function submitLogin(form) {
  const emailField = form.querySelector("#login-email");
  const passwordField = form.querySelector("#login-password");
  const email = String(emailField ? emailField.value : "").trim().toLowerCase();
  const password = String(passwordField ? passwordField.value : "");

  if (!email || !password) {
    authState.error = "Informe email e senha para entrar.";
    renderApp();
    return;
  }

  authState.loading = true;
  authState.error = "";
  renderApp();

  try {
    const response = await authFetch(AUTH_API_ROOT + "/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || payload.detail || "Falha ao entrar no portal.");
    }

    authState.authenticated = true;
    authState.user = payload.user || { email, name: email };
    authState.error = "";
    appState = await loadSharedAwareState();
    stateReady = true;
    location.hash = "#/";
  } catch (error) {
    authState.authenticated = false;
    authState.user = null;
    stateReady = false;
    authState.error = error.message || "Falha ao entrar no portal.";
  } finally {
    authState.ready = true;
    authState.loading = false;
    updateEnvironmentLabel();
    updateAuthChrome();
    renderApp();
  }
}

async function logout() {
  authState.loading = true;
  renderApp();

  try {
    await authFetch(AUTH_API_ROOT + "/logout", { method: "POST" });
  } catch (error) {
    console.warn("Falha ao encerrar a sessao atual.", error);
  }

  authState.ready = true;
  authState.authenticated = false;
  authState.user = null;
  authState.error = "";
  stateReady = false;
  appState = loadState();
  updateEnvironmentLabel();
  updateAuthChrome();
  location.hash = "#/";
  authState.loading = false;
  renderApp();
}

function updateAuthChrome() {
  const authenticated = authState.authenticated;
  document.querySelectorAll("[data-auth-required='true']").forEach((element) => {
    element.classList.toggle("d-none", !authenticated);
  });

  if (dom.fabAddCompany) {
    dom.fabAddCompany.classList.toggle("d-none", !authenticated);
  }

  if (dom.userBadge) {
    dom.userBadge.classList.toggle("d-none", !authenticated);
  }

  if (dom.logoutButton) {
    dom.logoutButton.classList.toggle("d-none", !authenticated);
  }

  if (dom.userName) {
    dom.userName.textContent = authenticated && authState.user ? authState.user.name || "Usuário" : "Usuário";
  }

  if (dom.userEmail) {
    dom.userEmail.textContent = authenticated && authState.user ? authState.user.email || "" : "";
  }
}

function renderLoginView() {
  const loadingLabel = authState.loading ? "Entrando..." : "Entrar no portal";
  const helperCopy = window.location.protocol === "file:"
    ? "Abra o Portal CCT pelo servidor local para habilitar login, busca no Mediador e base compartilhada."
    : "Use seu email da Biason e a senha inicial para entrar no Portal CCT.";

  return `
    <div class="auth-shell">
      <div class="auth-card">
        <div class="auth-card__brand">
          <span class="auth-card__icon"><i class="bi bi-shield-lock"></i></span>
          <div>
            <p class="page-kicker mb-1">Acesso interno</p>
            <h1 class="fw-bold mb-2">Entrar no Portal CCT</h1>
            <p class="mb-0 text-secondary">${escapeHtml(helperCopy)}</p>
          </div>
        </div>
        <form id="login-form" class="auth-form">
          <div class="row g-3">
            <div class="col-12">
              <label class="form-label" for="login-email">Email</label>
              <input id="login-email" class="form-control form-control-lg" type="email" autocomplete="username" placeholder="nome@biason.net" ${authState.loading ? "disabled" : ""}>
            </div>
            <div class="col-12">
              <label class="form-label" for="login-password">Senha</label>
              <input id="login-password" class="form-control form-control-lg" type="password" autocomplete="current-password" placeholder="Sua senha" ${authState.loading ? "disabled" : ""}>
            </div>
            ${authState.error ? `
              <div class="col-12">
                <div class="auth-feedback auth-feedback--error">
                  <i class="bi bi-exclamation-triangle-fill"></i>
                  <span>${escapeHtml(authState.error)}</span>
                </div>
              </div>
            ` : ""}
            <div class="col-12 d-grid">
              <button class="btn btn-primary btn-lg" type="submit" ${authState.loading ? "disabled" : ""}>
                <i class="bi bi-box-arrow-in-right me-1"></i>${loadingLabel}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderApp() {
  if (!authState.ready) {
    toggleSection(dom.dashboardView, true);
    toggleSection(dom.companyView, false);
    toggleSection(dom.instrumentsView, false);
    toggleSection(dom.pendingView, false);
    toggleSection(dom.unionsView, false);
    toggleSection(dom.historyView, false);
    dom.dashboardView.innerHTML = renderEmptyState("Carregando portal", "Validando a sessao do ambiente.", "bi-arrow-repeat");
    return;
  }

  if (!authState.authenticated) {
    toggleSection(dom.dashboardView, true);
    toggleSection(dom.companyView, false);
    toggleSection(dom.instrumentsView, false);
    toggleSection(dom.pendingView, false);
    toggleSection(dom.unionsView, false);
    toggleSection(dom.historyView, false);
    dom.dashboardView.innerHTML = renderLoginView();
    updateNav({ name: "auth" });
    return;
  }

  if (!stateReady) {
    toggleSection(dom.dashboardView, true);
    toggleSection(dom.companyView, false);
    toggleSection(dom.instrumentsView, false);
    toggleSection(dom.pendingView, false);
    toggleSection(dom.unionsView, false);
    toggleSection(dom.historyView, false);
    dom.dashboardView.innerHTML = renderEmptyState("Carregando portal", "Sincronizando os dados compartilhados do ambiente.", "bi-arrow-repeat");
    return;
  }

  const route = getRoute();
  const routeKey = getRouteKey(route);
  const shouldScrollTop = Boolean(lastRenderedRouteKey && routeKey !== lastRenderedRouteKey);
  const company = route.name === "company" ? getCompanyById(route.id) : null;
  const selectedInstrument = route.name === "instrument" ? getInstrumentById(route.id) : null;

  toggleSection(dom.dashboardView, route.name === "dashboard");
  toggleSection(dom.companyView, route.name === "company" && Boolean(company));
  toggleSection(dom.instrumentsView, route.name === "instruments" || route.name === "instrument");
  toggleSection(dom.pendingView, route.name === "pending");
  toggleSection(dom.unionsView, route.name === "unions");
  toggleSection(dom.historyView, route.name === "history");

  if (route.name === "company" && !company) {
    location.hash = "#/";
    return;
  }

  if (route.name === "dashboard") {
    dom.dashboardView.innerHTML = renderDashboard();
  }

  if (route.name === "company" && company) {
    dom.companyView.innerHTML = renderCompanyDetail(company);
  }

  if (route.name === "instruments" || route.name === "instrument") {
    dom.instrumentsView.innerHTML = renderInstruments(selectedInstrument);
  }

  if (route.name === "pending") {
    dom.pendingView.innerHTML = renderPending(route.responsible || "");
  }

  if (route.name === "unions") {
    dom.unionsView.innerHTML = renderUnions();
  }

  if (route.name === "history") {
    dom.historyView.innerHTML = renderHistory();
  }

  updateUnionDatalists();
  updateNav(route);
  lastRenderedRouteKey = routeKey;

  if (shouldScrollTop) {
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
  }
}

function updateNav(route) {
  if (!authState.authenticated) {
    document.querySelectorAll(".nav-route").forEach((link) => {
      link.classList.remove("active");
    });
    return;
  }

  const routeName = route.name === "instrument"
    ? "instrumentos"
    : route.name === "company"
      ? "dashboard"
      : route.name === "pending"
        ? "pendencias"
      : route.name === "unions"
        ? "sindicatos"
        : route.name === "history"
          ? "historico"
        : route.name;

  document.querySelectorAll(".nav-route").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === routeName);
  });
}

function toggleSection(section, visible) {
  section.classList.toggle("d-none", !visible);
}

function getCompanyBaseLabel(company) {
  const city = String(company && company.baseCity || "").trim();
  const uf = String(company && company.baseUf || "").trim().toUpperCase();

  if (city && uf) {
    return city + "/" + uf;
  }

  if (city) {
    return city;
  }

  if (uf) {
    return uf;
  }

  return "Base nao informada";
}

function getCompanyResponsibleLabel(company) {
  return String(company && company.responsible || "").trim() || "Sem responsavel";
}

function getCompanyResponsibleTokens(company) {
  return getCompanyResponsibleLabel(company)
    .split(/[;,/|]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item, index, list) => list.indexOf(item) === index);
}

function isCompanyOperationallyActive(company) {
  return company && company.isActive !== false;
}

function getOperationalStatusMeta(company) {
  if (isCompanyOperationallyActive(company)) {
    return {
      label: "Ativa",
      tone: "success",
      icon: "bi-person-check-fill",
    };
  }

  return {
    label: "Inativa",
    tone: "neutral",
    icon: "bi-person-dash-fill",
  };
}

function getResponsibleDirectory() {
  const registry = new Set();
  appState.companies.forEach((company) => {
    getCompanyResponsibleTokens(company).forEach((name) => {
      if (name && name !== "Sem responsavel") {
        registry.add(name);
      }
    });
  });
  return Array.from(registry.values()).sort((left, right) => left.localeCompare(right));
}

function getResponsibleBuckets() {
  const expiringCompanyIds = new Set(
    getDashboardQueues().expiringSoon.map((entry) => entry.company.id)
  );

  return getResponsibleDirectory().map((name) => {
    const companies = appState.companies
      .filter((company) => getCompanyResponsibleTokens(company).includes(name))
      .sort((left, right) => left.name.localeCompare(right.name));

    const withoutCoverage = companies.filter((company) => isCompanyOperationallyActive(company) && !getCompanyInstruments(company.id).some(isInstrumentActive)).length;
    const incompleteRegistry = companies.filter((company) => isCompanyOperationallyActive(company) && getCompanyRegistryMeta(company).tone !== "success").length;
    const expiringSoon = companies.filter((company) => expiringCompanyIds.has(company.id)).length;

    return {
      name,
      companies,
      total: companies.length,
      withoutCoverage,
      incompleteRegistry,
      expiringSoon,
    };
  });
}

function getCompanyStatusMeta(company) {
  if (!isCompanyOperationallyActive(company)) {
    return {
      label: "Fora da rotina",
      tone: "neutral",
      icon: "bi-pause-circle-fill",
      helper: "Empresa inativa na carteira",
    };
  }

  const linked = getCompanyInstruments(company.id);
  const active = linked.filter(isInstrumentActive);

  if (!linked.length) {
    return {
      label: "Sem CCT",
      tone: "danger",
      icon: "bi-exclamation-triangle-fill",
      helper: "Nenhum instrumento vinculado",
    };
  }

  if (!active.length) {
    return {
      label: "Vencida",
      tone: "warning",
      icon: "bi-clock-history",
      helper: linked.length + " instrumento(s) sem vigencia ativa",
    };
  }

  return {
    label: "Coberta",
    tone: "success",
    icon: "bi-shield-check",
    helper: active.length + " instrumento(s) vigente(s)",
  };
}

function getCompanyRegistryMeta(company) {
  const hasAnyUnion = hasCompanyUnionCriteria(company);
  const hasExactRegistry = Boolean(
    company &&
      company.employerUnion &&
      company.employeeUnion &&
      company.employerUnionCnpj &&
      company.employeeUnionCnpj
  );

  if (hasExactRegistry) {
    return {
      label: "Cadastro sindical completo",
      tone: "success",
      icon: "bi-patch-check-fill",
    };
  }

  if (hasAnyUnion) {
    return {
      label: "Cadastro sindical parcial",
      tone: "warning",
      icon: "bi-exclamation-circle-fill",
    };
  }

  return {
    label: "Sem sindicatos cadastrados",
    tone: "neutral",
    icon: "bi-dash-circle",
  };
}

function getUnionRegistryConfidenceMeta(confidence) {
  switch ((confidence || "").toLowerCase()) {
    case "high":
      return { label: "Confianca alta", tone: "success", icon: "bi-patch-check-fill" };
    case "medium":
      return { label: "Confianca media", tone: "warning", icon: "bi-shield-check" };
    case "low":
      return { label: "Confianca parcial", tone: "neutral", icon: "bi-info-circle" };
    default:
      return { label: "Sem classificacao", tone: "neutral", icon: "bi-dash-circle" };
  }
}

function buildCompanyExpiringEntry(company) {
  const expiringInstruments = getCompanyInstruments(company.id)
    .map((instrument) => {
      const endTime = new Date(instrument.endDate + "T23:59:59").getTime();
      const daysRemaining = Math.ceil((endTime - Date.now()) / (24 * 60 * 60 * 1000));
      const isExpired = !isInstrumentActive(instrument);

      return {
        instrument,
        daysRemaining,
        daysOverdue: isExpired ? Math.max(1, Math.ceil((Date.now() - endTime) / (24 * 60 * 60 * 1000))) : 0,
        isExpired,
      };
    })
    .filter((entry) => entry.isExpired || entry.daysRemaining <= 45)
    .sort((left, right) => {
      const leftSort = left.isExpired ? -left.daysOverdue : left.daysRemaining;
      const rightSort = right.isExpired ? -right.daysOverdue : right.daysRemaining;
      return leftSort - rightSort;
    });

  if (!expiringInstruments.length) {
    return null;
  }

  return {
    company,
    instrument: expiringInstruments[0].instrument,
    daysRemaining: expiringInstruments[0].daysRemaining,
    daysOverdue: expiringInstruments[0].daysOverdue,
    isExpired: expiringInstruments[0].isExpired,
    expiringCount: expiringInstruments.length,
  };
}

function getDashboardQueues(companies = appState.companies) {
  const companiesByName = companies.slice().sort((left, right) => left.name.localeCompare(right.name));
  const withoutCoverage = companiesByName.filter((company) => isCompanyOperationallyActive(company) && !getCompanyInstruments(company.id).some(isInstrumentActive));
  const incompleteRegistry = companiesByName.filter((company) => isCompanyOperationallyActive(company) && getCompanyRegistryMeta(company).tone !== "success");
  const expiringSoon = companiesByName
    .filter(isCompanyOperationallyActive)
    .map(buildCompanyExpiringEntry)
    .filter(Boolean)
    .sort((left, right) => left.daysRemaining - right.daysRemaining || left.company.name.localeCompare(right.company.name));

  return {
    withoutCoverage,
    incompleteRegistry,
    expiringSoon,
  };
}

function getDashboardCompanyAttentionMeta(company) {
  const registry = getCompanyRegistryMeta(company);
  const status = getCompanyStatusMeta(company);
  const hasCoverage = status.tone === "success";
  const hasNoRegistry = registry.tone === "neutral";
  const hasPartialRegistry = registry.tone === "warning";

  if (!hasCoverage && hasNoRegistry) {
    return {
      itemClass: "queue-item--danger-warning",
      metaClass: "queue-meta--danger-warning",
      label: "Sem CCT e sem cadastro",
    };
  }

  if (!hasCoverage && hasPartialRegistry) {
    return {
      itemClass: "queue-item--warning",
      metaClass: "queue-meta--warning",
      label: "Sem CCT e cadastro parcial",
    };
  }

  if (!hasCoverage) {
    return {
      itemClass: "queue-item--danger",
      metaClass: "queue-meta--danger",
      label: status.label,
    };
  }

  if (hasPartialRegistry) {
    return {
      itemClass: "queue-item--warning",
      metaClass: "queue-meta--warning",
      label: registry.label,
    };
  }

  return {
    itemClass: "",
    metaClass: "",
    label: registry.label,
  };
}

function renderDashboardQueue(title, subtitle, items, emptyCopy, options = {}) {
  const tone = options.tone || "default";
  return `
    <div class="queue-card queue-card--${tone}">
      <div class="queue-card__head">
        <div>
          <h3 class="queue-card__title">${escapeHtml(title)}</h3>
          <p class="queue-card__copy mb-0">${escapeHtml(subtitle)}</p>
        </div>
        <span class="queue-card__count">${items.length}</span>
      </div>
      <div class="queue-list">
        ${items.length ? items.join("") : `<div class="queue-empty">${escapeHtml(emptyCopy)}</div>`}
      </div>
    </div>
  `;
}

function renderDashboardQueues() {
  const queues = getDashboardQueues();
  const expirationTone = queues.expiringSoon.some((entry) => entry.isExpired) ? "danger" : "warning";

  return `
    <div class="row g-3 mb-4">
      <div class="col-12">
        ${renderDashboardQueue(
          "Vencimentos proximos",
          "Empresas com instrumento vencido ou vencendo nos proximos 45 dias.",
          queues.expiringSoon.slice(0, 5).map(renderExpiringQueueItem),
          "Nenhuma empresa com vencimento proximo.",
          { tone: expirationTone }
        )}
      </div>
    </div>
  `;
}

function renderResponsibleFolders() {
  const buckets = getResponsibleBuckets();

  return `
    <div class="content-card p-3 p-lg-4 mb-4">
      <div class="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-3">
        <div>
          <p class="page-kicker mb-1">Carteiras</p>
          <h3 class="fw-bold mb-1">Responsaveis do setor</h3>
          <p class="mb-0 text-secondary">Abra a pasta de cada responsavel para ir direto para a lista filtrada das empresas dele.</p>
        </div>
        <span class="instrument-chip"><i class="bi bi-people"></i> ${buckets.length} carteiras</span>
      </div>
      <div class="row g-3 responsible-folders-row">
        ${buckets.map((bucket) => `
          <div class="col-xl-2 col-lg-4 col-md-6">
            <button
              class="responsible-folder"
              type="button"
              data-action="filter-company-by-responsible"
              data-responsible="${escapeHtml(bucket.name)}"
            >
              <div class="responsible-folder__icon">
                <i class="bi bi-folder2-open"></i>
              </div>
              <div class="responsible-folder__body">
                <strong>${escapeHtml(bucket.name)}</strong>
                <span>${bucket.total} empresa(s)</span>
              </div>
              <div class="responsible-folder__meta">
                <span class="responsible-pill responsible-pill--danger">${bucket.withoutCoverage} sem CCT</span>
                <span class="responsible-pill responsible-pill--warning">${bucket.incompleteRegistry} cadastro</span>
                <span class="responsible-pill responsible-pill--success">${bucket.expiringSoon} vencendo</span>
              </div>
            </button>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderPendingQueueItem(company) {
  const attention = getDashboardCompanyAttentionMeta(company);
  return `
    <a class="queue-item ${attention.itemClass}" href="#/empresa/${company.id}">
      <div>
        <strong>${escapeHtml(company.name)}</strong>
        <span>${escapeHtml(getCompanyBaseLabel(company))}</span>
      </div>
      <span class="queue-item__meta ${attention.metaClass}">${escapeHtml(attention.label)}</span>
    </a>
  `;
}

function renderPendingRegistryItem(company) {
  const attention = getDashboardCompanyAttentionMeta(company);
  return `
    <a class="queue-item ${attention.itemClass || "queue-item--warning"}" href="#/empresa/${company.id}">
      <div>
        <strong>${escapeHtml(company.name)}</strong>
        <span>${escapeHtml(getCompanyBaseLabel(company))}</span>
      </div>
      <span class="queue-item__meta ${attention.metaClass || "queue-meta--warning"}">${escapeHtml(getCompanyRegistryMeta(company).label)}</span>
    </a>
  `;
}

function renderPendingExpiringItem(entry) {
  return renderExpiringQueueItem(entry);
}

function renderExpiringQueueItem(entry) {
  const itemClass = entry.isExpired ? "queue-item--expired" : "queue-item--expiring";
  const metaClass = entry.isExpired ? "queue-meta--expired" : "queue-meta--expiring";
  const dateCopy = entry.isExpired
    ? `${entry.instrument.name} venceu em ${formatDate(entry.instrument.endDate)}`
    : `${entry.instrument.name} termina em ${formatDate(entry.instrument.endDate)}`;
  const metaCopy = entry.isExpired ? `Vencido ha ${entry.daysOverdue}d` : `${entry.daysRemaining}d`;

  return `
    <a class="queue-item ${itemClass}" href="#/empresa/${entry.company.id}">
      <div>
        <strong>${escapeHtml(entry.company.name)}</strong>
        <span>${escapeHtml(dateCopy)}</span>
      </div>
      <span class="queue-item__meta ${metaClass}">${escapeHtml(metaCopy)}</span>
    </a>
  `;
}

function renderPendingSection(title, copy, items, emptyCopy, tone = "default") {
  return `
    <div class="detail-card pending-card pending-card--${tone} p-3 p-lg-4 h-100">
      <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
        <div>
          <h4 class="fw-bold mb-1">${escapeHtml(title)}</h4>
          <p class="mb-0 text-secondary">${escapeHtml(copy)}</p>
        </div>
        <span class="queue-card__count">${items.length}</span>
      </div>
      ${items.length ? `<div class="queue-list">${items.join("")}</div>` : renderEmptyState("Fila vazia", emptyCopy, "bi-check2-circle")}
    </div>
  `;
}

function renderPendingResponsibleFolders(selectedResponsible = "") {
  const buckets = getResponsibleBuckets();
  const selectedKey = normalizeComparisonText(selectedResponsible);

  return `
    <div class="content-card p-3 p-lg-4 mb-4">
      <div class="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-3">
        <div>
          <p class="page-kicker mb-1">Carteiras</p>
          <h3 class="fw-bold mb-1">Escolha um responsavel</h3>
          <p class="mb-0 text-secondary">As filas completas aparecem somente depois de abrir a pasta da carteira.</p>
        </div>
        <span class="instrument-chip"><i class="bi bi-folder2-open"></i> ${buckets.length} carteiras</span>
      </div>
      <div class="row g-3 responsible-folders-row">
        ${buckets.map((bucket) => {
          const isSelected = selectedKey && normalizeComparisonText(bucket.name) === selectedKey;
          return `
            <div class="col-xl-2 col-lg-4 col-md-6">
              <a
                class="responsible-folder pending-responsible-folder ${isSelected ? "is-selected" : ""}"
                href="#/pendencias/${encodeURIComponent(bucket.name)}"
              >
                <div class="responsible-folder__icon">
                  <i class="bi bi-folder2-open"></i>
                </div>
                <div class="responsible-folder__body">
                  <strong>${escapeHtml(bucket.name)}</strong>
                  <span>${bucket.total} empresa(s)</span>
                </div>
                <div class="responsible-folder__meta">
                  <span class="responsible-pill responsible-pill--danger">${bucket.withoutCoverage} sem CCT</span>
                  <span class="responsible-pill responsible-pill--warning">${bucket.incompleteRegistry} cadastro</span>
                  <span class="responsible-pill responsible-pill--success">${bucket.expiringSoon} vencendo</span>
                </div>
              </a>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function findResponsibleBucket(responsibleName) {
  const expected = normalizeComparisonText(responsibleName);
  if (!expected) {
    return null;
  }

  return getResponsibleBuckets().find((bucket) => normalizeComparisonText(bucket.name) === expected) || null;
}

function renderPending(responsibleName = "") {
  const selectedBucket = findResponsibleBucket(responsibleName);
  const scopedCompanies = selectedBucket ? selectedBucket.companies : [];
  const queues = selectedBucket ? getDashboardQueues(scopedCompanies) : getDashboardQueues();
  const expirationTone = queues.expiringSoon.some((entry) => entry.isExpired) ? "danger" : "warning";

  return `
    <div class="page-shell">
      <div class="page-head d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
        <div class="page-head__copy">
          <p class="page-kicker mb-1">Operacao</p>
          <h1 class="fw-bold mb-1">Pendencias do setor</h1>
          <p class="mb-0">${selectedBucket
            ? "Carteira de " + escapeHtml(selectedBucket.name) + ": filas completas de cobertura, cadastro sindical e vencimentos."
            : "Escolha uma carteira para abrir as pendencias completas daquele responsavel."}</p>
        </div>
        <div class="page-meta-strip">
          <span class="page-meta-pill"><strong>${selectedBucket ? selectedBucket.total : appState.companies.length}</strong> empresa(s)</span>
          <span class="page-meta-pill"><strong>${queues.expiringSoon.length}</strong> vencimentos</span>
          <span class="page-meta-pill"><strong>${queues.withoutCoverage.length}</strong> sem cobertura</span>
          <span class="page-meta-pill"><strong>${queues.incompleteRegistry.length}</strong> cadastro incompleto</span>
        </div>
      </div>

      ${renderPendingResponsibleFolders(selectedBucket ? selectedBucket.name : "")}

      ${selectedBucket ? `
        <div class="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-3">
          <div>
            <p class="page-kicker mb-1">Carteira selecionada</p>
            <h2 class="fw-bold mb-0">${escapeHtml(selectedBucket.name)}</h2>
          </div>
          <a class="btn btn-light" href="#/pendencias">
            <i class="bi bi-arrow-left me-1"></i> Voltar para carteiras
          </a>
        </div>

        <div class="row g-4">
          <div class="col-12">
            ${renderPendingSection(
              "Vencimentos proximos",
              "Empresas da carteira impactadas por vencidos ou vencimentos nos proximos 45 dias.",
              queues.expiringSoon.map(renderPendingExpiringItem),
              "Nenhuma empresa desta carteira com vencimento proximo.",
              expirationTone
            )}
          </div>
          <div class="col-xl-6">
            ${renderPendingSection(
              "Empresas sem cobertura",
              "Empresas da carteira sem CCT vigente ou sem instrumento ativo vinculado.",
              queues.withoutCoverage.map(renderPendingQueueItem),
              "Nenhuma empresa desta carteira sem cobertura no momento.",
              "danger"
            )}
          </div>
          <div class="col-xl-6">
            ${renderPendingSection(
              "Cadastro sindical",
              "Empresas da carteira que ainda precisam reforcar o cadastro para busca exata.",
              queues.incompleteRegistry.map(renderPendingRegistryItem),
              "Todas as empresas desta carteira estao com sindicatos completos.",
              "soft-warning"
            )}
          </div>
        </div>
      ` : ""}
    </div>
  `;
}

function renderDashboard() {
  const stats = getDashboardStats();
  const persistenceCopy = window.location.protocol === "file:"
    ? "No modo arquivo, os dados ainda ficam salvos no navegador para teste rapido."
    : "Neste ambiente, empresas, instrumentos e historico ficam centralizados no backend local.";

  return `
    <div class="page-shell">
      <div class="page-head d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
        <div class="page-head__copy">
          <p class="page-kicker mb-1">Portal CCT</p>
          <h1 class="fw-bold mb-1">Empresas e Convencoes</h1>
          <p class="mb-0">Centralize a ficha da empresa, acompanhe a cobertura vigente e mantenha o cadastro sindical pronto para buscas mais exatas.</p>
          <div class="page-meta-strip mt-3">
            <span class="page-meta-pill"><strong>${appState.companies.length}</strong> empresas</span>
            <span class="page-meta-pill"><strong>${stats.responsibleCount}</strong> responsaveis</span>
            <span class="page-meta-pill"><strong>${stats.activeInstruments}</strong> vigentes</span>
            <span class="page-meta-pill"><strong>${stats.divergentCompanies}</strong> sem cobertura</span>
          </div>
        </div>
        <div class="page-head__actions d-flex gap-2 flex-wrap">
          <button class="btn btn-light" type="button" data-action="open-mediador-modal">
            <i class="bi bi-cloud-download me-1"></i> Buscar no Mediador
          </button>
          <button class="btn btn-light" type="button" data-action="open-instrument-modal">
            <i class="bi bi-file-earmark-plus me-1"></i> Novo instrumento
          </button>
          <button class="btn btn-primary" type="button" data-action="open-company-modal">
            <i class="bi bi-plus-lg me-1"></i> Adicionar empresa
          </button>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <div class="card card-indicador h-100">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <h6 class="indicator-title">Instrumentos vigentes</h6>
                <span class="indicator-value">${stats.activeInstruments}</span>
                <p class="metric-meta mb-0">${stats.activeLinks} vinculos ativos no total</p>
              </div>
              <div class="indicator-icon indicator-icon--success"><i class="bi bi-check2-circle"></i></div>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card card-indicador h-100">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <h6 class="indicator-title">Empresas sem cobertura</h6>
                <span class="indicator-value">${stats.divergentCompanies}</span>
                <p class="metric-meta mb-0">${stats.divergentCompanies} empresas precisam de revisao</p>
              </div>
              <div class="indicator-icon indicator-icon--danger"><i class="bi bi-exclamation-diamond-fill"></i></div>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card card-indicador h-100">
            <div class="card-body d-flex justify-content-between align-items-center">
              <div>
                <h6 class="indicator-title">Carteira operacional</h6>
                <span class="indicator-value text-success">${stats.activeCompanies}</span>
                <p class="metric-meta mb-0">${stats.inactiveCompanies} empresa(s) inativas</p>
              </div>
              <div class="indicator-icon"><i class="bi bi-bell"></i></div>
            </div>
          </div>
        </div>
      </div>

      ${renderDashboardQueues()}
      ${renderResponsibleFolders()}

      <div class="content-card p-3 p-lg-4 mb-4">
        <div class="row g-3 align-items-center">
          <div class="col-xl-5 col-lg-12">
            <div class="search-bar input-group">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input id="company-search" class="form-control" type="text" placeholder="Buscar por nome ou documento..." value="${escapeHtml(uiState.companyQuery)}">
            </div>
          </div>
          <div class="col-xl-3 col-md-6">
            <select id="company-responsible-filter" class="form-select">
              <option value="">Todos os responsaveis</option>
              ${getResponsibleDirectory().map((name) => `
                <option value="${escapeHtml(name)}" ${uiState.responsibleFilter === name ? "selected" : ""}>${escapeHtml(name)}</option>
              `).join("")}
            </select>
          </div>
          <div class="col-xl-2 col-md-6">
            <select id="company-active-filter" class="form-select">
              <option value="all" ${uiState.activeFilter === "all" ? "selected" : ""}>Todas</option>
              <option value="active" ${uiState.activeFilter === "active" ? "selected" : ""}>Ativas</option>
              <option value="inactive" ${uiState.activeFilter === "inactive" ? "selected" : ""}>Inativas</option>
            </select>
          </div>
          <div class="col-xl-2 col-lg-12">
            <div class="dashboard-toggle btn-group w-100">
              <button class="btn btn-light ${uiState.companyView === "grid" ? "active" : ""}" type="button" data-action="toggle-company-view" data-view="grid">
                <i class="bi bi-grid-3x3-gap me-1"></i> Grade
              </button>
              <button class="btn btn-light ${uiState.companyView === "table" ? "active" : ""}" type="button" data-action="toggle-company-view" data-view="table">
                <i class="bi bi-list-ul me-1"></i> Lista
              </button>
            </div>
          </div>
        </div>
      </div>

      <div id="dashboard-company-results">
        ${renderDashboardCompanyResults()}
      </div>

      <p class="footer-note mt-4 mb-0">${escapeHtml(persistenceCopy)}</p>
    </div>
  `;
}

function renderCompanyGrid(companies) {
  return `
    <div class="row g-3">
      ${companies.map((company) => renderCompanyCard(company)).join("")}
    </div>
  `;
}

function renderCompanyCard(company) {
  const linkedInstruments = getCompanyInstruments(company.id);
  const activeCount = linkedInstruments.filter(isInstrumentActive).length;
  const status = getCompanyStatusMeta(company);
  const registry = getCompanyRegistryMeta(company);
  const operational = getOperationalStatusMeta(company);

  return `
    <div class="col-xl-4 col-md-6">
      <div class="card card-empresa h-100 status-${status.tone}">
        <div class="card-body d-flex flex-column gap-3">
          <div class="d-flex justify-content-between align-items-start gap-3">
            <div>
              <h5 class="card-title mb-1">${escapeHtml(company.name)}</h5>
              <p class="card-text mb-0"><strong>${escapeHtml(getCompanyDocumentType(company))}:</strong> ${escapeHtml(formatCompanyDocument(getCompanyDocumentValue(company), getCompanyDocumentType(company)))}</p>
            </div>
            ${renderCompanyBadge(company)}
          </div>
          <div class="company-card__meta-grid">
            <div class="company-card__meta-item">
              <span class="company-card__meta-label">Base</span>
              <strong>${escapeHtml(getCompanyBaseLabel(company))}</strong>
            </div>
            <div class="company-card__meta-item">
              <span class="company-card__meta-label">Cobertura</span>
              <strong>${activeCount} vigente(s)</strong>
            </div>
            <div class="company-card__meta-item">
              <span class="company-card__meta-label">Responsavel</span>
              <strong>${escapeHtml(getCompanyResponsibleLabel(company))}</strong>
            </div>
            <div class="company-card__meta-item">
              <span class="company-card__meta-label">Situacao</span>
              <strong>${escapeHtml(operational.label)}</strong>
            </div>
          </div>
          <p class="card-text mb-0">${escapeHtml(company.note || "Sem observacoes adicionais.")}</p>
          <div class="d-flex flex-wrap gap-2">
            <span class="instrument-chip"><i class="bi bi-folder-check"></i> ${linkedInstruments.length} vinculados</span>
            <span class="instrument-chip chip-${registry.tone}"><i class="bi ${registry.icon}"></i> ${escapeHtml(registry.label)}</span>
            <span class="instrument-chip chip-${status.tone}"><i class="bi ${status.icon}"></i> ${escapeHtml(status.helper)}</span>
            <span class="instrument-chip chip-${operational.tone}"><i class="bi ${operational.icon}"></i> ${escapeHtml(operational.label)}</span>
          </div>
          <div class="d-flex gap-2 mt-auto">
            <a class="btn btn-primary flex-grow-1" href="#/empresa/${company.id}">
              <i class="bi bi-eye me-1"></i> Ver detalhes
            </a>
            <button class="btn btn-light" type="button" data-action="open-company-modal" data-id="${company.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-light text-danger" type="button" data-action="delete-company" data-id="${company.id}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCompanyTable(companies) {
  return `
    <div class="table-card p-3 p-lg-4">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead>
            <tr>
              <th>Empresa</th>
              <th>Responsavel</th>
              <th>Documento</th>
              <th>Situacao</th>
              <th>Base</th>
              <th>Status</th>
              <th>Instrumentos</th>
              <th class="text-end">Acoes</th>
            </tr>
          </thead>
          <tbody>
            ${companies.map((company) => `
              <tr>
                <td class="fw-medium">${escapeHtml(company.name)}</td>
                <td>${escapeHtml(getCompanyResponsibleLabel(company))}</td>
                <td>${escapeHtml(getCompanyDocumentType(company))}: ${escapeHtml(formatCompanyDocument(getCompanyDocumentValue(company), getCompanyDocumentType(company)))}</td>
                <td><span class="instrument-chip chip-${getOperationalStatusMeta(company).tone}">${escapeHtml(getOperationalStatusMeta(company).label)}</span></td>
                <td>${escapeHtml(getCompanyBaseLabel(company))}</td>
                <td>${renderCompanyBadge(company)}</td>
                <td>${getCompanyInstruments(company.id).length}</td>
                <td class="text-end">
                  <div class="d-inline-flex gap-2">
                    <a class="btn btn-sm btn-primary" href="#/empresa/${company.id}"><i class="bi bi-eye"></i></a>
                    <button class="btn btn-sm btn-light" type="button" data-action="open-company-modal" data-id="${company.id}">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-light text-danger" type="button" data-action="delete-company" data-id="${company.id}">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderCompanyDetail(company) {
  const linkedInstruments = getCompanyInstruments(company.id);
  const availableInstruments = getAvailableInstruments(company.id, uiState.detailInstrumentQuery);
  const activeLinkedInstruments = linkedInstruments.filter(isInstrumentActive);
  const expiredLinkedInstruments = linkedInstruments.filter((instrument) => !isInstrumentActive(instrument));
  const status = getCompanyStatusMeta(company);
  const registry = getCompanyRegistryMeta(company);
  const operational = getOperationalStatusMeta(company);

  return `
    <div class="page-shell">
      <div class="company-hero mb-4">
        <div class="company-hero__main">
          <p class="page-kicker mb-1">Empresa</p>
          <h1 class="fw-bold mb-2">${escapeHtml(company.name)}</h1>
          <div class="company-hero__meta">
            <span><i class="bi bi-card-text"></i> ${escapeHtml(getCompanyDocumentType(company))}: ${escapeHtml(formatCompanyDocument(getCompanyDocumentValue(company), getCompanyDocumentType(company)))}</span>
            <span><i class="bi bi-geo-alt"></i> ${escapeHtml(getCompanyBaseLabel(company))}</span>
            <span><i class="bi bi-person-badge"></i> ${escapeHtml(getCompanyResponsibleLabel(company))}</span>
            <span><i class="bi bi-clock-history"></i> Atualizada em ${formatDateTime(company.updatedAt || company.createdAt)}</span>
          </div>
          <p class="company-hero__note mb-0">${escapeHtml(company.note || "Sem observacoes adicionais cadastradas para esta empresa.")}</p>
        </div>
        <div class="company-hero__side">
          <div class="company-hero__badges">
            ${renderCompanyBadge(company)}
            <span class="instrument-chip chip-${operational.tone}"><i class="bi ${operational.icon}"></i> ${escapeHtml(operational.label)}</span>
            <span class="instrument-chip chip-${registry.tone}"><i class="bi ${registry.icon}"></i> ${escapeHtml(registry.label)}</span>
          </div>
          <div class="page-head__actions d-flex gap-2 flex-wrap">
            <button class="btn btn-light" type="button" data-action="open-company-modal" data-id="${company.id}">
              <i class="bi bi-pencil-square me-2"></i> Editar empresa
            </button>
            <button class="btn btn-light" type="button" data-action="open-mediador-modal" data-company-id="${company.id}">
              <i class="bi bi-cloud-download me-2"></i> Buscar CCT
            </button>
            <a href="#/" class="btn btn-primary">
              <i class="bi bi-arrow-left me-2"></i> Voltar
            </a>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <div class="detail-stat">
            <small class="text-uppercase text-secondary">Cobertura atual</small>
            <span class="detail-stat-value">${escapeHtml(status.label)}</span>
            <span class="detail-stat-copy">${escapeHtml(status.helper)}</span>
          </div>
        </div>
        <div class="col-md-4">
          <div class="detail-stat">
            <small class="text-uppercase text-secondary">Instrumentos vinculados</small>
            <span class="detail-stat-value">${linkedInstruments.length}</span>
            <span class="detail-stat-copy">${activeLinkedInstruments.length} vigente(s) e ${expiredLinkedInstruments.length} vencido(s)</span>
          </div>
        </div>
        <div class="col-md-4">
          <div class="detail-stat">
            <small class="text-uppercase text-secondary">Responsavel e situacao</small>
            <span class="detail-stat-value">${escapeHtml(getCompanyResponsibleLabel(company))}</span>
            <span class="detail-stat-copy">Carteira ${escapeHtml(operational.label.toLowerCase())} para uso interno do setor.</span>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-12">
          <div class="detail-stat">
            <small class="text-uppercase text-secondary">Base territorial</small>
            <span class="detail-stat-value">${escapeHtml(getCompanyBaseLabel(company))}</span>
            <span class="detail-stat-copy">${company.baseCity || company.baseUf ? "Usada para preparar a busca no Mediador." : "Preencha para reduzir buscas abertas."}</span>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-lg-6">
          <div class="detail-stat">
            <small class="text-uppercase text-secondary">Sindicato patronal</small>
            <span class="detail-stat-copy">${escapeHtml(company.employerUnion || "Nao informado")}</span>
            <span class="detail-stat-copy small text-secondary">${company.employerUnionCnpj ? "CNPJ: " + formatCnpj(company.employerUnionCnpj) : "CNPJ nao informado"}</span>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="detail-stat">
            <small class="text-uppercase text-secondary">Sindicato dos empregados</small>
            <span class="detail-stat-copy">${escapeHtml(company.employeeUnion || "Nao informado")}</span>
            <span class="detail-stat-copy small text-secondary">${company.employeeUnionCnpj ? "CNPJ: " + formatCnpj(company.employeeUnionCnpj) : "CNPJ nao informado"}</span>
          </div>
        </div>
      </div>

      <div class="row g-4 g-lg-5">
        <div class="col-lg-6">
          <div class="detail-card p-3 p-lg-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div class="d-flex flex-wrap gap-2 align-items-center">
                <h4 class="fw-bold mb-0">Instrumentos Vinculados</h4>
                <span class="instrument-chip">${linkedInstruments.length} total</span>
                <span class="instrument-chip"><i class="bi bi-check2-circle"></i> ${activeLinkedInstruments.length} vigentes</span>
                <span class="instrument-chip"><i class="bi bi-exclamation-circle"></i> ${expiredLinkedInstruments.length} vencidos</span>
              </div>
              ${expiredLinkedInstruments.length > 0 && activeLinkedInstruments.length > 0 ? `
                <button class="btn btn-light btn-sm" type="button" data-action="clear-expired-links" data-company-id="${company.id}">
                  <i class="bi bi-magic me-1"></i> Limpar vencidos
                </button>
              ` : ""}
            </div>
            <div id="lista-vinculados">
              ${linkedInstruments.length === 0 ? renderEmptyState("Nenhum instrumento vinculado", "Vincule um instrumento para deixar a empresa coberta.", "bi-link-45deg") : linkedInstruments.map((instrument) => renderLinkedInstrument(company.id, instrument)).join("")}
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="detail-card p-3 p-lg-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h4 class="fw-bold mb-0">Instrumentos Disponiveis</h4>
              <div class="d-flex gap-2 flex-wrap justify-content-end">
                <button class="btn btn-light btn-sm" type="button" data-action="open-mediador-modal" data-company-id="${company.id}">
                  <i class="bi bi-cloud-download me-1"></i> Buscar CCT
                </button>
                <button class="btn btn-light btn-sm" type="button" data-action="open-instrument-modal">
                  <i class="bi bi-plus-lg me-1"></i> Novo
                </button>
              </div>
            </div>

            <div class="input-group mb-3">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input
                id="detail-instrument-search"
                type="text"
                class="form-control"
                placeholder="Filtrar por nome..."
                value="${escapeHtml(uiState.detailInstrumentQuery)}"
              >
            </div>

            <div id="lista-disponiveis">
              ${availableInstruments.length === 0 ? renderEmptyState("Nada para vincular", "Nenhum instrumento encontrado para este filtro.", "bi-check2-all") : availableInstruments.map((instrument) => renderAvailableInstrument(company.id, instrument)).join("")}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderUnionRegistrySource(company) {
  if (!company.unionRegistrySourcePath) {
    return "";
  }

  const confidenceMeta = getUnionRegistryConfidenceMeta(company.unionRegistryConfidence);
  const sourceFile = getPathFileName(company.unionRegistrySourcePath);
  const refs = [
    company.unionRegistryRegistrationNumber ? "Registro " + company.unionRegistryRegistrationNumber : "",
    company.unionRegistryRequestNumber ? "Solicitacao " + company.unionRegistryRequestNumber : "",
    company.unionRegistryYear ? "Pasta " + company.unionRegistryYear : "",
  ].filter(Boolean);

  return `
    <div class="row g-3 mb-4">
      <div class="col-12">
        <div class="detail-card detail-card--source p-3 p-lg-4">
          <div class="detail-source__head">
            <div>
              <small class="text-uppercase text-secondary">Origem do cadastro sindical</small>
              <h4 class="fw-bold mb-1">Documentos internos do escritorio</h4>
              <p class="mb-0 text-secondary">Os sindicatos abaixo foram complementados a partir de arquivos encontrados na estrutura da folha.</p>
            </div>
            <span class="instrument-chip chip-${confidenceMeta.tone}">
              <i class="bi ${confidenceMeta.icon}"></i> ${escapeHtml(confidenceMeta.label)}
            </span>
          </div>
          <div class="detail-source__meta">
            <span><i class="bi bi-folder2-open"></i> ${escapeHtml(company.unionRegistryMatchedFolder || "Pasta vinculada")}</span>
            <span><i class="bi bi-file-earmark-text"></i> ${escapeHtml(sourceFile)}</span>
            ${refs.map((item) => `<span><i class="bi bi-bookmark-check"></i> ${escapeHtml(item)}</span>`).join("")}
            ${company.unionRegistryUpdatedAt ? `<span><i class="bi bi-clock-history"></i> Aplicado em ${formatDateTime(company.unionRegistryUpdatedAt)}</span>` : ""}
          </div>
          <div class="detail-source__path">${escapeHtml(company.unionRegistrySourcePath)}</div>
        </div>
      </div>
    </div>
  `;
}

function renderLinkedInstrument(companyId, instrument) {
  const meta = KIND_META[instrument.kind] || KIND_META.OUTRO;
  const active = isInstrumentActive(instrument);

  return `
    <div class="list-group-item linked-instrument-item d-flex justify-content-between align-items-center p-3 mb-2 border rounded shadow-sm">
      <div class="d-flex align-items-center gap-3">
        <i class="bi ${meta.icon} fs-4 text-primary" title="${meta.label}"></i>
        <div>
          <button class="btn btn-link p-0 fw-medium text-decoration-none" type="button" data-action="focus-instrument" data-id="${instrument.id}">
            ${escapeHtml(instrument.name)}
          </button>
          <div class="company-meta">${meta.label} - vigencia ate ${formatDate(instrument.endDate)}</div>
          <div class="d-flex flex-wrap gap-2 mt-2">
            <span class="instrument-chip chip-${active ? "success" : "warning"}"><i class="bi ${active ? "bi-check2-circle" : "bi-clock-history"}"></i> ${active ? "Vigente" : "Vencida"}</span>
            ${instrument.external && instrument.external.registrationNumber ? `<span class="instrument-chip"><i class="bi bi-file-earmark-text"></i> ${escapeHtml(instrument.external.registrationNumber)}</span>` : ""}
          </div>
        </div>
      </div>
      <div class="linked-instrument-actions">
        ${instrument.external && instrument.external.viewUrl ? `<a class="btn btn-light btn-sm" href="${escapeHtml(instrument.external.viewUrl)}" target="_blank" rel="noreferrer">
          <i class="bi bi-box-arrow-up-right me-1"></i> Mediador
        </a>` : ""}
        ${instrument.external && instrument.external.downloadUrl ? `<a class="btn btn-light btn-sm" href="${escapeHtml(instrument.external.downloadUrl)}" target="_blank" rel="noreferrer">
          <i class="bi bi-download me-1"></i> Baixar CCT
        </a>` : ""}
        <button class="btn btn-light btn-sm text-danger" type="button" title="Desvincular Instrumento" data-action="unlink-instrument" data-company-id="${companyId}" data-instrument-id="${instrument.id}">
          <i class="bi bi-dash-circle me-1"></i> Desvincular
        </button>
      </div>
    </div>
  `;
}

function renderAvailableInstrument(companyId, instrument) {
  const meta = KIND_META[instrument.kind] || KIND_META.OUTRO;

  return `
    <div class="list-group-item d-flex justify-content-between align-items-center p-3 mb-2 border rounded shadow-sm item-filtrado">
      <div class="d-flex align-items-center gap-3">
        <i class="bi ${meta.icon} fs-4 text-primary" title="${meta.label}"></i>
        <div>
          <span class="fw-medium d-block">${escapeHtml(instrument.name)}</span>
          <div class="company-meta">${meta.label} - ate ${formatDate(instrument.endDate)}</div>
        </div>
      </div>
      <button class="btn btn-link text-success p-0 fs-4" type="button" title="Vincular Instrumento" data-action="link-instrument" data-company-id="${companyId}" data-instrument-id="${instrument.id}">
        <i class="bi bi-plus-circle-fill"></i>
      </button>
    </div>
  `;
}

function renderInstruments(selectedInstrument) {
  const filteredInstruments = getFilteredInstruments();

  return `
    <div class="page-shell">
      <div class="page-head d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
        <div class="page-head__copy">
          <p class="page-kicker mb-1">Cadastro</p>
          <h1 class="fw-bold mb-1">Instrumentos</h1>
          <p class="mb-0">Controle os instrumentos vigentes, expirados e as empresas impactadas por cada documento.</p>
        </div>
        <div class="page-head__actions d-flex gap-2 flex-wrap">
          <button class="btn btn-light" type="button" data-action="open-mediador-modal">
            <i class="bi bi-cloud-download me-1"></i> Buscar no Mediador
          </button>
          <button class="btn btn-primary" type="button" data-action="open-instrument-modal">
            <i class="bi bi-file-earmark-plus me-1"></i> Novo instrumento
          </button>
        </div>
      </div>

      <div class="content-card p-3 p-lg-4 mb-4">
        <div class="search-bar input-group">
          <span class="input-group-text"><i class="bi bi-search"></i></span>
          <input id="instrument-search" class="form-control" type="text" placeholder="Buscar instrumento..." value="${escapeHtml(uiState.instrumentQuery)}">
        </div>
      </div>

      ${filteredInstruments.length === 0 ? renderEmptyState("Nenhum instrumento encontrado", "Ajuste sua busca ou cadastre um novo instrumento.", "bi-search") : ""}

      <div class="row g-3">
        ${filteredInstruments.map((instrument) => renderInstrumentCard(instrument, selectedInstrument)).join("")}
      </div>
    </div>
  `;
}

function renderInstrumentCard(instrument, selectedInstrument) {
  const meta = KIND_META[instrument.kind] || KIND_META.OUTRO;
  const linkedCompanies = getCompaniesByInstrumentId(instrument.id);
  const active = isInstrumentActive(instrument);
  const isSelected = selectedInstrument && selectedInstrument.id === instrument.id;

  return `
    <div class="col-xl-4 col-md-6">
      <div class="instrument-card h-100 ${isSelected ? "is-selected" : ""}">
        <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
          <div>
            <span class="instrument-chip mb-2"><i class="bi ${meta.icon}"></i> ${meta.label}</span>
            <h5 class="fw-bold mb-1">${escapeHtml(instrument.name)}</h5>
            <p class="instrument-meta mb-0">Vigencia: ${formatDate(instrument.startDate)} ate ${formatDate(instrument.endDate)}</p>
          </div>
          <span class="status-badge ${active ? "bg-success" : "bg-danger"}">
            <i class="bi ${active ? "bi-check2-circle" : "bi-exclamation-circle"}"></i>
            ${active ? "Vigente" : "Expirado"}
          </span>
        </div>

        <p class="mb-3">${escapeHtml(instrument.note || "Sem observacoes adicionais.")}</p>

        <div class="d-flex flex-wrap gap-2 mb-3">
          <span class="instrument-chip"><i class="bi bi-buildings"></i> ${linkedCompanies.length} empresas</span>
          <span class="instrument-chip"><i class="bi bi-clock-history"></i> Atualizado ${formatDateTime(instrument.updatedAt)}</span>
          ${instrument.external && instrument.external.source === "mediador" ? '<span class="instrument-chip"><i class="bi bi-globe2"></i> Mediador</span>' : ""}
        </div>

        <div class="small text-secondary mb-3">
          ${linkedCompanies.length === 0 ? "Nenhuma empresa vinculada." : "Empresas: " + linkedCompanies.map((company) => company.name).join(", ")}
        </div>

        ${instrument.external && instrument.external.requestNumber ? `<div class="small text-secondary mb-3">Registro ${escapeHtml(instrument.external.registrationNumber || "-")} - Solicitacao ${escapeHtml(instrument.external.requestNumber)}</div>` : ""}

        <div class="d-flex gap-2 mt-auto">
          ${instrument.external && instrument.external.viewUrl ? `<a class="btn btn-light" href="${escapeHtml(instrument.external.viewUrl)}" target="_blank" rel="noreferrer">
            <i class="bi bi-box-arrow-up-right me-1"></i> Mediador
          </a>` : ""}
          ${instrument.external && instrument.external.downloadUrl ? `<a class="btn btn-light" href="${escapeHtml(instrument.external.downloadUrl)}" target="_blank" rel="noreferrer">
            <i class="bi bi-download me-1"></i> Baixar
          </a>` : ""}
          <button class="btn btn-light flex-grow-1" type="button" data-action="open-instrument-modal" data-id="${instrument.id}">
            <i class="bi bi-pencil me-1"></i> Editar
          </button>
          <button class="btn btn-light text-danger" type="button" data-action="delete-instrument" data-id="${instrument.id}">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderHistory() {
  const items = getSortedActivity();

  return `
    <div class="page-shell">
      <div class="page-head d-flex justify-content-between align-items-start gap-3 mb-4">
        <div class="page-head__copy">
          <p class="page-kicker mb-1">Auditoria</p>
          <h1 class="fw-bold mb-1">Historico recente</h1>
          <p class="mb-0">Acompanhe tudo o que foi alterado neste MVP local para validar os fluxos antes do backend.</p>
        </div>
        <span class="instrument-chip"><i class="bi bi-clock-history"></i> ${items.length} eventos</span>
      </div>

      <div class="history-card p-3 p-lg-4">
        ${items.length === 0 ? renderEmptyState("Sem movimentacoes", "As acoes realizadas aparecem aqui automaticamente.", "bi-clock-history") : `
          <div class="table-responsive">
            <table class="table table-historico align-middle mb-0">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Descricao</th>
                  <th class="text-end">Quando</th>
                </tr>
              </thead>
              <tbody>
                ${items.map((item) => `
                  <tr>
                    <td>${renderHistoryType(item.type)}</td>
                    <td class="fw-medium">${escapeHtml(item.description)}</td>
                    <td class="text-end">${formatDateTime(item.timestamp)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderHistoryType(type) {
  const labels = {
    vinculo: "Vinculo",
    desvinculo: "Desvinculo",
    edicao: "Edicao",
    cadastro: "Cadastro",
  };

  return `<span class="history-pill type-${type}">${escapeHtml(labels[type] || type)}</span>`;
}

function renderUnions() {
  const employerDirectory = getUnionDirectory("employer");
  const employeeDirectory = getUnionDirectory("employee");
  const companiesWithUnions = appState.companies.filter(
    (company) => company.employerUnion || company.employeeUnion || company.employerUnionCnpj || company.employeeUnionCnpj
  ).length;

  return `
    <div class="page-shell">
      <div class="page-head d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
        <div class="page-head__copy">
          <p class="page-kicker mb-1">Diretorio</p>
          <h1 class="fw-bold mb-1">Sindicatos cadastrados</h1>
          <p class="mb-0">Reaproveite nomes e CNPJs ja usados nas empresas para reforcar a busca exata no Mediador.</p>
        </div>
        <div class="union-summary-group">
          <span class="instrument-chip"><i class="bi bi-building"></i> ${employerDirectory.length} patronais</span>
          <span class="instrument-chip"><i class="bi bi-people"></i> ${employeeDirectory.length} empregados</span>
          <span class="instrument-chip"><i class="bi bi-buildings"></i> ${companiesWithUnions} empresas com sindicatos</span>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-xl-6">
          ${renderUnionDirectoryCard("Sindicato patronal", "Patronais usados nas empresas para cruzar CNPJ e reduzir buscas chutadas.", "bi-building", employerDirectory)}
        </div>
        <div class="col-xl-6">
          ${renderUnionDirectoryCard("Sindicato dos empregados", "Base reutilizavel de sindicatos laborais ja cadastrados no portal.", "bi-people", employeeDirectory)}
        </div>
      </div>
    </div>
  `;
}

function renderUnionDirectoryCard(title, copy, icon, directory) {
  return `
    <div class="detail-card union-directory-card p-3 p-lg-4 h-100">
      <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
        <div>
          <h4 class="fw-bold mb-1"><i class="bi ${icon} text-muted me-2"></i>${title}</h4>
          <p class="mb-0 text-secondary">${copy}</p>
        </div>
        <span class="instrument-chip">${directory.length} itens</span>
      </div>

      ${directory.length === 0 ? renderEmptyState("Nada cadastrado ainda", "Preencha os sindicatos na ficha da empresa para montar este diretorio automaticamente.", icon) : `
        <div class="vstack gap-3">
          ${directory.map(renderUnionDirectoryItem).join("")}
        </div>
      `}
    </div>
  `;
}

function renderUnionDirectoryItem(entry) {
  return `
    <div class="union-directory-item">
      <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-start gap-3 mb-2">
        <div>
          <h5 class="fw-semibold mb-1">${escapeHtml(entry.name)}</h5>
          ${entry.cnpj ? `<div class="small text-secondary">CNPJ: ${formatCnpj(entry.cnpj)}</div>` : ""}
          <div class="small text-secondary">${entry.companies.length} empresa(s) usando este sindicato</div>
        </div>
        <button class="btn btn-light btn-sm" type="button" data-action="filter-company-by-union" data-union-name="${escapeHtml(entry.name)}">
          <i class="bi bi-search me-1"></i> Ver empresas
        </button>
      </div>
      <div class="union-company-list">
        ${entry.companies.map((company) => `
          <a class="union-company-chip" href="#/empresa/${company.id}">
            <i class="bi bi-building"></i> ${escapeHtml(company.name)}
          </a>
        `).join("")}
      </div>
    </div>
  `;
}

function renderCompanyBadge(company) {
  const status = getCompanyStatusMeta(company);
  const toneClass = status.tone === "success"
    ? "bg-success"
    : status.tone === "warning"
      ? "bg-warning"
      : status.tone === "neutral"
        ? "bg-neutral"
        : "bg-danger";

  return `
    <span class="status-badge ${toneClass}">
      <i class="bi ${status.icon}"></i> ${escapeHtml(status.label)}
    </span>
  `;
}

function renderEmptyState(title, copy, icon) {
  return `
    <div class="empty-state">
      <i class="bi ${icon}"></i>
      <h5 class="fw-bold mb-2">${escapeHtml(title)}</h5>
      <p class="mb-0">${escapeHtml(copy)}</p>
    </div>
  `;
}

function getRoute() {
  const cleaned = (location.hash || "#/").replace(/^#/, "");
  const parts = cleaned.split("/").filter(Boolean);

  if (parts.length === 0) {
    return { name: "dashboard" };
  }

  if (parts[0] === "empresa" && parts[1]) {
    return { name: "company", id: Number(parts[1]) };
  }

  if (parts[0] === "instrumentos" && parts[1]) {
    return { name: "instrument", id: Number(parts[1]) };
  }

  if (parts[0] === "instrumentos") {
    return { name: "instruments" };
  }

  if (parts[0] === "pendencias") {
    return {
      name: "pending",
      responsible: parts[1] ? decodeURIComponent(parts[1]) : "",
    };
  }

  if (parts[0] === "sindicatos") {
    return { name: "unions" };
  }

  if (parts[0] === "historico") {
    return { name: "history" };
  }

  return { name: "dashboard" };
}

function getRouteKey(route) {
  if (!route || !route.name) {
    return "dashboard";
  }

  if (route.id) {
    return route.name + ":" + route.id;
  }

  if (route.responsible) {
    return route.name + ":" + route.responsible;
  }

  return route.name;
}

function getDashboardStats() {
  const activeInstruments = appState.instruments.filter(isInstrumentActive).length;
  const expiredInstruments = appState.instruments.filter((instrument) => !isInstrumentActive(instrument)).length;
  const activeLinks = appState.companies.reduce((total, company) => {
    return total + getCompanyInstruments(company.id).filter(isInstrumentActive).length;
  }, 0);
  const divergentCompanies = appState.companies.filter(companyHasDivergence).length;
  const activeCompanies = appState.companies.filter(isCompanyOperationallyActive).length;
  const inactiveCompanies = appState.companies.length - activeCompanies;
  const responsibleCount = getResponsibleDirectory().length;
  const threshold = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const newDocuments = appState.instruments.filter((instrument) => new Date(instrument.createdAt).getTime() >= threshold).length;

  return {
    activeInstruments,
    expiredInstruments,
    activeLinks,
    divergentCompanies,
    activeCompanies,
    inactiveCompanies,
    responsibleCount,
    newDocuments,
  };
}

function getFilteredCompanies() {
  const query = uiState.companyQuery.trim().toLowerCase();
  const digitQuery = digitsOnly(query);
  const responsibleFilter = uiState.responsibleFilter.trim().toLowerCase();
  const activeFilter = uiState.activeFilter || "all";

  return appState.companies
    .slice()
    .sort((left, right) => left.name.localeCompare(right.name))
    .filter((company) => {
      if (responsibleFilter) {
        const responsibleText = getCompanyResponsibleTokens(company).join(" ").toLowerCase();
        if (!responsibleText.includes(responsibleFilter)) {
          return false;
        }
      }

      if (activeFilter === "active" && !isCompanyOperationallyActive(company)) {
        return false;
      }

      if (activeFilter === "inactive" && isCompanyOperationallyActive(company)) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        company.name.toLowerCase().includes(query) ||
        getCompanyResponsibleLabel(company).toLowerCase().includes(query) ||
        String(company.baseCity || "").toLowerCase().includes(query) ||
        String(company.baseUf || "").toLowerCase().includes(query) ||
        (company.employerUnion || "").toLowerCase().includes(query) ||
        (company.employeeUnion || "").toLowerCase().includes(query) ||
        formatCnpj(company.employerUnionCnpj || "").toLowerCase().includes(query) ||
        formatCnpj(company.employeeUnionCnpj || "").toLowerCase().includes(query) ||
        formatCompanyDocument(getCompanyDocumentValue(company), getCompanyDocumentType(company)).toLowerCase().includes(query) ||
        (digitQuery
          ? (
            getCompanyDocumentValue(company).includes(digitQuery) ||
            String(company.employerUnionCnpj || "").includes(digitQuery) ||
            String(company.employeeUnionCnpj || "").includes(digitQuery)
          )
          : false)
      );
    });
}

function getFilteredInstruments() {
  const query = uiState.instrumentQuery.trim().toLowerCase();

  return appState.instruments
    .slice()
    .sort((left, right) => left.name.localeCompare(right.name))
    .filter((instrument) => {
      if (!query) {
        return true;
      }

      const meta = KIND_META[instrument.kind] || KIND_META.OUTRO;
      return instrument.name.toLowerCase().includes(query) || meta.label.toLowerCase().includes(query);
    });
}

function getAvailableInstruments(companyId, query) {
  const company = getCompanyById(companyId);
  const normalizedQuery = query.trim().toLowerCase();

  return appState.instruments
    .slice()
    .sort((left, right) => left.name.localeCompare(right.name))
    .filter((instrument) => !company.instrumentIds.includes(instrument.id))
    .filter((instrument) => {
      if (!normalizedQuery) {
        return true;
      }

      return instrument.name.toLowerCase().includes(normalizedQuery);
    });
}

function getCompanyById(id) {
  return appState.companies.find((company) => company.id === id);
}

function getInstrumentById(id) {
  return appState.instruments.find((instrument) => instrument.id === id);
}

function getCompanyInstruments(companyId) {
  const company = getCompanyById(companyId);
  if (!company) {
    return [];
  }

  return company.instrumentIds
    .map((instrumentId) => getInstrumentById(instrumentId))
    .filter(Boolean)
    .sort((left, right) => left.name.localeCompare(right.name));
}

function getCompaniesByInstrumentId(instrumentId) {
  return appState.companies.filter((company) => company.instrumentIds.includes(instrumentId));
}

function getUnionDirectory(kind) {
  const nameField = kind === "employer" ? "employerUnion" : "employeeUnion";
  const cnpjField = kind === "employer" ? "employerUnionCnpj" : "employeeUnionCnpj";
  const registry = new Map();

  appState.companies.forEach((company) => {
    const rawName = String(company[nameField] || "").trim();
    const rawCnpj = digitsOnly(company[cnpjField] || "").slice(0, 14);
    if (!rawName && !rawCnpj) {
      return;
    }

    const displayName = rawName || "Sindicato sem nome";
    const key = rawCnpj || normalizeComparisonText(rawName) || displayName.toUpperCase();
    const entry = registry.get(key);
    if (entry) {
      entry.companies.push({ id: company.id, name: company.name });
      if (!entry.cnpj && rawCnpj) {
        entry.cnpj = rawCnpj;
      }
      if (entry.name === "Sindicato sem nome" && rawName) {
        entry.name = rawName;
      }
      return;
    }

    registry.set(key, {
      name: displayName,
      cnpj: rawCnpj,
      companies: [{ id: company.id, name: company.name }],
    });
  });

  return Array.from(registry.values())
    .map((entry) => ({
      ...entry,
      companies: entry.companies.slice().sort((left, right) => left.name.localeCompare(right.name)),
    }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

function updateUnionDatalists() {
  if (!dom.employerUnionList || !dom.employeeUnionList) {
    return;
  }

  dom.employerUnionList.innerHTML = getUnionDirectory("employer")
    .filter((entry) => entry.name && entry.name !== "Sindicato sem nome")
    .map((entry) => `<option value="${escapeHtml(entry.name)}"></option>`)
    .join("");

  dom.employeeUnionList.innerHTML = getUnionDirectory("employee")
    .filter((entry) => entry.name && entry.name !== "Sindicato sem nome")
    .map((entry) => `<option value="${escapeHtml(entry.name)}"></option>`)
    .join("");
}

function companyHasDivergence(company) {
  if (!isCompanyOperationallyActive(company)) {
    return false;
  }

  const linked = getCompanyInstruments(company.id);

  if (linked.length === 0) {
    return true;
  }

  return !linked.some(isInstrumentActive);
}

function isInstrumentActive(instrument) {
  const today = new Date();
  const end = new Date(instrument.endDate + "T23:59:59");
  return end >= today;
}

function getInstrumentByMediadorRequest(requestNumber) {
  return appState.instruments.find((instrument) => instrument.external && instrument.external.requestNumber === requestNumber);
}

function openMediadorModal(companyId = 0) {
  mediadorState.companyId = companyId;
  mediadorState.results = [];
  mediadorState.loading = false;
  mediadorState.error = "";
  mediadorState.message = "";
  mediadorState.lastQuery = null;

  const form = dom.mediadorForm;
  form.reset();

  const companyIdField = document.querySelector("#mediador-form-company-id");
  const documentTypeField = document.querySelector("#mediador-form-document-type");
  const cnpjField = document.querySelector("#mediador-form-cnpj");
  const nameField = document.querySelector("#mediador-form-name");
  const cityField = document.querySelector("#mediador-form-city");
  const ufField = document.querySelector("#mediador-form-uf");
  const typeField = document.querySelector("#mediador-form-type");
  const vigenciaField = document.querySelector("#mediador-form-vigencia");

  companyIdField.value = companyId ? String(companyId) : "";
  documentTypeField.value = "CNPJ";
  vigenciaField.value = "1";
  typeField.value = "convencao";
  ufField.value = "";
  cityField.value = "";

  if (companyId) {
    const company = getCompanyById(companyId);
    if (company) {
      const companyDocumentType = getCompanyDocumentType(company);
      const shouldSuggestLocalTerm = companyDocumentType === "CNPJ";
      const suggestedLocalTerm = shouldSuggestLocalTerm ? suggestMediatorLocalTerm(company.name) : "";
      const preferredCityTerm = String(company.baseCity || suggestedLocalTerm || "").trim();
      const preferredUf = String(company.baseUf || "RS").trim().toUpperCase();
      documentTypeField.value = getCompanyDocumentType(company);
      cnpjField.value = formatCompanyDocument(getCompanyDocumentValue(company), companyDocumentType);
      nameField.value = company.name;
      cityField.value = preferredCityTerm;
      ufField.value = preferredUf;
      if ((companyDocumentType === "CPF" || companyDocumentType === "CEI") && !(company.employerUnionCnpj || company.employeeUnionCnpj)) {
        dom.mediadorContext.textContent =
          "Busca preparada para " +
          company.name +
          ". Como o documento principal nao identifica sozinho a CCT no Mediador, use razao social, municipio e UF para evitar consulta vazia.";
      } else if (company.employerUnionCnpj || company.employeeUnionCnpj) {
        dom.mediadorContext.textContent =
          "Busca preparada para " +
          company.name +
          ". Para CCT, o portal vai cruzar os CNPJs sindicais cadastrados antes de recorrer ao ranqueamento por nome.";
      } else if (company.employerUnion || company.employeeUnion) {
        dom.mediadorContext.textContent =
          "Busca preparada para " +
          company.name +
          ". Sem CNPJs sindicais, o sistema ainda usa os nomes dos sindicatos para priorizar os resultados mais provaveis.";
      } else {
        dom.mediadorContext.textContent = preferredCityTerm
          ? "Busca preparada para " + company.name + ". Usei o termo local " + preferredCityTerm + " porque o Mediador costuma responder melhor por municipio ou regiao do que por documento exato."
          : "Busca preparada para " + company.name + ". Ao importar, o instrumento sera vinculado automaticamente a esta empresa.";
      }
    } else {
      dom.mediadorContext.textContent = "Pesquise no Mediador por documento, razao social, Municipio / termo local ou UF e importe o instrumento desejado.";
    }
  } else {
    dom.mediadorContext.textContent = "Pesquise no Mediador por documento, razao social, Municipio / termo local ou UF e importe o instrumento desejado.";
  }

  syncDocumentInput("#mediador-form-cnpj", documentTypeField.value || "CNPJ");
  renderMediadorResults();
  bootstrap.Modal.getOrCreateInstance(dom.mediadorModal).show();
}

function renderMediadorResults() {
  const isDirectFile = window.location.protocol === "file:";

  dom.mediadorSubmit.disabled = mediadorState.loading;
  dom.mediadorSubmit.innerHTML = mediadorState.loading
    ? '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Consultando...'
    : '<i class="bi bi-search me-1"></i> Buscar no Mediador';

  if (isDirectFile) {
    dom.mediadorFeedback.innerHTML = 'Busca ao Mediador requer o servidor local. Abra <code>start-portal-cct.cmd</code> e use <code>http://localhost:8085/</code>.';
  } else if (mediadorState.error) {
    dom.mediadorFeedback.textContent = mediadorState.error;
  } else if (mediadorState.message) {
    dom.mediadorFeedback.textContent = mediadorState.message;
  } else {
    dom.mediadorFeedback.textContent = "Priorize Municipio / termo local + UF. Documento exato pode nao retornar no Mediador.";
  }

  if (mediadorState.loading) {
    dom.mediadorResults.innerHTML = `
      <div class="mediador-empty">
        <div class="spinner-border text-primary mb-3" role="status" aria-hidden="true"></div>
        <div class="fw-medium">Consultando o Mediador...</div>
      </div>
    `;
    return;
  }

  if (mediadorState.error) {
    dom.mediadorResults.innerHTML = `
      <div class="mediador-empty">
        <i class="bi bi-exclamation-triangle fs-2 d-block mb-2 text-danger"></i>
        <div class="fw-medium">${escapeHtml(mediadorState.error)}</div>
      </div>
    `;
    return;
  }

  if (!mediadorState.results.length) {
    dom.mediadorResults.innerHTML = `
      <div class="mediador-empty">
        <i class="bi bi-search fs-2 d-block mb-2 text-secondary"></i>
        <div class="fw-medium">${mediadorState.lastQuery ? "Nenhum resultado retornado para estes filtros. Tente Municipio / termo local + UF." : "Nenhuma consulta executada ainda."}</div>
      </div>
    `;
    return;
  }

  dom.mediadorResults.innerHTML = mediadorState.results
    .map((result, index) => renderRankedMediadorResult(result, index))
    .join("");
}

function renderMediadorResult(result, index) {
  const existingInstrument = getInstrumentByMediadorRequest(result.requestNumber);
  const linkedCompany = mediadorState.companyId ? getCompanyById(mediadorState.companyId) : null;
  const alreadyLinked = linkedCompany && existingInstrument ? linkedCompany.instrumentIds.includes(existingInstrument.id) : false;
  const importLabel = existingInstrument
    ? (alreadyLinked ? "Ja importado e vinculado" : "Vincular existente")
    : (linkedCompany ? "Importar e vincular" : "Importar instrumento");
  const statusClass = result.status === "expired" ? "bg-danger" : "bg-success";
  const statusLabel = result.status === "expired" ? "Expirado" : "Vigente";

  return `
    <div class="mediador-result">
      <div class="mediador-result-header">
        <div>
          <span class="instrument-chip mb-2"><i class="bi bi-globe2"></i> Mediador</span>
          <h5 class="fw-bold mb-1">${escapeHtml(result.suggestedName || result.requestNumber)}</h5>
          <div class="small text-secondary">Registro ${escapeHtml(result.registrationNumber || "-")} - Solicitacao ${escapeHtml(result.requestNumber)}</div>
        </div>
        <span class="status-badge ${statusClass}">
          <i class="bi ${result.status === "expired" ? "bi-exclamation-circle" : "bi-check2-circle"}"></i>
          ${statusLabel}
        </span>
      </div>

      <div class="mediador-meta">
        <span class="instrument-chip"><i class="bi bi-file-earmark-text"></i> ${escapeHtml(result.typeLabel || "Instrumento")}</span>
        <span class="instrument-chip"><i class="bi bi-calendar-range"></i> ${escapeHtml(result.startDateLabel)} ate ${escapeHtml(result.endDateLabel)}</span>
      </div>

      <ul class="mediador-party-list mb-3">
        ${(result.parties || []).map((party) => `<li>${escapeHtml(party)}</li>`).join("")}
      </ul>

      <div class="d-flex gap-2 flex-wrap">
        <button class="btn btn-primary" type="button" data-action="import-mediador-result" data-index="${index}" ${alreadyLinked ? "disabled" : ""}>
          <i class="bi bi-download me-1"></i> ${importLabel}
        </button>
        <a class="btn btn-light" href="${escapeHtml(result.viewUrl)}" target="_blank" rel="noreferrer">
          <i class="bi bi-box-arrow-up-right me-1"></i> Ver no Mediador
        </a>
        <a class="btn btn-light" href="${escapeHtml(result.downloadUrl)}" target="_blank" rel="noreferrer">
          <i class="bi bi-filetype-doc me-1"></i> Download
        </a>
      </div>
    </div>
  `;
}

function renderRankedMediadorResult(result, index) {
  const existingInstrument = getInstrumentByMediadorRequest(result.requestNumber);
  const linkedCompany = mediadorState.companyId ? getCompanyById(mediadorState.companyId) : null;
  const alreadyLinked = linkedCompany && existingInstrument ? linkedCompany.instrumentIds.includes(existingInstrument.id) : false;
  const expiredLinkedInstruments = linkedCompany ? getExpiredLinkedInstruments(linkedCompany.id) : [];
  const matchMeta = result.matchMeta || buildMediatorEmptyMatchMeta();
  const importLabel = existingInstrument
    ? (alreadyLinked ? "Ja importado e vinculado" : "Vincular existente")
    : (linkedCompany ? "Importar e vincular" : "Importar instrumento");
  const replaceLabel = existingInstrument && alreadyLinked ? "Manter esta e limpar vencidas" : "Importar e limpar vencidas";
  const statusClass = result.status === "expired" ? "bg-danger" : "bg-success";
  const statusLabel = result.status === "expired" ? "Expirado" : "Vigente";
  const matchChips = [];
  const canReplaceExpired = Boolean(linkedCompany && result.status === "active" && expiredLinkedInstruments.length > 0);

  if (matchMeta.isSuggested) {
    matchChips.push('<span class="match-chip match-chip-suggested"><i class="bi bi-check2-circle"></i> Recomendado</span>');
  } else if (matchMeta.hasAmbiguousTop) {
    matchChips.push('<span class="match-chip match-chip-review"><i class="bi bi-exclamation-diamond"></i> Mesma confianca</span>');
  }
  if (matchMeta.confidence && matchMeta.confidence.label) {
    const confidenceTone = ["high", "medium", "low"].includes(matchMeta.confidence.tone) ? matchMeta.confidence.tone : "low";
    matchChips.push(`<span class="match-chip match-chip-confidence-${confidenceTone}"><i class="bi ${escapeHtml(matchMeta.confidence.icon)}"></i> ${escapeHtml(matchMeta.confidence.label)}</span>`);
  }
  if (matchMeta.exactParticipantMatches === 2) {
    matchChips.push('<span class="match-chip match-chip-both"><i class="bi bi-stars"></i> Confere com os 2 CNPJs sindicais</span>');
  } else if (matchMeta.isStrong) {
    matchChips.push('<span class="match-chip match-chip-both"><i class="bi bi-stars"></i> Bate com patronal e empregados</span>');
  } else {
    if (matchMeta.employer.level > 0) {
      matchChips.push(`<span class="match-chip match-chip-employer"><i class="bi bi-building"></i> ${matchMeta.employer.level >= 4 ? "Confere com CNPJ patronal" : "Bate com patronal"}</span>`);
    }
    if (matchMeta.employee.level > 0) {
      matchChips.push(`<span class="match-chip match-chip-employee"><i class="bi bi-people"></i> ${matchMeta.employee.level >= 4 ? "Confere com CNPJ laboral" : "Bate com empregados"}</span>`);
    }
  }

  return `
    <div class="mediador-result ${matchMeta.totalMatches ? "is-priority" : ""} ${matchMeta.isStrong ? "is-strong-match" : ""}">
      <div class="mediador-result-header">
        <div>
          <div class="d-flex flex-wrap gap-2 mb-2">
            <span class="instrument-chip mb-0"><i class="bi bi-globe2"></i> Mediador</span>
            ${matchChips.join("")}
          </div>
          <h5 class="fw-bold mb-1">${escapeHtml(result.suggestedName || result.requestNumber)}</h5>
          <div class="small text-secondary">Registro ${escapeHtml(result.registrationNumber || "-")} - Solicitacao ${escapeHtml(result.requestNumber)}</div>
        </div>
        <span class="status-badge ${statusClass}">
          <i class="bi ${result.status === "expired" ? "bi-exclamation-circle" : "bi-check2-circle"}"></i>
          ${statusLabel}
        </span>
      </div>

      <div class="mediador-meta">
        <span class="instrument-chip"><i class="bi bi-file-earmark-text"></i> ${escapeHtml(result.typeLabel || "Instrumento")}</span>
        <span class="instrument-chip"><i class="bi bi-calendar-range"></i> ${escapeHtml(result.startDateLabel)} ate ${escapeHtml(result.endDateLabel)}</span>
      </div>

      <ul class="mediador-party-list mb-3">
        ${(result.parties || []).map((party) => `<li>${escapeHtml(party)}</li>`).join("")}
      </ul>

      ${matchMeta.totalMatches ? `
        <div class="mediador-match-summary mb-3">
          ${matchMeta.employer.level > 0 ? `<div><strong>Patronal cadastrado:</strong> ${escapeHtml(linkedCompany ? linkedCompany.employerUnion || "Sem nome" : "")}${linkedCompany && linkedCompany.employerUnionCnpj ? ` (${escapeHtml(formatCnpj(linkedCompany.employerUnionCnpj))})` : ""}</div>` : ""}
          ${matchMeta.employee.level > 0 ? `<div><strong>Empregados cadastrado:</strong> ${escapeHtml(linkedCompany ? linkedCompany.employeeUnion || "Sem nome" : "")}${linkedCompany && linkedCompany.employeeUnionCnpj ? ` (${escapeHtml(formatCnpj(linkedCompany.employeeUnionCnpj))})` : ""}</div>` : ""}
          ${matchMeta.confidence && matchMeta.confidence.reasons && matchMeta.confidence.reasons.length ? `
            <div class="mediador-confidence-reasons">
              ${matchMeta.confidence.reasons.map((reason) => `<span><i class="bi bi-dot"></i>${escapeHtml(reason)}</span>`).join("")}
            </div>
          ` : ""}
        </div>
      ` : ""}

      <div class="d-flex gap-2 flex-wrap">
        <button class="btn btn-primary" type="button" data-action="import-mediador-result" data-index="${index}" ${alreadyLinked ? "disabled" : ""}>
          <i class="bi bi-download me-1"></i> ${importLabel}
        </button>
        ${canReplaceExpired ? `
          <button class="btn btn-light" type="button" data-action="replace-expired-with-mediador-result" data-index="${index}">
            <i class="bi bi-magic me-1"></i> ${replaceLabel}
          </button>
        ` : ""}
        <a class="btn btn-light" href="${escapeHtml(result.viewUrl)}" target="_blank" rel="noreferrer">
          <i class="bi bi-box-arrow-up-right me-1"></i> Ver no Mediador
        </a>
        <a class="btn btn-light" href="${escapeHtml(result.downloadUrl)}" target="_blank" rel="noreferrer">
          <i class="bi bi-filetype-doc me-1"></i> Download
        </a>
      </div>
    </div>
  `;
}

function openCompanyModal(companyId = 0) {
  const form = dom.companyForm;
  form.reset();

  const idField = document.querySelector("#company-form-id");
  const nameField = document.querySelector("#company-form-name");
  const documentTypeField = document.querySelector("#company-form-document-type");
  const cnpjField = document.querySelector("#company-form-cnpj");
  const noteField = document.querySelector("#company-form-note");
  const responsibleField = document.querySelector("#company-form-responsible");
  const activeStatusField = document.querySelector("#company-form-active-status");
  const baseCityField = document.querySelector("#company-form-base-city");
  const baseUfField = document.querySelector("#company-form-base-uf");
  const employerUnionField = document.querySelector("#company-form-employer-union");
  const employerUnionCnpjField = document.querySelector("#company-form-employer-union-cnpj");
  const employeeUnionField = document.querySelector("#company-form-employee-union");
  const employeeUnionCnpjField = document.querySelector("#company-form-employee-union-cnpj");

  if (companyId) {
    const company = getCompanyById(companyId);
    dom.companyModalTitle.textContent = "Editar empresa";
    idField.value = company.id;
    nameField.value = company.name;
    documentTypeField.value = getCompanyDocumentType(company);
    cnpjField.value = formatCompanyDocument(getCompanyDocumentValue(company), getCompanyDocumentType(company));
    noteField.value = company.note || "";
    responsibleField.value = company.responsible || "";
    activeStatusField.value = isCompanyOperationallyActive(company) ? "active" : "inactive";
    baseCityField.value = company.baseCity || "";
    baseUfField.value = (company.baseUf || "").toUpperCase();
    employerUnionField.value = company.employerUnion || "";
    employerUnionCnpjField.value = formatCnpj(company.employerUnionCnpj || "");
    employeeUnionField.value = company.employeeUnion || "";
    employeeUnionCnpjField.value = formatCnpj(company.employeeUnionCnpj || "");
  } else {
    dom.companyModalTitle.textContent = "Nova empresa";
    idField.value = "";
    documentTypeField.value = "CNPJ";
    cnpjField.value = "";
    responsibleField.value = "";
    activeStatusField.value = "active";
    baseCityField.value = "";
    baseUfField.value = "";
    employerUnionField.value = "";
    employerUnionCnpjField.value = "";
    employeeUnionField.value = "";
    employeeUnionCnpjField.value = "";
  }

  syncDocumentInput("#company-form-cnpj", documentTypeField.value || "CNPJ");
  bootstrap.Modal.getOrCreateInstance(dom.companyModal).show();
}

function openInstrumentModal(instrumentId = 0) {
  const form = dom.instrumentForm;
  form.reset();

  const idField = document.querySelector("#instrument-form-id");
  const nameField = document.querySelector("#instrument-form-name");
  const kindField = document.querySelector("#instrument-form-kind");
  const startField = document.querySelector("#instrument-form-start");
  const endField = document.querySelector("#instrument-form-end");
  const noteField = document.querySelector("#instrument-form-note");

  if (instrumentId) {
    const instrument = getInstrumentById(instrumentId);
    dom.instrumentModalTitle.textContent = "Editar instrumento";
    idField.value = instrument.id;
    nameField.value = instrument.name;
    kindField.value = instrument.kind;
    startField.value = instrument.startDate;
    endField.value = instrument.endDate;
    noteField.value = instrument.note || "";
  } else {
    dom.instrumentModalTitle.textContent = "Novo instrumento";
    idField.value = "";
    const today = new Date().toISOString().slice(0, 10);
    startField.value = today;
    endField.value = today;
  }

  bootstrap.Modal.getOrCreateInstance(dom.instrumentModal).show();
}

function importMediatorResult(index, options = {}) {
  const result = mediadorState.results[index];
  if (!result) {
    return;
  }

  const now = new Date().toISOString();
  const linkedCompany = mediadorState.companyId ? getCompanyById(mediadorState.companyId) : null;
  const replaceExpiredLinks = Boolean(options.replaceExpiredLinks);
  let instrument = getInstrumentByMediadorRequest(result.requestNumber);

  if (!instrument) {
    instrument = {
      id: nextId(appState.instruments),
      name: result.suggestedName || ("CCT " + result.requestNumber),
      kind: result.kind || "CCT",
      startDate: result.startDate || new Date().toISOString().slice(0, 10),
      endDate: result.endDate || new Date().toISOString().slice(0, 10),
      note: buildMediatorNote(result),
      external: {
        source: "mediador",
        requestNumber: result.requestNumber,
        registrationNumber: result.registrationNumber,
        typeLabel: result.typeLabel,
        viewUrl: result.viewUrl,
        downloadUrl: result.downloadUrl,
        companyDocument: result.companyDocument,
        parties: result.parties || [],
      },
      createdAt: now,
      updatedAt: now,
    };

    appState.instruments.push(instrument);
    logActivity("cadastro", "Instrumento " + instrument.name + " importado do Mediador.");
  } else {
    instrument.name = result.suggestedName || instrument.name;
    instrument.kind = result.kind || instrument.kind;
    instrument.startDate = result.startDate || instrument.startDate;
    instrument.endDate = result.endDate || instrument.endDate;
    instrument.note = buildMediatorNote(result);
    instrument.external = {
      source: "mediador",
      requestNumber: result.requestNumber,
      registrationNumber: result.registrationNumber,
      typeLabel: result.typeLabel,
      viewUrl: result.viewUrl,
      downloadUrl: result.downloadUrl,
      companyDocument: result.companyDocument,
      parties: result.parties || [],
    };
    instrument.updatedAt = now;
    logActivity("edicao", "Instrumento " + instrument.name + " atualizado a partir do Mediador.");
  }

  if (linkedCompany && !linkedCompany.instrumentIds.includes(instrument.id)) {
    linkedCompany.instrumentIds.push(instrument.id);
    linkedCompany.updatedAt = now;
    logActivity("vinculo", instrument.name + " vinculado a " + linkedCompany.name + " a partir do Mediador.");
  }

  if (replaceExpiredLinks && linkedCompany) {
    const removed = removeExpiredInstrumentLinks(linkedCompany.id, instrument.id);
    if (removed.length) {
      logActivity(
        "desvinculo",
        (removed.length === 1
          ? removed[0].name + " removido de "
          : removed.length + " instrumentos vencidos removidos de ")
          + linkedCompany.name + " apos priorizar " + instrument.name + "."
      );
    }
  }

  saveState();
  renderMediadorResults();
  bootstrap.Modal.getOrCreateInstance(dom.mediadorModal).hide();

  if (!linkedCompany) {
    location.hash = "#/instrumentos/" + instrument.id;
  }

  renderApp();
}

function deleteCompany(companyId) {
  const company = getCompanyById(companyId);
  if (!company) {
    return;
  }

  const confirmed = window.confirm("Tem certeza que deseja deletar esta empresa?");
  if (!confirmed) {
    return;
  }

  appState.companies = appState.companies.filter((item) => item.id !== companyId);
  logActivity("edicao", "Empresa " + company.name + " removida.");
  saveState();

  if (location.hash === "#/empresa/" + companyId) {
    location.hash = "#/";
  }

  renderApp();
}

function deleteInstrument(instrumentId) {
  const instrument = getInstrumentById(instrumentId);
  if (!instrument) {
    return;
  }

  const affectedCompanies = getCompaniesByInstrumentId(instrumentId);
  const confirmed = window.confirm(
    "Excluir o instrumento " + instrument.name + "?" +
    (affectedCompanies.length ? "\nIsso tambem vai remover os vinculos com " + affectedCompanies.length + " empresa(s)." : "")
  );

  if (!confirmed) {
    return;
  }

  appState.companies.forEach((company) => {
    company.instrumentIds = company.instrumentIds.filter((id) => id !== instrumentId);
    company.updatedAt = new Date().toISOString();
  });
  appState.instruments = appState.instruments.filter((item) => item.id !== instrumentId);
  logActivity("edicao", "Instrumento " + instrument.name + " removido.");
  saveState();

  if (location.hash === "#/instrumentos/" + instrumentId) {
    location.hash = "#/instrumentos";
  }

  renderApp();
}

function linkInstrument(companyId, instrumentId) {
  const company = getCompanyById(companyId);
  const instrument = getInstrumentById(instrumentId);

  if (!company || !instrument || company.instrumentIds.includes(instrumentId)) {
    return;
  }

  company.instrumentIds.push(instrumentId);
  company.updatedAt = new Date().toISOString();
  logActivity("vinculo", instrument.name + " vinculado a " + company.name + ".");
  saveState();
  renderApp();
}

function unlinkInstrument(companyId, instrumentId) {
  const company = getCompanyById(companyId);
  const instrument = getInstrumentById(instrumentId);

  if (!company || !instrument) {
    return;
  }

  company.instrumentIds = company.instrumentIds.filter((id) => id !== instrumentId);
  company.updatedAt = new Date().toISOString();
  logActivity("desvinculo", instrument.name + " desvinculado de " + company.name + ".");
  saveState();
  renderApp();
}

function getExpiredLinkedInstruments(companyId, preserveInstrumentId = 0) {
  return getCompanyInstruments(companyId)
    .filter((instrument) => !isInstrumentActive(instrument))
    .filter((instrument) => instrument.id !== preserveInstrumentId);
}

function removeExpiredInstrumentLinks(companyId, preserveInstrumentId = 0) {
  const company = getCompanyById(companyId);
  if (!company) {
    return [];
  }

  const expired = getExpiredLinkedInstruments(companyId, preserveInstrumentId);
  if (!expired.length) {
    return [];
  }

  const expiredIds = new Set(expired.map((instrument) => instrument.id));
  company.instrumentIds = company.instrumentIds.filter((id) => !expiredIds.has(id));
  company.updatedAt = new Date().toISOString();
  return expired;
}

function clearExpiredLinks(companyId, options = {}) {
  const company = getCompanyById(companyId);
  if (!company) {
    return;
  }

  const expired = getExpiredLinkedInstruments(companyId);
  if (!expired.length) {
    alert("Nao ha instrumentos vencidos para limpar nesta empresa.");
    return;
  }

  if (options.confirmFirst) {
    const confirmed = window.confirm(
      "Remover " + expired.length + " instrumento(s) vencido(s) de " + company.name + "?"
    );
    if (!confirmed) {
      return;
    }
  }

  removeExpiredInstrumentLinks(companyId);
  logActivity(
    "desvinculo",
    (expired.length === 1
      ? expired[0].name + " removido de "
      : expired.length + " instrumentos vencidos removidos de ")
      + company.name + "."
  );
  saveState();
  renderApp();
}

function logActivity(type, description) {
  appState.activity.push({
    id: nextId(appState.activity),
    type,
    description,
    timestamp: new Date().toISOString(),
  });
}

function getSortedActivity() {
  return appState.activity.slice().sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp));
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

function updateEnvironmentLabel() {
  if (!dom.environmentLabel) {
    return;
  }

  if (window.location.protocol === "file:") {
    dom.environmentLabel.textContent = "MVP arquivo";
    return;
  }

  if (!authState.authenticated) {
    dom.environmentLabel.textContent = "Acesso protegido";
    return;
  }

  if (sharedStateEnabled) {
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      dom.environmentLabel.textContent = "MVP compartilhado";
      return;
    }

    dom.environmentLabel.textContent = "Web compartilhado";
    return;
  }

  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    dom.environmentLabel.textContent = "MVP local";
    return;
  }

  dom.environmentLabel.textContent = "MVP web";
}

function decorateMediadorResults(results, company) {
  const hasUnionCriteria = Boolean(
    company &&
      (company.employerUnion ||
        company.employeeUnion ||
        company.employerUnionCnpj ||
        company.employeeUnionCnpj)
  );

  const decorated = results.map((result, index) => ({
    ...result,
    matchMeta: hasUnionCriteria ? buildMediatorMatchMeta(result, company) : buildMediatorEmptyMatchMeta(),
    originalIndex: index,
  }));

  if (!hasUnionCriteria) {
    return decorated;
  }

  const ranked = decorated.sort((left, right) => {
    const layerDiff = left.matchMeta.rankLayer - right.matchMeta.rankLayer;
    if (layerDiff !== 0) {
      return layerDiff;
    }

    if (left.status !== right.status) {
      return left.status === "active" ? -1 : 1;
    }

    const endDateDiff = compareIsoDateDesc(left.endDate, right.endDate);
    if (endDateDiff !== 0) {
      return endDateDiff;
    }

    const startDateDiff = compareIsoDateDesc(left.startDate, right.startDate);
    if (startDateDiff !== 0) {
      return startDateDiff;
    }

    const scoreDiff = right.matchMeta.score - left.matchMeta.score;
    if (scoreDiff !== 0) {
      return scoreDiff;
    }

    return left.originalIndex - right.originalIndex;
  });

  const topScore = ranked[0] ? ranked[0].matchMeta.score : 0;
  const topRankLayer = ranked[0] ? ranked[0].matchMeta.rankLayer : 99;
  const topStatus = ranked[0] ? ranked[0].status : "";
  const topExactMatches = ranked[0] ? ranked[0].matchMeta.exactParticipantMatches : 0;
  const topStartDate = ranked[0] ? String(ranked[0].startDate || "") : "";
  const topEndDate = ranked[0] ? String(ranked[0].endDate || "") : "";
  const exactParticipantResultCount = ranked.filter((result) => result.matchMeta.exactParticipantMatches === 2).length;
  const tiedTopResults = ranked.filter((result) => (
    result.matchMeta.rankLayer === topRankLayer &&
    result.status === topStatus &&
    result.matchMeta.score === topScore &&
    result.matchMeta.exactParticipantMatches === topExactMatches &&
    String(result.startDate || "") === topStartDate &&
    String(result.endDate || "") === topEndDate
  ));
  const hasSingleSuggestion = topScore > 0 && tiedTopResults.length === 1;
  const hasAmbiguousTop = topScore > 0 && tiedTopResults.length > 1;

  return ranked.map((result, index) => {
    const nextMatchMeta = {
      ...result.matchMeta,
      isSuggested: hasSingleSuggestion && index === 0,
      hasAmbiguousTop: hasAmbiguousTop && tiedTopResults.includes(result),
      exactParticipantResultCount,
    };

    return {
      ...result,
      matchMeta: {
        ...nextMatchMeta,
        confidence: buildMediatorConfidenceMeta(nextMatchMeta),
      },
    };
  });
}

function buildMediatorResultsMessage(baseMessage, company, results) {
  const message = baseMessage ? String(baseMessage).trim() : "";

  if (!company) {
    return message;
  }

  if (!hasCompanyUnionCriteria(company)) {
    return [message, "Cadastre sindicatos e, de preferencia, os CNPJs sindical patronal e laboral para reduzir buscas chutadas."].filter(Boolean).join(" ");
  }

  const exactParticipantMatches = results.filter((result) => result.matchMeta && result.matchMeta.exactParticipantMatches === 2).length;
  const strongMatches = results.filter((result) => result.matchMeta && result.matchMeta.isStrong).length;
  const partialMatches = results.filter((result) => result.matchMeta && result.matchMeta.totalMatches > 0).length;
  const ambiguousMatches = results.filter((result) => result.matchMeta && result.matchMeta.hasAmbiguousTop).length;

  if (ambiguousMatches > 1) {
    return [message, ambiguousMatches + " resultado(s) ficaram empatados com a mesma confianca. Revise registro, vigencia e abrangencia antes de importar."].filter(Boolean).join(" ");
  }

  if (exactParticipantMatches > 0) {
    return [message, exactParticipantMatches + " resultado(s) conferiram com os dois CNPJs sindicais cadastrados."].filter(Boolean).join(" ");
  }

  if (strongMatches > 0) {
    return [message, strongMatches + " resultado(s) com patronal e empregados cadastrados ficaram no topo."].filter(Boolean).join(" ");
  }

  if (partialMatches > 0) {
    return [message, partialMatches + " resultado(s) com aderencia aos sindicatos cadastrados ficaram destacados."].filter(Boolean).join(" ");
  }

  return [message, "Nenhum resultado bateu com os sindicatos cadastrados nesta empresa."].filter(Boolean).join(" ");
}

function buildMediatorEmptyMatchMeta() {
  return {
    employer: { level: 0, matchedValue: "" },
    employee: { level: 0, matchedValue: "" },
    exactParticipantMatches: 0,
    exactParticipantResultCount: 0,
    totalMatches: 0,
    isStrong: false,
    isSuggested: false,
    hasAmbiguousTop: false,
    confidence: {
      label: "",
      tone: "neutral",
      icon: "bi-info-circle",
      reasons: [],
    },
    rankLayer: 99,
    isAlreadyLinked: false,
    score: 0,
  };
}

function buildMediatorConfidenceMeta(matchMeta) {
  const reasons = [];

  if (matchMeta.exactParticipantMatches === 2) {
    reasons.push("bate com os dois CNPJs sindicais");
  } else if (matchMeta.exactParticipantMatches === 1) {
    reasons.push("bate com um CNPJ sindical");
  }

  if (matchMeta.hasAmbiguousTop) {
    reasons.push("existe empate com mesma vigencia e mesmos criterios");
  }

  if (matchMeta.exactParticipantMatches === 2 && matchMeta.exactParticipantResultCount > 1) {
    reasons.push(matchMeta.exactParticipantResultCount + " instrumentos vigentes usam o mesmo par sindical");
  }

  if (matchMeta.isStrong && matchMeta.exactParticipantMatches < 2) {
    reasons.push("nomes de patronal e empregados tambem aderem");
  }

  if (matchMeta.isSuggested && matchMeta.exactParticipantMatches === 2 && matchMeta.exactParticipantResultCount <= 1) {
    return {
      label: "Alta confianca",
      tone: "high",
      icon: "bi-shield-check",
      reasons: [...reasons, "resultado unico no topo"],
    };
  }

  if (matchMeta.exactParticipantMatches === 2) {
    return {
      label: "Media confianca",
      tone: "medium",
      icon: "bi-shield-exclamation",
      reasons: reasons.length ? reasons : ["confere com os sindicatos, mas requer revisao"],
    };
  }

  if (matchMeta.isStrong) {
    return {
      label: "Media confianca",
      tone: "medium",
      icon: "bi-shield-check",
      reasons: reasons.length ? reasons : ["aderencia por nome dos sindicatos"],
    };
  }

  if (matchMeta.totalMatches > 0) {
    return {
      label: "Baixa confianca",
      tone: "low",
      icon: "bi-info-circle",
      reasons: reasons.length ? reasons : ["aderencia parcial aos criterios cadastrados"],
    };
  }

  return {
    label: "",
    tone: "neutral",
    icon: "bi-info-circle",
    reasons: [],
  };
}

function buildMediatorMatchMeta(result, company) {
  if (!company) {
    return buildMediatorEmptyMatchMeta();
  }

  const participantMatches = buildParticipantMatchState(result, company);
  const employer = scoreUnionMatch(company.employerUnion, [result.employerUnion, ...(result.parties || [])]);
  const employee = scoreUnionMatch(company.employeeUnion, [result.employeeUnion, ...(result.parties || [])]);
  const existingInstrument = getInstrumentByMediadorRequest(result.requestNumber);
  const companyInstrumentIds = Array.isArray(company.instrumentIds) ? company.instrumentIds : [];
  const isAlreadyLinked = Boolean(existingInstrument && companyInstrumentIds.includes(existingInstrument.id));
  const totalMatches =
    (participantMatches.employer ? 1 : employer.level > 0 ? 1 : 0) +
    (participantMatches.employee ? 1 : employee.level > 0 ? 1 : 0);
  const exactParticipantMatches = (participantMatches.employer ? 1 : 0) + (participantMatches.employee ? 1 : 0);
  const hasMixedUnionEvidence = exactParticipantMatches === 1 && totalMatches === 2;
  const isActive = result.status === "active";
  const rankLayer = getMediatorRankLayer({
    exactParticipantMatches,
    totalMatches,
    isActive,
    isAlreadyLinked,
    hasMixedUnionEvidence,
  });

  return {
    employer: participantMatches.employer ? { level: 4, matchedValue: formatCnpj(company.employerUnionCnpj) } : employer,
    employee: participantMatches.employee ? { level: 4, matchedValue: formatCnpj(company.employeeUnionCnpj) } : employee,
    exactParticipantMatches,
    totalMatches,
    isStrong: totalMatches === 2,
    rankLayer,
    isAlreadyLinked,
    score:
      (isAlreadyLinked ? 8 : 0) +
      (participantMatches.employer ? 20 : employer.level * 4) +
      (participantMatches.employee ? 20 : employee.level * 4) +
      (exactParticipantMatches === 2 ? 16 : 0) +
      (hasMixedUnionEvidence ? 8 : 0) +
      (totalMatches === 2 ? 10 : 0),
  };
}

function getMediatorRankLayer({ exactParticipantMatches, totalMatches, isActive, isAlreadyLinked, hasMixedUnionEvidence }) {
  if (isAlreadyLinked && isActive) {
    return 5;
  }
  if (exactParticipantMatches === 2 && isActive) {
    return 10;
  }
  if (exactParticipantMatches === 2) {
    return 20;
  }
  if (hasMixedUnionEvidence && isActive) {
    return 30;
  }
  if (hasMixedUnionEvidence) {
    return 40;
  }
  if (exactParticipantMatches === 1 && isActive) {
    return 50;
  }
  if (exactParticipantMatches === 1) {
    return 60;
  }
  if (totalMatches === 2 && isActive) {
    return 70;
  }
  if (totalMatches > 0 && isActive) {
    return 80;
  }
  if (totalMatches > 0) {
    return 90;
  }
  return 99;
}

function compareIsoDateDesc(leftValue, rightValue) {
  const left = String(leftValue || "");
  const right = String(rightValue || "");

  if (left === right) {
    return 0;
  }
  if (!left) {
    return 1;
  }
  if (!right) {
    return -1;
  }
  return right.localeCompare(left);
}

function buildParticipantMatchState(result, company) {
  const matches = result && typeof result === "object" && result.matchedParticipants ? result.matchedParticipants : {};

  return {
    employer: Boolean(company.employerUnionCnpj && matches.employerUnionCnpj),
    employee: Boolean(company.employeeUnionCnpj && matches.employeeUnionCnpj),
  };
}

function hasCompanyUnionCriteria(company) {
  return Boolean(
    company &&
      (company.employerUnion ||
        company.employeeUnion ||
        company.employerUnionCnpj ||
        company.employeeUnionCnpj)
  );
}

function scoreUnionMatch(expectedValue, candidates) {
  const expected = normalizeComparisonText(expectedValue);
  if (!expected) {
    return { level: 0, matchedValue: "" };
  }

  let bestLevel = 0;
  let matchedValue = "";

  (candidates || []).forEach((candidate) => {
    const level = compareUnionTexts(expected, candidate);
    if (level > bestLevel) {
      bestLevel = level;
      matchedValue = candidate || "";
    }
  });

  return { level: bestLevel, matchedValue };
}

function compareUnionTexts(expectedValue, candidateValue) {
  const expected = normalizeComparisonText(expectedValue);
  const candidate = normalizeComparisonText(candidateValue);

  if (!expected || !candidate) {
    return 0;
  }

  if (candidate.includes(expected) || expected.includes(candidate)) {
    return 3;
  }

  const expectedTokens = tokenizeUnionText(expected);
  const candidateTokens = tokenizeUnionText(candidate);

  if (!expectedTokens.length || !candidateTokens.length) {
    return 0;
  }

  const intersection = expectedTokens.filter((token, index) => expectedTokens.indexOf(token) === index && candidateTokens.includes(token));
  const ratio = intersection.length / expectedTokens.length;

  if (intersection.length >= 3 && ratio >= 0.5) {
    return 2;
  }

  if (intersection.length >= 2 && ratio >= 0.34) {
    return 1;
  }

  return 0;
}

function tokenizeUnionText(value) {
  return normalizeComparisonText(value)
    .split(" ")
    .filter((token) => token.length >= 3 && !UNION_MATCH_STOP_WORDS.has(token));
}

function buildMediatorNote(result) {
  const parties = (result.parties || []).join(" / ");
  const segments = [
    "Importado do Mediador.",
    result.registrationNumber ? "Registro " + result.registrationNumber + "." : "",
    result.requestNumber ? "Solicitacao " + result.requestNumber + "." : "",
    parties ? "Partes: " + parties + "." : "",
  ];

  return segments.filter(Boolean).join(" ").trim();
}

function digitsOnly(value) {
  return String(value || "").replace(/\D/g, "");
}

function inferDocumentType(explicitType, documentNumber) {
  const normalizedType = String(explicitType || "").trim().toUpperCase();
  if (normalizedType === "CNPJ" || normalizedType === "CPF" || normalizedType === "CEI") {
    return normalizedType;
  }

  const digits = digitsOnly(documentNumber);
  if (digits.length === 11) {
    return "CPF";
  }
  if (digits.length === 12) {
    return "CEI";
  }
  return "CNPJ";
}

function getCompanyDocumentType(company) {
  return inferDocumentType(company ? company.documentType : "", getCompanyDocumentValue(company));
}

function getCompanyDocumentValue(company) {
  return digitsOnly(company ? company.documentNumber || company.cnpj || "" : "");
}

function isValidCompanyDocument(documentType, documentNumber) {
  const digits = digitsOnly(documentNumber);
  return (
    (documentType === "CNPJ" && digits.length === 14) ||
    (documentType === "CPF" && digits.length === 11) ||
    (documentType === "CEI" && digits.length >= 10 && digits.length <= 12)
  );
}

function normalizeMediatorTermToken(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

function normalizeComparisonText(value) {
  return normalizeMediatorTermToken(value)
    .replace(/[^A-Z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function suggestMediatorLocalTerm(value) {
  const tokens = String(value || "").split(/[^\p{L}0-9]+/u).filter(Boolean);
  const candidates = tokens.filter((token) => {
    const normalized = normalizeMediatorTermToken(token);
    return normalized.length >= 4 && !/^\d+$/.test(normalized) && !MEDIADOR_TERM_STOP_WORDS.has(normalized);
  });

  if (!candidates.length) {
    return "";
  }

  return candidates.sort((left, right) => right.length - left.length)[0];
}

function formatCnpjInput(value) {
  const digits = digitsOnly(value).slice(0, 14);

  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function formatCnpj(value) {
  return formatCnpjInput(value);
}

function formatCpfInput(value) {
  const digits = digitsOnly(value).slice(0, 11);

  return digits
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function formatCeiInput(value) {
  return digitsOnly(value).slice(0, 12);
}

function formatCompanyDocumentInput(value, documentType) {
  if (documentType === "CPF") {
    return formatCpfInput(value);
  }
  if (documentType === "CEI") {
    return formatCeiInput(value);
  }
  return formatCnpjInput(value);
}

function formatCompanyDocument(value, documentType) {
  return formatCompanyDocumentInput(value, documentType);
}

function getDocumentPlaceholder(documentType) {
  if (documentType === "CPF") {
    return "000.000.000-00";
  }
  if (documentType === "CEI") {
    return "Somente numeros do CEI";
  }
  return "00.000.000/0000-00";
}

function syncDocumentInput(selector, documentType) {
  const field = document.querySelector(selector);
  if (!field) {
    return;
  }

  field.value = formatCompanyDocumentInput(field.value, documentType);
  field.placeholder = getDocumentPlaceholder(documentType);
}

function formatDate(value) {
  return new Date(value + "T00:00:00").toLocaleDateString("pt-BR");
}

function formatDateTime(value) {
  return new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function getPathFileName(value) {
  const source = String(value || "");
  if (!source) {
    return "";
  }
  const parts = source.split(/[/\\]+/).filter(Boolean);
  return parts[parts.length - 1] || source;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

